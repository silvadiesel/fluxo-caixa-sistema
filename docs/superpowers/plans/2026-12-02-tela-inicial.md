# Tela inicial, casca, busca global e lançamento (computador, tablet e celular)

Branch `feat/tela-inicial`, saída da `develop`. PR volta para a `develop`.

## Design aprovado (2026-12-02)

### Objetivo

Primeira tela da refatoração de UI. Aplicar fielmente o mockup `refatoracao-ui/tela-inicial.html` na rota `/`, nas versões de computador, tablet e celular (`refatoracao-ui/celular.html`), e trazer junto as peças que ela mostra e que valem para o sistema inteiro: a barra lateral nova, a ilha de navegação do celular, a busca global e o formulário novo de receita e despesa (modal no computador, tela cheia no celular). Especificação: `refatoracao-ui/README.md`, nas seções "Regras que valem para todas as telas", "Linguagem visual", "Tela inicial", "Busca global", "Modal de sair", "Marca", "Receitas › Modal de nova receita", a diferença de Despesas em "O que muda em relação a Receitas" e, em "Celular": "Base", "Navegação: barra em ilha", "Tela inicial", "Formulário de lançamento" e "Busca". Onde o mockup e o README divergem, vale o README. Onde os dois não dizem nada, vale a decisão marcada abaixo como "decisão do builder".

### Escopo

Entra:

1. Atualizar os 17 componentes de `src/components/ui/` pelo registro atual do shadcn e acrescentar os que faltam (`command`).
2. Tema da Mabi no Tailwind (`src/app/globals.css`).
3. Casca: barra lateral nova (de 1024px para cima) e ilha de navegação com o **+** (abaixo de 1024px), fundo, fontes, título da aba e modal de sair.
4. Tela inicial no computador e no celular (o celular vale até 1023px, tablet em pé incluso), com a rota `/api/resumo`.
5. Busca global: Ctrl K no computador e lupa em tela cheia no celular, com a rota `/api/busca` e a leitura de filtros pela URL em Receitas e Despesas.
6. Lançamento novo (receita e despesa) em dois componentes com o mesmo hook de formulário: modal no computador e tela cheia no celular. Substituem `receitaModal.tsx` e `despesaModal.tsx` em todas as telas.
7. Base de testes (Vitest, Testing Library, script `test` e workflow do GitHub Actions) e os testes de tudo o que entra.

Fica de fora:

- "Paguei"/"Recebi" nos Próximos vencimentos do celular: entram com Lançamentos/Calendário, junto com o campo de data do pagamento.
- Tela de Lançamentos, Agenda, Relatórios e Configurações do celular: o item da ilha leva para a tela atual (Lançamentos → `/despesa`, Agenda → `/calendario`).
- O miolo das outras telas (Receitas, Despesas, Calendário, Relatórios, Configurações, Login). Elas ganham a barra lateral, o tema e o modal novo, e o resto fica como está até a vez delas. Em Receitas e Despesas entra só a leitura de filtros pela URL.
- Modal de exclusão, visualização de lançamento do Calendário, Dicas, ícone em vetor.

### Decisões da Larissa (2026-12-02)

| Assunto | Decisão |
|---|---|
| Abordagem de estilo | O tema do shadcn vira o da Mabi, no Tailwind v4 (`globals.css`). Os componentes de `src/components/ui/` nunca são editados à mão; o visual vem do tema e de classes no uso |
| shadcn desatualizado | Atualizar como primeira etapa desta branch |
| Cancelados | Ficam fora de todos os totais da tela, inclusive Entradas e Saídas do mês |
| Entradas e Saídas do mês | O número grande é só o que já foi recebido ou pago; em texto pequeno, o pendente do mês e o total |
| A receber e A pagar | Pendentes com data até o fim do mês, inclusive atrasadas de meses anteriores; parcelas de meses futuros não entram. Saldo previsto = saldo + a receber − a pagar |
| Próximos vencimentos | Despesas e receitas pendentes juntas |
| Últimas atividades | Duas listas de 3, exatamente como no mockup |
| Busca: escolher um lançamento | Vai para a tela de Receitas ou de Despesas onde ele está |
| Campo de data | `Calendar` do shadcn estilizado, nos modais e nas parcelas |
| Observação | Recolhida atrás de "+ Observação" na criação; na edição abre expandida se já houver texto |
| Botão de sair | No bloco do usuário, no rodapé da barra lateral, à direita do nome (`modal-de-sair.html`) |
| Exemplo da descrição na despesa | "Ex: Conta de luz, Compra de peças..." |
| Busca global e categoria | A busca global procura só em descrição e observação, como as listas de Receitas e Despesas; não procura pela categoria |
| Celular e tablet | Cada tela já sai com as três versões. Abaixo de 1024px: ilha e layout do celular; de 1024px para cima: barra lateral e layout do computador |
| Ilha de navegação | Entra neste PR, valendo para todas as telas; o `MobileMenu` antigo é apagado |
| Paguei/Recebi no celular | Ficam de fora deste PR |
| Formulário no celular | Componente próprio em tela cheia, separado do modal do computador (sem adaptar um no outro) |
| Topo verde com saldo negativo | Vira coral `#ffd3c4` |
| Círculo das iniciais (celular) | Leva para `/configuracao`; a folha com Configurações e Sair vem no PR de Configurações. Até lá o celular fica sem "Sair" (registrado em `PENDENCIAS.md`) |
| Buscas rápidas (celular) | Fixas: Vencidas e Pendentes |
| Teste de tamanhos | Antes de abrir o PR, agent-browser em 390, 768, 1024, 1920×1080 e 1920×1200, corrigindo o que falhar (regra no `CLAUDE.md`) |

As decisões que vieram de `PENDENCIAS.md` já estão marcadas `[x]` lá.

### Abordagens consideradas

| Abordagem | Troca | Situação |
|---|---|---|
| A. Tema do shadcn = Mabi (variáveis e `@theme` em `globals.css`) | Todo componente do shadcn sai no visual novo; as telas antigas mudam de cor já neste PR | **Escolhida** |
| B. Tema intacto, classes em cada uso | Telas antigas não mudam; cada Dialog, Popover, Calendar e Command leva uma lista longa de classes repetidas | Descartada |
| C. Tema da Mabi só sob uma classe nas telas novas | Modais, popovers e a busca abrem em portal no `body` e escapam do tema | Descartada |

Também decidido: os totais são calculados no banco (SQL com `sum`/`count`), não somando páginas no navegador como `useResumoFinanceiro` faz hoje.

### 1. Atualização do shadcn

- `bunx shadcn@latest add <componente> --overwrite` para os 17 de `src/components/ui/`; `add command` para o novo. Conferir antes, com `--dry-run`, o caminho do `cn` que o registro escreve (o `--diff` mostrou `import { cn } from "cn"`; o projeto usa `@/lib/utils`).
- O registro atual importa de `radix-ui` (pacote unificado). Instalar o que o CLI pedir; tirar do `package.json` os `@radix-ui/react-*` que ficarem sem uso, depois de um `rg`.
- Fechar a etapa com `check-types`, `lint`, `build` e uma volta pelas telas atuais, que devem continuar funcionando como antes.

### 2. Tema

- Em `:root`, as variáveis do shadcn passam a usar a paleta do README: `--background #eaeef3`, `--card`/`--popover #f4f7fa`, `--foreground #2b3648`, `--primary #2b3648` com `--primary-foreground` branco, `--muted-foreground #6b7688`, `--border`/`--input #dbe2ea`, `--ring #9fd43c`. O `--radius` continua o de hoje, porque dele saem os raios de todos os componentes do shadcn; os blocos usam um token próprio, `--radius-bloco: 26px`, e pílulas usam `rounded-full`. O bloco `.dark` sai (só modo claro).
- `@theme` ganha as cores próprias: `lima #d9f99d`, `lima-forte #9fd43c`, `coral #ffd3c4`, `coral-forte #ff9f85`, `vencida #ff8f73`, `atrasada #ffd75e`, `pendente #fff1a8`, `destaque #fde68a`, `divisoria #dfe4ea`, e as fontes `font-titulo` (Bricolage Grotesque) e `font-sans` (Figtree), carregadas com `next/font/google` no `layout.tsx`. As duas estão no `font-data.json` do Next instalado.
- Fundo pontilhado (`radial-gradient(#c3ccd8 1.1px, transparent 1.1px)` a cada `22px`) na área da casca.
- Ler `node_modules/next/dist/docs/` sobre `next/font` e `useSearchParams` antes de usar (aviso do `AGENTS.md`).

### 3. Casca

