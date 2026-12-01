# Pendências da refatoração de UI

Tudo o que ficou em aberto enquanto os mockups foram desenhados. Nada aqui foi aplicado no sistema: até agora só existem os mockups e as especificações desta pasta ([`README.md`](README.md)).

Marque com `[x]` conforme cada item for resolvido.

## 1. Telas que ainda faltam desenhar

- [x] **Configurações** (categorias, grupos do relatório e segurança). Desenhada em `configuracoes.html`.
- [x] **Login** e cadastro. Desenhados em `login.html`.
- [x] **Modal de exclusão**, um só para o sistema todo. Desenhado em `modais-de-exclusao.html`.
- [ ] **Versão para celular** de todas as telas. Hoje existe um menu próprio para telas pequenas (`src/components/menuMobile.tsx`); nenhum mockup foi pensado para celular.
- [ ] **Estados vazios e de erro**: lista sem nenhum lançamento, busca sem resultado nas telas de lista, falha ao carregar. Só o Relatório tem tela de carregamento desenhada.

## 2. Decisões que dependem de você

### Geral

- [ ] **Nome do sistema.** Adiado. Os mockups usam "fluxo.caixa". Candidatos: Giro, Balanço, Entra & Sai, Caixa Clara, Trocado.
- [ ] **Lançamentos cancelados** ficam fora de todos os totais novos (a receber, a pagar, saldo previsto, dicas)?

### Tela inicial

- [ ] **"Próximos vencimentos"** mostra só despesas pendentes ou também receitas a receber?
- [ ] **Últimas atividades em duas listas** (receitas de um lado, despesas do outro). Hoje é uma lista só, em ordem de data. Confirmar que a mudança de hábito é aceitável.

### Busca global

- [ ] **Ao escolher um lançamento**, a busca abre a visualização dele (como no Calendário), o modal de edição ou a tela de lista já filtrada?

### Receitas e Despesas

- [ ] **"Recebi" e "Paguei" nas listas**: usar a mesma confirmação do Calendário? A especificação dessas duas telas ainda diz "em um clique", mas no Calendário ficou decidido pedir confirmação.
- [ ] **"Contra o mês anterior"** quando o período é um ano inteiro ou um intervalo de meses: compara com o período anterior de mesmo tamanho, ou o bloco some?
- [ ] **Observação recolhida** atrás do botão "+ Observação": hoje o campo fica sempre visível. Sugestão: ao editar um lançamento que já tem observação, abrir já expandido.
- [ ] **Pagar várias de uma vez** em Despesas (marcar várias pendentes e dar baixa em todas). Ideia levantada, não desenhada.

### Dicas

- [ ] **Sem nenhuma dica no mês**: o botão some ou fica sem o número?
- [ ] **Botão "+ nome"** da dica "ainda não lançadas": abre o modal já preenchido com descrição, categoria e valor do mês passado, ou lança direto?

### Calendário

- [ ] **Número da semana**: hoje aparece na lateral da visão Mês; o mockup não tem. Alguém usa?
- [ ] **Grade de horas** nas visões Semana e Dia: hoje existe (8h às 19h); o mockup tirou, porque as contas não têm horário. Confirmar.
- [ ] **Dia cheio** (resumo "6 despesas" na visão Mês): indicar quando alguma delas está vencida? Hoje só o painel lateral mostra.
- [ ] **Cor de atraso**: ficou coral forte para despesa vencida e âmbar para receita atrasada. Alternativa não testada: uma cor única de atraso para os dois tipos.

### Relatórios

- [ ] **Base da coluna "% rec. líq."**: receita líquida (como está, com a Receita Bruta em 106,4%) ou receita bruta?
- [ ] **Comparação do bloco de Receita líquida** quando o período é Trimestre, Ano ou personalizado: contra qual período?
- [ ] **Lucro no tooltip** do gráfico: é um acréscimo; hoje o tooltip mostra receitas e despesas. Manter?
- [ ] **Indicadores de Performance**: testar com dados reais antes de fechar o formato (pedido seu).

### Configurações e modal de exclusão

- [ ] **Excluir uma categoria em uso**: o mockup diz que os lançamentos continuam com o nome antigo. É uma suposição a partir do banco (o lançamento guarda o nome da categoria, não um vínculo); a exclusão não foi testada no sistema real. Confirmar o comportamento, ou decidir se excluir categoria em uso deve ser bloqueado.
- [ ] **Renomear uma categoria em uso**: pelo mesmo motivo, os lançamentos antigos podem ficar com o nome antigo. Conferir o que o sistema faz hoje.
- [ ] **Botão "Excluir" em vermelho-coral**: é a única cor de perigo do sistema. Alternativa: escuro como os outros botões principais.
- [ ] **Grupos do relatório**: só três posições possíveis e só para despesa. Confirmar que basta.
- [ ] **Categorias "sem grupo definido"** (as inativas do mockup): onde aparecem no relatório?

### Login e cadastro

- [ ] **Lista de recursos** ("Gestão de Receitas", "Controle de Despesas", "Relatórios Detalhados"): existe no painel de hoje e não está no mockup aprovado. Confirmar que pode sair.
- [ ] **Ilustração da planta**: a imagem do mockup (`login-planta.webp`) foi feita por gerador de imagens e serve como rascunho. Decidir se fica assim ou se é redesenhada em vetor para a versão final.
- [ ] **Erros e carregando**: senha errada, email já cadastrado, senhas diferentes e botão em espera não foram desenhados.
- [ ] **Tela estreita**: frase, planta e formulário lado a lado pedem cerca de 1400px de largura (abaixo disso a frase encosta no arco). Falta definir o que acontece abaixo disso (por exemplo, a planta some primeiro).

