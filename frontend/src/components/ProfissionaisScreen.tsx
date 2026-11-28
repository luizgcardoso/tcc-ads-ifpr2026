import React, { useState } from 'react';
import { Profissional, FuncaoProfissional } from '../types';
import { formatarCPF } from '../utils/formatters';
import {
  Search,
  UserPlus,
  Pencil,
  Trash2,
  UserCheck,
  ArrowLeft,
} from 'lucide-react';

interface ProfissionaisScreenProps {
  profissionais: Profissional[];
  onNovoProfissional: () => void;
  onEditarProfissional: (profissional: Profissional) => void;
  onExcluirProfissional: (id: string) => void;
  onVoltar: () => void;
}

export const ProfissionaisScreen: React.FC<ProfissionaisScreenProps> = ({
  profissionais,
  onNovoProfissional,
  onEditarProfissional,
  onExcluirProfissional,
  onVoltar,
}) => {
  const [busca, setBusca] = useState('');
  const [filtroFuncao, setFiltroFuncao] = useState<'TODOS' | FuncaoProfissional>('TODOS');

  const filtrados = profissionais.filter((p) => {
    const buscaLimpa = busca.trim().toLowerCase();
    const cpfLimpo = busca.replace(/\D/g, '');
    const matchBusca =
      !buscaLimpa ||
      p.nome.toLowerCase().includes(buscaLimpa) ||
      (cpfLimpo.length > 0 && p.cpf.replace(/\D/g, '').includes(cpfLimpo));
    const matchFuncao = filtroFuncao === 'TODOS' || p.funcao === filtroFuncao;
    return matchBusca && matchFuncao;
  });

  const badgeFuncao = (funcao: FuncaoProfissional) => {
    switch (funcao) {
      case 'ACS':
        return 'bg-blue-100 text-blue-900 border-blue-300 dark:bg-blue-950 dark:text-blue-200 dark:border-blue-800';
      case 'MEDICO':
        return 'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-800';
      case 'ENFERMEIRO':
        return 'bg-teal-100 text-teal-900 border-teal-300 dark:bg-teal-950 dark:text-teal-200 dark:border-teal-800';
      case 'DENTISTA':
        return 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-800';
    }
  };

  return (
    <div className="space-y-4 pb-24 md:pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onVoltar}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-white dark:bg-slate-800 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Voltar ao Início</span>
        </button>

        <button
          onClick={onNovoProfissional}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#1351b4] hover:bg-[#0c326f] text-white text-xs font-bold rounded-lg shadow-sm transition-colors"
        >
          <UserPlus className="w-4 h-4" />
          <span>+ Cadastrar Profissional</span>
        </button>
      </div>

      {/* Busca e Filtros */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-sm space-y-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Profissionais da Equipe (ESF)
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Visualize, cadastre, edite ou exclua profissionais da unidade de saúde.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Pesquisar profissional por nome ou CPF..."
              className="w-full pl-9 pr-3 py-2.5 text-sm"
            />
          </div>

          <select
            value={filtroFuncao}
            onChange={(e) => setFiltroFuncao(e.target.value as any)}
            className="w-full px-3 py-2.5 text-sm"
          >
            <option value="TODOS">Todas as funções</option>
            <option value="ACS">ACS (Agente Comunitário)</option>
            <option value="MEDICO">Médico(a)</option>
            <option value="ENFERMEIRO">Enfermeiro(a)</option>
            <option value="DENTISTA">Dentista</option>
          </select>
        </div>
      </div>

      {/* Lista de Profissionais */}
      {filtrados.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          Nenhum profissional encontrado com os filtros aplicados.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtrados.map((prof) => (
            <div
              key={prof.id}
              className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-sm flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                    <UserCheck className="w-4 h-4 text-[#1351b4] dark:text-indigo-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white leading-snug">
                      {prof.nome}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      CPF: {formatarCPF(prof.cpf)}
                    </p>
                  </div>
                </div>

                <span
                  className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${badgeFuncao(
                    prof.funcao
                  )}`}
                >
                  {prof.funcao}
                </span>
              </div>

              <div className="pt-2.5 border-t border-slate-100 dark:border-slate-700 flex items-center justify-end gap-2">
                <button
                  onClick={() => onEditarProfissional(prof)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 rounded-lg transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Alterar</span>
                </button>
                <button
                  onClick={() => onExcluirProfissional(prof.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-red-700 dark:text-red-300 bg-red-50 hover:bg-red-100 dark:bg-red-950/60 dark:hover:bg-red-900 rounded-lg transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Excluir</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
