# Refatoração de UI

Registro das decisões de design tomadas para o novo visual do sistema. Cada tela aprovada tem um mockup HTML nesta pasta e uma seção neste arquivo.

| Tela | Mockup | Situação |
|---|---|---|
| Tela inicial (Dashboard) | [`tela-inicial.html`](tela-inicial.html) | Aprovada em mockup |
| Busca global | dentro de `tela-inicial.html` | Aprovada em mockup |
| Receitas (lista e modal de nova receita) | [`receitas.html`](receitas.html) | Aprovada em mockup |
| Despesas (lista e modal de nova despesa) | [`despesas.html`](despesas.html) | Aprovada em mockup |
| Dicas | dentro de `receitas.html` e `despesas.html` | Aprovada em mockup |
| Relatórios (tela, calendário de período, PDF e carregamento) | [`relatorios.html`](relatorios.html) | Aprovada em mockup |
| Calendário (quatro visões, visualização e modais) | [`calendario.html`](calendario.html) | Aprovada em mockup |
| Configurações (categorias, grupos do relatório, segurança) | [`configuracoes.html`](configuracoes.html) | Aprovada em mockup |
| Modal de exclusão (um só para o sistema todo) | [`modais-de-exclusao.html`](modais-de-exclusao.html) | Aprovado em mockup |
| Login e cadastro | [`login.html`](login.html) | Aprovada em mockup |

O que ficou em aberto está em [`PENDENCIAS.md`](PENDENCIAS.md).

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
┌────────┐  Olá, {nome} · Visão geral…                       [ Buscar em tudo…  Ctrl K ]
│ menu   │  ┌─ ENTRADAS DO MÊS (lima) ──┐ (SALDO DO MÊS) ┌── SAÍDAS DO MÊS (coral) ─┐
│ Início │  │ R$ total · N receitas     │               │ R$ total · N despesas     │
│ Receit.│  │ 3 últimas receitas        │               │ maior impacto: categoria  │
│ Despes.│  │ [+ Nova receita]          │               │ 3 últimas despesas        │
│ Relat. │  └───────────────────────────┘               │        [+ Nova despesa]   │
│ Calend.│  ┌ A RECEBER ┐┌ A PAGAR ┐┌ SALDO PREVISTO ┐┌ CONTRA MÊS ANTERIOR ┐      │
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
| Contra o mês anterior | variação percentual de entradas e de saídas, e diferença em reais do saldo |
| Próximos vencimentos | as 3 despesas pendentes mais próximas, vencidas primeiro |
| Últimos 6 meses | total de entradas e de saídas por mês |

## Receitas

Mockup: [`receitas.html`](receitas.html), com duas abas: a tela e o modal de nova receita. A cor da tela é o lima das entradas.

```
┌────────┐  Receitas  [‹ Dezembro 2026 ▾ ›]   [ Buscar em tudo… Ctrl K ] [Dicas 4] [+ Nova receita]
│ menu   │  ┌ RECEITAS DO MÊS (lima) ─────┐┌ De onde vem ──────┐┌ CONTRA MÊS ANTERIOR ┐
│        │  │ R$ total                    ││ categorias em     ││ + R$ · ▲ %          │
│        │  │ ▓▓▓▓▓▓▓▓▓░░ recebido/a rec. ││ barras            ││ barras de 6 meses   │
│        │  │ N receitas · média          │└───────────────────┘└─────────────────────┘
│        │  └─────────────────────────────┘
│        │  [ busca ] [Todos|Recebido|Pendente|Cancelado] [categoria] [ordem] [10 por página]
│        │  ( ! 2 receitas atrasadas · R$ … ───────────────────────────── [Ver atrasadas] )
│        │  HOJE · 5 receitas ─────────────────────────────────────────── + R$
│        │  ┌ Hoje  15 dez · 5 receitas ───────────────────────────────── + R$ ┐
│        │  │ ↗ descrição [parcela 1/2] [categoria]   [status]  + R$  [Recebi] ✎ 🗑 │
│        │  └──────────────────────────────────────────────────────────────────┘
│        │  PRÓXIMAS · 2 receitas ──────────────────────────────────────── + R$
│        │  ANTERIORES · 4 receitas ────────────────────────────────────── + R$
└────────┘  N receita(s) encontrada(s) · Página 1 de 3            [Anterior] [Próxima]
```

