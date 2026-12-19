# Pendências da refatoração de UI

Tudo o que ficou em aberto enquanto os mockups foram desenhados. Nada aqui foi aplicado no sistema: até agora só existem os mockups e as especificações desta pasta ([`README.md`](README.md)).

Marque com `[x]` conforme cada item for resolvido.

## 1. Telas que ainda faltam desenhar

- [x] **Configurações** (categorias, grupos do relatório e segurança). Desenhada em `configuracoes.html`.
- [x] **Login** e cadastro. Desenhados em `login.html`.
- [x] **Modal de exclusão**, um só para o sistema todo. Desenhado em `modais-de-exclusao.html`.
- [x] **Versão para celular.** Todas as telas estão em `celular.html` e `celular-login.html`:
  - [x] Lançamentos (lista, filtros, período, Dicas).
  - [x] Formulário de nova despesa e nova receita, com parcelas.
  - [x] Visualizar, editar e excluir um lançamento.
  - [x] Agenda (só a visão do mês).
  - [x] Relatórios (três abas e calendário de período).
  - [x] PDF e tela de carregamento do relatório no celular: não foram desenhados; a princípio são os mesmos do computador. Decidido (07/12/2026): iguais aos do computador.
  - [x] Configurações.
  - [x] Login e cadastro, em `celular-login.html`.
- [ ] **Estados vazios e de erro**: lista sem nenhum lançamento, busca sem resultado nas telas de lista, falha ao carregar. Só o Relatório tem tela de carregamento desenhada. Decidido para Receitas (03/12/2026), e serve de modelo para Despesas: carregando com três pontinhos nos blocos e na lista, que mantêm a altura que tinham (decidido em 03/12/2026, para a tela não piscar ao filtrar ou buscar); erro com aviso e "Não foi possível carregar"; período vazio com R$ 0,00 e "Nenhuma receita neste período." + "+ Nova receita"; filtro sem resultado com "Nenhuma receita com esses filtros." + "Limpar filtros". Decidido para Relatórios (07/12/2026): continua o aviso "Relatório gerado com sucesso!"; na falha, aviso "Não deu para gerar o relatório" com "Tentar de novo" e, no lugar do conteúdo, "Não foi possível carregar o relatório." com o mesmo botão. Decidido para o Calendário (07/12/2026): o modelo de Receitas, com três pontinhos nos blocos e no calendário, "Não foi possível carregar" com "Tentar de novo" e o mês vazio com a grade normal e R$ 0,00; se em produção passar de ~1 s, usar a tela de carregamento do Relatório. Trocado em 09/12/2026: no Início, em Receitas, Despesas e no Calendário o carregando é o Skeleton do shadcn no formato do conteúdo (barra no lugar de valor, linhas no lugar de lista, grade no lugar do mês), no lugar dos três pontinhos; nessas quatro telas a checagem de sessão também já mostra o skeleton; o Relatório continua com as bolinhas e Configurações com os três pontinhos. As outras telas continuam em aberto.
- [ ] **Textos dos avisos e erros no campo nas outras telas** (README "Avisos de ok e erro"). O visual novo vale para o sistema todo a partir do PR de Receitas. Parcial (PR de Despesas): textos novos nos avisos de baixa, desfazer, exclusão e falha ao carregar. Parcial (PR de Relatórios): "Relatório gerado com sucesso!", "Não deu para gerar o relatório" com "Tentar de novo" e "Não deu para gerar o PDF". Configurações feita (PR de Configurações). Login e cadastro feita (PR de Login). Falta: a falha ao trocar a senha em Configurações (`useSenha.ts`) diz só "Não deu para salvar", sem dizer se algo foi salvo, como o README pede.

## 2. Decisões que dependem de você

### Geral

