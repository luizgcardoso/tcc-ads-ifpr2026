import { Request, Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { Profissional, FuncaoProfissional } from '../entities/Profissional';
import {
  LoginAcsSchema,
  ProfissionalCreateSchema,
  ProfissionalUpdateSchema,
} from '../schemas/validationSchemas';

export class ProfissionalController {
  private repo = AppDataSource.getRepository(Profissional);

  public listar = async (req: Request, res: Response): Promise<Response> => {
    try {
      const { funcao } = req.query;
      const where: any = {};
      if (funcao) {
        where.funcao = funcao;
      }

      const profissionais = await this.repo.find({
        where,
        order: { nome: 'ASC' },
      });

      return res.json(profissionais);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  };

  public loginAcs = async (req: Request, res: Response): Promise<Response> => {
    try {
      const parsed = LoginAcsSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: parsed.error.issues[0]?.message || 'CPF inválido para login.',
          detalhes: parsed.error.format(),
        });
      }

      const { cpf } = parsed.data;
      const profissional = await this.repo.findOne({ where: { cpf } });

      if (!profissional) {
        return res.status(401).json({
          error: 'Nenhum profissional cadastrado com este CPF. Cadastre o ACS antes de entrar.',
        });
      }

      if (profissional.funcao !== FuncaoProfissional.ACS) {
        return res.status(403).json({
          error: `O CPF pertence a um profissional com função ${profissional.funcao}. O acesso principal é destinado a profissionais ACS.`,
        });
      }

      return res.json({ profissional });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  };

  public cadastrar = async (req: Request, res: Response): Promise<Response> => {
    try {
      const parsed = ProfissionalCreateSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Dados inválidos.',
          detalhes: parsed.error.format(),
        });
      }

      const { nome, cpf, funcao } = parsed.data;

      // Verificação de duplicidade de CPF
      const existe = await this.repo.findOne({ where: { cpf } });
      if (existe) {
        return res.status(409).json({
          error: 'Já existe um profissional cadastrado com este CPF.',
        });
      }

      const profissional = this.repo.create({ nome, cpf, funcao });
      await this.repo.save(profissional);

      return res.status(201).json(profissional);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  };

  public atualizar = async (req: Request, res: Response): Promise<Response> => {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const parsed = ProfissionalUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Dados inválidos.',
          detalhes: parsed.error.format(),
        });
      }

      const profissional = await this.repo.findOne({ where: { id } });
      if (!profissional) {
        return res.status(404).json({ error: 'Profissional não encontrado.' });
      }

      if (parsed.data.cpf && parsed.data.cpf !== profissional.cpf) {
        const duplicado = await this.repo.findOne({ where: { cpf: parsed.data.cpf } });
        if (duplicado) {
          return res.status(409).json({
            error: 'Já existe outro profissional cadastrado com este CPF.',
          });
        }
      }

      if (parsed.data.nome !== undefined) profissional.nome = parsed.data.nome;
      if (parsed.data.cpf !== undefined) profissional.cpf = parsed.data.cpf;
      if (parsed.data.funcao !== undefined) profissional.funcao = parsed.data.funcao;

      await this.repo.save(profissional);
      return res.json(profissional);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  };

  public excluir = async (req: Request, res: Response): Promise<Response> => {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const profissional = await this.repo.findOne({
        where: { id },
        relations: ['pacientes', 'visitas', 'consultas', 'avaliacoesOdonto'],
      });

      if (!profissional) {
        return res.status(404).json({ error: 'Profissional não encontrado.' });
      }

      const totalVinculos =
        (profissional.pacientes?.length || 0) +
        (profissional.visitas?.length || 0) +
        (profissional.consultas?.length || 0) +
        (profissional.avaliacoesOdonto?.length || 0);

      if (totalVinculos > 0) {
        return res.status(409).json({
          error:
            'Exclusão bloqueada: este profissional possui pacientes ou atendimentos vinculados no sistema.',
          totalVinculos,
        });
      }

      await this.repo.remove(profissional);
      return res.json({ message: 'Profissional excluído com sucesso.' });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  };
}
