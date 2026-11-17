import React, { useState } from 'react';
import { UsuarioAutenticado } from '../types/auth';
import { HeartPulse, ArrowLeft, Check, AlertCircle } from 'lucide-react';

interface NovoUsuarioScreenProps {
  onRegistrado: (usuario: UsuarioAutenticado) => void;
  onVoltarParaLogin: () => void;
}

export const NovoUsuarioScreen: React.FC<NovoUsuarioScreenProps> = ({
  onRegistrado,
  onVoltarParaLogin,
}) => {
  const [nomeUsuario, setNomeUsuario] = useState('');
  const [nomeCompleto, setNomeCompleto] = useState('');
  const [cargo, setCargo] = useState('Agente Comunitária de Saúde (ACS)');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nomeUsuario.trim() || !nomeCompleto.trim() || !senha.trim()) {
      setErro('Preencha todos os campos obrigatórios.');
      return;
    }

    const novoUsuario: UsuarioAutenticado = {
      id: `user-${Date.now()}`,
      nomeUsuario,
      nomeCompleto,
      cargo,
      email: email || `${nomeUsuario.toLowerCase()}@saude.gov.br`,
    };

    localStorage.setItem('cegonha_usuario', JSON.stringify(novoUsuario));
    onRegistrado(novoUsuario);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center px-4 py-8">
      {/* Brand Header */}
      <div className="text-center mb-6">
        <div className="w-14 h-14 rounded-2xl bg-indigo-600 border border-indigo-400/30 flex items-center justify-center text-white mx-auto shadow-lg shadow-indigo-950 mb-3">
          <HeartPulse className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Sistema Cegonha</h1>
        <p className="text-xs text-slate-400 mt-1">Cadastro de Profissional na Equipe</p>
      </div>

      {/* Registration Card */}
      <div className="w-full max-w-sm bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-xl">
        <h2 className="text-lg font-bold text-white mb-1 text-center">Novo usuário</h2>
        <p className="text-xs text-slate-400 text-center mb-5">Preencha os dados para acesso ao aplicativo</p>

        {erro && (
          <div className="mb-4 p-3 bg-red-950/80 border border-red-800 text-red-200 text-xs rounded-lg flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{erro}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Nome de Usuário *
            </label>
            <input
              type="text"
              required
              value={nomeUsuario}
              onChange={(e) => setNomeUsuario(e.target.value)}
              placeholder="Ex: ana.acs"
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Nome Completo *
            </label>
            <input
              type="text"
              required
              value={nomeCompleto}
              onChange={(e) => setNomeCompleto(e.target.value)}
              placeholder="Ex: Ana Paula da Silva"
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Cargo *
            </label>
            <select
              value={cargo}
              onChange={(e) => setCargo(e.target.value)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            >
              <option value="Agente Comunitária de Saúde (ACS)">Agente Comunitária de Saúde (ACS)</option>
              <option value="Enfermeira da Família (ESF)">Enfermeira da Família (ESF)</option>
              <option value="Médico de Família">Médico de Família</option>
              <option value="Cirurgiã-Dentista">Cirurgiã-Dentista</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              E-mail
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nome@saude.gov.br"
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Senha *
            </label>
            <input
              type="password"
              required
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="Crie uma senha de acesso"
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="pt-2 space-y-2">
            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl shadow-md transition-colors flex items-center justify-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>Registrar-se</span>
            </button>

            <button
              type="button"
              onClick={onVoltarParaLogin}
              className="w-full py-2 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-medium text-xs rounded-xl border border-slate-700 transition-colors flex items-center justify-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Fazer login</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
