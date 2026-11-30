import { z } from "zod";
import { FuncaoProfissional } from "../entities/Profissional";
import { FaseAcompanhamento } from "../entities/Visita";
import { SexoBebe } from "../entities/Bebe";

/**
 * Retorna a data de hoje no formato YYYY-MM-DD (horário local)
 */
export function obterDataHojeYYYYMMDD(): string {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

/**
 * Verifica se a string YYYY-MM-DD representa uma data real válida no calendário
 */
export function isDataValidaReal(dataStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dataStr)) return false;
  const [ano, mes, dia] = dataStr.split("-").map(Number);
  const data = new Date(ano, mes - 1, dia);
  return (
    data.getFullYear() === ano &&
    data.getMonth() === mes - 1 &&
    data.getDate() === dia
  );
}

/**
 * Verifica se a data YYYY-MM-DD não é maior que a data atual
 */
export function isDataNaoFutura(dataStr: string): boolean {
  return dataStr <= obterDataHojeYYYYMMDD();
}

export const DataPassadaOuHojeSchema = (campoNome: string) =>
  z
    .string()
    .regex(
      /^\d{4}-\d{2}-\d{2}$/,
      `${campoNome} deve estar no formato YYYY-MM-DD.`,
    )
    .refine(isDataValidaReal, {
      message: `${campoNome} informada não é uma data válida.`,
    })
    .refine(isDataNaoFutura, {
      message: `${campoNome} não pode ser maior que a data atual.`,
    })
    .refine((d) => d >= "1900-01-01", {
      message: `${campoNome} deve ser posterior a 1900.`,
    });

/**
 * Retorna a data máxima de nascimento para quem tem no mínimo idadeMinimaAnos (ex: 18 anos)
 */
export function obterDataMaximaParaIdadeMinima(
  idadeMinimaAnos: number,
): string {
  const agora = new Date();
  const ano = agora.getFullYear() - idadeMinimaAnos;
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

export const DataNascimentoProfissionalSchema = (
  campoNome: string = "Data de nascimento do profissional",
) =>
  z
    .string()
    .regex(
      /^\d{4}-\d{2}-\d{2}$/,
      `${campoNome} deve estar no formato YYYY-MM-DD.`,
    )
    .refine(isDataValidaReal, {
      message: `${campoNome} informada não é uma data válida.`,
    })
    .refine(isDataNaoFutura, {
      message: `${campoNome} não pode ser maior que a data atual.`,
    })
    .refine((dataStr) => dataStr <= obterDataMaximaParaIdadeMinima(18), {
      message:
        "O profissional de saúde (ACS) deve ter no mínimo 18 anos de idade.",
    })
    .refine((d) => d >= "1900-01-01", {
      message: `${campoNome} deve ser posterior a 1900.`,
    });

/**
 * Validador oficial de CPF (dígitos verificadores módulo 11)
 */
export function validarCPF(cpf: string): boolean {
  const limpo = cpf.replace(/\D/g, "");
  if (limpo.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(limpo)) return false;

  let soma = 0;
  for (let i = 0; i < 9; i++) {
    soma += parseInt(limpo.charAt(i), 10) * (10 - i);
  }
  let resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) resto = 0;
  if (resto !== parseInt(limpo.charAt(9), 10)) return false;

  soma = 0;
  for (let i = 0; i < 10; i++) {
    soma += parseInt(limpo.charAt(i), 10) * (11 - i);
  }
  resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) resto = 0;
  return resto === parseInt(limpo.charAt(10), 10);
}

export const CpfSchema = z
  .string()
  .refine(validarCPF, {
    message: "CPF inválido.",
  })
  .transform((v) => v.replace(/\D/g, ""));

export const LoginAcsSchema = z.object({
  cpf: CpfSchema,
});

export const ProfissionalCreateSchema = z.object({
  nome: z.string().trim().min(3, "Nome deve ter no mínimo 3 caracteres"),
  cpf: CpfSchema,
  funcao: z.nativeEnum(FuncaoProfissional),
  dataNascimento:
    DataNascimentoProfissionalSchema("Data de nascimento").optional(),
});

export const ProfissionalUpdateSchema = ProfissionalCreateSchema.partial();