- [x] **Nome do sistema.** Decidido: **Mabi Finanças**. Ícone e logo em `marca.html`.
- [ ] **Qual versão do logo vai em cada lugar** (barra lateral, login, PDF do relatório). As três foram aprovadas; falta distribuir. Parcial (07/12/2026): no PDF do relatório vai o da barra lateral (ícone da carteira + "mabi finanças"). Parcial (08/12/2026): no login vai o de uma linha; a barra lateral continua em aberto.
- [x] **Lançamentos cancelados** ficam fora de todos os totais novos (a receber, a pagar, saldo previsto, dicas)? Decidido: ficam fora de todos os totais, inclusive Entradas e Saídas do mês, que hoje somam os cancelados.

### Tela inicial

- [x] **"Próximos vencimentos"** mostra só despesas pendentes ou também receitas a receber? Decidido: despesas e receitas pendentes, como no celular.
- [x] **Últimas atividades em duas listas** (receitas de um lado, despesas do outro). Hoje é uma lista só, em ordem de data. Confirmar que a mudança de hábito é aceitável. Decidido: duas listas, exatamente como no mockup.

### Busca global

- [x] **Ao escolher um lançamento**, a busca abre a visualização dele (como no Calendário), o modal de edição ou a tela de lista já filtrada? Decidido: vai para a tela de Receitas ou de Despesas onde o lançamento está.

### Receitas e Despesas

- [x] **"Recebi" e "Paguei" nas listas**: usar a mesma confirmação do Calendário? A especificação dessas duas telas ainda diz "em um clique", mas no Calendário ficou decidido pedir confirmação. Decidido (02/12/2026): no computador, a mesma confirmação do celular, com a data e o "Desfazer".
- [x] **"Contra o mês anterior"** quando o período é um ano inteiro ou um intervalo de meses: compara com o período anterior de mesmo tamanho, ou o bloco some? Decidido (02/12/2026): compara com o período anterior de mesmo tamanho (Jan – Mar 2026 contra Out – Dez 2025; o ano contra o ano anterior).
- [x] **Observação recolhida** atrás do botão "+ Observação": hoje o campo fica sempre visível. Sugestão: ao editar um lançamento que já tem observação, abrir já expandido. Decidido: recolhida na criação; na edição abre expandida quando já há observação.

### Dicas

- [x] **Funcionalidade das Dicas** (tarefa própria): no PR de Receitas entra só o botão "Dicas" no cabeçalho, sem o selo de quantidade e sem abrir a caixa. O cálculo das quatro dicas, para Receitas e Despesas, e as decisões abaixo ficam para essa tarefa. Feito (14/12/2026), na branch `chore/finalizacao`.
- [x] **Sem nenhuma dica no mês**: o botão some ou fica sem o número? Decidido (10/12/2026): fica sem o número, e a caixa abre com o aviso de que não há dicas.
- [x] **Botão "+ nome"** da dica "ainda não lançadas": abre o modal já preenchido com descrição, categoria e valor do mês passado, ou lança direto? Decidido (10/12/2026): abre o modal preenchido com categoria, descrição e valor do lançamento mais recente da categoria no mês passado.

### Calendário

- [x] **Contas pagas e recebidas no Calendário**: hoje ele só mostra pendentes, e o dia passado fica vazio. Decidido (17/12/2026): mostram apagadas, depois das pendentes, sem entrar nos totais (que passam a dizer "Falta pagar" e "Falta receber"); no Mês, pagas e recebidas são grupos separados com a regra das pendentes (uma a uma até 2, resumo a partir de 3), e as 3 vagas da célula vão primeiro para as pendentes, depois pagas, depois recebidas; a conta paga abre só para leitura; vale para Mês, Semana, Lista e celular.
- [x] **Baixa no Calendário**: o README do Calendário põe a confirmação dentro da visualização, sem data e sem Desfazer. Decidido (07/12/2026): a mesma baixa de Receitas e Despesas, com a data (gravada no lançamento) e o "Desfazer".
- [x] **Número da semana**: hoje aparece na lateral da visão Mês; o mockup não tem. Alguém usa? Decidido (07/12/2026): sai, como no mockup.
- [x] **Grade de horas** nas visões Semana e Dia: hoje existe (8h às 19h); o mockup tirou, porque as contas não têm horário. Confirmar. Decidido (07/12/2026): sai, como no mockup.
- [x] **Dia cheio** (resumo "6 despesas" na visão Mês): indicar quando alguma delas está vencida? Hoje só o painel lateral mostra. Decidido (07/12/2026): sim, o resumo de despesas fica em coral forte quando alguma está vencida, e o de receitas em âmbar quando alguma está atrasada.
- [x] **Cor de atraso**: ficou coral forte para despesa vencida e âmbar para receita atrasada. Alternativa não testada: uma cor única de atraso para os dois tipos. Decidido (03/12/2026): âmbar para receita atrasada em todo o sistema, inclusive na pílula de status de Receitas (o README de Receitas dizia coral).

