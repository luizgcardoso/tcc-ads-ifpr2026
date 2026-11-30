import React, { useState, useEffect } from 'react';
import { Profissional, Paciente } from '../types';
import { api } from '../services/api';
import { formatarCPF, obterHojeYYYYMMDD, validarCPF } from '../utils/formatters';
import { buscarEnderecoPorCep } from '../services/viacep';
import { ModalNovoResponsavel } from './ModalNovoResponsavel';
import { ArrowRight, Check, X, AlertCircle, Sparkles, UserPlus, Loader2, CheckCircle2 } from 'lucide-react';

interface WizardNovoPacienteProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  profissionais: Profissional[];
  pacienteParaEditar?: Paciente | null;
  onAbrirCadastroAcs: () => void;
}

export const WizardNovoPaciente: React.FC<WizardNovoPacienteProps> = ({
  isOpen,
  onClose,
  onSuccess,
  profissionais,
  pacienteParaEditar,
  onAbrirCadastroAcs,
}) => {
  const [pagina, setPagina] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(false);
  const [loadingCep, setLoadingCep] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const hoje = obterHojeYYYYMMDD();

  // Página 1: Dados Gerais
  const [nome, setNome] = useState('');
  const [cpf, setCpf] = useState('');
  const [dataNascimento, setDataNascimento] = useState('1998-05-15');
  const [sexo, setSexo] = useState('Feminino');
  const [estadoCivil, setEstadoCivil] = useState('Solteira(o)');
  const [nacionalidade, setNacionalidade] = useState('Brasileira');

  // Página 2: Endereço
  const [cep, setCep] = useState('');
  const [logradouro, setLogradouro] = useState('');
  const [numero, setNumero] = useState('');
  const [complemento, setComplemento] = useState('');
  const [uf, setUf] = useState('PR');
  const [cidade, setCidade] = useState('Umuarama');

  // Página 3: Especificidades & Clínico
  const [tipoSanguineo, setTipoSanguineo] = useState('O+');
  const [alergias, setAlergias] = useState('');
  const [dum, setDum] = useState('');
  const [dppCalculada, setDppCalculada] = useState('');
  const [profissionalId, setProfissionalId] = useState('');
  const [possuiResponsaveis, setPossuiResponsaveis] = useState(false);
  const [responsavelNome, setResponsavelNome] = useState('');
  const [responsavelTelefone, setResponsavelTelefone] = useState('');
  const [observacoesResponsaveis, setObservacoesResponsaveis] = useState('');
  const [modalResponsavelAberto, setModalResponsavelAberto] = useState(false);

  // Validação inline de CPF
  const cpfLimpo = cpf.replace(/\D/g, '');
  const cpfPreenchido = cpfLimpo.length === 11;
  const isCpfValido = cpfPreenchido ? validarCPF(cpf) : null;

  // Consulta automática ViaCEP ao preencher 8 dígitos
  const handleCepChange = async (valor: string) => {
    setCep(valor);
    const digitos = valor.replace(/\D/g, '');
    if (digitos.length === 8) {
      setLoadingCep(true);
      try {
        const dados = await buscarEnderecoPorCep(digitos);
        if (dados) {
          if (dados.logradouro) setLogradouro(dados.logradouro);
          if (dados.complemento && !complemento) setComplemento(dados.complemento);
          if (dados.localidade) setCidade(dados.localidade);
          if (dados.uf) setUf(dados.uf);
        }
      } finally {
        setLoadingCep(false);
      }
    }
  };

  const acsList = profissionais.filter((p) => p.funcao === 'ACS');

  useEffect(() => {
    if (isOpen) {
      setPagina(1);
      setErro(null);
      if (pacienteParaEditar) {
        setNome(pacienteParaEditar.nome);
        setCpf(formatarCPF(pacienteParaEditar.cpf));
        setDataNascimento(pacienteParaEditar.dataNascimento);
        setDum(pacienteParaEditar.dum);
        setProfissionalId(pacienteParaEditar.profissionalId);
      } else {
        setNome('');
        setCpf('');
        setDataNascimento('1998-05-15');
        setDum('');
        setProfissionalId(acsList[0]?.id || '');
      }
    }
  }, [isOpen, pacienteParaEditar]);

  useEffect(() => {
    if (acsList.length > 0 && !profissionalId) {
      setProfissionalId(acsList[0].id);
    }
  }, [acsList, profissionalId]);

  useEffect(() => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(dum)) {
      const [y, m, d] = dum.split('-').map(Number);
      const dDum = new Date(y, m - 1, d);
      if (!isNaN(dDum.getTime())) {
        dDum.setDate(dDum.getDate() + 280);
        const yP = dDum.getFullYear();
        const mP = String(dDum.getMonth() + 1).padStart(2, '0');
        const dP = String(dDum.getDate()).padStart(2, '0');
        setDppCalculada(`${yP}-${mP}-${dP}`);
      }
    } else {
      setDppCalculada('');
    }
  }, [dum]);

  if (!isOpen) return null;

  const proximaPagina = () => {
    setErro(null);
    if (pagina === 1) {
      if (!nome.trim() || nome.trim().length < 3) {
        setErro('Informe o nome completo da paciente (mínimo 3 caracteres).');
        return;
      }
      if (cpfLimpo.length !== 11) {
        setErro('Informe os 11 dígitos do CPF da paciente.');
        return;
      }
      if (!validarCPF(cpf)) {
        setErro('O CPF informado para a paciente é inválido de acordo com o dígito verificador.');
        return;
      }
      if (!dataNascimento) {
        setErro('Informe a data de nascimento da paciente.');
        return;
      }
      if (dataNascimento > hoje) {
        setErro('A data de nascimento não pode ser maior que a data atual.');
        return;
      }
    }
    setPagina((prev) => Math.min(3, prev + 1) as any);
  };

  const paginaAnterior = () => {
    setErro(null);
    setPagina((prev) => Math.max(1, prev - 1) as any);
  };

  const handleSalvar = async () => {
    setErro(null);
    if (!dum) {
      setErro('Informe a DUM (Data da Última Menstruação) para o cálculo obstétrico.');
      return;
    }
    if (dum > hoje) {
      setErro('A DUM não pode ser maior que a data atual.');
      return;
    }
    if (dum < dataNascimento) {
      setErro('A DUM não pode ser anterior à data de nascimento da paciente.');
      return;
    }
    if (!profissionalId) {
      setErro('Selecione a Agente Comunitária de Saúde (ACS) responsável.');
      return;
    }

    setLoading(true);
    try {
      if (pacienteParaEditar) {
        await api.updatePaciente(pacienteParaEditar.id, {
          nome,
          cpf,
          dataNascimento,
          dum,
          profissionalId,
        });
      } else {
        await api.createPaciente({
          nome,
          cpf,
          dataNascimento,
          dum,
          profissionalId,
        });
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setErro(err.message || 'Erro ao salvar paciente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between bg-slate-50 dark:bg-slate-900/60">
            <div>
              <span className="text-[10px] font-bold text-[#1351b4] dark:text-indigo-400 uppercase tracking-wider">
                {pagina === 1 ? 'dados gerais' : pagina === 2 ? 'endereço' : 'especificidades'}
              </span>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {pacienteParaEditar ? 'Alterar Paciente' : 'Novo Paciente'}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Bloqueio caso não haja nenhum ACS cadastrado */}
          {acsList.length === 0 ? (
            <div className="p-6 space-y-4">
              <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 rounded-xl space-y-2">
                <p className="text-sm font-bold text-amber-900 dark:text-amber-200 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>Cadastro de ACS obrigatório antes da paciente</span>
                </p>
                <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                  Toda gestante ou puérpera precisa estar vinculada a um Agente Comunitário de
                  Saúde (ACS). Cadastre primeiro um profissional ACS para liberar o cadastro de
                  pacientes.
                </p>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 rounded-lg"
                >
                  Fechar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onAbrirCadastroAcs();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#1351b4] hover:bg-[#0c326f] rounded-lg"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Cadastrar ACS Agora</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="px-5 py-2.5 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700/80 flex items-center justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-400 font-medium">
                  Etapa do Cadastro
                </span>
                <span className="text-[#1351b4] dark:text-indigo-400 font-bold">
                  Página {pagina} / 3
                </span>
              </div>

              <div className="p-5 sm:p-6 space-y-4 text-xs">
                {erro && (
                  <div className="p-3 bg-red-50 dark:bg-red-950/90 border border-red-300 dark:border-red-700 text-red-800 dark:text-red-200 rounded-xl flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400" />
                    <span>{erro}</span>
                  </div>
                )}

                {pagina === 1 && (
                  <div className="space-y-3.5">
                    <div>
                      <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                        Nome Completo *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Nome completo da gestante ou puérpera"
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
                        <p className="text-[11px] text-emerald-600 font-medium mt-1">
                          CPF válido.
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                          Nascimento *
                        </label>
                        <input
                          type="date"
                          max={hoje}
                          required
                          value={dataNascimento}
                          onChange={(e) => setDataNascimento(e.target.value)}
                          className="w-full px-3 py-2.5"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                          Sexo
                        </label>
                        <select
                          value={sexo}
                          onChange={(e) => setSexo(e.target.value)}
                          className="w-full px-3 py-2.5"
                        >
                          <option value="Feminino">Feminino</option>
                          <option value="Masculino">Masculino</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                          Estado Civil
                        </label>
                        <select
                          value={estadoCivil}
                          onChange={(e) => setEstadoCivil(e.target.value)}
                          className="w-full px-3 py-2.5"
                        >
                          <option value="Solteira(o)">Solteira(o)</option>
                          <option value="Casada(o)">Casada(o)</option>
                          <option value="União Estável">União Estável</option>
                          <option value="Divorciada(o)">Divorciada(o)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                          Nacionalidade
                        </label>
                        <input
                          type="text"
                          value={nacionalidade}
                          onChange={(e) => setNacionalidade(e.target.value)}
                          className="w-full px-3 py-2.5"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {pagina === 2 && (
                  <div className="space-y-3.5">
                    <div className="grid grid-cols-3 gap-3">
                      <div className="col-span-1">
                        <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                          CEP (ViaCEP)
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            placeholder="87500-000"
                            value={cep}
                            onChange={(e) => handleCepChange(e.target.value)}
                            className="w-full px-3 py-2.5"
                          />
                          {loadingCep && (
                            <Loader2 className="w-4 h-4 text-[#1351b4] animate-spin absolute right-2.5 top-3" />
                          )}
                        </div>
                        <span className="text-[10px] text-slate-500">Auto-busca ao digitar</span>
                      </div>

                      <div className="col-span-2">
                        <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                          Logradouro
                        </label>
                        <input
                          type="text"
                          placeholder="Rua / Avenida / Travessa..."
                          value={logradouro}
                          onChange={(e) => setLogradouro(e.target.value)}
                          className="w-full px-3 py-2.5"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                          Número
                        </label>
                        <input
                          type="text"
                          placeholder="Número da residência"
                          value={numero}
                          onChange={(e) => setNumero(e.target.value)}
                          className="w-full px-3 py-2.5"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                          Complemento
                        </label>
                        <input
                          type="text"
                          placeholder="Apto, Casa 2..."
                          value={complemento}
                          onChange={(e) => setComplemento(e.target.value)}
                          className="w-full px-3 py-2.5"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div className="col-span-1">
                        <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                          UF
                        </label>
                        <select
                          value={uf}
                          onChange={(e) => setUf(e.target.value)}
                          className="w-full px-3 py-2.5"
                        >
                          <option value="PR">PR</option>
                          <option value="SP">SP</option>
                          <option value="SC">SC</option>
                          <option value="RS">RS</option>
                        </select>
                      </div>

                      <div className="col-span-2">
                        <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                          Cidade
                        </label>
                        <input
                          type="text"
                          value={cidade}
                          onChange={(e) => setCidade(e.target.value)}
                          className="w-full px-3 py-2.5"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {pagina === 3 && (
                  <div className="space-y-3.5">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                          Tipo Sanguíneo
                        </label>
                        <select
                          value={tipoSanguineo}
                          onChange={(e) => setTipoSanguineo(e.target.value)}
                          className="w-full px-3 py-2.5"
                        >
                          <option value="A+">A+</option>
                          <option value="A-">A-</option>
                          <option value="B+">B+</option>
                          <option value="B-">B-</option>
                          <option value="AB+">AB+</option>
                          <option value="AB-">AB-</option>
                          <option value="O+">O+</option>
                          <option value="O-">O-</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                          Alergias
                        </label>
                        <input
                          type="text"
                          placeholder="Ex: Penicilina, látex..."
                          value={alergias}
                          onChange={(e) => setAlergias(e.target.value)}
                          className="w-full px-3 py-2.5"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                      <div>
                        <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                          DUM (Última Menstruação) *
                        </label>
                        <input
                          type="date"
                          max={hoje}
                          required
                          value={dum}
                          onChange={(e) => setDum(e.target.value)}
                          className="w-full px-3 py-2"
                        />
                      </div>

                      <div>
                        <label className="block text-[#168821] dark:text-teal-400 font-bold uppercase mb-1 flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5" />
                          DPP Prevista
                        </label>
                        <input
                          type="text"
                          readOnly
                          value={dppCalculada || 'Calculada pela DUM'}
                          className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-950 font-bold text-[#168821] dark:text-teal-300 cursor-not-allowed"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                        Agente Comunitária de Saúde (ACS) *
                      </label>
                      <select
                        value={profissionalId}
                        onChange={(e) => setProfissionalId(e.target.value)}
                        required
                        className="w-full px-3 py-2.5"
                      >
                        {acsList.map((acs) => (
                          <option key={acs.id} value={acs.id}>
                            {acs.nome} (CPF: {formatarCPF(acs.cpf)})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="pt-2 border-t border-slate-200 dark:border-slate-700/80 space-y-3">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={possuiResponsaveis}
                          onChange={(e) => setPossuiResponsaveis(e.target.checked)}
                          className="w-4 h-4 rounded-sm"
                        />
                        <span className="text-slate-700 dark:text-slate-300 font-bold">
                          Possui Responsável Familiar / Cuidador
                        </span>
                      </label>

                      {possuiResponsaveis && (
                        <div className="bg-slate-50 dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div>
                              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                                Nome do Responsável
                              </label>
                              <input
                                type="text"
                                placeholder="Nome completo"
                                value={responsavelNome}
                                onChange={(e) => setResponsavelNome(e.target.value)}
                                className="w-full px-2.5 py-1.5"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                                Telefone de Contato
                              </label>
                              <input
                                type="tel"
                                placeholder="(00) 00000-0000"
                                value={responsavelTelefone}
                                onChange={(e) => setResponsavelTelefone(e.target.value)}
                                className="w-full px-2.5 py-1.5"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                              Observações / Vínculo Familiar
                            </label>
                            <textarea
                              rows={2}
                              placeholder="Ex: Mãe / Parceiro reside junto, contato para emergência..."
                              value={observacoesResponsaveis}
                              onChange={(e) => setObservacoesResponsaveis(e.target.value)}
                              className="w-full px-2.5 py-1.5"
                            />
                          </div>

                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() => setModalResponsavelAberto(true)}
                              className="text-[11px] text-[#1351b4] dark:text-indigo-400 font-semibold hover:underline"
                            >
                              + Preencher detalhes de endereço do responsável
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="p-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 flex items-center justify-between">
                <button
                  type="button"
                  onClick={pagina === 1 ? onClose : paginaAnterior}
                  className="px-4 py-2 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs rounded-xl border border-slate-300 dark:border-slate-700 transition-colors"
                >
                  {pagina === 1 ? 'Cancelar' : 'Anterior'}
                </button>

                {pagina < 3 ? (
                  <button
                    type="button"
                    onClick={proximaPagina}
                    className="px-4 py-2 bg-[#1351b4] hover:bg-[#0c326f] text-white font-semibold text-xs rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
                  >
                    <span>Próximo</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleSalvar}
                    className="px-5 py-2 bg-[#168821] hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{loading ? 'Salvando...' : 'Salvar'}</span>
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <ModalNovoResponsavel
        isOpen={modalResponsavelAberto}
        onClose={() => setModalResponsavelAberto(false)}
        onSalvar={(resp) => {
          setResponsavelNome(`${resp.nome} (${resp.parentesco})`);
          setPossuiResponsaveis(true);
        }}
      />
    </>
  );
};
