import React, { useState } from 'react';
import { Paciente, ResultadoCalculoNotaC3 } from '../types';
import { RiskProgressBar } from './RiskProgressBar';
import { ChecklistIndicators } from './ChecklistIndicators';
import { HistoricoCompletoModal } from './HistoricoCompletoModal';
import { formatarCPF, formatarDataBR } from '../utils/formatters';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Calendar,
  Activity,
  Smile,
  Syringe,
  FileCheck2,
  Plus,
  Baby,
  Pencil,
  Trash2,
  ClipboardList,
} from 'lucide-react';

interface FichaGestanteScreenProps {
  paciente: Paciente;
  notaC3?: ResultadoCalculoNotaC3 | null;
  onVoltar: () => void;
  onNovaMovimentacao: (tipo: 'visita' | 'consulta' | 'vacina' | 'odonto') => void;
  onRegistrarParto: () => void;
  onEditarPaciente?: (paciente: Paciente) => void;
  onExcluirPaciente?: (id: string) => void;
}

export const FichaGestanteScreen: React.FC<FichaGestanteScreenProps> = ({
  paciente,
  notaC3,
  onVoltar,
  onNovaMovimentacao,
  onRegistrarParto,
  onEditarPaciente,
  onExcluirPaciente,
}) => {
  const [secaoAberta, setSecaoAberta] = useState<string | null>('maisInfo');
  const [historicoAberto, setHistoricoAberto] = useState(false);

  const alternarSecao = (nome: string) => {
    setSecaoAberta(secaoAberta === nome ? null : nome);
  };

  const consultas = paciente.consultas || [];
  const visitas = paciente.visitas || [];
  const vacinas = paciente.vacinacoes || [];
  const odonto = paciente.avaliacoesOdonto || [];

  const ultimaConsulta = consultas[consultas.length - 1];
  const ultimaVisita = visitas[visitas.length - 1];

  return (
    <div className="space-y-4 pb-24 md:pb-12 max-w-2xl mx-auto">
      {/* Barra de Topo */}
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

      {/* Cartão Principal da Gestante */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded bg-blue-100 text-blue-900 border border-blue-300 dark:bg-indigo-950 dark:text-indigo-300 dark:border-indigo-700 tracking-wider">
            GESTANTE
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

        {/* Botão destaque para Histórico Completo (Realizados e Não Realizados) */}
        <div className="pt-2 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setHistoricoAberto(true)}
            className="flex-1 min-w-[200px] py-2.5 px-3 bg-[#1351b4] hover:bg-[#0c326f] text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5"
          >
            <ClipboardList className="w-4 h-4" />
            <span>Ver Histórico Completo (Realizados e Pendentes)</span>
          </button>

          <button
            type="button"
            onClick={onRegistrarParto}
            className="py-2.5 px-3 text-xs font-bold text-purple-800 dark:text-purple-200 bg-purple-100 hover:bg-purple-200 dark:bg-purple-950/80 dark:hover:bg-purple-900 border border-purple-300 dark:border-purple-700 rounded-lg transition-colors flex items-center gap-1.5"
          >
            <Baby className="w-4 h-4" />
            <span>Registrar Parto</span>
          </button>
        </div>
      </div>

      {/* Risco da Gestação */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-sm">
        <RiskProgressBar nivel="BAIXO" rotuloCustomizado="Baixo Risco" />
      </div>

      {/* SEÇÃO 1: Mais Informações (Todos os dados da paciente) */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm">
        <button
          onClick={() => alternarSecao('maisInfo')}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#1351b4] dark:text-indigo-400" />
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              Dados Gerais e Obstétricos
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
                  DUM
                </p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {formatarDataBR(paciente.dum)}
                </p>
              </div>

              <div>
                <p className="text-[11px] font-bold text-[#168821] dark:text-teal-400 uppercase">
                  DPP Prevista
                </p>
                <p className="text-sm font-bold text-[#168821] dark:text-teal-300">
                  {formatarDataBR(paciente.dpp)}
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
                <p className="text-[11px] font-bold text-[#1351b4] dark:text-indigo-400 uppercase">
                  Idade Gestacional
                </p>
                <p className="text-sm font-bold text-[#1351b4] dark:text-indigo-300">
                  {paciente.idadeGestacionalAtual?.formatada || 'Calculando...'}
                </p>
              </div>
            </div>

            {notaC3 && (
              <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-indigo-950/40 border border-blue-200 dark:border-indigo-800/60 rounded-xl">
                <div>
                  <p className="text-[11px] uppercase font-bold text-[#1351b4] dark:text-indigo-300">
                    Score Nota C3
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Indicador de Boas Práticas do Ministério da Saúde
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-lg font-black text-[#1351b4] dark:text-indigo-300">
                    {notaC3.pontuacaoTotal}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400"> / 100 pts</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* SEÇÃO 2: Consultas / Visitas Realizadas */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm">
        <button
          onClick={() => alternarSecao('consultasVisitas')}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#168821] dark:text-teal-400" />
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              Consultas ({consultas.length}) e Visitas ({visitas.length})
            </span>
          </div>
          {secaoAberta === 'consultasVisitas' ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>

        {secaoAberta === 'consultasVisitas' && (
          <div className="px-5 pb-5 pt-2 border-t border-slate-200 dark:border-slate-700/80 space-y-4 text-xs">
            <ChecklistIndicators
              consultasRealizadas={consultas.length}
              totalConsultas={7}
              visitasRealizadas={visitas.length}
              totalVisitas={3}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">
                  Última Consulta
                </p>
                {ultimaConsulta ? (
                  <div className="space-y-1">
                    <p className="font-semibold text-slate-900 dark:text-white">
                      Data: {formatarDataBR(ultimaConsulta.dataConsulta)}
                    </p>
                    <p className="text-slate-700 dark:text-slate-300">
                      PA: <strong className="text-[#168821] dark:text-teal-400">{ultimaConsulta.pressaoArterial}</strong> • Peso:{' '}
                      <strong>{ultimaConsulta.pesoKg}kg</strong>
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      ({ultimaConsulta.idadeGestacionalSemanas}ª semana)
                    </p>
                  </div>
                ) : (
                  <p className="text-slate-500 italic">Nenhuma consulta realizada ainda.</p>
                )}
              </div>

              <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">
                  Última Visita do ACS
                </p>
                {ultimaVisita ? (
                  <div className="space-y-1">
                    <p className="font-semibold text-slate-900 dark:text-white">
                      Data: {formatarDataBR(ultimaVisita.dataVisita)}
                    </p>
                    <p className="text-slate-700 dark:text-slate-300">
                      {ultimaVisita.observacoes || 'Acompanhamento de rotina'}
                    </p>
                  </div>
                ) : (
                  <p className="text-slate-500 italic">Nenhuma visita domiciliar registrada.</p>
                )}
              </div>
            </div>

            <div className="flex gap-2 pt-1">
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

      {/* SEÇÃO 3: Avaliação Odontológica */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm">
        <button
          onClick={() => alternarSecao('odonto')}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Smile className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              Avaliação Odontológica ({odonto.length})
            </span>
          </div>
          {secaoAberta === 'odonto' ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>

        {secaoAberta === 'odonto' && (
          <div className="px-5 pb-5 pt-2 border-t border-slate-200 dark:border-slate-700/80 space-y-3 text-xs">
            {odonto.length > 0 ? (
              odonto.map((od) => (
                <div
                  key={od.id}
                  className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-700 space-y-1"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-900 dark:text-white">
                      Data: {formatarDataBR(od.dataAvaliacao)}
                    </span>
                    <span className="text-[10px] text-[#168821] dark:text-teal-400 font-bold bg-emerald-100 dark:bg-teal-950 px-2 py-0.5 rounded border border-emerald-300 dark:border-teal-800">
                      Realizada
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400">
                    Dentista: {od.profissional?.nome || 'Cirurgião-Dentista'}
                  </p>
                  {od.observacoes && (
                    <p className="text-slate-700 dark:text-slate-300 text-[11px] mt-1">
                      {od.observacoes}
                    </p>
                  )}
                </div>
              ))
            ) : (
              <p className="text-slate-500 italic">
                Nenhum atendimento odontológico registrado na gestação.
              </p>
            )}

            <button
              onClick={() => onNovaMovimentacao('odonto')}
              className="w-full py-2.5 px-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-white font-bold rounded-lg flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Registrar Avaliação Odontológica</span>
            </button>
          </div>
        )}
      </div>

      {/* SEÇÃO 4: Vacinas */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm">
        <button
          onClick={() => alternarSecao('vacinas')}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Syringe className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              Vacinas ({vacinas.length})
            </span>
          </div>
          {secaoAberta === 'vacinas' ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>

        {secaoAberta === 'vacinas' && (
          <div className="px-5 pb-5 pt-2 border-t border-slate-200 dark:border-slate-700/80 space-y-2.5 text-xs">
            {vacinas.length > 0 ? (
              vacinas.map((vac) => (
                <div
                  key={vac.id}
                  className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-700 flex justify-between items-center"
                >
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">
                      • Vacina {vac.vacinaNomeTipo}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Dose {vac.dose} aplicada em {formatarDataBR(vac.dataAplicacao)} (
                      {vac.idadeGestacionalSemanas}ª semana)
                    </p>
                  </div>
                  <span className="text-[10px] text-[#168821] dark:text-teal-400 font-bold bg-emerald-100 dark:bg-teal-950 px-2 py-0.5 rounded border border-emerald-300 dark:border-teal-800">
                    Aplicada
                  </span>
                </div>
              ))
            ) : (
              <p className="text-slate-500 italic">Nenhuma vacina registrada até o momento.</p>
            )}

            <button
              onClick={() => onNovaMovimentacao('vacina')}
              className="w-full py-2.5 px-3 bg-purple-700 hover:bg-purple-600 text-white font-bold rounded-lg flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Registrar Vacinação</span>
            </button>
          </div>
        )}
      </div>

      {/* SEÇÃO 5: Exames (Informativo MVP) */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm">
        <button
          onClick={() => alternarSecao('exames')}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors"
        >
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-[#1351b4] dark:text-indigo-400" />
            <span className="text-sm font-bold text-slate-900 dark:text-white">Exames</span>
          </div>
          {secaoAberta === 'exames' ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>

        {secaoAberta === 'exames' && (
          <div className="px-5 pb-5 pt-2 border-t border-slate-200 dark:border-slate-700/80 space-y-2 text-xs">
            <p className="text-slate-600 dark:text-slate-400">
              Testes rápidos (Sífilis, HIV, Hepatites B e C) e ultrassom obstétrico devem ser
              conferidos no Cartão da Gestante físico até a integração laboratorial futura.
            </p>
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
