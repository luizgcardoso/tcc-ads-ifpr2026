import React, { useState } from 'react';
import { Paciente, ResultadoCalculoNotaC3 } from '../types';
import { RiskProgressBar } from './RiskProgressBar';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Baby,
  Calendar,
  Activity,
  Clock,
  ShieldAlert,
  Plus,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

interface FichaPuerperaScreenProps {
  paciente: Paciente;
  notaC3?: ResultadoCalculoNotaC3 | null;
  onVoltar: () => void;
  onVerDadosBebe: () => void;
  onNovaMovimentacao: (tipo: 'visita' | 'consulta' | 'vacina' | 'odonto') => void;
}

export const FichaPuerperaScreen: React.FC<FichaPuerperaScreenProps> = ({
  paciente,
  notaC3,
  onVoltar,
  onVerDadosBebe,
  onNovaMovimentacao,
}) => {
  const [secaoAberta, setSecaoAberta] = useState<string | null>('maisInfo');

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
      {/* Botão Superior Voltar */}
      <button
        onClick={onVoltar}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Voltar para a lista</span>
      </button>

      {/* Cartão de Identificação Principal */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5 shadow-sm space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-700 tracking-wider">
            PUÉRPERA
          </span>
          <span className="text-xs text-slate-400">CPF: {paciente.cpf}</span>
        </div>

        <h1 className="text-xl font-bold text-white tracking-tight leading-snug">{paciente.nome}</h1>
        <p className="text-xs text-slate-400">
          ACS Responsável: <strong className="text-slate-300">{paciente.profissional?.nome || 'ACS da Equipe'}</strong>
        </p>
      </div>

      {/* ALERTA: VISITA DE ACS PENDENTE (Destaque em Vermelho do Wireframe) */}
      {!temVisitaPuerperal && (
        <div className="bg-red-950/90 border-2 border-red-600 rounded-2xl p-4 shadow-md flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-6 h-6 text-red-400 shrink-0 animate-pulse" />
            <div>
              <h2 className="text-xs font-extrabold text-white uppercase tracking-wider">
                ALERTA: VISITA DE ACS PENDENTE
              </h2>
              <p className="text-[11px] text-red-200 mt-0.5">
                O Ministério da Saúde preconiza visita domiciliar prioritária na 1ª semana pós-parto.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNovaMovimentacao('visita')}
            className="px-3 py-2 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl shadow-xs shrink-0 transition-colors"
          >
            Visitar Agora
          </button>
        </div>
      )}

      {/* Risco do Puerpério */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-4 shadow-sm">
        <RiskProgressBar nivel="BAIXO" rotuloCustomizado="Puerpério Fisiológico / Baixo Risco" />
      </div>

      {/* Botão de Atalho para Dados do Bebê (Wireframe Whimsical) */}
      <button
        onClick={onVerDadosBebe}
        className="w-full p-4 bg-purple-950/70 hover:bg-purple-900 border border-purple-700 rounded-2xl flex items-center justify-between transition-colors shadow-sm"
      >
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-800 rounded-xl text-purple-200">
            <Baby className="w-5 h-5" />
          </div>
          <div className="text-left">
            <h3 className="font-bold text-white text-sm">Dados do Bebê (Recém-Nascido)</h3>
            <p className="text-xs text-purple-300">
              {bebe ? `${bebe.nome} (${bebe.sexo === 'M' ? 'Menino' : 'Menina'})` : 'Visualizar ficha neonatal'}
            </p>
          </div>
        </div>
        <ArrowRight className="w-4 h-4 text-purple-300" />
      </button>

      {/* SEÇÃO 1: Mais Informações */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden shadow-sm">
        <button
          onClick={() => alternarSecao('maisInfo')}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-750 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-purple-400" />
            <span className="text-sm font-bold text-white">Mais informações da puérpera</span>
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
                <p className="text-[11px] font-bold text-slate-400 uppercase">Data do Parto</p>
                <p className="text-sm font-bold text-white">{paciente.dataParto || 'Não informada'}</p>
              </div>

              <div>
                <p className="text-[11px] font-bold text-purple-400 uppercase">Período Puerperal</p>
                <p className="text-sm font-bold text-purple-300">Até 42 dias pós-parto</p>
              </div>

              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase">Data de Nascimento</p>
                <p className="text-sm font-semibold text-white">{paciente.dataNascimento}</p>
              </div>

              <div>
                <p className="text-[11px] font-bold text-teal-400 uppercase">Visita ACS Puerperal</p>
                <p className="text-sm font-bold text-teal-300">
                  {temVisitaPuerperal ? 'Realizada' : 'Pendente'}
                </p>
              </div>
            </div>

            {bebe && (
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-700 text-slate-300 space-y-1">
                <p className="font-bold text-white text-xs">Vínculo Materno-Infantil:</p>
                <p>Bebê: <strong>{bebe.nome}</strong> • Peso ao nascer: <strong>{bebe.pesoNascimentoGramas}g</strong></p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* SEÇÃO 2: Consultas / Visitas Realizadas no Puerpério */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden shadow-sm">
        <button
          onClick={() => alternarSecao('visitasPuerperio')}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-750 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-400" />
            <span className="text-sm font-bold text-white">Consultas e Visitas no Puerpério</span>
          </div>
          {secaoAberta === 'visitasPuerperio' ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>

        {secaoAberta === 'visitasPuerperio' && (
          <div className="px-5 pb-5 pt-1 border-t border-slate-700/80 space-y-3 text-xs">
            <div className="space-y-2">
              <p className="font-bold text-slate-400 uppercase text-[11px]">Visitas Domiciliares Pós-Parto</p>
              {visitasPuerperio.length > 0 ? (
                visitasPuerperio.map((v) => (
                  <div key={v.id} className="p-3 bg-slate-900 rounded-xl border border-slate-700">
                    <p className="font-bold text-teal-400">Data: {v.dataVisita}</p>
                    <p className="text-slate-300 mt-0.5">{v.observacoes || 'Visita puerperal realizada'}</p>
                  </div>
                ))
              ) : (
                <p className="text-red-400 italic">Nenhuma visita puerperal registrada ainda.</p>
              )}
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-700">
              <p className="font-bold text-slate-400 uppercase text-[11px]">Consultas Médicas Puerperais</p>
              {consultasPuerperio.length > 0 ? (
                consultasPuerperio.map((c) => (
                  <div key={c.id} className="p-3 bg-slate-900 rounded-xl border border-slate-700">
                    <p className="font-bold text-teal-400">Data: {c.dataConsulta}</p>
                    <p className="text-slate-300 mt-0.5">PA: {c.pressaoArterial} • Peso: {c.pesoKg}kg</p>
                  </div>
                ))
              ) : (
                <p className="text-slate-400 italic">Nenhuma consulta puerperal registrada.</p>
              )}
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => onNovaMovimentacao('visita')}
                className="flex-1 py-2 px-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Registrar Visita</span>
              </button>
              <button
                onClick={() => onNovaMovimentacao('consulta')}
                className="flex-1 py-2 px-3 bg-teal-600 hover:bg-teal-500 text-white font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors"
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
          className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-bold text-sm rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar</span>
        </button>
      </div>
    </div>
  );
};
