# Documento de Especificação de Requisitos e Regras de Negócio — Sistema Cegonha

> **Projeto:** Sistema Cegonha — Sistema de Apoio para o Atendimento às Gestantes e Puérperas na Atenção Primária à Saúde (APS / ESF / SUS)  
> **Instituição:** Instituto Federal do Paraná (IFPR) — Campus Umuarama  
> **Curso:** Tecnologia em Análise e Desenvolvimento de Sistemas (ADS)  
> **Escopo:** Produto Mínimo Viável (MVP) desenvolvido sob a metodologia **AI-DLC** (*AI-Driven Software Development Life Cycle* — AWS Labs)

---

## 1. Visão Geral e Propósito do Sistema

O **Sistema Cegonha** é uma aplicação web responsiva (com suporte a **PWA instalável**) criada para substituir registros manuais em cadernos físicos, fichas impressas e planilhas utilizadas por Agentes Comunitários de Saúde (ACS) e equipes da Estratégia Saúde da Família (ESF).

O sistema atua de forma complementar aos registros oficiais do SUS (como o e-SUS APS), resolvendo três gargalos operacionais do trabalho territorial:
1. **Automação de Cálculos Obstétricos:** eliminação do cálculo manual de Data Provável do Parto (DPP) e Idade Gestacional (IG).
2. **Busca Ativa Proativa (Alertas e Agenda Semanal):** detecção automática de gestantes com visitas atrasadas (> 30 dias), sem primeira visita, com vacina dTpa pendente (>= 20ª semana) e puérperas na primeira semana pós-parto (até 7 dias).
3. **Monitoramento da Nota Metodológica C3 (Portaria GM/MS nº 3.493/2024):** cálculo em tempo real das 11 boas práticas que compõem o indicador de cofinanciamento federal da Atenção Primária à Saúde.

---

## 2. Arquitetura e Modelo de Dados Consolidado

O sistema segue uma **arquitetura em três camadas** em **TypeScript**:
- **Apresentação (Frontend):** React 18 + Vite + TailwindCSS + Lucide Icons + PWA (`manifest.json` e `sw.js`).
- **Aplicação (Backend API REST):** Node.js + Express + Zod (validação de contratos na borda) + 3 serviços de inteligência desacoplados (`CalculosObstetricos`, `CalculadoraC3Service`, `AlertasPendenciasService`).
- **Persistência (ORM):** TypeORM (padrão *Data Mapper*) operando por padrão com **SQLite embedded** (`sistema_cegonha.sqlite`) e configurável para **PostgreSQL** (`DB_TYPE=postgres`).

### 2.1 Entidades Persistidas (7 Tabelas Relacionais)

```
Profissional (1) ────▶ (N) Paciente (1) ────▶ (N) Bebe
                              │
                              ├────▶ (N) Visita
                              ├────▶ (N) Consulta
                              ├────▶ (N) Vacinacao
                              └────▶ (N) AvaliacaoOdontologica
```

1. **`profissionais` (`Profissional`):** `id` (UUID), `nome` (varchar 150), `cpf` (varchar 14 único), `funcao` (`ACS` | `MEDICO` | `ENFERMEIRO` | `DENTISTA`), `createdAt`, `updatedAt`.
2. **`pacientes` (`Paciente`):** `id` (UUID), `nome`, `cpf` (único), `dataNascimento`, `dum`, `dpp` (calculada automaticamente), `dataParto` (nullable), `status` (`GESTANTE` | `PUERPERA` | `FINALIZADA`), `profissionalId` (FK com `onDelete: RESTRICT`), `createdAt`, `updatedAt`.
3. **`bebes` (`Bebe`):** `id` (UUID), `pacienteId` (FK), `nome`, `dataNascimento`, `sexo` (`M` | `F`), `pesoNascimentoGramas` (int).
4. **`visitas` (`Visita`):** `id` (UUID), `pacienteId`, `profissionalId`, `dataVisita`, `fase` (`GESTANTE` | `PUERPERA`), `observacoes`.
5. **`consultas` (`Consulta`):** `id` (UUID), `pacienteId`, `profissionalId`, `dataConsulta`, `pressaoArterial`, `pesoKg` (decimal), `alturaCm` (int), `idadeGestacionalSemanas` (int, calculada), `fase` (`GESTANTE` | `PUERPERA`), `observacoes`.
6. **`vacinacoes` (`Vacinacao`):** `id` (UUID), `pacienteId`, `vacinaNomeTipo` (ex.: `dTpa`, `VSR`, `Hepatite B`, `Influenza`), `dataAplicacao`, `dose` (int), `idadeGestacionalSemanas` (int, calculada).
7. **`avaliacoes_odontologicas` (`AvaliacaoOdontologica`):** `id` (UUID), `pacienteId`, `profissionalId`, `dataAvaliacao`, `observacoes`.

