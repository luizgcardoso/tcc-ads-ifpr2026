import React, { useState } from 'react';
import { FuncaoProfissional } from '../types';
import { api } from '../services/api';
import { ArrowLeft, ArrowRight, Check, X, AlertCircle, UserCheck } from 'lucide-react';

interface WizardNovoProfissionalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const WizardNovoProfissional: React.FC<WizardNovoProfissionalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [pagina, setPagina] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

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
        setErro('Preencha o nome completo e CPF do profissional.');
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
    setLoading(true);

    try {
      await api.createProfissional({
        nome,
        cpf,
        funcao,
      });

      onSuccess();
      onClose();
    } catch (err: any) {
      setErro(err.message || 'Erro ao cadastrar profissional.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header do Wizard (Wireframe Whimsical) */}
        <div className="p-5 border-b border-slate-700 flex items-center justify-between bg-slate-900/60">
          <div>
            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">
              {pagina === 1 ? 'dados gerais' : pagina === 2 ? 'endereço' : 'especificidades'}
            </span>
            <h2 className="text-lg font-bold text-white">Novo Profissional</h2>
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
                  placeholder="Nome do profissional de saúde"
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
                  <label className="block text-slate-300 font-semibold uppercase mb-1">Nascimento</label>
                  <input
                    type="date"
                    value={nascimento}
                    onChange={(e) => setNascimento(e.target.value)}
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
                    <option value="Outro">Outro</option>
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
                  <label className="block text-slate-300 font-semibold uppercase mb-1">CEP</label>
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
                    placeholder="Rua / Avenida..."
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
                    placeholder="123"
                    value={numero}
                    onChange={(e) => setNumero(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold uppercase mb-1">Complemento</label>
                  <input
                    type="text"
                    placeholder="Apto, Casa..."
                    value={complemento}
                    onChange={(e) => setComplemento(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-1">
                  <label className="block text-slate-300 font-semibold uppercase mb-1">UF</label>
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

          {/* PÁGINA 3: Especificidades */}
          {pagina === 3 && (
            <div className="space-y-3.5 animate-in fade-in duration-150">
              <div>
                <label className="block text-slate-300 font-semibold uppercase mb-1">Matrícula</label>
                <input
                  type="text"
                  placeholder="Ex: 84920"
                  value={matricula}
                  onChange={(e) => setMatricula(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold uppercase mb-1">Função na Equipe *</label>
                <select
                  value={funcao}
                  onChange={(e) => setFuncao(e.target.value as any)}
                  className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-indigo-500"
                >
                  <option value="ACS">ACS - Agente Comunitária de Saúde</option>
                  <option value="MEDICO">Médico(a) de Família</option>
                  <option value="ENFERMEIRO">Enfermeiro(a) de Família</option>
                  <option value="DENTISTA">Cirurgião(ã)-Dentista</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold uppercase mb-1">Equipe ESF</label>
                <input
                  type="text"
                  placeholder="Ex: Microárea 01 - UBS Central"
                  value={equipe}
                  onChange={(e) => setEquipe(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:border-indigo-500"
                />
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
  );
};
