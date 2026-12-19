<div align="center">

# 💰 Mabi Finanças

**Controle financeiro simples para a oficina e para pequenos negócios.**

Cadastre receitas e despesas, acompanhe os vencimentos no calendário, gere o DRE do período e exporte tudo em PDF, sem depender de planilha. Funciona no computador, no tablet e no celular.

🌐 **Produção:** [mabi.silvadiesel.com](https://mabi.silvadiesel.com/)

<img src="docs/capa.webp" alt="Tela inicial do Mabi Finanças no computador e no celular" width="100%" />

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)
![Turso](https://img.shields.io/badge/Turso-libSQL-4FF8D2?logo=sqlite&logoColor=black)
![PWA](https://img.shields.io/badge/PWA-instalável-5A0FC8?logo=pwa&logoColor=white)

</div>

---

## ✨ O que o sistema faz

| | Funcionalidade | Detalhes |
|---|---|---|
| 🏠 | **Tela inicial** | Entradas, saídas e saldo do mês lado a lado, com a receber, a pagar, saldo previsto, comparação com o mês anterior, próximos vencimentos e os últimos 6 meses |
| 💵 | **Receitas** | Lista por dia com filtros por status, categoria e período, total recebido × a receber e "Recebi" para dar baixa na hora |
| 💸 | **Despesas** | O mesmo fluxo, com variação por categoria em relação ao período anterior e "Paguei" para dar baixa |
| ⚠️ | **Aviso de vencidas** | Quantas contas venceram, em quais meses e quanto somam, com um botão que filtra só elas |
| 💡 | **Dicas** | Categorias que ainda não foram lançadas no mês, a categoria que mais mudou, quanto das entradas já foi gasto (em Receitas, quanto já foi recebido) e o maior lançamento |
| 🧾 | **Parcelamento** | Um lançamento vira N parcelas mensais, com valor e vencimento calculados |
| 📅 | **Calendário** | Visões de mês, semana e lista, painel do dia selecionado, contas pagas apagadas no fim do dia, contas atrasadas e lançamento já com a data do dia |
| 📈 | **Relatórios / DRE** | DRE em cascata com grupos que abrem e fecham, % sobre a receita líquida, comparação com o período anterior, "de cada R$ 100 que entraram" e gráfico de evolução |
| 🎯 | **Indicadores** | Margem bruta, operacional e líquida calculadas no servidor |
| 📄 | **Exportar PDF** | Relatório do período gerado com `@react-pdf/renderer` |
| 🔎 | **Busca** | Busca em todos os lançamentos de qualquer tela (`Ctrl K`) |
| 🏷️ | **Categorias** | Cadastro por conta em Configurações; cada categoria de despesa escolhe em que parte do DRE entra |
| 🔐 | **Autenticação** | Login e cadastro com senha em scrypt + salt, sessão por aparelho guardada no banco (o "Sair" revoga na hora) e limite de tentativas no login |
| 📱 | **PWA + celular** | Instalável no celular; abaixo de 1024px a barra lateral vira uma ilha de navegação com o botão "+" de novo lançamento |

---

## 🧠 O coração do sistema: o DRE

O diferencial não é só somar entradas e saídas: é **colocar cada despesa na parte certa do demonstrativo**.

Em **Configurações**, cada categoria de despesa escolhe uma de quatro partes (`dre_grupo` na tabela `categorias`):

| Parte | Entra |
|---|---|
| `IMPOSTO_SOBRE_RECEITA` | antes da receita líquida |
| `CUSTO_PRODUTO_SERVICO` | antes do lucro bruto |
| `DESPESA_OPERACIONAL` | antes do resultado operacional |
| `DESPESA_FINANCEIRA` | antes do lucro |

Com isso o `calcularDre` (`src/lib/hooks/useCalcDre.ts`) monta a cascata, com uma linha por categoria:

```
🟢 Receita bruta
 ➖ Deduções (impostos sobre receita)
 ═ Receita líquida
 ➖ Custo dos produtos/serviços
 ═ Lucro bruto
 ➖ Despesas operacionais
 ═ Resultado operacional
 ➖ Despesas financeiras
 ═ 🏁 Lucro líquido
```

> 💡 Categoria de despesa sem parte definida entra em Despesas operacionais, e toda categoria de receita entra em Receita bruta. Dá para mudar a parte a qualquer momento em **Configurações**, e o relatório já recalcula.

---

## 🛠️ Stack

| Camada | Tecnologias |
|---|---|
| **Framework** | Next.js 16 (App Router, Route Handlers) |
| **Linguagem** | TypeScript 5 |
| **UI** | React 19 · Tailwind CSS 4 · Radix UI · shadcn/ui · lucide-react · vaul (folhas no celular) · cmdk (busca) |
| **Dados no cliente** | TanStack Query |
| **Banco** | Turso (libSQL/SQLite) via `@libsql/client` |
| **ORM** | Drizzle ORM + Drizzle Kit |
| **Validação** | Zod 4 (schemas em `src/lib/validator`) |
| **Datas** | Day.js (locale pt-BR) |
| **Gráficos** | Recharts |
| **Calendário** | react-day-picker |
| **PDF** | @react-pdf/renderer |
| **Feedback** | Sonner (toasts) |
| **Testes** | Vitest + Testing Library |

---

## 🚀 Rodando localmente

### 1️⃣ Pré-requisitos

- Node.js 20+ (ou [Bun](https://bun.sh))
- Uma database no [Turso](https://turso.tech) (o plano free já dá conta)

### 2️⃣ Instalar dependências

```bash
bun install      # ou: npm install
```

### 3️⃣ Configurar o `.env`

O `.env` local aponta sempre para a database de **desenvolvimento** (com `-dev` no nome), nunca para a de produção. As credenciais de produção ficam só na Vercel.

```env
TURSO_DATABASE_URL=libsql://sua-database-dev-sua-org.turso.io
TURSO_AUTH_TOKEN=seu_token_aqui
```

### 4️⃣ Criar as tabelas

```bash
bun db:push      # empurra o schema direto pro Turso (caminho rápido)
```

ou, se preferir versionar as migrations:

```bash
bun db:generate  # gera os SQLs em ./drizzle
bun db:migrate   # aplica no banco
```

Para popular o banco de dev com ~5 mil lançamentos fictícios (2 anos para trás e 6 meses para frente, com parcelas, vencidos, cancelados e um mês vazio):

```bash
bun db:seed      # apaga tudo e recria; só roda num arquivo local ou numa database listada em scripts/seed-dev.ts
```

Login: `dev@mabi.local` / `dev12345`. A conta `outra@mabi.local` tem um lançamento de cada tipo, para conferir que uma conta não vê os dados da outra.

### 5️⃣ Subir o servidor

```bash
bun dev
```

Acesse 👉 **http://localhost:3000** e entre com a conta de dev ou crie a sua na tela de login.

---

## 📜 Scripts disponíveis

| Comando | O que faz |
|---|---|
| `bun dev` | 🔥 Servidor de desenvolvimento |
| `bun run build` | 📦 Build de produção |
| `bun start` | ▶️ Roda o build de produção |
| `bun lint` | 🧹 ESLint |
| `bun check-types` | 🔍 Checagem de tipos (`tsc --noEmit`) |
| `bun run test` | 🧪 Testes com Vitest (`bun test` chama o runner do Bun, não o Vitest) |
| `bun db:push` | ⬆️ Sincroniza o schema com o banco (sem migration) |
| `bun db:generate` | 📝 Gera arquivos de migration a partir do schema |
| `bun db:migrate` | 🗄️ Aplica as migrations pendentes |
| `bun db:seed` | 🌱 Apaga e recria o banco de dev com dados fictícios |
| `bun db:studio` | 🔍 Abre o Drizzle Studio pra inspecionar os dados |
| `bun db:pull` | 📥 Faz introspect do banco e gera o schema |
| `bun db:check` | ✅ Valida consistência das migrations |
| `bun db:up` | 🔄 Atualiza os snapshots de migration para o formato atual do Drizzle Kit |

---

## 📁 Estrutura do projeto

Cada tela tem a `page.tsx`, que só renderiza, um hook ao lado com estado, busca de dados e regras (`useTelaInicial.ts`, `useCalendario.ts`…) e os componentes que só ela usa em `_components/`, com a versão do celular em `_components/celular/` na maioria das telas. Os testes ficam ao lado do arquivo testado.

```
src/
├── app/
│   ├── page.tsx              # 🏠 Tela inicial (+ useTelaInicial.ts)
│   ├── receita/              # 💵 Receitas
│   ├── despesa/              # 💸 Despesas
│   ├── calendario/           # 📅 Calendário
│   ├── relatorio/            # 📈 DRE, gráficos e PDF
│   ├── configuracao/         # ⚙️ Categorias, partes do DRE e troca de senha
│   ├── login/                # 🔐 Login e cadastro
│   └── api/                  # 🔌 Rotas (ver abaixo)
│
├── components/
│   ├── ui/                   # 🎨 Primitivos shadcn/Radix
│   ├── navegacao/            # 🧭 Barra lateral, ilha do celular e folha de novo lançamento
│   ├── lancamento/           # ➕ Modal de lançamento e lista compartilhada por Receitas e Despesas
│   ├── busca-global/         # 🔎 Busca com Ctrl K
│   └── ProtectedRoute.tsx    # 🛡️ Guarda de rota autenticada
│
├── db/
│   ├── connection.ts         # 🔌 Client libSQL + Drizzle
│   └── schema/               # 🗃️ usuario · sessao · tentativa_acesso · receita · despesa · categorias
│
└── lib/
    ├── hooks/                # 🪝 Hooks usados em mais de uma tela (useAuth, useBusca, useCategorias…) e o cálculo do DRE
    ├── utils/                # 🔧 Datas, períodos, dicas, avisos, resumos
    ├── validator/            # ✅ Schemas Zod das rotas
    ├── types/                # 🏷️ Tipos de DRE, lançamento, dicas
    ├── auth/                 # 🔐 Senha, sessão e limite de tentativas
    ├── api/                  # 🗄️ Consultas do servidor (lista, resumo, dicas, calendário)
    ├── config/               # ⚙️ Day.js e TanStack Query
    ├── adapters/             # 🔄 Formatação de dados pra UI
    └── https.ts              # 🌐 Helpers de resposta/parse das rotas
```

---

## 🔌 API: visão rápida

Fora as de `/api/auth`, todas as rotas exigem sessão e usam o usuário dela, nunca um id enviado pelo cliente.

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/api/auth/register` | Cria uma conta |
| `POST` | `/api/auth/login` | Entra e cria a sessão do aparelho |
| `GET` | `/api/auth/me` | Usuário da sessão atual |
| `POST` | `/api/auth/logout` | Revoga a sessão |
| `GET` | `/api/resumo` | Números da Tela inicial |
| `GET` `POST` | `/api/receitaApi` | Lista paginada com filtros / cria receita |
| `GET` `PATCH` `DELETE` | `/api/receitaApi/[id]` | Lê / atualiza / remove |
| `GET` | `/api/receitaApi/resumo` | Totais, contagens por status, comparação, totais por categoria e atrasadas do período |
| `GET` | `/api/receitaApi/dicas` | Dicas do mês |
| `GET` `POST` | `/api/despesaApi` | Mesmo contrato das receitas |
| `GET` `PATCH` `DELETE` | `/api/despesaApi/[id]` | Lê / atualiza / remove |
| `GET` | `/api/despesaApi/resumo` | Mesmo resumo, para as despesas |
| `GET` | `/api/despesaApi/dicas` | Dicas do mês |
| `GET` | `/api/calendario` | Contas do período do calendário |
| `GET` | `/api/calendario/atrasadas` | Contas vencidas e atrasadas |
| `GET` | `/api/busca` | Busca em todos os lançamentos |
| `GET` `POST` | `/api/categoriaApi` | Lista e cria categorias |
| `PATCH` `DELETE` | `/api/categoriaApi/[id]` | Edita (nome, parte do DRE, ativa) ou exclui |
| `PUT` | `/api/configuracaoApi` | Troca de senha |
| `GET` | `/api/relatorio` | DRE, indicadores e evolução dos últimos 6 meses |

---

## 🎯 Objetivo do projeto

Entregar um **painel limpo, rápido e que funciona em qualquer tela** para acompanhar o fluxo de caixa do negócio e responder as três perguntas que importam no dia a dia:

> 💚 Quanto entrou? &nbsp;·&nbsp; ❤️ Quanto saiu? &nbsp;·&nbsp; 🎯 Sobrou quanto no fim do período?

---

<div align="center">

Feito com ☕ e TypeScript.

</div>