---

## 3. Requisitos Funcionais (RF)

| Código | Requisito Funcional | Descrição |
| :--- | :--- | :--- |
| **RF01** | **Autenticação Simplificada por CPF de ACS** | Permitir entrada no sistema informando o CPF de um profissional com função `ACS` previamente cadastrado, com persistência da sessão local e atalho de acesso rápido. |
| **RF02** | **Gestão de Profissionais da Equipe ESF** | Cadastrar, listar (com filtro por função), editar e excluir condicionalmente profissionais (`ACS`, `MEDICO`, `ENFERMEIRO`, `DENTISTA`). |
| **RF03** | **Gestão de Pacientes (Gestantes e Puérperas)** | Cadastrar, buscar por nome/CPF, filtrar por tipo (`GESTANTE`, `PUERPERA`, `BEBE`), visualizar prontuário detalhado, editar (com recálculo de DPP) e excluir condicionalmente pacientes vinculadas a um ACS. |
| **RF04** | **Registro de Parto e Transição de Fase** | Registrar a data do parto, alterar automaticamente o status da paciente de `GESTANTE` para `PUERPERA` e permitir o cadastro simultâneo (opcional) dos dados do recém-nascido. |
| **RF05** | **Registro de Visitas Domiciliares** | Registrar visitas realizadas pelo ACS com data, fase (`GESTANTE` ou `PUERPERA`) e observações de campo. |
| **RF06** | **Registro de Consultas Clínicas** | Registrar consultas médicas ou de enfermagem com aferição simultânea de pressão arterial, peso (kg) e altura (cm), calculando automaticamente a idade gestacional na data do atendimento. |
| **RF07** | **Registro de Imunizações** | Registrar doses de vacinas aplicadas (`dTpa`, `VSR`, `Hepatite B`, `Influenza`, etc.) calculando a idade gestacional exata no momento da aplicação. |
| **RF08** | **Registro de Avaliação Odontológica** | Registrar atendimentos de saúde bucal vinculados a cirurgião-dentista e à paciente. |
| **RF09** | **Painel de Indicadores da Nota Metodológica C3** | Calcular e exibir a pontuação individual (0 a 100 pontos) e a média consolidada da equipe para as 11 boas práticas da Portaria GM/MS nº 3.493/2024, com pesquisa por nome ou CPF. |
| **RF10** | **Alertas de Busca Ativa e Agenda Dinâmica do ACS** | Gerar alertas priorizados por gravidade e montar a agenda semanal (`Hoje / Atrasadas` e `Toda Semana`) filtrável entre `Minhas Visitas` e `Toda Equipe`. |
| **RF11** | **Histórico Clínico Completo (Realizados vs Pendentes)** | Exibir em um único painel cronológico todos os atendimentos realizados e os critérios ainda pendentes da paciente, com atalho direto para registro. |

---

## 4. Requisitos Não Funcionais (RNF)

