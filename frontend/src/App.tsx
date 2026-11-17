import React, { useEffect, useState } from 'react';
import { api } from './services/api';
import {
  Paciente,
  Profissional,
  RelatorioAlertas,
  ResultadoCalculoNotaC3,
} from './types';
import { UsuarioAutenticado } from './types/auth';

// Componentes do Sistema Cegonha (Wireframe Whimsical)
import { LoginScreen } from './components/LoginScreen';
import { NovoUsuarioScreen } from './components/NovoUsuarioScreen';
import { DashboardScreen } from './components/DashboardScreen';
import { PesquisarPacienteScreen } from './components/PesquisarPacienteScreen';
import { FichaGestanteScreen } from './components/FichaGestanteScreen';
import { FichaPuerperaScreen } from './components/FichaPuerperaScreen';
import { FichaBebeScreen } from './components/FichaBebeScreen';
import { DashboardC3Tab } from './components/DashboardC3Tab';
import { WizardNovoPaciente } from './components/WizardNovoPaciente';
import { WizardNovoProfissional } from './components/WizardNovoProfissional';
import { NovoRegistroModal } from './components/NovoRegistroModal';

import {
  HeartPulse,
  Home,
  Search,
  UserPlus,
  BarChart3,
  LogOut,
  User,
  CheckCircle,
  AlertCircle,
  Plus,
  ArrowRight,
} from 'lucide-react';

type TelaAtiva =
  | 'dashboard'
  | 'pesquisa'
  | 'ficha_gestante'
  | 'ficha_puerpera'
  | 'ficha_bebe'
  | 'c3';

