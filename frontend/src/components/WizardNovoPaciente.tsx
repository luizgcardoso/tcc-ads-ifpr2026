import React, { useState, useEffect } from 'react';
import { Profissional } from '../types';
import { api } from '../services/api';
import { ModalNovoResponsavel } from './ModalNovoResponsavel';
import { ArrowRight, Check, X, AlertCircle, Sparkles, UserPlus } from 'lucide-react';

interface WizardNovoPacienteProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  profissionais: Profissional[];
}

export const WizardNovoPaciente: React.FC<WizardNovoPacienteProps> = ({
  isOpen,
  onClose,
  onSuccess,
  profissionais,
}) => {
  const [pagina, setPagina] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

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
  const [modalResponsavelAberto, setModalResponsavelAberto] = useState(false);

  const acsList = profissionais.filter((p) => p.funcao === 'ACS');

  useEffect(() => {
    if (acsList.length > 0 && !profissionalId) {
      setProfissionalId(acsList[0].id);
    }
  }, [acsList, profissionalId]);

  // Cálculo reativo e dinâmico da DPP pela regra obstétrica de 280 dias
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

  const proximaPagina = () => {
    setErro(null);
    if (pagina === 1) {
      if (!nome.trim() || !cpf.trim()) {
        setErro('Preencha o nome completo e CPF da paciente.');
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
    if (!profissionalId) {
      setErro('Selecione a Agente Comunitária de Saúde (ACS) responsável.');
      return;
    }

    setLoading(true);

    try {
      await api.createPaciente({
        nome,
        cpf,
        dataNascimento,
        dum,
        profissionalId,
      });

      onSuccess();
      onClose();
    } catch (err: any) {
      setErro(err.message || 'Erro ao cadastrar paciente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="bg-slate-800 border border-slate-700 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          {/* Header do Wizard (Wireframe Whimsical) */}
          <div className="p-5 border-b border-slate-700 flex items-center justify-between bg-slate-900/60">
            <div>
              <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">
                {pagina === 1 ? 'dados gerais' : pagina === 2 ? 'endereço' : 'especificidades'}
              </span>
              <h2 className="text-lg font-bold text-white">Novo Paciente</h2>
            </div>
            <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Indicador de Página (Página X/3) */}
          <div className="px-5 py-2.5 bg-slate-900 border-b border-slate-700/80 flex items-center justify-between text-xs">
            <span className="text-slate-400 font-medium">Etapa do Cadastro</span>
            <span className="text-indigo-400 font-bold">Página {pagina} / 3</span>
          </div>

          {/* Conteúdo do Formulário */}
          <div className="p-6 space-y-4 text-xs">
            {erro && (
              <div className="p-3 bg-red-950/90 border border-red-700 text-red-200 rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                <span>{erro}</span>
              </div>
            )}

            {/* PÁGINA 1: Dados Gerais */}
            {pagina === 1 && (
              <div className="space-y-3.5 animate-in fade-in duration-150">
                <div>
                  <label className="block text-slate-300 font-semibold uppercase mb-1">Nome Completo *</label>
                  <input
                    type="text"
                    required
                    placeholder="Nome completo da gestante ou puérpera"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold uppercase mb-1">CPF (com validação) *</label>
                  <input
                    type="text"
                    required
                    placeholder="000.000.000-00"
                    value={cpf}
                    onChange={handleCpfChange}
                    className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold uppercase mb-1">Nascimento *</label>
                    <input
                      type="date"
                      required
                      value={dataNascimento}
                      onChange={(e) => setDataNascimento(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold uppercase mb-1">Sexo</label>
                    <select
                      value={sexo}
                      onChange={(e) => setSexo(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-indigo-500"
                    >
                      <option value="Feminino">Feminino</option>
                      <option value="Masculino">Masculino</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold uppercase mb-1">Estado Civil</label>
                    <select
                      value={estadoCivil}
                      onChange={(e) => setEstadoCivil(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-indigo-500"
                    >
                      <option value="Solteira(o)">Solteira(o)</option>
                      <option value="Casada(o)">Casada(o)</option>
                      <option value="União Estável">União Estável</option>
                      <option value="Divorciada(o)">Divorciada(o)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold uppercase mb-1">Nacionalidade</label>
                    <input
                      type="text"
                      value={nacionalidade}
                      onChange={(e) => setNacionalidade(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* PÁGINA 2: Endereço */}
            {pagina === 2 && (
              <div className="space-y-3.5 animate-in fade-in duration-150">
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-1">
                    <label className="block text-slate-300 font-semibold uppercase mb-1">CEP Endereço</label>
                    <input
                      type="text"
                      placeholder="87500-000"
                      value={cep}
                      onChange={(e) => setCep(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-indigo-500"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="block text-slate-300 font-semibold uppercase mb-1">Logradouro</label>
                    <input
                      type="text"
                      placeholder="Rua / Avenida / Travessa..."
                      value={logradouro}
                      onChange={(e) => setLogradouro(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold uppercase mb-1">Número Residencial</label>
                    <input
                      type="text"
                      placeholder="Número da residência"
                      value={numero}
                      onChange={(e) => setNumero(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold uppercase mb-1">Complemento</label>
                    <input
                      type="text"
                      placeholder="Apto, Casa 2, Ponto de ref..."
                      value={complemento}
                      onChange={(e) => setComplemento(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-1">
                    <label className="block text-slate-300 font-semibold uppercase mb-1">Selecione UF</label>
                    <select
                      value={uf}
                      onChange={(e) => setUf(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-indigo-500"
                    >
                      <option value="PR">PR</option>
                      <option value="SP">SP</option>
                      <option value="SC">SC</option>
                      <option value="RS">RS</option>
                    </select>
                  </div>

                  <div className="col-span-2">
                    <label className="block text-slate-300 font-semibold uppercase mb-1">Cidade</label>
                    <input
                      type="text"
                      value={cidade}
                      onChange={(e) => setCidade(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* PÁGINA 3: Especificidades & Clínico */}
            {pagina === 3 && (
              <div className="space-y-3.5 animate-in fade-in duration-150">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold uppercase mb-1">Selecione Tipo Sanguíneo</label>
                    <select
                      value={tipoSanguineo}
                      onChange={(e) => setTipoSanguineo(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-indigo-500"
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
                    <label className="block text-slate-300 font-semibold uppercase mb-1">Alergias</label>
                    <input
                      type="text"
                      placeholder="Ex: Penicilina, látex..."
                      value={alergias}
                      onChange={(e) => setAlergias(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* DUM e DPP Dinâmica */}
                <div className="grid grid-cols-2 gap-3 bg-slate-900 p-3 rounded-xl border border-slate-700">
                  <div>
                    <label className="block text-slate-300 font-semibold uppercase mb-1">
                      DUM (Última Menstruação) *
                    </label>
                    <input
                      type="date"
                      required
                      value={dum}
                      onChange={(e) => setDum(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-teal-400 font-semibold uppercase mb-1 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                      DPP Prevista
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={dppCalculada || 'Calculada pela DUM'}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-teal-300 font-bold cursor-not-allowed"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold uppercase mb-1">
                    Agente Comunitária de Saúde (ACS) *
                  </label>
                  <select
                    value={profissionalId}
                    onChange={(e) => setProfissionalId(e.target.value)}
                    required
                    className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-indigo-500"
                  >
                    {acsList.map((acs) => (
                      <option key={acs.id} value={acs.id}>
                        {acs.nome} (CPF: {acs.cpf})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Seção Responsável Familiar (Wireframe Whimsical) */}
                <div className="pt-2 border-t border-slate-700/80 space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={possuiResponsaveis}
                      onChange={(e) => setPossuiResponsaveis(e.target.checked)}
                      className="w-4 h-4 rounded-sm border-slate-600 bg-slate-900 text-indigo-600"
                    />
                    <span className="text-slate-300 font-medium">Possui Responsáveis</span>
                  </label>

                  {possuiResponsaveis && (
                    <div className="flex items-center justify-between bg-slate-900 p-2.5 rounded-xl border border-slate-700">
                      <span className="text-slate-400">
                        {responsavelNome ? `Responsável: ${responsavelNome}` : 'Nenhum responsável cadastrado'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setModalResponsavelAberto(true)}
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg text-[11px] transition-colors"
                      >
                        Cadastrar Responsável
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Rodapé com Navegação do Wizard (Cancelar / Próximo / Salvar) */}
          <div className="p-4 border-t border-slate-700 bg-slate-900/60 flex items-center justify-between">
            <button
              type="button"
              onClick={pagina === 1 ? onClose : paginaAnterior}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs rounded-xl border border-slate-700 transition-colors"
            >
              {pagina === 1 ? 'Cancelar' : 'Anterior'}
            </button>

            {pagina < 3 ? (
              <button
                type="button"
                onClick={proximaPagina}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow-md transition-colors flex items-center gap-1.5"
              >
                <span>Próximo</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                disabled={loading}
                onClick={handleSalvar}
                className="px-5 py-2 bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{loading ? 'Salvando...' : 'Salvar'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Modal de Novo Responsável */}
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