### Relatórios

- [x] **Base da coluna "% rec. líq."**: receita líquida (como está, com a Receita Bruta em 106,4%) ou receita bruta? Decidido (07/12/2026): receita líquida, como no mockup.
- [x] **Comparação do bloco de Receita líquida** quando o período é Trimestre, Ano ou personalizado: contra qual período? Decidido (07/12/2026): o período anterior de mesmo tamanho, como em Receitas e Despesas. A `/api/relatorio` passa a calcular o DRE do período anterior com o mesmo `calcularDre`, sem mudar o cálculo.
- [x] **Lucro no tooltip** do gráfico: é um acréscimo; hoje o tooltip mostra receitas e despesas. Manter? Decidido (07/12/2026): sim, mostra o lucro.
- [ ] **Indicadores de Performance**: testar com dados reais antes de fechar o formato (pedido seu).

### Configurações e modal de exclusão

- [x] **Excluir uma categoria em uso**: o mockup dizia que os lançamentos continuam com o nome antigo (suposição a partir do banco). Decidido (08/12/2026): bloqueado; o modal avisa e oferece Desativar.
- [x] **Renomear uma categoria em uso**: conferido, o sistema já leva o nome novo para os lançamentos (`categoriaApi/[id]`, PATCH).
- [x] **Botão "Excluir" em vermelho-coral**: é a única cor de perigo do sistema. Alternativa: escuro como os outros botões principais. Decidido (03/12/2026): vermelho-coral `#e2543a`.
- [x] **Grupos do relatório**: decidido (08/12/2026): sem criação de grupos; cada categoria escolhe uma das quatro partes do relatório.
- [x] **Categorias "sem grupo definido"**: entram em Despesas operacionais, como hoje.

### Celular

- [x] **Topo verde com saldo negativo**: decidido, a faixa muda de cor quando o saldo do mês é negativo. Tom decidido: coral `#ffd3c4`.
- [x] **Data na confirmação de baixa**: decidido, a data escolhida na confirmação é a que fica gravada como data do pagamento ou do recebimento.
- [x] **"Desfazer" e a data na confirmação**: existem só no celular. Levar para o computador também? Decidido (02/12/2026): sim, o computador usa a mesma confirmação do celular.
- [x] **Receitas nos "Próximos vencimentos"**: no celular entram junto com as despesas. No computador também (ver Tela inicial).
- [ ] **Lançamentos no celular**: três simplificações a confirmar com o uso: "Vencida" dentro de "Pendente", período sem atravessar anos e a busca só pela lupa global.
- [x] **Agenda no celular**: etiquetas com valores acima de 100 mil ficam apertadas na largura do dia; definir a abreviação (por exemplo, "125 mil" sem casa decimal). Decidido (07/12/2026): abaixo de mil, inteiro ("980"); de mil a 99,9 mil, uma casa ("2,9 mil"); de 100 mil a 999 mil, sem casa ("125 mil"); a partir de 1 milhão, uma casa ("1,2 mi").
- [x] **E-mail no cartão da pessoa**, em Configurações: decidido (08/12/2026): mostra, como no mockup.
- [x] **Login do computador**: decidido, passa a ter "Bem-vindo" sem subtítulo e o logo da Mabi Finanças, como o celular.
- [x] **Subtítulo do cadastro**: tirei também "Crie sua conta para começar a usar o sistema", no celular e no computador, para os dois estados ficarem iguais. Decidido (08/12/2026): sai.
- [x] **Botão de sair no computador**: ficou no rodapé da barra lateral, ao lado do nome (decisão minha; os mockups aprovados não tinham esse botão). Confirmar o lugar. Decidido: rodapé da barra lateral, à direita do nome, como em `modal-de-sair.html`.
- [x] **Exemplo do campo Descrição na despesa**: "Ex: Conta de luz, Compra de peças...". Confirmar o texto, que vale também para o computador. Decidido: confirmado.
- [x] **Buscas rápidas**: os cinco atalhos do mockup são exemplos. Definir quais são (fixos ou as últimas buscas da pessoa). Decidido: fixos, só Vencidas e Pendentes.
- [x] **A partir de que largura** o sistema troca a barra lateral pela ilha. Decidido: abaixo de 1024px vira ilha (celular e tablet em pé); de 1024px para cima, barra lateral.