- **Barra lateral** (`src/components/navegacao/sidebar.tsx`, reescrita): `200px`, bloco `#f4f7fa` com raio `26px` e contorno, sempre aberta (o botão de recolher sai, conforme README). No topo, o logo de uma linha: `refatoracao-ui/marca/icone-transparente.png` copiado para `public/` com `26px` de altura, mais "mabi" (800) e "finanças" (700, `#6b7688`), em `18px`. Itens: Início, Receitas, Despesas, Relatórios, Calendário, com os ícones do mockup em lucide; o item ativo fica em pílula lima. No rodapé, o bloco do usuário: círculo com a inicial, o nome e "Configurações" (link para `/configuracao`), mais o botão redondo de sair à direita. Em `/configuracao` o bloco inteiro fica lima.
- **Modal de sair**: componente de confirmação genérico em `src/components/`, para o modal de exclusão reaproveitar depois. Conteúdo conforme README "Modal de sair": `440px`, "Sair da conta?", subtítulo, cartão com iniciais, nome e e-mail, "Cancelar" e "Sair" (escuro). Ao confirmar, chama `logout()` e vai para `/login`. Fecha com ✕, Cancelar, Esc ou clique fora (comportamento do `Dialog`).
- **Ilha de navegação** (abaixo de 1024px; substitui `src/components/menuMobile.tsx`, que é apagado): conforme README "Celular › Navegação: barra em ilha" (posição, sombra, itens Início, Lançamentos, Agenda e Relatórios, item ativo em pílula escura com ícone lima e nome, **+** lima de `62px`). Lançamentos leva para `/despesa` e Agenda para `/calendario` até as telas novas existirem; Lançamentos fica ativo em `/receita` e `/despesa`. O **+** abre a folha "O que você quer lançar?" com "Nova despesa" (coral) e "Nova receita" (lima), que abrem o formulário de tela cheia. O conteúdo de todas as telas ganha `120px` de folga no pé para não ficar atrás da ilha.
- **Layout** (`src/app/layout.tsx`): fundo pontilhado, `14px` de respiro e de espaço entre a barra e o conteúdo. Título da aba "Mabi Finanças". A busca global e os modais de lançamento disparados por ela ficam montados aqui, para o Ctrl K funcionar em todas as telas.

### 4. Tela inicial

Arquivos: `src/app/page.tsx` só renderiza; estado, fetch e formatação ficam em `src/app/useTelaInicial.ts`; componentes só desta tela em `src/app/_components/`. `useResumoFinanceiro.tsx` e `useUltimasAtividades.tsx` são apagados depois de um `rg`.

Disposição e medidas: as do mockup (grade de 12 colunas, balança com o saldo no meio, 4 blocos de `span 3`, vencimentos `span 7` e 6 meses `span 5`). Os selos amarelos "novo" do mockup não entram.

Rota `GET /api/resumo` (usuário da sessão, como as outras rotas). "Mês" é o mês corrente pela data local do servidor no formato `YYYY-MM`; o cliente manda `hoje=YYYY-MM-DD` para não depender do fuso do servidor. Nenhuma conta inclui `cancelado`.

| Bloco | Conteúdo |
|---|---|
| Cabeçalho | "Olá, {nome}", "Visão geral do seu fluxo de caixa em {mês por extenso}" e o campo "Buscar em tudo…" com `Ctrl K` |
| Saldo do mês (centro) | entradas do mês − saídas do mês |
| Entradas do mês (lima) | número grande: soma das receitas `pago` com data no mês. Embaixo, em texto pequeno: quantidade de recebidas, o pendente do mês e o total do mês (ex.: "23 recebidas · R$ 2.000,00 pendente · total R$ 86.320,00"). 3 últimas receitas; botão "Nova receita" |
| Saídas do mês (coral) | mesma regra com despesas `pago` ("41 pagas · … pendente · total …"); "maior impacto: {categoria}, {valor}" (categoria de despesa `pago` ou `pendente` com a maior soma no mês); 3 últimas despesas; botão "Nova despesa" |
| A receber | soma e quantidade das receitas `pendente` com data até o último dia do mês, inclusive de meses anteriores; "N receitas pendentes" |
| A pagar | o mesmo com despesas; "N despesas pendentes · N vencida(s)", vencidas contadas no mesmo conjunto |
| Saldo previsto | saldo do mês + a receber − a pagar; texto "se tudo que está pendente for pago e recebido" |
| Contra {mês anterior} | variação % de entradas e de saídas (só `pago`) e diferença em reais do saldo, mês corrente contra o anterior. Cores: entradas ▲ lima / ▼ coral; saídas ▲ coral / ▼ lima; saldo ▲ lima / ▼ coral. Sem valor no mês anterior: "—" |
| Próximos vencimentos | as 3 pendentes (despesas e receitas) com a data mais antiga primeiro, de modo que as vencidas venham antes. Selo de data `#ff8f73` para despesa vencida e `#ffd75e` para receita atrasada; texto "Nome · vencida" ou "Nome · atrasada"; valor com sinal (− despesa, + receita). Vencida = regra do Calendário (`diasRestantes < 0`) |
| Últimos 6 meses | entradas e saídas por mês, do 5º mês anterior ao corrente, barras lima-forte e coral-forte com altura relativa ao maior valor dos 12, rótulo do mês abreviado em minúsculas |

Linhas das listas de últimas: ícone no quadrado de `36px`, descrição, "Hoje · categoria", "Ontem · categoria" ou "12 dez · categoria" e o valor com sinal.

Decisões do builder:

- "Últimas" = data até hoje, da mais nova para a mais antiga (empate pelo `id` maior). Hoje a lista pega as datas futuras primeiro, então parcelas agendadas tomavam o lugar do que aconteceu.
- Saldo negativo: o valor aparece com "−" e o rótulo em coral escuro (`#9a3412`), sem mudar o fundo.
- Carregando: os blocos aparecem com os valores em "—". Erro no resumo: toast do sonner e "Não foi possível carregar" nos blocos. Os estados vazio e de erro não foram desenhados (pendência aberta).
- Sem lançamentos: listas mostram "Nenhuma receita ainda." / "Nenhuma despesa ainda."; vencimentos mostram "Nada pendente."
- Entre 1024px e `xl`, os 4 blocos ficam 2 por linha e vencimentos e 6 meses ficam um embaixo do outro.
- Depois de salvar no modal, a tela recarrega o resumo.

**Celular e tablet em pé (abaixo de 1024px)**, conforme README "Celular › Tela inicial" e o mockup `celular.html`, com os mesmos dados da rota `/api/resumo`:

| Bloco | Conteúdo |
|---|---|
| Topo | faixa lima até a borda, cantos de baixo de `32px`; coral `#ffd3c4` quando o saldo do mês é negativo. Círculo com as iniciais (leva para `/configuracao`), "Olá, {nome}", "Seu caixa em {mês}", lupa (abre a busca em tela cheia); "Saldo do mês" em `40px` e a comparação ("▲ R$ 6.310 a mais que em novembro") |
| Entrou e Saiu | um bloco com duas linhas: ícone na cor do tipo, nome, "N receitas · ▲ 12%" e o valor recebido/pago com centavos à direita |
| Fileira | A receber, A pagar e Saldo previsto em cartões de `158px` com rolagem lateral |
| Próximos vencimentos | despesas e receitas pendentes juntas, mesma regra do computador; linha com ícone do tipo, nome, "categoria · quando" (em vermelho-tijolo `#c2412d` quando venceu) e valor, **sem** o botão Paguei/Recebi; link "ver agenda" (`/calendario`) |
| Últimas atividades | uma lista só, receitas e despesas misturadas, por data (mesma regra de "últimas"); link "ver todas" (`/despesa`) |

No tablet em pé (768px) o layout do celular ganha largura máxima e margens maiores, sem virar outro desenho (decisão do builder, validada no teste de tamanhos).

### 5. Busca global

- Componente em `src/components/busca-global/`, com `CommandDialog` do shadcn (`640px`, fundo escurecido e desfocado). Abre com clique no campo do cabeçalho ou `Ctrl+K`/`Cmd+K` em qualquer tela.
- Abaixo de 1024px, a lupa abre a versão de tela cheia conforme README "Celular › Busca" (componente próprio, mesma rota e mesmos destinos): seta de voltar, campo pílula com contorno lima e ✕; antes de digitar, "Buscas rápidas" Vencidas (leva a `/calendario`) e Pendentes (leva a `/despesa?mes=todos&status=pendente`) e "Ir para" com as cinco telas; digitando, grupos Telas, Despesas e Receitas com contagem. Destino de Vencidas e Pendentes: decisão do builder.
- Rota `GET /api/busca?q=` (máx. 200 caracteres): até 4 despesas e 4 receitas, mais o total de cada, procurando em descrição e observação com `filtroTexto` de `src/lib/utils/busca.ts` (sem acento), igual à busca das listas, para "Ver todas" trazer o mesmo resultado. Categoria fica fora (decisão da Larissa, diverge do README). Ordem dos lançamentos: data mais nova primeiro.
- Comportamento conforme README "Busca global": grupos Despesas · N, Receitas · N, Ir para, Ações; campo vazio mostra os 3 últimos lançamentos, as páginas e as ações de criar; trecho encontrado destacado em `#fde68a`; ↑ ↓ Enter Esc; "Nada encontrado para «termo»."
- A filtragem é do servidor (o filtro interno do `cmdk` fica desligado). Pedido a cada tecla com intervalo curto (~150 ms) e cancelamento do anterior (decisão do builder).
- Destinos:
  - Lançamento: `/despesa` ou `/receita` com `?mes={mês do lançamento}&ano={ano}&texto={descrição}`.
  - "Ver todas as despesas/receitas com «termo»": mesma tela com `?mes=todos&ano={ano corrente}&texto={termo}` (o filtro de hoje só conhece mês e ano; decisão do builder).
  - Páginas: a rota.
  - Nova receita / Nova despesa: abrem o modal novo.
  - Gerar relatório em PDF: vai para `/relatorio` (decisão do builder).
