import React from 'react';
import { Paciente, ResultadoCalculoNotaC3 } from '../types';
import { formatarDataBR } from '../utils/formatters';
import {
  X,
  CheckCircle2,
  XCircle,
  Activity,
  Clock,
  Syringe,
  Smile,
  Plus,
} from 'lucide-react';

interface HistoricoCompletoModalProps {
  isOpen: boolean;
  onClose: () => void;
  paciente: Paciente;
  notaC3?: ResultadoCalculoNotaC3 | null;
  onNovaMovimentacao: (tipo: 'visita' | 'consulta' | 'vacina' | 'odonto') => void;
}

export const HistoricoCompletoModal: React.FC<HistoricoCompletoModalProps> = ({
  isOpen,
  onClose,
  paciente,
  notaC3,
  onNovaMovimentacao,
}) => {
  if (!isOpen) return null;

  const consultas = [...(paciente.consultas || [])].sort((a, b) =>
    b.dataConsulta.localeCompare(a.dataConsulta)
  );
  const visitas = [...(paciente.visitas || [])].sort((a, b) =>
    b.dataVisita.localeCompare(a.dataVisita)
  );
  const vacinas = [...(paciente.vacinacoes || [])].sort((a, b) =>
    b.dataAplicacao.localeCompare(a.dataAplicacao)
  );
  const odonto = [...(paciente.avaliacoesOdonto || [])].sort((a, b) =>
    b.dataAvaliacao.localeCompare(a.dataAvaliacao)
  );

  const itensNaoRealizados = (notaC3?.itens || []).filter((i) => !i.cumprida);
  const itensRealizados = (notaC3?.itens || []).filter((i) => i.cumprida);

  const acaoParaItem = (codigo: string): 'visita' | 'consulta' | 'vacina' | 'odonto' | null => {
    if (['A', 'B', 'C', 'D', 'I'].includes(codigo)) return 'consulta';
    if (['E', 'J'].includes(codigo)) return 'visita';
    if (codigo === 'F') return 'vacina';
    if (codigo === 'K') return 'odonto';
    return null;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              Histórico Completo do Atendimento
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {paciente.nome} • Realizados e pendentes ({paciente.status})
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Corpo com Scroll */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 text-xs">
          {/* 1. O QUE AINDA NÃO FOI REALIZADO (Pendências) */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-red-700 dark:text-red-400 flex items-center gap-1.5">
              <XCircle className="w-4 h-4" />
              <span>Não Realizados / Pendentes ({itensNaoRealizados.length})</span>
            </h3>

            {itensNaoRealizados.length === 0 ? (
              <div className="p-3 bg-emerald-50 dark:bg-teal-950/30 border border-emerald-200 dark:border-teal-800 rounded-lg text-emerald-800 dark:text-teal-200 font-semibold">
                Todos os itens avaliados pelo sistema foram cumpridos!
              </div>
            ) : (
              <div className="space-y-2">
                {itensNaoRealizados.map((item) => {
                  const tipoAcao = acaoParaItem(item.codigo);
                  return (
                    <div
                      key={item.codigo}
                      className="p-3 bg-red-50/60 dark:bg-red-950/20 border border-red-200 dark:border-red-900/60 rounded-xl flex flex-wrap items-center justify-between gap-2"
                    >
                      <div className="flex-1 min-w-[200px]">
                        <p className="font-bold text-slate-900 dark:text-white">
                          [{item.codigo}] {item.descricao}
                        </p>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                          {item.detalhe}
                        </p>
                      </div>

                      {tipoAcao && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onNovaMovimentacao(tipoAcao);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#1351b4] hover:bg-[#0c326f] text-white font-bold rounded-lg text-[11px] shrink-0"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Registrar</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 2. METAS JÁ CUMPRIDAS */}
          {itensRealizados.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#168821] dark:text-teal-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>Metas Cumpridas ({itensRealizados.length})</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {itensRealizados.map((item) => (
                  <div
                    key={item.codigo}
                    className="p-2.5 bg-emerald-50 dark:bg-teal-950/20 border border-emerald-200 dark:border-teal-800/60 rounded-lg"
                  >
                    <p className="font-bold text-emerald-950 dark:text-teal-200">
                      [{item.codigo}] {item.descricao}
                    </p>
                    <p className="text-[11px] text-emerald-800 dark:text-teal-400 mt-0.5">
                      {item.detalhe}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. REGISTROS CLÍNICOS DETALHADOS */}
          <div className="space-y-4 pt-3 border-t border-slate-200 dark:border-slate-700">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Registros Clínicos Realizados
            </h3>

            {/* Consultas */}
            <div className="space-y-1.5">
              <p className="font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-[#1351b4] dark:text-indigo-400" />
                <span>Consultas ({consultas.length})</span>
              </p>
              {consultas.length === 0 ? (
                <p className="text-slate-500 italic">Nenhuma consulta registrada.</p>
              ) : (
                consultas.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg space-y-1"
                  >
                    <div className="flex justify-between font-bold text-slate-900 dark:text-white">
                      <span>
                        {formatarDataBR(c.dataConsulta)} • {c.fase} ({c.idadeGestacionalSemanas}ª sem.)
                      </span>
                      <span className="text-slate-500 font-normal">
                        {c.profissional?.nome || 'Médico/Enfermeiro'}
                      </span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">
                      PA: <strong>{c.pressaoArterial}</strong> • Peso: <strong>{c.pesoKg}kg</strong> • Altura:{' '}
                      <strong>{c.alturaCm}cm</strong>
                    </p>
                    {c.observacoes && (
                      <p className="text-slate-500 dark:text-slate-400 italic">{c.observacoes}</p>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Visitas */}
            <div className="space-y-1.5">
              <p className="font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#168821] dark:text-teal-400" />
                <span>Visitas Domiciliares ({visitas.length})</span>
              </p>
              {visitas.length === 0 ? (
                <p className="text-slate-500 italic">Nenhuma visita domiciliar registrada.</p>
              ) : (
                visitas.map((v) => (
                  <div
                    key={v.id}
                    className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg space-y-1"
                  >
                    <div className="flex justify-between font-bold text-slate-900 dark:text-white">
                      <span>
                        {formatarDataBR(v.dataVisita)} • {v.fase}
                      </span>
                      <span className="text-slate-500 font-normal">
                        {v.profissional?.nome || 'ACS'}
                      </span>
                    </div>
                    {v.observacoes && (
                      <p className="text-slate-600 dark:text-slate-300">{v.observacoes}</p>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Vacinas */}
            <div className="space-y-1.5">
              <p className="font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                <Syringe className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                <span>Vacinações ({vacinas.length})</span>
              </p>
              {vacinas.length === 0 ? (
                <p className="text-slate-500 italic">Nenhuma vacina registrada.</p>
              ) : (
                vacinas.map((vac) => (
                  <div
                    key={vac.id}
                    className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg flex justify-between"
                  >
                    <span className="font-bold text-slate-900 dark:text-white">
                      {vac.vacinaNomeTipo} (Dose {vac.dose})
                    </span>
                    <span className="text-slate-600 dark:text-slate-300">
                      {formatarDataBR(vac.dataAplicacao)} ({vac.idadeGestacionalSemanas}ª sem.)
                    </span>
                  </div>
                ))
              )}
            </div>

            {/* Odonto */}
            <div className="space-y-1.5">
              <p className="font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                <Smile className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>Avaliações Odontológicas ({odonto.length})</span>
              </p>
              {odonto.length === 0 ? (
                <p className="text-slate-500 italic">Nenhuma avaliação odontológica registrada.</p>
              ) : (
                odonto.map((od) => (
                  <div
                    key={od.id}
                    className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg space-y-1"
                  >
                    <div className="flex justify-between font-bold text-slate-900 dark:text-white">
                      <span>{formatarDataBR(od.dataAvaliacao)}</span>
                      <span className="text-slate-500 font-normal">
                        {od.profissional?.nome || 'Dentista'}
                      </span>
                    </div>
                    {od.observacoes && (
                      <p className="text-slate-600 dark:text-slate-300">{od.observacoes}</p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Rodapé */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#1351b4] hover:bg-[#0c326f] text-white font-bold text-xs rounded-lg transition-colors"
          >
            Fechar Histórico
          </button>
        </div>
      </div>
    </div>
  );
};
