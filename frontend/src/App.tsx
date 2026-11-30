import React, { useEffect, useState } from 'react';
import { api } from './services/api';
import {
  Paciente,
  Profissional,
  RelatorioAlertas,
  ResultadoCalculoNotaC3,
} from './types';
import { UsuarioAutenticado } from './types/auth';

import { LoginScreen } from './components/LoginScreen';
import { DashboardScreen } from './components/DashboardScreen';
import { PesquisarPacienteScreen } from './components/PesquisarPacienteScreen';
import { FichaGestanteScreen } from './components/FichaGestanteScreen';
import { FichaPuerperaScreen } from './components/FichaPuerperaScreen';
import { FichaBebeScreen } from './components/FichaBebeScreen';
import { DashboardC3Tab } from './components/DashboardC3Tab';
import { ProfissionaisScreen } from './components/ProfissionaisScreen';
import { WizardNovoPaciente } from './components/WizardNovoPaciente';
import { WizardNovoProfissional } from './components/WizardNovoProfissional';
import { NovoRegistroModal } from './components/NovoRegistroModal';

import {
  HeartPulse,
  Home,
  Search,
  BarChart3,
  LogOut,
  CheckCircle,
  AlertCircle,
  Plus,
  Menu,
  X,
  Sun,
  Moon,
  Users,
  UserCheck,
  Stethoscope,
} from 'lucide-react';

type TelaAtiva =
  | 'dashboard'
  | 'pesquisa'
  | 'ficha_gestante'
  | 'ficha_puerpera'
  | 'ficha_bebe'
  | 'c3'
  | 'profissionais';