- `useReceita.ts` e `useDespesa.ts` passam a ler `mes`, `ano`, `texto` e `status` da URL como valor inicial dos filtros.

### 6. Lançamento: modal e tela cheia

- Dois componentes em `src/components/lancamento/`, ambos com `tipo: "receita" | "despesa"`, controlados (`open`/`onOpenChange`) e com o gatilho vindo de fora: o modal do computador e o formulário de tela cheia do celular. Um não adapta o outro; os dois usam o mesmo hook de formulário (estado, validação, parcelas via `useParcelas`, chamadas de API e toasts). Quem abre escolhe pelo tamanho da tela (de 1024px para cima, modal).
- **Tela cheia (celular)**, conforme README "Celular › Formulário de lançamento": topo na cor do tipo com ✕, título e valor em `42px`; categoria e data em folhas que sobem de baixo (`Drawer` do shadcn, adicionado pelo CLI), com busca na de categoria e `Calendar` com botão "Hoje" na de data; status em três botões; "+ Observação"; "+ Parcelar" com menos e mais; pé fixo. A lixeira do topo na edição fica de fora até o modal de exclusão novo existir (a exclusão continua pelas listas).
- **Modal (computador)**: visual e campos conforme README "Modal de nova receita" e a tabela de diferenças de Despesas, e o mockup (aba "Nova receita (modal)" de `receitas.html` e `despesas.html`): `540px`, uma coluna, valor grande no bloco lima ou coral, descrição, categoria e data lado a lado, status em três botões, "+ Observação" e "+ Parcelar", rodapé fixo com "Cancelar" e "Adicionar receita"/"Adicionar despesa" (na edição: título "Editar …" e "Salvar alterações"). Com parcelas, só a lista de parcelas rola.
- Categoria: `Popover` + `Command` (seleção com busca sem acento), só categorias ativas da natureza do tipo.
- Data: `Calendar` do shadcn num `Popover`, estilizado por `className`/`classNames` no uso. Vale para a data do lançamento e de cada parcela.
- Regras de hoje mantidas (ler `receitaModal.tsx` e `despesaModal.tsx`): obrigatórios, valor > 0, parcelas de 1 a 60, valor e data de cada parcela editáveis, parcelar só com os obrigatórios preenchidos, cada parcela salva como um lançamento com "(n/N)" na descrição, chamadas de API e toasts.
- Substitui os usos em `src/app/page.tsx`, `src/app/receita/page.tsx` e `src/app/despesa/page.tsx` (criar e editar). `receitaModal.tsx`, `despesaModal.tsx` e `parcelasSection.tsx` são apagados depois de um `rg`.

### 7. Testes

- Base: Vitest + Testing Library + jsdom, `vitest.config.ts`, script `"test": "vitest run"`, workflow `.github/workflows/test.yml` rodando `bun run test` em todo PR para a `develop`.
- Testes ao lado do arquivo testado, pelo que a pessoa vê e faz (texto, role, clique, valor), sem classe CSS: tela inicial e `useTelaInicial` (fetch mockado), barra lateral, ilha e modal de sair, busca global (as duas versões), modal e tela cheia de lançamento. As rotas de API ficam sem teste por ora (regra do `CLAUDE.md`).

### 8. Pronto

Testes passando; `check-types`, `lint` e `build` limpos; teste de tamanhos com o agent-browser em 390, 768, 1024, 1920×1080 e 1920×1200 com as correções feitas (regra do `CLAUDE.md`: largura, leitura, reticências com texto inteiro acessível, valores nunca cortados, área de toque); e revisão no Brave conforme o `CLAUDE.md`: tela inicial, ilha, busca e lançamento em computador, tablet e celular, comparados com `tela-inicial.html` e `celular.html`, com o console lido.

### Em aberto

Nada. A revisão do builder levantou duas dúvidas (recorte de A receber/A pagar e categoria na busca), respondidas pela Larissa e registradas na tabela de decisões, e o raio dos componentes, resolvido com o token `--radius-bloco`.

---

# Plano de execução

> **Para agentes:** executar com superpowers:subagent-driven-development (ou superpowers:executing-plans). Cada passo é um checkbox. **Nenhum passo de commit**: a Larissa commita quando pedir. Ao fechar uma task, marcar os checkboxes e registrar aqui qualquer desvio.

**Objetivo:** tela inicial, casca (barra lateral e ilha), busca global e lançamento novos, em computador, tablet e celular, seguindo os mockups de `refatoracao-ui/`.

**Arquitetura:** tema da Mabi nas variáveis do shadcn em `globals.css`; componentes do shadcn só pelo CLI. Totais e busca calculados no banco (`/api/resumo`, `/api/busca`). Provedores no `layout.tsx` abrem a busca e o lançamento de qualquer tela; cada um escolhe a versão (computador ou celular) por `useTelaLarga()`.

**Stack:** Next 16 (App Router), React 19, Tailwind v4, shadcn/ui (radix), Drizzle + libSQL, Vitest + Testing Library, bun.

**Spec:** a seção "Design aprovado" acima, `refatoracao-ui/README.md` e os mockups `tela-inicial.html`, `receitas.html`, `despesas.html`, `modal-de-sair.html`, `celular.html`.

## Restrições globais

- Nunca editar à mão arquivos de `src/components/ui/`; só `bunx --bun shadcn@latest add`. O visual vem do tema e de `className`/`classNames` no uso.
- `page.tsx` e componentes só renderizam; estado, fetch e regra ficam em hooks (`CLAUDE.md` do projeto, "Organização do código").
- Corte de layout: `useTelaLarga()` = `(min-width: 1024px)`; em CSS, o prefixo `lg:`.
- Cancelado nunca entra em total. Datas são texto `YYYY-MM-DD`; "hoje" vem do cliente.
- Cores (README "Cores"): fundo `#eaeef3`, bloco `#f4f7fa` com contorno `#dbe2ea`, tinta `#2b3648`, texto secundário `#6b7688`, lima `#d9f99d`/`#9fd43c`, coral `#ffd3c4`/`#ff9f85`, vencida `#ff8f73`, atrasada `#ffd75e`, pendente `#fff1a8`, destaque `#fde68a`, divisória `#dfe4ea` tracejada `2px`, perigo `#e2543a`, vermelho-tijolo `#c2412d`.
- Tipografia: Bricolage Grotesque 800 com `letter-spacing` negativo em títulos e números; Figtree 500–800 no texto; valores com `tabular-nums`.
- Texto longo corta com reticências e leva `title` com o texto inteiro; valor em dinheiro nunca corta (`whitespace-nowrap`).
- Testes pelo que a pessoa vê (texto, role, clique, valor), nunca por classe CSS. Rodar com `bun run test`.
- Prompt de implementer: "Read cada arquivo antes de Edit; se o Edit falhar, re-Read antes de tentar de novo; InputValidationError → dividir em Edits menores; rodar `bun run check-types` antes de reportar; não commitar; comentário só onde o porquê não é óbvio."

## Foco de revisão

1. **Virada de mês e ano:** com `hoje=2026-01-10`, o mês anterior é `2025-12` e os 6 meses vão de `2025-08` a `2026-01`. Teste na Task 7.
2. **Texto longo e valor grande:** descrição de 120 caracteres corta com reticências e tem `title`; R$ 1.250.000,00 aparece inteiro nas cinco larguras. Testes nas Tasks 7 e 8 e conferência na Task 12.
3. **Conta nova ou mês vazio:** sem lançamentos, a tela mostra R$ 0,00, "—" nas variações e as mensagens de vazio, sem `NaN` nem `Infinity`. Teste na Task 7.
4. **Termo de busca esquisito:** `%`, `_`, `*`, `[` e 200+ caracteres não quebram a busca; o campo limita em 200. Teste na Task 10.
5. **Clique duplo em salvar:** enquanto o pedido corre, o botão fica desligado e só um POST sai. Teste na Task 4.

---

### Task 1: Atualizar o shadcn

**Arquivos:**
- Modificar: os 17 de `src/components/ui/` (pelo CLI), `package.json`.
- Criar (pelo CLI): `src/components/ui/command.tsx`, `src/components/ui/drawer.tsx`.

**Interfaces:**
- Produz: componentes do registro atual; `Command*`, `CommandDialog`, `Drawer*`; script `check-types`.

