# Refatoração de UI

Registro das decisões de design tomadas para o novo visual do sistema. Cada tela aprovada tem um mockup HTML nesta pasta e uma seção neste arquivo.

| Tela | Mockup | Situação |
|---|---|---|
| Tela inicial (Dashboard) | [`tela-inicial.html`](tela-inicial.html) | Aplicada (PR `feat/tela-inicial`, computador, tablet e celular) |
| Busca global | dentro de `tela-inicial.html` | Aplicada (PR `feat/tela-inicial`, Ctrl K e tela cheia no celular) |
| Receitas (lista e modal de nova receita) | [`receitas.html`](receitas.html) | Aplicada (PR `feat/receitas`, computador, tablet e celular) |
| Despesas (lista e modal de nova despesa) | [`despesas.html`](despesas.html) | Aplicada (PR `feat/despesas`, computador, tablet e celular) |
| Dicas | dentro de `receitas.html` e `despesas.html` | Aplicada (branch `chore/finalizacao`, computador, tablet e celular) |
| Relatórios (tela, calendário de período, PDF e carregamento) | [`relatorios.html`](relatorios.html) | Aplicada (PR `feat/relatorios`, computador, tablet e celular) |
| Calendário (visões, visualização e modais) | [`calendario.html`](calendario.html) | Aplicada (PR `feat/calendario`, computador, tablet e celular) |
| Configurações (categorias, partes do relatório, segurança) | [`configuracoes.html`](configuracoes.html) | Aplicada (PR `feat/configuracoes`, computador, tablet e celular; sem a criação de grupos) |
| Avisos de ok e erro (toast) e erros de preenchimento | [`avisos.html`](avisos.html) | Aprovado em mockup (opção A) |
| Modal de exclusão (um só para o sistema todo) | [`modais-de-exclusao.html`](modais-de-exclusao.html) | Aprovado em mockup |
| Login e cadastro | [`login.html`](login.html) | Aplicada (PR `feat/login`, computador, tablet e celular) |
| Celular: navegação, Tela inicial, Lançamentos, formulário, Agenda, Relatórios, Configurações, sair, busca e dar baixa | [`celular.html`](celular.html) | Aprovada em mockup |
| Modal de sair | [`modal-de-sair.html`](modal-de-sair.html) | Aplicado no computador (PR `feat/tela-inicial`) |
| Celular: login e cadastro | [`celular-login.html`](celular-login.html) | Aplicada (PR `feat/login`, computador, tablet e celular) |
| Marca (nome, ícone e logo) | [`marca.html`](marca.html) | Ícone e as três versões do logo aprovados |
| Investimentos (dinheiro guardado: faixa no Início, painel, modais e Configurações) | [`investimentos.html`](investimentos.html) | Aprovado em mockup, computador e celular (19/12/2026) |

O que ficou em aberto está em [`PENDENCIAS.md`](PENDENCIAS.md). O estilo de desenho da planta do login e do ícone está em [`ILUSTRACAO.md`](ILUSTRACAO.md).

Para ver um mockup, abra o arquivo `.html` no navegador. A barra preta no topo é só do mockup: traz as abas e uma dica do que testar. Os dados são fictícios e as fontes vêm do Google Fonts (precisa de internet).

## Objetivo

O visual atual está ultrapassado e pesado. O novo deve ser moderno, leve e dar prazer de usar: cuidar das finanças não pode ser chato.

## Regras que valem para todas as telas

- **Nada é removido.** Toda ferramenta que existe hoje continua existindo, com funcionamento igual ou melhor. Quem usa já está acostumado. Antes de redesenhar uma tela, listar cada campo, opção e ação que ela tem hoje (lendo o código) e conferir a lista contra o mockup. A regra é acrescentar o que ajuda, nunca tirar o que já é usado.
- **Só modo claro.**
- **Fundo nunca branco puro.** Tom gelo, com pontilhado.
- **Sem preto.** O tom escuro é um azul-acinzentado; blocos e barra lateral pretos foram rejeitados por pesarem.
- **Barra lateral sempre presente** (menu no topo foi rejeitado).
- **Nunca destacar um item com faixa ou borda lateral de outra cor.** Estado (vencido, atrasado, alerta) se mostra com um selo "!" dentro do item, texto de status colorido ou pílula de status.
- Minimalista, mas não vazio: a primeira rodada foi rejeitada por ter espaço em branco demais e a segunda por parecer um painel de gestão padrão e pesado.

## Linguagem visual

Blocos grandes de cor com cantos bem arredondados, números grandes e pouco contorno.

### Cores

| Uso | Valor |
|---|---|
| Fundo da página | `#eaeef3` com pontilhado `radial-gradient(#c3ccd8 1.1px, transparent 1.1px)` a cada `22px` |
| Bloco neutro (cartões, barra lateral) | `#f4f7fa`, com contorno `1px #dbe2ea` |
| Texto e botões escuros | `#2b3648` |
| Texto secundário | `#6b7688` |
| Entradas (bloco) | `#d9f99d` |
| Entradas (barras de gráfico) | `#9fd43c` |
| Saídas (bloco) | `#ffd3c4` |
| Saídas (barras de gráfico) | `#ff9f85` |
| Vencido | `#ff8f73` (selo da data) |
| Linha divisória | `#dfe4ea`, tracejada `2px` |
| Destaque do termo buscado | `#fde68a` |

Lima = entra, coral = sai. Essa dupla é o código de cor do sistema inteiro.

### Tipografia

- Títulos e números: **Bricolage Grotesque** 800, com `letter-spacing` negativo.
- Texto: **Figtree** 500–800.
- Rótulos de bloco: Figtree 800, `11.5px`, maiúsculas, `letter-spacing: .07em`, opacidade 70%.
- Valores em dinheiro sempre com `font-variant-numeric: tabular-nums`.

### Formas

- Blocos: raio `26px`, padding `20px 22px`.
- Botões, item ativo do menu e campo de busca: formato pílula (`border-radius: 99px`).
- Ícones de linha em quadrado de `36px` com raio `12px`.
- Espaço entre blocos: `14px`.

## Tela inicial

Layout "Balança": entradas de um lado, saídas do outro, saldo no meio.

```
┌────────┐  Olá, {nome} (Dezembro de 2026)                     [ Buscar em tudo…  Ctrl K ]
│ menu   │  ┌─ ENTRADAS DO MÊS (lima) ──┐ (SALDO DO MÊS) ┌── SAÍDAS DO MÊS (coral) ─┐
│ Início │  │ R$ total · N receitas     │               │ R$ total · N despesas     │
│ Receit.│  │ 3 últimas receitas        │               │ maior impacto: categoria  │
│ Despes.│  │ [+ Nova receita]          │               │ 3 últimas despesas        │
│ Relat. │  └───────────────────────────┘               │        [+ Nova despesa]   │
│ Calend.│  ┌ A RECEBER ┐┌ A PAGAR ┐┌ SALDO PREVISTO ┐┌ EM RELAÇÃO AO MÊS ANT. ┐   │
│        │  └───────────┘└─────────┘└────────────────┘└─────────────────────┘
│ usuário│  ┌ Próximos vencimentos (3) ───────────┐┌ Últimos 6 meses ─────┐
└────────┘  └─────────────────────────────────────┘└──────────────────────┘
```

### O que já existe hoje e continua

| Hoje | Na tela nova |
|---|---|
| Saudação "Olá {nome}" e subtítulo | Cabeçalho |
| Botões Nova receita e Nova despesa (abrem os modais) | Um em cada lado da balança |
| Card Entradas do Mês | Bloco lima |
| Card Saídas do Mês | Bloco coral |
| Card Categoria de Maior Impacto | Linha "maior impacto: {categoria}, {valor}" no bloco coral |
| Últimas Atividades (lista única misturada) | Duas listas: 3 últimas receitas e 3 últimas despesas |
| Menu: Dashboard, Receitas, Despesas, Relatórios, Calendário | Barra lateral sempre aberta, com nomes; "Dashboard" passa a se chamar "Início" |
| Configurações e Sair no menu do usuário | Rodapé da barra lateral |

Atenção: separar as últimas atividades em duas listas muda um hábito. Hoje a lista é uma só, em ordem de data.

### O que é novo

Tudo é calculado a partir do que já está no banco (`valor`, `data`, `categoria`, `status` de `receita` e `despesa`). Não exige cadastro novo.

| Bloco | Cálculo |
|---|---|
| Saldo do mês | entradas do mês − saídas do mês |
| A receber | soma e quantidade das receitas com status `pendente` |
| A pagar | soma e quantidade das despesas com status `pendente`, indicando quantas estão vencidas |
| Saldo previsto | saldo do mês + a receber − a pagar |
| Em relação ao mês anterior | variação percentual de entradas e de saídas, e diferença em reais do saldo |
| Próximos vencimentos | as 3 despesas pendentes mais próximas, vencidas primeiro |
| Últimos 6 meses | total de entradas e de saídas por mês |

Decidido em 09/12/2026 (opção F do mockup): o mês aparece num selo "Dezembro de 2026" ao lado da saudação, no lugar da frase "Visão geral do seu fluxo de caixa em…". Nos cartões A receber, A pagar e Saldo previsto o valor fica maior, as contagens viram selos ("5 pendentes" em lima, "7 pendentes" neutro, "1 vencida" em coral), o saldo previsto negativo fica em vermelho e ganha uma barra fina "a receber × a pagar". No celular, a fileira de cartões segue o mesmo padrão de selos e barra.

## Receitas

Mockup: [`receitas.html`](receitas.html), com duas abas: a tela e o modal de nova receita. A cor da tela é o lima das entradas.

```
┌────────┐  Receitas  [‹ Dezembro 2026 ▾ ›]   [ Buscar em tudo… Ctrl K ] [Dicas 4] [+ Nova receita]
│ menu   │  ┌ RECEITAS DO MÊS (lima) ─────┐┌ Por categoria ────┐┌ COMPARAÇÃO ─────────┐
│        │  │ R$ total                    ││ categorias em     ││ + R$ · ▲ %          │
│        │  │ ▓▓▓▓▓▓▓▓▓░░ recebido/a rec. ││ barras            ││ barras de 6 meses   │
│        │  │ N receitas · média          │└───────────────────┘└─────────────────────┘
│        │  └─────────────────────────────┘
│        │  [ busca ] [Todos|Recebido|Pendente|Cancelado] [categoria] [ordem] [10 por página]
│        │  ( ! 2 receitas atrasadas · R$ … ───────────────────────────── [Ver atrasadas] )
│        │  HOJE · 5 receitas ───────────────────────────────────────────   R$
│        │  ┌ Hoje  15 dez · 5 receitas ─────────────────────────────────   R$ ┐
│        │  │ ↗ descrição [parcela 1/2] [categoria]   [status]    R$  [Recebi] ✎ 🗑 │
│        │  └──────────────────────────────────────────────────────────────────┘
│        │  PRÓXIMAS · 2 receitas ────────────────────────────────────────   R$
│        │  ANTERIORES · 4 receitas ──────────────────────────────────────   R$
└────────┘  N receita(s) encontrada(s) · Página 1 de 3            [Anterior] [Próxima]
```

### O que já existe hoje e continua

| Hoje | Na tela nova |
|---|---|
| Título "Receitas" e botão Nova Receita | Cabeçalho; o botão abre o modal |
| Card com o total de receitas do mês (ou filtradas) | Bloco lima "Receitas do mês" |
| Card de média ("Valor médio") | Linha "Média por receita" no bloco lima |
| Card "Categoria com Maior Receita" | Primeiro item do bloco "Receitas por categoria" |
| Busca por descrição ou observação (sem acento, até 200 caracteres) | Campo de busca na barra de filtros |
| Filtro de categoria ("Todas as categorias" + lista) | Seleção na barra de filtros |
| Filtro de status: todos, Recebido, Pendente, Cancelado | Botões lado a lado, cada um com a contagem |
| Itens por página: 5, 10, 20, 50 | Seleção na barra de filtros; padrão 10 |
| Filtro de mês (com "Todos os meses") e de ano | Seletor de período ao lado do título (ver abaixo) |
| Lista com descrição, categoria, data, observação, valor e status | Linhas agrupadas por dia |
| Editar e excluir em cada linha | Ícones de lápis e lixeira em cada linha |
| "N receita(s) encontrada(s)", Página X de Y, Anterior e Próxima | Rodapé da lista |

### Blocos do topo

| Bloco | Conteúdo | Situação |
|---|---|---|
| Receitas do mês | Total do período; barra "já recebido × ainda a receber"; quantidade de receitas; média por receita | Total e média já existem; a barra é nova |
| Receitas por categoria | As 5 maiores categorias de receita em barras, da maior para a menor, com o valor, sem nota embaixo (decidido em 04/12/2026, para a lista não crescer com muitas categorias; as outras ficam no filtro de categoria). Clicar numa categoria filtra a lista por ela | Novo |
| Comparação com o mês anterior | Diferença em reais e em percentual do recebido contra o mês anterior, e barras com o recebido dos últimos 6 meses (mês atual destacado) | Novo |

- **Já recebido** = soma das receitas do período com status `pago`. **Ainda a receber** = soma das com status `pendente`.
- **Canceladas não contam** em nenhum total, subtotal ou contagem; aparecem na lista, com o ícone cinza.
- **Enquanto carrega** (troca de filtro, busca, período), os blocos e a lista mantêm a altura que tinham e mostram o Skeleton do shadcn no formato do conteúdo (barra no lugar dos valores, linhas no lugar da lista), para a tela não piscar.
- Um bloco fixo de "Atrasadas" no topo foi descartado: quem nunca tem atrasadas ficaria com um bloco sempre vazio. Atrasadas aparecem como aviso acima da lista.

