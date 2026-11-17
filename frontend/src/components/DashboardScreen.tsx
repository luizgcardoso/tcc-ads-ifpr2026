import React, { useState } from 'react';
import { Paciente, RelatorioAlertas, ResultadoCalculoNotaC3 } from '../types';
import { UsuarioAutenticado } from '../types/auth';
import {
  Clock,
  Calendar,
  AlertTriangle,
  Users,
  Baby,
  Heart,
  FileText,
  PlusCircle,
  ChevronRight,
  ShieldAlert,
  ArrowRight,
  Activity,
  CheckCircle2,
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
  onAbrirNovoAgendamento: () => void;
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
  onAbrirRelatorioC3,
}) => {
  const [modalCalendarioVisitas, setModalCalendarioVisitas] = useState(false);
  const [modalCalendarioConsultas, setModalCalendarioConsultas] = useState(false);

  // Cálculos de pacientes
  const gestantes = pacientes.filter((p) => p.status === 'GESTANTE');
  const puerperas = pacientes.filter((p) => p.status === 'PUERPERA');
  const emRisco = relatorioAlertas?.alertas.filter((a) => a.gravidade === 'CRITICA') || [];

  // Visitas pendentes do relatório
  const visitasPendentes =
    relatorioAlertas?.alertas.filter(
      (a) => a.tipo === 'VISITA_GESTAO_ATRASADA' || a.tipo === 'VISITA_PUERPERAL_PENDENTE'
    ) || [];

  // Consultas e vacinas pendentes
  const vacinasOuConsultasPendentes =
    relatorioAlertas?.alertas.filter((a) => a.tipo === 'VACINA_DTPA_PENDENTE') || [];

  // Gráfico de barras simples: proporções
  const totalAtendimento = Math.max(1, gestantes.length + puerperas.length);
  const percentGestantes = Math.round((gestantes.length / totalAtendimento) * 100);
  const percentPuerperas = Math.round((puerperas.length / totalAtendimento) * 100);
  const percentRisco = Math.round((emRisco.length / totalAtendimento) * 100);

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Top Banner de Boas-vindas da ACS */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold tracking-wider uppercase text-indigo-400 bg-indigo-950/80 px-2 py-0.5 rounded-md border border-indigo-800">
            Painel Territorial
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-white mt-1">DASHBOARD</h1>
          <p className="text-xs text-slate-300">
            Olá, <strong className="text-white">{usuario?.nomeCompleto || 'Agente Comunitária'}</strong> ({usuario?.cargo || 'ACS'})
          </p>
        </div>

        <button
          onClick={onAbrirNovoAgendamento}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-md transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          <span>+ Novo Agendamento</span>
        </button>
      </div>

      {/* BLOCO ALERTA! (Destaque em Vermelho/Vinho do Wireframe) */}
      {relatorioAlertas && relatorioAlertas.totalAlertas > 0 && (
        <div className="bg-red-950/90 border-2 border-red-700 rounded-2xl p-5 shadow-lg shadow-red-950/40">
          <div className="flex items-center gap-2 mb-3">
            <ShieldAlert className="w-5 h-5 text-red-400 animate-pulse" />
            <h2 className="text-base font-extrabold text-white tracking-wide uppercase">ALERTA!</h2>
            <span className="text-xs font-bold px-2 py-0.5 bg-red-600 text-white rounded-full ml-auto">
              {relatorioAlertas.totalAlertas} pendências
            </span>
          </div>

          <p className="text-xs text-red-200 mb-4 leading-relaxed">
            Identificamos pendências no território com prazos vencidos ou necessidade de busca ativa imediata:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {visitasPendentes.length > 0 && (
              <button
                onClick={() => onNavegarParaBusca('TODOS')}
                className="w-full py-2.5 px-3 bg-red-900/80 hover:bg-red-800 border border-red-600 text-white text-xs font-bold rounded-xl transition-colors text-left flex items-center justify-between"
              >
                <span>VERIFICAR VISITAS PENDENTES!</span>
                <span className="bg-red-700 px-1.5 py-0.5 rounded text-[11px]">{visitasPendentes.length}</span>
              </button>
            )}

            {vacinasOuConsultasPendentes.length > 0 && (
              <button
                onClick={() => onNavegarParaBusca('GESTANTE')}
                className="w-full py-2.5 px-3 bg-red-900/80 hover:bg-red-800 border border-red-600 text-white text-xs font-bold rounded-xl transition-colors text-left flex items-center justify-between"
              >
                <span>VERIFICAR VACINAS PENDENTES!</span>
                <span className="bg-red-700 px-1.5 py-0.5 rounded text-[11px]">{vacinasOuConsultasPendentes.length}</span>
              </button>
            )}

            {emRisco.length > 0 && (
              <button
                onClick={() => onNavegarParaBusca('TODOS')}
                className="w-full py-2.5 px-3 bg-red-950 hover:bg-red-900 border border-red-500 text-red-100 text-xs font-bold rounded-xl transition-colors text-left flex items-center justify-between"
              >
                <span>SITUAÇÃO DE ALTO RISCO!</span>
                <span className="bg-red-600 text-white px-1.5 py-0.5 rounded text-[11px]">{emRisco.length}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Grid: Visitas e Consultas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Bloco Visitas */}
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-700 pb-3">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-400" />
              <h2 className="text-base font-bold text-white">Visitas</h2>
            </div>
            <span className="text-xs font-medium text-slate-400">ACS no Território</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => onNavegarParaBusca('TODOS')}
              className="p-3 bg-slate-900 hover:bg-slate-750 border border-slate-700 rounded-xl text-left transition-colors group"
            >
              <p className="text-[11px] uppercase font-semibold text-slate-400">Pendentes</p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-black text-white">{visitasPendentes.length}</span>
                {visitasPendentes.length > 0 && (
                  <span className="text-[11px] text-red-400 font-bold">Atrasadas</span>
                )}
              </div>
              <p className="text-[11px] text-indigo-400 mt-2 flex items-center gap-1 group-hover:underline">
                <span>Ver lista</span>
                <ChevronRight className="w-3 h-3" />
              </p>
            </button>

            <button
              onClick={() => setModalCalendarioVisitas(true)}
              className="p-3 bg-slate-900 hover:bg-slate-750 border border-slate-700 rounded-xl text-left transition-colors group"
            >
              <p className="text-[11px] uppercase font-semibold text-slate-400">Calendário de visitas</p>
              <div className="flex items-baseline gap-2 mt-1">
                <Calendar className="w-5 h-5 text-slate-300 mt-1" />
                <span className="text-xs font-medium text-slate-300">Cronograma</span>
              </div>
              <p className="text-[11px] text-indigo-400 mt-2 flex items-center gap-1 group-hover:underline">
                <span>Visualizar</span>
                <ChevronRight className="w-3 h-3" />
              </p>
            </button>
          </div>
        </div>

        {/* Bloco Consultas */}
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-700 pb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-teal-400" />
              <h2 className="text-base font-bold text-white">Consultas</h2>
            </div>
            <span className="text-xs font-medium text-slate-400">Médico & Enfermagem</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => onNavegarParaBusca('GESTANTE')}
              className="p-3 bg-slate-900 hover:bg-slate-750 border border-slate-700 rounded-xl text-left transition-colors group"
            >
              <p className="text-[11px] uppercase font-semibold text-slate-400">Pendentes</p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-black text-white">{vacinasOuConsultasPendentes.length}</span>
                <span className="text-[11px] text-amber-400 font-bold">Acompanhar</span>
              </div>
              <p className="text-[11px] text-indigo-400 mt-2 flex items-center gap-1 group-hover:underline">
                <span>Ver pendências</span>
                <ChevronRight className="w-3 h-3" />
              </p>
            </button>

            <button
              onClick={() => setModalCalendarioConsultas(true)}
              className="p-3 bg-slate-900 hover:bg-slate-750 border border-slate-700 rounded-xl text-left transition-colors group"
            >
              <p className="text-[11px] uppercase font-semibold text-slate-400">Calendário de consultas</p>
              <div className="flex items-baseline gap-2 mt-1">
                <Calendar className="w-5 h-5 text-slate-300 mt-1" />
                <span className="text-xs font-medium text-slate-300">Agenda UBS</span>
              </div>
              <p className="text-[11px] text-indigo-400 mt-2 flex items-center gap-1 group-hover:underline">
                <span>Visualizar</span>
                <ChevronRight className="w-3 h-3" />
              </p>
            </button>
          </div>
        </div>
      </div>

      {/* Bloco Pacientes em Atendimento (Gráfico de Barras Simples do Wireframe) */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-700 pb-3">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-400" />
            <h2 className="text-base font-bold text-white">Pacientes em atendimento</h2>
          </div>
          <span className="text-xs text-slate-400 font-medium">Total: {pacientes.length}</span>
        </div>

        {/* Estatísticas numéricas */}
        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={() => onNavegarParaBusca('GESTANTE')}
            className="p-3 bg-slate-900 border border-slate-700 rounded-xl text-center hover:border-indigo-500 transition-colors"
          >
            <p className="text-xs text-slate-400 font-medium">Gestantes</p>
            <p className="text-2xl font-black text-indigo-400 mt-0.5">{gestantes.length}</p>
          </button>

          <button
            onClick={() => onNavegarParaBusca('PUERPERA')}
            className="p-3 bg-slate-900 border border-slate-700 rounded-xl text-center hover:border-purple-500 transition-colors"
          >
            <p className="text-xs text-slate-400 font-medium">Puérperas</p>
            <p className="text-2xl font-black text-purple-400 mt-0.5">{puerperas.length}</p>
          </button>

          <button
            onClick={() => onNavegarParaBusca('TODOS')}
            className="p-3 bg-slate-900 border border-slate-700 rounded-xl text-center hover:border-red-500 transition-colors"
          >
            <p className="text-xs text-slate-400 font-medium">Em Risco</p>
            <p className="text-2xl font-black text-red-400 mt-0.5">{emRisco.length}</p>
          </button>
        </div>

        {/* Gráfico de Barras Simples (Horizontal / Proporcional) */}
        <div className="space-y-2 pt-2">
          <div className="flex justify-between text-xs text-slate-400 font-semibold">
            <span>Distribuição de Pacientes no Território</span>
            <span>100% Cobertura</span>
          </div>
          <div className="w-full h-4 bg-slate-900 rounded-full overflow-hidden flex border border-slate-700">
            <div
              style={{ width: `${percentGestantes}%` }}
              className="bg-indigo-500 h-full transition-all duration-500"
              title={`Gestantes: ${gestantes.length}`}
            />
            <div
              style={{ width: `${percentPuerperas}%` }}
              className="bg-purple-500 h-full transition-all duration-500"
              title={`Puérperas: ${puerperas.length}`}
            />
            <div
              style={{ width: `${percentRisco}%` }}
              className="bg-red-500 h-full transition-all duration-500"
              title={`Em Risco: ${emRisco.length}`}
            />
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 pt-1">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
              Gestantes ({gestantes.length})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
              Puérperas ({puerperas.length})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
              Em Risco ({emRisco.length})
            </span>
          </div>
        </div>
      </div>

      {/* Atalhos Rápidos (Wireframe Whimsical) */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5 shadow-sm space-y-3">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider">Atalhos Operacionais</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            onClick={onAbrirNovoAgendamento}
            className="py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Novo Agendamento</span>
          </button>

          <button
            onClick={onAbrirRelatorioC3}
            className="py-3 px-4 bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            <FileText className="w-4 h-4 text-teal-400" />
            <span>Relatórios & Nota C3 ({resumoC3.mediaPontuacao} pts)</span>
          </button>

          <button
            onClick={() => setModalCalendarioConsultas(true)}
            className="py-3 px-4 bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            <Calendar className="w-4 h-4 text-indigo-400" />
            <span>Calendário de consultas</span>
          </button>
        </div>
      </div>

      {/* Modais de Calendário (Visitas e Consultas) */}
      {modalCalendarioVisitas && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5 max-w-md w-full space-y-4">
            <div className="flex justify-between items-center border-b border-slate-700 pb-3">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <Calendar className="w-4 h-4 text-indigo-400" />
                Calendário de Visitas Domiciliares
              </h3>
              <button
                onClick={() => setModalCalendarioVisitas(false)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto text-xs">
              {pacientes.map((p) => (
                <div
                  key={p.id}
                  onClick={() => {
                    setModalCalendarioVisitas(false);
                    onSelecionarPaciente(p.id);
                  }}
                  className="p-3 bg-slate-900 border border-slate-700 hover:border-indigo-500 rounded-xl cursor-pointer transition-colors flex justify-between items-center"
                >
                  <div>
                    <p className="font-bold text-white">{p.nome}</p>
                    <p className="text-[11px] text-slate-400">
                      {p.status} • DPP: {p.dpp}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-indigo-400" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {modalCalendarioConsultas && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5 max-w-md w-full space-y-4">
            <div className="flex justify-between items-center border-b border-slate-700 pb-3">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <Calendar className="w-4 h-4 text-teal-400" />
                Calendário de Consultas na UBS
              </h3>
              <button
                onClick={() => setModalCalendarioConsultas(false)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto text-xs">
              {pacientes.map((p) => (
                <div
                  key={p.id}
                  onClick={() => {
                    setModalCalendarioConsultas(false);
                    onSelecionarPaciente(p.id);
                  }}
                  className="p-3 bg-slate-900 border border-slate-700 hover:border-teal-500 rounded-xl cursor-pointer transition-colors flex justify-between items-center"
                >
                  <div>
                    <p className="font-bold text-white">{p.nome}</p>
                    <p className="text-[11px] text-slate-400">
                      Consultas registradas: {p.consultas?.length || 0}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-teal-400" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