- [x] **Passo 1:** acrescentar no `package.json` o script `"check-types": "tsc --noEmit"` e rodar `bun run check-types` para registrar o estado atual (esperado: sem erros; se houver, anotar aqui como pré-existente).
- [x] **Passo 2:** `bunx --bun shadcn@latest add calendar --dry-run` e conferir o import do `cn` nos arquivos que seriam escritos. Esperado: `@/lib/utils`. Se vier `"cn"`, parar e reportar.
- [x] **Passo 3:** `bunx --bun shadcn@latest add avatar badge button calendar card chart dialog dropdown-menu input label popover select separator sheet sonner switch textarea command drawer --overwrite --yes`.
- [x] **Passo 4:** `rg "@radix-ui/react-" src` e tirar do `package.json` os pacotes `@radix-ui/react-*` que ficaram sem uso; `bun install`.
- [x] **Passo 5:** `bun run check-types && bun run lint && bun run build`. Esperado: os três sem erros novos. Erro de tipo em tela que usa uma API que mudou (ex.: `Avatar`) é corrigido no uso, nunca no componente.
- [x] **Passo 6:** subir o dev server (`/dev-up-agent-browser`), entrar com `dev@mabi.local` e abrir `/`, `/receita`, `/despesa`, `/calendario`, `/relatorio`, `/configuracao`. Esperado: tudo abre como antes, sem erro no console.

**Status: concluída (2026-12-02).** Desvios:
- O registro atual escreve `import { cn } from "cn"` (pacote npm `cn`). Decisão da Larissa: aceitar e rodar `shadcn migrate cn`. Saíram `clsx`, `tailwind-merge` e os `@radix-ui/react-*`; entraram `cn`, `radix-ui`, `cmdk` e `vaul`. `src/lib/utils.ts` ficou como re-export de `cn` (o `components.json` aponta para ele).
- O CLI subiu recharts 2→3 e react-day-picker 9→10. O `initialFocus` virou `autoFocus` nos modais e em `parcelasSection`.
- O `SelectContent` novo abre `item-aligned` por padrão. Os 14 usos passaram a usar `position="popper" align="start"` para abrir como antes.
- Fica para depois: o eixo Y do relatório quebra em duas linhas (não se sabe se é do recharts 3) e o calendário dos modais aparece em inglês (já era assim; a Task 4 passa `locale={ptBR}`).

### Task 2: Tema da Mabi e fontes

**Arquivos:**
- Modificar: `src/app/globals.css`, `src/app/layout.tsx`.
- Criar: `public/marca/icone.png` (cópia de `refatoracao-ui/marca/icone-transparente.png`).

**Interfaces:**
- Produz: as classes `bg-lima`, `bg-lima-forte`, `bg-coral`, `bg-coral-forte`, `bg-vencida`, `bg-atrasada`, `bg-pendente`, `bg-destaque`, `border-divisoria`, `rounded-bloco`, `font-titulo`, `font-sans`, `bg-pontilhado`.

- [x] **Passo 1:** ler `node_modules/next/dist/docs/01-app/01-getting-started/13-fonts.md` (seção de variáveis CSS e Tailwind).
- [x] **Passo 2:** em `layout.tsx`, trocar `Inter` por `Bricolage_Grotesque` (`variable: "--font-titulo"`, pesos 500/700/800) e `Figtree` (`variable: "--font-sans"`, pesos 500–800), e aplicar as duas variáveis no `<html>`. Título da aba "Mabi Finanças"; `theme-color` `#eaeef3`.
- [x] **Passo 3:** em `globals.css`, no `:root`: `--background #eaeef3`, `--card` e `--popover #f4f7fa`, `--foreground` e `--card-foreground` `#2b3648`, `--primary #2b3648`, `--primary-foreground #ffffff`, `--secondary`/`--muted`/`--accent #eaeef3`, `--muted-foreground #6b7688`, `--border`/`--input #dbe2ea`, `--ring #9fd43c`, `--destructive #e2543a`; variáveis de sidebar e chart com a mesma paleta; `--radius` sem mudança. Apagar o bloco `.dark` e o `@custom-variant dark`. No `@theme inline`, acrescentar as cores do bloco Interfaces, `--radius-bloco: 26px` e as duas fontes. Criar `@utility bg-pontilhado` com `background-color: #eaeef3; background-image: radial-gradient(#c3ccd8 1.1px, transparent 1.1px); background-size: 22px 22px`.
- [x] **Passo 4:** `bun run check-types && bun run build`. Esperado: sem erros. Abrir `/` e uma tela antiga no agent-browser. Esperado: fonte Figtree, botões escuros, nada quebrado.

**Status: concluída (2026-12-02).** Desvios:
- O `@custom-variant dark (&:is(.dark *))` ficou. Sem ele, o Tailwind v4 liga os `dark:` de `ui/` pelo modo escuro do sistema. O bloco `.dark` saiu.
- As variáveis do next/font se chamam `--font-figtree` e `--font-bricolage`, e o `@theme inline` mapeia `--font-sans` e `--font-titulo` para elas. Isso evita a autorreferência.
- O `layout.tsx` virou server component (`metadata` e `viewport` com `themeColor`), e a parte com `usePathname` foi para `src/app/_components/LayoutContent.tsx`.
- Fica para depois: `--secondary`/`--muted`/`--accent` são iguais ao fundo, então o hover dos botões `ghost` some sobre o fundo da página nas telas antigas.

### Task 3: Casca do computador e base de testes

**Arquivos:**
- Criar: `vitest.config.ts`, `vitest.setup.ts`, `.github/workflows/test.yml`, `src/lib/hooks/useTelaLarga.ts`, `src/components/ConfirmModal.tsx`, `src/components/ModalSair.tsx`.
- Reescrever: `src/components/navegacao/sidebar.tsx` (movida para `navegacao/` depois da Task 6).
- Modificar: `src/app/layout.tsx`, `package.json`.
- Testes: `src/components/navegacao/sidebar.test.tsx`, `src/components/ModalSair.test.tsx`, `src/lib/hooks/useTelaLarga.test.ts`.

**Interfaces:**
- Produz:
  - `useTelaLarga(): boolean`, verdadeiro com `matchMedia("(min-width: 1024px)")` e atualizado no `change`.
  - `ConfirmModal({ open, onOpenChange, titulo, subtitulo, children, textoConfirmar, onConfirmar, variante = "escuro" }: { open: boolean; onOpenChange(v: boolean): void; titulo: string; subtitulo: string; children: ReactNode; textoConfirmar: string; onConfirmar(): void; variante?: "escuro" | "perigo" })`, com `Dialog` de `440px`, ✕, "Cancelar" à esquerda e o botão de confirmar à direita.
  - `ModalSair({ open, onOpenChange })`.
  - `Sidebar()`.
  - Em `vitest.setup.ts`, um `matchMedia` falso controlável: `definirTelaLarga(larga: boolean)`.

- [x] **Passo 1:** `bun add -d vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom`. Configurar `vitest.config.ts` (jsdom, alias `@` → `src`, setup) e o script `"test": "vitest run"`. Workflow `test.yml`: `pull_request` para `develop`, `oven-sh/setup-bun`, `bun install --frozen-lockfile`, `bun run test`, `bun run check-types`.
- [x] **Passo 2:** escrever os testes que falham:
  - `sidebar.test.tsx`:
    - com `usePathname` = `/receita`, o link "Receitas" tem `aria-current="page"`;
    - mostra "Início", "Receitas", "Despesas", "Relatórios" e "Calendário" e não mostra "Dashboard";
    - "Configurações" aponta para `/configuracao`;
    - clicar em "Sair" abre o diálogo "Sair da conta?".
  - `ModalSair.test.tsx`:
    - mostra o nome e o e-mail de `useAuth`;
    - "Sair" chama `logout` e `router.push("/login")`;
    - "Cancelar" fecha sem chamar `logout`.
  - `useTelaLarga.test.ts`: retorna `true` e `false` conforme `definirTelaLarga`.
- [x] **Passo 3:** `bun run test`. Esperado: FAIL (módulos não existem).
- [x] **Passo 4:** implementar conforme "Design › 3. Casca", com as medidas do mockup (`200px`, padding `22px 12px 14px`, item `11px 12px` em pílula, ativo lima, logo com ícone de `26px`). Bloco do usuário: círculo `36px` lima com a inicial, nome, "Configurações" como link, botão redondo de sair com `aria-label="Sair"`. `layout.tsx`: `bg-pontilhado`, `p-3.5 gap-3.5`, barra visível só em `lg:`; o `MobileMenu` continua abaixo de `lg` até a Task 6.
- [x] **Passo 5:** `bun run test && bun run check-types`. Esperado: PASS. Conferir que o teste da barra falha com o `aria-current` removido e volta a passar ao restaurar.

**Status: concluída (2026-12-02).** Desvios:
- A config do Vitest se chama `vitest.config.mts`, para não aparecer o aviso de ESM.
- O `ConfirmModal` monta o conteúdo com `DialogPortal`/`DialogOverlay` e o primitivo do radix. O motivo: o `DialogContent` do shadcn fixa o overlay preto. Nada em `ui/` foi editado.
- Entre 768 e 1023px, o `MobileMenu` aparece por um wrapper temporário em `LayoutContent`, que sai na Task 6.
- Fica para depois:
  - testes de `aria-current` em `/configuracao` e da variante `perigo`;
  - `iniciais` vai para `src/lib/utils/` quando Configurações precisar;
  - o `bun.lock` está no `.gitignore`, então o CI não trava as versões.