### Seletor de período

Fica ao lado do título, em formato pílula: seta para o mês anterior, o período atual e seta para o mês seguinte. Clicar no período abre uma caixa com:

- **Ano** no topo, separado do mês, com setas para voltar e avançar.
- **Os 12 meses** numa grade de 4 colunas, todos visíveis de uma vez. O mês selecionado fica em lima. Um clique escolhe o mês e fecha a caixa.
- **Ano inteiro**: seleciona os 12 meses do ano que está no topo. O título vira "Ano de 2026". Equivale ao "Todos os meses" de hoje.
- **Selecionar período**: ao ligar, o primeiro clique marca o mês inicial e o segundo o mês final. As pontas ficam em lima e os meses do meio em lima claro. Uma dica na caixa diz "Clique no mês inicial e depois no final" e, depois do primeiro clique, "Agora clique no mês final". Dá para trocar o ano entre os dois cliques e fazer um período entre anos.
- **Texto do título:** "Dezembro 2026" para um mês; "Jan – Mar 2026" para período no mesmo ano; "Nov 2025 – Fev 2026" entre anos.

Descartados: lista corrida de meses (obrigava a rolar ou clicar várias vezes para chegar em janeiro) e o botão "Todo o período".

### Barra de filtros

Fica num bloco próprio, acima da lista, nesta ordem: busca, status, categoria, ordem, itens por página.

**Ordem** é nova e tem três opções:

| Opção | Como a lista aparece |
|---|---|
| Hoje primeiro (padrão) | Três blocos: Hoje, Próximas, Anteriores |
| Mais novas primeiro | Sequência única, da data mais nova para a mais antiga (é a ordem do sistema hoje) |
| Mais antigas primeiro | Sequência única, da data mais antiga para a mais nova |

### Lista

- **Três blocos na ordem padrão:**
  1. **Hoje**: as receitas com a data de hoje.
  2. **Próximas**: datas futuras, da mais perto para a mais longe.
  3. **Anteriores**: datas passadas, da mais recente para a mais antiga.
- Cada bloco tem um título com a quantidade de receitas e o total. Assim, um mês com muitas receitas futuras nunca esconde o dia de hoje.
- **Dentro de cada bloco, um cartão por dia**, com espaço entre os cartões. O cabeçalho do cartão mostra o dia ("Hoje", "Ontem" ou a data), um complemento ("15 dez · 5 receitas", "em 5 dias") e o subtotal do dia à direita.
- **Cada linha mostra:** ícone, descrição, selo "parcela 2/3" quando for parcelada, selo da categoria, observação sempre na linha de baixo do nome quando houver (cortada com reticências em até `800px`, texto inteiro no `title`), status, valor e ações. As linhas de um mesmo dia são separadas por tracejado.
- **Status em pílula:** Recebido (lima), Pendente (amarelo `#fff1a8`), Atrasada (âmbar `#ffd75e`; quando é de outro mês, "Atrasada · nov"), Cancelado.
- **Atrasada** é só um jeito de exibir: receita com status `pendente` e data anterior a hoje. No banco ela continua `pendente`.
- **Ações por linha:** editar e excluir (como hoje), mais o botão **Recebi** nas linhas pendentes ou atrasadas. O botão é uma pílula lima, da mesma altura dos outros ícones.
- **Recebi** abre a mesma confirmação do celular ("Marcar como recebida?", com a data do recebimento, que pode ser trocada); ao confirmar, aparece o aviso com "Desfazer", que devolve status e data como estavam.
- **Excluir** abre o modal de exclusão (ver "Modal de exclusão").
- **Aviso de atrasadas:** faixa amarela em formato pílula acima da lista, com a quantidade, os meses, o total e o botão "Ver atrasadas", que filtra a lista. Conta todas as pendentes com data anterior a hoje, de qualquer mês, não só as do período. Só aparece quando existe alguma atrasada.
- **Paginação:** 10 por página por padrão. A contagem segue a ordem em que as linhas aparecem (Hoje, Próximas, Anteriores).
- **Rodapé:** "N receitas encontradas · R$ total" com os filtros aplicados, a página e os botões Anterior e Próxima.

Descartados na lista: botão de duplicar receita; faixa recolhida "Datas futuras"; lista única sem separação entre os dias.

### Modal de nova receita

Uma coluna só, largura `540px`, sobre o fundo escurecido e desfocado. Os campos e regras são os de hoje; muda a apresentação.

| Campo | Como aparece | Regra |
|---|---|---|
| Valor * | Campo grande em bloco lima, no topo | Obrigatório, maior que zero |
| Descrição * | Campo de texto | Obrigatório |
| Categoria * | **Seleção** com campo de busca dentro (sem acento). Não pode virar botões: há usuários com mais de 30 categorias | Obrigatório; lista só as categorias ativas de natureza receita |
| Data * | Campo de data, ao lado da categoria | Obrigatório; começa em hoje |
| Status | Três botões lado a lado: Recebido, Pendente, Cancelado | Começa em Pendente |
| Observações | Abre ao clicar em "+ Observação" | Opcional |
| Parcelas | Abre ao clicar em "+ Parcelar" | Ver abaixo |

**Parcelas** (mesma lógica de hoje):

- Campo "Número de parcelas", de 1 a 60.
- A lista gerada divide o valor igualmente e coloca uma parcela por mês a partir da data escolhida.
- **Cada parcela tem data e valor editáveis.** Isso é obrigatório: nem sempre as parcelas vencem no mesmo dia do mês (30, 60, 90, 120 dias).
- Continuam valendo as regras atuais: só dá para parcelar depois de preencher os campos obrigatórios, o status é obrigatório quando há parcelas, e cada parcela é salva como uma receita com "(n/N)" no fim da descrição.

**Rodapé:** "Cancelar" à esquerda e "Adicionar receita" à direita. O rodapé deve ficar fixo; com muitas parcelas, só a lista de parcelas rola (no mockup o modal inteiro rola e o rodapé sai da tela).

**Fechar:** botão ✕, "Cancelar", `Esc` ou clique fora.

**Edição:** usa o mesmo modal, com o título "Editar receita" e os campos preenchidos.

Descartados no modal: categoria e data em botões de um clique; modal em duas colunas; sugestões de descrições já usadas; resumo ao vivo ("as entradas vão para X"); botão "Salvar e adicionar outra"; atalhos "Mensal" e "A cada 30 dias" nas parcelas; tirar o status Cancelado da criação.

A busca dentro da seleção de categoria é a única novidade do modal.

## Despesas

Mockup: [`despesas.html`](despesas.html), com duas abas: a tela e o modal de nova despesa. É a tela mais usada do sistema.

A estrutura é a mesma de Receitas, com tudo o que está descrito lá: seletor de período, barra de filtros, as três opções de ordem, lista em três blocos com um cartão por dia, paginação e modal. Esta seção registra só o que muda. Na tela e no modal de hoje, despesa e receita têm os mesmos campos e regras (conferido em `despesaModal.tsx` contra `receitaModal.tsx`).

### O que muda em relação a Receitas

| Item | Receitas | Despesas |
|---|---|---|
| Cor da tela | Lima | Coral (`#ffd3c4` nos blocos, `#ff9f85` nas barras) |
| Ícone da linha | Seta para cima, quadrado lima | Seta para baixo, quadrado coral |
| Sinal do valor | Nenhum: `R$` (decidido em 04/12/2026, nas linhas, subtotais, confirmação de baixa e exclusão; a seta do ícone já diz o tipo) | Nenhum: `R$` |
| Status | Recebido, Pendente, Cancelado | Pago, Pendente, Cancelado |
| Pendente com data passada | "Atrasada" | "Vencida" |
| Botão de um clique | "Recebi" | "Paguei" |
| Bloco do total | "Receitas do mês": já recebido × ainda a receber | "Despesas do mês": já pago × ainda a pagar |
| Bloco de categorias | "Receitas por categoria" | "Despesas por categoria" |
| Botão do cabeçalho e do modal | Nova receita / Adicionar receita | Nova despesa / Adicionar despesa |
| Bloco do valor no modal | Lima | Coral |
| Texto de ajuda das observações | "Informações adicionais (opcional)" | "Informações adicionais sobre a despesa..." |

O selo "Pago" continua em lima e o botão "Paguei" também: lima é a cor de "resolvido" nas duas telas. O item ativo do menu, o mês selecionado e os botões de filtro seguem as mesmas cores de Receitas.

### O que já existe hoje e continua

| Hoje | Na tela nova |
|---|---|
| Título "Despesas" e botão Nova Despesa | Cabeçalho; o botão abre o modal |
| Card "Categoria com Maior Despesa" | Primeiro item do bloco "Despesas por categoria" |
| Card com o total de despesas do mês (ou filtradas) | Bloco coral "Despesas do mês" |
| Card de média por transação | Linha "Média por despesa" no bloco coral |
| Busca, filtro de categoria, filtro de status (todos, pago, pendente, cancelado), itens por página (5, 10, 20, 50), mês e ano | Iguais aos de Receitas |
| Lista com descrição, categoria, data, observação, valor e status; editar e excluir | Linhas agrupadas por dia, com os mesmos dados e ações |
| Paginação com Anterior e Próxima | Rodapé da lista |

### O que é novo só em Despesas

- **Seta por categoria** no bloco "Despesas por categoria". A seta compara o total da categoria (pago + pendente, a mesma base das barras) com o do período anterior de mesmo tamanho. Mostra ▲ em coral quando sobe e ▼ em lima quando cai. Se o percentual arredondado der 0%, mostra "igual". Se o valor anterior for zero, mostra "—".
- **Aviso de vencidas** acima da lista, só quando há despesas vencidas. No computador, mostra a quantidade, os meses, o total e o botão "Ver vencidas". As que vencem nos próximos 7 dias não entram no aviso (decidido em 04/12/2026). No celular, mostra apenas a quantidade de vencidas e o botão "Ver". Vencida é a despesa pendente com data anterior a hoje, de qualquer mês.
- **Comparação com o mês anterior** ("Comparação com o período anterior" quando são vários meses). Compara só o valor pago com o do período anterior de mesmo tamanho e mostra as barras dos últimos 6 meses de pagamentos, com o último mês do período destacado. O selo de percentual fica em coral quando o valor pago sobe e em lima quando cai. Se o valor pago no período anterior for zero, o bloco mostra "—" no lugar da diferença.

Descartados em Despesas: faixa fixa "ainda não lançadas este mês" acima da lista (virou uma dica, ver abaixo), "73% das entradas do mês" dentro do bloco do total (virou uma dica) e marcar várias despesas pendentes para pagar todas de uma vez.

## Calendário

Mockup: [`calendario.html`](calendario.html). É a tela que os usuários mais usam, e o redesenho parte disso: o calendário ocupa a tela e dá para resolver as contas sem sair dele.

No mockup, o dia 22 tem 6 despesas e 2 receitas, para testar um dia cheio. Para selecionar um dia cheio, clique no número do dia.

```
┌────────┐  Calendário [‹ Dezembro 2026 ›] [Hoje] [Mês|Semana|Lista]   [ Buscar em tudo… ]
│ menu   │  ┌ VENCIDAS ┐┌ PRÓXIMAS (7 DIAS) ┐┌ TOTAL DO MÊS ┐┌ A RECEBER NO MÊS ┐
│        │  └──────────┘└───────────────────┘└──────────────┘└──────────────────┘
│        │  ┌ dom seg ter qua qui sex sáb ─────────────┐┌ [Dia selecionado|Todas as pendentes] ┐
│        │  │ 29  30   1   2   3   4   5               ││ 15 de dezembro · hoje                 │
│        │  │  6   7   8   9  10  11  12               ││ [A pagar R$] [A receber R$]           │
│        │  │ 13  14 (15) 16  17  18  19               ││ • conta ............ − R$   [Paguei]  │
│        │  │ 20  21  22  23  24  25  26               ││ • conta ............ + R$   [Recebi]  │
│        │  │ 27  28  29  30  31   1   2               ││ [+ Adicionar despesa][+ Adicionar…]   │
└────────┘  └──────────────────────────────────────────┘└───────────────────────────────────────┘
```

### O que já existe hoje e continua

| Hoje | Na tela nova |
|---|---|
| Título "Calendário de Vencimentos" | Título "Calendário" |
| Card Despesas Vencidas ("Requer atenção imediata") | Bloco coral no topo |
| Card Próximas (7 dias) | Bloco amarelo no topo |
| Card Total de Despesas do Mês (pendentes do mês atual) | Bloco neutro no topo |
| Calendário com despesas pendentes e receitas pendentes | Mesmos dados: despesa em coral, receita em lima. As pagas e recebidas também aparecem, apagadas (ver "Contas pagas e recebidas") |
| Visões Mês, Semana, Dia e Lista | Mês, Semana e Lista, em botões lado a lado ao lado do título. A visão Dia saiu (decisão de 07/12/2026): o dia é visto no painel "Dia selecionado" |
| Setas de anterior e próximo, botão Hoje | Pílula com setas e botão "Hoje" |
| "+ mais" quando o dia tem muitas contas | Resumo por tipo (ver "Dia cheio") |
| Clicar numa conta abre uma caixa com tipo, título, data, categoria, status, valor e observações | Abre a visualização (ver abaixo), com os mesmos dados |
| Filtro: Todas Pendentes, Vencidas, Próximas (7 dias), Futuras (+ de 7 dias) | Na aba "Todas as pendentes" do painel lateral |
| Lista "Despesas Pendentes", 5 por página, com "N dias", "Hoje" ou "N dias atraso" | Na aba "Todas as pendentes" do painel lateral |