| Código | Categoria | Especificação |
| :--- | :--- | :--- |
| **RNF01** | **Arquitetura & Tipagem** | Código 100% em TypeScript no backend e frontend, com validação de contratos REST na borda via **Zod**. |
| **RNF02** | **Persistência Portável** | Mapeamento objeto-relacional via **TypeORM**, operando localmente com SQLite embedded sem configuração prévia e compatível com PostgreSQL via variáveis de ambiente (`DB_TYPE=postgres`). |
| **RNF03** | **Responsividade Mobile-First & PWA** | Interface adaptável para smartphones (em campo) e desktops (*Master-Detail / Split-View* na UBS), instalável como PWA com cache de *App Shell* (`sw.js`). |
| **RNF04** | **Usabilidade e Acessibilidade (Padrão GOV.BR)** | Layout institucional limpo com alternância entre **Tema Claro** (padrão para leitura sob luz solar) e **Tema Escuro**, aplicando psicologia das cores (vermelho = crítico, âmbar = atenção, azul = ação principal, verde = conformidade). |
| **RNF05** | **Qualidade e Verificabilidade** | Cobertura por suíte automatizada de **19 testes** em 4 módulos (10 unitários de regras clínicas/obstétricas + 9 testes de integração HTTP E2E). |
| **RNF06** | **Idioma** | Interface e mensagens de erro/validação inteiramente em Português do Brasil (`pt-BR`). |

---

## 5. Regras de Negócio e Cálculos Detalhados

### 5.1 Motor de Cálculos Obstétricos (`CalculosObstetricos`)
Todas as datas (`YYYY-MM-DD`) são convertidas localmente (`new Date(ano, mes - 1, dia)`) para evitar deslocamentos de fuso horário UTC.

1. **Cálculo da Data Provável do Parto (DPP):**
   - Regra obstétrica padrão de **280 dias (40 semanas)** a partir da Data da Última Menstruação (DUM):
     `DPP = DUM + 280 dias`
   - Executado automaticamente na criação da paciente e recalculado caso a `DUM` seja alterada via edição.

2. **Cálculo da Idade Gestacional (IG):**
   - Para qualquer `dataReferencia` (data atual, data da consulta ou data da aplicação da vacina):
     - `totalDias = max(0, floor((dataReferencia - DUM) / 1 dia))`
     - `semanas = floor(totalDias / 7)`
     - `dias = totalDias % 7`
   - Resultado formatado: `"X semanas e Y dias"`.
   - Nas movimentações de **Consulta** e **Vacinação**, `semanas` é persistida na coluna `idadeGestacionalSemanas` como fotografia exata daquele atendimento.

---

### 5.2 Motor de Pontuação da Nota Metodológica C3 (`CalculadoraC3Service`)

Implementa as **11 Boas Práticas** da Nota Metodológica C3 (Portaria GM/MS nº 3.493/2024), totalizando **100 pontos** possíveis (**10 pontos** para o item `A` e **9 pontos** para cada item de `B` a `K`).

| Item | Boa Prática | Regra Exata Avaliada pelo Sistema | Pontos | Status no MVP |
| :---: | :--- | :--- | :---: | :--- |
| **A** | 1ª consulta até a 12ª semana | Ordena consultas da fase `GESTANTE` por data crescente, calcula a IG na 1ª consulta e aprova se `IG <= 12` semanas. | **10** | Ativo |
| **B** | Mínimo de 7 consultas | Quantidade de consultas com `fase === 'GESTANTE'` deve ser `>= 7`. | **9** | Ativo |
| **C** | 7 aferições de Pressão Arterial | Quantidade de consultas `GESTANTE` com `pressaoArterial` preenchida e não vazia deve ser `>= 7`. | **9** | Ativo |
| **D** | 7 registros simultâneos de peso e altura | Quantidade de consultas `GESTANTE` com `pesoKg > 0` **e** `alturaCm > 0` simultaneamente deve ser `>= 7`. | **9** | Ativo |
| **E** | 3 visitas domiciliares do ACS após 1ª consulta | Quantidade de visitas `GESTANTE` com `dataVisita >= dataPrimeiraConsulta` deve ser `>= 3` (exige 1ª consulta registrada). | **9** | Ativo |
| **F** | Vacina dTpa a partir da 20ª semana | Existe ao menos 1 vacinação cujo nome contenha `dtpa` (case-insensitive) aplicada com `IG >= 20` semanas. | **9** | Ativo |
| **G** | Testes rápidos/exames no 1º trimestre (Sífilis, HIV, Hepatites B/C) | Não há persistência laboratorial no escopo MVP; retorna `0` pontos com mensagem explicativa transparente. | **9** | *Mapeado (Pós-MVP)* |
| **H** | Testes rápidos/exames no 3º trimestre (Sífilis e HIV) | Não há persistência laboratorial no escopo MVP; retorna `0` pontos com mensagem explicativa transparente. | **9** | *Mapeado (Pós-MVP)* |
| **I** | 1 consulta no puerpério (até 42 dias) | Aplicável quando `status` é `PUERPERA` ou `FINALIZADA`: requer consultas com `fase === 'PUERPERA'` `>= 1`. | **9** | Ativo |
| **J** | 1 visita domiciliar do ACS no puerpério | Aplicável quando `status` é `PUERPERA` ou `FINALIZADA`: requer visitas com `fase === 'PUERPERA'` `>= 1`. | **9** | Ativo |
| **K** | 1 atividade em saúde bucal na gestação | Quantidade de registros em `avaliacoesOdonto` deve ser `>= 1`. | **9** | Ativo |