### O que já existe hoje e continua

| Hoje | Na tela nova |
|---|---|
| Título "Receitas" e botão Nova Receita | Cabeçalho; o botão abre o modal |
| Card com o total de receitas do mês (ou filtradas) | Bloco lima "Receitas do mês" |
| Card de média ("Valor médio") | Linha "Média por receita" no bloco lima |
| Card "Categoria com Maior Receita" | Primeiro item do bloco "De onde vem" |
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
| De onde vem | Categorias de receita em barras, da maior para a menor, com o valor. Clicar numa categoria filtra a lista por ela | Novo |
| Contra o mês anterior | Diferença em reais e em percentual contra o mês anterior, e barras com o total de receitas dos últimos 6 meses (mês atual destacado) | Novo |

- **Já recebido** = soma das receitas do período com status `pago`. **Ainda a receber** = soma das com status `pendente`.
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
- **Cada linha mostra:** ícone, descrição, selo "parcela 2/3" quando for parcelada, selo da categoria, observação na linha de baixo quando houver, status, valor e ações. As linhas de um mesmo dia são separadas por tracejado.
- **Status em pílula:** Recebido (lima), Pendente (amarelo `#fff1a8`), Atrasada (coral), Cancelado.
- **Atrasada** é só um jeito de exibir: receita com status `pendente` e data anterior a hoje. No banco ela continua `pendente`.
- **Ações por linha:** editar e excluir (como hoje), mais o botão **Recebi** nas linhas pendentes ou atrasadas, que marca a receita como recebida em um clique, sem abrir o modal. O botão é uma pílula lima, da mesma altura dos outros ícones.
- **Aviso de atrasadas:** faixa amarela em formato pílula acima da lista, com a quantidade, o total e o botão "Ver atrasadas", que filtra a lista. Só aparece quando existe alguma atrasada.
- **Paginação:** 10 por página por padrão. A contagem segue a ordem em que as linhas aparecem (Hoje, Próximas, Anteriores).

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
| Sinal do valor | `+ R$` | `− R$` |
| Status | Recebido, Pendente, Cancelado | Pago, Pendente, Cancelado |
| Pendente com data passada | "Atrasada" | "Vencida" |
| Botão de um clique | "Recebi" | "Paguei" |
| Bloco do total | "Receitas do mês": já recebido × ainda a receber | "Despesas do mês": já pago × ainda a pagar |
| Bloco de categorias | "De onde vem" | "Para onde vai" |
| Botão do cabeçalho e do modal | Nova receita / Adicionar receita | Nova despesa / Adicionar despesa |
| Bloco do valor no modal | Lima | Coral |
| Texto de ajuda das observações | "Informações adicionais (opcional)" | "Informações adicionais sobre a despesa..." |

O selo "Pago" continua em lima e o botão "Paguei" também: lima é a cor de "resolvido" nas duas telas. O item ativo do menu, o mês selecionado e os botões de filtro seguem as mesmas cores de Receitas.

### O que já existe hoje e continua

| Hoje | Na tela nova |
|---|---|
| Título "Despesas" e botão Nova Despesa | Cabeçalho; o botão abre o modal |
| Card "Categoria com Maior Despesa" | Primeiro item do bloco "Para onde vai" |
| Card com o total de despesas do mês (ou filtradas) | Bloco coral "Despesas do mês" |
| Card de média por transação | Linha "Média por despesa" no bloco coral |
| Busca, filtro de categoria, filtro de status (todos, pago, pendente, cancelado), itens por página (5, 10, 20, 50), mês e ano | Iguais aos de Receitas |
| Lista com descrição, categoria, data, observação, valor e status; editar e excluir | Linhas agrupadas por dia, com os mesmos dados e ações |
| Paginação com Anterior e Próxima | Rodapé da lista |

### O que é novo só em Despesas