### O que é novo

- **Bloco "Falta receber no mês"** no topo: total e quantidade de receitas pendentes, e quantas estão atrasadas. O bloco neutro se chama "Falta pagar no mês" (decisão de 17/12/2026: os totais dizem que somam só o que falta).
- **Painel do dia selecionado**, ao lado do calendário: data, dia da semana, o que falta pagar e receber no dia, e as contas do dia.
- **"Paguei" e "Recebi"** em cada conta, para dar baixa sem sair do Calendário, com confirmação (ver "Dar baixa").
- **"Adicionar despesa" e "Adicionar receita"** (no mockup, "Despesa neste dia" e "Receita neste dia"; renomeados em 07/12/2026): abrem o modal de cadastro com a data já preenchida com o dia selecionado. No mockup o campo de data fica destacado e com o selo "já preenchida".
- **"Editar"** a partir da visualização da conta.

### Cabeçalho

Título, pílula de período com setas, botão "Hoje", botões das visões (Mês, Semana e Lista) e a busca global.

| Visão | Texto do período | O que as setas fazem |
|---|---|---|
| Mês | "Dezembro 2026" | Mês anterior e seguinte |
| Semana | "13 – 19 dez 2026" | Uma semana |
| Lista | "Dezembro 2026" | Mês anterior e seguinte |

"Hoje" volta para o dia atual em qualquer visão. No mockup, as setas não trocam de mês (só há dados de dezembro).

### Visão Mês

- Grade de 7 colunas, de domingo a sábado, com os dias do mês anterior e do seguinte esmaecidos.
- **Todos os dias têm a mesma altura, com ou sem contas.** O calendário nunca muda de tamanho. Decisão de 07/12/2026: de 1280px para cima, o calendário vai até o pé da tela e fica nessa altura; as semanas dividem a altura (mínimo de `84px` por dia, e o que não cabe rola dentro do calendário). Na Semana, as colunas esticam até o pé; na Lista, a lista rola dentro do calendário. Abaixo de 1280px, os dias têm `98px` e a Semana `430px`, como no mockup.
- Cada conta é uma etiqueta: o valor primeiro, em negrito, e depois o nome, cortado com reticências.
- **Entrada e saída têm o mesmo tamanho de texto.** Só a cor distingue: coral para despesa, lima para receita.
- Hoje: número do dia numa pílula escura. Dia selecionado: contorno escuro.
- Clicar no dia seleciona e atualiza o painel lateral. Clicar numa etiqueta abre a visualização da conta.

**Dia cheio:** o tipo com até 2 contas mostra as etiquetas de cada conta; o tipo com 3 ou mais vira um resumo, como a etiqueta coral "4.495 6 despesas" ou a lima "1.140 3 receitas", com o total e a quantidade. A célula mostra no máximo 3 etiquetas: com 2 de cada tipo, o tipo com mais contas (no empate, as despesas) também vira resumo (decisão de 07/12/2026). Clicar num resumo abre uma caixa, igual à da conta, com as contas daquele tipo no dia; clicar numa delas abre a conta. O resumo de despesas fica em coral forte (`#ff8f73`) quando alguma do dia está vencida, e o de receitas em âmbar (`#ffd75e`) quando alguma está atrasada (decisão de 07/12/2026). As pendentes têm prioridade nas 3 vagas; as que sobram vão para as pagas e recebidas (ver "Contas pagas e recebidas").

### Visão Semana

- Sete colunas, uma por dia, todas com a mesma altura (`430px`).
- Topo da coluna: dia da semana e número grande. Hoje fica numa pílula escura; o dia selecionado tem contorno.
- **Cada conta mostra só o nome e o valor** (sem categoria). O nome fica numa linha, cortado com reticências; o valor embaixo, com sinal e sem "R$".
- Rodapé fixo da coluna: "falta pagar" e "falta receber" do dia.
- **Dia cheio:** as contas rolam dentro da coluna; o rodapé não sai do lugar. No mockup cabem 5 contas antes de rolar.
- O painel lateral é o mesmo da visão Mês.
- Não há grade de horas. Hoje as visões Semana e Dia mostram das 8h às 19h, mas as contas não têm horário e ficam todas na faixa "todo dia".

### Visão Dia

Saiu (decisão de 07/12/2026). O mockup tem uma visão Dia, com o dia na área principal e um mês pequeno no lugar do painel; o painel "Dia selecionado" já mostra o mesmo conteúdo ao lado do Mês, da Semana e da Lista.

### Visão Lista

- Todas as contas do mês em sequência, agrupadas por dia: as pendentes e, depois delas, as pagas, apagadas.
- Cabeçalho de cada dia: data, dia da semana ("· hoje" quando for o caso) e, à direita, "falta pagar" e "falta receber" do dia.
- Cada linha: ícone do tipo, nome, categoria e prazo, valor e botão "Paguei" ou "Recebi".
- O painel lateral é o mesmo da visão Mês.

### Painel lateral

Duas abas:

- **Dia selecionado:** data, dia da semana, "Falta pagar" e "Falta receber", as contas do dia e os dois botões de lançar. Sem contas: "Nada pendente neste dia." Com mais de 3 contas, aparece "8 contas neste dia · role para ver todas", a lista rola por dentro (altura máxima `300px`) e os botões de lançar ficam sempre visíveis.
- **Todas as pendentes:** o filtro de hoje (Todas pendentes, Vencidas, Próximas (7 dias), Futuras (+ de 7 dias)) em botões, a lista de despesas pendentes com 5 por página e "Mostrando 1 a 5 de 8 itens".

### Conta vencida ou atrasada

Despesa pendente com data passada é "Vencida"; receita é "Atrasada". O atraso se mostra pela cor, sem ícone e sem faixa lateral.

| Situação | Cor da etiqueta (mês e semana) | Bolinha nas linhas |
|---|---|---|
| Despesa a pagar | Coral `#ffd3c4` | `#ff9f85` |
| Receita a receber | Lima `#d9f99d` | `#9fd43c` |
| Despesa vencida | Coral forte `#ff8f73` | `#ff5a36` |
| Receita atrasada | Âmbar `#ffd75e` | `#f2b600` |

- Embaixo da grade do mês há uma legenda com as quatro cores.
- Na visão Semana, o item em atraso mostra também a palavra "vencida" ou "atrasada" embaixo do valor.
- Nas linhas (Lista e painel), o prazo vira "Vencida · 1 dia de atraso" em vermelho-tijolo (`#c2412d`).
- A receita atrasada é âmbar, e não um verde mais forte, porque verde forte passaria a ideia de "tudo certo".
- Descartados: faixa lateral vermelha na etiqueta; selo "!" em círculo escuro antes do nome.

### Contas pagas e recebidas

Decisão de 17/12/2026: o calendário mostra também as contas já pagas e recebidas, para ver o que aconteceu em cada dia. As canceladas continuam fora.

- Ficam apagadas, na cor do tipo bem clara e com o texto esmaecido, e sempre depois das pendentes do dia.
- Não entram em nenhum total: os blocos do topo, o painel e os rodapés mostram só o que falta pagar e receber, e dizem isso no rótulo ("Falta pagar", "Falta receber").
- **Visão Mês:** pagas e recebidas são dois grupos separados, com a regra das pendentes: até 2 aparecem uma a uma, com valor e nome; com 3 ou mais o grupo vira um resumo, como "✓ 7 pagas" ou "✓ 3 recebidas", que abre uma caixa com as contas do grupo. As 3 vagas da célula vão primeiro para as pendentes, depois para as pagas e por último para as recebidas; o que não cabe aparece só no painel do dia (decisão de 17/12/2026).
- **Semana, Lista e painel do dia:** cada conta paga aparece na sua linha. Na Lista e no painel, com o selo "Paga" ou "Recebida" no lugar do botão de baixa; na Semana, com a palavra "paga" ou "recebida" embaixo do valor.
- **Visualização:** só leitura. Mostra a data, a categoria, o status "Paga" ou "Recebida" e as observações, sem "Editar" e sem baixa. Para mudar, a pessoa vai em Receitas ou Despesas.
- **Celular:** a célula da Agenda cabe 2 etiquetas: depois das pendentes, "✓ 7" apagado em coral para as pagas e "✓ 3" apagado em lima para as recebidas, quando sobra vaga. A folha do dia lista as pagas no fim, esmaecidas, e a folha da conta paga só tem "Fechar".
- A legenda ganha "despesa paga" e "receita recebida".

### Clicar numa conta: visualização

Clicar numa conta em qualquer visão abre primeiro uma caixa só de leitura (largura `460px`), sobre o fundo desfocado:

- selo do tipo (Despesa ou Receita), na cor do tipo;
- nome da conta;
- valor em destaque, em bloco coral ou lima, com o sinal;
- Data (com o prazo: "1 dia de atraso", "hoje", "em 2 dias"), Categoria, Status e Observações, uma por linha;
- rodapé com três botões: "Fechar" à esquerda; "Editar" (neutro, com ícone de lápis) e "Paguei" ou "Recebi" (verde, com ícone de confirmação) à direita. "Paguei" e "Recebi" fecham a visualização e abrem a confirmação de baixa (ver "Dar baixa").

"Editar" fecha a visualização e abre o modal de edição preenchido. Abrir a edição direto no clique foi descartado.

### Dar baixa

Decisão de 07/12/2026: a baixa é a mesma de Receitas e Despesas, no lugar da confirmação dentro da visualização que o mockup mostra.

- "Paguei" ou "Recebi" (na visualização ou nas linhas do painel e da Lista) abre o modal "Marcar como paga?" ou "Marcar como recebida?", com a conta, a data da baixa (hoje, e dá para trocar) e "Cancelar" / "Sim, paguei" (ou "Sim, recebi").
- A data escolhida fica gravada no lançamento.
- Ao confirmar, a conta fica apagada no dia da baixa e vai para o fim da lista do dia, os blocos do topo se atualizam e aparece o aviso "Internet marcada como paga" com "Desfazer". "Desfazer" devolve a conta para Pendente, com a data de antes.

### Carregando, erro e vazio

- **Carregando:** Skeleton do shadcn nos blocos do topo e, no lugar do calendário, uma grade de células em skeleton, que mantém a altura que tinha, para a tela não piscar ao trocar de mês ou de visão. No painel "Todas as pendentes", linhas em skeleton na lista.
- **Erro:** o aviso de erro com "Tentar de novo" e, no lugar do calendário, "Não foi possível carregar" com o botão "Tentar de novo".
- **Mês sem pendências:** a grade normal, os blocos em R$ 0,00 e, no painel, "Nada pendente neste dia." no dia sem nenhuma conta. Na Lista, sem nenhuma conta no mês, "Nenhuma conta neste mês.".
- **Filtro de "Todas as pendentes" sem resultado:** "Nenhuma despesa pendente com esse filtro."

### Modais

São os mesmos de Receitas e Despesas, com as mesmas regras (ver "Modal de nova receita").

- **Novo, a partir do dia:** título "Nova despesa" ou "Nova receita", data preenchida com o dia selecionado, status Pendente.
- **Edição, a partir da visualização:** título "Editar despesa" ou "Editar receita", todos os campos preenchidos, botão "Salvar alterações".

### Ideias descartadas no Calendário

| Ideia | Por que saiu |
|---|---|
| Saldo dia a dia: cada dia com o resultado e o saldo previsto, em mapa de cores | Interessante, mas polui a tela e esconde o nome das contas, que é o que as pessoas procuram |
| Fila de contas à esquerda com seleção em lote e arrastar para mudar a data | Preferência pela Agenda |
| "+6 mais" no dia cheio | Não cabia junto com o total; virou o resumo por tipo |
| Categoria nos itens da visão Semana | Ocupava altura; ficam só nome e valor |

## Relatórios

Mockup: [`relatorios.html`](relatorios.html), com cinco abas: a tela, o calendário de período, o PDF e as duas animações de carregamento, mais o botão "Sortear uma".

### O que já existe hoje e continua

| Hoje | Na tela nova |
|---|---|
| Título "Relatórios Financeiros" e subtítulo "Demonstrativo de Resultado do Exercício (DRE)" | Título "Relatórios", com o mesmo subtítulo embaixo |
| Período: Mês Atual, Trimestre (3 meses), Ano Atual, Período Personalizado | Botões lado a lado no cabeçalho |
| Período Personalizado abre data inicial e data final | Abre o calendário de período (ver abaixo) |
| Exportar PDF (desligado enquanto carrega) | Botão no canto superior direito, com o mesmo comportamento |
| Cards: Receita Líquida, Lucro Bruto (margem), Resultado Operacional (margem), Lucro (margem) | Quatro blocos no topo; o Lucro em lima |
| DRE completo, de Receita Bruta a Lucro | Mesmas linhas, na mesma ordem |
| Indicadores de Performance: Margem Bruta, Operacional e Líquida, com fórmula e classificação | Mesmos três, com barra de proporção |
| Gráfico "Evolução Financeira", receitas vs despesas nos últimos 6 meses, com tooltip | Barras lima e coral, com tooltip |
| "Evolução Mensal", últimos 3 meses: receitas, despesas, lucro e margem | Tabela compacta |
| Mensagem "Gerando relatório..." | Tela de carregamento (ver abaixo) |