### Login e cadastro

- [x] **Lista de recursos** ("Gestão de Receitas", "Controle de Despesas", "Relatórios Detalhados"): existe no painel de hoje e não está no mockup aprovado. Decidido (08/12/2026): sai.
- [x] **Ilustração da planta**: redesenhada em vetor, dentro de `login.html` e `celular-login.html`, para poder ser animada. `login-planta.webp` fica só como referência do desenho original.
- [ ] **Planta em vetor**: os caules ficaram mais finos e a textura de papel mais lisa que na imagem original. Avaliar se precisa de retoque.
- [x] **Erros e carregando**: senha errada, email já cadastrado, senhas diferentes e botão em espera não foram desenhados. Decidido (08/12/2026): campo vazio "Preencha este campo"; email sem `@` "Informe um email válido."; senha com menos de 6 "A senha deve ter pelo menos 6 caracteres."; confirmação diferente "As senhas não são iguais."; login errado "Email ou senha incorretos." na senha; email já cadastrado "Já existe uma conta com esse email." no email; falha ao entrar "Não deu para entrar · Tente de novo."; falha ao criar "Não deu para criar a conta · Tente de novo."; conta criada "Conta criada · Entre com seu email e senha", voltando para Entrar; botão "Entrando…" / "Criando conta…", desabilitado.
- [x] **Tela estreita**: frase, planta e formulário lado a lado pedem cerca de 1400px de largura (abaixo disso a frase encosta no arco). Decidido (08/12/2026): de 1024px para cima, o mockup inteiro com a escala reduzida onde não cabe (`.73` a partir de 1024px, `.83` a partir de 1152px, `.92` a partir de 1280px, `1` a partir de 1376px); abaixo de 1024px, o layout do celular.

## 3. O que precisa ser resolvido na hora de implementar

### Cálculo do relatório (a mudança mais funda da refatoração)

- [x] **Hoje o DRE reconhece as linhas pelo nome exato da categoria**, escrito no código (`src/lib/hooks/useCalcDre.ts`: "Fornecedores", "Salário", "Frete", "Contador"…). Categoria com outro nome cai como linha solta dentro de Despesas operacionais. Feito (08/12/2026, PR de Configurações): o cálculo soma pela parte gravada na categoria (`dre_grupo`), cada categoria com a própria linha.
- [x] **O grupo do DRE existe no banco** (`dre_grupo` e `dre_subgrupo` em `categorias`), mas nenhuma tela nem a API de categorias o define: toda categoria criada pela tela nasce como "Outros". Feito (08/12/2026): Configurações escolhe a parte; categoria nova sem parte nasce em Despesas operacionais, e a de receita em Receita bruta.
- [x] **Para a coluna "Onde aparece no relatório" funcionar**, a API de categorias precisa gravar o grupo e o cálculo precisa usar o grupo em vez do nome. Feito (08/12/2026): a API grava `dreGrupo` no POST e no PATCH.
- [x] **Para os grupos criados pelo usuário**, falta uma tabela de grupos (nome, posição, usuário) e o cálculo, a tela de Relatórios e o PDF precisam montar os grupos a partir dela. Decidido (08/12/2026): sem criação de grupos; ficam as quatro partes do relatório.
- [x] **Migração**: classificar as categorias que já existem no grupo certo, a partir dos nomes que o código reconhece hoje, para o relatório não mudar de um dia para o outro. Feito (17/12/2026): rodou em produção antes do merge na `main`; o script e a regra antiga por nome saíram do repo depois.

