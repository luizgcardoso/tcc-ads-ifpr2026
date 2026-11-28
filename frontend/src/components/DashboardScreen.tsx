import React, { useState } from 'react';
import { Paciente, RelatorioAlertas, ResultadoCalculoNotaC3 } from '../types';
import { UsuarioAutenticado } from '../types/auth';
import { calcularAgendaVisitasACS, formatarCPF } from '../utils/formatters';
import {
  Clock,
  Calendar,
  Users,
  FileText,
  PlusCircle,
  ChevronRight,
  ShieldAlert,
  Activity,
  CheckCircle2,
  UserPlus,
  Stethoscope,
} from 'lucide-react';

interface DashboardScreenProps {
  usuario: UsuarioAutenticado | null;
  pacientes: Paciente[];
  relatorioAlertas: RelatorioAlertas | null;
  resumoC3: {
    totalPacientes: number;
    mediaPontuacao: number;
    pacientesScores: ResultadoCalculoNotaC3[];
  };
  onNavegarParaBusca: (filtroTipo?: 'TODOS' | 'GESTANTE' | 'PUERPERA' | 'BEBE') => void;
  onSelecionarPaciente: (pacienteId: string) => void;
  onAbrirNovoAgendamento: (pacienteId?: string, tipo?: 'visita' | 'consulta' | 'vacina' | 'odonto') => void;
  onAbrirNovaPaciente: () => void;
  onAbrirRelatorioC3: () => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  usuario,
  pacientes,
  relatorioAlertas,
  resumoC3,
  onNavegarParaBusca,
  onSelecionarPaciente,
  onAbrirNovoAgendamento,
  onAbrirNovaPaciente,
  onAbrirRelatorioC3,
}) => {
  const [escopoAgenda, setEscopoAgenda] = useState<'MINHAS' | 'EQUIPE'>('MINHAS');
  const [filtroDia, setFiltroDia] = useState<'HOJE_ATRASADAS' | 'SEMANA'>('HOJE_ATRASADAS');

  const gestantes = pacientes.filter((p) => p.status === 'GESTANTE');
  const puerperas = pacientes.filter((p) => p.status === 'PUERPERA');
  const emRisco = relatorioAlertas?.alertas.filter((a) => a.gravidade === 'CRITICA') || [];

  const visitasPendentes =
    relatorioAlertas?.alertas.filter(
      (a) => a.tipo === 'VISITA_GESTAO_ATRASADA' || a.tipo === 'VISITA_PUERPERAL_PENDENTE'
    ) || [];

  const vacinasOuConsultasPendentes =
    relatorioAlertas?.alertas.filter((a) => a.tipo === 'VACINA_DTPA_PENDENTE') || [];

  // Agenda Dinâmica de Visitas do Dia / Semana do ACS
  const agendaCompleta = calcularAgendaVisitasACS(
    pacientes,
    escopoAgenda === 'MINHAS' ? usuario?.profissionalId : undefined
  );

  const agendaFiltrada = agendaCompleta.filter((item) =>
    filtroDia === 'HOJE_ATRASADAS'
      ? item.situacao === 'ATRASADA' || item.situacao === 'HOJE'
      : true
  );

  const qtdHojeOuAtrasadas = agendaCompleta.filter(
    (i) => i.situacao === 'ATRASADA' || i.situacao === 'HOJE'
  ).length;

  const totalAtendimento = Math.max(1, gestantes.length + puerperas.length);
  const percentGestantes = Math.round((gestantes.length / totalAtendimento) * 100);
  const percentPuerperas = Math.round((puerperas.length / totalAtendimento) * 100);
  const percentRisco = Math.round((emRisco.length / totalAtendimento) * 100);

  return (
    <div className="space-y-5 pb-24 md:pb-8">
      {/* Cabeçalho de boas-vindas direto */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 sm:p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#1351b4] dark:text-indigo-400">
            Painel da Atenção Primária
          </span>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            Olá, {usuario?.nomeCompleto || 'Agente de Saúde'}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Confira suas visitas programadas para hoje, pendências e pacientes em risco.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={onAbrirNovaPaciente}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-[#1351b4] hover:bg-[#0c326f] text-white font-bold text-xs rounded-lg shadow-sm transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            <span>+ Nova Paciente</span>
          </button>

          <button
            onClick={() => onAbrirNovoAgendamento(undefined, 'visita')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-[#168821] hover:bg-emerald-800 text-white font-bold text-xs rounded-lg shadow-sm transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            <span>+ Registrar Visita / Consulta</span>
          </button>
        </div>
      </div>

      {/* BLOCO ALERTA CRÍTICO (Psicologia das cores: Vermelho = atenção imediata) */}
      {relatorioAlertas && relatorioAlertas.totalAlertas > 0 && (
        <div className="bg-red-50 dark:bg-red-950/80 border-2 border-red-500 dark:border-red-700 rounded-xl p-4 sm:p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <ShieldAlert className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
            <h3 className="text-sm font-extrabold text-red-900 dark:text-white uppercase tracking-wide">
              Atenção: Pendências Prioritárias ({relatorioAlertas.totalAlertas})
            </h3>
          </div>

          <p className="text-xs text-red-800 dark:text-red-200 mb-3">
            Existem pacientes com visitas atrasadas, puerpério sem acompanhamento ou vacinas pendentes:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              onClick={() => onNavegarParaBusca('TODOS')}
              className="py-2.5 px-3 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-between"
            >
              <span>Visitas Pendentes</span>
              <span className="bg-red-800 px-2 py-0.5 rounded-full text-[11px]">
                {visitasPendentes.length}
              </span>
            </button>

            <button
              onClick={() => onNavegarParaBusca('GESTANTE')}
              className="py-2.5 px-3 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-between"
            >
              <span>Vacinas / Consultas</span>
              <span className="bg-amber-800 px-2 py-0.5 rounded-full text-[11px]">
                {vacinasOuConsultasPendentes.length}
              </span>
            </button>

            <button
              onClick={() => onNavegarParaBusca('TODOS')}
              className="py-2.5 px-3 bg-red-800 hover:bg-red-900 text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-between"
            >
              <span>Situação Crítica / Risco</span>
              <span className="bg-red-950 px-2 py-0.5 rounded-full text-[11px]">
                {emRisco.length}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* AGENDA DINÂMICA DE VISITAS DO ACS (DIA / SEMANA ATUAL) */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-700 pb-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#1351b4] dark:text-indigo-400" />
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Agenda de Visitas do ACS (Hoje e Semana Atual)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Programação automática com base no intervalo de 30 dias e puerpério
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setEscopoAgenda('MINHAS')}
                className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                  escopoAgenda === 'MINHAS'
                    ? 'bg-white dark:bg-slate-700 text-[#1351b4] dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Minhas Visitas
              </button>
              <button
                type="button"
                onClick={() => setEscopoAgenda('EQUIPE')}
                className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                  escopoAgenda === 'EQUIPE'
                    ? 'bg-white dark:bg-slate-700 text-[#1351b4] dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Toda Equipe
              </button>
            </div>

            <div className="inline-flex rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setFiltroDia('HOJE_ATRASADAS')}
                className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                  filtroDia === 'HOJE_ATRASADAS'
                    ? 'bg-[#1351b4] text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Hoje / Atrasadas ({qtdHojeOuAtrasadas})
              </button>
              <button
                type="button"
                onClick={() => setFiltroDia('SEMANA')}
                className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                  filtroDia === 'SEMANA'
                    ? 'bg-[#1351b4] text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Toda Semana ({agendaCompleta.length})
              </button>
            </div>
          </div>
        </div>

        {agendaFiltrada.length === 0 ? (
          <div className="p-6 bg-emerald-50 dark:bg-teal-950/30 border border-emerald-200 dark:border-teal-800 rounded-lg text-center">
            <CheckCircle2 className="w-8 h-8 text-[#168821] dark:text-teal-400 mx-auto mb-2" />
            <p className="text-sm font-bold text-emerald-900 dark:text-teal-200">
              Nenhuma visita pendente ou programada para este filtro!
            </p>
            <p className="text-xs text-emerald-700 dark:text-teal-400 mt-0.5">
              Todas as pacientes selecionadas estão com o acompanhamento domiciliar em dia.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {agendaFiltrada.map((item) => {
              const isAtrasada = item.situacao === 'ATRASADA';
              const isHoje = item.situacao === 'HOJE';

              return (
                <div
                  key={item.paciente.id}
                  className={`p-3.5 rounded-xl border flex flex-col justify-between gap-3 ${
                    isAtrasada
                      ? 'bg-red-50/70 dark:bg-red-950/30 border-red-300 dark:border-red-800'
                      : isHoje
                      ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800'
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                            isAtrasada
                              ? 'bg-red-600 text-white'
                              : isHoje
                              ? 'bg-amber-500 text-white'
                              : 'bg-blue-600 text-white'
                          }`}
                        >
                          {item.diaSemanaLabel}
                        </span>
                        <span className="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400">
                          {item.paciente.status}
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                        {item.paciente.nome}
                      </h4>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400">
                        CPF: {formatarCPF(item.paciente.cpf)}
                      </p>
                      <p className="text-xs text-slate-700 dark:text-slate-300 mt-1">
                        {item.motivo}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-700">
                    <button
                      onClick={() => onSelecionarPaciente(item.paciente.id)}
                      className="text-xs font-bold text-[#1351b4] dark:text-indigo-400 hover:underline"
                    >
                      Ver Ficha Completa
                    </button>

                    <button
                      onClick={() => onAbrirNovoAgendamento(item.paciente.id, 'visita')}
                      className="px-3 py-1.5 bg-[#168821] hover:bg-emerald-800 text-white text-xs font-bold rounded-lg transition-colors"
                    >
                      Registrar Visita
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* RESUMO: PACIENTES EM ATENDIMENTO + ATALHOS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Pacientes em atendimento (com gráfico de barras simples) */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 sm:p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-[#1351b4] dark:text-indigo-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Pacientes em Atendimento
              </h3>
            </div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              Total: {pacientes.length}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <button
              onClick={() => onNavegarParaBusca('GESTANTE')}
              className="p-3 bg-blue-50 dark:bg-slate-900 border border-blue-200 dark:border-slate-700 rounded-lg text-center hover:border-[#1351b4] transition-colors"
            >
              <p className="text-[11px] font-bold text-slate-600 dark:text-slate-400">Gestantes</p>
              <p className="text-2xl font-black text-[#1351b4] dark:text-indigo-400 mt-0.5">
                {gestantes.length}
              </p>
            </button>

            <button
              onClick={() => onNavegarParaBusca('PUERPERA')}
              className="p-3 bg-purple-50 dark:bg-slate-900 border border-purple-200 dark:border-slate-700 rounded-lg text-center hover:border-purple-500 transition-colors"
            >
              <p className="text-[11px] font-bold text-slate-600 dark:text-slate-400">Puérperas</p>
              <p className="text-2xl font-black text-purple-700 dark:text-purple-400 mt-0.5">
                {puerperas.length}
              </p>
            </button>

            <button
              onClick={() => onNavegarParaBusca('TODOS')}
              className="p-3 bg-red-50 dark:bg-slate-900 border border-red-200 dark:border-slate-700 rounded-lg text-center hover:border-red-500 transition-colors"
            >
              <p className="text-[11px] font-bold text-slate-600 dark:text-slate-400">Em Alerta</p>
              <p className="text-2xl font-black text-red-600 dark:text-red-400 mt-0.5">
                {emRisco.length}
              </p>
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="w-full h-3.5 bg-slate-200 dark:bg-slate-900 rounded-full overflow-hidden flex">
              <div
                style={{ width: `${percentGestantes}%` }}
                className="bg-[#1351b4] dark:bg-indigo-500 h-full"
              />
              <div
                style={{ width: `${percentPuerperas}%` }}
                className="bg-purple-600 dark:bg-purple-500 h-full"
              />
              <div
                style={{ width: `${percentRisco}%` }}
                className="bg-red-600 dark:bg-red-500 h-full"
              />
            </div>
            <div className="flex flex-wrap gap-3 text-[11px] text-slate-600 dark:text-slate-400">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#1351b4] dark:bg-indigo-500" />
                Gestantes ({gestantes.length})
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-600 dark:bg-purple-500" />
                Puérperas ({puerperas.length})
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-red-600 dark:bg-red-500" />
                Em Alerta ({emRisco.length})
              </span>
            </div>
          </div>
        </div>

        {/* Atalhos rápidos e Resumo Nota C3 */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 sm:p-5 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-700 pb-3">
              Acesso Rápido às Ações Diárias
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-3">
              <button
                onClick={() => onAbrirNovoAgendamento(undefined, 'consulta')}
                className="p-3 bg-slate-50 hover:bg-blue-50 dark:bg-slate-900 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg text-left flex items-center justify-between transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-[#1351b4] dark:text-indigo-400" />
                  <span className="text-xs font-bold text-slate-800 dark:text-white">
                    Registrar Consulta
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>

              <button
                onClick={onAbrirRelatorioC3}
                className="p-3 bg-slate-50 hover:bg-emerald-50 dark:bg-slate-900 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg text-left flex items-center justify-between transition-colors"
              >
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#168821] dark:text-teal-400" />
                  <span className="text-xs font-bold text-slate-800 dark:text-white">
                    Indicadores C3 ({resumoC3.mediaPontuacao} pts)
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>

              <button
                onClick={() => onNavegarParaBusca('TODOS')}
                className="p-3 bg-slate-50 hover:bg-blue-50 dark:bg-slate-900 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg text-left flex items-center justify-between transition-colors sm:col-span-2"
              >
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#1351b4] dark:text-indigo-400" />
                  <span className="text-xs font-bold text-slate-800 dark:text-white">
                    Pesquisar e Gerenciar Pacientes (Nome ou CPF)
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>

          <div className="p-3 bg-blue-50 dark:bg-slate-900 border border-blue-200 dark:border-slate-700 rounded-lg flex items-center justify-between text-xs">
            <span className="text-slate-700 dark:text-slate-300 font-medium">
              Média de Qualidade da Equipe (Nota C3):
            </span>
            <span className="font-black text-[#1351b4] dark:text-teal-400 text-sm">
              {resumoC3.mediaPontuacao} / 100 pts
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