* **Pontuação Máxima Ativa no MVP:** **82 de 100 pontos** (`9` práticas operacionais; `18` pontos correspondem aos módulos laboratoriais futuros `G` e `H`).
* **Cálculo Consolidado da Equipe:** `mediaPontuacao = round(soma(pontuacaoTotal) / totalPacientes)`.

---

### 5.3 Motor de Alertas de Busca Ativa (`AlertasPendenciasService`)
Pacientes com `status === 'FINALIZADA'` são desconsideradas dos alertas ativos.

1. **Gestante sem nenhuma visita (`VISITA_GESTAO_ATRASADA`):**
   - Condição: `0` visitas registradas com `fase === 'GESTANTE'`.
   - Gravidade: **`CRITICA`**.
2. **Gestante com visita atrasada (`VISITA_GESTAO_ATRASADA`):**
   - Condição: diferença entre a última visita `GESTANTE` e a data de referência > `30` dias.
   - Gravidade: **`ALTA`** (`31` a `45` dias) ou **`CRITICA`** (`> 45` dias).
3. **Vacina dTpa Pendente (`VACINA_DTPA_PENDENTE`):**
   - Condição: gestante com `IG >= 20` semanas sem nenhum registro contendo `dTpa`.
   - Gravidade: **`ALTA`** (`20` a `27` semanas) ou **`CRITICA`** (`>= 28` semanas).
4. **Visita Puerperal Prioritária (`VISITA_PUERPERAL_PENDENTE`):**
   - Condição: `status === 'PUERPERA'`, `dataParto` informada, `diasPosParto <= 42` e `0` visitas com `fase === 'PUERPERA'`.
   - Gravidade: **`ALTA`** (até `7` dias pós-parto — janela prioritária da 1ª semana) ou **`CRITICA`** (`> 7` dias pós-parto — atrasada).

---

### 5.4 Agenda Dinâmica Semanal do ACS (Frontend)
Calcula automaticamente as visitas previstas para **hoje**, **atrasadas** e **próximos 6 dias**:
- **Puérpera sem visita puerperal:** data-alvo = `dataParto + 7 dias`. Classificada como `ATRASADA` (< hoje), `HOJE` (= hoje) ou `SEMANA` (próximos dias).
- **Gestante sem visita prévia:** classificada imediatamente para hoje como `ATRASADA` (*1ª visita domiciliar pendente*).
- **Gestante com visita prévia:** data-alvo = `ultimaVisita + 30 dias`. Exibida na agenda se `dataAlvo <= hoje + 6 dias`, ordenada sempre por prioridade: `ATRASADA` → `HOJE` → `SEMANA`.

---

## 6. Regras de Validação, Segurança e Integridade de Dados

### 6.1 Validações de Entrada (Zod no Backend + Espelho no Frontend)

