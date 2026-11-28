import React, { useState } from 'react';
import { ResultadoCalculoNotaC3 } from '../types';
import { formatarCPF } from '../utils/formatters';
import { Award, CheckCircle2, XCircle, ArrowLeft, Search } from 'lucide-react';

interface DashboardC3TabProps {
  pacientesScores: ResultadoCalculoNotaC3[];
  mediaPontuacao: number;
  totalPacientes: number;
  loading: boolean;
  onSelectPaciente: (pacienteId: string) => void;
  onVoltar?: () => void;
}

export const DashboardC3Tab: React.FC<DashboardC3TabProps> = ({
  pacientesScores,
  mediaPontuacao,
  totalPacientes,
  loading,
  onSelectPaciente,
  onVoltar,
}) => {
  const [busca, setBusca] = useState('');
  const [selectedPacienteId, setSelectedPacienteId] = useState<string>(
    pacientesScores[0]?.pacienteId || ''
  );

  // Filtro por Nome ou CPF na tela de Indicadores Nota C3
  const scoresFiltrados = pacientesScores.filter((p) => {
    const termo = busca.trim().toLowerCase();
    const cpfTermo = busca.replace(/\D/g, '');
    if (!termo) return true;
    return (
      p.pacienteNome.toLowerCase().includes(termo) ||
      (cpfTermo.length > 0 && p.cpf.replace(/\D/g, '').includes(cpfTermo))
    );
  });

  const activePacienteScore =
    scoresFiltrados.find((p) => p.pacienteId === selectedPacienteId) || scoresFiltrados[0];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-slate-500 dark:text-slate-400">
        <div className="w-8 h-8 border-4 border-[#1351b4] border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-xs font-medium">Calculando indicadores oficiais da Nota Metodológica C3...</p>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-24 md:pb-8">
      {onVoltar && (
        <button
          onClick={onVoltar}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-white dark:bg-slate-800 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Voltar ao Início</span>
        </button>
      )}

      {/* Top Cards Resumo Geral */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-5 rounded-xl shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase font-bold text-[#1351b4] dark:text-indigo-400 tracking-wider">
              Média da Equipe (Nota C3)
            </p>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-black text-slate-900 dark:text-white">
                {mediaPontuacao}
              </span>
              <span className="text-slate-500 dark:text-slate-400 font-medium text-xs">
                / 100 pontos
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
              Qualidade do Pré-natal e Puerpério
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-indigo-950/80 border border-blue-200 dark:border-indigo-700 flex items-center justify-center text-[#1351b4] dark:text-indigo-300">
            <Award className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-5 rounded-xl shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[11px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">
                Total de Pacientes
              </p>
              <h3 className="text-3xl font-black text-slate-900 dark:text-white mt-1">
                {totalPacientes}
              </h3>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 dark:bg-teal-950 dark:text-teal-300 border border-emerald-300 dark:border-teal-800 rounded-md">
              Ativas
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
            Gestantes e puérperas avaliadas no território.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-5 rounded-xl shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[11px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">
                Referência SUS
              </p>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                Nota Metodológica C3
              </h3>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-100 text-blue-800 dark:bg-indigo-950 dark:text-indigo-300 border border-blue-300 dark:border-indigo-800 rounded-md">
              11 Boas Práticas
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
            Consultas, pressão arterial, peso/altura, visitas ACS, dTpa e odonto.
          </p>
        </div>
      </div>

      {/* Campo de Pesquisa por Nome ou CPF + Seletor */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 space-y-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Avaliação Individual de Boas Práticas (Nota C3)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pesquise por nome ou CPF para consultar os pontos da gestante ou puérpera
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Pesquisar paciente por nome ou CPF..."
                className="w-full pl-9 pr-3 py-2.5 text-sm"
              />
            </div>

            <select
              value={activePacienteScore?.pacienteId || ''}
              onChange={(e) => setSelectedPacienteId(e.target.value)}
              className="w-full px-3 py-2.5 text-xs font-semibold"
            >
              {scoresFiltrados.length === 0 ? (
                <option value="">Nenhuma paciente encontrada</option>
              ) : (
                scoresFiltrados.map((p) => (
                  <option key={p.pacienteId} value={p.pacienteId}>
                    {p.pacienteNome} ({p.pontuacaoTotal} pts - {p.statusAcompanhamento})
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        {!activePacienteScore ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            Nenhuma paciente encontrada para a pesquisa informada.
          </div>
        ) : (
          <div className="p-5 space-y-5">
            {/* Header da Paciente Selecionada */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
              <div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white">
                  {activePacienteScore.pacienteNome}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  CPF: {formatarCPF(activePacienteScore.cpf)} • Situação:{' '}
                  <span className="font-bold text-[#1351b4] dark:text-teal-400">
                    {activePacienteScore.statusAcompanhamento}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                    Score Obtido
                  </p>
                  <p className="text-2xl font-black text-[#1351b4] dark:text-indigo-400">
                    {activePacienteScore.pontuacaoTotal}{' '}
                    <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                      / 100 pts
                    </span>
                  </p>
                </div>

                <button
                  onClick={() => onSelectPaciente(activePacienteScore.pacienteId)}
                  className="px-3.5 py-2 text-xs font-bold text-white bg-[#1351b4] hover:bg-[#0c326f] rounded-lg shadow-sm transition-colors"
                >
                  Abrir Ficha Completa
                </button>
              </div>
            </div>

            {/* Barra de Progresso do Score */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
                <span>Conformidade com a Nota Metodológica C3</span>
                <span className="text-slate-900 dark:text-white font-bold">
                  {activePacienteScore.percentualConformidade}%
                </span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-900 rounded-full h-3 overflow-hidden border border-slate-300 dark:border-slate-700">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    activePacienteScore.percentualConformidade >= 70
                      ? 'bg-[#168821] dark:bg-teal-500'
                      : activePacienteScore.percentualConformidade >= 40
                      ? 'bg-amber-500'
                      : 'bg-red-600'
                  }`}
                  style={{ width: `${activePacienteScore.percentualConformidade}%` }}
                />
              </div>
            </div>

            {/* Lista / Tabela das 11 Boas Práticas */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/60">
                    <th className="py-2.5 px-3 w-12 text-center">Item</th>
                    <th className="py-2.5 px-3">Boa Prática Oficial</th>
                    <th className="py-2.5 px-3 w-24 text-center">Pontos</th>
                    <th className="py-2.5 px-3 w-28 text-center">Situação</th>
                    <th className="py-2.5 px-3">Detalhe</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700/60 text-xs">
                  {activePacienteScore.itens.map((item) => (
                    <tr
                      key={item.codigo}
                      className={
                        item.cumprida
                          ? 'bg-emerald-50/50 dark:bg-teal-950/20'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-700/30'
                      }
                    >
                      <td className="py-3 px-3 font-extrabold text-center text-[#1351b4] dark:text-indigo-400">
                        {item.codigo}
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-800 dark:text-slate-200">
                        {item.descricao}
                      </td>
                      <td className="py-3 px-3 text-center font-bold">
                        <span
                          className={
                            item.cumprida
                              ? 'text-[#168821] dark:text-teal-400'
                              : 'text-slate-400 dark:text-slate-500'
                          }
                        >
                          {item.pontosObtidos}
                        </span>{' '}
                        <span className="text-slate-400 dark:text-slate-500 font-normal">
                          / {item.pontosPossiveis}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        {item.cumprida ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300 dark:bg-teal-950 dark:text-teal-300 dark:border-teal-800">
                            <CheckCircle2 className="w-3 h-3 text-[#168821] dark:text-teal-400" />
                            Cumprida
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-300 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-700">
                            <XCircle className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                            Pendente
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300 text-[11px] leading-snug">
                        {item.detalhe}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