- **Seta por categoria:** no bloco "Para onde vai", cada categoria mostra a variação contra o mês anterior: ▲ em coral quando subiu, ▼ em lima quando caiu, "igual" quando não mudou. Serve para perceber um custo saindo do controle.
- **Aviso com os próximos 7 dias:** a faixa amarela acima da lista mostra as vencidas (quantidade e total) e, na sequência, quantas despesas vencem nos próximos 7 dias e quanto somam. O botão é "Ver vencidas". As regras são as do Calendário (`src/app/calendario/useCalendario.ts`): vencida = pendente com `diasRestantes < 0`; próximos 7 dias = pendente com `diasRestantes` de 0 a 7.
- **Contra o mês anterior:** quando as despesas sobem, o selo de percentual fica em coral (em Receitas, subir é lima).

Descartados em Despesas: faixa fixa "ainda não lançadas este mês" acima da lista (virou uma dica, ver abaixo); "73% das entradas do mês" dentro do bloco do total (virou uma dica).

Ideia levantada e não desenhada: marcar várias despesas pendentes e pagar todas de uma vez.

## Calendário

Mockup: [`calendario.html`](calendario.html). É a tela que os usuários mais usam, e o redesenho parte disso: o calendário ocupa a tela e dá para resolver as contas sem sair dele.

No mockup, o dia 22 tem 6 despesas e 2 receitas, para testar um dia cheio. Para selecionar um dia cheio, clique no número do dia.

```
┌────────┐  Calendário [‹ Dezembro 2026 ›] [Hoje] [Mês|Semana|Dia|Lista]   [ Buscar em tudo… ]
│ menu   │  ┌ VENCIDAS ┐┌ PRÓXIMAS (7 DIAS) ┐┌ TOTAL DO MÊS ┐┌ A RECEBER NO MÊS ┐
│        │  └──────────┘└───────────────────┘└──────────────┘└──────────────────┘
│        │  ┌ dom seg ter qua qui sex sáb ─────────────┐┌ [Dia selecionado|Todas as pendentes] ┐
│        │  │ 29  30   1   2   3   4   5               ││ 15 de dezembro · hoje                 │
│        │  │  6   7   8   9  10  11  12               ││ [A pagar R$] [A receber R$]           │
│        │  │ 13  14 (15) 16  17  18  19               ││ • conta ............ − R$   [Paguei]  │
│        │  │ 20  21  22  23  24  25  26               ││ • conta ............ + R$   [Recebi]  │
│        │  │ 27  28  29  30  31   1   2               ││ [+ Despesa neste dia][+ Receita…]     │
└────────┘  └──────────────────────────────────────────┘└───────────────────────────────────────┘
```

### O que já existe hoje e continua

| Hoje | Na tela nova |
|---|---|
| Título "Calendário de Vencimentos" | Título "Calendário" |
| Card Despesas Vencidas ("Requer atenção imediata") | Bloco coral no topo |
| Card Próximas (7 dias) | Bloco amarelo no topo |
| Card Total de Despesas do Mês (pendentes do mês atual) | Bloco neutro no topo |
| Calendário com despesas pendentes e receitas pendentes | Mesmos dados: despesa em coral, receita em lima |
| Visões Mês, Semana, Dia e Lista | Botões lado a lado ao lado do título |
| Setas de anterior e próximo, botão Hoje | Pílula com setas e botão "Hoje" |
| "+ mais" quando o dia tem muitas contas | Resumo por tipo (ver "Dia cheio") |
| Clicar numa conta abre uma caixa com tipo, título, data, categoria, status, valor e observações | Abre a visualização (ver abaixo), com os mesmos dados |
| Filtro: Todas Pendentes, Vencidas, Próximas (7 dias), Futuras (+ de 7 dias) | Na aba "Todas as pendentes" do painel lateral |
| Lista "Despesas Pendentes", 5 por página, com "N dias", "Hoje" ou "N dias atraso" | Na aba "Todas as pendentes" do painel lateral |

### O que é novo

- **Bloco "A receber no mês"** no topo: total e quantidade de receitas pendentes, e quantas estão atrasadas.
- **Painel do dia selecionado**, ao lado do calendário: data, dia da semana, total a pagar e a receber do dia, e as contas do dia.
- **"Paguei" e "Recebi"** em cada conta, para dar baixa sem sair do Calendário, com confirmação (ver "Dar baixa").
- **"Despesa neste dia" e "Receita neste dia"**: abrem o modal de cadastro com a data já preenchida com o dia selecionado. No mockup o campo de data fica destacado e com o selo "já preenchida".
- **"Editar"** a partir da visualização da conta.