export const App: React.FC = () => {
  // Tema Claro (padrão GOV) / Escuro
  const [temaEscuro, setTemaEscuro] = useState<boolean>(() => {
    return localStorage.getItem('cegonha_tema') === 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (temaEscuro) {
      root.classList.add('dark');
      localStorage.setItem('cegonha_tema', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('cegonha_tema', 'light');
    }
  }, [temaEscuro]);

  // Autenticação / Sessão da ACS
  const [usuario, setUsuario] = useState<UsuarioAutenticado | null>(() => {
    try {
      const salvo = localStorage.getItem('cegonha_usuario');
      return salvo ? JSON.parse(salvo) : null;
    } catch {
      return null;
    }
  });

  // Navegação e Menu Hambúrguer
  const [telaAtiva, setTelaAtiva] = useState<TelaAtiva>('dashboard');
  const [menuAberto, setMenuAberto] = useState(false);
  const [menuAcoesMobileAberto, setMenuAcoesMobileAberto] = useState(false);
  const [filtroTipoBusca, setFiltroTipoBusca] = useState<
    'TODOS' | 'GESTANTE' | 'PUERPERA' | 'BEBE'
  >('TODOS');
  const [pacienteSelecionadaId, setPacienteSelecionadaId] = useState<string | null>(null);
  const [pacienteDetalhada, setPacienteDetalhada] = useState<Paciente | null>(null);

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

  // Modais de Cadastro, Edição e Movimentação
  const [isWizardPacienteAberto, setIsWizardPacienteAberto] = useState(false);
  const [pacienteParaEditar, setPacienteParaEditar] = useState<Paciente | null>(null);

  const [isWizardProfissionalAberto, setIsWizardProfissionalAberto] = useState(false);
  const [profissionalParaEditar, setProfissionalParaEditar] = useState<Profissional | null>(null);
  const [forcarFuncaoAcs, setForcarFuncaoAcs] = useState(false);

  const [isNovoRegistroAberto, setIsNovoRegistroAberto] = useState(false);
  const [novoRegistroPacienteId, setNovoRegistroPacienteId] = useState<string | undefined>();
  const [travarPacienteModal, setTravarPacienteModal] = useState(false);
  const [novoRegistroTab, setNovoRegistroTab] = useState<
    'visita' | 'consulta' | 'vacina' | 'odonto' | 'parto'
  >('visita');

  const carregarDados = async (idParaDetalhar?: string | null) => {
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

      // Validar e sincronizar se usuário em sessão ainda existe e se seus dados foram alterados
      if (usuario?.profissionalId) {
        const profCorrespondente = profs.find((p) => p.id === usuario.profissionalId);
        if (!profCorrespondente) {
          localStorage.removeItem('cegonha_usuario');
          setUsuario(null);
        } else if (
          profCorrespondente.nome !== usuario.nomeCompleto ||
          profCorrespondente.cpf !== usuario.nomeUsuario
        ) {
          const usuarioAtualizado: UsuarioAutenticado = {
            ...usuario,
            nomeCompleto: profCorrespondente.nome,
            nomeUsuario: profCorrespondente.cpf,
            cargo: `ACS (${profCorrespondente.funcao})`,
          };
          localStorage.setItem('cegonha_usuario', JSON.stringify(usuarioAtualizado));
          setUsuario(usuarioAtualizado);
        }
      }

      const targetId = idParaDetalhar ?? pacienteSelecionadaId ?? pacs[0]?.id ?? null;
      if (targetId && pacs.some((p) => p.id === targetId)) {
        setPacienteSelecionadaId(targetId);
        const detalhada = await api.getPacienteById(targetId);
        setPacienteDetalhada(detalhada);
      } else {
        setPacienteDetalhada(null);
      }
    } catch (err: any) {
      console.error(err);
      setFeedback({
        tipo: 'erro',
        mensagem: 'Erro de conexão com o servidor do Sistema Cegonha.',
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
    setMenuAberto(false);
  };

  const navegarPara = (tela: TelaAtiva) => {
    setTelaAtiva(tela);
    setMenuAberto(false);
  };

  const handleAbrirFicha = async (
    pacienteId: string,
    tipo?: 'GESTANTE' | 'PUERPERA' | 'BEBE'
  ) => {
    setPacienteSelecionadaId(pacienteId);
    setMenuAberto(false);
    try {
      const completa = await api.getPacienteById(pacienteId);
      setPacienteDetalhada(completa);

      if (tipo === 'BEBE' || (!tipo && completa.bebes && completa.bebes.length > 0 && completa.status === 'PUERPERA')) {
        if (tipo === 'BEBE') setTelaAtiva('ficha_bebe');
        else setTelaAtiva('ficha_puerpera');
      } else if (completa.status === 'PUERPERA') {
        setTelaAtiva('ficha_puerpera');
      } else {
        setTelaAtiva('ficha_gestante');
      }
    } catch {
      showNotification('erro', 'Não foi possível carregar os detalhes completos da paciente.');
    }
  };

  const handleAbrirNovaPaciente = () => {
    setPacienteParaEditar(null);
    setIsWizardPacienteAberto(true);
    setMenuAberto(false);
  };

  const handleEditarPaciente = (paciente: Paciente) => {
    setPacienteParaEditar(paciente);
    setIsWizardPacienteAberto(true);
  };

  const handleExcluirPaciente = async (id: string) => {
    if (!window.confirm('Deseja realmente excluir o cadastro desta paciente?')) return;
    try {
      await api.deletePaciente(id);
      showNotification('sucesso', 'Paciente excluída com sucesso.');
      const restantes = pacientes.filter((p) => p.id !== id);
      const proximoId = restantes[0]?.id || null;
      setPacienteSelecionadaId(proximoId);
      if (
        telaAtiva === 'ficha_gestante' ||
        telaAtiva === 'ficha_puerpera' ||
        telaAtiva === 'ficha_bebe'
      ) {
        setTelaAtiva('pesquisa');
      }
      await carregarDados(proximoId);
    } catch (err: any) {
      showNotification('erro', err.message || 'Não foi possível excluir a paciente.');
    }
  };

  const handleAbrirNovoProfissional = (somenteAcs = false) => {
    setProfissionalParaEditar(null);
    setForcarFuncaoAcs(somenteAcs);
    setIsWizardProfissionalAberto(true);
    setMenuAberto(false);
  };

  const handleEditarProfissional = (prof: Profissional) => {
    setProfissionalParaEditar(prof);
    setForcarFuncaoAcs(false);
    setIsWizardProfissionalAberto(true);
  };

  const handleExcluirProfissional = async (id: string) => {
    if (!window.confirm('Deseja realmente excluir este profissional?')) return;
    try {
      await api.deleteProfissional(id);
      showNotification('sucesso', 'Profissional excluído com sucesso.');
      await carregarDados();
    } catch (err: any) {
      showNotification('erro', err.message || 'Não foi possível excluir o profissional.');
    }
  };

  const handleAbrirNovoRegistro = (
    pacienteId?: string,
    tipo: 'visita' | 'consulta' | 'vacina' | 'odonto' | 'parto' = 'visita',
    travar?: boolean
  ) => {
    const idAlvo = pacienteId || pacienteSelecionadaId || undefined;
    setNovoRegistroPacienteId(idAlvo);
    setTravarPacienteModal(Boolean(travar || (pacienteId && (telaAtiva === 'ficha_gestante' || telaAtiva === 'ficha_puerpera' || telaAtiva === 'ficha_bebe'))));
    setNovoRegistroTab(tipo);
    setIsNovoRegistroAberto(true);
    setMenuAberto(false);
  };

  // Tela de Login logo na abertura quando não há usuário logado
  if (!usuario) {
    return (
      <>
        <LoginScreen
          profissionais={profissionais}
          temaEscuro={temaEscuro}
          onAlternarTema={() => setTemaEscuro((v) => !v)}
          onLogin={(user) => {
            setUsuario(user);
            setTelaAtiva('dashboard');
            showNotification('sucesso', `Bem-vinda(o), ${user.nomeCompleto}!`);
          }}
          onCadastrarPrimeiroAcs={() => handleAbrirNovoProfissional(true)}
        />

        <WizardNovoProfissional
          isOpen={isWizardProfissionalAberto}
          onClose={() => setIsWizardProfissionalAberto(false)}
          profissionalParaEditar={profissionalParaEditar}
          forcarFuncaoAcs={forcarFuncaoAcs}
          onSuccess={async (profSalvo) => {
            await carregarDados();
            if (profSalvo && profSalvo.funcao === 'ACS') {
              const novoUsuario: UsuarioAutenticado = {
                id: profSalvo.id,
                nomeUsuario: profSalvo.cpf,
                nomeCompleto: profSalvo.nome,
                cargo: `ACS (${profSalvo.funcao})`,
                email: '',
                profissionalId: profSalvo.id,
              };
              localStorage.setItem('cegonha_usuario', JSON.stringify(novoUsuario));
              setUsuario(novoUsuario);
              setTelaAtiva('dashboard');
            }
          }}
        />
      </>
    );
  }

  const pacienteAtiva = pacienteDetalhada || pacientes.find((p) => p.id === pacienteSelecionadaId) || pacientes[0];
  const scoreC3Ativo = pacienteAtiva
    ? resumoC3.pacientesScores.find((s) => s.pacienteId === pacienteAtiva.id)
    : null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {/* HEADER INSTITUCIONAL PADRÃO GOV.BR */}
      <header className="bg-[#071d41] dark:bg-slate-950 text-white sticky top-0 z-40 shadow-sm border-b border-blue-900/40 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 gap-2">
            {/* Botão Hambúrguer + Identidade */}
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setMenuAberto((v) => !v)}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                aria-label="Abrir menu de navegação"
                title="Menu de Módulos"
              >
                {menuAberto ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              <button
                type="button"
                onClick={() => navegarPara('dashboard')}
                className="flex items-center gap-2 text-left min-w-0"
              >
                <HeartPulse className="w-6 h-6 text-teal-400 shrink-0" />
                <div className="truncate">
                  <h1 className="text-sm sm:text-base font-bold text-white leading-tight truncate">
                    {telaAtiva === 'dashboard' && 'Sistema Cegonha — Início'}
                    {telaAtiva === 'pesquisa' && 'Pacientes e Acompanhamento'}
                    {telaAtiva === 'ficha_gestante' && 'Ficha da Gestante'}
                    {telaAtiva === 'ficha_puerpera' && 'Ficha da Puérpera'}
                    {telaAtiva === 'ficha_bebe' && 'Ficha do Bebê'}
                    {telaAtiva === 'c3' && 'Indicadores Nota C3'}
                    {telaAtiva === 'profissionais' && 'Equipe e Profissionais'}
                  </h1>
                  <p className="text-[11px] text-blue-200 hidden sm:block">
                    Atenção Primária à Saúde • ESF / SUS
                  </p>
                </div>
              </button>
            </div>

            {/* Navegação rápida Desktop */}
            <nav className="hidden lg:flex items-center space-x-1">
              <button
                onClick={() => navegarPara('dashboard')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                  telaAtiva === 'dashboard'
                    ? 'bg-[#1351b4] text-white'
                    : 'text-blue-100 hover:bg-white/10'
                }`}
              >
                Início
              </button>
              <button
                onClick={() => navegarPara('pesquisa')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                  telaAtiva === 'pesquisa' ||
                  telaAtiva === 'ficha_gestante' ||
                  telaAtiva === 'ficha_puerpera' ||
                  telaAtiva === 'ficha_bebe'
                    ? 'bg-[#1351b4] text-white'
                    : 'text-blue-100 hover:bg-white/10'
                }`}
              >
                Pacientes
              </button>
              <button
                onClick={() => navegarPara('c3')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                  telaAtiva === 'c3' ? 'bg-[#1351b4] text-white' : 'text-blue-100 hover:bg-white/10'
                }`}
              >
                Nota C3
              </button>
              <button
                onClick={() => navegarPara('profissionais')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                  telaAtiva === 'profissionais'
                    ? 'bg-[#1351b4] text-white'
                    : 'text-blue-100 hover:bg-white/10'
                }`}
              >
                Profissionais
              </button>
            </nav>

            {/* Controles Direitos: Tema + Nova Paciente + Usuário */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setTemaEscuro((v) => !v)}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                title={temaEscuro ? 'Mudar para Tema Claro' : 'Mudar para Tema Escuro'}
                aria-label="Alternar tema"
              >
                {temaEscuro ? (
                  <Sun className="w-4 h-4 text-amber-300" />
                ) : (
                  <Moon className="w-4 h-4 text-blue-100" />
                )}
              </button>

              <button
                type="button"
                onClick={handleAbrirNovaPaciente}
                className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 bg-[#168821] hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nova Paciente</span>
              </button>

              <div className="flex items-center gap-2 pl-2 border-l border-white/20">
                <div className="text-right hidden md:block">
                  <p className="text-xs font-bold text-white leading-tight">
                    {usuario.nomeCompleto.split(' ')[0]}
                  </p>
                  <p className="text-[10px] text-blue-200">{usuario.cargo}</p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sair / Trocar ACS"
                  className="p-2 rounded-lg bg-white/10 hover:bg-red-600 text-white transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* MENU HAMBÚRGUER EXPANDIDO (Acesso fácil a todos os módulos) */}
        {menuAberto && (
          <div className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border-b border-slate-200 dark:border-slate-700 shadow-xl">
            <div className="max-w-7xl mx-auto px-4 py-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-xs">
              <button
                onClick={() => navegarPara('dashboard')}
                className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-blue-50 dark:hover:bg-slate-700 flex items-center gap-3 text-left font-bold"
              >
                <Home className="w-5 h-5 text-[#1351b4] dark:text-indigo-400" />
                <div>
                  <p>Início / Agenda do Dia</p>
                  <p className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                    Visitas programadas e alertas
                  </p>
                </div>
              </button>

              <button
                onClick={() => navegarPara('pesquisa')}
                className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-blue-50 dark:hover:bg-slate-700 flex items-center gap-3 text-left font-bold"
              >
                <Users className="w-5 h-5 text-[#1351b4] dark:text-indigo-400" />
                <div>
                  <p>Pacientes (Gestantes / Puérperas)</p>
                  <p className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                    Pesquisar, cadastrar, alterar ou excluir
                  </p>
                </div>
              </button>

              <button
                onClick={() => navegarPara('c3')}
                className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-blue-50 dark:hover:bg-slate-700 flex items-center gap-3 text-left font-bold"
              >
                <BarChart3 className="w-5 h-5 text-[#168821] dark:text-teal-400" />
                <div>
                  <p>Indicadores Nota C3</p>
                  <p className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                    Pontuação e pesquisa por paciente
                  </p>
                </div>
              </button>

              <button
                onClick={() => navegarPara('profissionais')}
                className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-blue-50 dark:hover:bg-slate-700 flex items-center gap-3 text-left font-bold"
              >
                <UserCheck className="w-5 h-5 text-[#1351b4] dark:text-indigo-400" />
                <div>
                  <p>Profissionais da Equipe (ACS / ESF)</p>
                  <p className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                    Cadastrar, alterar e listar equipe
                  </p>
                </div>
              </button>

              <button
                onClick={() => handleAbrirNovaPaciente()}
                className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-emerald-50 dark:hover:bg-slate-700 flex items-center gap-3 text-left font-bold"
              >
                <Plus className="w-5 h-5 text-[#168821] dark:text-teal-400" />
                <div>
                  <p>Cadastrar Nova Paciente</p>
                  <p className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                    Cadastro guiado passo a passo
                  </p>
                </div>
              </button>

              <button
                onClick={() => handleAbrirNovoRegistro(undefined, 'visita')}
                className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-emerald-50 dark:hover:bg-slate-700 flex items-center gap-3 text-left font-bold"
              >
                <Stethoscope className="w-5 h-5 text-[#168821] dark:text-teal-400" />
                <div>
                  <p>Registrar Visita / Consulta / Vacina</p>
                  <p className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                    Lançar atendimento clínico
                  </p>
                </div>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* NOTIFICAÇÃO TOAST */}
      {feedback && (
        <div className="max-w-3xl mx-auto w-full px-4 mt-3 z-50">
          <div
            className={`p-3.5 rounded-xl border flex items-center justify-between text-xs font-semibold shadow-md ${
              feedback.tipo === 'sucesso'
                ? 'bg-emerald-50 text-emerald-900 border-emerald-300 dark:bg-teal-950/90 dark:text-teal-200 dark:border-teal-700'
                : 'bg-red-50 text-red-900 border-red-300 dark:bg-red-950/90 dark:text-red-200 dark:border-red-700'
            }`}
          >
            <div className="flex items-center gap-2">
              {feedback.tipo === 'sucesso' ? (
                <CheckCircle className="w-4 h-4 text-[#168821] dark:text-teal-400 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
              )}
              <span>{feedback.mensagem}</span>
            </div>
            <button
              onClick={() => setFeedback(null)}
              className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white ml-3"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* CONTEÚDO PRINCIPAL */}
      <main className="max-w-7xl mx-auto w-full px-3 sm:px-6 lg:px-8 py-5 flex-1">
        {telaAtiva === 'dashboard' && (
          <DashboardScreen
            usuario={usuario}
            pacientes={pacientes}
            relatorioAlertas={relatorioAlertas}
            resumoC3={resumoC3}
            onNavegarParaBusca={(tipo) => {
              setFiltroTipoBusca(tipo || 'TODOS');
              navegarPara('pesquisa');
            }}
            onSelecionarPaciente={(id) => handleAbrirFicha(id)}
            onAbrirNovoAgendamento={(pacId, tipo) => handleAbrirNovoRegistro(pacId, tipo)}
            onAbrirNovaPaciente={handleAbrirNovaPaciente}
            onAbrirRelatorioC3={() => navegarPara('c3')}
          />
        )}

        {telaAtiva === 'c3' && (
          <DashboardC3Tab
            pacientesScores={resumoC3.pacientesScores}
            mediaPontuacao={resumoC3.mediaPontuacao}
            totalPacientes={resumoC3.totalPacientes}
            loading={loading}
            onSelectPaciente={(id) => handleAbrirFicha(id)}
            onVoltar={() => navegarPara('dashboard')}
          />
        )}

        {telaAtiva === 'profissionais' && (
          <ProfissionaisScreen
            profissionais={profissionais}
            onNovoProfissional={() => handleAbrirNovoProfissional(false)}
            onEditarProfissional={handleEditarProfissional}
            onExcluirProfissional={handleExcluirProfissional}
            onVoltar={() => navegarPara('dashboard')}
          />
        )}

        {(telaAtiva === 'pesquisa' ||
          telaAtiva === 'ficha_gestante' ||
          telaAtiva === 'ficha_puerpera' ||
          telaAtiva === 'ficha_bebe') && (
          <div className="lg:grid lg:grid-cols-12 lg:gap-6 items-start">
            <div
              className={`lg:col-span-5 ${
                telaAtiva === 'pesquisa' ? 'block' : 'hidden lg:block'
              }`}
            >
              <PesquisarPacienteScreen
                pacientes={pacientes}
                filtroInicial={filtroTipoBusca}
                onSelecionarPaciente={(id, tipo) => handleAbrirFicha(id, tipo)}
                onNovoCadastro={handleAbrirNovaPaciente}
                onEditarPaciente={handleEditarPaciente}
                onExcluirPaciente={handleExcluirPaciente}
              />
            </div>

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
                      onEditarPaciente={handleEditarPaciente}
                      onExcluirPaciente={handleExcluirPaciente}
                    />
                  ) : (
                    <FichaGestanteScreen
                      paciente={pacienteAtiva}
                      notaC3={scoreC3Ativo}
                      onVoltar={() => setTelaAtiva('pesquisa')}
                      onNovaMovimentacao={(tipo) => handleAbrirNovoRegistro(pacienteAtiva.id, tipo)}
                      onRegistrarParto={() => handleAbrirNovoRegistro(pacienteAtiva.id, 'parto')}
                      onEditarPaciente={handleEditarPaciente}
                      onExcluirPaciente={handleExcluirPaciente}
                    />
                  )}
                </>
              ) : (
                <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-12 text-center text-slate-500 dark:text-slate-400">
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Nenhuma paciente selecionada
                  </p>
                  <p className="text-xs mt-1">
                    Selecione uma paciente na lista ao lado para visualizar a ficha completa.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* RODAPÉ DESKTOP */}
      <footer className="bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 py-3 hidden md:block text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center">
          <span>Sistema Cegonha • Equipe Saúde da Família (ESF / SUS)</span>
          <span>Todos os direitos reservados ©</span>
        </div>
      </footer>

      {/* BARRA INFERIOR MOBILE (Acesso rápido ao alcance do polegar) */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-700 flex md:hidden items-center justify-around h-16 px-1">
        <button
          onClick={() => navegarPara('dashboard')}
          className={`flex flex-col items-center justify-center flex-1 py-1 ${
            telaAtiva === 'dashboard'
              ? 'text-[#1351b4] dark:text-indigo-400 font-bold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Home className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">Início</span>
        </button>

        <button
          onClick={() => navegarPara('pesquisa')}
          className={`flex flex-col items-center justify-center flex-1 py-1 ${
            telaAtiva === 'pesquisa' ||
            telaAtiva === 'ficha_gestante' ||
            telaAtiva === 'ficha_puerpera' ||
            telaAtiva === 'ficha_bebe'
              ? 'text-[#1351b4] dark:text-indigo-400 font-bold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Search className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">Pacientes</span>
        </button>

        <div className="relative flex-1 flex flex-col items-center justify-center">
          <button
            onClick={() => setMenuAcoesMobileAberto((v) => !v)}
            aria-label="Opções de Novo Cadastro ou Atendimento"
            className="flex flex-col items-center justify-center py-1 text-[#168821] dark:text-teal-400 group"
          >
            <div
              className={`w-11 h-11 rounded-full bg-[#168821] hover:bg-emerald-700 dark:bg-teal-600 dark:hover:bg-teal-500 text-white flex items-center justify-center shadow-lg -mt-5 mb-0.5 transition-transform ${
                menuAcoesMobileAberto ? 'rotate-45 bg-red-600 hover:bg-red-700 dark:bg-red-600' : ''
              }`}
            >
              <Plus className="w-6 h-6 transition-transform" />
            </div>
            <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300">
              + Novo
            </span>
          </button>

          {/* Menu Popup com opções de Nova Consulta / Visita / Paciente */}
          {menuAcoesMobileAberto && (
            <>
              <div
                className="fixed inset-0 bg-slate-950/40 z-40 backdrop-blur-xs"
                onClick={() => setMenuAcoesMobileAberto(false)}
              />
              <div className="absolute bottom-16 w-56 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl p-2 z-50 space-y-1 animate-in fade-in slide-in-from-bottom-2 duration-150">
                <p className="text-[10px] font-bold text-slate-400 uppercase px-3 py-1 tracking-wider">
                  O que deseja registrar?
                </p>

                <button
                  onClick={() => {
                    setMenuAcoesMobileAberto(false);
                    handleAbrirNovaPaciente();
                  }}
                  className="w-full px-3 py-2 text-left text-xs font-bold text-slate-800 dark:text-slate-100 hover:bg-emerald-50 dark:hover:bg-slate-700 rounded-xl flex items-center gap-2.5 transition-colors"
                >
                  <div className="w-7 h-7 rounded-lg bg-emerald-100 text-[#168821] dark:bg-emerald-950 dark:text-emerald-300 flex items-center justify-center shrink-0">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="leading-tight">Nova Paciente</p>
                    <p className="text-[10px] font-normal text-slate-500">Cadastro de gestante</p>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setMenuAcoesMobileAberto(false);
                    handleAbrirNovoRegistro(undefined, 'visita');
                  }}
                  className="w-full px-3 py-2 text-left text-xs font-bold text-slate-800 dark:text-slate-100 hover:bg-blue-50 dark:hover:bg-slate-700 rounded-xl flex items-center gap-2.5 transition-colors"
                >
                  <div className="w-7 h-7 rounded-lg bg-blue-100 text-[#1351b4] dark:bg-blue-950 dark:text-blue-300 flex items-center justify-center shrink-0">
                    <Home className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="leading-tight">Nova Visita ACS</p>
                    <p className="text-[10px] font-normal text-slate-500">Visita domiciliar</p>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setMenuAcoesMobileAberto(false);
                    handleAbrirNovoRegistro(undefined, 'consulta');
                  }}
                  className="w-full px-3 py-2 text-left text-xs font-bold text-slate-800 dark:text-slate-100 hover:bg-indigo-50 dark:hover:bg-slate-700 rounded-xl flex items-center gap-2.5 transition-colors"
                >
                  <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 flex items-center justify-center shrink-0">
                    <Stethoscope className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="leading-tight">Nova Consulta</p>
                    <p className="text-[10px] font-normal text-slate-500">Médica / Enfermagem</p>
                  </div>
                </button>
              </div>
            </>
          )}
        </div>

        <button
          onClick={() => navegarPara('c3')}
          className={`flex flex-col items-center justify-center flex-1 py-1 ${
            telaAtiva === 'c3'
              ? 'text-[#1351b4] dark:text-indigo-400 font-bold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <BarChart3 className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">Nota C3</span>
        </button>

        <button
          onClick={() => navegarPara('profissionais')}
          className={`flex flex-col items-center justify-center flex-1 py-1 ${
            telaAtiva === 'profissionais'
              ? 'text-[#1351b4] dark:text-indigo-400 font-bold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <UserCheck className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">Equipe</span>
        </button>
      </nav>

      {/* WIZARD NOVO / EDITAR PACIENTE */}
      <WizardNovoPaciente
        isOpen={isWizardPacienteAberto}
        onClose={() => {
          setIsWizardPacienteAberto(false);
          setPacienteParaEditar(null);
        }}
        pacienteParaEditar={pacienteParaEditar}
        onAbrirCadastroAcs={() => handleAbrirNovoProfissional(true)}
        onSuccess={async () => {
          showNotification(
            'sucesso',
            pacienteParaEditar
              ? 'Dados da paciente atualizados com sucesso!'
              : 'Paciente cadastrada com sucesso!'
          );
          await carregarDados();
        }}
        profissionais={profissionais}
      />

      {/* WIZARD NOVO / EDITAR PROFISSIONAL */}
      <WizardNovoProfissional
        isOpen={isWizardProfissionalAberto}
        onClose={() => {
          setIsWizardProfissionalAberto(false);
          setProfissionalParaEditar(null);
        }}
        profissionalParaEditar={profissionalParaEditar}
        forcarFuncaoAcs={forcarFuncaoAcs}
        onSuccess={async (profSalvo) => {
          showNotification(
            'sucesso',
            profissionalParaEditar
              ? 'Dados do profissional atualizados!'
              : 'Profissional cadastrado com sucesso!'
          );
          if (profSalvo && usuario && usuario.profissionalId === profSalvo.id) {
            const usuarioAtualizado: UsuarioAutenticado = {
              ...usuario,
              nomeCompleto: profSalvo.nome,
              nomeUsuario: profSalvo.cpf,
              cargo: `ACS (${profSalvo.funcao})`,
            };
            localStorage.setItem('cegonha_usuario', JSON.stringify(usuarioAtualizado));
            setUsuario(usuarioAtualizado);
          }
          await carregarDados();
        }}
      />

      {/* MODAL NOVO REGISTRO CLÍNICO */}
      <NovoRegistroModal
        isOpen={isNovoRegistroAberto}
        onClose={() => setIsNovoRegistroAberto(false)}
        onSuccess={async () => {
          showNotification('sucesso', 'Atendimento registrado com sucesso!');
          await carregarDados();
        }}
        pacientes={pacientes}
        profissionais={profissionais}
        initialPacienteId={novoRegistroPacienteId}
        initialTab={novoRegistroTab}
        travarPaciente={travarPacienteModal}
      />
    </div>
  );
};
