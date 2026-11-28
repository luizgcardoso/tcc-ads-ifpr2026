import React, { useState } from 'react';
import { Paciente, Bebe } from '../types';
import { RiskProgressBar } from './RiskProgressBar';
import { formatarDataBR } from '../utils/formatters';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Baby,
  Activity,
  Syringe,
} from 'lucide-react';

interface FichaBebeScreenProps {
  pacienteMae: Paciente;
  bebe: Bebe;
  onVoltar: () => void;
  onVerFichaMae: () => void;
}

export const FichaBebeScreen: React.FC<FichaBebeScreenProps> = ({
  pacienteMae,
  bebe,
  onVoltar,
  onVerFichaMae,
}) => {
  const [secaoAberta, setSecaoAberta] = useState<string | null>('maisInfo');

  const alternarSecao = (nome: string) => {
    setSecaoAberta(secaoAberta === nome ? null : nome);
  };

  const calcularIdadeBebe = (dataNasc: string) => {
    const dNasc = new Date(dataNasc);
    const dHoje = new Date();
    const diffMs = Math.max(0, dHoje.getTime() - dNasc.getTime());
    const dias = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (dias < 30) return `${dias} dias de vida`;
    const meses = Math.floor(dias / 30);
    return `${meses} mês(es) e ${dias % 30} dias`;
  };

  return (
    <div className="space-y-4 pb-24 md:pb-12 max-w-2xl mx-auto">
      <button
        onClick={onVoltar}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-white dark:bg-slate-800 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Voltar para a ficha da mãe</span>
      </button>

      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-sm space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300 dark:bg-teal-950 dark:text-teal-300 dark:border-teal-700 tracking-wider">
            BEBÊ (RECÉM-NASCIDO)
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Sexo: <strong>{bebe.sexo === 'M' ? 'Masculino' : 'Feminino'}</strong>
          </span>
        </div>

        <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight leading-snug">
          {bebe.nome}
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Mãe:{' '}
          <button
            onClick={onVerFichaMae}
            className="text-[#1351b4] dark:text-indigo-400 hover:underline font-bold"
          >
            {pacienteMae.nome}
          </button>
        </p>
      </div>

      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-sm">
        <RiskProgressBar nivel="BAIXO" rotuloCustomizado="Recém-Nascido a Termo / Baixo Risco" />
      </div>

      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm">
        <button
          onClick={() => alternarSecao('maisInfo')}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Baby className="w-4 h-4 text-[#168821] dark:text-teal-400" />
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              Dados de Nascimento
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
                  Data de Nascimento
                </p>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {formatarDataBR(bebe.dataNascimento)}
                </p>
              </div>

              <div>
                <p className="text-[11px] font-bold text-[#168821] dark:text-teal-400 uppercase">
                  Idade Atual
                </p>
                <p className="text-sm font-bold text-[#168821] dark:text-teal-300">
                  {calcularIdadeBebe(bebe.dataNascimento)}
                </p>
              </div>

              <div>
                <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase">
                  Peso ao Nascer
                </p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {bebe.pesoNascimentoGramas} gramas
                </p>
              </div>

              <div>
                <p className="text-[11px] font-bold text-purple-700 dark:text-purple-400 uppercase">
                  Acompanhamento
                </p>
                <p className="text-sm font-semibold text-purple-800 dark:text-purple-300">
                  Puericultura na APS
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm">
        <button
          onClick={() => alternarSecao('visitas')}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#1351b4] dark:text-indigo-400" />
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              Consultas e Triagem Neonatal
            </span>
          </div>
          {secaoAberta === 'visitas' ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>

        {secaoAberta === 'visitas' && (
          <div className="px-5 pb-5 pt-2 border-t border-slate-200 dark:border-slate-700/80 space-y-2 text-xs">
            <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-700 flex justify-between items-center">
              <div>
                <p className="font-bold text-slate-900 dark:text-white">
                  • Visita Domiciliar da 1ª Semana
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Avaliação do coto umbilical e amamentação
                </p>
              </div>
              <span className="text-[10px] text-[#168821] dark:text-teal-400 font-bold bg-emerald-100 dark:bg-teal-950 px-2 py-0.5 rounded border border-emerald-300 dark:border-teal-800">
                Prioritária
              </span>
            </div>

            <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-700 flex justify-between items-center">
              <div>
                <p className="font-bold text-slate-900 dark:text-white">
                  • Teste do Pezinho & Triagem Neonatal
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Realização entre o 3º e 5º dia de vida
                </p>
              </div>
              <span className="text-[10px] text-slate-600 dark:text-slate-400 bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded">
                Padrão SUS
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm">
        <button
          onClick={() => alternarSecao('vacinas')}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Syringe className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              Vacinas ao Nascer
            </span>
          </div>
          {secaoAberta === 'vacinas' ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>

        {secaoAberta === 'vacinas' && (
          <div className="px-5 pb-5 pt-2 border-t border-slate-200 dark:border-slate-700/80 space-y-2 text-xs">
            <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-700 flex justify-between items-center">
              <div>
                <p className="font-bold text-slate-900 dark:text-white">• Vacina BCG</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Dose única ao nascer
                </p>
              </div>
              <span className="text-[10px] text-[#168821] dark:text-teal-400 font-bold bg-emerald-100 dark:bg-teal-950 px-2 py-0.5 rounded border border-emerald-300 dark:border-teal-800">
                Ao nascer
              </span>
            </div>

            <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-700 flex justify-between items-center">
              <div>
                <p className="font-bold text-slate-900 dark:text-white">• Vacina Hepatite B</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  1ª dose nas primeiras 12h após o parto
                </p>
              </div>
              <span className="text-[10px] text-[#168821] dark:text-teal-400 font-bold bg-emerald-100 dark:bg-teal-950 px-2 py-0.5 rounded border border-emerald-300 dark:border-teal-800">
                Ao nascer
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="pt-2">
        <button
          onClick={onVoltar}
          className="w-full py-3.5 px-4 bg-[#1351b4] hover:bg-[#0c326f] text-white font-bold text-sm rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar para a ficha da mãe</span>
        </button>
      </div>
    </div>
  );
};