### Cabeçalho

Título, pílula de período com setas, botão "Hoje", botões das quatro visões e a busca global.

| Visão | Texto do período | O que as setas fazem |
|---|---|---|
| Mês | "Dezembro 2026" | Mês anterior e seguinte |
| Semana | "13 – 19 dez 2026" | Uma semana |
| Dia | "15 de dezembro de 2026" | Um dia |
| Lista | "Dezembro 2026" | Mês anterior e seguinte |

"Hoje" volta para o dia atual em qualquer visão. No mockup, as setas não trocam de mês (só há dados de dezembro).

### Visão Mês

- Grade de 7 colunas, de domingo a sábado, com os dias do mês anterior e do seguinte esmaecidos.
- **Todos os dias têm a mesma altura (`98px`), com ou sem contas.** O calendário nunca muda de tamanho.
- Cada conta é uma etiqueta: o valor primeiro, em negrito, e depois o nome, cortado com reticências.
- **Entrada e saída têm o mesmo tamanho de texto.** Só a cor distingue: coral para despesa, lima para receita.
- Hoje: número do dia numa pílula escura. Dia selecionado: contorno escuro.
- Clicar no dia seleciona e atualiza o painel lateral. Clicar numa etiqueta abre a visualização da conta.

**Dia cheio:** com até 2 contas, o dia mostra as etiquetas. Com 3 ou mais, mostra um resumo por tipo no lugar: uma etiqueta coral "4.495 6 despesas" e uma lima "1.140 2 receitas", com o total e a quantidade. As contas aparecem uma a uma no painel lateral.

### Visão Semana

- Sete colunas, uma por dia, todas com a mesma altura (`430px`).
- Topo da coluna: dia da semana e número grande. Hoje fica numa pílula escura; o dia selecionado tem contorno.
- **Cada conta mostra só o nome e o valor** (sem categoria). O nome fica numa linha, cortado com reticências; o valor embaixo, com sinal e sem "R$".
- Rodapé fixo da coluna: "a pagar" e "a receber" do dia.
- **Dia cheio:** as contas rolam dentro da coluna; o rodapé não sai do lugar. No mockup cabem 5 contas antes de rolar.
- O painel lateral é o mesmo da visão Mês.
- Não há grade de horas. Hoje as visões Semana e Dia mostram das 8h às 19h, mas as contas não têm horário e ficam todas na faixa "todo dia".

### Visão Dia

- O dia ocupa a área principal: título com a data ("· hoje" quando for o caso) e o dia da semana, os totais a pagar e a receber, e as contas em linhas largas.
- Cada linha: ícone do tipo, nome, categoria e prazo, valor e botão "Paguei" ou "Recebi".
- Embaixo, "Despesa neste dia" e "Receita neste dia".
- No lugar do painel lateral fica um mês pequeno, com um ponto nos dias que têm conta (coral, lima, ou metade de cada), para pular de dia. Hoje tem contorno; o dia aberto fica preenchido.
- Dia cheio: a página rola.

### Visão Lista

- Todas as pendentes do mês em sequência, agrupadas por dia.
- Cabeçalho de cada dia: data, dia da semana ("· hoje" quando for o caso) e o total do dia à direita.
- As linhas são as mesmas da visão Dia.
- O painel lateral é o mesmo da visão Mês.

### Painel lateral

Duas abas:

- **Dia selecionado:** data, dia da semana, totais a pagar e a receber, as contas do dia e os dois botões de lançar. Sem contas: "Nada pendente neste dia." Com mais de 3 contas, aparece "8 contas neste dia · role para ver todas", a lista rola por dentro (altura máxima `300px`) e os botões de lançar ficam sempre visíveis.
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
- Nas linhas (Dia, Lista, painel), o prazo vira "Vencida · 1 dia de atraso" em vermelho-tijolo (`#c2412d`).
- A receita atrasada é âmbar, e não um verde mais forte, porque verde forte passaria a ideia de "tudo certo".
- Descartados: faixa lateral vermelha na etiqueta; selo "!" em círculo escuro antes do nome.

### Clicar numa conta: visualização

Clicar numa conta em qualquer visão abre primeiro uma caixa só de leitura (largura `460px`), sobre o fundo desfocado:

