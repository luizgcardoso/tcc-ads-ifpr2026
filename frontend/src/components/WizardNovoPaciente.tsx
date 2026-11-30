import React, { useState, useEffect } from 'react';
import { Profissional, Paciente } from '../types';
import { api } from '../services/api';
import { formatarCPF, formatarDataBR, obterHojeYYYYMMDD, validarCPF } from '../utils/formatters';
import { Check, X, AlertCircle, Sparkles, UserPlus, CheckCircle2 } from 'lucide-react';

interface WizardNovoPacienteProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  profissionais: Profissional[];
  pacienteParaEditar?: Paciente | null;
  onAbrirCadastroAcs: () => void;
}

export const WizardNovoPaciente: React.FC<WizardNovoPacienteProps> = ({
  isOpen,
  onClose,
  onSuccess,
  profissionais,
  pacienteParaEditar,
  onAbrirCadastroAcs,
}) => {
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const hoje = obterHojeYYYYMMDD();

  // Campos efetivamente salvos no banco de dados (Tabela pacientes)
  const [nome, setNome] = useState('');
  const [cpf, setCpf] = useState('');
  const [dataNascimento, setDataNascimento] = useState('1998-05-15');
  const [dum, setDum] = useState('');
  const [dppCalculada, setDppCalculada] = useState('');
  const [profissionalId, setProfissionalId] = useState('');

  // Validação inline de CPF
  const cpfLimpo = cpf.replace(/\D/g, '');
  const cpfPreenchido = cpfLimpo.length === 11;
  const isCpfValido = cpfPreenchido ? validarCPF(cpf) : null;

  const acsList = profissionais.filter((p) => p.funcao === 'ACS');

  useEffect(() => {
    if (isOpen) {
      setErro(null);
      if (pacienteParaEditar) {
        setNome(pacienteParaEditar.nome);
        setCpf(formatarCPF(pacienteParaEditar.cpf));
        setDataNascimento(pacienteParaEditar.dataNascimento);
        setDum(pacienteParaEditar.dum);
        setProfissionalId(pacienteParaEditar.profissionalId);
      } else {
        setNome('');
        setCpf('');
        setDataNascimento('1998-05-15');
        setDum('');
        setProfissionalId(acsList[0]?.id || '');
      }
    }
  }, [isOpen, pacienteParaEditar]);

  useEffect(() => {
    if (acsList.length > 0 && !profissionalId) {
      setProfissionalId(acsList[0].id);
    }
  }, [acsList, profissionalId]);

  // Cálculo obstétrico automático da DPP (+280 dias / 40 semanas)
  useEffect(() => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(dum)) {
      const [y, m, d] = dum.split('-').map(Number);
      const dDum = new Date(y, m - 1, d);
      if (!isNaN(dDum.getTime())) {
        dDum.setDate(dDum.getDate() + 280);
        const yP = dDum.getFullYear();
        const mP = String(dDum.getMonth() + 1).padStart(2, '0');
        const dP = String(dDum.getDate()).padStart(2, '0');
        setDppCalculada(`${yP}-${mP}-${dP}`);
      }
    } else {
      setDppCalculada('');
    }
  }, [dum]);

  if (!isOpen) return null;

  const handleSalvar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);

    if (!nome.trim() || nome.trim().length < 3) {
      setErro('Informe o nome completo da paciente (mínimo 3 caracteres).');
      return;
    }
    if (cpfLimpo.length !== 11 || !validarCPF(cpf)) {
      setErro('Informe um CPF válido de 11 dígitos.');
      return;
    }
    if (!dataNascimento || dataNascimento > hoje) {
      setErro('Data de nascimento inválida ou posterior à data atual.');
      return;
    }
    if (!dum) {
      setErro('Informe a DUM (Data da Última Menstruação) para o cálculo obstétrico.');
      return;
    }
    if (dum > hoje) {
      setErro('A DUM não pode ser maior que a data atual.');
      return;
    }
    if (dum < dataNascimento) {
      setErro('A DUM não pode ser anterior à data de nascimento da paciente.');
      return;
    }
    if (!profissionalId) {
      setErro('Selecione a Agente Comunitária de Saúde (ACS) responsável.');
      return;
    }

    setLoading(true);
    try {
      if (pacienteParaEditar) {
        await api.updatePaciente(pacienteParaEditar.id, {
          nome: nome.trim(),
          cpf,
          dataNascimento,
          dum,
          profissionalId,
        });
      } else {
        await api.createPaciente({
          nome: nome.trim(),
          cpf,
          dataNascimento,
          dum,
          profissionalId,
        });
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setErro(err.message || 'Erro ao salvar paciente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between bg-slate-50 dark:bg-slate-900/60">
          <div>
            <span className="text-[10px] font-bold text-[#1351b4] dark:text-indigo-400 uppercase tracking-wider">
              Acompanhamento da Gestante / Puérpera
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {pacienteParaEditar ? 'Alterar Paciente' : 'Cadastro de Paciente'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Bloqueio se não houver ACS cadastrada */}
        {acsList.length === 0 ? (
          <div className="p-6 space-y-4 text-xs">
            <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 rounded-xl space-y-2">
              <p className="text-sm font-bold text-amber-900 dark:text-amber-200 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>Cadastro de ACS obrigatório</span>
              </p>
              <p className="text-amber-800 dark:text-amber-300 leading-relaxed">
                Toda paciente precisa estar vinculada a uma Agente Comunitária de Saúde (ACS). Cadastre primeiro a ACS para liberar o cadastro de gestantes.
              </p>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 rounded-lg"
              >
                Fechar
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onAbrirCadastroAcs();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 font-bold text-white bg-[#1351b4] hover:bg-[#0c326f] rounded-lg"
              >
                <UserPlus className="w-4 h-4" />
                <span>Cadastrar ACS Agora</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSalvar} className="p-5 sm:p-6 space-y-4 text-xs">
            {erro && (
              <div className="p-3 bg-red-50 dark:bg-red-950/90 border border-red-300 dark:border-red-700 text-red-800 dark:text-red-200 rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400" />
                <span>{erro}</span>
              </div>
            )}

            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                Nome Completo da Paciente *
              </label>
              <input
                type="text"
                required
                placeholder="Nome da gestante ou puérpera"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="w-full px-3 py-2.5"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                  CPF (com validação na hora) *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    placeholder="000.000.000-00"
                    value={cpf}
                    onChange={(e) => setCpf(formatarCPF(e.target.value))}
                    className={`w-full px-3 py-2.5 pr-9 ${
                      isCpfValido === true
                        ? 'border-emerald-500 focus:border-emerald-600'
                        : isCpfValido === false
                        ? 'border-red-500 focus:border-red-600'
                        : ''
                    }`}
                  />
                  {isCpfValido === true && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 absolute right-3 top-3" />
                  )}
                  {isCpfValido === false && (
                    <AlertCircle className="w-4 h-4 text-red-600 absolute right-3 top-3" />
                  )}
                </div>
                {isCpfValido === false && (
                  <p className="text-[11px] text-red-600 font-medium mt-1">
                    Dígito verificador do CPF inválido.
                  </p>
                )}
                {isCpfValido === true && (
                  <p className="text-[11px] text-emerald-600 font-medium mt-1">CPF válido.</p>
                )}
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                  Data de Nascimento *
                </label>
                <input
                  type="date"
                  max={hoje}
                  required
                  value={dataNascimento}
                  onChange={(e) => setDataNascimento(e.target.value)}
                  className="w-full px-3 py-2.5"
                />
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
              <span className="text-[10px] font-bold text-[#1351b4] dark:text-indigo-400 uppercase tracking-wider block">
                Cálculo Obstétrico
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                    DUM (Última Menstruação) *
                  </label>
                  <input
                    type="date"
                    max={hoje}
                    required
                    value={dum}
                    onChange={(e) => setDum(e.target.value)}
                    className="w-full px-3 py-2"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold uppercase mb-1">
                    DPP (Provável Parto - Auto)
                  </label>
                  <div className="flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-semibold">
                    <Sparkles className="w-3.5 h-3.5 text-[#1351b4] dark:text-indigo-400 shrink-0" />
                    <span>{dppCalculada ? formatarDataBR(dppCalculada) : 'Informe a DUM'}</span>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                Agente Comunitária de Saúde (ACS) Responsável *
              </label>
              <select
                value={profissionalId}
                onChange={(e) => setProfissionalId(e.target.value)}
                required
                className="w-full px-3 py-2.5"
              >
                {acsList.map((acs) => (
                  <option key={acs.id} value={acs.id}>
                    {acs.nome} (CPF: {formatarCPF(acs.cpf)})
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs rounded-xl border border-slate-300 dark:border-slate-700 transition-colors"
              >
                Cancelar
              </button>

              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2 bg-[#168821] hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{loading ? 'Salvando...' : 'Salvar Paciente'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