export const PacienteCreateSchema = z
  .object({
    nome: z.string().trim().min(3, "Nome deve ter no mínimo 3 caracteres"),
    cpf: CpfSchema,
    dataNascimento: DataPassadaOuHojeSchema("Data de nascimento"),
    dum: DataPassadaOuHojeSchema("DUM (Data da Última Menstruação)"),
    profissionalId: z.string().uuid("ID do profissional ACS inválido"),
  })
  .refine((data) => data.dum >= data.dataNascimento, {
    message: "A DUM não pode ser anterior à data de nascimento da paciente.",
    path: ["dum"],
  });

export const PacienteUpdateSchema = z
  .object({
    nome: z
      .string()
      .trim()
      .min(3, "Nome deve ter no mínimo 3 caracteres")
      .optional(),
    cpf: CpfSchema.optional(),
    dataNascimento: DataPassadaOuHojeSchema("Data de nascimento").optional(),
    dum: DataPassadaOuHojeSchema("DUM (Data da Última Menstruação)").optional(),
    profissionalId: z
      .string()
      .uuid("ID do profissional ACS inválido")
      .optional(),
  })
  .refine(
    (data) => {
      if (data.dum && data.dataNascimento) {
        return data.dum >= data.dataNascimento;
      }
      return true;
    },
    {
      message: "A DUM não pode ser anterior à data de nascimento da paciente.",
      path: ["dum"],
    },
  );

export const RegistroPartoSchema = z.object({
  dataParto: DataPassadaOuHojeSchema("Data do parto"),
  bebe: z
    .object({
      nome: z.string().trim().min(2, "Nome do bebê obrigatório"),
      sexo: z.nativeEnum(SexoBebe),
      pesoNascimentoGramas: z
        .number()
        .int()
        .min(300, "Peso ao nascer deve ser no mínimo 300g")
        .max(7000, "Peso ao nascer deve ser no máximo 7000g"),
    })
    .optional(),
});

export const VisitaCreateSchema = z.object({
  pacienteId: z.string().uuid("Paciente inválida"),
  profissionalId: z.string().uuid("Profissional inválido"),
  dataVisita: DataPassadaOuHojeSchema("Data da visita"),
  fase: z.nativeEnum(FaseAcompanhamento),
  observacoes: z.string().optional(),
});

export const ConsultaCreateSchema = z.object({
  pacienteId: z.string().uuid("Paciente inválida"),
  profissionalId: z.string().uuid("Profissional inválido"),
  dataConsulta: DataPassadaOuHojeSchema("Data da consulta"),
  pressaoArterial: z
    .string()
    .regex(
      /^\d{2,3}\/\d{2,3}$/,
      "Formato de pressão arterial deve ser ex: 120/80",
    )
    .refine(
      (pa) => {
        const [sis, dia] = pa.split("/").map(Number);
        return sis >= 50 && sis <= 260 && dia >= 30 && dia <= 160 && sis > dia;
      },
      { message: "Valores de pressão arterial inválidos (ex: 120/80)." },
    ),
  pesoKg: z
    .number()
    .min(25, "Peso mínimo válido é 25 kg")
    .max(300, "Peso máximo válido é 300 kg"),
  alturaCm: z
    .number()
    .int()
    .min(100, "Altura mínima válida é 100 cm")
    .max(230, "Altura máxima válida é 230 cm"),
  fase: z.nativeEnum(FaseAcompanhamento),
  observacoes: z.string().optional(),
});

export const VacinacaoCreateSchema = z.object({
  pacienteId: z.string().uuid("Paciente inválida"),
  vacinaNomeTipo: z.string().trim().min(2, "Nome da vacina obrigatório"),
  dataAplicacao: DataPassadaOuHojeSchema("Data da aplicação"),
  dose: z.number().int().min(1).max(10).default(1),
});

export const AvaliacaoOdontoCreateSchema = z.object({
  pacienteId: z.string().uuid("Paciente inválida"),
  profissionalId: z.string().uuid("Profissional inválido"),
  dataAvaliacao: DataPassadaOuHojeSchema("Data da avaliação odontológica"),
  observacoes: z.string().optional(),
});
