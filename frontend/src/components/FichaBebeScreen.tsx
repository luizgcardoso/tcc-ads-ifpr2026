import React, { useState } from 'react';
import { Paciente, Bebe } from '../types';
import { RiskProgressBar } from './RiskProgressBar';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Baby,
  Heart,
  Calendar,
  Activity,
  Syringe,
  Plus,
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

  // Cálculo da idade do bebê em dias ou meses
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
      {/* Botão Superior Voltar */}
      <button
        onClick={onVoltar}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Voltar para a ficha da mãe</span>
      </button>

      {/* Cartão de Identificação Principal */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5 shadow-sm space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-teal-950 text-teal-300 border border-teal-700 tracking-wider">
            BEBÊ (RECÉM-NASCIDO)
          </span>
          <span className="text-xs text-slate-400">
            Sexo: <strong>{bebe.sexo === 'M' ? 'Masculino' : 'Feminino'}</strong>
          </span>
        </div>

        <h1 className="text-xl font-bold text-white tracking-tight leading-snug">{bebe.nome}</h1>
        <p className="text-xs text-slate-400">
          Mãe:{' '}
          <button
            onClick={onVerFichaMae}
            className="text-indigo-400 hover:underline font-bold"
          >
            {pacienteMae.nome}
          </button>
        </p>
      </div>

      {/* Risco do Bebê (Barra Teal do Wireframe) */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-4 shadow-sm">
        <RiskProgressBar nivel="BAIXO" rotuloCustomizado="Recém-Nascido a Termo / Baixo Risco" />
      </div>

      {/* SEÇÃO 1: Mais Informações */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden shadow-sm">
        <button
          onClick={() => alternarSecao('maisInfo')}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-750 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Baby className="w-4 h-4 text-teal-400" />
            <span className="text-sm font-bold text-white">Mais informações do bebê</span>
          </div>
          {secaoAberta === 'maisInfo' ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>

        {secaoAberta === 'maisInfo' && (
          <div className="px-5 pb-5 pt-1 border-t border-slate-700/80 space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3 bg-slate-900/90 p-3.5 rounded-xl border border-slate-700">
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase">Data de Nascimento</p>
                <p className="text-sm font-bold text-white">{bebe.dataNascimento}</p>
              </div>

              <div>
                <p className="text-[11px] font-bold text-teal-400 uppercase">Idade Atual</p>
                <p className="text-sm font-bold text-teal-300">{calcularIdadeBebe(bebe.dataNascimento)}</p>
              </div>

              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase">Peso ao Nascer</p>
                <p className="text-sm font-semibold text-white">{bebe.pesoNascimentoGramas} gramas</p>
              </div>

              <div>
                <p className="text-[11px] font-bold text-purple-400 uppercase">Acompanhamento</p>
                <p className="text-sm font-semibold text-purple-300">Puericultura na APS</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* SEÇÃO 2: Consultas / Visitas Neonatais */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden shadow-sm">
        <button
          onClick={() => alternarSecao('visitas')}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-750 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-indigo-400" />
            <span className="text-sm font-bold text-white">Consultas e Visitas Neonatais</span>
          </div>
          {secaoAberta === 'visitas' ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>

        {secaoAberta === 'visitas' && (
          <div className="px-5 pb-5 pt-1 border-t border-slate-700/80 space-y-2 text-xs">
            <div className="bg-slate-900 p-3 rounded-xl border border-slate-700 flex justify-between items-center">
              <div>
                <p className="font-bold text-white">• Visita Domiciliar da 1ª Semana</p>
                <p className="text-[11px] text-slate-400">Avaliação do coto umbilical e amamentação</p>
              </div>
              <span className="text-[10px] text-teal-400 font-bold bg-teal-950 px-2 py-0.5 rounded border border-teal-800">
                Prioritária
              </span>
            </div>

            <div className="bg-slate-900 p-3 rounded-xl border border-slate-700 flex justify-between items-center">
              <div>
                <p className="font-bold text-white">• Teste do Pezinho & Triagem Neonatal</p>
                <p className="text-[11px] text-slate-400">Realização entre o 3º e 5º dia de vida</p>
              </div>
              <span className="text-[10px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                Padrão SUS
              </span>
            </div>
          </div>
        )}
      </div>

      {/* SEÇÃO 3: Vacinas do Bebê */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden shadow-sm">
        <button
          onClick={() => alternarSecao('vacinas')}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-750 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Syringe className="w-4 h-4 text-purple-400" />
            <span className="text-sm font-bold text-white">Vacinas do Recém-Nascido</span>
          </div>
          {secaoAberta === 'vacinas' ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>

        {secaoAberta === 'vacinas' && (
          <div className="px-5 pb-5 pt-1 border-t border-slate-700/80 space-y-2 text-xs">
            <div className="bg-slate-900 p-3 rounded-xl border border-slate-700 flex justify-between items-center">
              <div>
                <p className="font-bold text-white">• Vacina BCG</p>
                <p className="text-[11px] text-slate-400">Dose única ao nascer (Proteção tuberculose)</p>
              </div>
              <span className="text-[10px] text-teal-400 font-bold bg-teal-950 px-2 py-0.5 rounded border border-teal-800">
                Ao nascer
              </span>
            </div>

            <div className="bg-slate-900 p-3 rounded-xl border border-slate-700 flex justify-between items-center">
              <div>
                <p className="font-bold text-white">• Vacina Hepatite B</p>
                <p className="text-[11px] text-slate-400">1ª dose nas primeiras 12h após o parto</p>
              </div>
              <span className="text-[10px] text-teal-400 font-bold bg-teal-950 px-2 py-0.5 rounded border border-teal-800">
                Ao nascer
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Botão Inferior Voltar */}
      <div className="pt-2">
        <button
          onClick={onVoltar}
          className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-bold text-sm rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar para a ficha da mãe</span>
        </button>
      </div>
    </div>
  );
};
