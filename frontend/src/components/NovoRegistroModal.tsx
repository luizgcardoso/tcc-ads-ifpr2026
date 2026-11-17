import React, { useState, useEffect } from 'react';
import { Paciente, Profissional, FaseAcompanhamento } from '../types';
import { api } from '../services/api';
import { X, Activity, Clock, Syringe, Smile, Baby, AlertCircle, Check } from 'lucide-react';

interface NovoRegistroModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  pacientes: Paciente[];
  profissionais: Profissional[];
  initialPacienteId?: string;
  initialTab?: 'visita' | 'consulta' | 'vacina' | 'odonto' | 'parto';
}

export const NovoRegistroModal: React.FC<NovoRegistroModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  pacientes,
  profissionais,
  initialPacienteId,
  initialTab = 'visita',
}) => {
  const [tab, setTab] = useState<'visita' | 'consulta' | 'vacina' | 'odonto' | 'parto'>(initialTab);
  const [pacienteId, setPacienteId] = useState(initialPacienteId || '');
  const [profissionalId, setProfissionalId] = useState('');
  const [dataEvento, setDataEvento] = useState(new Date().toISOString().split('T')[0]);
  const [fase, setFase] = useState<FaseAcompanhamento>('GESTANTE');
  const [observacoes, setObservacoes] = useState('');

  // Consulta campos específicos
  const [pressaoArterial, setPressaoArterial] = useState('120/80');
  const [pesoKg, setPesoKg] = useState('65.5');
  const [alturaCm, setAlturaCm] = useState('165');

  // Vacinação campos
  const [vacinaNomeTipo, setVacinaNomeTipo] = useState('dTpa');
  const [dose, setDose] = useState('1');

  // Parto / Bebê campos
  const [nomeBebe, setNomeBebe] = useState('');
  const [sexoBebe, setSexoBebe] = useState<'M' | 'F'>('M');
  const [pesoBebe, setPesoBebe] = useState('3200');

  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (initialPacienteId) setPacienteId(initialPacienteId);
  }, [initialPacienteId]);

  useEffect(() => {
    if (initialTab) setTab(initialTab);
  }, [initialTab]);

  // Atualizar lista de profissionais de acordo com a aba
  useEffect(() => {
    let filtrados: Profissional[] = [];
    if (tab === 'visita') {
      filtrados = profissionais.filter((p) => p.funcao === 'ACS');
    } else if (tab === 'consulta') {
      filtrados = profissionais.filter((p) => p.funcao === 'MEDICO' || p.funcao === 'ENFERMEIRO');
    } else if (tab === 'odonto') {
      filtrados = profissionais.filter((p) => p.funcao === 'DENTISTA');
    } else {
      filtrados = profissionais;
    }

    if (filtrados.length > 0) {
      setProfissionalId(filtrados[0].id);
    }
  }, [tab, profissionais]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);
    setLoading(true);

    try {
      if (!pacienteId) throw new Error('Selecione um paciente para registrar o evento.');

      if (tab === 'visita') {
        await api.createVisita({
          pacienteId,
          profissionalId,
          dataVisita: dataEvento,
          fase,
          observacoes,
        });
      } else if (tab === 'consulta') {
        await api.createConsulta({
          pacienteId,
          profissionalId,
          dataConsulta: dataEvento,
          pressaoArterial,
          pesoKg: parseFloat(pesoKg),
          alturaCm: parseInt(alturaCm, 10),
          fase,
          observacoes,
        });
      } else if (tab === 'vacina') {
        await api.createVacinacao({
          pacienteId,
          vacinaNomeTipo,
          dataAplicacao: dataEvento,
          dose: parseInt(dose, 10),
        });
      } else if (tab === 'odonto') {
        await api.createOdonto({
          pacienteId,
          profissionalId,
          dataAvaliacao: dataEvento,
          observacoes,
        });
      } else if (tab === 'parto') {
        await api.registrarParto(pacienteId, {
          dataParto: dataEvento,
          bebe: nomeBebe
            ? {
                nome: nomeBebe,
                sexo: sexoBebe,
                pesoNascimentoGramas: parseInt(pesoBebe, 10),
              }
            : undefined,
        });
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setErro(err.message || 'Erro ao registrar evento clínico');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header Modal */}
        <div className="p-4 sm:p-5 border-b border-slate-700 bg-slate-900/60 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base text-white">Registro de Movimentação Clínica</h3>
            <p className="text-xs text-slate-400">Alimenta o prontuário e o acompanhamento da APS</p>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Abas de Tipos de Movimentações */}
        <div className="flex border-b border-slate-700 bg-slate-900 p-1.5 gap-1 overflow-x-auto">
          <button
            type="button"
            onClick={() => setTab('visita')}
            className={`flex-1 py-2 px-2 text-[11px] font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
              tab === 'visita'
                ? 'bg-slate-800 text-teal-300 border border-slate-700'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-teal-400" />
            <span>Visita</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('consulta')}
            className={`flex-1 py-2 px-2 text-[11px] font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
              tab === 'consulta'
                ? 'bg-slate-800 text-indigo-300 border border-slate-700'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-indigo-400" />
            <span>Consulta</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('vacina')}
            className={`flex-1 py-2 px-2 text-[11px] font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
              tab === 'vacina'
                ? 'bg-slate-800 text-purple-300 border border-slate-700'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Syringe className="w-3.5 h-3.5 text-purple-400" />
            <span>Vacina</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('odonto')}
            className={`flex-1 py-2 px-2 text-[11px] font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
              tab === 'odonto'
                ? 'bg-slate-800 text-amber-300 border border-slate-700'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Smile className="w-3.5 h-3.5 text-amber-400" />
            <span>Odonto</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('parto')}
            className={`flex-1 py-2 px-2 text-[11px] font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
              tab === 'parto'
                ? 'bg-slate-800 text-pink-300 border border-slate-700'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Baby className="w-3.5 h-3.5 text-pink-400" />
            <span>Parto</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
          {erro && (
            <div className="p-3 bg-red-950/90 border border-red-700 text-red-200 rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{erro}</span>
            </div>
          )}

          <div>
            <label className="block text-slate-300 font-semibold uppercase mb-1">Paciente *</label>
            <select
              value={pacienteId}
              onChange={(e) => setPacienteId(e.target.value)}
              required
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-indigo-500"
            >
              <option value="">Selecione a gestante ou puérpera...</option>
              {pacientes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome} ({p.status} - CPF: {p.cpf})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold uppercase mb-1">Data do Evento *</label>
              <input
                type="date"
                required
                value={dataEvento}
                onChange={(e) => setDataEvento(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-indigo-500"
              />
            </div>

            {tab !== 'vacina' && tab !== 'parto' && (
              <div>
                <label className="block text-slate-300 font-semibold uppercase mb-1">
                  Profissional Atendente *
                </label>
                <select
                  value={profissionalId}
                  onChange={(e) => setProfissionalId(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-indigo-500"
                >
                  {profissionais.map((prof) => (
                    <option key={prof.id} value={prof.id}>
                      {prof.nome} ({prof.funcao})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {(tab === 'visita' || tab === 'consulta') && (
            <div>
              <label className="block text-slate-300 font-semibold uppercase mb-1">
                Fase do Acompanhamento *
              </label>
              <div className="flex gap-4">
                <label className="flex items-center gap-1.5 cursor-pointer text-slate-300">
                  <input
                    type="radio"
                    name="fase"
                    value="GESTANTE"
                    checked={fase === 'GESTANTE'}
                    onChange={() => setFase('GESTANTE')}
                    className="text-indigo-600 bg-slate-900 border-slate-700"
                  />
                  <span>Gestação</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer text-slate-300">
                  <input
                    type="radio"
                    name="fase"
                    value="PUERPERA"
                    checked={fase === 'PUERPERA'}
                    onChange={() => setFase('PUERPERA')}
                    className="text-indigo-600 bg-slate-900 border-slate-700"
                  />
                  <span>Puerpério</span>
                </label>
              </div>
            </div>
          )}

          {/* Campos específicos de Consulta */}
          {tab === 'consulta' && (
            <div className="space-y-2 bg-slate-900 p-3 rounded-xl border border-slate-700">
              <p className="font-bold text-teal-400 text-[11px] uppercase">
                Aferições Simultâneas (Requisito Nota C3)
              </p>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-slate-400 mb-1">PA (mmHg) *</label>
                  <input
                    type="text"
                    required
                    placeholder="120/80"
                    value={pressaoArterial}
                    onChange={(e) => setPressaoArterial(e.target.value)}
                    className="w-full px-2 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Peso (kg) *</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={pesoKg}
                    onChange={(e) => setPesoKg(e.target.value)}
                    className="w-full px-2 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Altura (cm) *</label>
                  <input
                    type="number"
                    required
                    value={alturaCm}
                    onChange={(e) => setAlturaCm(e.target.value)}
                    className="w-full px-2 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-white"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Campos específicos de Vacina */}
          {tab === 'vacina' && (
            <div className="grid grid-cols-2 gap-3 bg-slate-900 p-3 rounded-xl border border-slate-700">
              <div>
                <label className="block text-purple-300 mb-1 font-semibold">Imunizante *</label>
                <select
                  value={vacinaNomeTipo}
                  onChange={(e) => setVacinaNomeTipo(e.target.value)}
                  className="w-full px-2.5 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white"
                >
                  <option value="dTpa">dTpa (Tríplice bacteriana acelular)</option>
                  <option value="VSR">VSR (Vírus Sincicial Respiratório)</option>
                  <option value="Hepatite B">Hepatite B</option>
                  <option value="Influenza">Influenza (Gripe)</option>
                </select>
              </div>
              <div>
                <label className="block text-purple-300 mb-1 font-semibold">Dose *</label>
                <input
                  type="number"
                  min="1"
                  value={dose}
                  onChange={(e) => setDose(e.target.value)}
                  className="w-full px-2.5 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white"
                />
              </div>
            </div>
          )}

          {/* Campos de Parto */}
          {tab === 'parto' && (
            <div className="space-y-3 bg-slate-900 p-3 rounded-xl border border-slate-700">
              <p className="font-bold text-pink-400 text-[11px] uppercase">
                Registro de Nascimento do Bebê (Opcional)
              </p>
              <div>
                <label className="block text-slate-400 mb-1">Nome do Bebê</label>
                <input
                  type="text"
                  placeholder="Ex: Gabriel Silva"
                  value={nomeBebe}
                  onChange={(e) => setNomeBebe(e.target.value)}
                  className="w-full px-2.5 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 mb-1">Sexo</label>
                  <select
                    value={sexoBebe}
                    onChange={(e) => setSexoBebe(e.target.value as 'M' | 'F')}
                    className="w-full px-2.5 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white"
                  >
                    <option value="M">Masculino</option>
                    <option value="F">Feminino</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Peso ao Nascer (g)</label>
                  <input
                    type="number"
                    value={pesoBebe}
                    onChange={(e) => setPesoBebe(e.target.value)}
                    className="w-full px-2.5 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Observações */}
          {tab !== 'vacina' && (
            <div>
              <label className="block text-slate-300 font-semibold uppercase mb-1">Observações de Campo</label>
              <textarea
                rows={2}
                placeholder="Anotações de campo, orientações dadas..."
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white"
              />
            </div>
          )}

          <div className="pt-3 border-t border-slate-700 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 font-semibold rounded-xl border border-slate-700 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 text-white bg-indigo-600 hover:bg-indigo-500 font-bold rounded-xl shadow-md transition-colors flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{loading ? 'Salvando...' : 'Salvar Registro'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
