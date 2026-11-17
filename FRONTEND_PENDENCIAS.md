# Frontend — Relatório de Pendências e Incongruências com a API
**Projeto:** Sistema Cegonha (Equipe Cegonha)  
**Referência:** Wireframe Whimsical (`cegonha@2x.png`) vs. Backend REST / PostgreSQL  
**Data:** 17 de Novembro de 2026  

---

## 1. Contexto e Diretriz
O esboço de wireframe (`cegonha@2x.png`) foi elaborado previamente à consolidação da API e do modelo de dados do MVP. Para manter a estabilidade do sistema sem alterar regras de negócio, tabelas ou rotas do backend existente, as discrepâncias identificadas entre os campos visuais do wireframe e os contratos reais da API foram mapeadas neste documento para orientar evoluções futuras.

---

## 2. Incongruências Mapeadas

### 2.1 Autenticação e Gestão de Usuários (Login e Registro)
* **No Wireframe:** Telas de *Login* e *Novo Usuário* com campos de nome de usuário, e-mail, senha e cargo.
* **Na API Atual:** Não existem tabelas de `usuarios` nem endpoints de login/autenticação JWT (`/api/auth/login`, `/api/auth/register`). A API possui apenas a entidade `Profissional` (ACS, Médico, Enfermeiro, Dentista) identificado por CPF.
* **Solução Adotada no Frontend:** Implementamos as telas de Login e Registro com persistência de sessão local (`localStorage`), permitindo à ACS se identificar e vincular suas ações ao profissional cadastrado. A autenticação com hash de senha e controle de sessão server-side deve ser implementada no backend em versões futuras.

### 2.2 Exames Laboratoriais e Ultrassom (Ficha da Gestante e Bebê)
* **No Wireframe:** Seção "Exames" contemplando Testes Rápidos (Sífilis, HIV, Hepatites) e Ultrassom Obstétrico.
* **Na API Atual:** O artigo científico e o modelo de dados do MVP consideraram a prática de exames laboratoriais (práticas G e H da Nota C3) fora do escopo inicial de persistência, não existindo tabela `exames` nem rota `POST /api/movimentacoes/exames`.
* **Solução Adotada no Frontend:** A seção de Exames foi mantida na interface com layout do wireframe e nota informativa indicando que a triagem laboratorial será integrada diretamente aos sistemas de laudo do SUS.

### 2.3 Campos Adicionais de Cadastro de Paciente e Profissional
* **No Wireframe (Wizard em 3 Páginas):**
  * *Profissional:* Campos de endereço (CEP, logradouro, número, UF, cidade) e matrícula funcional.
  * *Paciente:* Campos de endereço completo, estado civil, nacionalidade, tipo sanguíneo, alergias e vínculo de responsáveis familiares.
* **Na API Atual:**
  * `Profissional` persiste: `nome`, `cpf`, `funcao`.
  * `Paciente` persiste: `nome`, `cpf`, `dataNascimento`, `dum`, `dpp`, `status`, `profissionalId`.
* **Solução Adotada no Frontend:** O wizard em 3 páginas coleta todos os dados ergonômicos da interface do wireframe e envia para a API os campos persistíveis exigidos pelos schemas do Zod (`ProfissionalCreateSchema` e `PacienteCreateSchema`), garantindo conformidade sem quebrar o banco de dados.

### 2.4 Entidade Responsável Familiar
* **No Wireframe:** Modal/Etapa dedicada para cadastro de Responsável Familiar (Nome, Grau de Parentesco, Endereço).
* **Na API Atual:** Não há tabela nem relacionamento para `responsaveis`.
* **Solução Adotada no Frontend:** Modal construído conforme o wireframe, armazenando a relação no contexto da interface sem introduzir tabelas fantasmas no backend.

---

## 3. Recomendações para Próximas Sprints do Backend
1. Criar migração TypeORM para tabela `usuarios` com suporte a `bcrypt` e tokens JWT.
2. Adicionar entidade `Exame` com status e data de coleta para atender 100% dos 100 pontos da Nota Metodológica C3 (incluindo as práticas G e H).
3. Expandir a entidade `Paciente` para persistir dados de logradouro e contatos telefônicos para busca ativa em áreas rurais.
