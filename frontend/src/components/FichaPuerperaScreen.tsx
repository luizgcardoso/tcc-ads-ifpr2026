import React, { useState } from 'react';
import { Paciente, ResultadoCalculoNotaC3 } from '../types';
import { RiskProgressBar } from './RiskProgressBar';
import { HistoricoCompletoModal } from './HistoricoCompletoModal';
import { formatarCPF, formatarDataBR } from '../utils/formatters';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Baby,
  Calendar,
  Clock,
  ShieldAlert,
  Plus,
  ArrowRight,
  Pencil,
  Trash2,
  ClipboardList,
} from 'lucide-react';

interface FichaPuerperaScreenProps {
  paciente: Paciente;
  notaC3?: ResultadoCalculoNotaC3 | null;
  onVoltar: () => void;
  onVerDadosBebe: () => void;
  onNovaMovimentacao: (tipo: 'visita' | 'consulta' | 'vacina' | 'odonto') => void;
  onEditarPaciente?: (paciente: Paciente) => void;
  onExcluirPaciente?: (id: string) => void;
}

export const FichaPuerperaScreen: React.FC<FichaPuerperaScreenProps> = ({
  paciente,
  notaC3,
  onVoltar,
  onVerDadosBebe,
  onNovaMovimentacao,
  onEditarPaciente,
  onExcluirPaciente,
}) => {
  const [secaoAberta, setSecaoAberta] = useState<string | null>('maisInfo');
  const [historicoAberto, setHistoricoAberto] = useState(false);

  const alternarSecao = (nome: string) => {
    setSecaoAberta(secaoAberta === nome ? null : nome);
  };

  const visitas = paciente.visitas || [];
  const visitasPuerperio = visitas.filter((v) => v.fase === 'PUERPERA');
  const temVisitaPuerperal = visitasPuerperio.length > 0;

  const consultas = paciente.consultas || [];
  const consultasPuerperio = consultas.filter((c) => c.fase === 'PUERPERA');

  const bebe = paciente.bebes && paciente.bebes.length > 0 ? paciente.bebes[0] : null;

  return (
    <div className="space-y-4 pb-24 md:pb-12 max-w-2xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          onClick={onVoltar}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-white dark:bg-slate-800 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Voltar</span>
        </button>

        <div className="flex items-center gap-2">
          {onEditarPaciente && (
            <button
              onClick={() => onEditarPaciente(paciente)}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 rounded-lg transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Alterar</span>
            </button>
          )}
          {onExcluirPaciente && (
            <button
              onClick={() => onExcluirPaciente(paciente.id)}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 hover:bg-red-100 dark:hover:bg-red-900 border border-red-200 dark:border-red-800 rounded-lg transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Excluir</span>
            </button>
          )}
        </div>
      </div>

      {/* Cartão Principal */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded bg-purple-100 text-purple-900 border border-purple-300 dark:bg-purple-950 dark:text-purple-300 dark:border-purple-700 tracking-wider">
            PUÉRPERA
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            CPF: {formatarCPF(paciente.cpf)}
          </span>
        </div>

        <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight leading-snug">
          {paciente.nome}
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          ACS Responsável:{' '}
          <strong className="text-slate-800 dark:text-slate-200">
            {paciente.profissional?.nome || 'ACS da Equipe'}
          </strong>
        </p>

        <button
          type="button"
          onClick={() => setHistoricoAberto(true)}
          className="w-full py-2.5 px-3 bg-[#1351b4] hover:bg-[#0c326f] text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5"
        >
          <ClipboardList className="w-4 h-4" />
          <span>Ver Histórico Completo (Realizados e Pendentes)</span>
        </button>
      </div>

      {/* ALERTA: VISITA DE ACS PENDENTE */}
      {!temVisitaPuerperal && (
        <div className="bg-red-50 dark:bg-red-950/90 border-2 border-red-600 rounded-xl p-4 shadow-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-6 h-6 text-red-600 dark:text-red-400 shrink-0" />
            <div>
              <h3 className="text-xs font-extrabold text-red-900 dark:text-white uppercase tracking-wider">
                ALERTA: VISITA DE ACS PENDENTE
              </h3>
              <p className="text-[11px] text-red-800 dark:text-red-200 mt-0.5">
                Visita domiciliar prioritária na 1ª semana pós-parto.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNovaMovimentacao('visita')}
            className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg shrink-0 transition-colors"
          >
            Visitar Agora
          </button>
        </div>
      )}

      {/* Risco do Puerpério */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-sm">
        <RiskProgressBar nivel="BAIXO" rotuloCustomizado="Puerpério Fisiológico / Baixo Risco" />
      </div>

      {/* Atalho Dados do Bebê */}
      {bebe && (
        <button
          onClick={onVerDadosBebe}
          className="w-full p-4 bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/70 dark:hover:bg-purple-900 border border-purple-300 dark:border-purple-700 rounded-xl flex items-center justify-between transition-colors shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-purple-200 dark:bg-purple-800 rounded-lg text-purple-900 dark:text-purple-200">
              <Baby className="w-5 h-5" />
            </div>
            <div className="text-left">
              <h3 className="font-bold text-purple-950 dark:text-white text-sm">
                Dados do Bebê (Recém-Nascido)
              </h3>
              <p className="text-xs text-purple-700 dark:text-purple-300">
                {bebe.nome} ({bebe.sexo === 'M' ? 'Menino' : 'Menina'})
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-purple-700 dark:text-purple-300" />
        </button>
      )}

      {/* SEÇÃO 1: Mais Informações */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm">
        <button
          onClick={() => alternarSecao('maisInfo')}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              Dados Gerais da Puérpera
            </span>
          </div>
          {secaoAberta === 'maisInfo' ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>

        {secaoAberta === 'maisInfo' && (
          <div className="px-5 pb-5 pt-2 border-t border-slate-200 dark:border-slate-700/80 space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-900/90 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
              <div>
                <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase">
                  Data do Parto
                </p>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {formatarDataBR(paciente.dataParto)}
                </p>
              </div>

              <div>
                <p className="text-[11px] font-bold text-purple-700 dark:text-purple-400 uppercase">
                  Período Puerperal
                </p>
                <p className="text-sm font-bold text-purple-800 dark:text-purple-300">
                  Até 42 dias pós-parto
                </p>
              </div>

              <div>
                <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase">
                  Data de Nascimento
                </p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {formatarDataBR(paciente.dataNascimento)}
                </p>
              </div>

              <div>
                <p className="text-[11px] font-bold text-[#168821] dark:text-teal-400 uppercase">
                  Visita ACS Puerperal
                </p>
                <p className="text-sm font-bold text-[#168821] dark:text-teal-300">
                  {temVisitaPuerperal ? 'Realizada' : 'Pendente'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* SEÇÃO 2: Consultas e Visitas no Puerpério */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm">
        <button
          onClick={() => alternarSecao('visitasPuerperio')}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#1351b4] dark:text-indigo-400" />
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              Consultas e Visitas no Puerpério
            </span>
          </div>
          {secaoAberta === 'visitasPuerperio' ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>

        {secaoAberta === 'visitasPuerperio' && (
          <div className="px-5 pb-5 pt-2 border-t border-slate-200 dark:border-slate-700/80 space-y-3 text-xs">
            <div className="space-y-2">
              <p className="font-bold text-slate-600 dark:text-slate-400 uppercase text-[11px]">
                Visitas Domiciliares Pós-Parto
              </p>
              {visitasPuerperio.length > 0 ? (
                visitasPuerperio.map((v) => (
                  <div
                    key={v.id}
                    className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700"
                  >
                    <p className="font-bold text-[#168821] dark:text-teal-400">
                      Data: {formatarDataBR(v.dataVisita)}
                    </p>
                    <p className="text-slate-700 dark:text-slate-300 mt-0.5">
                      {v.observacoes || 'Visita puerperal realizada'}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-red-600 dark:text-red-400 italic">
                  Nenhuma visita puerperal registrada ainda.
                </p>
              )}
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-700">
              <p className="font-bold text-slate-600 dark:text-slate-400 uppercase text-[11px]">
                Consultas Médicas Puerperais
              </p>
              {consultasPuerperio.length > 0 ? (
                consultasPuerperio.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700"
                  >
                    <p className="font-bold text-[#168821] dark:text-teal-400">
                      Data: {formatarDataBR(c.dataConsulta)}
                    </p>
                    <p className="text-slate-700 dark:text-slate-300 mt-0.5">
                      PA: {c.pressaoArterial} • Peso: {c.pesoKg}kg
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-slate-500 italic">Nenhuma consulta puerperal registrada.</p>
              )}
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => onNovaMovimentacao('visita')}
                className="flex-1 py-2.5 px-3 bg-[#1351b4] hover:bg-[#0c326f] text-white font-bold rounded-lg flex items-center justify-center gap-1.5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Registrar Visita</span>
              </button>
              <button
                onClick={() => onNovaMovimentacao('consulta')}
                className="flex-1 py-2.5 px-3 bg-[#168821] hover:bg-emerald-800 text-white font-bold rounded-lg flex items-center justify-center gap-1.5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Registrar Consulta</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Botão Inferior Voltar */}
      <div className="pt-2">
        <button
          onClick={onVoltar}
          className="w-full py-3.5 px-4 bg-[#1351b4] hover:bg-[#0c326f] text-white font-bold text-sm rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar</span>
        </button>
      </div>

      <HistoricoCompletoModal
        isOpen={historicoAberto}
        onClose={() => setHistoricoAberto(false)}
        paciente={paciente}
        notaC3={notaC3}
        onNovaMovimentacao={onNovaMovimentacao}
      />
    </div>
  );
};
