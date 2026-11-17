import React, { useState } from 'react';
import { Paciente } from '../types';
import { Search, UserCheck, Baby, Heart, ChevronRight, Filter } from 'lucide-react';

interface PesquisarPacienteScreenProps {
  pacientes: Paciente[];
  filtroInicial?: 'TODOS' | 'GESTANTE' | 'PUERPERA' | 'BEBE';
  onSelecionarPaciente: (pacienteId: string, tipo?: 'GESTANTE' | 'PUERPERA' | 'BEBE') => void;
  onNovoCadastro: () => void;
}

export const PesquisarPacienteScreen: React.FC<PesquisarPacienteScreenProps> = ({
  pacientes,
  filtroInicial = 'TODOS',
  onSelecionarPaciente,
  onNovoCadastro,
}) => {
  const [nome, setNome] = useState('');
  const [cpf, setCpf] = useState('');
  const [tipo, setTipo] = useState<'TODOS' | 'GESTANTE' | 'PUERPERA' | 'BEBE'>(filtroInicial);
  const [executouBusca, setExecutouBusca] = useState(false);

  // Formatação amigável de CPF
  const handleCpfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let v = e.target.value.replace(/\D/g, '');
    if (v.length > 11) v = v.slice(0, 11);
    if (v.length > 9) {
      v = `${v.slice(0, 3)}.${v.slice(3, 6)}.${v.slice(6, 9)}-${v.slice(9)}`;
    } else if (v.length > 6) {
      v = `${v.slice(0, 3)}.${v.slice(3, 6)}.${v.slice(6)}`;
    } else if (v.length > 3) {
      v = `${v.slice(0, 3)}.${v.slice(3)}`;
    }
    setCpf(v);
  };

  // Filtragem dos pacientes
  const cpfLimpo = cpf.replace(/\D/g, '');
  const nomeLimpo = nome.trim().toLowerCase();

  const resultados = pacientes.filter((p) => {
    // Filtro por Nome
    const matchNome = !nomeLimpo || p.nome.toLowerCase().includes(nomeLimpo);

    // Filtro por CPF
    const matchCpf = !cpfLimpo || p.cpf.replace(/\D/g, '').includes(cpfLimpo);

    // Filtro por Tipo
    let matchTipo = true;
    if (tipo === 'GESTANTE') matchTipo = p.status === 'GESTANTE';
    if (tipo === 'PUERPERA') matchTipo = p.status === 'PUERPERA';
    if (tipo === 'BEBE') matchTipo = (p.bebes && p.bebes.length > 0) || p.status === 'PUERPERA';

    return matchNome && matchCpf && matchTipo;
  });

  const handleBuscar = (e: React.FormEvent) => {
    e.preventDefault();
    setExecutouBusca(true);
  };

  return (
    <div className="space-y-5 pb-20 md:pb-8">
      {/* Header do Wireframe */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5 shadow-sm">
        <h1 className="text-xl font-bold text-white mb-1">Pesquisar Paciente</h1>
        <p className="text-xs text-slate-400">
          Localize gestantes, puérperas e recém-nascidos do seu território
        </p>

        {/* Formulário de Busca (Fiel ao Wireframe Whimsical) */}
        <form onSubmit={handleBuscar} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Nome do Paciente
            </label>
            <input
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Digite o nome completo ou parcial..."
              className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                CPF
              </label>
              <input
                type="text"
                value={cpf}
                onChange={handleCpfChange}
                placeholder="000.000.000-00"
                className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Tipo
              </label>
              <select
                value={tipo}
                onChange={(e) => setTipo(e.target.value as any)}
                className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              >
                <option value="TODOS">Todos os tipos</option>
                <option value="GESTANTE">Gestante</option>
                <option value="PUERPERA">Puérpera</option>
                <option value="BEBE">Bebê (Recém-Nascido)</option>
              </select>
            </div>
          </div>

          <div className="pt-1">
            <button
              type="submit"
              className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
            >
              <Search className="w-4 h-4" />
              <span>Buscar dados do Paciente</span>
            </button>
          </div>
        </form>
      </div>

      {/* Resultados da Pesquisa */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Pacientes Encontrados ({resultados.length})
          </h2>
          <button
            onClick={onNovoCadastro}
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300"
          >
            + Novo Paciente
          </button>
        </div>

        {resultados.length === 0 ? (
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-8 text-center text-slate-400 text-xs">
            <p className="font-semibold text-slate-300">Nenhum paciente encontrado com esses filtros.</p>
            <p className="mt-1">Verifique o nome ou CPF informado ou cadastre um novo paciente.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {resultados.map((paciente) => {
              const isPuerpera = paciente.status === 'PUERPERA';
              const temBebe = paciente.bebes && paciente.bebes.length > 0;

              return (
                <div
                  key={paciente.id}
                  onClick={() => onSelecionarPaciente(paciente.id, isPuerpera ? 'PUERPERA' : 'GESTANTE')}
                  className="bg-slate-800 hover:bg-slate-750 border border-slate-700 hover:border-indigo-500/80 rounded-2xl p-4 cursor-pointer transition-all shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <span
                        className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                          isPuerpera
                            ? 'bg-purple-950 text-purple-300 border-purple-700'
                            : 'bg-indigo-950 text-indigo-300 border-indigo-700'
                        }`}
                      >
                        {paciente.status}
                      </span>

                      {temBebe && (
                        <span className="text-[10px] font-semibold bg-teal-950 text-teal-300 border border-teal-800 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Baby className="w-3 h-3" />
                          <span>Bebê cadastrado</span>
                        </span>
                      )}
                    </div>

                    <h3 className="font-bold text-white text-base leading-tight">{paciente.nome}</h3>
                    <p className="text-xs text-slate-400 mt-1">CPF: {paciente.cpf}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-700/80 flex items-center justify-between text-xs">
                    <div>
                      {isPuerpera ? (
                        <span className="text-purple-300 font-medium">
                          Parto: {paciente.dataParto || 'Registrado'}
                        </span>
                      ) : (
                        <span className="text-teal-400 font-medium">
                          DPP: {paciente.dpp} ({paciente.idadeGestacionalAtual?.formatada || 'Em dia'})
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 text-indigo-400 font-semibold text-xs">
                      <span>Ver ficha</span>
                      <ChevronRight className="w-4 h-4" />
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
