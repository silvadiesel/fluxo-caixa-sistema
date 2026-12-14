---
name: verify-ui
description: >-
  Use when a plan or task that changed UI is done and the change must be checked in the real app,
  in the user's browser through Claude in Chrome on port 3000: whether it matches the plan, and
  whether it breaks at browser zoom 50–200%, at narrow widths, in empty/loading/error and
  hover/disabled states, on other screens that share the changed component, against the Figma
  frame, or with console and network errors. Triggers: /verify-ui, "verifica a UI", "testa no Chrome",
  "confere se quebra no zoom", proof step after executing a plan.
argument-hint: "[caminho do plano] [rota] | anexar"
---

# verify-ui

Confere uma mudança de UI na app real, na porta 3000, pela aba do Claude in Chrome
(`mcp__claude-in-chrome__*`). A skill verifica e reporta: código só muda depois que a usuária
escolhe os ajustes (seção 7).

O relatório e as perguntas são em PT-BR.

- `/verify-ui [plano] [rota]`: a verificação completa, seções 1 a 7. Ela termina com o GIF do
  fluxo salvo em `.claude/gifs.pr/`.
- `/verify-ui anexar`, ou "anexa o GIF no PR": só a seção 8, depois que o PR já foi aberto.

## 1. O que conferir

1. **Plano.** É o caminho passado como argumento. Sem argumento, procure o `.md` de plano que a
   branch criou ou alterou dentro de `.claude/` ou `.github/` (`git log --name-only <base>..HEAD`
   e `git status --porcelain`). Se houver mais de um candidato, ou nenhum, pergunte.
2. **Mudanças.** Rode `git diff <base>...HEAD` mais `git diff` e `git status --porcelain` (para os
   untracked). A `<base>` é a branch de onde esta saiu; na dúvida, pergunte. Filtre os arquivos de
   UI: componentes, páginas, estilos, tokens e i18n.
3. **Checklist.** Monte uma linha para cada item do plano que muda a tela, com a rota, o que deve
   aparecer e o caminho de cliques até lá. Para achar a rota de um componente, siga os imports dele
   até o router ou a página. Se o item não leva a nenhuma rota, ele vai para "não testado" com o
   motivo.
4. **Telas vizinhas.** Se o diff mexe num componente compartilhado (fora da pasta de uma página
   só), rode `rg -l '\b<Componente>\b' <src>` sem contar testes nem stories e siga até as rotas
   que não estão no checklist. Até 5 delas entram como "vizinha"; as demais vão para "não testado"
   com o nome da rota.
5. **Figma.** Se o plano ou o card tiver link do Figma, rode `ToolSearch "figma"`. Se vier uma tool
   que gere a imagem de um node, pegue a imagem do frame do link. Se a tool não existir ou pedir
   autenticação, peça um print do frame à usuária. Sem print, a comparação vai para "não testado".

## 2. Servidor na porta 3000

A porta é sempre a 3000, a única em que as apps funcionam. Nunca suba em outra.

1. Veja quem ocupa a porta: `lsof -nP -iTCP:3000 -sTCP:LISTEN`. Se houver processo, confira a
   pasta dele com `lsof -p <pid> -a -d cwd -Fn`.
   - Se a porta estiver livre, siga para o item 2.
   - Se o processo rodar desta pasta, use o servidor que já está no ar e pule para a seção 3 (Aba).
   - Se o processo rodar de outra pasta, pare e pergunte à usuária. Não mate o processo.
2. Leia o script `dev` do `package.json`; o lockfile diz o gerenciador (npm, pnpm, yarn). Num
   monorepo com mais de um app que tenha `dev`, pergunte qual. Fixe a porta com a flag do
   framework: Vite `--port 3000 --strictPort`, Next `-p 3000`, CRA `PORT=3000`. Se o script já
   usa a 3000, rode-o como está.