## 3. O que precisa ser resolvido na hora de implementar

### Cálculo do relatório (a mudança mais funda da refatoração)

- [ ] **Hoje o DRE reconhece as linhas pelo nome exato da categoria**, escrito no código (`src/lib/hooks/useCalcDre.ts`: "Fornecedores", "Salário", "Frete", "Contador"…). Categoria com outro nome cai como linha solta dentro de Despesas operacionais.
- [ ] **O grupo do DRE existe no banco** (`dre_grupo` e `dre_subgrupo` em `categorias`), mas nenhuma tela nem a API de categorias o define: toda categoria criada pela tela nasce como "Outros".
- [ ] **Para a coluna "Onde aparece no relatório" funcionar**, a API de categorias precisa gravar o grupo e o cálculo precisa usar o grupo em vez do nome.
- [ ] **Para os grupos criados pelo usuário**, falta uma tabela de grupos (nome, posição, usuário) e o cálculo, a tela de Relatórios e o PDF precisam montar os grupos a partir dela.
- [ ] **Migração**: classificar as categorias que já existem no grupo certo, a partir dos nomes que o código reconhece hoje, para o relatório não mudar de um dia para o outro.

### Dados que as telas novas pedem e o sistema ainda não entrega

- [ ] **Totais novos**: a receber, a pagar, saldo previsto, já recebido × a receber, já pago × a pagar, comparação com o mês anterior, totais dos últimos 6 meses, totais por categoria com variação. Hoje as telas somam o que vem das listas paginadas; esses números pedem consultas próprias.
- [ ] **Contagem por status** nos botões de filtro (Todos 23, Recebido 18…).
- [ ] **Ordem "Hoje primeiro"** (Hoje, Próximas, Anteriores) com paginação. Hoje a API só ordena por data, da mais nova para a mais antiga (`src/app/api/receitaApi/route.ts`).
- [ ] **Período por intervalo de meses e entre anos.** A API já aceita data inicial e final; falta o filtro da tela (`useFilterDate.tsx` só conhece mês e ano).
- [ ] **Busca global**: uma consulta que procure em receitas e despesas ao mesmo tempo, por descrição, observação e categoria, sem acento.
- [ ] **Calendário**: hoje ele baixa todas as páginas de receitas e de despesas no navegador para filtrar as pendentes (`useCalendarData.tsx`). Com o volume crescendo, vale consultar só as pendentes do período.

### Regras a definir

- [ ] **Dica "ainda não lançadas"**: como reconhecer que um lançamento do mês passado é "o mesmo" deste mês. Comparar a descrição falha quando o nome é escrito diferente a cada vez. Parcelados ("(2/6)") não devem contar como faltando.
- [ ] **Dica "nesta altura do mês"** ("em novembro, nesta altura, eram 68%"): definir o corte (mesmo dia do mês anterior).
- [ ] **Paginação com os três blocos**: a contagem segue a ordem da tela, então um mês com muitas datas futuras empurra as anteriores para a página 2.
- [ ] **"Vencida" e "próximos 7 dias"**: usar a regra que o Calendário já tem (`src/app/calendario/useCalendario.ts`: `diasRestantes < 0` e de 0 a 7), para os números baterem entre as telas.

### Componentes

- [ ] **Rodapé fixo nos modais**: com muitas parcelas, só a lista de parcelas rola. Nos mockups o modal inteiro rola e os botões saem da tela.
- [ ] **Calendário de data única** no visual do sistema para os campos de data dos modais e das parcelas. Os mockups usam o campo de data do navegador só por simplificação; o calendário de período de Relatórios é o modelo.
- [ ] **Seleção de categoria com busca** (há usuários com mais de 30 categorias).
- [ ] **Fontes** Bricolage Grotesque e Figtree: carregar no sistema e registrar no gerador de PDF (`@react-pdf/renderer`).
- [ ] **"De cada R$ 100"**: a fatia de despesas financeiras é estreita demais para ter rótulo; hoje aparece só na legenda.
- [ ] **Versão do Next**: o `AGENTS.md` do projeto avisa que esta versão tem mudanças em relação ao que é conhecido. Ler o guia em `node_modules/next/dist/docs/` antes de escrever código.

## 4. Problemas do sistema atual encontrados no caminho

Não fazem parte do redesenho, mas apareceram ao ler o código. Somem naturalmente se a tela for refeita; ficam registrados para não se repetirem.

- [ ] **Relatórios**: o card de Receita Líquida mostra "+8% vs mês anterior" fixo no código (`src/app/relatorio/page.tsx`); não é calculado.
- [ ] **Calendário**: selecionar uma data abre um `alert` do navegador com "Data selecionada" e a caixa de detalhes da conta é montada à mão, fora do visual do sistema (`src/components/calendar.tsx`).
- [ ] **Modal de despesa**: o exemplo do campo Descrição é "Ex: Venda de produto, Prestação de serviço...", copiado do modal de receita (`src/components/despesaModal.tsx`).
- [ ] **Relatórios**: o cálculo do DRE imprime no console do navegador as contas de água e luz de cada período (`console.log` em `src/lib/hooks/useCalcDre.ts`).
- [ ] **Login**: o link "Esqueceu sua senha?" aponta para `/forgot-password`, e essa página não existe em `src/app` (`src/app/login/page.tsx`).
- [ ] **Nome inconsistente**: a barra lateral diz "Flow Cash" e o título da aba do navegador diz "FluxoCaixa" (`src/components/sidebar.tsx`, `src/app/layout.tsx`).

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
