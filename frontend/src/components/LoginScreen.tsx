import React, { useState } from 'react';
import { Profissional } from '../types';
import { UsuarioAutenticado } from '../types/auth';
import { HeartPulse, Lock, User, AlertCircle, ArrowRight } from 'lucide-react';

interface LoginScreenProps {
  profissionais: Profissional[];
  onLogin: (usuario: UsuarioAutenticado) => void;
  onIrParaCadastro: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  profissionais,
  onLogin,
  onIrParaCadastro,
}) => {
  const [usuario, setUsuario] = useState('ana.acs');
  const [senha, setSenha] = useState('******');
  const [profissionalSelecionadoId, setProfissionalSelecionadoId] = useState<string>('');
  const [erro, setErro] = useState<string | null>(null);

  // ACSs disponíveis no sistema
  const acsDisponiveis = profissionais.filter((p) => p.funcao === 'ACS');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuario.trim()) {
      setErro('Informe o nome de usuário.');
      return;
    }

    const prof = profissionais.find((p) => p.id === profissionalSelecionadoId) || acsDisponiveis[0];

    const usuarioLogado: UsuarioAutenticado = {
      id: prof?.id || 'user-1',
      nomeUsuario: usuario,
      nomeCompleto: prof?.nome || 'Ana Paula Silva (ACS)',
      cargo: prof ? `ACS - ${prof.funcao}` : 'Agente Comunitária de Saúde',
      email: `${usuario.toLowerCase().replace(/\s+/g, '')}@saude.gov.br`,
      profissionalId: prof?.id,
    };

    localStorage.setItem('cegonha_usuario', JSON.stringify(usuarioLogado));
    onLogin(usuarioLogado);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center px-4 py-8">
      {/* Brand Header */}
      <div className="text-center mb-6">
        <div className="w-14 h-14 rounded-2xl bg-indigo-600 border border-indigo-400/30 flex items-center justify-center text-white mx-auto shadow-lg shadow-indigo-950 mb-3">
          <HeartPulse className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Sistema Cegonha</h1>
        <p className="text-xs text-slate-400 mt-1">Apoio ao Acompanhamento de Gestantes e Puérperas</p>
      </div>

      {/* Login Card */}
      <div className="w-full max-w-sm bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-xl">
        <h2 className="text-lg font-bold text-white mb-1 text-center">Fazer Login</h2>
        <p className="text-xs text-slate-400 text-center mb-6">Acesse com suas credenciais de ACS ou ESF</p>

        {erro && (
          <div className="mb-4 p-3 bg-red-950/80 border border-red-800 text-red-200 text-xs rounded-lg flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{erro}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Usuário
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                placeholder="Ex: ana.acs"
                className="w-full pl-9 pr-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Senha
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Digite sua senha"
                className="w-full pl-9 pr-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          {acsDisponiveis.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Vincular ao Profissional da Equipe
              </label>
              <select
                value={profissionalSelecionadoId || (acsDisponiveis[0]?.id ?? '')}
                onChange={(e) => setProfissionalSelecionadoId(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              >
                {acsDisponiveis.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nome} ({p.funcao})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="pt-2 space-y-2">
            <button
              type="submit"
              className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
            >
              <span>Login</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onIrParaCadastro}
              className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-medium text-xs rounded-xl border border-slate-700 transition-colors"
            >
              Criar novo usuário
            </button>
          </div>
        </form>
      </div>

      <p className="text-[11px] text-slate-500 text-center mt-6">
        Estratégia Saúde da Família (ESF) • Atenção Primária à Saúde
      </p>
    </div>
  );
};
