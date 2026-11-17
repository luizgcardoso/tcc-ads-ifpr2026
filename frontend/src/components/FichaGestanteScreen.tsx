import React, { useState } from 'react';
import { Paciente, ResultadoCalculoNotaC3 } from '../types';
import { RiskProgressBar } from './RiskProgressBar';
import { ChecklistIndicators } from './ChecklistIndicators';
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
  Clock,
  Award,
  AlertCircle,
  Baby,
} from 'lucide-react';

interface FichaGestanteScreenProps {
  paciente: Paciente;
  notaC3?: ResultadoCalculoNotaC3 | null;
  onVoltar: () => void;
  onNovaMovimentacao: (tipo: 'visita' | 'consulta' | 'vacina' | 'odonto') => void;
  onRegistrarParto: () => void;
}

export const FichaGestanteScreen: React.FC<FichaGestanteScreenProps> = ({
  paciente,
  notaC3,
  onVoltar,
  onNovaMovimentacao,
  onRegistrarParto,
}) => {
  // Controle de expansão das seções (conforme wireframe de subtelas/acordeões)
  const [secaoAberta, setSecaoAberta] = useState<string | null>('maisInfo');

  const alternarSecao = (nome: string) => {
    setSecaoAberta(secaoAberta === nome ? null : nome);
  };

  const consultas = paciente.consultas || [];
  const visitas = paciente.visitas || [];
  const vacinas = paciente.vacinacoes || [];
  const odonto = paciente.avaliacoesOdonto || [];

  const ultimaConsulta = consultas[consultas.length - 1];
  const ultimaVisita = visitas[visitas.length - 1];
  const ultimaOdonto = odonto[odonto.length - 1];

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

      {/* Cartão de Identificação Principal (Wireframe Whimsical) */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5 shadow-sm space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-700 tracking-wider">
            GESTANTE
          </span>
          <span className="text-xs text-slate-400">CPF: {paciente.cpf}</span>
        </div>

        <h1 className="text-xl font-bold text-white tracking-tight leading-snug">{paciente.nome}</h1>
        <p className="text-xs text-slate-400">
          ACS Responsável: <strong className="text-slate-300">{paciente.profissional?.nome || 'ACS da Equipe'}</strong>
        </p>

        {/* Ação Rápida: Registrar Parto se a gestação estiver no termo */}
        <div className="pt-2 flex justify-end">
          <button
            onClick={onRegistrarParto}
            className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold text-purple-300 bg-purple-950/80 hover:bg-purple-900 border border-purple-700 rounded-lg transition-colors"
          >
            <Baby className="w-3.5 h-3.5" />
            <span>Registrar Parto / Transição Puérpera</span>
          </button>
        </div>
      </div>

      {/* Risco da Gestação (Barra Verde-Água / Teal do Wireframe) */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-4 shadow-sm">
        <RiskProgressBar nivel="BAIXO" rotuloCustomizado="Baixo Risco" />
      </div>

      {/* SEÇÃO 1: Mais Informações */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden shadow-sm">
        <button
          onClick={() => alternarSecao('maisInfo')}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-750 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-indigo-400" />
            <span className="text-sm font-bold text-white">Mais informações</span>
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
                <p className="text-[11px] font-bold text-slate-400 uppercase">DUM</p>
                <p className="text-sm font-semibold text-white">{paciente.dum}</p>
              </div>

              <div>
                <p className="text-[11px] font-bold text-teal-400 uppercase">DPP Prevista</p>
                <p className="text-sm font-bold text-teal-300">{paciente.dpp}</p>
              </div>

              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase">Data de Nascimento</p>
                <p className="text-sm font-semibold text-white">{paciente.dataNascimento}</p>
              </div>

              <div>
                <p className="text-[11px] font-bold text-indigo-400 uppercase">Idade Gestacional</p>
                <p className="text-sm font-bold text-indigo-300">
                  {paciente.idadeGestacionalAtual?.formatada || 'Calculando...'}
                </p>
              </div>
            </div>

            {notaC3 && (
              <div className="flex items-center justify-between p-3 bg-indigo-950/40 border border-indigo-800/60 rounded-xl">
                <div>
                  <p className="text-[11px] uppercase font-bold text-indigo-300">Score Nota C3</p>
                  <p className="text-xs text-slate-400">Indicador do Ministério da Saúde</p>
                </div>
                <div className="text-right">
                  <span className="text-lg font-black text-indigo-300">{notaC3.pontuacaoTotal}</span>
                  <span className="text-xs text-slate-400"> / 100 pts</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* SEÇÃO 2: Consultas / Visitas Realizadas (Com Indicadores de 1 a 7 e 1 a 3) */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden shadow-sm">
        <button
          onClick={() => alternarSecao('consultasVisitas')}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-750 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-teal-400" />
            <span className="text-sm font-bold text-white">Consultas / Visitas Realizadas</span>
          </div>
          {secaoAberta === 'consultasVisitas' ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>

        {secaoAberta === 'consultasVisitas' && (
          <div className="px-5 pb-5 pt-1 border-t border-slate-700/80 space-y-4 text-xs">
            {/* Checklist Visual do Wireframe */}
            <ChecklistIndicators
              consultasRealizadas={consultas.length}
              totalConsultas={7}
              visitasRealizadas={visitas.length}
              totalVisitas={3}
            />

            {/* Resumo da última consulta e última visita */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-700">
                <p className="text-[11px] font-bold text-slate-400 uppercase mb-1">Última Consulta</p>
                {ultimaConsulta ? (
                  <div className="space-y-1">
                    <p className="font-semibold text-white">Data: {ultimaConsulta.dataConsulta}</p>
                    <p className="text-slate-300">
                      PA: <strong className="text-teal-400">{ultimaConsulta.pressaoArterial}</strong> • Peso:{' '}
                      <strong>{ultimaConsulta.pesoKg}kg</strong>
                    </p>
                    <p className="text-[11px] text-slate-400">({ultimaConsulta.idadeGestacionalSemanas}ª semana)</p>
                  </div>
                ) : (
                  <p className="text-slate-500 italic">Nenhuma consulta realizada ainda.</p>
                )}
              </div>

              <div className="bg-slate-900 p-3 rounded-xl border border-slate-700">
                <p className="text-[11px] font-bold text-slate-400 uppercase mb-1">Última Visita do ACS</p>
                {ultimaVisita ? (
                  <div className="space-y-1">
                    <p className="font-semibold text-white">Data: {ultimaVisita.dataVisita}</p>
                    <p className="text-slate-300">{ultimaVisita.observacoes || 'Acompanhamento de rotina'}</p>
                  </div>
                ) : (
                  <p className="text-slate-500 italic">Nenhuma visita domiciliar registrada.</p>
                )}
              </div>
            </div>

            {/* Ações de Registro Rápido */}
            <div className="flex gap-2 pt-1">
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

      {/* SEÇÃO 3: Avaliação Odontológica */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden shadow-sm">
        <button
          onClick={() => alternarSecao('odonto')}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-750 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Smile className="w-4 h-4 text-amber-400" />
            <span className="text-sm font-bold text-white">Avaliação odontológica</span>
          </div>
          {secaoAberta === 'odonto' ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>

        {secaoAberta === 'odonto' && (
          <div className="px-5 pb-5 pt-1 border-t border-slate-700/80 space-y-3 text-xs">
            {odonto.length > 0 ? (
              odonto.map((od) => (
                <div key={od.id} className="bg-slate-900 p-3 rounded-xl border border-slate-700 space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-white">Data: {od.dataAvaliacao}</span>
                    <span className="text-[10px] text-teal-400 font-bold bg-teal-950 px-2 py-0.5 rounded border border-teal-800">
                      Realizada
                    </span>
                  </div>
                  <p className="text-slate-400">Dentista: {od.profissional?.nome || 'Cirurgião-Dentista'}</p>
                  {od.observacoes && <p className="text-slate-300 text-[11px] mt-1">{od.observacoes}</p>}
                </div>
              ))
            ) : (
              <p className="text-slate-400 italic">Nenhum atendimento odontológico registrado na gestação.</p>
            )}

            <button
              onClick={() => onNovaMovimentacao('odonto')}
              className="w-full py-2 px-3 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Registrar Avaliação Odontológica</span>
            </button>
          </div>
        )}
      </div>

      {/* SEÇÃO 4: Exames (Wireframe Whimsical) */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden shadow-sm">
        <button
          onClick={() => alternarSecao('exames')}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-750 transition-colors"
        >
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-indigo-400" />
            <span className="text-sm font-bold text-white">Exames</span>
          </div>
          {secaoAberta === 'exames' ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>

        {secaoAberta === 'exames' && (
          <div className="px-5 pb-5 pt-1 border-t border-slate-700/80 space-y-2.5 text-xs">
            <div className="bg-slate-900 p-3 rounded-xl border border-slate-700 flex justify-between items-center">
              <div>
                <p className="font-bold text-white">• Teste Rápido (Sífilis / HIV / Hepatites)</p>
                <p className="text-[11px] text-slate-400">1º e 3º Trimestres (Triagem APS)</p>
              </div>
              <span className="text-[10px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                Pendente
              </span>
            </div>

            <div className="bg-slate-900 p-3 rounded-xl border border-slate-700 flex justify-between items-center">
              <div>
                <p className="font-bold text-white">• Ultrassom Obstétrico</p>
                <p className="text-[11px] text-slate-400">Avaliação morfológica e idade gestacional</p>
              </div>
              <span className="text-[10px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                Pendente
              </span>
            </div>

            <p className="text-[11px] text-amber-300/80 bg-amber-950/30 border border-amber-900/50 p-2.5 rounded-lg">
              * Nota: O módulo de exames laboratoriais detalhados está mapeado em FRONTEND_PENDENCIAS.md para futura integração ao laboratório do SUS.
            </p>
          </div>
        )}
      </div>

      {/* SEÇÃO 5: Vacinas (dTpa >=20 sem, VSR >=28 sem, outras) */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden shadow-sm">
        <button
          onClick={() => alternarSecao('vacinas')}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-750 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Syringe className="w-4 h-4 text-purple-400" />
            <span className="text-sm font-bold text-white">Vacinas</span>
          </div>
          {secaoAberta === 'vacinas' ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>

        {secaoAberta === 'vacinas' && (
          <div className="px-5 pb-5 pt-1 border-t border-slate-700/80 space-y-2.5 text-xs">
            {vacinas.length > 0 ? (
              vacinas.map((vac) => (
                <div key={vac.id} className="bg-slate-900 p-3 rounded-xl border border-slate-700 flex justify-between items-center">
                  <div>
                    <p className="font-bold text-white">• Vacina {vac.vacinaNomeTipo}</p>
                    <p className="text-[11px] text-slate-400">
                      Dose {vac.dose} aplicada em {vac.dataAplicacao} ({vac.idadeGestacionalSemanas}ª semana)
                    </p>
                  </div>
                  <span className="text-[10px] text-teal-400 font-bold bg-teal-950 px-2 py-0.5 rounded border border-teal-800">
                    Aplicada
                  </span>
                </div>
              ))
            ) : (
              <p className="text-slate-400 italic">Nenhuma vacina registrada até o momento.</p>
            )}

            <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-700/60 text-slate-400 space-y-1">
              <p className="text-[11px] font-semibold text-slate-300">Orientações Oficiais do Ministério da Saúde:</p>
              <p>• dTpa recomendada a partir da 20ª semana gestacional</p>
              <p>• VSR recomendada a partir da 28ª semana</p>
            </div>

            <button
              onClick={() => onNovaMovimentacao('vacina')}
              className="w-full py-2 px-3 bg-purple-700 hover:bg-purple-600 text-white font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Registrar Vacinação</span>
            </button>
          </div>
        )}
      </div>

      {/* Botão Inferior de Voltar (Fiel ao Wireframe Whimsical) */}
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