export const App: React.FC = () => {
  // Autenticação / Sessão da ACS
  const [usuario, setUsuario] = useState<UsuarioAutenticado | null>(() => {
    try {
      const salvo = localStorage.getItem('cegonha_usuario');
      return salvo ? JSON.parse(salvo) : null;
    } catch {
      return null;
    }
  });
  const [telaAuth, setTelaAuth] = useState<'login' | 'novo_usuario'>('login');

  // Navegação
  const [telaAtiva, setTelaAtiva] = useState<TelaAtiva>('dashboard');
  const [filtroTipoBusca, setFiltroTipoBusca] = useState<
    'TODOS' | 'GESTANTE' | 'PUERPERA' | 'BEBE'
  >('TODOS');
  const [pacienteSelecionadaId, setPacienteSelecionadaId] = useState<string | null>(null);

  // Dados da API
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [profissionais, setProfissionais] = useState<Profissional[]>([]);
  const [relatorioAlertas, setRelatorioAlertas] = useState<RelatorioAlertas | null>(null);
  const [resumoC3, setResumoC3] = useState<{
    totalPacientes: number;
    mediaPontuacao: number;
    pacientesScores: ResultadoCalculoNotaC3[];
  }>({ totalPacientes: 0, mediaPontuacao: 0, pacientesScores: [] });

  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ tipo: 'sucesso' | 'erro'; mensagem: string } | null>(
    null
  );

  // Modais de Cadastro e Movimentação
  const [isWizardPacienteAberto, setIsWizardPacienteAberto] = useState(false);
  const [isWizardProfissionalAberto, setIsWizardProfissionalAberto] = useState(false);
  const [isNovoRegistroAberto, setIsNovoRegistroAberto] = useState(false);
  const [novoRegistroPacienteId, setNovoRegistroPacienteId] = useState<string | undefined>();
  const [novoRegistroTab, setNovoRegistroTab] = useState<
    'visita' | 'consulta' | 'vacina' | 'odonto' | 'parto'
  >('visita');

  const carregarDados = async () => {
    setLoading(true);
    try {
      const [pacs, profs, alerts, c3] = await Promise.all([
        api.getPacientes(),
        api.getProfissionais(),
        api.getAlertas(),
        api.getIndicadoresGeral(),
      ]);
      setPacientes(pacs);
      setProfissionais(profs);
      setRelatorioAlertas(alerts);
      setResumoC3(c3);

      // Definir paciente selecionada padrão para a split-view desktop
      if (pacs.length > 0 && !pacienteSelecionadaId) {
        setPacienteSelecionadaId(pacs[0].id);
      }
    } catch (err: any) {
      console.error(err);
      setFeedback({
        tipo: 'erro',
        mensagem: 'Erro de conexão com a API do Sistema Cegonha. Verifique o backend.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarDados();
  }, []);

  const showNotification = (tipo: 'sucesso' | 'erro', mensagem: string) => {
    setFeedback({ tipo, mensagem });
    setTimeout(() => setFeedback(null), 5000);
  };

  const handleLogout = () => {
    localStorage.removeItem('cegonha_usuario');
    setUsuario(null);
    setTelaAuth('login');
  };

  const handleAbrirFicha = (
    pacienteId: string,
    tipo?: 'GESTANTE' | 'PUERPERA' | 'BEBE'
  ) => {
    setPacienteSelecionadaId(pacienteId);
    const pac = pacientes.find((p) => p.id === pacienteId);
    if (tipo === 'BEBE' || (!tipo && pac?.bebes && pac.bebes.length > 0)) {
      setTelaAtiva('ficha_bebe');
    } else if (pac?.status === 'PUERPERA') {
      setTelaAtiva('ficha_puerpera');
    } else {
      setTelaAtiva('ficha_gestante');
    }
  };

  const handleAbrirNovoRegistro = (
    pacienteId?: string,
    tipo: 'visita' | 'consulta' | 'vacina' | 'odonto' | 'parto' = 'visita'
  ) => {
    setNovoRegistroPacienteId(pacienteId || pacienteSelecionadaId || undefined);
    setNovoRegistroTab(tipo);
    setIsNovoRegistroAberto(true);
  };

  // Se o usuário não estiver autenticado, exibe Login ou Novo Usuário
  if (!usuario) {
    if (telaAuth === 'novo_usuario') {
      return (
        <NovoUsuarioScreen
          onRegistrado={(novoUser) => {
            setUsuario(novoUser);
            showNotification('sucesso', `Bem-vinda(o), ${novoUser.nomeCompleto}!`);
          }}
          onVoltarParaLogin={() => setTelaAuth('login')}
        />
      );
    }
    return (
      <LoginScreen
        profissionais={profissionais}
        onLogin={(user) => {
          setUsuario(user);
          showNotification('sucesso', `Acesso liberado: ${user.nomeCompleto}`);
        }}
        onIrParaCadastro={() => setTelaAuth('novo_usuario')}
      />
    );
  }

  // Obter dados da paciente selecionada
  const pacienteAtiva =
    pacientes.find((p) => p.id === pacienteSelecionadaId) || pacientes[0];
  const scoreC3Ativo = pacienteAtiva
    ? resumoC3.pacientesScores.find((s) => s.pacienteId === pacienteAtiva.id)
    : null;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      {/* HEADER DESKTOP & MOBILE (Wireframe Whimsical) */}
      <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Lado Esquerdo: Identidade / Título da Tela */}
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setTelaAtiva('dashboard')}
                className="w-10 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/30 flex items-center justify-center text-white shadow-md transition-colors"
                title="Início / Dashboard"
              >
                <HeartPulse className="w-6 h-6" />
              </button>

              <div>
                <h1 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  {telaAtiva === 'dashboard' && 'Dashboard da ACS'}
                  {telaAtiva === 'pesquisa' && 'Acompanhamento de Pacientes'}
                  {telaAtiva === 'ficha_gestante' && 'Ficha da Gestante'}
                  {telaAtiva === 'ficha_puerpera' && 'Ficha da Puérpera'}
                  {telaAtiva === 'ficha_bebe' && 'Ficha do Bebê'}
                  {telaAtiva === 'c3' && 'Indicadores da Nota C3'}
                </h1>
                <p className="text-[11px] text-slate-400 hidden sm:block">
                  Sistema Cegonha • Atenção Primária à Saúde
                </p>
              </div>
            </div>

            {/* Navegação Desktop (Abas Discretas) */}
            <nav className="hidden md:flex items-center space-x-1">
              <button
                onClick={() => setTelaAtiva('dashboard')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  telaAtiva === 'dashboard'
                    ? 'bg-slate-700 text-white'
                    : 'text-slate-300 hover:text-white hover:bg-slate-750'
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => setTelaAtiva('pesquisa')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  telaAtiva === 'pesquisa' ||
                  telaAtiva === 'ficha_gestante' ||
                  telaAtiva === 'ficha_puerpera' ||
                  telaAtiva === 'ficha_bebe'
                    ? 'bg-slate-700 text-white'
                    : 'text-slate-300 hover:text-white hover:bg-slate-750'
                }`}
              >
                Acompanhamento
              </button>
              <button
                onClick={() => setTelaAtiva('c3')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  telaAtiva === 'c3'
                    ? 'bg-slate-700 text-white'
                    : 'text-slate-300 hover:text-white hover:bg-slate-750'
                }`}
              >
                Nota C3
              </button>
            </nav>

            {/* Lado Direito: Ações e Usuário Logado */}
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setIsWizardProfissionalAberto(true)}
                className="hidden lg:inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-medium rounded-lg border border-slate-600 transition-colors"
                title="Cadastrar Profissional"
              >
                <span>+ Profissional</span>
              </button>

              <button
                onClick={() => setIsWizardPacienteAberto(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Paciente</span>
              </button>

              {/* Bloco Usuário Logado (Wireframe Whimsical) */}
              <div className="flex items-center gap-2 pl-2 border-l border-slate-700">
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-bold text-white leading-tight">
                    {usuario.nomeCompleto.split(' ')[0]}
                  </p>
                  <p className="text-[10px] text-slate-400">{usuario.cargo.split(' ')[0]}</p>
                </div>
                <button
                  onClick={handleLogout}
                  title="Sair do aplicativo"
                  className="w-8 h-8 rounded-full bg-slate-700 hover:bg-red-950/80 hover:text-red-400 border border-slate-600 flex items-center justify-center text-slate-300 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* NOTIFICAÇÃO TOAST */}
      {feedback && (
        <div className="max-w-2xl mx-auto w-full px-4 mt-3 z-50">
          <div
            className={`p-3 rounded-xl border flex items-center justify-between text-xs font-medium shadow-lg animate-in fade-in duration-200 ${
              feedback.tipo === 'sucesso'
                ? 'bg-teal-950/90 text-teal-200 border-teal-700'
                : 'bg-red-950/90 text-red-200 border-red-700'
            }`}
          >
            <div className="flex items-center gap-2">
              {feedback.tipo === 'sucesso' ? (
                <CheckCircle className="w-4 h-4 text-teal-400 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              )}
              <span>{feedback.mensagem}</span>
            </div>
            <button
              onClick={() => setFeedback(null)}
              className="text-slate-400 hover:text-white ml-3"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* CONTEÚDO PRINCIPAL (MOBILE-FIRST COM SPLIT-VIEW NO DESKTOP) */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-5 flex-1">
        {telaAtiva === 'dashboard' && (
          <DashboardScreen
            usuario={usuario}
            pacientes={pacientes}
            relatorioAlertas={relatorioAlertas}
            resumoC3={resumoC3}
            onNavegarParaBusca={(tipo) => {
              setFiltroTipoBusca(tipo || 'TODOS');
              setTelaAtiva('pesquisa');
            }}
            onSelecionarPaciente={(id) => handleAbrirFicha(id)}
            onAbrirNovoAgendamento={() => handleAbrirNovoRegistro()}
            onAbrirRelatorioC3={() => setTelaAtiva('c3')}
          />
        )}

        {telaAtiva === 'c3' && (
          <DashboardC3Tab
            pacientesScores={resumoC3.pacientesScores}
            mediaPontuacao={resumoC3.mediaPontuacao}
            totalPacientes={resumoC3.totalPacientes}
            loading={loading}
            onSelectPaciente={(id) => handleAbrirFicha(id)}
            onVoltar={() => setTelaAtiva('dashboard')}
          />
        )}

        {/* TELAS DE PACIENTE / FICHAS: No desktop, exibe split-view; no mobile, telas separadas */}
        {(telaAtiva === 'pesquisa' ||
          telaAtiva === 'ficha_gestante' ||
          telaAtiva === 'ficha_puerpera' ||
          telaAtiva === 'ficha_bebe') && (
          <div className="lg:grid lg:grid-cols-12 lg:gap-6 items-start">
            {/* Coluna Esquerda: Pesquisar Paciente (visível sempre no desktop, e no mobile quando ativo) */}
            <div
              className={`lg:col-span-5 ${
                telaAtiva === 'pesquisa' ? 'block' : 'hidden lg:block'
              }`}
            >
              <PesquisarPacienteScreen
                pacientes={pacientes}
                filtroInicial={filtroTipoBusca}
                onSelecionarPaciente={(id, tipo) => {
                  setPacienteSelecionadaId(id);
                  handleAbrirFicha(id, tipo);
                }}
                onNovoCadastro={() => setIsWizardPacienteAberto(true)}
              />
            </div>

            {/* Coluna Direita: Ficha do Paciente Selecionado */}
            <div
              className={`lg:col-span-7 ${
                telaAtiva !== 'pesquisa' ? 'block' : 'hidden lg:block'
              }`}
            >
              {pacienteAtiva ? (
                <>
                  {telaAtiva === 'ficha_bebe' &&
                  pacienteAtiva.bebes &&
                  pacienteAtiva.bebes.length > 0 ? (
                    <FichaBebeScreen
                      pacienteMae={pacienteAtiva}
                      bebe={pacienteAtiva.bebes[0]}
                      onVoltar={() => setTelaAtiva('ficha_puerpera')}
                      onVerFichaMae={() => setTelaAtiva('ficha_puerpera')}
                    />
                  ) : pacienteAtiva.status === 'PUERPERA' ? (
                    <FichaPuerperaScreen
                      paciente={pacienteAtiva}
                      notaC3={scoreC3Ativo}
                      onVoltar={() => setTelaAtiva('pesquisa')}
                      onVerDadosBebe={() => setTelaAtiva('ficha_bebe')}
                      onNovaMovimentacao={(tipo) => handleAbrirNovoRegistro(pacienteAtiva.id, tipo)}
                    />
                  ) : (
                    <FichaGestanteScreen
                      paciente={pacienteAtiva}
                      notaC3={scoreC3Ativo}
                      onVoltar={() => setTelaAtiva('pesquisa')}
                      onNovaMovimentacao={(tipo) => handleAbrirNovoRegistro(pacienteAtiva.id, tipo)}
                      onRegistrarParto={() => handleAbrirNovoRegistro(pacienteAtiva.id, 'parto')}
                    />
                  )}
                </>
              ) : (
                <div className="bg-slate-800 border border-slate-700 rounded-2xl p-12 text-center text-slate-400">
                  <p className="text-sm font-semibold text-slate-300">Nenhum paciente selecionado</p>
                  <p className="text-xs mt-1">Selecione um paciente na lista ao lado para ver a ficha.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* RODAPÉ DESKTOP (Wireframe Whimsical) */}
      <footer className="bg-slate-800 border-t border-slate-700 py-3 hidden md:block text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center">
          <span>Sistema Cegonha • Equipe Saúde da Família (ESF/SUS)</span>
          <span>Todos os direitos reservados ©</span>
        </div>
      </footer>

      {/* BARRA DE NAVEGAÇÃO INFERIOR NO MOBILE (Ao alcance do polegar) */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-slate-800/95 backdrop-blur-md border-t border-slate-700 flex md:hidden items-center justify-around h-16 px-2">
        <button
          onClick={() => setTelaAtiva('dashboard')}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
            telaAtiva === 'dashboard' ? 'text-indigo-400 font-bold' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Home className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">Início</span>
        </button>

        <button
          onClick={() => setTelaAtiva('pesquisa')}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
            telaAtiva === 'pesquisa' ||
            telaAtiva === 'ficha_gestante' ||
            telaAtiva === 'ficha_puerpera' ||
            telaAtiva === 'ficha_bebe'
              ? 'text-indigo-400 font-bold'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Search className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">Buscar</span>
        </button>

        <button
          onClick={() => setIsWizardPacienteAberto(true)}
          className="flex flex-col items-center justify-center flex-1 py-1 text-teal-400 hover:text-teal-300"
        >
          <div className="w-9 h-9 rounded-full bg-teal-600 text-slate-900 font-black flex items-center justify-center shadow-md -mt-5 mb-0.5">
            <Plus className="w-5 h-5 text-white" />
          </div>
          <span className="text-[10px] font-bold">+ Paciente</span>
        </button>

        <button
          onClick={() => setTelaAtiva('c3')}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
            telaAtiva === 'c3' ? 'text-indigo-400 font-bold' : 'text-slate-400 hover:text-white'
          }`}
        >
          <BarChart3 className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">Nota C3</span>
        </button>

        <button
          onClick={handleLogout}
          className="flex flex-col items-center justify-center flex-1 py-1 text-slate-400 hover:text-red-400 transition-colors"
        >
          <LogOut className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">Sair</span>
        </button>
      </nav>

      {/* WIZARD NOVO PACIENTE (3 Páginas) */}
      <WizardNovoPaciente
        isOpen={isWizardPacienteAberto}
        onClose={() => setIsWizardPacienteAberto(false)}
        onSuccess={() => {
          showNotification('sucesso', 'Paciente cadastrada com sucesso!');
          carregarDados();
        }}
        profissionais={profissionais}
      />

      {/* WIZARD NOVO PROFISSIONAL (3 Páginas) */}
      <WizardNovoProfissional
        isOpen={isWizardProfissionalAberto}
        onClose={() => setIsWizardProfissionalAberto(false)}
        onSuccess={() => {
          showNotification('sucesso', 'Profissional de saúde cadastrado com sucesso!');
          carregarDados();
        }}
      />

      {/* MODAL NOVO REGISTRO CLÍNICO (Visita, Consulta, Vacina, Odonto, Parto) */}
      <NovoRegistroModal
        isOpen={isNovoRegistroAberto}
        onClose={() => setIsNovoRegistroAberto(false)}
        onSuccess={() => {
          showNotification('sucesso', 'Movimentação clínica registrada com sucesso!');
          carregarDados();
        }}
        pacientes={pacientes}
        profissionais={profissionais}
        initialPacienteId={novoRegistroPacienteId}
        initialTab={novoRegistroTab}
      />
    </div>
  );
};