### O que é novo

- **Comparação real com o período anterior** no bloco de Receita líquida ("▲ 12% contra novembro"). Hoje o texto "+8% vs mês anterior" está fixo no código.
- **Grupos que abrem e fecham no DRE**, com subtotal e quantidade de linhas.
- **Coluna "% rec. líq."** no DRE: quanto cada linha representa da receita líquida.
- **"De cada R$ 100 que entraram"**: barra dividida em imposto, custo dos serviços, despesas operacionais, despesas financeiras e lucro.
- **Lucro no tooltip** do gráfico, além de receitas e despesas.

### Comparação, casos sem base e erros

- **Período anterior:** tem o mesmo tamanho do período escolhido, como em Receitas e Despesas. Um mês inteiro compara com o mês anterior inteiro (dezembro com 01/11 a 30/11); o trimestre e o ano, com os meses inteiros de antes; o personalizado, com os mesmos dias imediatamente antes (05/12 a 12/12 compara com 27/11 a 04/12). O personalizado que começa no dia 1 e termina no último dia de um mês conta como meses inteiros, igual aos botões de período (01/03 a 31/03 compara com fevereiro inteiro). A `/api/relatorio` calcula o DRE desse período com o mesmo `calcularDre` e devolve a receita líquida dele em `comparacao`.
- **Texto da comparação:** no mês atual, "▲ 12% contra novembro"; nos outros períodos, "▲ 12% contra o período anterior", com as datas do período anterior no `title`. Subir fica em lima e cair em coral.
- **Sem base:** quando a receita líquida anterior é zero ou negativa, aparece "Sem base para comparar". Sem receita líquida no período, as margens e a coluna "% rec. líq." mostram "—", e os Indicadores ficam sem classificação e sem barra.
- **"De cada R$ 100":** a parte sem gasto no período não aparece. A fatia abaixo de R$ 5 fica sem rótulo dentro da barra, e o valor dela vai no fim da última legenda ("Lucro · e R$ 2,60 de despesas financeiras"). Com lucro negativo, a barra mostra só os gastos, proporcionais entre si e na largura toda, e embaixo aparece "Prejuízo de R$ X a cada R$ 100", em coral. Sem receita bruta, o bloco mostra "Sem receita recebida neste período.".
- **Avisos:** cada geração confirma com "Relatório gerado com sucesso!". Se falhar, o aviso "Não deu para gerar o relatório" traz "Tentar de novo", que repete a última geração, e no lugar do conteúdo aparece "Não foi possível carregar o relatório." com o mesmo botão. Se o PDF falhar, o aviso é "Não deu para gerar o PDF"; quando dá certo, o próprio download confirma.

### Ordem da tela

1. Cabeçalho: título e subtítulo, botões de período, busca global, Exportar PDF.
2. Os quatro blocos de totais.
3. Duas colunas: à esquerda o DRE; à direita Indicadores de Performance, Evolução Financeira e Evolução Mensal. De 1280 a 1535px as duas dividem a largura ao meio, para os valores da Evolução Mensal caberem; a partir de 1536px o DRE fica mais largo (7 de 12 partes). Abaixo de 1280px a coluna da direita vai para baixo do DRE.
4. "De cada R$ 100 que entraram", por último, porque é o dado menos importante.

### DRE

- Três colunas: descrição, Valor e "% rec. líq.".
- **Descrição do bloco**: "Estrutura completa do resultado financeiro. Clique num grupo para abrir ou fechar.", seguida de um ícone "?" com tooltip (o do shadcn) que abre ao passar o mouse ou focar: "A coluna “% rec. líq.” mostra quanto cada linha representa da receita líquida."
- **Linhas com respiro**: `13px` de padding vertical em cada linha e margem maior em torno dos totais.
- **Coluna da direita com um DRE longo**: os três blocos da direita ficam do tamanho do conteúdo, sem esticar para acompanhar a altura do DRE. Em telas com 920px de altura ou mais, a coluna gruda no topo e acompanha a rolagem até o fim do DRE; em telas mais baixas ela não gruda, para a Evolução Mensal não ficar escondida, e o espaço que sobra fica abaixo dos blocos, no fundo da página.
- **Totais** (Receita Líquida, Lucro Bruto, Resultado Operacional) em faixa arredondada cinza-gelo. O **Lucro** final em faixa lima, maior.
- **Grupos**, com título, quantidade de linhas, subtotal e percentual. Clicar abre ou fecha.

| Grupo | Linhas | Começa |
|---|---|---|
| (sem grupo) | Receita Bruta; (-) Imposto | — |
| Custo dos serviços | Fornecedores; Serviços de Terceiros; Fretes | Aberto |
| Despesas operacionais | Salários; Imposto s/ Salários; Despesas com Pessoal; Contador e Outros; Água e Luz; Internet e Telefone; Despesas Oficina; Despesas Pessoais; Pró-labore; mais as outras categorias que existirem | Fechado |
| Despesas financeiras | Empréstimos; Juros/Taxas Bancárias | Aberto |

### Indicadores de Performance

Margem Bruta, Margem Operacional e Margem Líquida, cada uma com a fórmula embaixo, o percentual, uma barra e a classificação. As faixas são as de hoje (`useRelatorio.ts`): 30% ou mais "Excelente", 20% "Muito Bom", 10% "Bom", 0% "Regular", abaixo de zero "Negativo".

Ficam como estão no mockup, mas **devem ser testados com dados reais na implementação** antes de fechar o formato: a dúvida é se trazem informação útil.

### Gráfico "Evolução Financeira"

Barras lima (receitas) e coral (despesas) dos últimos 6 meses. Ao passar o mouse sobre um mês, ele ganha um fundo e aparece o tooltip com o mês, Receitas, Despesas e, separado por uma linha, Lucro. Nos dois últimos meses o tooltip alinha à direita para não sair do bloco.

### Calendário de período

Abre ao clicar em "Período personalizado" (largura `680px`). Substitui os dois campos de data do navegador por um calendário no visual do sistema.

- **Topo:** dois campos de leitura, "Data inicial" e "Data final". O que está sendo escolhido fica com contorno lima.
- **Dois meses lado a lado**, com setas nas pontas para voltar e avançar um mês.
- **Seleção:** o primeiro clique marca a data inicial e o segundo a final. Clicar numa data anterior à inicial troca a inicial. Com as duas marcadas, um novo clique recomeça.
- **Visual:** pontas em círculo escuro, intervalo em lima claro, hoje com contorno.
- **Rodapé:** à esquerda "Clique na data inicial", "Agora clique na data final" ou "76 dias selecionados"; à direita "Cancelar" e "Gerar relatório", que só acende com as duas datas.
- Depois de gerar, o botão "Período personalizado" passa a mostrar o intervalo ("05/12 a 12/12/2026").
- As validações de hoje continuam: as duas datas são obrigatórias e a inicial não pode ser maior que a final.

O mesmo visual deve valer para os campos de data dos modais de receita e despesa e das parcelas, na versão de data única. Nos mockups desses modais aparece o campo de data do navegador só por simplificação.

### PDF

Página A4, papel branco (sem o fundo gelo pontilhado, para não gastar tinta). Cabe numa folha no caso comum; com um DRE longo (muitas categorias soltas), continua na página seguinte, sem cortar linha, e o rodapé numera "Página 2 de 2".

1. Topo: nome do sistema à esquerda e "Gerado em 15/12/2026 às 14:32" à direita.
2. Título "Relatório financeiro", subtítulo "Demonstrativo de Resultado do Exercício (DRE)" e uma pílula com o período e as datas ("Mês atual · 01/12/2026 até 31/12/2026").
3. Resumo com os quatro totais e as margens, o Lucro em lima. É novo.
4. DRE completo, com todos os grupos abertos, colunas Valor e "% rec. líq.", totais em faixa cinza-gelo e Lucro em faixa lima.
5. Rodapé: "Relatório gerado automaticamente pelo Mabi Finanças" e "Página 1 de 1".

Ficam fora do PDF: indicadores, gráficos e "de cada R$ 100". As fontes do sistema precisam ser registradas no `@react-pdf/renderer`.

### Carregamento

Aparece sempre que o relatório está sendo calculado: ao abrir a tela, ao trocar o período e ao gerar um período personalizado. O cabeçalho continua visível e "Exportar PDF" fica apagado.

No centro da área de conteúdo: uma animação, o título "Fazendo as contas…" e uma frase que troca a cada 2 segundos ("Somando o que entrou e o que saiu", "Conferindo os centavos", "Quase lá, montando o DRE").

**A animação é sorteada a cada carregamento entre duas:**

| Animação | Descrição |
|---|---|
| Barras | 6 barras de `24px`, lima e coral alternadas, subindo e descendo em sequência (ciclo de 1,1 s, cada barra 0,15 s depois da anterior) |
| Bolinhas | 7 bolinhas de `20px`, lima e coral alternadas, pulando uma depois da outra como uma onda (ciclo de 1,25 s, cada uma 0,12 s depois da anterior) |

Descartados: esqueleto com blocos cinzas pulsando; cartão com etapas e barra de progresso (o cálculo vem numa resposta só, então as etapas seriam encenadas); terceira animação "onda de som".

## Configurações

