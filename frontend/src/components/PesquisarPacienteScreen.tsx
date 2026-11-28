import React, { useState } from 'react';
import { Paciente } from '../types';
import { formatarCPF, formatarDataBR } from '../utils/formatters';
import { Search, Baby, ChevronRight, UserPlus, Pencil, Trash2 } from 'lucide-react';

interface PesquisarPacienteScreenProps {
  pacientes: Paciente[];
  filtroInicial?: 'TODOS' | 'GESTANTE' | 'PUERPERA' | 'BEBE';
  onSelecionarPaciente: (pacienteId: string, tipo?: 'GESTANTE' | 'PUERPERA' | 'BEBE') => void;
  onNovoCadastro: () => void;
  onEditarPaciente?: (paciente: Paciente) => void;
  onExcluirPaciente?: (id: string) => void;
}

export const PesquisarPacienteScreen: React.FC<PesquisarPacienteScreenProps> = ({
  pacientes,
  filtroInicial = 'TODOS',
  onSelecionarPaciente,
  onNovoCadastro,
  onEditarPaciente,
  onExcluirPaciente,
}) => {
  const [nome, setNome] = useState('');
  const [cpf, setCpf] = useState('');
  const [tipo, setTipo] = useState<'TODOS' | 'GESTANTE' | 'PUERPERA' | 'BEBE'>(filtroInicial);

  const cpfLimpo = cpf.replace(/\D/g, '');
  const nomeLimpo = nome.trim().toLowerCase();

  const resultados = pacientes.filter((p) => {
    const matchNome =
      !nomeLimpo ||
      p.nome.toLowerCase().includes(nomeLimpo) ||
      p.cpf.replace(/\D/g, '').includes(nomeLimpo.replace(/\D/g, '') || '__none__');
    const matchCpf = !cpfLimpo || p.cpf.replace(/\D/g, '').includes(cpfLimpo);

    let matchTipo = true;
    if (tipo === 'GESTANTE') matchTipo = p.status === 'GESTANTE';
    if (tipo === 'PUERPERA') matchTipo = p.status === 'PUERPERA';
    if (tipo === 'BEBE') matchTipo = (p.bebes && p.bebes.length > 0) || p.status === 'PUERPERA';

    return matchNome && matchCpf && matchTipo;
  });

  return (
    <div className="space-y-4 pb-24 md:pb-8">
      {/* Formulário de Busca */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 sm:p-5 shadow-sm space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Pesquisar Paciente
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Busque por nome ou CPF para ver a ficha completa, editar ou excluir
            </p>
          </div>

          <button
            type="button"
            onClick={onNovoCadastro}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#1351b4] hover:bg-[#0c326f] text-white text-xs font-bold rounded-lg transition-colors"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>+ Nova Paciente</span>
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
              Nome ou CPF
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Digite o nome completo ou CPF..."
                className="w-full pl-9 pr-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                Filtrar por CPF
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={cpf}
                onChange={(e) => setCpf(formatarCPF(e.target.value))}
                placeholder="000.000.000-00"
                className="w-full px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                Tipo
              </label>
              <select
                value={tipo}
                onChange={(e) => setTipo(e.target.value as any)}
                className="w-full px-3 py-2.5 text-sm"
              >
                <option value="TODOS">Todos os tipos</option>
                <option value="GESTANTE">Gestante</option>
                <option value="PUERPERA">Puérpera</option>
                <option value="BEBE">Bebê (Recém-Nascido)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Resultados da Pesquisa */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider px-1">
          Pacientes Encontradas ({resultados.length})
        </h3>

        {resultados.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-8 text-center text-slate-500 dark:text-slate-400 text-xs">
            <p className="font-bold text-slate-700 dark:text-slate-300">
              Nenhuma paciente encontrada com esses filtros.
            </p>
            <p className="mt-1">Verifique o nome ou CPF informado ou cadastre uma nova paciente.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {resultados.map((paciente) => {
              const isPuerpera = paciente.status === 'PUERPERA';
              const temBebe = paciente.bebes && paciente.bebes.length > 0;

              return (
                <div
                  key={paciente.id}
                  className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-[#1351b4] dark:hover:border-indigo-500 rounded-xl p-4 transition-all shadow-sm space-y-3"
                >
                  <div
                    onClick={() =>
                      onSelecionarPaciente(paciente.id, isPuerpera ? 'PUERPERA' : 'GESTANTE')
                    }
                    className="cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <span
                        className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded border ${
                          isPuerpera
                            ? 'bg-purple-100 text-purple-900 border-purple-300 dark:bg-purple-950 dark:text-purple-300 dark:border-purple-700'
                            : 'bg-blue-100 text-blue-900 border-blue-300 dark:bg-indigo-950 dark:text-indigo-300 dark:border-indigo-700'
                        }`}
                      >
                        {paciente.status}
                      </span>

                      {temBebe && (
                        <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-900 border border-emerald-300 dark:bg-teal-950 dark:text-teal-300 dark:border-teal-800 px-2 py-0.5 rounded flex items-center gap-1">
                          <Baby className="w-3 h-3" />
                          <span>Bebê cadastrado</span>
                        </span>
                      )}
                    </div>

                    <h4 className="font-bold text-slate-900 dark:text-white text-base leading-tight">
                      {paciente.nome}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      CPF: {formatarCPF(paciente.cpf)} • ACS:{' '}
                      {paciente.profissional?.nome || 'Não atribuído'}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 dark:border-slate-700/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      {isPuerpera ? (
                        <span className="text-purple-700 dark:text-purple-300 font-semibold">
                          Parto: {formatarDataBR(paciente.dataParto)}
                        </span>
                      ) : (
                        <span className="text-[#168821] dark:text-teal-400 font-semibold">
                          DPP: {formatarDataBR(paciente.dpp)} (
                          {paciente.idadeGestacionalAtual?.formatada || 'Em dia'})
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {onEditarPaciente && (
                        <button
                          type="button"
                          onClick={() => onEditarPaciente(paciente)}
                          className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                          title="Alterar dados"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {onExcluirPaciente && (
                        <button
                          type="button"
                          onClick={() => onExcluirPaciente(paciente.id)}
                          className="p-1.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/60 rounded-lg transition-colors"
                          title="Excluir cadastro"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          onSelecionarPaciente(paciente.id, isPuerpera ? 'PUERPERA' : 'GESTANTE')
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#1351b4] hover:bg-[#0c326f] text-white font-bold rounded-lg text-xs transition-colors"
                      >
                        <span>Detalhar</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