- selo do tipo (Despesa ou Receita), na cor do tipo;
- nome da conta;
- valor em destaque, em bloco coral ou lima, com o sinal;
- Data (com o prazo: "1 dia de atraso", "hoje", "em 2 dias"), Categoria, Status e Observações, uma por linha;
- rodapé com três botões: "Fechar" à esquerda; "Editar" (neutro, com ícone de lápis) e "Paguei" ou "Recebi" (verde, com ícone de confirmação) à direita.

"Editar" fecha a visualização e abre o modal de edição preenchido. Abrir a edição direto no clique foi descartado.

### Dar baixa

- "Paguei" (despesa) ou "Recebi" (receita) troca o rodapé da visualização por uma confirmação: "Confirmar que pagou R$ 189,90?" e, embaixo, "A despesa «Internet» passa para Pago e sai da lista de pendentes." Botões "Voltar" e "Sim, paguei" (ou "Sim, recebi").
- Ao confirmar: a caixa fecha, a conta sai do calendário (ele só mostra pendentes) e aparece por cerca de 2 segundos um aviso na base da tela: "Despesa marcada como paga" ou "Receita marcada como recebida".
- "Voltar" retorna aos três botões.
- Os botões "Paguei" e "Recebi" das linhas (painel lateral, visão Dia, visão Lista) abrem a mesma caixa já na etapa de confirmação.
- A baixa muda só o status (`pago`); a data do lançamento não muda.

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

### Ordem da tela

1. Cabeçalho: título e subtítulo, botões de período, busca global, Exportar PDF.
2. Os quatro blocos de totais.
3. Duas colunas: à esquerda o DRE; à direita Indicadores de Performance, Evolução Financeira e Evolução Mensal.
4. "De cada R$ 100 que entraram", por último, porque é o dado menos importante.

### DRE

- Três colunas: descrição, Valor e "% rec. líq.".
- **Linhas com respiro**: `13px` de padding vertical em cada linha e margem maior em torno dos totais. No mockup, o DRE e a coluna da direita terminam na mesma altura, sem espaço em branco sobrando.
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

Página A4, uma folha, papel branco (sem o fundo gelo pontilhado, para não gastar tinta).

1. Topo: nome do sistema à esquerda e "Gerado em 15/12/2026 às 14:32" à direita.
2. Título "Relatório financeiro", subtítulo "Demonstrativo de Resultado do Exercício (DRE)" e uma pílula com o período e as datas ("Mês atual · 01/12/2026 até 31/12/2026").
3. Resumo com os quatro totais e as margens, o Lucro em lima. É novo.
4. DRE completo, com todos os grupos abertos, colunas Valor e "% rec. líq.", totais em faixa cinza-gelo e Lucro em faixa lima.
5. Rodapé: "Relatório gerado automaticamente pelo Sistema de Fluxo de Caixa" e "Página 1 de 1".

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

Mockup: [`configuracoes.html`](configuracoes.html), com quatro abas: a tela, o modal de nova categoria, a seção de grupos do relatório e o modal de novo grupo.

Na barra lateral do sistema, quando a tela aberta é Configurações, o bloco do usuário no rodapé fica destacado em lima.

### Estrutura

Um menu interno à esquerda (largura `250px`) e uma seção por vez à direita.

| Rótulo do menu | Item | Conteúdo |
|---|---|---|
| Categorias | Despesas (com a quantidade) | Tabela de categorias de despesa |
| Categorias | Receitas (com a quantidade) | Tabela de categorias de receita |
| Relatório | Grupos do relatório (com a quantidade) | Grupos do DRE. Seção nova |
| Conta | Segurança | Troca de senha |

O item ativo fica em pílula escura. O formato deixa espaço para novas seções de configuração no futuro.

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
| Onde aparece no relatório | Seleção com o grupo do DRE da categoria. Nova |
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
| Onde aparece no relatório | Botões com os grupos do DRE, inclusive os criados pelo usuário | Só para despesa. Começa em "Despesas operacionais". Dica: "Define em que parte do DRE os lançamentos desta categoria entram. Dá para mudar depois." |

Para receita, os grupos somem e a dica vira "Categorias de receita entram sempre em Receita bruta."

Rodapé: "Cancelar" e "Adicionar categoria".

### Grupos do relatório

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

