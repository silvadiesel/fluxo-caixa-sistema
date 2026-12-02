@AGENTS.md

# Mabi Finanças (fluxo-caixa-sistema)

Fluxo de caixa de uma oficina diesel: receitas, despesas, calendário e relatório DRE. Next.js + Drizzle + Turso (libSQL), com `bun`. O Postgres (`docker-compose.yml`, `pg`, `DATABASE_URL`) é legado; o banco é o Turso.

## Branches: `main` é produção

Os clientes usam a `main` agora (a Vercel publica só ela). Cada tarefa, inclusive cada tela da refatoração, começa criando uma branch a partir da `develop` atualizada (`feat/…`, `fix/…`, `chore/…`) e volta para a `develop` por PR com `--base develop`. A `main` só recebe merge quando a Larissa pedir, ao fechar um lote.

## Banco: o local é sempre o de dev

- O `.env` aponta para a database `controle-fluxo-caixa-dev`. Produção é acessada só pela Vercel; as credenciais dela ficam guardadas em `.env.prod`, que nunca entra em comando (`db:push`, `db:migrate`, `db:seed`, script).
- `bun db:seed` apaga e recria o dev com ~5 mil lançamentos fictícios e só roda num arquivo local ou numa database de `DATABASES_DE_DEV` em `scripts/seed-dev.ts`. Login: `dev@mabi.local` / `dev12345`; a `outra@mabi.local` serve para conferir isolamento entre contas.
- Mudança de schema: `bun db:push` no dev, depois `bun db:seed`. Levar o schema a produção é um passo à parte, combinado com a Larissa antes do merge na `main`.
- `drizzle.config.ts` lê só o `.env` (via `dotenv`). O dialeto turso do drizzle-kit exige `TURSO_AUTH_TOKEN` até com URL `file:`.

## Dados

- `status` no banco é `pago | pendente | cancelado` para os dois tipos; na receita, `pago` aparece como "Recebido".
- Parcela é uma linha independente com a descrição `Descrição (n/N)`, sem coluna que ligue as parcelas.
- `data` é texto `YYYY-MM-DD`; `categoria` em receita/despesa guarda o nome, não o id.

## Refatoração de UI

Mockups (HTML) e especificação ficam em `refatoracao-ui/`: `README.md` descreve cada tela, `PENDENCIAS.md` lista as decisões em aberto. Cada tela aplicada segue o seu mockup; quando a tela toca um item de `PENDENCIAS.md`, a decisão é da Larissa: pergunte e marque `[x]` com a resposta.

Cada tela entra num PR só, com as três versões: computador, tablet e celular (`celular.html`). Abaixo de 1024px a barra lateral vira a ilha de navegação e a tela usa o layout do celular.

## Antes de abrir o PR: tamanhos de tela

Com o agent-browser, percorrer cada tela alterada em 390 (celular), 768 (tablet em pé), 1024 (tablet deitado), 1920×1080 e 1920×1200, e corrigir o que falhar:

- nada estoura a largura nem se sobrepõe, e não há rolagem lateral;
- texto e números legíveis, com contraste e espaçamento confortáveis;
- texto longo (descrição, categoria, nome) corta com reticências e mostra o texto inteiro de outro jeito (`title`, quebra de linha ou tela de detalhe); valor em dinheiro nunca é cortado;
- botões e campos com área de toque confortável no celular e no tablet.

## Organização do código

`page.tsx` e componentes só renderizam: recebem dados e handlers prontos. Estado, fetch, cálculos, filtros e regra de negócio da página ficam no hook da rota, ao lado da page (`src/app/calendario/page.tsx` + `useCalendario.ts`); hook grande se divide por assunto (`useCalcDespesas.ts`, `useDespesaCards.ts`).

- Hook ou função usada em mais de uma página: `src/lib/hooks/` ou `src/lib/utils/`.
- Componente usado em mais de uma página: `src/components/` (os primitivos do shadcn ficam em `src/components/ui/`).
- Componente usado em uma página só: `src/app/<rota>/_components/` (o `_` tira a pasta do roteamento do Next).
- O teste fica ao lado do arquivo testado: `NomeDoComponente.test.tsx`, `useCalendario.test.ts` (hook com `renderHook`).
- Ao refatorar uma tela, mova para o `_components/` dela o que só ela usa, e apague no mesmo PR o componente que ficou sem uso, depois de um `rg` confirmar que nada mais o importa.

## Testes de UI

Vitest + Testing Library. Cada tela refatorada entra com os testes dela no mesmo PR; testes do back (rotas em `src/app/api`) ficam para depois da refatoração. A primeira tela com teste monta a base: config do Vitest, script `test` no `package.json` e workflow do GitHub Actions rodando em todo PR para a `develop`.

- Teste o que a pessoa vê e faz: texto, role, clique, valor exibido. Classe CSS e estrutura de markup mudam com o visual.
- Rode com `bun run test`; `bun test` chama o runner do próprio Bun, não o Vitest.

## Fechar cada mudança: revisão no Brave

Toda mudança de tela termina com uma revisão no Brave pelo Claude in Chrome (`mcp__claude-in-chrome__*`), além de qualquer teste com agent-browser:

1. Dev server rodando com o banco de dev.
2. Selecionar o Brave com `list_connected_browsers` + `select_browser` (o device certo está na memória `reference_claude_in_chrome`), abrir aba nova e entrar com `dev@mabi.local`.
3. Percorrer cada tela alterada em largura de computador, tablet (768px) e celular (~390px), comparando com o mockup dela em `refatoracao-ui/`, e ler o console.
4. Reportar o que bateu com o mockup, o que divergiu e os erros de console, com screenshot.

Pronto = testes da tela passando, os cinco tamanhos conferidos com o agent-browser e cada tela alterada vista no Brave nas três larguras e comparada com o mockup.
