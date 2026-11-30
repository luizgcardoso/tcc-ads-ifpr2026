import { Paciente } from '../types';

export function limparCPF(cpf: string): string {
  return cpf.replace(/\D/g, '');
}

export function formatarCPF(cpf: string): string {
  const limpo = limparCPF(cpf).slice(0, 11);
  if (limpo.length > 9) {
    return `${limpo.slice(0, 3)}.${limpo.slice(3, 6)}.${limpo.slice(6, 9)}-${limpo.slice(9)}`;
  }
  if (limpo.length > 6) {
    return `${limpo.slice(0, 3)}.${limpo.slice(3, 6)}.${limpo.slice(6)}`;
  }
  if (limpo.length > 3) {
    return `${limpo.slice(0, 3)}.${limpo.slice(3)}`;
  }
  return limpo;
}

export function obterHojeYYYYMMDD(): string {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

export function obterDataMaximaIdade(idadeMinimaAnos: number): string {
  const agora = new Date();
  const ano = agora.getFullYear() - idadeMinimaAnos;
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

export function validarCPF(cpf: string): boolean {
  const limpo = cpf.replace(/\D/g, '');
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

export function formatarDataBR(dataStr?: string): string {
  if (!dataStr || !/^\d{4}-\d{2}-\d{2}/.test(dataStr)) return dataStr || 'Não informada';
  const [ano, mes, dia] = dataStr.slice(0, 10).split('-');
  return `${dia}/${mes}/${ano}`;
}

export interface ItemAgendaVisita {
  paciente: Paciente;
  dataPrevista: string; // YYYY-MM-DD
  diaSemanaLabel: string;
  situacao: 'ATRASADA' | 'HOJE' | 'SEMANA';
  motivo: string;
}

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export function calcularAgendaVisitasACS(
  pacientes: Paciente[],
  profissionalIdFiltro?: string
): ItemAgendaVisita[] {
  const hojeStr = obterHojeYYYYMMDD();
  const [hAno, hMes, hDia] = hojeStr.split('-').map(Number);
  const hojeDate = new Date(hAno, hMes - 1, hDia);

  const fimSemanaDate = new Date(hojeDate);
  fimSemanaDate.setDate(fimSemanaDate.getDate() + 6);

  const formatDate = (d: Date) => {
    const a = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dia = String(d.getDate()).padStart(2, '0');
    return `${a}-${m}-${dia}`;
  };

  const itens: ItemAgendaVisita[] = [];

  for (const p of pacientes) {
    if (p.status === 'FINALIZADA') continue;
    if (profissionalIdFiltro && p.profissionalId !== profissionalIdFiltro) continue;

    const visitas = p.visitas || [];

    if (p.status === 'PUERPERA' && p.dataParto) {
      const visitasPuerperio = visitas.filter((v) => v.fase === 'PUERPERA');
      if (visitasPuerperio.length === 0) {
        const [pAno, pMes, pDia] = p.dataParto.split('-').map(Number);
        const partoDate = new Date(pAno, pMes - 1, pDia);
        const alvoDate = new Date(partoDate);
        alvoDate.setDate(alvoDate.getDate() + 7);
        const alvoStr = formatDate(alvoDate);

        let situacao: 'ATRASADA' | 'HOJE' | 'SEMANA' = 'SEMANA';
        if (alvoStr < hojeStr) situacao = 'ATRASADA';
        else if (alvoStr === hojeStr) situacao = 'HOJE';

        itens.push({
          paciente: p,
          dataPrevista: situacao === 'ATRASADA' ? hojeStr : alvoStr,
          diaSemanaLabel:
            situacao === 'ATRASADA'
              ? 'Urgente'
              : situacao === 'HOJE'
              ? 'Hoje'
              : DIAS_SEMANA[alvoDate.getDay()],
          situacao,
          motivo: 'Visita puerperal prioritária (1ª semana pós-parto)',
        });
      }
      continue;
    }

    if (p.status === 'GESTANTE') {
      const visitasGest = visitas
        .filter((v) => v.fase === 'GESTANTE')
        .sort((a, b) => b.dataVisita.localeCompare(a.dataVisita));

      if (visitasGest.length === 0) {
        itens.push({
          paciente: p,
          dataPrevista: hojeStr,
          diaSemanaLabel: 'Hoje',
          situacao: 'ATRASADA',
          motivo: '1ª visita domiciliar do ACS pendente',
        });
      } else {
        const ultimaStr = visitasGest[0].dataVisita;
        const [uAno, uMes, uDia] = ultimaStr.split('-').map(Number);
        const proximaDate = new Date(uAno, uMes - 1, uDia);
        proximaDate.setDate(proximaDate.getDate() + 30);
        const proximaStr = formatDate(proximaDate);

        if (proximaStr <= formatDate(fimSemanaDate)) {
          let situacao: 'ATRASADA' | 'HOJE' | 'SEMANA' = 'SEMANA';
          if (proximaStr < hojeStr) situacao = 'ATRASADA';
          else if (proximaStr === hojeStr) situacao = 'HOJE';

          itens.push({
            paciente: p,
            dataPrevista: situacao === 'ATRASADA' ? hojeStr : proximaStr,
            diaSemanaLabel:
              situacao === 'ATRASADA'
                ? 'Atrasada'
                : situacao === 'HOJE'
                ? 'Hoje'
                : `${DIAS_SEMANA[proximaDate.getDay()]} (${formatarDataBR(proximaStr).slice(0, 5)})`,
            situacao,
            motivo:
              situacao === 'ATRASADA'
                ? `Intervalo > 30 dias (última em ${formatarDataBR(ultimaStr)})`
                : `Retorno mensal de 30 dias (última em ${formatarDataBR(ultimaStr)})`,
          });
        }
      }
    }
  }

  // Ordenar: ATRASADA -> HOJE -> SEMANA
  const ordem = { ATRASADA: 0, HOJE: 1, SEMANA: 2 };
  return itens.sort((a, b) => {
    if (ordem[a.situacao] !== ordem[b.situacao]) {
      return ordem[a.situacao] - ordem[b.situacao];
    }
    return a.dataPrevista.localeCompare(b.dataPrevista);
  });
}