### Ideias descartadas em Configurações

| Ideia | Por que saiu |
|---|---|
| Dois lados (receitas em lima, despesas em coral, cada categoria uma etiqueta) | Bonita, mas com muitas categorias vira uma nuvem difícil de ler |
| Quadro com as categorias em colunas por grupo do DRE, arrastando para mudar | Larga demais e arrastar é trabalhoso de construir |
| Campo de adicionar categoria direto na tela | Trocado pelo modal, que também pede o grupo do relatório |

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

| O que se exclui | Linha de detalhes | Nota | Botão extra |
|---|---|---|---|
| Despesa ou receita | data · categoria · status | — | — |
| Lançamento parcelado | data · categoria · status · parcela 2/3 | "Só esta parcela é excluída. As outras parcelas continuam." | — |
| Categoria sem uso | tipo · grupo do relatório | "Nenhum lançamento usa esta categoria." | — |
| Categoria em uso | tipo · grupo do relatório | "86 lançamentos usam esta categoria. Eles continuam existindo com o nome «Fornecedores», mas ela deixa de aparecer para novos lançamentos. Se a ideia é só parar de usar, desative." | "Desativar" (só se a categoria estiver ativa) |
| Grupo do relatório | "Grupo do relatório · antes do Resultado Operacional" | "2 categorias estão neste grupo. Elas voltam para Despesas operacionais; nenhum lançamento é apagado." | — |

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
| Logo | Canto superior esquerdo, `44px` da esquerda e `36px` do topo | "fluxo.caixa", Bricolage Grotesque 800, `22px` |
| Frase | À esquerda, centralizada na altura, coluna de `420px` | "Cuidar do caixa não precisa ser chato.", Bricolage Grotesque 800, `56px`, entrelinha 1,14, espaçamento `-0.045em`. "caixa" marcada em lima (`#d9f99d`) e "chato" em coral (`#ffd3c4`): fundo da cor, raio `16px`, respiro lateral `12px` |
| Texto de apoio | `18px` abaixo da frase | "Controle total do seu fluxo de caixa em uma plataforma simples e intuitiva." (o texto de hoje), Figtree 600, `15px`, cor `#55607a` |
| Planta | No centro horizontal da tela, encostada na borda de baixo | Arco de `400px` de largura e 80% da altura, topo totalmente arredondado, base reta que sai pela borda, cor `#d2f89e`. A planta fica na base do arco, com `20px` de folga embaixo |
| Formulário | À direita, a `56px` da borda, centralizado na altura | Cartão de `400px`, fundo `#f4f7fa`, raio `28px`, respiro `30px`, sombra `0 30px 70px rgba(43,54,72,.28)`, sem contorno |

A ilustração é [`login-planta.webp`](login-planta.webp): uma planta em vaso coral com folhas redondas verdes e amarelas, em estilo de colagem de papel. O fundo da imagem é o mesmo verde do arco, para a emenda não aparecer.

### Formulário

| Parte | Entrar | Criar conta |
|---|---|---|
| Título | "Bem-vindo de volta" | "Criar conta" |
| Subtítulo | "Entre com suas credenciais para acessar sua conta" | "Crie sua conta para começar a usar o sistema" |
| Campos | Email, Senha | Nome completo, Email, Senha, Confirmar senha |
| Link | "Esqueceu sua senha?", alinhado à direita | — |
| Botão | "Entrar" | "Criar conta" |
| Troca | "Não tem uma conta? Criar conta" | "Já tem uma conta? Fazer login" |
| Rodapé | "Ao continuar, você concorda com nossos Termos de Uso e Política de Privacidade" | igual |

- **Rótulos:** maiúsculas, `11.5px`, peso 800, espaçamento `.07em`, cor `#55607a`.
- **Campos:** fundo `#eaeef3`, sem borda, raio `14px`, respiro `12px 14px`; em foco, contorno de `2px` em `#9fd43c`.
- **Senha:** "mostrar" / "ocultar" à direita, dentro do campo. No cadastro, vale também para "Confirmar senha".
- **Botão principal:** pílula escura (`#2b3648`) com texto branco, largura total.
- O cartão cresce com o cadastro (quatro campos) e continua centralizado na altura.

### O que já existe hoje e continua

