import React, { useState, useEffect } from 'react';
import { FuncaoProfissional, Profissional } from '../types';
import { api } from '../services/api';
import {
  formatarCPF,
  obterDataMaximaIdade,
  validarCPF,
} from '../utils/formatters';
import { Check, X, AlertCircle, CheckCircle2 } from 'lucide-react';

interface WizardNovoProfissionalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (profissionalSalvo?: Profissional) => void;
  profissionalParaEditar?: Profissional | null;
  forcarFuncaoAcs?: boolean;
}

export const WizardNovoProfissional: React.FC<WizardNovoProfissionalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  profissionalParaEditar,
  forcarFuncaoAcs = false,
}) => {
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const maxDataNascimento18 = obterDataMaximaIdade(18);

  // Campos efetivamente salvos no banco de dados
  const [nome, setNome] = useState('');
  const [cpf, setCpf] = useState('');
  const [nascimento, setNascimento] = useState('');
  const [funcao, setFuncao] = useState<FuncaoProfissional>('ACS');

  // Validação inline de CPF
  const cpfLimpo = cpf.replace(/\D/g, '');
  const cpfPreenchido = cpfLimpo.length === 11;
  const isCpfValido = cpfPreenchido ? validarCPF(cpf) : null;

  useEffect(() => {
    if (isOpen) {
      setErro(null);
      if (profissionalParaEditar) {
        setNome(profissionalParaEditar.nome);
        setCpf(formatarCPF(profissionalParaEditar.cpf));
        setFuncao(profissionalParaEditar.funcao);
        setNascimento('');
      } else {
        setNome('');
        setCpf('');
        setNascimento('');
        setFuncao(forcarFuncaoAcs ? 'ACS' : 'ACS');
      }
    }
  }, [isOpen, profissionalParaEditar, forcarFuncaoAcs]);

  if (!isOpen) return null;

  const handleSalvar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);

    if (!nome.trim() || nome.trim().length < 3) {
      setErro('Informe o nome completo do profissional (mínimo 3 caracteres).');
      return;
    }
    if (cpfLimpo.length !== 11 || !validarCPF(cpf)) {
      setErro('Informe um CPF válido de 11 dígitos.');
      return;
    }
    if (nascimento && nascimento > maxDataNascimento18) {
      setErro('O profissional de saúde (ACS) deve ter no mínimo 18 anos de idade.');
      return;
    }

    setLoading(true);
    try {
      let resultado: Profissional;
      if (profissionalParaEditar) {
        resultado = await api.updateProfissional(profissionalParaEditar.id, {
          nome: nome.trim(),
          cpf,
          funcao,
        });
      } else {
        resultado = await api.createProfissional({
          nome: nome.trim(),
          cpf,
          funcao,
          ...(nascimento ? { dataNascimento: nascimento } : {}),
        });
      }

      onSuccess(resultado);
      onClose();
    } catch (err: any) {
      setErro(err.message || 'Erro ao salvar profissional.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-md w-full shadow-2xl overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between bg-slate-50 dark:bg-slate-900/60">
          <div>
            <span className="text-[10px] font-bold text-[#1351b4] dark:text-indigo-400 uppercase tracking-wider">
              Profissional de Saúde
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {profissionalParaEditar ? 'Alterar Profissional' : 'Novo Profissional'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSalvar} className="p-5 sm:p-6 space-y-4 text-xs">
          {erro && (
            <div className="p-3 bg-red-50 dark:bg-red-950/90 border border-red-300 dark:border-red-700 text-red-800 dark:text-red-200 rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400" />
              <span>{erro}</span>
            </div>
          )}

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
              Nome Completo *
            </label>
            <input
              type="text"
              required
              placeholder="Ex: Maria dos Santos"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="w-full px-3 py-2.5"
            />
          </div>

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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                Função na ESF *
              </label>
              <select
                value={funcao}
                disabled={forcarFuncaoAcs}
                onChange={(e) => setFuncao(e.target.value as any)}
                className="w-full px-3 py-2.5"
              >
                <option value="ACS">ACS (Agente Comunitária)</option>
                <option value="MEDICO">Médico(a) de Família</option>
                <option value="ENFERMEIRO">Enfermeiro(a)</option>
                <option value="DENTISTA">Cirurgião-Dentista</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                Data de Nascimento
              </label>
              <input
                type="date"
                max={maxDataNascimento18}
                value={nascimento}
                onChange={(e) => setNascimento(e.target.value)}
                className="w-full px-3 py-2.5"
              />
              <span className="text-[10px] text-slate-500 dark:text-slate-400">
                Idade mínima: 18 anos
              </span>
            </div>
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
              <span>{loading ? 'Salvando...' : 'Salvar Profissional'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