### Dados que as telas novas pedem e o sistema ainda não entrega

- [x] **Totais novos.** A Tela inicial usa `/api/resumo` para os totais a receber e a pagar, a comparação e os últimos 6 meses, e calcula o saldo previsto com esses dados. Os resumos de Receitas e Despesas calculam no banco os totais já recebido × a receber e já pago × a pagar, a comparação, os últimos 6 meses e os totais por categoria. Despesas mostra também a variação por categoria.
- [x] **Contagem por status** nos botões de filtro. Os resumos calculam a contagem de Todos, Pendente e Recebido em Receitas ou Pago em Despesas. O botão Cancelado aparece sem número.
- [x] **Ordem "Hoje primeiro"** (Hoje, Próximas, Anteriores) com paginação. `/api/receitaApi` e `/api/despesaApi` aceitam `ordem=hoje|novas|antigas` e devolvem o subtotal de cada dia.
- [x] **Período por intervalo de meses e entre anos.** Receitas e Despesas usam o mesmo seletor de período, com mês, intervalo e ano inteiro. No computador, o intervalo pode atravessar anos.
- [x] **Busca global**: uma consulta que procure em receitas e despesas ao mesmo tempo, por descrição, observação e categoria, sem acento. Feito na rota `/api/busca` (PR da Tela inicial): descrição e observação, sem acento; a categoria ficou fora e a busca procura só no ano corrente, as duas por decisão da Larissa (02/12).
- [x] **Calendário**: hoje ele baixa todas as páginas de receitas e de despesas no navegador para filtrar as pendentes (`useCalendarData.tsx`). Com o volume crescendo, vale consultar só as pendentes do período. Feito (PR do Calendário): a rota `/api/calendario` devolve só as pendentes do intervalo visível, as atrasadas e os totais do topo, calculados no banco; o `useCalendarData.tsx` foi apagado.

### Marca

- [x] **Trocar o nome antigo por Mabi Finanças** nos mockups: feito na barra lateral de todas as telas, no login e no cabeçalho do PDF. Falta só no sistema (ver "Nome inconsistente", na parte 4).
- [ ] **Redesenhar o ícone em vetor** a partir de `marca/icone.png`. A imagem veio de um gerador e serve de referência; o arquivo final precisa ser SVG.
- [ ] **Gerar os arquivos do ícone** a partir do vetor: favicon da aba do navegador e ícone de aplicativo. Em 16 px a nota e a moeda quase somem; avaliar uma versão simplificada só para esse tamanho.
- [x] **Título da aba do navegador**: hoje é "FluxoCaixa" (`src/app/layout.tsx`). Feito: "Mabi Finanças" no `metadata` do `layout.tsx` (PR da Tela inicial).

### Data do pagamento

- [x] **Não existe campo para a data em que a conta foi paga ou recebida.** As tabelas de despesa e de receita só têm `data` e `status` (`src/db/schema/despesa.ts`, `src/db/schema/receita.ts`). Para gravar a data escolhida na confirmação de baixa, falta criar esse campo, ou decidir que a baixa altera a própria `data` do lançamento. Decidido (02/12/2026): a baixa altera a própria `data`; o lançamento passa para o dia escolhido na confirmação, sem campo novo.

### Regras a definir