| Campo / Domínio | Regra Aplicada |
| :--- | :--- |
| **CPF** | Limpeza de pontuação, exatamente 11 dígitos, rejeição de dígitos todos iguais (`11111111111`, etc.) e verificação matemática dos **2 dígitos verificadores (Módulo 11)**. Validado também *inline* em tempo real no frontend. |
| **Datas (Geral)** | Formato `YYYY-MM-DD`, verificação de calendário real (`isDataValidaReal`), **bloqueio de datas futuras** (`<= hoje`) e limite mínimo `>= 1900-01-01`. Aplicado a nascimento, DUM, parto, visita, consulta, vacina e avaliação odontológica. |
| **Idade Mínima do Profissional** | Profissionais (`ACS`, Médico, Enfermeiro, Dentista), quando informam data de nascimento no cadastro, devem ter **no mínimo 18 anos completos** (`dataNascimento <= hoje - 18 anos`). *(Nota: validado na entrada para garantia de maioridade sem armazenamento persistido na tabela `profissionais`.)* |
| **Nomes e Doses** | Nome de paciente/profissional >= `3` caracteres; nome do bebê >= `2` caracteres; nome da vacina >= `2` caracteres; dose inteira de `1` a `10` (padrão `1`). |
| **Pressão Arterial (Consulta)** | Formato `^\d{2,3}/\d{2,3}$`, pressão sistólica entre `50` e `260` mmHg, diastólica entre `30` e `160` mmHg e **sistólica obrigatoriamente maior que diastólica**. |
| **Peso e Altura (Consulta)** | Peso materno entre `25` e `300` kg; altura materna inteira entre `100` e `230` cm. |
| **Peso do Bebê (Parto)** | Inteiro entre `300` e `7000` gramas. |

### 6.2 Validações Cronológicas, Unicidade e Controle de Fluxo

1. **Unicidade de CPF:** Cadastro ou edição com CPF já pertencente a outro registro retorna **HTTP `409 Conflict`**.
2. **Coerência Cronológica Clínica:**
   - `dum >= dataNascimento` (cadastro e edição de paciente);
   - `dataParto >= dum`;
   - `dataVisita >= dataNascimento`;
   - `dataConsulta >= dum`, `dataAplicacao >= dum` e `dataAvaliacao >= dum`.
3. **Pré-requisito de ACS para Cadastro de Paciente:**
   - O backend exige `profissionalId` válido existente; o frontend bloqueia a criação de pacientes se não houver ao menos um `ACS` cadastrado.
4. **Login Exclusivo para ACS (`POST /api/profissionais/login`):**
   - CPF não encontrado retorna **HTTP `401 Unauthorized`**;
   - CPF pertencente a outra função (`MEDICO`, `ENFERMEIRO`, `DENTISTA`) retorna **HTTP `403 Forbidden`**.
5. **Exclusão Condicional (`409 Conflict`):**
   - **Paciente:** bloqueada se possuir qualquer vínculo em `visitas`, `consultas`, `vacinacoes`, `avaliacoesOdonto` ou `bebes`.
   - **Profissional:** bloqueada se possuir qualquer vínculo em `pacientes`, `visitas`, `consultas` ou `avaliacoesOdonto`.
6. **Travas Operacionais na Interface (`NovoRegistroModal`):**
   - **Trava Mútua Gestante × Puérpera:** enquanto a paciente for `GESTANTE`, registros na fase `PUERPERA` ficam bloqueados; após registrar o parto (`PUT /api/pacientes/:id/parto`), a paciente muda para `PUERPERA` e a interface bloqueia registros na fase `GESTANTE` e a aba `Parto`.
   - **Trava de Paciente no Detalhamento:** ao abrir um lançamento a partir da ficha de uma paciente, o seletor fica fixado nela para evitar erros operacionais.
   - **Busca Dinâmica por Texto/CPF:** quando aberto de forma avulsa, o seletor de paciente filtra em tempo real por nome ou dígitos do CPF.

---

## 7. Contrato Completo da API REST (19 Endpoints)