### Task 4: Hook de formulário e modal de lançamento (computador)

**Arquivos:**
- Criar: `src/lib/types/lancamento.types.ts`, `src/lib/utils/lancamento.ts`, `src/lib/hooks/useLancamentoForm.ts`, `src/lib/hooks/useLancamento.ts`, `src/components/lancamento/LancamentoModal.tsx`, `src/components/lancamento/CategoriaCombobox.tsx`, `src/components/lancamento/CampoData.tsx`, `src/components/lancamento/LancamentoProvider.tsx`.
- Modificar: `src/app/layout.tsx`, `src/app/page.tsx` (só os dois botões, por ora), `src/app/receita/page.tsx`, `src/app/despesa/page.tsx`, `src/app/receita/useReceita.ts`, `src/app/despesa/useDespesa.ts`.
- Apagar (depois do `rg`): `src/components/receitaModal.tsx`, `src/components/despesaModal.tsx`, `src/components/parcelasSection.tsx`.
- Testes: `src/lib/hooks/useLancamentoForm.test.ts`, `src/components/lancamento/LancamentoModal.test.tsx`.

**Interfaces:**
- Produz:
  - Tipos:
    - `type TipoLancamento = "receita" | "despesa"`;
    - `type StatusLancamento = "pago" | "pendente" | "cancelado"`;
    - `interface Lancamento { id: number; tipo: TipoLancamento; descricao: string; categoria: string; valor: number; data: string; status: StatusLancamento; observacoes: string | null }`.
  - `textosDoTipo(tipo)` devolve `{ novo: "Nova receita" | "Nova despesa"; editar: "Editar receita" | "Editar despesa"; adicionar: "Adicionar receita" | "Adicionar despesa"; pago: "Recebido" | "Pago"; exemploDescricao; exemploObservacao; endpoint: "/api/receitaApi" | "/api/despesaApi" }`. Exemplos: receita "Ex: Venda de produto, Prestação de serviço..." / "Informações adicionais (opcional)"; despesa "Ex: Conta de luz, Compra de peças..." / "Informações adicionais sobre a despesa...".
  - `useLancamentoForm({ tipo, lancamento, dataInicial, onSalvo })` devolve:
    - campos `valor`, `descricao`, `categoria`, `data`, `status`, `observacoes` com setters;
    - `observacaoAberta`, `abrirObservacao()`;
    - `parcelas` (de `useParcelas`), `podeParcelar: boolean`;
    - `enviando: boolean`, `salvar(): Promise<boolean>`, `erros: Record<string, string>`.
  - `LancamentoModal({ tipo, lancamento?, dataInicial?, open, onOpenChange, onSalvo })`.
  - `CategoriaCombobox({ tipo, value, onChange })`.
  - `CampoData({ value: string; onChange(v: string): void; rotulo: string })`.
  - `LancamentoProvider` (em `components/lancamento/`) e `useLancamento()` (em `src/lib/hooks/useLancamento.ts`, com o contexto), que devolve `{ abrirNovo(tipo: TipoLancamento, dataInicial?: string): void; abrirEdicao(l: Lancamento): void; versao: number }`. `versao` sobe a cada salvamento; as telas a colocam nas dependências do fetch.

- [x] **Passo 1:** ler `receitaModal.tsx`, `despesaModal.tsx`, `parcelasSection.tsx` e `useParcelas.tsx` e listar aqui, como checklist, cada regra, mensagem de toast e chamada de API de hoje. A lista vira asserção nos testes abaixo.
- [x] **Passo 2:** escrever os testes que falham:
  - `useLancamentoForm.test.ts`:
    - status inicial `"pendente"` e data inicial = `dataInicial` ou hoje;
    - `salvar()` com valor vazio, `"0"` ou descrição vazia devolve `false` e preenche `erros`, sem `fetch`;
    - `podeParcelar` é `false` até valor, descrição e categoria estarem preenchidos;
    - com 3 parcelas de R$ 100,00, `salvar()` faz 3 POST com descrições `"X (1/3)"`, `"X (2/3)"`, `"X (3/3)"`;
    - edição faz `PATCH` em `${endpoint}/${id}`, como hoje;
    - `observacaoAberta` começa `true` na edição com observação e `false` na criação.
  - `LancamentoModal.test.tsx`:
    - título "Nova despesa" e botão "Adicionar despesa";
    - na edição, "Editar receita" e "Salvar alterações";
    - os três botões de status, com "Recebido" na receita e "Pago" na despesa;
    - "+ Observação" mostra o campo;
    - a busca "pecas" na categoria mostra "Peças e insumos";
    - com dois cliques rápidos em "Adicionar despesa", o `fetch` é chamado uma vez (Foco 5);
    - `Esc` fecha.
- [x] **Passo 3:** `bun run test`. Esperado: FAIL.
- [x] **Passo 4:** implementar conforme "Design › 6". O rodapé fica fixo: só a lista de parcelas rola (`max-h` + `overflow-auto`). `CategoriaCombobox` usa `Popover` + `Command` com `filter` que compara texto normalizado sem acento e lista só categorias ativas da natureza (`useCategorias`). `CampoData` usa `Popover` + `Calendar` (`mode="single"`, `locale` pt-BR) com o visual por `classNames`. O provider renderiza o `LancamentoModal`; a versão celular entra na Task 5.
- [x] **Passo 5:** trocar `ModalReceita`/`ModalDespesa` em `receita/page.tsx` e `despesa/page.tsx`: o botão do cabeçalho chama `abrirNovo`; o lápis da linha chama `abrirEdicao`, convertendo o item da lista para `Lancamento`. `useReceita`/`useDespesa` acrescentam `versao` às dependências do carregamento. `rg "receitaModal|despesaModal|parcelasSection|ModalReceita|ModalDespesa" src` deve voltar vazio, e aí os três arquivos são apagados.
- [x] **Passo 6:** `bun run test && bun run check-types && bun run lint`. Esperado: PASS. No agent-browser, criar uma receita parcelada em 3 e editar uma despesa em `/receita` e `/despesa`. Esperado: as linhas aparecem e a lista recarrega.

**Status: concluída (2026-12-02).** Desvios:
- O `useLancamentoForm` é chamado dentro do `LancamentoModal`, e o provider dá um `key` por pedido (`chave`). Assim cada abertura começa limpa. Quem usar o modal fora do provider precisa passar o próprio `key`.
- Valor em pt-BR: o ponto é sempre o milhar e a vírgula é o decimal.
- Enquanto envia, o modal não fecha.
- Se parte das parcelas falha, aparece "X de N parcelas salvas" e a lista recarrega.
- A home ganhou um `useEffect` que recarrega quando `versao` muda. É temporário e sai na Task 7.
- Os `*Modal.types.ts` ficaram, porque as listas ainda usam.
- Hooks ficam em `src/lib/hooks/`, nunca em `components/` (decisão da Larissa): `useLancamentoForm` e `useLancamento`, este com o contexto que o provider importa.
- Fica para depois:
  - depois de salvar, a lista não volta para a página 1;
  - o número de parcelas 0 ou vazio não refaz a lista;
  - faltam testes do valor e da data editados numa parcela, e da conversão em `handleEditar`.

### Task 5: Formulário de lançamento em tela cheia (celular)

**Arquivos:**
- Criar: `src/components/lancamento/LancamentoTelaCheia.tsx`, `src/components/lancamento/FolhaCategoria.tsx`, `src/components/lancamento/FolhaData.tsx`.
- Modificar: `src/components/lancamento/LancamentoProvider.tsx`.
- Teste: `src/components/lancamento/LancamentoTelaCheia.test.tsx`.

**Interfaces:**
- Consome: `useLancamentoForm`, `textosDoTipo`, `useTelaLarga`.
- Produz: `LancamentoTelaCheia` com as mesmas props de `LancamentoModal`. O provider escolhe entre os dois por `useTelaLarga()`.

- [x] **Passo 1:** escrever os testes que falham:
  - título "Nova despesa", campo Valor e "Adicionar despesa";
  - tocar em "Categoria" abre a folha com campo de busca e marca a escolhida;
  - tocar em "Data" abre a folha com "Hoje";
  - em "+ Parcelar" sem os obrigatórios, aparece "Preencha valor, descrição e categoria antes de parcelar";
  - os botões menos e mais mudam o número de parcelas entre 1 e 60;
  - com `definirTelaLarga(false)`, `abrirNovo("despesa")` mostra a tela cheia e não o modal.
