import React, { useState } from 'react';
import { X } from 'lucide-react';

interface ModalNovoResponsavelProps {
  isOpen: boolean;
  onClose: () => void;
  onSalvar: (responsavel: { nome: string; parentesco: string }) => void;
}

export const ModalNovoResponsavel: React.FC<ModalNovoResponsavelProps> = ({
  isOpen,
  onClose,
  onSalvar,
}) => {
  const [nome, setNome] = useState('');
  const [parentesco, setParentesco] = useState('Mãe');
  const [cep, setCep] = useState('');
  const [logradouro, setLogradouro] = useState('');
  const [numero, setNumero] = useState('');
  const [complemento, setComplemento] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) return;
    onSalvar({ nome, parentesco });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-60 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-md w-full shadow-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between bg-slate-50 dark:bg-slate-900/60">
          <div>
            <span className="text-[10px] font-bold text-[#1351b4] dark:text-indigo-400 uppercase tracking-wider">
              dados gerais
            </span>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Novo Responsável</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
              Nome Completo *
            </label>
            <input
              type="text"
              required
              placeholder="Nome do responsável familiar"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="w-full px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
              Grau de Parentesco *
            </label>
            <select
              value={parentesco}
              onChange={(e) => setParentesco(e.target.value)}
              className="w-full px-3 py-2"
            >
              <option value="Mãe">Mãe</option>
              <option value="Pai">Pai</option>
              <option value="Avó / Avô">Avó / Avô</option>
              <option value="Tia / Tio">Tia / Tio</option>
              <option value="Cônjuge / Parceiro">Cônjuge / Parceiro</option>
              <option value="Responsável Legal">Responsável Legal</option>
            </select>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                CEP
              </label>
              <input
                type="text"
                placeholder="87500-000"
                value={cep}
                onChange={(e) => setCep(e.target.value)}
                className="w-full px-3 py-2"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                Logradouro
              </label>
              <input
                type="text"
                placeholder="Rua / Av"
                value={logradouro}
                onChange={(e) => setLogradouro(e.target.value)}
                className="w-full px-3 py-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                Número
              </label>
              <input
                type="text"
                placeholder="123"
                value={numero}
                onChange={(e) => setNumero(e.target.value)}
                className="w-full px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                Complemento
              </label>
              <input
                type="text"
                placeholder="Casa / Apto"
                value={complemento}
                onChange={(e) => setComplemento(e.target.value)}
                className="w-full px-3 py-2"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between border-t border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold rounded-xl border border-slate-300 dark:border-slate-700"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#1351b4] hover:bg-[#0c326f] text-white font-bold rounded-xl shadow-sm"
            >
              Salvar Responsável
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