- Login e cadastro na mesma tela, com troca sem recarregar.
- Todos os campos, os textos dos títulos, subtítulos e exemplos, mostrar/ocultar senha, o link "Esqueceu sua senha?" e o texto dos termos.
- Mensagens de erro e o estado de carregando do botão: continuam, mas **não foram desenhados** (ver pendências).

### O que muda

- A lista de três recursos do painel lateral de hoje ("Gestão de Receitas", "Controle de Despesas", "Relatórios Detalhados") sai; no lugar entram a frase e a planta. **É a única coisa removida; confirmar** (está nas pendências).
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

## Dicas

Vale para Receitas e Despesas. Mockup dentro de [`receitas.html`](receitas.html) e [`despesas.html`](despesas.html): clique no botão "Dicas".

- **Onde fica:** botão em formato pílula no cabeçalho, entre a busca e o botão de novo lançamento. Amarelo (`#fff1a8`), com ícone de lâmpada, o texto "Dicas" e a quantidade de dicas disponíveis num selo escuro.
- **Como abre:** ao clicar, abre uma caixa logo abaixo do botão, alinhada à direita, com `400px` de largura.
- **Título:** "Dicas do mês atual (dezembro)", com o nome do mês entre parênteses. Não há aviso separado explicando o período.
- **Período:** as dicas são sempre do mês atual, mesmo que outro período esteja selecionado na tela.
- **Subtítulo:** "O que o sistema percebeu olhando suas despesas." (ou "suas receitas.").
- **Fechar:** botão ✕ ou clique fora.
- **Por que é um botão:** as análises não ocupam a tela nem precisam ser dispensadas uma a uma. Avisos fixos na tela foram descartados por isso.

Cada dica é um cartão com um ícone colorido e uma frase curta, com o dado principal em negrito.

| Dica | Despesas | Receitas |
|---|---|---|
| Ainda não lançadas | "Em novembro você lançou Contador, Seguro do galpão e Água, que ainda não aparecem em dezembro." Um botão "+ nome" para lançar cada uma | Mesma lógica com as receitas |
| Categoria que mais mudou | "Peças e insumos subiu 18% contra novembro: de R$ 19.900 para R$ 23.480." Atalho "Ver essas despesas" | "Venda de peças caiu 10% contra novembro…" Atalho "Ver essas receitas" |
| Proporção | "As despesas já consomem 73% das entradas de dezembro. Em novembro, nesta altura do mês, eram 68%." | "Você já recebeu 85% do que lançou em dezembro. Faltam R$ 12.400,00." |
| Maior lançamento | "Seu maior gasto do mês foi a Folha de pagamento, R$ 18.600,00 no dia 10." | "Sua maior receita do mês foi …" |

## Busca global

Vale para o sistema inteiro, em todas as telas.

- **Onde fica:** campo em formato pílula no canto superior direito, com o texto "Buscar em tudo…" e a indicação `Ctrl K`.
- **Como abre:** clique no campo ou `Ctrl+K`. Abre uma caixa centralizada na tela (largura `640px`), com o fundo escurecido e desfocado.
- **Resultados em tempo real:** atualizam a cada tecla, sem botão de buscar.
- **Onde procura:** receitas e despesas (descrição, observação e categoria), páginas do sistema e ações.
- **Sem acento:** "pecas" encontra "Peças", como a busca atual das telas de lista. Limite de 200 caracteres, também como hoje.
- **Grupos de resultado, nesta ordem:** Despesas (com contagem), Receitas (com contagem), Ir para, Ações. Até 4 lançamentos por grupo.
- **Ir para:** "Ver todas as despesas com «termo»" e "Ver todas as receitas com «termo»", que abrem a tela de lista já filtrada, mais as páginas cujo nome casa com o termo.
- **Ações:** Nova receita, Nova despesa, Gerar relatório em PDF.
- **Campo vazio:** mostra os últimos lançamentos, as páginas e as ações de criar.
- **Cada lançamento mostra:** descrição, data, categoria, status e valor; o trecho encontrado fica destacado.
- **Teclado:** `↑` `↓` navegam, `Enter` abre, `Esc` fecha. Clique fora também fecha.
- **Sem resultado:** "Nada encontrado para «termo»."

A busca que já existe dentro de Receitas e de Despesas continua lá.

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
