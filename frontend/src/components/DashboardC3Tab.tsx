import React, { useState } from 'react';
import { ResultadoCalculoNotaC3 } from '../types';
import { Award, CheckCircle2, XCircle, ArrowLeft, ArrowRight } from 'lucide-react';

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
  const [selectedPacienteId, setSelectedPacienteId] = useState<string>(
    pacientesScores[0]?.pacienteId || ''
  );

  const activePacienteScore =
    pacientesScores.find((p) => p.pacienteId === selectedPacienteId) || pacientesScores[0];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-slate-400">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-xs font-medium">Calculando indicadores oficiais da Nota Metodológica C3...</p>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-20 md:pb-8">
      {onVoltar && (
        <button
          onClick={onVoltar}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Voltar ao Dashboard</span>
        </button>
      )}

      {/* Top Cards Resumo Geral */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="bg-slate-800 border border-slate-700 p-5 rounded-2xl shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase font-bold text-indigo-400 tracking-wider">
              Média da Equipe (Nota C3)
            </p>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-black text-white">{mediaPontuacao}</span>
              <span className="text-slate-400 font-medium text-xs">/ 100 pontos</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              Índice de Qualidade da Atenção Primária
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-950/80 border border-indigo-700 flex items-center justify-center text-indigo-300">
            <Award className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[11px] uppercase font-bold text-slate-400 tracking-wider">
                Total de Pacientes
              </p>
              <h3 className="text-3xl font-black text-white mt-1">{totalPacientes}</h3>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 bg-teal-950 text-teal-300 border border-teal-800 rounded-md">
              Acompanhadas
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Gestantes e puérperas sob cobertura no território.
          </p>
        </div>

        <div className="bg-slate-800 border border-slate-700 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[11px] uppercase font-bold text-slate-400 tracking-wider">
                Metodologia Oficial
              </p>
              <h3 className="text-base font-bold text-white mt-1">Portaria GM/MS nº 3.493/2024</h3>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 bg-indigo-950 text-indigo-300 border border-indigo-800 rounded-md">
              11 Boas Práticas
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Cálculo determinístico baseado em consultas, PA, peso, altura e visitas.
          </p>
        </div>
      </div>

      {/* Seção Principal de Detalhamento por Gestante */}
      <div className="bg-slate-800 rounded-2xl border border-slate-700 shadow-sm overflow-hidden">
        {/* Barra superior de seleção da paciente */}
        <div className="p-4 sm:p-5 border-b border-slate-700 bg-slate-900/60 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white">
              Avaliação de Boas Práticas por Paciente
            </h3>
            <p className="text-xs text-slate-400">
              Audite o cumprimento das 11 regras da Nota C3
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-400 uppercase">Paciente:</label>
            <select
              value={activePacienteScore?.pacienteId || ''}
              onChange={(e) => setSelectedPacienteId(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-white text-xs font-semibold rounded-xl px-3 py-2 focus:border-indigo-500"
            >
              {pacientesScores.map((p) => (
                <option key={p.pacienteId} value={p.pacienteId}>
                  {p.pacienteNome} ({p.pontuacaoTotal} pts - {p.statusAcompanhamento})
                </option>
              ))}
            </select>
          </div>
        </div>

        {activePacienteScore && (
          <div className="p-5 space-y-5">
            {/* Header da Paciente Selecionada */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 p-4 rounded-xl border border-slate-700">
              <div>
                <h4 className="text-base font-bold text-white">
                  {activePacienteScore.pacienteNome}
                </h4>
                <p className="text-xs text-slate-400">
                  CPF: {activePacienteScore.cpf} • Situação:{' '}
                  <span className="font-semibold text-teal-400">
                    {activePacienteScore.statusAcompanhamento}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Score Obtido</p>
                  <p className="text-2xl font-black text-indigo-400">
                    {activePacienteScore.pontuacaoTotal}{' '}
                    <span className="text-xs font-normal text-slate-400">/ 100 pts</span>
                  </p>
                </div>

                <button
                  onClick={() => onSelectPaciente(activePacienteScore.pacienteId)}
                  className="px-3.5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-sm transition-colors"
                >
                  Abrir Ficha
                </button>
              </div>
            </div>

            {/* Barra de Progresso do Score */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold text-slate-400">
                <span>Conformidade com a Nota Metodológica C3</span>
                <span className="text-white font-bold">{activePacienteScore.percentualConformidade}%</span>
              </div>
              <div className="w-full bg-slate-900 rounded-full h-3 overflow-hidden border border-slate-700">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    activePacienteScore.percentualConformidade >= 70
                      ? 'bg-teal-500'
                      : activePacienteScore.percentualConformidade >= 40
                      ? 'bg-amber-500'
                      : 'bg-red-500'
                  }`}
                  style={{ width: `${activePacienteScore.percentualConformidade}%` }}
                />
              </div>
            </div>

            {/* Tabela das 11 Boas Práticas */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-700 text-[10px] uppercase font-bold text-slate-400 bg-slate-900/60">
                    <th className="py-2.5 px-3 w-12 text-center">Item</th>
                    <th className="py-2.5 px-3">Boa Prática Oficial</th>
                    <th className="py-2.5 px-3 w-24 text-center">Pontos</th>
                    <th className="py-2.5 px-3 w-28 text-center">Situação</th>
                    <th className="py-2.5 px-3">Diagnóstico Operacional</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/60 text-xs">
                  {activePacienteScore.itens.map((item) => (
                    <tr
                      key={item.codigo}
                      className={`hover:bg-slate-750/50 transition-colors ${
                        item.cumprida ? 'bg-teal-950/20' : ''
                      }`}
                    >
                      <td className="py-3 px-3 font-extrabold text-center text-indigo-400">
                        {item.codigo}
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-200">
                        {item.descricao}
                      </td>
                      <td className="py-3 px-3 text-center font-bold">
                        <span className={item.cumprida ? 'text-teal-400' : 'text-slate-500'}>
                          {item.pontosObtidos}
                        </span>{' '}
                        <span className="text-slate-500 font-normal">/ {item.pontosPossiveis}</span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        {item.cumprida ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-950 text-teal-300 border border-teal-800">
                            <CheckCircle2 className="w-3 h-3 text-teal-400" />
                            Cumprida
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-900 text-slate-400 border border-slate-700">
                            <XCircle className="w-3 h-3 text-slate-500" />
                            Pendente
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-slate-300 text-[11px] leading-snug">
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