- [x] **Passo 2:** `bun run test`. Esperado: FAIL.
- [x] **Passo 3:** implementar conforme "Design › 6 › Tela cheia" e o mockup do celular (atalhos "Nova despesa" e "Com parcelas" de `celular.html`): topo na cor do tipo com cantos de baixo de `32px`, valor `42px`, pé fixo, `Drawer` nas folhas. Mensagens ao salvar: "✓ Despesa adicionada", "✓ N parcelas adicionadas", "✓ Alterações salvas".
- [x] **Passo 4:** `bun run test && bun run check-types`. Esperado: PASS.

**Status: concluída (2026-12-02).** Desvios:
- `package.json` ganhou `"overrides": { "@radix-ui/react-dialog": "1.3.1" }`. O vaul trazia outra cópia, e o foco da folha de categoria não funcionava.
- O hook aceita `mensagemSucesso`; a tela cheia mostra "✓ …" com `icon: null`.
- A escolha entre modal e tela cheia é feita na abertura (`Pedido.larga`).
- `Folha.tsx` é um wrapper do `Drawer`.
- `vitest.setup.ts` neutraliza `animationName` no jsdom.
- Fica para depois:
  - O README se contradiz sobre salvar sem os obrigatórios: a linha 991 pede aviso único, a 997 pede erro por campo. Foi seguida a 997; a pergunta é para a Larissa.
  - Faltam testes de "✓ Alterações salvas" e da escolha de dia.
  - Os erros estão sem `aria-describedby`.

### Task 6: Ilha de navegação

**Arquivos:**
- Criar: `src/components/navegacao/IlhaNavegacao.tsx`, `src/components/navegacao/FolhaNovoLancamento.tsx`.
- Modificar: `src/app/layout.tsx`.
- Apagar (depois do `rg`): `src/components/menuMobile.tsx`.
- Teste: `src/components/navegacao/IlhaNavegacao.test.tsx`.

**Interfaces:**
- Consome: `useLancamento().abrirNovo`.
- Produz: `IlhaNavegacao()`, visível só abaixo de `lg`.

- [x] **Passo 1:** escrever os testes que falham:
  - mostra os links "Início", "Lançamentos", "Agenda" e "Relatórios", com destinos `/`, `/despesa`, `/calendario` e `/relatorio`;
  - em `/receita`, "Lançamentos" tem `aria-current="page"`;
  - só o item ativo mostra o nome em texto visível;
  - o botão "Novo lançamento" abre "O que você quer lançar?";
  - "Nova receita" chama `abrirNovo("receita")`.
- [x] **Passo 2:** `bun run test`. Esperado: FAIL.
- [x] **Passo 3:** implementar conforme README "Celular › Navegação: barra em ilha", com as medidas de lá: `14px` das laterais, `18px` do pé, sombra, itens de `48px`, **+** de `62px`. No `layout.tsx`, a ilha entra abaixo de `lg`, o conteúdo ganha `pb-[120px]` abaixo de `lg` e o `MobileMenu` sai. `rg "menuMobile|MobileMenu" src` vazio, e então o arquivo é apagado.
- [x] **Passo 4:** `bun run test && bun run check-types`. Esperado: PASS.

**Status: concluída (2026-12-02).** Desvios:
- A ilha e o `pb-[120px] lg:pb-0` ficaram em `LayoutContent.tsx`.
- `FolhaNovoLancamento` usa o `Folha` da Task 5.
- `menuMobile.tsx` foi apagado. `ui/sheet.tsx` e `ui/avatar.tsx` ficaram mesmo sem uso, porque são primitivos do shadcn.
- Fica para depois:
  - Na Task 8, a ilha deve acompanhar a largura máxima do tablet em pé.
  - `README.md:190` e `PENDENCIAS.md:157` ainda citam o `menuMobile`.
  - O celular segue sem Sair e sem acesso a Configurações até a Task 8.

### Task 7: Rota de resumo e tela inicial do computador

**Arquivos:**
- Criar: `src/lib/types/resumo.types.ts`, `src/app/api/resumo/route.ts`, `src/lib/utils/resumoUtils.ts`, `src/app/useTelaInicial.ts`, `src/app/_components/` (`Balanca.tsx`, `BlocoTotal.tsx`, `ContraMesAnterior.tsx`, `ProximosVencimentos.tsx`, `SeisMeses.tsx`, `LinhaLancamento.tsx`).
- Reescrever: `src/app/page.tsx`.
- Apagar (depois do `rg`): `src/lib/hooks/useResumoFinanceiro.tsx`, `src/lib/hooks/useUltimasAtividades.tsx`.
- Testes: `src/lib/utils/resumoUtils.test.ts`, `src/app/useTelaInicial.test.ts`, `src/app/page.test.tsx`.

**Interfaces:**
- Produz:
  - `ItemResumo { id: number; tipo: TipoLancamento; descricao: string; categoria: string; valor: number; data: string; status: StatusLancamento }`.
  - `ResumoTelaInicial`:
    - `mes: string` (`YYYY-MM`);
    - `entradas` e `saidas`: `{ pago: number; quantidadePagos: number; pendente: number; total: number }`;
    - `maiorImpacto: { categoria: string; valor: number } | null`;
    - `aReceber: { valor: number; quantidade: number; emAtraso: number }` e `aPagar` com a mesma forma;
    - `mesAnterior: { entradas: number; saidas: number }`;
    - `proximosVencimentos: ItemResumo[]` (3);
    - `ultimasReceitas` e `ultimasDespesas: ItemResumo[]` (3 cada);
    - `ultimasAtividades: ItemResumo[]` (4, os dois tipos);
    - `seisMeses: { mes: string; entradas: number; saidas: number }[]` (6, do mais antigo ao atual).
  - `GET /api/resumo?hoje=YYYY-MM-DD` devolve `ResumoTelaInicial` (400 sem `hoje` válido, 401 sem sessão).
  - Em `resumoUtils.ts`:
    - `mesesAnteriores(mes: string, n: number): string[]`;
    - `variacaoPercentual(atual: number, anterior: number): number | null`, que devolve `null` quando `anterior === 0`;
    - `diasAte(data: string, hoje: string): number`;
    - `rotuloQuando(data: string, hoje: string): string`, que devolve "Hoje", "Ontem" ou "12 dez".
  - `useTelaInicial()` devolve `{ carregando: boolean; erro: boolean; resumo: ResumoTelaInicial | null; nome: string; hoje: string; mesNome: string; mesAnteriorNome: string; saldoMes: number; saldoPrevisto: number; variacaoEntradas: number | null; variacaoSaidas: number | null; diferencaSaldo: number | null; abrirNovo(tipo: TipoLancamento): void }`.

- [x] **Passo 1:** escrever os testes que falham:
  - `resumoUtils.test.ts`:
    - `mesesAnteriores("2026-01", 6)` = `["2025-08", "2025-09", "2025-10", "2025-11", "2025-12", "2026-01"]` (Foco 1);
    - `variacaoPercentual(112, 100)` = `12` e `variacaoPercentual(5, 0)` = `null`;
    - `rotuloQuando("2026-12-15", "2026-12-15")` = `"Hoje"`, `rotuloQuando("2026-12-14", "2026-12-15")` = `"Ontem"`, `rotuloQuando("2026-12-12", "2026-12-15")` = `"12 dez"`;
    - `diasAte("2026-12-14", "2026-12-15")` = `-1`.
  - `useTelaInicial.test.ts` (fetch mockado):
    - o pedido leva `hoje`;
    - saldo = 84320 − 61745.5 = 22574.5;
    - previsto = 22574.5 + 12400 − 9870 = 25104.5;
    - com tudo zerado, as variações são `null` e não há `NaN` (Foco 3);
    - quando `versao` muda, o resumo é buscado de novo.
  - `page.test.tsx`:
    - mostra "Olá, Larissa";
    - mostra "R$ 84.320,00" em Entradas e "R$ 22.574,50" no saldo;
    - mostra "maior impacto: Peças e insumos, R$ 23.480,00";
    - mostra "7 despesas pendentes · 1 vencida";
    - mostra "Internet · vencida";
    - os botões "Nova receita" e "Nova despesa" chamam `abrirNovo`;
    - uma descrição de 120 caracteres aparece cortada e com `title` igual ao texto inteiro (Foco 2);
    - com resumo vazio, mostra "Nenhuma receita ainda.", "Nenhuma despesa ainda." e "Nada pendente." (Foco 3).
- [x] **Passo 2:** `bun run test`. Esperado: FAIL.
- [x] **Passo 3:** implementar a rota com Drizzle (`sum`, `count`, `groupBy` e `case when status='pago'`), filtrando sempre `usuarioId` da sessão (`requireUser`) e `status != 'cancelado'`, com as regras da tabela de "Design › 4". "Últimas" = `data <= hoje`, ordenadas por `data desc, id desc`. Vencimentos = pendentes ordenados por `data asc`, limite 3.
- [x] **Passo 4:** implementar `useTelaInicial`, os componentes e a `page.tsx` conforme o mockup e "Design › 4", incluindo as decisões do builder (saldo negativo, carregando, erro, vazio, 2 por linha entre `lg` e `xl`). `rg "useResumoFinanceiro|useUltimasAtividades" src` vazio, e então os dois hooks são apagados.
- [x] **Passo 5:** `bun run test && bun run check-types && bun run lint`. Esperado: PASS. Conferir que o teste de `mesesAnteriores` falha com a virada de ano quebrada de propósito e volta a passar.