3. Suba com Bash em `run_in_background` e espere responder:
   `timeout 300 bash -c 'until curl -s -o /dev/null http://localhost:3000; do sleep 2; done'`.
   Se não responder, leia a saída do processo e reporte o erro.

## 3. Aba

1. Carregue as tools numa única chamada:
   `ToolSearch "select:mcp__claude-in-chrome__tabs_context_mcp,mcp__claude-in-chrome__tabs_create_mcp,mcp__claude-in-chrome__navigate,mcp__claude-in-chrome__computer,mcp__claude-in-chrome__browser_batch,mcp__claude-in-chrome__javascript_tool,mcp__claude-in-chrome__read_page,mcp__claude-in-chrome__find,mcp__claude-in-chrome__get_page_text,mcp__claude-in-chrome__read_console_messages,mcp__claude-in-chrome__read_network_requests,mcp__claude-in-chrome__list_connected_browsers,mcp__claude-in-chrome__select_browser,mcp__claude-in-chrome__gif_creator,mcp__claude-in-chrome__file_upload"`.
   Se nenhuma vier, a extensão não está conectada: peça para ela conectar e pare.
2. Se uma tool disser que há vários navegadores conectados, liste com `list_connected_browsers` e
   pergunte qual usar. Nunca escolha sozinho.
3. Rode `tabs_context_mcp` com `createIfEmpty: true`, depois `tabs_create_mcp`, depois `navigate`
   para `http://localhost:3000`. A aba criada aqui é a única em que se age. Nunca reuse um tabId de
   outra sessão.
4. Se a URL final for uma rota de login, peça para ela logar na aba e espere. Senha e token são
   dela para digitar.
5. Cole o conteúdo inteiro de [`scripts/verify-ui.js`](scripts/verify-ui.js) como `text` de um
   `javascript_tool` nessa aba. Ele define `window.__vu`. Todo reload (HMR, `navigate`) apaga o
   `__vu`; nesse caso, cole de novo.

### Regras da aba

- Leia texto (`find`, `read_page` com `filter: "interactive"`, `get_page_text`) antes de tirar
  screenshot. Guarde o screenshot para layout e render.
- Clique por ref de `find`/`read_page`, não por coordenada. Depois de um clique que muda o DOM,
  leia os refs de novo.
- Junte passos previsíveis num `browser_batch`.
- A primeira visita a uma rota compila sob demanda, e screenshot ou clique podem dar timeout.
  Espere e tente uma vez. Se continuar travado, leia `document.visibilityState`: `hidden` significa
  que a aba está atrás de outra, e você deve pedir para ela trazer a aba para frente.
- Nunca dispare `alert`, `confirm` ou `prompt`: eles travam a extensão.

## 4. Conformidade com o plano (zoom 100%, aba normal)

Para cada linha do checklist:

- Navegue, siga o fluxo e confira o texto. Tire um screenshot por item.
- Rode `__vu.measure(document)`, com o frame fechado, para medir a aba normal. Os campos estão na
  seção 6.
- Rode `read_console_messages` com `onlyErrors: true` e `read_network_requests`, e anote os
  requests com status ≥ 400.
- **Estados de interação** de cada elemento novo ou alterado que o plano cita:
  - hover e tooltip: ação `hover` do `computer` pelo ref, depois `zoom` na região;
  - disabled: chegue na condição que desabilita, por exemplo um formulário vazio;
  - loading do botão: `__vu.net('<trecho>', 'delay', 8000)`, clique e tire o print durante a
    espera; depois `__vu.net(null, 'off')`;
  - selecionado e ativo: aba, item de menu, linha marcada.
- **Figma:** com a imagem do frame, compare com o print da tela no mesmo estado. Liste as
  diferenças de espaçamento, cor, tipografia, texto, ícone e alinhamento. Dado de exemplo diferente
  do dado real não conta.

Para cada tela vizinha, faça só o `__vu.measure(document)`, um screenshot e os passes de zoom 200%
e de largura 390 px da seção 6.

### GIF do fluxo

