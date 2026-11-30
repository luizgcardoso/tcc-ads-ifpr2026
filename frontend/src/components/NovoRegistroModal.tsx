import React, { useState, useEffect, useMemo } from 'react';
import { Paciente, Profissional, FaseAcompanhamento } from '../types';
import { api } from '../services/api';
import { formatarCPF, obterHojeYYYYMMDD } from '../utils/formatters';
import { X, Activity, Clock, Syringe, Smile, Baby, AlertCircle, Check, Search, UserCheck } from 'lucide-react';

interface NovoRegistroModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  pacientes: Paciente[];
  profissionais: Profissional[];
  initialPacienteId?: string;
  initialTab?: 'visita' | 'consulta' | 'vacina' | 'odonto' | 'parto';
  travarPaciente?: boolean;
}

export const NovoRegistroModal: React.FC<NovoRegistroModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  pacientes,
  profissionais,
  initialPacienteId,
  initialTab = 'visita',
  travarPaciente = false,
}) => {
  const hoje = obterHojeYYYYMMDD();
  const [tab, setTab] = useState<'visita' | 'consulta' | 'vacina' | 'odonto' | 'parto'>(initialTab);
  const [pacienteId, setPacienteId] = useState(initialPacienteId || '');
  const [profissionalId, setProfissionalId] = useState('');
  const [dataEvento, setDataEvento] = useState(hoje);
  const [fase, setFase] = useState<FaseAcompanhamento>('GESTANTE');
  const [observacoes, setObservacoes] = useState('');

  const [pressaoArterial, setPressaoArterial] = useState('120/80');
  const [pesoKg, setPesoKg] = useState('65.5');
  const [alturaCm, setAlturaCm] = useState('165');

  const [vacinaNomeTipo, setVacinaNomeTipo] = useState('dTpa');
  const [dose, setDose] = useState('1');

  const [nomeBebe, setNomeBebe] = useState('');
  const [sexoBebe, setSexoBebe] = useState<'M' | 'F'>('M');
  const [pesoBebe, setPesoBebe] = useState('3200');

  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [buscaPacienteTexto, setBuscaPacienteTexto] = useState('');

  const pacienteSelecionado = pacientes.find((p) => p.id === pacienteId);
  const isPuerpera = pacienteSelecionado?.status === 'PUERPERA';
  const isGestante = pacienteSelecionado?.status === 'GESTANTE';

  useEffect(() => {
    if (isOpen) {
      setErro(null);
      setDataEvento(hoje);
      setBuscaPacienteTexto('');
      if (initialPacienteId) setPacienteId(initialPacienteId);
      if (initialTab) setTab(initialTab);
    }
  }, [isOpen, initialPacienteId, initialTab, hoje]);

  // Filtro dinâmico por Nome ou CPF digitados
  const pacientesFiltrados = useMemo(() => {
    const termo = buscaPacienteTexto.trim().toLowerCase();
    const termoDigitos = buscaPacienteTexto.replace(/\D/g, '');
    if (!termo) return pacientes;

    return pacientes.filter((p) => {
      const matchNome = p.nome.toLowerCase().includes(termo);
      const matchCpf = termoDigitos
        ? p.cpf.replace(/\D/g, '').includes(termoDigitos)
        : false;
      return matchNome || matchCpf;
    });
  }, [pacientes, buscaPacienteTexto]);

  // Se a paciente for puérpera, travar em PUERPERA e bloquear parto. Se for gestante, travar em GESTANTE e bloquear puerpério.
  useEffect(() => {
    if (isPuerpera) {
      setFase('PUERPERA');
      if (tab === 'parto') {
        setTab('visita');
      }
    } else if (isGestante) {
      setFase('GESTANTE');
    }
  }, [isPuerpera, isGestante, tab]);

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
    } else {
      setProfissionalId('');
    }
  }, [tab, profissionais]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);

    if (!pacienteId) {
      setErro('Selecione um paciente para registrar o evento.');
      return;
    }
    if (dataEvento > hoje) {
      setErro('A data do registro não pode ser maior que a data atual.');
      return;
    }

    setLoading(true);
    try {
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
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Registro de Atendimento
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Registre visitas, consultas, vacinas, avaliação odontológica ou parto
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Abas de Tipos de Movimentações */}
        <div className="flex border-b border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 p-1.5 gap-1 overflow-x-auto">
          <button
            type="button"
            onClick={() => setTab('visita')}
            className={`flex-1 py-2 px-2 text-[11px] font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
              tab === 'visita'
                ? 'bg-white dark:bg-slate-800 text-[#1351b4] dark:text-teal-300 shadow-xs border border-slate-200 dark:border-slate-700'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Visita</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('consulta')}
            className={`flex-1 py-2 px-2 text-[11px] font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
              tab === 'consulta'
                ? 'bg-white dark:bg-slate-800 text-[#1351b4] dark:text-indigo-300 shadow-xs border border-slate-200 dark:border-slate-700'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Consulta</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('vacina')}
            className={`flex-1 py-2 px-2 text-[11px] font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
              tab === 'vacina'
                ? 'bg-white dark:bg-slate-800 text-purple-700 dark:text-purple-300 shadow-xs border border-slate-200 dark:border-slate-700'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Syringe className="w-3.5 h-3.5" />
            <span>Vacina</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('odonto')}
            className={`flex-1 py-2 px-2 text-[11px] font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
              tab === 'odonto'
                ? 'bg-white dark:bg-slate-800 text-amber-700 dark:text-amber-300 shadow-xs border border-slate-200 dark:border-slate-700'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Smile className="w-3.5 h-3.5" />
            <span>Odonto</span>
          </button>

          <button
            type="button"
            disabled={isPuerpera}
            onClick={() => !isPuerpera && setTab('parto')}
            className={`flex-1 py-2 px-2 text-[11px] font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
              isPuerpera
                ? 'opacity-40 cursor-not-allowed text-slate-400'
                : tab === 'parto'
                ? 'bg-white dark:bg-slate-800 text-pink-700 dark:text-pink-300 shadow-xs border border-slate-200 dark:border-slate-700'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
            title={isPuerpera ? 'Paciente já teve o parto registrado (Puérpera)' : 'Registrar parto'}
          >
            <Baby className="w-3.5 h-3.5" />
            <span>Parto</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
          {erro && (
            <div className="p-3 bg-red-50 dark:bg-red-950/90 border border-red-300 dark:border-red-700 text-red-800 dark:text-red-200 rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400" />
              <span>{erro}</span>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase">
                Paciente {travarPaciente && '(Fixado na paciente atual)'} *
              </label>
              {isPuerpera && (
                <span className="text-[10px] bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 px-2 py-0.5 rounded font-bold uppercase">
                  Status: Puérpera
                </span>
              )}
              {isGestante && (
                <span className="text-[10px] bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 px-2 py-0.5 rounded font-bold uppercase">
                  Status: Gestante
                </span>
              )}
            </div>

            {travarPaciente ? (
              <div className="p-3 bg-slate-100 dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700 rounded-xl flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">
                    {pacienteSelecionado?.nome || 'Paciente Selecionada'}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    CPF: {pacienteSelecionado ? formatarCPF(pacienteSelecionado.cpf) : ''} • {pacienteSelecionado?.status}
                  </p>
                </div>
                <UserCheck className="w-5 h-5 text-emerald-600 dark:text-teal-400" />
              </div>
            ) : (
              <div className="space-y-1.5">
                {/* Campo de texto para busca por Nome ou CPF */}
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Digite o nome ou CPF para filtrar..."
                    value={buscaPacienteTexto}
                    onChange={(e) => setBuscaPacienteTexto(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 text-xs"
                  />
                  <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
                  {buscaPacienteTexto && (
                    <button
                      type="button"
                      onClick={() => setBuscaPacienteTexto('')}
                      className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 text-xs"
                    >
                      ×
                    </button>
                  )}
                </div>

                {/* Seleção do paciente filtrado */}
                <div className="max-h-36 overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-xl divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                  {pacientesFiltrados.length === 0 ? (
                    <div className="p-3 text-center text-slate-500 text-[11px]">
                      Nenhuma paciente encontrada para "{buscaPacienteTexto}".
                    </div>
                  ) : (
                    pacientesFiltrados.map((p) => {
                      const selecionada = p.id === pacienteId;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setPacienteId(p.id)}
                          className={`w-full p-2.5 text-left text-xs flex items-center justify-between transition-colors ${
                            selecionada
                              ? 'bg-blue-50 dark:bg-slate-800 border-l-4 border-[#1351b4] text-[#1351b4] dark:text-teal-300 font-bold'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          <div>
                            <p className="leading-tight">{p.nome}</p>
                            <p className="text-[10px] text-slate-500 font-normal">
                              CPF: {formatarCPF(p.cpf)} • {p.status}
                            </p>
                          </div>
                          {selecionada && <Check className="w-4 h-4 text-[#1351b4] dark:text-teal-400 shrink-0" />}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {travarPaciente && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Atendimento vinculado exclusivamente à paciente em detalhamento.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                Data do Evento *
              </label>
              <input
                type="date"
                max={hoje}
                required
                value={dataEvento}
                onChange={(e) => setDataEvento(e.target.value)}
                className="w-full px-3 py-2"
              />
            </div>

            {tab !== 'vacina' && tab !== 'parto' && (
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                  Profissional Atendente *
                </label>
                <select
                  value={profissionalId}
                  onChange={(e) => setProfissionalId(e.target.value)}
                  required
                  className="w-full px-3 py-2"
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
              <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                Fase do Acompanhamento *
              </label>
              <div className="flex gap-4">
                <label
                  className={`flex items-center gap-1.5 text-slate-700 dark:text-slate-300 ${
                    isPuerpera ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
                  }`}
                >
                  <input
                    type="radio"
                    name="fase"
                    value="GESTANTE"
                    disabled={isPuerpera}
                    checked={fase === 'GESTANTE'}
                    onChange={() => !isPuerpera && setFase('GESTANTE')}
                  />
                  <span className={isGestante ? 'font-semibold text-blue-700 dark:text-blue-300' : ''}>
                    Gestação {isPuerpera && '(Bloqueado após parto)'}
                  </span>
                </label>
                <label
                  className={`flex items-center gap-1.5 text-slate-700 dark:text-slate-300 ${
                    isGestante ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
                  }`}
                >
                  <input
                    type="radio"
                    name="fase"
                    value="PUERPERA"
                    disabled={isGestante}
                    checked={fase === 'PUERPERA'}
                    onChange={() => !isGestante && setFase('PUERPERA')}
                  />
                  <span className={isPuerpera ? 'font-semibold text-purple-700 dark:text-purple-300' : ''}>
                    Puerpério {isGestante && '(Bloqueado para gestante)'}
                  </span>
                </label>
              </div>
              {isPuerpera && (
                <p className="text-[11px] text-amber-700 dark:text-amber-300 mt-1 font-medium">
                  A paciente já concluiu o parto e está no puerpério. Registros gestacionais estão bloqueados.
                </p>
              )}
              {isGestante && (
                <p className="text-[11px] text-blue-700 dark:text-blue-300 mt-1 font-medium">
                  A paciente ainda está em gestação. Registros de puerpério são liberados após registrar o parto.
                </p>
              )}
            </div>
          )}

          {tab === 'consulta' && (
            <div className="space-y-2 bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
              <p className="font-bold text-[#168821] dark:text-teal-400 text-[11px] uppercase">
                Aferições Simultâneas (Nota C3)
              </p>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1">PA (mmHg) *</label>
                  <input
                    type="text"
                    required
                    placeholder="120/80"
                    value={pressaoArterial}
                    onChange={(e) => setPressaoArterial(e.target.value)}
                    className="w-full px-2 py-1.5"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1">Peso (kg) *</label>
                  <input
                    type="number"
                    step="0.1"
                    min="25"
                    max="300"
                    required
                    value={pesoKg}
                    onChange={(e) => setPesoKg(e.target.value)}
                    className="w-full px-2 py-1.5"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1">Altura (cm) *</label>
                  <input
                    type="number"
                    min="100"
                    max="230"
                    required
                    value={alturaCm}
                    onChange={(e) => setAlturaCm(e.target.value)}
                    className="w-full px-2 py-1.5"
                  />
                </div>
              </div>
            </div>
          )}

          {tab === 'vacina' && (
            <div className="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
              <div>
                <label className="block text-purple-800 dark:text-purple-300 mb-1 font-semibold">
                  Imunizante *
                </label>
                <select
                  value={vacinaNomeTipo}
                  onChange={(e) => setVacinaNomeTipo(e.target.value)}
                  className="w-full px-2.5 py-2"
                >
                  <option value="dTpa">dTpa (Tríplice bacteriana acelular)</option>
                  <option value="VSR">VSR (Vírus Sincicial Respiratório)</option>
                  <option value="Hepatite B">Hepatite B</option>
                  <option value="Influenza">Influenza (Gripe)</option>
                </select>
              </div>
              <div>
                <label className="block text-purple-800 dark:text-purple-300 mb-1 font-semibold">
                  Dose *
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={dose}
                  onChange={(e) => setDose(e.target.value)}
                  className="w-full px-2.5 py-2"
                />
              </div>
            </div>
          )}

          {tab === 'parto' && (
            <div className="space-y-3 bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
              <p className="font-bold text-pink-700 dark:text-pink-400 text-[11px] uppercase">
                Registro de Nascimento do Bebê (Opcional)
              </p>
              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1">Nome do Bebê</label>
                <input
                  type="text"
                  placeholder="Ex: Gabriel Silva"
                  value={nomeBebe}
                  onChange={(e) => setNomeBebe(e.target.value)}
                  className="w-full px-2.5 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1">Sexo</label>
                  <select
                    value={sexoBebe}
                    onChange={(e) => setSexoBebe(e.target.value as 'M' | 'F')}
                    className="w-full px-2.5 py-2"
                  >
                    <option value="M">Masculino</option>
                    <option value="F">Feminino</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1">
                    Peso ao Nascer (g)
                  </label>
                  <input
                    type="number"
                    min="300"
                    max="7000"
                    value={pesoBebe}
                    onChange={(e) => setPesoBebe(e.target.value)}
                    className="w-full px-2.5 py-2"
                  />
                </div>
              </div>
            </div>
          )}

          {tab !== 'vacina' && (
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                Observações
              </label>
              <textarea
                rows={2}
                placeholder="Anotações de campo, orientações dadas..."
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                className="w-full px-3 py-2"
              />
            </div>
          )}

          <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 font-semibold rounded-xl border border-slate-300 dark:border-slate-700 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 text-white bg-[#1351b4] hover:bg-[#0c326f] font-bold rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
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