**Status: concluída (2026-12-02).** Desvios:
- O campo "Buscar em tudo…" do cabeçalho entra na Task 10, com o `CampoBusca`.
- Sem sessão, o hook não busca o resumo (mesmo guard do `useDespesa`).
- O número grande de Entradas e Saídas encolhe por container query quando não cabe (7 dígitos em 1024px), sem cortar.
- Decisões da Larissa (2026-12-02): "Últimos 6 meses" soma só o que foi pago/recebido, com tooltip por mês (mês, Entradas, Saídas e, depois do tracejado, Saldo; os dois últimos alinham à direita, como em `relatorios.html`); "· 0 vencidas" não aparece no A pagar quando nada venceu.
- Helpers de texto além dos 4 do brief em `resumoUtils.ts` (`moeda`, `textoPendentes`, `nomeDoMes`, `mesCurto`, `plural`, `centavos`).
- Fica para depois: carregando sem "—" nas listas e nos 6 meses; "hoje" não vira à meia-noite com a aba aberta; faltam testes do saldo negativo e da comparação com o mês anterior.

### Task 8: Tela inicial no celular e no tablet em pé

**Arquivos:**
- Criar: `src/app/_components/celular/` (`TopoSaldo.tsx`, `EntrouSaiu.tsx`, `FileiraTotais.tsx`, `VencimentosCelular.tsx`, `UltimasAtividades.tsx`).
- Modificar: `src/app/page.tsx` (computador em `lg:`, celular abaixo).
- Teste: `src/app/page.celular.test.tsx`.

**Interfaces:**
- Consome: `useTelaInicial()` (Task 7), sem campo novo.

- [x] **Passo 1:** escrever os testes que falham. A `page.tsx` troca as versões só por CSS (`lg:hidden` / `hidden lg:block`), então os testes renderizam os componentes de `_components/celular/` direto, com props vindas de um `useTelaInicial` falso:
  - `TopoSaldo` mostra "Seu caixa em dezembro" e "▲ R$ 6.310 a mais que em novembro";
  - com saldo negativo, o rótulo indica saldo negativo (texto com "−");
  - o círculo com as iniciais é um link para `/configuracao`;
  - a lupa abre a busca;
  - `EntrouSaiu` mostra "23 receitas · ▲ 12%" e o valor recebido;
  - `VencimentosCelular` não tem botão "Paguei" nem "Recebi" e tem o link "ver agenda" para `/calendario`;
  - `UltimasAtividades` mostra 4 itens misturados e o link "ver todas".
- [x] **Passo 2:** `bun run test`. Esperado: FAIL.
- [x] **Passo 3:** implementar conforme "Design › 4 › Celular e tablet em pé" e `celular.html` (tela inicial). Topo lima, ou coral `#ffd3c4` com saldo negativo. Fileira de cartões de `158px` com `overflow-x-auto` e `snap`. No tablet em pé (≥ 768px), largura máxima de `640px` centralizada.
- [x] **Passo 4:** `bun run test && bun run check-types`. Esperado: PASS.

**Status: concluída (2026-12-02).** Desvios:
- `LayoutContent.tsx` mudou: abaixo de 1024px o respiro de 14px fica dentro da área que rola, para o topo lima ir até a borda. Vale para todas as telas; nenhuma dependia do padding.
- A ilha ganhou a mesma largura máxima de 640px da tela no tablet em pé.
- A lupa do topo só aparece quando a página passar `onAbrirBusca`, o que acontece na Task 11.
- Textos que o mockup não define: "atrasou ontem" / "atrasou há N dias", "amanhã", "em N dias", "Nenhum lançamento ainda.", "Igual a {mês}". A fileira mostra reais arredondados, sem centavos.
- Componente a mais: `celular/IconeTipo.tsx`. Erro no topo: "Não foi possível carregar".
- Fica para depois: as margens negativas do topo e da fileira dependem do `p-3.5` do `LayoutContent`; alguma repetição com os componentes do computador; o fundo coral não foi visto na tela (o dev só tem saldo positivo).

### Task 9: Filtros de Receitas e Despesas pela URL

**Arquivos:**
- Criar: `src/lib/utils/filtrosUrl.ts`.
- Modificar: `src/app/receita/useReceita.ts`, `src/app/despesa/useDespesa.ts`, `src/app/receita/page.tsx`, `src/app/despesa/page.tsx` (`Suspense` em volta do conteúdo que usa `useSearchParams`).
- Teste: `src/lib/utils/filtrosUrl.test.ts`.

**Interfaces:**
- Produz:
  - `lerFiltrosUrl(p: URLSearchParams): { mes?: string; ano?: string; texto?: string; status?: StatusLancamento }`, que ignora valores inválidos (mês fora de `todos|1..12`, ano que não tem 4 dígitos, status desconhecido) e corta `texto` em 200;
  - `urlDaLista(tipo: TipoLancamento, f: { mes?: string; ano?: string; texto?: string; status?: StatusLancamento }): string`.

- [x] **Passo 1:** ler `node_modules/next/dist/docs/01-app/03-api-reference/04-functions/use-search-params.md` (seção Prerendering).
- [x] **Passo 2:** escrever os testes que falham:
  - `lerFiltrosUrl(new URLSearchParams("mes=12&ano=2026&texto=bosch&status=pendente"))` devolve os quatro campos;
  - `mes=13`, `ano=abc` e `status=x` são ignorados;
  - `urlDaLista("despesa", { mes: "todos", status: "pendente" })` = `"/despesa?mes=todos&status=pendente"`.
- [x] **Passo 3:** `bun run test`. Esperado: FAIL.
- [x] **Passo 4:** implementar. `useReceita`/`useDespesa` usam `lerFiltrosUrl(useSearchParams())` como valor inicial de mês, ano, busca e status (status da API convertido para o `StatusUI` de cada tela).
- [x] **Passo 5:** `bun run test && bun run check-types && bun run build`. Esperado: PASS e build sem o erro de `useSearchParams` fora de `Suspense`. No agent-browser, `/despesa?mes=todos&texto=bosch`: o filtro e a busca chegam preenchidos.

**Status: concluída (2026-12-02).** Desvios:
- Os filtros vivem em `src/lib/hooks/useFiltrosDaUrl.ts`, usado por `useReceita` e `useDespesa`. Ele começa pelos valores da URL e acompanha a URL quando ela muda com a tela aberta: a categoria volta para "todas" e a página para 1.
- O texto vindo da URL vale na hora, sem os 350 ms do debounce. O `useDebounce` passou a devolver também o setter imediato e saiu de `queryUtils.ts` para `src/lib/hooks/useDebounce.ts`.
- `apiToUiStatus` novo em `src/app/receita/utils.ts`. `mes=03` vira `3`. `Suspense` com `fallback={null}`.
- Fica para depois: clicar de novo no mesmo resultado não reaplica os filtros; a lista não cancela a requisição anterior quando a pessoa digita rápido (já era assim).

### Task 10: Busca global no computador

**Arquivos:**
- Criar: `src/lib/types/busca.types.ts`, `src/app/api/busca/route.ts`, `src/components/busca-global/BuscaProvider.tsx`, `src/lib/hooks/useResultadosBusca.ts`, `src/lib/hooks/useBusca.ts`, `src/components/busca-global/BuscaDialog.tsx`, `src/components/busca-global/CampoBusca.tsx`, `src/components/busca-global/Destaque.tsx`.
- Modificar: `src/app/layout.tsx`, `src/app/page.tsx` (campo no cabeçalho).
- Testes: `src/components/busca-global/BuscaDialog.test.tsx`, `src/lib/hooks/useResultadosBusca.test.ts`.

**Interfaces:**
- Consome: `ItemResumo`, `urlDaLista`, `useLancamento().abrirNovo`.
- Produz:
  - `ResultadoBusca { despesas: { itens: ItemResumo[]; total: number }; receitas: { itens: ItemResumo[]; total: number }; ultimos: ItemResumo[] }`;
  - `GET /api/busca?q=`: com `q` vazio, só `ultimos` (3); `q` com mais de 200 caracteres dá 400;
  - `useResultadosBusca(termo: string): { resultado: ResultadoBusca | null; carregando: boolean }`, com espera de 150 ms e `AbortController`;
  - `BuscaProvider` (em `components/busca-global/`) e `useBusca(): { abrir(): void }` (em `src/lib/hooks/useBusca.ts`, com o contexto que o provider importa, como em `useLancamento`); o provider escuta `Ctrl+K`/`Cmd+K`;
  - `CampoBusca()`, o gatilho "Buscar em tudo…" com `Ctrl K`;
  - `Destaque({ texto, termo })`, que marca o trecho sem considerar acento.

