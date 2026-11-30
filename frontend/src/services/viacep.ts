export interface EnderecoViaCep {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  ibge?: string;
  erro?: boolean;
}

/**
 * Consulta CEP na API oficial ViaCEP (https://viacep.com.br/)
 */
export async function buscarEnderecoPorCep(cep: string): Promise<EnderecoViaCep | null> {
  const limpo = cep.replace(/\D/g, '');
  if (limpo.length !== 8) return null;

  try {
    const res = await fetch(`https://viacep.com.br/ws/${limpo}/json/`);
    if (!res.ok) return null;
    const data: EnderecoViaCep = await res.json();
    if (data.erro) return null;
    return data;
  } catch (err) {
    console.error('Falha ao consultar ViaCEP:', err);
    return null;
  }
}
