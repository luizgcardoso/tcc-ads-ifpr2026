import React, { useState } from 'react';
import { Profissional } from '../types';
import { UsuarioAutenticado } from '../types/auth';
import { api } from '../services/api';
import { formatarCPF, limparCPF } from '../utils/formatters';
import {
  HeartPulse,
  UserCheck,
  AlertCircle,
  ArrowRight,
  UserPlus,
  Sun,
  Moon,
} from 'lucide-react';

interface LoginScreenProps {
  profissionais: Profissional[];
  temaEscuro: boolean;
  onAlternarTema: () => void;
  onLogin: (usuario: UsuarioAutenticado) => void;
  onCadastrarPrimeiroAcs: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  profissionais,
  temaEscuro,
  onAlternarTema,
  onLogin,
  onCadastrarPrimeiroAcs,
}) => {
  const acsDisponiveis = profissionais.filter((p) => p.funcao === 'ACS');
  const [cpf, setCpf] = useState(
    acsDisponiveis[0] ? formatarCPF(acsDisponiveis[0].cpf) : ''
  );
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const autenticarPorCpf = async (cpfInformado: string) => {
    setErro(null);
    const limpo = limparCPF(cpfInformado);
    if (limpo.length !== 11) {
      setErro('Informe os 11 dígitos do CPF do ACS.');
      return;
    }

    setCarregando(true);
    try {
      const { profissional } = await api.loginAcs(limpo);
      const usuarioLogado: UsuarioAutenticado = {
        id: profissional.id,
        nomeUsuario: profissional.cpf,
        nomeCompleto: profissional.nome,
        cargo: `ACS (${profissional.funcao})`,
        email: '',
        profissionalId: profissional.id,
      };
      localStorage.setItem('cegonha_usuario', JSON.stringify(usuarioLogado));
      onLogin(usuarioLogado);
    } catch (err: any) {
      setErro(err.message || 'Não foi possível validar o acesso.');
    } finally {
      setCarregando(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    autenticarPorCpf(cpf);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col justify-between transition-colors">
      {/* Barra superior institucional padrão GOV */}
      <header className="bg-[#071d41] dark:bg-slate-950 text-white py-3 px-4 border-b border-blue-900/50">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <HeartPulse className="w-6 h-6 text-teal-400" />
            <div>
              <span className="font-bold text-base tracking-tight block leading-none">
                Sistema Cegonha
              </span>
              <span className="text-[11px] text-blue-200">
                Atenção Primária à Saúde • ESF / SUS
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onAlternarTema}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold transition-colors"
            title="Alternar tema claro ou escuro"
          >
            {temaEscuro ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4" />}
            <span>{temaEscuro ? 'Tema Claro' : 'Tema Escuro'}</span>
          </button>
        </div>
      </header>

      {/* Conteúdo Central */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-6 sm:p-8 shadow-sm">
          <div className="mb-6">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Acesso do Agente de Saúde (ACS)
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Entre com o CPF de um profissional ACS cadastrado para iniciar o atendimento.
            </p>
          </div>

          {erro && (
            <div className="mb-4 p-3.5 bg-red-50 dark:bg-red-950/70 border border-red-300 dark:border-red-800 text-red-800 dark:text-red-200 text-xs rounded-lg flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400 mt-0.5" />
              <span>{erro}</span>
            </div>
          )}

          {acsDisponiveis.length === 0 ? (
            <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 rounded-xl space-y-3">
              <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
                Nenhum ACS cadastrado ainda
              </p>
              <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                Para cadastrar pacientes e registrar visitas, é obrigatório cadastrar primeiro pelo
                menos um Agente Comunitário de Saúde (ACS).
              </p>
              <button
                type="button"
                onClick={onCadastrarPrimeiroAcs}
                className="w-full py-3 px-4 bg-[#1351b4] hover:bg-[#0c326f] text-white font-bold text-sm rounded-lg flex items-center justify-center gap-2 transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                <span>Cadastrar Primeiro ACS</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  CPF do ACS *
                </label>
                <input
                  type="text"
                  required
                  inputMode="numeric"
                  value={cpf}
                  onChange={(e) => setCpf(formatarCPF(e.target.value))}
                  placeholder="000.000.000-00"
                  className="w-full px-3.5 py-3 text-base font-medium"
                />
              </div>

              <button
                type="submit"
                disabled={carregando}
                className="w-full py-3 px-4 bg-[#1351b4] hover:bg-[#0c326f] disabled:opacity-60 text-white font-bold text-sm rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <span>{carregando ? 'Verificando...' : 'Entrar no Sistema'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Seleção rápida de ACS cadastrado para facilitar no uso diário */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-700 space-y-2">
                <p className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  Acesso Rápido (ACS Cadastrados)
                </p>
                <div className="space-y-2 max-h-44 overflow-y-auto">
                  {acsDisponiveis.map((acs) => (
                    <button
                      key={acs.id}
                      type="button"
                      onClick={() => {
                        const cpfFormatado = formatarCPF(acs.cpf);
                        setCpf(cpfFormatado);
                        autenticarPorCpf(acs.cpf);
                      }}
                      className="w-full p-2.5 text-left rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 hover:bg-blue-50 dark:bg-slate-900 dark:hover:bg-slate-700 flex items-center justify-between transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <UserCheck className="w-4 h-4 text-[#1351b4] dark:text-indigo-400 shrink-0" />
                        <div className="truncate">
                          <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {acs.nome}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            CPF: {formatarCPF(acs.cpf)}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#1351b4] dark:text-indigo-400 shrink-0 ml-2">
                        Entrar
                      </span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={onCadastrarPrimeiroAcs}
                  className="w-full py-2.5 px-3 text-xs font-bold text-[#1351b4] dark:text-indigo-300 bg-blue-50 hover:bg-blue-100 dark:bg-slate-900 dark:hover:bg-slate-700 border border-blue-200 dark:border-slate-700 rounded-lg transition-colors flex items-center justify-center gap-1.5"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Cadastrar Novo Profissional (ACS)</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </main>

      <footer className="py-3 text-center text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        Sistema Cegonha • Uso local da Equipe Saúde da Família (ESF)
      </footer>
    </div>
  );
};
