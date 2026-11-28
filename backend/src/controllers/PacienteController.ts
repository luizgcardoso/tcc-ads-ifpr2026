import { Request, Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { Paciente, StatusPaciente } from '../entities/Paciente';
import { Profissional } from '../entities/Profissional';
import { Bebe } from '../entities/Bebe';
import {
  PacienteCreateSchema,
  PacienteUpdateSchema,
  RegistroPartoSchema,
} from '../schemas/validationSchemas';
import { CalculosObstetricos } from '../services/CalculosObstetricos';

export class PacienteController {
  private pacienteRepo = AppDataSource.getRepository(Paciente);
  private profissionalRepo = AppDataSource.getRepository(Profissional);
  private bebeRepo = AppDataSource.getRepository(Bebe);

  public listar = async (req: Request, res: Response): Promise<Response> => {
    try {
      const { busca, status, profissionalId } = req.query;

      const qb = this.pacienteRepo
        .createQueryBuilder('paciente')
        .leftJoinAndSelect('paciente.profissional', 'profissional')
        .leftJoinAndSelect('paciente.bebes', 'bebes')
        .leftJoinAndSelect('paciente.visitas', 'visitas')
        .leftJoinAndSelect('paciente.consultas', 'consultas')
        .orderBy('paciente.nome', 'ASC');

      if (status) {
        qb.andWhere('paciente.status = :status', { status });
      }

      if (profissionalId) {
        qb.andWhere('paciente.profissionalId = :profissionalId', { profissionalId });
      }

      if (busca && typeof busca === 'string') {
        const buscaLimpa = busca.replace(/\D/g, '');
        if (buscaLimpa.length > 0 && /^\d+$/.test(busca.replace(/[.\-\s]/g, ''))) {
          qb.andWhere('(paciente.nome LIKE :busca OR paciente.cpf LIKE :buscaCpf)', {
            busca: `%${busca}%`,
            buscaCpf: `%${buscaLimpa}%`,
          });
        } else {
          qb.andWhere('(paciente.nome LIKE :busca OR paciente.cpf LIKE :busca)', {
            busca: `%${busca}%`,
          });
        }
      }

      const pacientes = await qb.getMany();

      // Enriquecer com cálculo da idade gestacional atual
      const agora = new Date();
      const resposta = pacientes.map((p) => {
        const ig = CalculosObstetricos.calcularIdadeGestacional(p.dum, agora);
        return {
          ...p,
          idadeGestacionalAtual: ig,
        };
      });

      return res.json(resposta);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  };

  public obterPorId = async (req: Request, res: Response): Promise<Response> => {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

      const paciente = await this.pacienteRepo.findOne({
        where: { id },
        relations: [
          'profissional',
          'bebes',
          'visitas',
          'visitas.profissional',
          'consultas',
          'consultas.profissional',
          'vacinacoes',
          'avaliacoesOdonto',
          'avaliacoesOdonto.profissional',
        ],
      });

      if (!paciente) {
        return res.status(404).json({ error: 'Paciente não encontrada.' });
      }

      const agora = new Date();
      const ig = CalculosObstetricos.calcularIdadeGestacional(paciente.dum, agora);

      return res.json({
        ...paciente,
        idadeGestacionalAtual: ig,
      });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  };

  public cadastrar = async (req: Request, res: Response): Promise<Response> => {
    try {
      const parsed = PacienteCreateSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Dados inválidos.',
          detalhes: parsed.error.format(),
        });
      }

      const { nome, cpf, dataNascimento, dum, profissionalId } = parsed.data;

      // Verificar se o profissional responsável existe
      const profissional = await this.profissionalRepo.findOne({ where: { id: profissionalId } });
      if (!profissional) {
        return res.status(400).json({
          error: 'Profissional ACS responsável não encontrado. Cadastre um profissional primeiro.',
        });
      }

      // Verificação de duplicidade de CPF
      const existe = await this.pacienteRepo.findOne({ where: { cpf } });
      if (existe) {
        return res.status(409).json({
          error: 'Já existe uma paciente cadastrada com este CPF.',
        });
      }

      // Cálculo automático de DPP pelo motor obstétrico
      const dpp = CalculosObstetricos.calcularDPP(dum);

      const paciente = this.pacienteRepo.create({
        nome,
        cpf,
        dataNascimento,
        dum,
        dpp,
        status: StatusPaciente.GESTANTE,
        profissionalId,
      });

      await this.pacienteRepo.save(paciente);

      return res.status(201).json(paciente);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  };

  public atualizar = async (req: Request, res: Response): Promise<Response> => {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const parsed = PacienteUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Dados inválidos.',
          detalhes: parsed.error.format(),
        });
      }

      const paciente = await this.pacienteRepo.findOne({ where: { id } });
      if (!paciente) {
        return res.status(404).json({ error: 'Paciente não encontrada.' });
      }

      if (parsed.data.cpf && parsed.data.cpf !== paciente.cpf) {
        const duplicado = await this.pacienteRepo.findOne({ where: { cpf: parsed.data.cpf } });
        if (duplicado) {
          return res.status(409).json({
            error: 'Já existe outra paciente cadastrada com este CPF.',
          });
        }
      }

      if (parsed.data.profissionalId) {
        const prof = await this.profissionalRepo.findOne({ where: { id: parsed.data.profissionalId } });
        if (!prof) {
          return res.status(400).json({ error: 'Profissional responsável não encontrado.' });
        }
        paciente.profissionalId = parsed.data.profissionalId;
      }

      const novaDataNasc = parsed.data.dataNascimento ?? paciente.dataNascimento;
      const novaDum = parsed.data.dum ?? paciente.dum;
      if (novaDum < novaDataNasc) {
        return res.status(400).json({
          error: 'A DUM não pode ser anterior à data de nascimento da paciente.',
        });
      }

      if (parsed.data.nome !== undefined) paciente.nome = parsed.data.nome;
      if (parsed.data.cpf !== undefined) paciente.cpf = parsed.data.cpf;
      paciente.dataNascimento = novaDataNasc;
      if (parsed.data.dum !== undefined) {
        paciente.dum = parsed.data.dum;
        paciente.dpp = CalculosObstetricos.calcularDPP(parsed.data.dum);
      }

      await this.pacienteRepo.save(paciente);
      return res.json(paciente);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  };

  public registrarParto = async (req: Request, res: Response): Promise<Response> => {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const parsed = RegistroPartoSchema.safeParse(req.body);

      if (!parsed.success) {
        return res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Dados inválidos.',
          detalhes: parsed.error.format(),
        });
      }

      const paciente = await this.pacienteRepo.findOne({ where: { id } });
      if (!paciente) {
        return res.status(404).json({ error: 'Paciente não encontrada.' });
      }

      if (parsed.data.dataParto < paciente.dum) {
        return res.status(400).json({
          error: 'A data do parto não pode ser anterior à DUM da paciente.',
        });
      }

      paciente.dataParto = parsed.data.dataParto;
      paciente.status = StatusPaciente.PUERPERA;
      await this.pacienteRepo.save(paciente);

      if (parsed.data.bebe) {
        const bebe = this.bebeRepo.create({
          pacienteId: paciente.id,
          nome: parsed.data.bebe.nome,
          dataNascimento: parsed.data.dataParto,
          sexo: parsed.data.bebe.sexo,
          pesoNascimentoGramas: parsed.data.bebe.pesoNascimentoGramas,
        });
        await this.bebeRepo.save(bebe);
      }

      return res.json({
        message: 'Parto registrado e paciente transferida para status de Puérpera.',
        paciente,
      });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  };

  /**
   * Exclusão Condicional (Requisito estrito do artigo):
   * Só permite exclusão se não houver registros vinculados.
   */
  public excluir = async (req: Request, res: Response): Promise<Response> => {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

      const paciente = await this.pacienteRepo.findOne({
        where: { id },
        relations: ['visitas', 'consultas', 'vacinacoes', 'avaliacoesOdonto', 'bebes'],
      });

      if (!paciente) {
        return res.status(404).json({ error: 'Paciente não encontrada.' });
      }

      const totalVinculos =
        (paciente.visitas?.length || 0) +
        (paciente.consultas?.length || 0) +
        (paciente.vacinacoes?.length || 0) +
        (paciente.avaliacoesOdonto?.length || 0) +
        (paciente.bebes?.length || 0);

      if (totalVinculos > 0) {
        return res.status(409).json({
          error:
            'Exclusão bloqueada: a paciente possui movimentações clínicas ou bebê vinculados. Conforme a regra de integridade do Sistema Cegonha, cadastros com histórico clínico não podem ser deletados.',
          totalVinculos,
        });
      }

      await this.pacienteRepo.remove(paciente);

      return res.json({ message: 'Paciente excluída com sucesso.' });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  };
}