Depois de conferir os itens, grave o caminho principal do plano uma vez, do começo ao fim, para
anexar ao PR.

1. Com a aba já numa página da app, nunca em `chrome://newtab`, chame
   `gif_creator` com `start_recording` e tire um screenshot logo em seguida: ele vira o primeiro
   frame.
2. Durante a gravação, faça uma chamada por ação: `navigate` ou clique por coordenada tirada de um
   screenshot recente. Clique por ref e ações dentro de `browser_batch` não geram frame. O limite
   é de 50 frames.
3. Tire um screenshot do estado final, chame `stop_recording` e depois `export` com
   `download: true`, `filename: "verify-ui-<branch com / trocado por ->.gif"` e
   `options: {"showWatermark": false}`.
4. O arquivo cai na pasta de downloads do navegador (`xdg-user-dir DOWNLOAD` no Linux, `~/Downloads`
   no macOS) e pode levar alguns segundos. Espere até 30 s. Se ele não aparecer, pergunte se o
   navegador pediu confirmação do download.
5. Mova o arquivo para `.claude/gifs.pr/` na raiz do repo. A pasta fica fora do git: rode
   `f=$(git rev-parse --git-path info/exclude); grep -qxF '.claude/gifs.pr/' "$f" || echo '.claude/gifs.pr/' >> "$f"`.
   O upload do Chrome só aceita arquivos que a sessão pode ler, e a pasta de downloads não está
   entre eles.
6. Se o arquivo passar de 10 MB, o limite do GitHub, grave de novo com menos passos ou exporte com
   `quality` maior (20 a 30).

## 5. Estados da tela

Faça este passo onde a mudança mostra dado vindo da API.

- **Carregando:** `__vu.net('<trecho da url>', 'delay', 8000)`. Depois chegue na tela pela
  navegação da própria app (menu, link, aba), não por `navigate`, porque o reload desfaz o stub.
  Tire o screenshot durante a espera.
- **Erro:** `__vu.net('<trecho>', 'error')`, com o mesmo caminho. O `fetch` recebe 500 e o XHR
  (axios) recebe erro de rede.
- **Vazio:** use um filtro ou uma busca que não retorne nada.
- **Lista longa e texto longo:** use o dado real que tiver. Para texto longo, troque o texto de um
  elemento pelo `javascript_tool` e marque no relatório que foi simulado.
- Termine sempre com `__vu.net(null, 'off')`. Se a tela não refaz o request (cache da query), o
  estado entra em "não testado".

## 6. Zoom e larguras

Faça este passo para cada rota alterada. O atalho de zoom (Ctrl +/−) não funciona pela extensão,
e o `resize_window` nem sempre muda a janela (gerenciador de janelas tiling, janela maximizada).
Por isso o `__vu.open` usa um iframe da mesma origem com viewport CSS = largura/zoom, escalado
para ocupar a janela. O layout fica igual ao do zoom do navegador, media queries incluídas.

| Passe                           | Chamada                                                |
| ------------------------------- | ------------------------------------------------------ |
| zoom 50, 67, 80, 125, 150, 200% | `await __vu.open(0.5)` … `await __vu.open(2)`          |
| larguras 1366, 768, 390 px      | `await __vu.open(1, 1366)` … `await __vu.open(1, 390)` |

Para outra rota, passe a URL como terceiro argumento: `await __vu.open(1.5, undefined, '/projetos')`.

Em cada passe:

1. O `open` devolve `measure()`:
   - `hScroll`: rolagem horizontal na página.
   - `overflowing`: elementos que passam da viewport fora de um container que rola.
   - `clipped`: texto cortado, com ou sem ellipsis e title.
   - `unreachable`: controle fora da tela que nenhuma rolagem alcança, como o botão do rodapé de
     um modal fixo no zoom 200%.
   - `covered`: elemento cujo centro fica coberto por outro. Com modal aberto, só se olha dentro
     do modal. Tooltip e dropdown abertos de propósito não contam.
   - `junk`: chave de i18n sem tradução, `{{interpolação}}`, `undefined`, `NaN`,
     `[object Object]`, `Invalid Date`. Confira cada item no print, porque um código de produto
     com ponto pode parecer chave.
   - `brokenImages`: imagens que não carregaram.