Mockup: [`configuracoes.html`](configuracoes.html), com quatro abas: a tela, o modal de nova categoria, a seção de grupos do relatório e o modal de novo grupo. As duas últimas abas **não foram aplicadas**: não há criação de grupos (ver [Ideias adiadas em Configurações](#ideias-adiadas-em-configurações)); cada categoria de despesa escolhe uma das quatro partes do relatório.

Na barra lateral do sistema, quando a tela aberta é Configurações, o bloco do usuário no rodapé fica destacado em lima.

### Estrutura

Um menu interno à esquerda (largura `250px`) e uma seção por vez à direita.

| Rótulo do menu | Item | Conteúdo |
|---|---|---|
| Categorias | Despesas (com a quantidade) | Tabela de categorias de despesa |
| Categorias | Receitas (com a quantidade) | Tabela de categorias de receita |
| Conta | Segurança | Troca de senha |

O menu tem três itens: Categorias de despesa, Categorias de receita e Segurança. O item ativo fica em pílula escura.

### O que já existe hoje e continua

| Hoje | Na tela nova |
|---|---|
| Blocos "Categorias de Despesas" e "Categorias de Receitas" empilhados | Uma seção para cada, no menu interno |
| Campo "Adicione uma nova categoria" com botão Adicionar | Botão "Nova categoria", que abre um modal |
| Lista com selo Ativa ou Inativa | Tabela com interruptor de ativa; a linha inativa fica esmaecida |
| Editar o nome na própria linha (Salvar e Cancelar; Enter salva, Esc cancela) | Igual: o lápis transforma o nome em campo, com "Salvar" |
| Desativar e Reativar | O interruptor da linha |
| Apagar, com confirmação | Lixeira, que abre o modal de exclusão do sistema |
| Segurança: senha atual, nova senha, confirmar nova senha, botão Alterar Senha | Seção "Segurança", com os mesmos três campos e a dica "A nova senha deve ter pelo menos 6 caracteres." |

As validações de senha continuam: todos os campos obrigatórios, nova senha igual à confirmação, mínimo de 6 caracteres.

### Tabela de categorias

Acima da tabela: busca por nome (nova), filtro Todas / Ativas / Inativas com contagem (novo) e o botão "Nova categoria".

| Coluna | Conteúdo |
|---|---|
| Nome | Nome da categoria |
| Onde aparece no relatório | Seleção com a parte do DRE da categoria (só despesa; receita é sempre Receita bruta). Nova |
| Em uso | Quantos lançamentos usam a categoria, ou "sem uso". Nova |
| Ativa | Interruptor |
| (ações) | Editar e excluir |

A busca e o filtro existem para quem tem 30 categorias ou mais.

### Modal de nova categoria

Largura `480px`.

| Campo | Como aparece | Regra |
|---|---|---|
| Tipo | Dois botões: Despesa e Receita | Já vem marcado conforme a seção de onde o modal foi aberto |
| Nome * | Campo de texto, com o exemplo "Ex: Pix, Fornecedores..." | Obrigatório. Não pode repetir um nome do mesmo tipo (regra do banco) |
| Onde aparece no relatório | Botões com as quatro partes do DRE | Só para despesa. Começa em "Antes do Resultado Operacional". Dica: "Define em que parte do DRE os lançamentos desta categoria entram. Dá para mudar depois." |

Para receita, as partes somem e a dica vira "Categorias de receita entram sempre em Receita bruta."

Rodapé: "Cancelar" e "Adicionar categoria".

### Partes do relatório

Cada categoria de despesa escolhe uma de quatro partes do DRE. Os rótulos são os de `ROTULOS_PARTE` (`src/lib/types/dre.types.ts`):

| Parte | Rótulo | Junto com |
|---|---|---|
| `IMPOSTO_SOBRE_RECEITA` | Antes da Receita Líquida | o imposto sobre receita |
| `CUSTO_PRODUTO_SERVICO` | Antes do Lucro Bruto | o custo dos serviços |
| `DESPESA_OPERACIONAL` | Antes do Resultado Operacional | as despesas operacionais |
| `DESPESA_FINANCEIRA` | Antes do Lucro | as despesas financeiras |

- Categoria sem parte definida entra em Despesas operacionais, como hoje.
- Categoria de receita entra sempre em Receita bruta.
- Não há criação de grupos: as quatro partes são fixas.

**Excluir categoria em uso é bloqueado.** O modal avisa que ela não pode ser excluída e, se ainda está ativa, oferece "Desativar". Categoria sem uso exclui normalmente.

**Renomear categoria em uso** leva o nome novo para os lançamentos (`categoriaApi/[id]`, PATCH).

**No celular**, a barra de navegação some em Configurações e o botão fixo do pé é "+ Nova categoria". Há folhas de nova categoria, de edição e de exclusão, e "Sair da conta" pede confirmação. Na folha de edição, nome, parte e "Ativa" só gravam em "Salvar"; o interruptor da linha grava na hora.

### Ideias descartadas em Configurações

| Ideia | Por que saiu |
|---|---|
| Dois lados (receitas em lima, despesas em coral, cada categoria uma etiqueta) | Bonita, mas com muitas categorias vira uma nuvem difícil de ler |
| Quadro com as categorias em colunas por grupo do DRE, arrastando para mudar | Larga demais e arrastar é trabalhoso de construir |
| Campo de adicionar categoria direto na tela | Trocado pelo modal, que também pede o grupo do relatório |

### Ideias adiadas em Configurações

Desenhadas no mockup e não aplicadas: não há criação de grupos. O que está abaixo fica como referência caso a ideia volte.

#### Grupos do relatório e modal de novo grupo

Seção nova. Serve para o usuário criar um grupo de despesa próprio, que vira uma seção no DRE.

A tela mostra o DRE na ordem em que ele é montado:

```
Receita Bruta
  − Imposto sobre receita            padrão
= Receita Líquida
  − Custo dos serviços               padrão
= Lucro Bruto
  − Despesas operacionais            padrão
  − Equipamentos e ferramentas       criado por você   [editar] [excluir]
= Resultado Operacional
  − Despesas financeiras             padrão
= Lucro
```

- Os totais ficam em faixas cinza-gelo; o Lucro em lima.
- Cada grupo mostra quantas categorias tem.
- Os quatro grupos de hoje levam o selo "padrão" e não podem ser editados nem excluídos.
- Um grupo criado pelo usuário aparece com fundo lima claro, "criado por você", e os botões de editar e excluir.
- Acima da lista: a dica "Depois de criar, escolha o grupo em «Onde aparece no relatório» de cada categoria." e o botão "Novo grupo".

**Modal de novo grupo** (largura `480px`):

- **Nome ***, com o exemplo "Ex: Equipamentos e ferramentas".
- **Onde entra no relatório**, três opções em cartões:
  - Antes do Lucro Bruto (junto com o custo dos serviços);
  - Antes do Resultado Operacional (junto com as despesas operacionais), que é a opção inicial;
  - Antes do Lucro (junto com as despesas financeiras).
- Rodapé: "Cancelar" e "Adicionar grupo".

**Efeitos de criar um grupo:**

- ele passa a ser opção em "Onde aparece no relatório", na tabela e no modal de nova categoria;
- em Relatórios e no PDF, vira um grupo que abre e fecha, com subtotal, na posição escolhida.

**Limites decididos no mockup:** só existem as três posições, coladas nos totais atuais; não dá para criar um total novo nem reordenar grupos dentro da mesma faixa; os grupos são só de despesa.

Excluir um grupo usa o modal de exclusão, com a nota de que as categorias voltam para Despesas operacionais.

## Modal de exclusão

Mockup: [`modais-de-exclusao.html`](modais-de-exclusao.html), com quatro exemplos em abas.

**É um modal só para o sistema inteiro.** Toda exclusão (receita, despesa, categoria, grupo do relatório) usa este mesmo componente, mudando só o conteúdo.

Largura `440px`, sobre o fundo escurecido e desfocado.

| Parte | Conteúdo |
|---|---|
| Título | "Excluir categoria?", "Excluir despesa?", "Excluir receita?" ou "Excluir grupo?" |
| Subtítulo | "Esta ação é permanente e não pode ser desfeita." (o texto de hoje) |
| Cartão do item | Ícone no quadrado da cor do tipo (coral para despesa, lima para receita, neutro para grupo), nome em negrito, uma linha de detalhes e, para lançamentos, o valor à direita |
| Nota | Só aparece quando há algo a avisar (tabela abaixo) |
| Rodapé | "Cancelar" à esquerda; à direita o botão extra, quando houver, e "Excluir" com ícone de lixeira |

O botão "Excluir" é vermelho-coral (`#e2543a`) com texto branco. É a única cor de perigo do sistema.

Lançamento cancelado: o quadrado do ícone fica neutro (cinza), como na linha da lista.

| O que se exclui | Linha de detalhes | Nota | Botão extra |
|---|---|---|---|
| Despesa ou receita | data · categoria · status | — | — |
| Lançamento parcelado | data · categoria · status · parcela 2/3 | "Só esta parcela é excluída. As outras parcelas continuam." | — |
| Categoria sem uso | tipo · parte do relatório | "Nenhum lançamento usa esta categoria." | — |
| Categoria em uso | tipo · parte do relatório | "86 lançamentos usam esta categoria, por isso ela não pode ser excluída. Se a ideia é parar de usar, desative." Decidido (08/12/2026): excluir categoria em uso é bloqueado | "Desativar" (só se a categoria estiver ativa) |
| Grupo do relatório (adiado: não há criação de grupos) | "Grupo do relatório · antes do Resultado Operacional" | "2 categorias estão neste grupo. Elas voltam para Despesas operacionais; nenhum lançamento é apagado." | — |

- **Fechar sem excluir:** botão ✕, "Cancelar", `Esc` ou clique fora.
- **Ao confirmar:** o modal fecha e aparece por cerca de 2 segundos um aviso na base da tela.
- **"Desativar"** fecha o modal e desativa a categoria, sem excluir.

## Login e cadastro

Mockup: [`login.html`](login.html). Os botões "Entrar" e "Criar conta" da barra preta alternam os dois estados; os links dentro do formulário também.

Login e cadastro são **a mesma tela**: muda só o conteúdo do cartão do formulário. É a única tela sem barra lateral.

### Estrutura

Tela inteira sobre o fundo pontilhado do sistema, com quatro elementos soltos (sem blocos em volta):

| Elemento | Posição | Detalhes |
|---|---|---|
| Logo | Canto superior esquerdo, `44px` da esquerda e `36px` do topo | O logo de uma linha da Mabi Finanças: ícone da carteira com `36px` de altura e "mabi finanças" em Bricolage Grotesque, `25px` ("mabi" peso 800, "finanças" peso 700 em `#6b7688`) |
| Frase | À esquerda, centralizada na altura, coluna de `420px` | "Cuidar do caixa não precisa ser chato.", Bricolage Grotesque 800, `56px`, entrelinha 1,14, espaçamento `-0.045em`. "caixa" marcada em lima (`#d9f99d`) e "chato" em coral (`#ffd3c4`): fundo da cor, raio `16px`, respiro lateral `12px` |
| Texto de apoio | `18px` abaixo da frase | "Controle total do seu fluxo de caixa em uma plataforma simples e intuitiva." (o texto de hoje), Figtree 600, `15px`, cor `#55607a` |
| Planta | No centro horizontal da tela, encostada na borda de baixo | Arco de `400px` de largura e 80% da altura, topo totalmente arredondado, base reta que sai pela borda, cor `#d2f89e`. A planta fica na base do arco, com `20px` de folga embaixo |
| Formulário | À direita, a `56px` da borda, centralizado na altura | Cartão de `400px`, fundo `#f4f7fa`, raio `28px`, respiro `30px`, sombra `0 30px 70px rgba(43,54,72,.28)`, sem contorno |

A planta é um desenho em vetor (SVG), feito peça por peça a partir de [`login-planta.webp`](login-planta.webp): vaso coral, cinco caules escuros e sete folhas redondas, verdes e amarelas. A folha amarela de baixo fica **na frente** do canto do vaso. Um filtro imita a borda de tesoura e o grão do papel. No arco, o desenho tem `236px` de largura e fica a `62px` da base.

### Animação da planta

Quando a tela abre, a planta **cresce**, uma vez só:

| Passo | O que acontece | Quando |
|---|---|---|
| 1 | O vaso sobe `46px` e aparece | 0 a 0,5 s |
| 2 | Os cinco caules se desenham de baixo para cima, um depois do outro | a partir de 0,35 s, com 0,07 s entre eles; 0,55 s cada |
| 3 | As sete folhas brotam, crescendo do centro com um leve exagero no fim | a partir de 0,75 s, com 0,11 s entre elas; 0,5 s cada |

- Termina perto de 1,9 s e a planta fica parada. Não repete nem fica balançando.
- Só a planta se mexe; a frase, o logo e o formulário já estão na tela.
- Para quem desliga animações no aparelho, a planta aparece pronta, sem movimento.
- Vale igual no computador e no celular. No celular, ao voltar de "Criar conta" para "Entrar", a planta reaparece crescendo de novo.
- O código da animação (as curvas e os tempos exatos) está no CSS de `login.html`, nas regras que começam com `.plw`.

### Formulário

| Parte | Entrar | Criar conta |
|---|---|---|
| Título | "Bem-vindo" | "Criar conta" |
| Campos | Email, Senha | Nome completo, Email, Senha, Confirmar senha |
| Botão | "Entrar" | "Criar conta" |
| Troca | "Não tem uma conta? Criar conta" | "Já tem uma conta? Fazer login" |

- **Rótulos:** maiúsculas, `11.5px`, peso 800, espaçamento `.07em`, cor `#55607a`.
- **Campos:** fundo `#eaeef3`, sem borda, raio `14px`, respiro `12px 14px`; em foco, contorno de `2px` em `#9fd43c`.
- **Senha:** "mostrar" / "ocultar" à direita, dentro do campo. No cadastro, vale também para "Confirmar senha".
- **Botão principal:** pílula escura (`#2b3648`) com texto branco, largura total.
- O cartão cresce com o cadastro (quatro campos) e continua centralizado na altura.

### O que já existe hoje e continua

- Login e cadastro na mesma tela, com troca sem recarregar.
- Todos os campos, os textos dos títulos e exemplos e mostrar/ocultar senha.
- Mensagens de erro no campo e o estado de carregando do botão: continuam e agora têm texto definido. Campo obrigatório vazio: "Preencha este campo". Email sem `@`: "Informe um email válido.". Criar conta, senha com menos de 6 caracteres: "A senha deve ter pelo menos 6 caracteres." e confirmação diferente: "As senhas não são iguais.". Entrar com dados errados: "Email ou senha incorretos." no campo da senha. Criar conta com email já cadastrado: "Já existe uma conta com esse email." no campo do email.
- Falha ao entrar ou ao criar: aviso de erro, "Não deu para entrar · Tente de novo." ou "Não deu para criar a conta · Tente de novo.". Conta criada: aviso de ok, "Conta criada · Entre com seu email e senha", e a tela volta para Entrar. Entrar com sucesso não mostra aviso.
- Botão em espera: "Entrando…" ou "Criando conta…", desabilitado.
- Escala entre 1024 e 1376px: o login do computador inteiro encolhe com `zoom` em degraus (`.73` a partir de 1024px, `.83` a partir de 1152px, `.92` a partir de 1280px e `1` a partir de 1376px), para a frase, a planta e o formulário caberem lado a lado. O cartão do formulário só estreita: o texto e os campos dele ficam no tamanho normal. Abaixo de 1024px vale o layout do celular (o tablet em pé recebe o zoom de 1,25 do sistema).

### O que muda

- O título do login passa de "Bem-vindo de volta" para "Bem-vindo", e os subtítulos ("Entre com suas credenciais…" e "Crie sua conta…") saem.
- A lista de três recursos do painel lateral de hoje ("Gestão de Receitas", "Controle de Despesas", "Relatórios Detalhados") sai; no lugar entram a frase e a planta.
- Saem também o link "Esqueceu sua senha?", o rodapé dos termos ("Ao continuar, você concorda…"), o "ou" separador e o nome "FluxoCaixa" na tela de login (o logo da Mabi Finanças ocupa o lugar). Decidido por Larissa (08/12/2026): as páginas desses links nunca existiram, então a regra "Nada é removido" não os mantém.
- A frase "Cuidar do caixa não precisa ser chato." é nova.

### Ideias descartadas no Login

| Ideia | Por que saiu |
|---|---|
| Só o formulário no centro | Mínimo demais |
| Blocos com os recursos, etiquetas, ondinha do carregamento | Poluídas |
| Ilustrações em vetor simples | Nenhuma agradou |
| Paisagem dentro de um arco (Arco) | Preferência pela planta |
| Colagem de formas na tela inteira (Colagem) | Serviu de base (formulário flutuando), mas com a planta junto ficou carregada |
| Planta num círculo com a frase centralizada embaixo | Preferência pela planta no centro da tela |
| Frase "Não precisa ser chato cuidar do seu caixa." | Testada; ficou a original |

## Celular

Mockup: [`celular.html`](celular.html). O celular do mockup funciona: dá para rolar a tela e tocar na lupa, em "Paguei", em "Recebi", no **+** e nos itens da barra.

**O celular não é o computador encolhido.** As telas podem mudar de estrutura para ficarem fáceis de usar com uma mão; nenhuma função some do sistema, mas nem tudo precisa estar na primeira tela.

Todas as telas do celular estão aprovadas: navegação, Tela inicial, Lançamentos, formulário de lançamento, Agenda, Relatórios, Configurações, sair da conta, Login, busca e confirmação de baixa. Os atalhos da barra preta do mockup ("Nova despesa", "Com parcelas", "Editar", "Sair") abrem cada caso direto.

### Base

- Largura de referência do mockup: `390px`. Margem lateral de `16px`.
- Mesmo fundo pontilhado, mesmos blocos (`#f4f7fa`, contorno `#dbe2ea`, raio `24px`, respiro `16px`) e mesmas fontes do computador.
- O conteúdo começa abaixo da barra do aparelho (hora, câmera, sinal) e termina com `120px` de folga, para a última linha não ficar atrás da barra de navegação.

### Navegação: barra em ilha

A barra lateral do computador vira uma ilha flutuante no pé da tela, solta das bordas; o conteúdo rola por trás dela.

| Parte | Detalhes |
|---|---|
| Posição | `14px` das laterais e `18px` do pé da tela |
| Ilha | Pílula `#f4f7fa`, contorno `#dbe2ea`, sombra `0 14px 30px rgba(43,54,72,.22)`, respiro interno `7px` |
| Itens | Início, Lançamentos, Agenda, Relatórios, nessa ordem. Cada um é um ícone num espaço de `48px`, em cinza `#6b7688` |
| Item ativo | Pílula escura (`#2b3648`) com o ícone em lima (`#d9f99d`) e o nome em branco ao lado (Figtree 800, `12px`). Só o item ativo mostra o nome |
| Botão **+** | Círculo lima de `62px` à direita da ilha, a `10px` dela, com o **+** escuro |

- **Receitas e Despesas viram uma tela só**, "Lançamentos", com um seletor Despesas / Receitas no topo.
- **Configurações e sair** ficam no círculo escuro com as iniciais, no topo da Tela inicial.
- **O +** abre uma folha de baixo, "O que você quer lançar?", com "Nova despesa" (coral) e "Nova receita" (lima).
- **"Lançamentos"** abre `/despesa` e fica ativo nos dois lados. Ao trocar entre Despesas e Receitas pelo seletor, o período escolhido vai junto na URL.

### Tela inicial

De cima para baixo:

| Bloco | Conteúdo |
|---|---|
| Topo verde | **Muda de cor quando o saldo do mês é negativo** (tom ainda não desenhado; ver pendências). Faixa lima (`#d9f99d`) que vai até a borda do aparelho, com os cantos de baixo arredondados (`32px`). Dentro: círculo com as iniciais, "Olá, Larissa" e "Seu caixa em dezembro", a lupa à direita; depois "Saldo do mês", o valor em `40px` e a comparação ("▲ R$ 6.310 a mais que em novembro") |
| Entrou e Saiu | Um bloco com duas linhas: ícone na cor do tipo, nome, quantidade e variação ("23 receitas · ▲ 12%") e o valor inteiro, com centavos, à direita |
| Fileira | A receber, A pagar e Saldo previsto, em cartões de `158px` que deslizam para o lado |
| Próximos vencimentos | Despesas e receitas pendentes juntas, em ordem de data. Cada linha: ícone do tipo, nome, "categoria · quando" (em vermelho quando venceu), valor e o botão "Paguei" ou "Recebi". Link "ver agenda" |
| Últimas atividades | Uma lista só, com receitas e despesas misturadas. Link "ver todas" |

**O que a Tela inicial do computador tem e a do celular não mostra:**

| Item | Onde fica no celular |
|---|---|
| Últimos 6 meses | Relatórios |
| Maior impacto nas saídas | Lançamentos, na parte de despesas |
| Bloco "Contra novembro" | Dentro do topo verde (saldo) e das linhas de Entrou e Saiu |
| Botões "Nova receita" e "Nova despesa" | No **+** da barra |
| Atividades em duas listas | Uma lista só |

### Lançamentos

Receitas e Despesas numa tela só. De cima para baixo:

| Parte | Conteúdo |
|---|---|
| Título | "Lançamentos", a lupa (busca global) e o botão de filtro |
| Seletor | Despesas / Receitas, em pílula; o lado ativo fica escuro |
| Linha do período | À esquerda o botão do período ("Dezembro 2026"); à direita "Dicas · 3" |
| Bloco do total | "Saídas do mês" (ou "Entradas do mês"; "do período" quando são vários meses), o valor em `28px`, a barra de pago × a pagar e os dois valores embaixo. Nas despesas, uma última linha: "Maior impacto: Peças e insumos · R$ 23.480,00" |
| Status | Fileira com Todos, Pendente e Pago (ou Recebido), cada um com a contagem. A categoria filtrada aparece aqui com um ✕ |
| Aviso de atrasadas | Faixa amarela só com a quantidade ("23 receitas atrasadas") e o botão "Ver", que filtra a lista; sem os meses nem o total, que ficam no computador |
| Lista | Um bloco por dia, com o título do dia ("Hoje, 01/12", "Qui, 03/12") e a quantidade de lançamentos |

**Linha da lista:** um círculo à esquerda, o nome, a categoria e o valor à direita.

| Círculo | Significa |
|---|---|
| Vazio, contorno cinza | Pendente. Tocar dá baixa |
| Verde com o visto | Pago ou recebido |
| Fundo coral claro, contorno coral forte | Vencida ou atrasada; a categoria ganha " · vencida" em vermelho |

- **Tocar no círculo** abre a confirmação de baixa (a mesma da Tela inicial).
- **Tocar no resto da linha** abre a conta numa folha de baixo: tipo, nome, valor grande, categoria, vencimento, status e observação. Botões: excluir (lixeira), "Editar" e "Paguei" ou "Recebi" (só se ainda não tiver baixa).

**Período** (toque no botão do período): folha com o seletor "Um mês" / "Vários meses", o ano com setas, a grade dos 12 meses, o botão "Ano inteiro" e "Cancelar" / "Aplicar". Em "Vários meses", toca-se no primeiro mês e depois no último; os meses do meio ficam em lima. O botão passa a mostrar "Jan – Mar 2026" ou "2026 inteiro".

**Filtrar e ordenar** (botão ao lado da lupa): folha com a Ordem (Hoje primeiro, Mais novas, Mais antigas) e a Categoria, com um campo de busca e as categorias em pílulas. Botões "Limpar" e "Ver lançamentos". Com filtro ligado, o botão mostra um número.

**Dicas:** folha com o título "Dicas do mês atual (dezembro)" e uma dica por cartão, com os botões de ação de cada uma. No tablet em pé (a partir de 768px) abre a mesma caixa do computador, ancorada no botão, no lugar da folha.

**Sem resultado:** "Nenhum lançamento com esses filtros." e o botão "Limpar filtros".

**O que muda em relação ao computador:**

| No computador | No celular |
|---|---|
| Duas telas, Receitas e Despesas | Uma tela com seletor |
| Lista em três blocos (Hoje, Próximas, Anteriores) | Um bloco por dia; a ordem "Hoje primeiro" continua sendo a padrão |
| Filtro de status com "Vencida" | "Vencida" fica dentro de "Pendente"; o destaque é na linha |
| Período pode atravessar anos | Intervalo sempre dentro de um ano |
| Campo de busca na tela | A lupa abre a busca global |
| Botões "Recebi" / "Paguei", editar e excluir na linha | Círculo para a baixa; editar e excluir ficam dentro da conta |

### Agenda

No celular a Agenda tem **só a visão do mês**. As visões Semana e Lista do computador não existem aqui: o dia é visto na folha que abre ao tocar, e a lista corrida é a tela de Lançamentos. Próximas (7 dias), Total de despesas do mês e a lista filtrada de "Todas as pendentes" também ficam só no computador (decisão de 07/12/2026).

| Parte | Conteúdo |
|---|---|
| Título | "Agenda" e a lupa |
| Mês | "Dezembro 2026" centralizado, com uma seta de cada lado |
| Totais | Três blocos lado a lado, com valores sem centavos: "A pagar" (coral claro), "A receber" (lima) e "Em atraso · 2" (neutro, só aparece se houver atraso) |
| Grade | Sete colunas (Dom a Sáb), dias com `84px` de altura (o mockup tinha `72px`; aumentado em 07/12/2026). Dentro do dia: o número e, embaixo, uma etiqueta com o total a pagar (coral claro) e outra com o total a receber (lima) |
| Legenda | A pagar, A receber, Vencida, Atrasada |

- **Valor abreviado na etiqueta** (decisão de 07/12/2026): abaixo de mil, o número inteiro ("980"); de mil a 99,9 mil, uma casa ("2,9 mil"); de 100 mil a 999 mil, sem casa ("125 mil"); a partir de 1 milhão, uma casa ("1,2 mi").
- **Hoje:** o número do dia num círculo escuro.
- **Dias de outro mês:** número em cinza claro, mas as etiquetas aparecem normalmente.
- **Atraso:** o dia não ganha fundo nem contorno. Só a etiqueta muda de cor: coral forte (`#ff8f73`) para despesa vencida e âmbar (`#ffd75e`) para receita atrasada.

**Tocar num dia** abre uma folha por cima da tela: quantidade de contas, o dia no título ("Ter, 15/12"), os totais a pagar e a receber do dia e as contas, cada uma com o círculo de baixa (contorno coral para despesa, verde para receita; preenchido em coral forte ou âmbar quando está em atraso). Botões "Fechar" e "+ Lançar neste dia". Dia sem conta mostra "Nenhuma conta a pagar ou a receber neste dia."

**Tocar em "Em atraso"** abre a lista das atrasadas, das mais antigas para as mais novas, cada uma com o botão "Paguei" ou "Recebi". A lista carrega quando a folha abre, 20 por vez, com "Ver mais" no fim (decidido em 07/12/2026: com anos de pendências velhas, a lista inteira pesaria a cada troca de mês).

Dar baixa e abrir uma conta funcionam como em Lançamentos: o detalhe da conta tem a lixeira, o "Editar" e o "Paguei" ou "Recebi". Depois da baixa, a conta some da Agenda e os totais e as etiquetas se atualizam. "A pagar" e "A receber" somam os dias do mês exibido; "Em atraso" junta despesas e receitas atrasadas de qualquer mês.

### Relatórios

O conteúdo é o mesmo do computador, dividido em três abas para não virar uma rolagem longa.

| Parte | Conteúdo |
|---|---|
| Título | "Relatórios", com o subtítulo "DRE · dezembro de 2026" (acompanha o período), a lupa e o botão de exportar PDF (seta para baixo) |
| Período | Fileira com Mês atual, Trimestre, Ano e Personalizado |
| Abas | Resumo, DRE e Evolução |

| Aba | O que tem |
|---|---|
| Resumo | Os quatro totais numa grade de dois por dois (Receita líquida com a comparação, Lucro bruto, Resultado operacional e Lucro em lima, estes com a margem); "De cada R$ 100 que entraram" (barra e legenda com os valores); Indicadores de Performance |
| DRE | A tabela sozinha na tela: descrição, valor e "% rec. líq.". Totais em faixa cinza-gelo, Lucro em faixa lima. Os três grupos começam fechados e abrem com um toque, mostrando a quantidade de linhas |
| Evolução | Gráfico "Evolução Financeira" dos últimos 6 meses e "Evolução Mensal" dos últimos 3 (receitas, despesas, lucro e margem) |

- **Gráfico sem mouse:** tocar num mês destaca a coluna e mostra, num quadro embaixo do gráfico, o mês, Receitas, Despesas e, separado por uma linha, Lucro. Começa no mês atual.
- **Valores dos totais** sem centavos, para caberem lado a lado.

**Período personalizado:** folha de baixo com o mesmo calendário do computador, com um mês por vez.

- **Topo:** "Data inicial" e "Data final"; o campo que está sendo escolhido fica com contorno lima.
- **Mês:** nome e ano no centro, com uma seta de cada lado.
- **Seleção:** igual à do computador (primeiro toque é a inicial, segundo a final; data anterior troca a inicial; com as duas marcadas, um novo toque recomeça). O intervalo pode atravessar meses.
- **Visual:** pontas em círculo escuro, intervalo em lima claro, hoje com contorno.
- **Rodapé:** "Toque na data inicial", "Agora toque na data final" ou "8 dias selecionados"; "Cancelar" e "Gerar relatório", apagado até as duas datas estarem marcadas.
- **Depois de gerar:** o botão "Personalizado" mostra o intervalo ("05/12 a 12/12/2026") e o subtítulo também. Com o intervalo escrito, a fileira de períodos passa a deslizar para o lado.

### Configurações

Abre pelo círculo com as iniciais, no topo da Tela inicial. **Dentro de Configurações a barra de navegação some**, e com ela o **+** verde: assim o botão de adicionar da seção não se confunde com o de lançar. Para sair, a seta de voltar.

**Primeira tela:** seta de voltar, "Configurações" e a lupa; o cartão da pessoa (iniciais, nome e e-mail); a lista de seções, cada uma com ícone, nome, quantidade e uma seta; e "Sair da conta" em vermelho.

| Seção | Ícone | Conteúdo |
|---|---|---|
| Categorias de despesa | seta de saída, fundo coral | Lista de categorias |
| Categorias de receita | seta de entrada, fundo lima | Lista de categorias |
| Segurança | cadeado, fundo neutro | Troca de senha |

Cada seção é uma tela própria, com a seta para voltar à lista e o nome da seção no título.

**Categorias:**

- **Topo:** busca por nome e o filtro Todas / Ativas / Inativas, com contagem.
- **Linha:** o nome; embaixo, a parte do relatório e o uso ("Custo dos serviços · 86 lançamentos" ou "sem uso"); à direita o interruptor de ativa. A linha inativa fica esmaecida.
- **Tocar no interruptor** ativa ou desativa na hora, com um aviso ("✓ Marketing desativada").
- **Tocar no resto da linha** abre "Editar categoria" numa folha: o campo Nome, "Onde aparece no relatório" (as quatro partes em pílulas; nas receitas, a nota "Categorias de receita entram sempre em Receita bruta."), o interruptor Ativa, a linha "Em uso" e os botões de excluir (lixeira), "Cancelar" e "Salvar". Nome, parte e Ativa só gravam em "Salvar"; o interruptor da linha grava na hora.
- **Botão fixo no pé da tela:** "+ Nova categoria", largo, escuro, a `16px` das laterais e `22px` do pé. Abre a folha "Nova categoria" com Tipo (Despesa / Receita), Nome e "Onde aparece no relatório", iguais ao modal do computador.
- **Sem resultado:** "Nenhuma categoria encontrada."

**Excluir** abre o modal de exclusão do sistema em forma de folha: título, "Esta ação é permanente e não pode ser desfeita.", o cartão do item, a nota (com a quantidade de lançamentos em uso), o botão "Desativar" quando a categoria está em uso e ativa, e "Cancelar" / "Excluir" em vermelho-coral.

**Segurança:** Senha atual, Nova senha, Confirmar nova senha, a dica "A nova senha deve ter pelo menos 6 caracteres." e o botão "Alterar senha". Sem botão fixo no pé.

**O que muda em relação ao computador:**

| No computador | No celular |
|---|---|
| Menu interno à esquerda | Lista de seções, e cada seção numa tela |
| Tabela com as colunas parte, uso, ativa e ações | Lista; a parte e o uso viram a segunda linha, e editar e excluir ficam dentro da categoria |
| O lápis transforma o nome em campo na própria linha | Tocar na linha abre a folha de edição |
| Seleção da parte direto na tabela | Dentro da folha de edição |
| Botão "Nova categoria" acima da tabela | Botão fixo no pé |

### Login e cadastro

Mockup: [`celular-login.html`](celular-login.html). Os botões "Entrar" e "Criar conta" da barra preta alternam os dois estados.

De cima para baixo:

| Parte | Conteúdo |
|---|---|
| Faixa verde | Vai até a borda do aparelho, na cor do fundo da planta (`#d2f89e`), com os cantos de baixo arredondados (`36px`). Dentro: o logo de uma linha (ícone da carteira com `30px` e "mabi finanças" em `21px`) à esquerda e, embaixo, a planta centralizada (o mesmo desenho em vetor do computador, com `118px` de largura), que cresce ao abrir a tela |
| Frase | "Cuidar do caixa não precisa ser chato.", **centralizada**, Bricolage Grotesque 800, `29px`, com "caixa" marcada em lima e "chato" em coral |
| Formulário | Bloco `#f4f7fa` com contorno, raio `28px`, a `16px` das laterais |

**Formulário:**

- **Título centralizado, sem subtítulo:** "Bem-vindo" no login e "Criar conta" no cadastro.
- **Campos:** os mesmos do computador (Email e Senha; no cadastro, Nome completo, Email, Senha e Confirmar senha), com `14px` de respiro e texto de `15.5px`.
- O botão principal e a troca entre login e cadastro continuam. "Esqueceu sua senha?" e o texto dos termos saem, como no computador.

**Em "Criar conta"** a planta some e a faixa verde fica só com o logo, para os quatro campos caberem sem rolar.

**O que muda em relação ao computador:** a frase e o título ficam centralizados e o texto de apoio "Controle total do seu fluxo de caixa…" não aparece. O título "Bem-vindo", sem subtítulo, e o logo da Mabi Finanças valem para os dois.

### Formulário de lançamento

Vale para nova despesa, nova receita e edição. Abre em **tela cheia** (cobre a barra de navegação) depois de escolher o tipo na folha do **+**.

| Parte | Conteúdo |
|---|---|
| Topo | Bloco na cor do tipo (coral `#ffd3c4` para despesa, lima `#d9f99d` para receita), até a borda do aparelho, com os cantos de baixo arredondados (`32px`). Dentro: o ✕ para fechar, o título centralizado ("Nova despesa", "Nova receita", "Editar despesa"…) e o campo **Valor ***, com "R$" e o número em `42px` |
| Descrição * | Campo de texto. Exemplo na despesa: "Ex: Conta de luz, Compra de peças..."; na receita: "Ex: Venda de produto, Prestação de serviço..." |
| Categoria * | Linha que abre uma folha com busca e a lista das categorias ativas do tipo; a escolhida fica com o visto verde |
| Data * | Linha que abre uma folha com o calendário de data única (mês com setas, hoje com contorno, o dia escolhido em círculo escuro, botão "Hoje"). Começa em "Hoje, 01/12/2026" |
| Status | Três botões lado a lado: Pago (ou Recebido), Pendente, Cancelado. Começa em Pendente |
| "+ Observação" | Abre o campo Observações |
| "+ Parcelar" | Abre o bloco Parcelas |
| Pé fixo | "Cancelar" e "Adicionar despesa" (ou "Adicionar receita", "Salvar"). Fica sempre visível; só o meio da tela rola |

**Parcelas:**

- "Número de parcelas" com botões de menos e mais, de 1 a 60, e o botão "Remover".
- Uma linha por parcela: "1/3", a data e o valor, **os dois editáveis**. Tocar na data abre o calendário ("Data da parcela 2").
- O valor é dividido igualmente e as datas caem uma por mês a partir da Data; mudar o número ou a Data refaz a lista.
- Sem valor, descrição e categoria, "+ Parcelar" não abre e avisa: "Preencha valor, descrição e categoria antes de parcelar".
- Nota embaixo: cada parcela vira uma despesa (ou receita) com "(n/N)" no fim da descrição.

**Salvar:** sem os campos obrigatórios, aparece o aviso "Preencha valor, descrição e categoria". Ao salvar, o formulário fecha e aparece "✓ Despesa adicionada", "✓ 4 parcelas adicionadas" ou "✓ Alterações salvas".

**Editar:** o mesmo formulário, com os campos preenchidos e uma lixeira no topo, à direita. A lixeira abre a exclusão em forma de folha ("Excluir despesa?", o cartão do lançamento, "Cancelar" e "Excluir"). Abre pelo botão "Editar" da conta, em Lançamentos e na Agenda.

**Botão "Excluir" das folhas:** vermelho-coral, com a lixeira e o texto **centralizados**.

As regras são as do modal do computador. O que muda: tela cheia em vez de modal, categoria e data em folhas, número de parcelas com menos e mais.

### Sair da conta

"Sair da conta", na primeira tela de Configurações, abre uma folha de confirmação: "Sair da conta?", a frase "Você vai precisar entrar de novo com seu email e senha.", o cartão da pessoa (iniciais, nome e e-mail) e os botões "Cancelar" e "Sair" (escuro). Ao confirmar, o sistema volta para o login. No computador é o [modal de sair](#modal-de-sair).

### Busca

A lupa abre a busca em tela cheia, com o campo em foco e uma seta para voltar.

- **Campo:** pílula com contorno lima de `2px`, texto "Buscar em tudo…" e um ✕ para limpar.
- **Antes de digitar:** "Buscas rápidas" (Vencidas e Pendentes; decidido em 02/12/2026) e "Ir para", com as cinco telas.
- **Digitando:** resultado na hora, em grupos (Telas, Despesas, Receitas) com a contagem; o trecho encontrado fica marcado em amarelo. Procura na descrição e na observação, sem depender de acento (a categoria ficou de fora por decisão de 02/12/2026).
- **Sem resultado:** "Nada encontrado para «termo»."

É a mesma busca global do computador, com outro formato.

### Dar baixa: "Paguei" e "Recebi"

1. O botão abre uma folha que sobe de baixo, sobre o fundo escurecido e desfocado.
2. A folha traz o título ("Marcar como paga?" ou "Marcar como recebida?"), o cartão da conta (ícone, nome, "categoria · quando", valor), a linha "Paga em" com a data ("Hoje, 01/12", que pode ser trocada) e os botões "Cancelar" e "Sim, paguei" / "Sim, recebi".
3. Ao confirmar, a folha fecha, a conta sai da lista sem a tela voltar ao topo e aparece por cerca de 4 segundos um aviso escuro acima da barra: "✓ Aluguel do galpão marcada como paga", com "Desfazer".

**A data escolhida na confirmação é a que fica gravada** como data do pagamento ou do recebimento. Ela vem preenchida com o dia de hoje.


### Ideias descartadas no Celular

| Ideia | Por que saiu |
|---|---|
| Barra com cinco itens e "Mais" | Preferência pela barra com o **+** |
| Menu lateral, como hoje | Idem |
| Barra presa no pé com o **+** no meio e bloco verde no item ativo | "Lançamentos" não cabia no bloco |
| Destaque só pela cor do ícone e do texto, ícone preenchido, pontinho | Destaque fraco demais |
| Bloco com folga, bloco que abre, nome curto ("Contas"), aba | Preferência pela ilha |
| Bolhas soltas | Idem |
| Topo simples, com o saldo num bloco | Preferência pelo topo verde |
| Tela inicial completa, com 6 meses e maior impacto | Rolagem longa demais |
| Lançamentos em blocos de tempo (Hoje, Próximas, Anteriores) | Preferência pela lista dia a dia; o topo dessa versão foi mantido |
| Lançamentos abrindo só no que falta pagar | Idem |
| Agenda com bolinhas e a lista do dia embaixo da grade | Não ficava claro que a lista era do dia tocado |
| Agenda em tira semanal e em lista | Semana ficou pequena; no celular fica só o mês |
| Agenda com o mês em linhas e em bolhas | Preferência pelos valores dentro do dia |
| Dia atrasado com fundo e contorno coral, e faixa coral de aviso | Agressivo demais |
| Aviso de atraso em faixa neutra ou em link de texto | Preferência pelo bloco junto dos totais |
| Relatórios numa rolagem só | Preferência pelas três abas |
| DRE em cascata, com uma barra por passo | Idem |
| Configurações com as seções em abas no topo | Preferência pela lista de seções |
| Login com o formulário em folha e a planta num arco ao lado | Preferência pela planta no topo |
| Login com o logo no centro e a planta no pé | Idem |
| "Nova categoria" no fim da lista, no topo ou como primeira linha, com a barra de navegação na tela | O **+** verde da barra parecia adicionar categoria |
| Total do mês numa faixa fina | Preferência pelo bloco com o valor grande |

## Marca

Mockup: [`marca.html`](marca.html). Mostra o ícone grande, na aba do navegador, em 96, 64, 32 e 16 px, as três versões do logo e um exemplo no canto do login.

**O sistema se chama Mabi Finanças.** Todos os mockups já mostram o nome novo.

**Na barra lateral do computador:** o logo de uma linha no topo, com o ícone da carteira em `26px` de altura e "mabi finanças" em `18px` ("mabi" peso 800, "finanças" peso 700 em `#6b7688`). **No PDF do relatório:** o mesmo logo, pequeno, no canto superior esquerdo da página.

### Ícone

Uma carteira em colagem de papel, no mesmo estilo da planta do login: carteira coral com um fecho redondo escuro, uma nota verde e uma moeda amarela aparecendo por cima.

| Arquivo | O que é |
|---|---|
| [`marca/icone.png`](marca/icone.png) | 1024 × 1024, sobre o fundo gelo (`#eaeef3`) |
| [`marca/icone-transparente.png`](marca/icone-transparente.png) | Só a carteira, recortada, com fundo transparente (631 × 657). É a que entra nos logos |

- **Na aba do navegador:** o ícone sobre o fundo gelo, com os cantos arredondados (22% do lado).
- As imagens vieram de um gerador de imagens e têm a textura de papel. Para os arquivos finais (favicon, ícone de aplicativo), o ícone precisa ser redesenhado em vetor a partir delas (ver pendências).

### Logo

O logo é o ícone de fundo transparente mais o nome escrito em Bricolage Grotesque, a fonte dos títulos do sistema. O nome é texto, não imagem. As três versões foram aprovadas:

| Versão | Como é | Medidas no mockup |
|---|---|---|
| Duas linhas | Ícone à esquerda; "Mabi" grande e "FINANÇAS" pequeno embaixo | Ícone `58px` de altura, `14px` de distância. "Mabi": peso 800, `34px`, espaçamento `-0.03em`. "FINANÇAS": Figtree 700, `12px`, maiúsculas, espaçamento `.2em`, cor `#6b7688`, `4px` abaixo |
| Uma linha | Ícone à esquerda; "mabi finanças" em minúsculas | Ícone `58px`. Peso 800, `32px`, espaçamento `-0.035em`. "finanças" em peso 700 e cor `#6b7688`, a `7px` de "mabi" |
| Empilhada | Ícone em cima, "Mabi Finanças" centralizado embaixo | Ícone `84px`, `8px` de distância. Peso 800, `26px`, espaçamento `-0.03em`. "Finanças" em peso 700 e cor `#6b7688` |

"Mabi" e "mabi" usam a cor de tinta do sistema (`#2b3648`).

Onde cada versão entra ainda não foi decidido (ver pendências). O mockup usa a de uma linha, reduzida (ícone `30px`, texto `20px`), no canto do login.

### Ideias descartadas na Marca

| Ideia | Por que saiu |
|---|---|
| Letra M em arcos, broto, sol com colinas, mascote, moedas em trevo, barras | Bonitas, mas não lembravam finanças |
| Moeda com broto, cofrinho, pilha de moedas, moeda com setas, gráfico com moeda | Preferência pela carteira |

## Modal de sair

Mockup: [`modal-de-sair.html`](modal-de-sair.html). **Novidade:** hoje o sistema sai direto, sem perguntar.

É o mesmo componente do modal de exclusão (largura `440px`, fundo escurecido e desfocado), com outro conteúdo:

| Parte | Conteúdo |
|---|---|
| Título | "Sair da conta?" |
| Subtítulo | "Você vai precisar entrar de novo com seu email e senha." |
| Cartão | Círculo escuro com as iniciais, o nome e o e-mail |
| Rodapé | "Cancelar" à esquerda e "Sair" à direita |

- O botão "Sair" é escuro, como os outros botões principais, e não vermelho: sair não apaga nada.
- **Onde abre:** um botão redondo com o ícone de sair, no rodapé da barra lateral, à direita do nome. Os mockups das outras telas não mostram esse botão; ele vale para todas.
- **Fechar sem sair:** ✕, "Cancelar", `Esc` ou clique fora.
- **Ao confirmar:** o sistema volta para a tela de login.

No celular, a mesma confirmação aparece como folha (ver [Celular](#celular)).

## Dicas

Vale para Receitas e Despesas. Mockup dentro de [`receitas.html`](receitas.html) e [`despesas.html`](despesas.html): clique no botão "Dicas".

- **Onde fica:** botão em formato pílula no cabeçalho, entre a busca e o botão de novo lançamento. Amarelo (`#fff1a8`), com ícone de lâmpada, o texto "Dicas" e a quantidade de dicas disponíveis num selo escuro.
- **Como abre:** ao clicar, abre uma caixa logo abaixo do botão, alinhada à direita, com `400px` de largura.
- **Título:** "Dicas do mês atual (dezembro)", com o nome do mês entre parênteses. Não há aviso separado explicando o período.
- **Período:** as dicas são sempre do mês atual, mesmo que outro período esteja selecionado na tela.
- **Subtítulo:** "O que o sistema percebeu olhando suas despesas." (ou "suas receitas.").
- **Fechar:** botão ✕ ou clique fora.
- **Por que é um botão:** as análises não ocupam a tela nem precisam ser dispensadas uma a uma. Avisos fixos na tela foram descartados por isso.
- **Sem dicas:** o botão fica, sem o número, e a caixa diz "Nenhuma dica para dezembro ainda.".

Cada dica é um cartão com um ícone colorido e uma frase curta, com o dado principal em negrito.

| Dica | Despesas | Receitas |
|---|---|---|
| Ainda não lançadas | "Todo mês você lança em Contador, Seguro do galpão e Água, que ainda não têm nada em dezembro." Um botão "+ categoria" para cada uma | Mesma lógica com as receitas |
| Categoria que mais mudou | "Peças e insumos subiu 18% contra novembro até o dia 14: de R$ 19.900 para R$ 23.480." Atalho "Ver essas despesas" | "Venda de peças caiu 10% contra novembro até o dia 14…" Atalho "Ver essas receitas" |
| Proporção | "As despesas pagas já consomem 73% das entradas de dezembro. Em novembro, nesta altura do mês, eram 68%." | "Você já recebeu 85% do que lançou em dezembro. Faltam R$ 12.400,00." |
| Maior lançamento | "Seu maior gasto do mês foi Folha de pagamento, R$ 18.600,00 no dia 10." | "Sua maior receita do mês foi …" |

Como cada dica é calculada (cancelados ficam fora de todas; "corte" é o mesmo dia de hoje no mês anterior, ou o último dia dele):

- **Ainda não lançadas:** categoria com lançamento fora parcela em cada um dos 3 meses anteriores e nenhum lançamento no mês atual. O "+ categoria" abre o modal preenchido com categoria, descrição e valor do lançamento mais recente dela no mês passado, no mesmo dia deste mês.
- **Categoria que mais mudou:** lançado (pago e pendente) no mês até hoje contra o mês anterior até o corte; vence a maior diferença em reais entre as categorias que têm valor nos dois lados. "Ver essas …" abre o mês atual filtrado pela categoria.
- **Proporção (Despesas):** despesas pagas ÷ receitas recebidas, até hoje, contra o mesmo cálculo até o corte. Some sem recebimento no mês; a comparação some sem recebimento no mês anterior.
- **Proporção (Receitas):** recebido ÷ lançado no mês inteiro; sem o "Faltam" quando não falta nada.
- **Maior lançamento:** o de maior valor no mês inteiro; no empate, o mais antigo.

## Busca global

Vale para o sistema inteiro, em todas as telas.

- **Onde fica:** campo em formato pílula no canto superior direito, com o texto "Buscar em tudo…" e a indicação `Ctrl K`.
- **Como abre:** clique no campo ou `Ctrl+K`. Abre uma caixa centralizada na tela (largura `640px`), com o fundo escurecido e desfocado.
- **Resultados em tempo real:** atualizam a cada tecla, sem botão de buscar.
- **Onde procura:** receitas e despesas do ano corrente (descrição e observação, como a busca das telas de lista; a categoria ficou de fora e o corte no ano corrente faz a contagem bater com o "Ver todas", as duas por decisão de 02/12/2026), páginas do sistema e ações.
- **Sem acento:** "pecas" encontra "Peças", como a busca atual das telas de lista. Limite de 200 caracteres, também como hoje.
- **Grupos de resultado, nesta ordem:** Despesas (com contagem), Receitas (com contagem), Ir para, Ações. Até 4 lançamentos por grupo.
- **Ir para:** "Ver todas as despesas com «termo»" e "Ver todas as receitas com «termo»", que abrem a tela de lista já filtrada, mais as páginas cujo nome casa com o termo.
- **Ações:** Nova receita, Nova despesa, Gerar relatório em PDF.
- **Campo vazio:** mostra os últimos lançamentos, as páginas e as ações de criar.
- **Cada lançamento mostra:** descrição, data, categoria, status e valor; o trecho encontrado fica destacado.
- **Teclado:** `↑` `↓` navegam, `Enter` abre, `Esc` fecha. Clique fora também fecha.
- **Sem resultado:** "Nada encontrado para «termo»."

A busca que já existe dentro de Receitas e de Despesas continua lá.

## Avisos de ok e erro

Mockup: [`avisos.html`](avisos.html). Vale para o sistema todo. Das três opções do mockup, ficou a **A, pílula escura** (decidido em 03/12/2026).

- **Visual:** pílula `#2b3648` com texto branco, um círculo de `26px` na cor do tipo à esquerda e, quando houver, um botão de ação em texto lima. Sombra `0 14px 30px rgba(43,54,72,.28)`.
- **Onde aparece:** no computador, na base da tela, centralizado; no celular, acima da ilha de navegação.

| Tipo | Círculo | Quanto tempo fica | Exemplos |
|---|---|---|---|
| Deu certo | lima `#d9f99d`, com visto | 4 s; com "Desfazer", 6 s | "Receita adicionada", "4 parcelas adicionadas", "Alterações salvas", "Receita excluída", "Serviço Transportes Silva marcada como recebida · Desfazer" |
| Neutro | gelo `#dbe2ea` | 4 s | "Baixa desfeita · A receita voltou para Pendente", "Nada para exportar neste período" |
| Erro do sistema | coral `#ff8f73`, com ✕ | até a pessoa fechar no ✕ ou usar o botão | "Não deu para salvar a receita · Nada foi salvo. Tente de novo." com "Tentar de novo"; "Sem conexão com a internet"; "3 de 4 parcelas salvas"; "Sua sessão expirou" com "Entrar" |
| Carregando | lima, girando | enquanto a ação corre; depois vira "deu certo" ou erro | "Gerando o PDF…", "Salvando 12 parcelas…" |

- **Textos:** curtos, sem "com sucesso!" e sem termo técnico ("Erro interno do servidor" vira "Não deu para salvar a categoria · Nada foi alterado."). O erro sempre diz se algo foi salvo. A lista completa, com o texto de hoje ao lado, está no mockup.
- **Login com sucesso não mostra aviso:** abrir a Tela inicial já confirma.
- **Erro de preenchimento não vira aviso.** Fica no próprio campo, como o formulário de lançamento já faz: contorno `#e2543a` e a frase embaixo em `#c2412d` (Figtree 600, `12px`), que some quando a pessoa corrige. Exemplos: "Informe a descrição.", "As senhas não são iguais.", "Já existe uma categoria com esse nome.", "Email ou senha incorretos.".
- **Ordem de aplicação:** o visual muda para o sistema todo no PR de Receitas; os textos e os erros no campo de cada tela entram no PR dela.

## Investimentos (dinheiro guardado)

Mockup: [`investimentos.html`](investimentos.html). No computador, duas abas clicáveis: Tela inicial com o painel e os modais, e Configurações. No celular, quatro abas: Tela inicial com o cartão, painel em folha, Configurações e as folhas de novo, editar e excluir. Funcionalidade nova, aprovada em 19/12/2026.

**Para que serve:** anotar o que a pessoa tem guardado (cofrinho, poupança, aplicações) e ver quanto cresceu. É uma parte separada: **não entra em nenhum total** de receitas, despesas, saldo, Dicas ou relatórios.

- **Liga e desliga por conta, em Configurações.** Grupo novo "Recursos" no menu, abaixo de "Conta", com o item "Investimentos" e a pílula "Ligado"/"Desligado". A seção tem o interruptor "Acompanhar investimentos e dinheiro guardado" e três textos: "Tudo o que você tem, num lugar só", "Veja quanto o dinheiro cresceu" e "Seu caixa continua igual". No celular, uma linha "Investimentos" sob o rótulo "Recursos", com o interruptor na própria linha.
- **Desligar não apaga nada:** a faixa some da Tela inicial e os investimentos voltam iguais ao ligar de novo.
- **Sem tela nova nem item na barra lateral.** Ligado, a Tela inicial ganha uma faixa "Guardado" no fim, abaixo de "Últimos 6 meses", com o total, a variação desde o mês anterior, uma pílula por investimento e o botão "Abrir". No celular, um cartão no fim da Tela inicial; a ilha de navegação não muda.
- **Painel lateral** (`600px`, abre pela direita; no celular, folha que sobe de baixo quase em tela cheia): total guardado, gráfico "Como cresceu" dos últimos 6 meses, lista "Investimentos" e o botão "+ Novo investimento". Clicar num investimento abre, na própria lista, o histórico de valores anotados e as ações "Atualizar valor" (campo de valor e data ali mesmo, sem modal), "Editar" e a lixeira. Fecha com ✕, `Esc` ou clique fora.
- **Com um investimento só,** o total do painel vira o próprio investimento e o histórico já vem aberto.
- **Valor com histórico:** a pessoa anota o valor de hoje quando olha o banco; cada anotação fica gravada com a data. A diferença entre dois valores junta depósito e rendimento, por isso o texto diz "cresceu", nunca "rendeu", e o painel tem a nota "A diferença entre um valor e outro junta o que você depositou e o que rendeu."
- **Cor:** azul `#dbe6ff` (barras e destaque `#8ea7f0`), para não confundir com lima (entra) e coral (sai).
- **Ícones** (lucide, os mesmos do sistema): `PiggyBank` para a área.

| Tipo | Ícone | Exemplos |
|---|---|---|
| Cofrinho | `PiggyBank` | caixinhas, cofrinho do app |
| Poupança | `Landmark` | |
| Renda fixa | `TrendingUp` | CDB, Tesouro, LCI, LCA |
| Ações e fundos | `ChartCandlestick` | ações, FIIs, ETFs |
| Previdência | `Umbrella` | PGBL, VGBL |
| Outro | `Wallet` | espécie, cripto |

**Modais** (no padrão de `NovaCategoriaModal` e do modal de exclusão; no celular, folhas como as de categoria):

| Modal | Conteúdo |
|---|---|
| Novo investimento | Nome * ("Ex: Cofrinho Nubank, CDB Inter..."), Tipo (grade 3×2), "Quanto tem hoje" * no bloco azul grande, Data (hoje). Botão "Adicionar investimento". Aviso "Investimento adicionado" |
| Editar investimento | Nome, Tipo e a lista "Valores anotados", cada um com lápis (corrige ali mesmo) e lixeira. No celular, a lixeira do investimento fica à esquerda dos botões, como em "Editar categoria" |
| Excluir investimento? | Modal de exclusão do sistema, quadrado azul com o ícone do tipo, linha "tipo · atualizado em", valor à direita. Nota: "Os N valores anotados dele também são apagados. O total guardado passa a ser R$ X. Receitas, despesas e relatórios não mudam." |
| Excluir valor anotado? | Aberto pela lixeira de um valor em "Editar". Se for o mais recente, a nota diz qual valor passa a valer |

## Pendências

Estão em [`PENDENCIAS.md`](PENDENCIAS.md): telas que faltam desenhar, decisões em aberto, o que precisa ser resolvido na implementação, problemas do sistema atual encontrados no caminho e os limites dos mockups.

## Direções descartadas

| Direção | Por que saiu |
|---|---|
| Menu lateral com cartões brancos e muito respiro | Espaço em branco demais, sem graça |
| Menu no topo com indicadores, gráficos e tabela | Pesado, cara de painel padrão |
| Blocos com barra lateral e bloco de vencimentos pretos | Preto pesa e causaria estranhamento |
| Editorial, Vidro, Trilha, Carteira | Preferência pela Balança |
| Fundo liso | Preferência pelo pontilhado |

As ideias descartadas dentro de cada tela estão listadas na seção da própria tela.