- [x] **Passo 1:** escrever os testes que falham:
  - `useResultadosBusca.test.ts`:
    - várias teclas seguidas geram um só `fetch` depois de 150 ms;
    - o pedido anterior é abortado;
    - `"%_*["` vai codificado na URL e não lança erro (Foco 4).
  - `BuscaDialog.test.tsx`:
    - `Ctrl+K` abre;
    - o campo tem `maxLength` 200;
    - com o campo vazio, mostra "Últimos lançamentos", "Ir para" e "Ações";
    - com resultados, mostra os grupos "Despesas · 2", "Receitas · 1", "Ir para" e "Ações", nessa ordem;
    - "pecas" destaca "Peças" num `<mark>`;
    - `Enter` num lançamento de despesa de `2026-12-14` chama `router.push("/despesa?mes=12&ano=2026&texto=Internet")`;
    - "Ver todas as despesas com “bosch”" leva para `/despesa?mes=todos&ano={ano corrente}&texto=bosch`;
    - "Nova receita" chama `abrirNovo("receita")`;
    - "Gerar relatório em PDF" leva para `/relatorio`;
    - sem resultado, mostra "Nada encontrado para «xyz».";
    - `Esc` fecha.
- [x] **Passo 2:** `bun run test`. Esperado: FAIL.
- [x] **Passo 3:** implementar a rota (`filtroTexto(q, descricao, observacoes)`, `usuarioId` da sessão, todos os status, igual às listas) e a UI conforme "Design › 5" e o mockup. `CommandDialog` de `640px`, `shouldFilter={false}`, até 4 por grupo, rodapé com ↑↓ / Enter / Esc. Montar `BuscaProvider` no `layout.tsx` e o `CampoBusca` no cabeçalho da tela inicial.
- [x] **Passo 4:** `bun run test && bun run check-types`. Esperado: PASS.

**Status: concluída (2026-12-02).** Desvios:
- Decisão da Larissa: a busca procura só no ano corrente (o cliente manda `ano` e `hoje`), para a contagem do grupo bater com o "Ver todas". Os "Últimos lançamentos" do campo vazio vão até hoje.
- Sem `CommandDialog`: o overlay preto dele não troca sem editar `ui/`. O diálogo é `Dialog` do Radix + `Command` (cmdk), como o `LancamentoModal`.
- Hook a mais: `src/lib/hooks/usePaletaBusca.ts` (grupos, destinos e regra; o diálogo só renderiza). `destinoDoItem` em `filtrosUrl.ts`.
- Lista única de telas: `src/lib/utils/telas.ts` (dados) e `src/components/navegacao/iconesTela.ts` (ícones), usada pela barra lateral e pela busca.
- O atalho ignora Shift/Alt e não abre por cima de outro diálogo. Enter num lançamento enquanto o resultado novo carrega é ignorado.
- Estado de erro fora do mockup: "Não foi possível buscar agora."
- Fica para depois: o item não ganha destaque quando o termo casa só na observação; o aviso do IntelliSense em `Destaque.tsx` (`rounded-[4px]` → `rounded-lg`) é falso: no tema `rounded-lg` vale 10px.

### Task 11: Busca em tela cheia no celular

**Arquivos:**
- Criar: `src/components/busca-global/BuscaTelaCheia.tsx`.
- Modificar: `src/components/busca-global/BuscaProvider.tsx`.
- Teste: `src/components/busca-global/BuscaTelaCheia.test.tsx`.

**Interfaces:**
- Consome: `useResultadosBusca`, `Destaque`, `urlDaLista` e o mesmo cálculo de destino da Task 10. Extrair `destinoDoItem(item: ItemResumo): string` para `src/lib/utils/filtrosUrl.ts` se a Task 10 o tiver deixado dentro do diálogo.

- [x] **Passo 1:** escrever os testes que falham:
  - com `definirTelaLarga(false)`, `abrir()` mostra a tela cheia com o botão "Voltar";
  - antes de digitar, mostra "Buscas rápidas" com "Vencidas" (leva a `/calendario`) e "Pendentes" (leva a `/despesa?mes=todos&status=pendente`) e "Ir para" com as cinco telas;
  - digitando, mostra os grupos "Telas", "Despesas" e "Receitas" com contagem;
  - o ✕ limpa o campo.
- [x] **Passo 2:** `bun run test`. Esperado: FAIL.
- [x] **Passo 3:** implementar conforme README "Celular › Busca" e "Design › 5".
- [x] **Passo 4:** `bun run test && bun run check-types`. Esperado: PASS.

**Status: concluída (2026-12-02).** Desvios:
- O `BuscaProvider` escolhe a versão pela largura congelada na abertura, como o de lançamento. A lupa do topo da home abre a tela cheia.
- As fábricas de opção das duas versões ficam em `src/lib/utils/opcoesBusca.ts`; os hooks só montam os grupos. `useBuscaTelaCheia` é o hook da tela cheia.
- Os campos do celular usam 16px (`text-base`), não os 15,5px/15px/14,5px do mockup, porque o iOS dá zoom ao focar campo menor. Vale para a busca, a folha de categoria e a tela cheia do lançamento (Task 5), com a altura de linha antiga mantida.
- Área de toque de 44px no ✕ e nos chips, sem mudar o desenho. `aria-live` anuncia a mudança dos resultados. "Ver todas" no fim de cada grupo, que o mockup do celular não tem. No tablet em pé a busca fica centralizada em 640px.
- Fica para depois: os campos do modal do computador (14,5px e 13,5px) dão zoom no iPad; o teclado do iOS não foi testado em aparelho; o grupo Telas pode anunciar duas vezes por busca.

### Task 12: Tamanhos de tela, revisão no Brave e fechamento

Inline, no main loop, com o dev server rodando no banco de dev (`bun db:seed` antes, se o dev estiver vazio).

- [x] **Passo 1:** com o agent-browser (`/dev-up-agent-browser`), percorrer `/`, a busca (vazia, com "bosch" e com "xyz"), o modal e a tela cheia de lançamento (nova, com 12 parcelas, edição), a ilha e a folha do **+**, a barra lateral e o modal de sair, `/receita` e `/despesa` vindos da busca, em 390×844, 768×1024, 1024×768, 1920×1080 e 1920×1200. Em cada combinação, conferir os critérios da seção "Antes de abrir o PR" do `CLAUDE.md` e anotar aqui o que falhou e como foi corrigido. Lançamento de teste com descrição de 120 caracteres e valor de R$ 1.250.000,00 (Foco 2).
- [x] **Passo 2:** corrigir o que falhou, rodar `bun run test && bun run check-types && bun run lint && bun run build` e repetir o passo 1 nas combinações afetadas.
- [x] **Passo 3:** revisão no Brave conforme o `CLAUDE.md` do projeto (computador, tablet e celular), comparando com `tela-inicial.html` e `celular.html`, lendo o console, com screenshots no relatório.
- [x] **Passo 4:** marcar `[x]` em `refatoracao-ui/PENDENCIAS.md` nos itens que este PR resolveu, com uma linha de como: totais novos, rodapé fixo nos modais, calendário de data única, seleção de categoria com busca, fontes, título da aba, nome inconsistente, exemplo da descrição na despesa, menu do celular. No `README.md` da refatoração, marcar "Tela inicial" como aplicada.
- [x] **Passo 5:** `requesting-code-review` sobre `git diff develop` mais os arquivos não rastreados. Parar antes de qualquer commit e reportar à Larissa.

**Status: concluída (2026-12-02), sem commit.** Desvios:
- Passo 1: a varredura usou o agent-browser direto (a skill `/dev-up-agent-browser` não existe). Deu 19 de 30 combinações ok; 1920×1080 e 1920×1200 limpos. Falhas: o R$ quebrava de linha em 1024; os filtros de `/receita` e `/despesa` estouravam em 768 e 1024; havia alvos de toque pequenos; o modal com 12 parcelas em 1024×768 mostrava só uma linha.
- Passo 2: o R$ passou a usar espaço não separável; os filtros quebram linha a partir de 768; os alvos de toque têm 44px; abaixo de 900px de altura o modal rola o corpo, com cabeçalho e rodapé fixos. Remedido no Brave em 390, 768 e 1024.
- Passo 3: no Brave, a janela não redimensiona sob o Hyprland. As larguras de 390, 768 e 1024 foram vistas em iframes. Também foram conferidos:
  - o Calendário atualiza depois de criar pelo **+**;
  - a folha dá lugar à tela cheia sem deixar a página travada;
  - o topo fica coral com saldo negativo em 390 e 768.
  O console ficou limpo. Desse passo saiu o "Ir para" do celular com as mesmas telas da ilha (`TELAS_CELULAR`).
- Passo 5: a revisão final da branch veio "With fixes", com 2 Important (`lerValor` com ponto decimal; Calendário e Relatório sem recarregar depois de salvar) e 4 Minor. Os 6 foram corrigidos e confirmados na re-revisão. Ao fechar: 176 de 176 testes; `check-types`, `lint`, `build` e o canonizador limpos.
- Ficou fora: o visual do Sair da barra lateral (adiado pela Larissa).