| Módulo | Método | Rota | Função |
| :--- | :--- | :--- | :--- |
| **Saúde** | `GET` | `/api/health` | Verifica disponibilidade da API, metodologia e versão. |
| **Profissionais** | `POST` | `/api/profissionais/login` | Autentica ACS por CPF (`401` inexistente / `403` não-ACS). |
| **Profissionais** | `GET` | `/api/profissionais` | Lista profissionais ordenados por nome (filtro opcional `?funcao=`). |
| **Profissionais** | `POST` | `/api/profissionais` | Cadastra profissional validando CPF, unicidade e idade >= 18 anos. |
| **Profissionais** | `PUT` | `/api/profissionais/:id` | Atualiza dados do profissional com checagem de duplicidade de CPF. |
| **Profissionais** | `DELETE` | `/api/profissionais/:id` | Exclui profissional apenas se não houver vínculos (`409` caso contrário). |
| **Pacientes** | `GET` | `/api/pacientes` | Lista pacientes com IG calculada e filtros (`?busca=`, `?status=`, `?profissionalId=`). |
| **Pacientes** | `GET` | `/api/pacientes/:id` | Retorna prontuário completo (bebês, visitas, consultas, vacinas, odonto, ACS e IG). |
| **Pacientes** | `POST` | `/api/pacientes` | Cadastra gestante validando CPF, datas, vínculo ACS e calculando DPP. |
| **Pacientes** | `PUT` | `/api/pacientes/:id` | Atualiza paciente e recalcula DPP automaticamente se a DUM for alterada. |
| **Pacientes** | `PUT` | `/api/pacientes/:id/parto` | Registra parto (`dataParto >= dum`), transiciona para `PUERPERA` e cria bebê opcional. |
| **Pacientes** | `DELETE` | `/api/pacientes/:id` | Exclui paciente condicionalmente (bloqueado com `409` se houver histórico). |
| **Movimentações** | `POST` | `/api/movimentacoes/visitas` | Registra visita domiciliar do ACS (`GESTANTE` ou `PUERPERA`). |
| **Movimentações** | `POST` | `/api/movimentacoes/consultas` | Registra consulta com PA, peso e altura, calculando IG da consulta. |
| **Movimentações** | `POST` | `/api/movimentacoes/vacinacoes` | Registra dose vacinal, calculando IG na data de aplicação. |
| **Movimentações** | `POST` | `/api/movimentacoes/odonto` | Registra atendimento odontológico da gestante. |
| **Inteligência** | `GET` | `/api/inteligencia/indicadores` | Retorna total de pacientes, média da equipe e scores individuais da Nota C3. |
| **Inteligência** | `GET` | `/api/inteligencia/indicadores/:pacienteId` | Calcula detalhadamente as 11 boas práticas (`A`–`K`) da Nota C3 de uma paciente. |
| **Inteligência** | `GET` | `/api/inteligencia/alertas` | Gera relatório e contagem de gravidade dos alertas ativos de busca ativa. |

---

## 8. Cobertura de Testes Automatizados (19 Testes em 4 Suítes)

Executados via `npm test` em `backend/` utilizando o runner nativo do Node.js (`node:test` + `tsx`):
1. **`calculosObstetricos.test.ts` (4 testes):** DPP (+280 dias), IG exata em semanas/dias, dias residuais e diferença entre datas.
2. **`calculadoraC3.test.ts` (3 testes):** Captação precoce (item A), vacina dTpa >= 20ª semana (item F) e saúde bucal (item K).
3. **`alertasPendencias.test.ts` (3 testes):** Visita gestacional atrasada > 30d, visita puerperal na 1ª semana e dTpa pendente a partir da 20ª semana.
4. **`apiRoutes.test.ts` (9 testes E2E HTTP):** Healthcheck, listagem de profissionais, listagem enriquecida de pacientes, alertas, indicadores C3, bloqueio de exclusão condicional (`409`), login ACS por CPF (`200`/`401`/`403`), rejeição de datas futuras em pacientes e rejeição de data futura / menor de 18 anos em profissionais.