2. Tire um screenshot com `scale: 0.5`. Em 50% e 67%, leia os detalhes com a ação `zoom` do
   `computer` numa região.
3. Para abrir modal, menu ou aba dentro do frame, use `__vu.click('<seletor ou texto exato>')` e
   depois `__vu.measure()`. Nunca clique por ref ou coordenada no frame: com o scale, o clique cai
   em outro elemento.

Conta como quebra: rolagem horizontal na página, item que some ou fica fora da tela, texto cortado
sem ellipsis nem title, sobreposição, botão ou ação inalcançável, lixo na tela, imagem quebrada e
layout diferente do plano.
Overflow dentro de tabela ou carrossel que rola não conta.

Se o frame vier vazio ou o `doc()` lançar erro de "bloqueado", a app recusa iframe
(X-Frame-Options/CSP). Nesse caso, zoom e larguras entram em "não testado" com esse motivo.

Ao terminar, rode `__vu.close()`.

## 7. Relatório e ajustes

Salve o screenshot de cada quebra com `save_to_disk: true`. O relatório no chat tem esta forma,
nesta ordem:

```
Verificação de UI — <rotas>, porta 3000. Prova: <tela real | parte simulada: qual>

Conforme o plano:
- ✔ <item>
- ✘ <item>: <o que aparece no lugar>

Diferenças do Figma:
- <elemento>: <no Figma> → <na tela>

Quebras:
1. zoom out 50%: <o que quebra, onde, elemento> (print: <caminho>)
2. zoom 200%: …
3. largura 390 px: …
4. estado de erro: …
5. hover do <botão>: …
6. tela vizinha <rota>: …
7. console/rede: <erro, request, status>

Não testado:
- <item>: <motivo>
```

Feche o relatório com a linha `GIF do fluxo: .claude/gifs.pr/<arquivo>`. Uma seção sem item fica
com "nenhuma". Depois do relatório, chame o `AskUserQuestion` com
`multiSelect: true`: "Quais ajustes eu faço?". Cada quebra vira uma opção: o label é a quebra
curta e a description diz o que mudaria no código. Com mais de 4 quebras, divida em várias
perguntas da mesma chamada.

Corrija só o que ela escolher. Depois de cada ajuste, rode de novo apenas o passe que pegou a
quebra e reporte o resultado.

## 8. Anexar o GIF no PR

1. Pegue o GIF de `.claude/gifs.pr/`. Se houver mais de um, use o que tem o nome da branch atual.
   Se não houver nenhum, diga que é preciso rodar a verificação antes e pare.
2. Rode `timeout 30 gh pr view --json number,url` na branch atual. Se não houver PR, diga que ele
   precisa ser aberto antes e pare.
3. Na aba, faça `navigate` para a URL do PR. Abra a edição da descrição pelo menu "…" do primeiro
   comentário, opção "Edit". Clique no fim do texto e digite uma linha `### Demonstração`.
4. Ache o `input[type=file]` desse formulário com `find` e chame `file_upload` com o caminho
   absoluto do GIF. Espere o texto ganhar o link `![…](https://github.com/user-attachments/…)`.
5. Antes de salvar, pergunte à usuária, porque salvar publica a descrição do PR. Com o sim dela,
   clique em "Update comment".
6. Confirme com `timeout 30 gh pr view --json body` que o corpo tem o link `user-attachments`.
   Só então apague o GIF de `.claude/gifs.pr/` e, se a pasta ficar vazia, apague a pasta também.
   Se ela não quiser salvar, deixe o GIF onde está e diga o caminho.

## Fim

Deixe a aba aberta para ela ver. Se você subiu o servidor, ele continua rodando: diga o comando e o
id da task em background para ela parar quando quiser.