- [x] **Dica "ainda não lançadas"**: como reconhecer que um lançamento do mês passado é "o mesmo" deste mês. Comparar a descrição falha quando o nome é escrito diferente a cada vez. Parcelados ("(2/6)") não devem contar como faltando. Decidido (10/12/2026): pela categoria; entra na dica a categoria com lançamento (fora parcelas) em cada um dos 3 meses anteriores e nenhum no mês atual.
- [x] **Dica "nesta altura do mês"** ("em novembro, nesta altura, eram 68%"): definir o corte (mesmo dia do mês anterior). Decidido (14/12/2026): mesmo dia do mês anterior, ou o último dia dele quando não existe.
- [x] **Paginação com os três blocos**: a contagem segue a ordem da tela, então um mês com muitas datas futuras empurra as anteriores para a página 2. Decidido (03/12/2026): aceito, uma paginação só na ordem da tela.
- [x] **"Vencida" e "próximos 7 dias".** O resumo de Despesas calcula no banco a quantidade e o total das pendentes com data anterior a hoje (vencidas). Os próximos 7 dias saíram do aviso por decisão da Larissa (04/12/2026), e a API não os calcula mais.

### Tamanhos de tela

- [ ] **Teste de responsividade e leitura no sistema inteiro**, do login até a última tela, com o agent-browser, em 390 (celular), 768 (tablet em pé), 1024 (tablet deitado), 1920×1080 e 1920×1200. Conferir: nada estourando a largura ou sobreposto; texto e números legíveis; texto longo cortado com reticências e com o texto inteiro acessível de outro jeito; valores em dinheiro nunca cortados; área de toque confortável. Corrigir o que falhar. Cada tela passa por isso antes de abrir o PR dela (regra no `CLAUDE.md`); no fim da refatoração, uma rodada no sistema inteiro.
- [x] **Sem "Sair" no celular entre a ilha e Configurações**: a ilha substituiu o menu antigo no PR da Tela inicial, e o círculo das iniciais leva só para Configurações. Feito (PR de Configurações): o "Sair da conta" do celular voltou, com folha de confirmação.

### Componentes

- [x] **Rodapé fixo nos modais**: com muitas parcelas, só a lista de parcelas rola. Nos mockups o modal inteiro rola e os botões saem da tela. Feito no modal novo de lançamento (`LancamentoModal`) e no pé fixo da tela cheia do celular (PR da Tela inicial).
- [x] **Calendário de data única** no visual do sistema para os campos de data dos modais e das parcelas. Os mockups do computador usam o campo de data do navegador só por simplificação; o modelo é o calendário de data única do formulário do celular (`celular.html`, atalho "Nova despesa", campo Data). Feito: `CampoData` (`Popover` + `Calendar` do shadcn) no computador e `FolhaData` (folha com botão "Hoje") no celular, na data do lançamento e de cada parcela.
- [x] **Seleção de categoria com busca** (há usuários com mais de 30 categorias). Feito: `CategoriaCombobox` (`Popover` + `Command`, busca sem acento) no computador e `FolhaCategoria` no celular.
- [x] **Fontes** Bricolage Grotesque e Figtree: carregar no sistema e registrar no gerador de PDF (`@react-pdf/renderer`). Parcial (PR da Tela inicial): carregadas no sistema com `next/font`. Feito (PR de Relatórios): registradas no PDF a partir de TTF estáticos em `public/fonts/` (Figtree 500 a 800 e Bricolage Grotesque 800, com a licença OFL).
- [x] **"De cada R$ 100"**: a fatia de despesas financeiras é estreita demais para ter rótulo; hoje aparece só na legenda. Feito (PR de Relatórios): a fatia abaixo de R$ 5 fica sem rótulo na barra, e o valor dela vai no fim da última legenda ("Lucro · e R$ 2,60 de despesas financeiras"); a parte sem gasto no período não aparece. Decidido (07/12/2026) para o prejuízo: a barra mostra só os gastos, proporcionais e na largura toda, e a legenda termina com "Prejuízo de R$ X a cada R$ 100" em coral.
- [ ] **Versão do Next**: o `AGENTS.md` do projeto avisa que esta versão tem mudanças em relação ao que é conhecido. Ler o guia em `node_modules/next/dist/docs/` antes de escrever código.

