import React, { useState, useEffect } from 'react';
import { FuncaoProfissional, Profissional } from '../types';
import { api } from '../services/api';
import { buscarEnderecoPorCep } from '../services/viacep';
import {
  formatarCPF,
  obterHojeYYYYMMDD,
  obterDataMaximaIdade,
  validarCPF,
} from '../utils/formatters';
import { ArrowRight, Check, X, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';

interface WizardNovoProfissionalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (profissionalSalvo?: Profissional) => void;
  profissionalParaEditar?: Profissional | null;
  forcarFuncaoAcs?: boolean;
}

export const WizardNovoProfissional: React.FC<WizardNovoProfissionalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  profissionalParaEditar,
  forcarFuncaoAcs = false,
}) => {
  const [pagina, setPagina] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(false);
  const [loadingCep, setLoadingCep] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const hoje = obterHojeYYYYMMDD();
  const maxDataNascimento18 = obterDataMaximaIdade(18);

  // Página 1: Dados Gerais
  const [nome, setNome] = useState('');
  const [cpf, setCpf] = useState('');
  const [nascimento, setNascimento] = useState('');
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

  // Página 3: Especificidades
  const [matricula, setMatricula] = useState('');
  const [funcao, setFuncao] = useState<FuncaoProfissional>('ACS');
  const [equipe, setEquipe] = useState('ESF Microárea 01');

  // Validação inline de CPF
  const cpfLimpo = cpf.replace(/\D/g, '');
  const cpfPreenchido = cpfLimpo.length === 11;
  const isCpfValido = cpfPreenchido ? validarCPF(cpf) : null;

  useEffect(() => {
    if (isOpen) {
      setPagina(1);
      setErro(null);
      if (profissionalParaEditar) {
        setNome(profissionalParaEditar.nome);
        setCpf(formatarCPF(profissionalParaEditar.cpf));
        setFuncao(profissionalParaEditar.funcao);
      } else {
        setNome('');
        setCpf('');
        setNascimento('');
        setFuncao(forcarFuncaoAcs ? 'ACS' : 'ACS');
      }
    }
  }, [isOpen, profissionalParaEditar, forcarFuncaoAcs]);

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

  if (!isOpen) return null;

  const proximaPagina = () => {
    setErro(null);
    if (pagina === 1) {
      if (!nome.trim() || nome.trim().length < 3) {
        setErro('Informe o nome completo (mínimo 3 caracteres).');
        return;
      }
      if (cpfLimpo.length !== 11) {
        setErro('Informe os 11 dígitos do CPF.');
        return;
      }
      if (!validarCPF(cpf)) {
        setErro('O CPF informado é inválido de acordo com o dígito verificador.');
        return;
      }
      if (nascimento) {
        if (nascimento > hoje) {
          setErro('A data de nascimento não pode ser maior que a data atual.');
          return;
        }
        if (nascimento > maxDataNascimento18) {
          setErro('O profissional de saúde (ACS) deve ter no mínimo 18 anos de idade.');
          return;
        }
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
    if (nascimento) {
      if (nascimento > hoje) {
        setErro('A data de nascimento não pode ser maior que a data atual.');
        return;
      }
      if (nascimento > maxDataNascimento18) {
        setErro('O profissional de saúde (ACS) deve ter no mínimo 18 anos de idade.');
        return;
      }
    }
    if (!validarCPF(cpf)) {
      setErro('O CPF informado é inválido.');
      return;
    }

    setLoading(true);
    try {
      let resultado: Profissional;
      if (profissionalParaEditar) {
        resultado = await api.updateProfissional(profissionalParaEditar.id, {
          nome,
          cpf,
          funcao,
        });
      } else {
        resultado = await api.createProfissional({
          nome,
          cpf,
          funcao,
          ...(nascimento ? { dataNascimento: nascimento } : {}),
        });
      }

      onSuccess(resultado);
      onClose();
    } catch (err: any) {
      setErro(err.message || 'Erro ao salvar profissional.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between bg-slate-50 dark:bg-slate-900/60">
          <div>
            <span className="text-[10px] font-bold text-[#1351b4] dark:text-indigo-400 uppercase tracking-wider">
              {pagina === 1 ? 'dados gerais' : pagina === 2 ? 'endereço' : 'especificidades'}
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {profissionalParaEditar ? 'Alterar Profissional' : 'Novo Profissional'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-2.5 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700/80 flex items-center justify-between text-xs">
          <span className="text-slate-600 dark:text-slate-400 font-medium">Etapa do Cadastro</span>
          <span className="text-[#1351b4] dark:text-indigo-400 font-bold">Página {pagina} / 3</span>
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
                  placeholder="Nome do profissional de saúde"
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
                    Nascimento (mínimo 18 anos)
                  </label>
                  <input
                    type="date"
                    max={maxDataNascimento18}
                    value={nascimento}
                    onChange={(e) => setNascimento(e.target.value)}
                    className="w-full px-3 py-2.5"
                  />
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">
                    Não pode ser menor de 18 anos
                  </span>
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
                    <option value="Outro">Outro</option>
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
                    placeholder="Rua / Avenida..."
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
                    placeholder="123"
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
                    placeholder="Apto, Casa..."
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
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                  Matrícula
                </label>
                <input
                  type="text"
                  placeholder="Ex: 84920"
                  value={matricula}
                  onChange={(e) => setMatricula(e.target.value)}
                  className="w-full px-3 py-2.5"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                  Função na Equipe *
                </label>
                <select
                  value={funcao}
                  disabled={forcarFuncaoAcs}
                  onChange={(e) => setFuncao(e.target.value as any)}
                  className="w-full px-3 py-2.5"
                >
                  <option value="ACS">ACS - Agente Comunitária de Saúde</option>
                  <option value="MEDICO">Médico(a) de Família</option>
                  <option value="ENFERMEIRO">Enfermeiro(a) de Família</option>
                  <option value="DENTISTA">Cirurgião(ã)-Dentista</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-bold uppercase mb-1">
                  Equipe ESF
                </label>
                <input
                  type="text"
                  placeholder="Ex: Microárea 01 - UBS Central"
                  value={equipe}
                  onChange={(e) => setEquipe(e.target.value)}
                  className="w-full px-3 py-2.5"
                />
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
      </div>
    </div>
  );
};