## 4. Problemas do sistema atual encontrados no caminho

Não fazem parte do redesenho, mas apareceram ao ler o código. Somem naturalmente se a tela for refeita; ficam registrados para não se repetirem.

- [x] **Relatórios**: o card de Receita Líquida mostra "+8% vs mês anterior" fixo no código (`src/app/relatorio/page.tsx`); não é calculado. Corrigido (PR de Relatórios): a `/api/relatorio` calcula o período anterior de mesmo tamanho, e o bloco mostra a variação real ("▲ 12% contra novembro") ou "Sem base para comparar".
- [x] **Calendário**: selecionar uma data abre um `alert` do navegador com "Data selecionada" e a caixa de detalhes da conta é montada à mão, fora do visual do sistema (`src/components/calendar.tsx`). Feito (PR do Calendário): o FullCalendar e o `calendar.tsx` saíram; selecionar um dia atualiza o painel "Dia selecionado" (no celular, abre a folha do dia) e a conta abre na visualização do sistema.
- [x] **Modal de despesa**: o exemplo do campo Descrição é "Ex: Venda de produto, Prestação de serviço...", copiado do modal de receita (`src/components/despesaModal.tsx`). Feito: o lançamento novo usa "Ex: Conta de luz, Compra de peças..." na despesa (`textosDoTipo`); o modal antigo foi apagado.
- [x] **Relatórios**: o cálculo do DRE imprime no console do navegador as contas de água e luz de cada período (`console.log` em `src/lib/hooks/useCalcDre.ts`). Corrigido (PR de Relatórios): o `console.log` saiu, sem mudar o cálculo.
- [x] **Menu do celular**: hoje ele só leva a Dashboard, Receitas, Despesas e Calendário; Relatórios e Configurações não têm entrada pelo celular (`src/components/menuMobile.tsx`). Feito: o menu antigo foi apagado e a ilha de navegação leva a Início, Lançamentos, Agenda e Relatórios; Configurações abre pelo círculo das iniciais no topo da Tela inicial.
- [x] **Login**: o link "Esqueceu sua senha?" aponta para `/forgot-password`, e essa página não existe em `src/app` (`src/app/login/page.tsx`). Decidido (08/12/2026): o link sai, junto com os termos (as páginas nunca existiram).
- [x] **Nome inconsistente**: a barra lateral diz "Flow Cash" e o título da aba do navegador diz "FluxoCaixa" (`src/components/sidebar.tsx`, `src/app/layout.tsx`). Feito: "mabi finanças" na barra lateral e "Mabi Finanças" na aba. Decidido (08/12/2026): a tela de login já diz Mabi Finanças. Feito (08/12/2026): `src/app/manifest.ts` diz "Mabi Finanças" (nome do app quando instalado).

## 5. Limites dos mockups

Para não confundir mockup com comportamento final:

- Os dados são fictícios e, em alguns pontos, só ilustrativos (por exemplo, os totais dos blocos do topo do Calendário não mudam ao dar baixa numa conta).
- O selo amarelo "novo" marca o que não existe hoje. Não faz parte do design.
- A barra preta no topo de cada mockup é só do mockup.
- As fontes vêm do Google Fonts: sem internet, os mockups abrem com outra fonte.
- **Receitas e Despesas**: os botões da lista ("Recebi", "Paguei", editar, excluir) e os filtros de status e categoria são só visuais. Funcionam o seletor de período, o de ordem, o botão "Dicas" e o modal.
- **Calendário**: as setas não trocam de mês (só há dezembro). A aba "Todas as pendentes" não filtra.
- **Relatórios**: trocar o período não muda os números. "Exportar PDF" não gera arquivo; o PDF é uma aba do mockup.
- **Busca global**: escolher um resultado só mostra o aviso "Abriria: …".
- Nenhum mockup foi testado em tela pequena.
