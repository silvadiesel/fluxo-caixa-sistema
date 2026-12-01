# Estilo de ilustração da Mabi Finanças

Guia do tipo de desenho usado na planta do login ([`login-planta.webp`](login-planta.webp)) e no ícone da marca ([`marca/icone.png`](marca/icone.png)). Serve para criar novas ilustrações que pareçam da mesma família: telas vazias, telas de erro, materiais de divulgação, redes sociais.

## A ideia

**Colagem de papel recortado.** Cada desenho parece feito à mão, com pedaços de papel colorido cortados à tesoura e colados um sobre o outro.

O estilo foi escolhido por contraste: sistema financeiro costuma ser frio e cheio de números, e o papel recortado traz algo caseiro e leve. Ele conversa com a frase do login, "Cuidar do caixa não precisa ser chato."

## Como reconhecer o estilo

- **Formas grandes e simples:** círculos, meias-luas, retângulos de cantos arredondados, arcos, pílulas. Poucas peças por desenho: de 3 a 6 no ícone, até umas 12 numa ilustração maior.
- **Borda de tesoura:** os contornos são levemente irregulares, nunca perfeitos como os de um vetor.
- **Textura de papel:** um granulado sutil dentro de cada forma, parecido com impressão em risografia. Aparece de perto e some de longe.
- **Totalmente plano:** as peças se sobrepõem, mas sem sombra, sem volume e sem brilho.
- **Sem contorno:** nenhuma linha em volta das formas. O que separa uma peça da outra é a cor.
- **Detalhes escuros pequenos:** caules, olhos, fechos e cifrões são peças finas em azul-escuro.
- **Um assunto só:** um objeto no centro, com bastante respiro em volta. Nada de cenário cheio.

## Cores

São as cores do sistema, um pouco mais vivas no papel.

| Cor | Código | Uso no desenho |
|---|---|---|
| Verde-folha | `#9fd43c` | Folhas, notas, o que cresce ou entra |
| Lima | `#d9f99d` | Fundos e áreas grandes e claras |
| Lima do fundo da planta | `#d2f89e` | Fundo da ilustração do login e do arco onde ela fica |
| Coral | `#ff9f85` | Vasos, carteira, o que sai ou pesa |
| Coral claro | `#ffd3c4` | Peças de apoio |
| Amarelo | `#ffe27a` | Moedas, sol, destaques |
| Azul-escuro | `#2b3648` | Só detalhes pequenos |
| Gelo | `#eaeef3` | Fundo neutro, o mesmo das telas |

- **Verde e coral têm significado no sistema:** verde é o que entra (receitas), coral é o que sai (despesas). Num desenho que fale de dinheiro entrando ou saindo, respeite isso.
- **Azul-escuro nunca vira área grande.** O sistema não usa preto nem blocos escuros.
- **No máximo quatro cores por desenho**, além do fundo.

## O que evitar

- Sombra, degradê, brilho, volume, aparência de massinha ou de 3D.
- Contorno preto ou traço de desenho à mão.
- Vetor liso e geométrico demais, sem a borda irregular e sem textura. Uma primeira leva de ilustrações nesse caminho foi rejeitada.
- Pessoas, rostos realistas e cenários detalhados.
- Texto dentro da imagem. Qualquer texto é escrito por cima, com as fontes do sistema.
- Cores fora da tabela.

## Temas que combinam

Coisas simples do dia a dia do dinheiro e de crescimento: planta, broto, moeda, carteira, cofrinho, nota, sol, colinas, arcos. Na planta do login, as folhas redondas lembram moedas.

## Como gerar uma ilustração nova

As duas imagens atuais foram feitas com o gerador de imagens da OpenAI, pelo Codex, sempre enviando a planta como referência de estilo. O pedido abaixo (em inglês, que é como o gerador responde melhor) foi o que funcionou; troque só a descrição do assunto.

```
Use your built-in image_gen tool to generate one square 1024x1024 illustration.
The attached image is the STYLE REFERENCE: hand-cut paper collage, slightly
irregular scissor-cut edges, subtle paper grain / risograph texture, completely
flat. Match that art style closely.

Subject: <descreva aqui o assunto, peça por peça e com as cores de cada uma>.

Rules: one single subject centered with generous margin, made of a few big simple
cut-paper shapes; plain solid background (#eaeef3); no frame, no border, no drop
shadows, no 3D, no gloss, no gradients, no outlines, no words, no letters.
Palette only: lime #d9f99d, leaf green #9fd43c, coral #ff9f85, pale coral #ffd3c4,
warm yellow #ffe27a, dark navy #2b3648.
```

Comando: `codex exec --skip-git-repo-check -s workspace-write -C <pasta> "<pedido>" -i login-planta.webp < /dev/null`

- **Descreva as peças, não o clima.** "Uma carteira coral em retângulo arredondado, com um fecho redondo azul-escuro, uma nota verde e uma moeda amarela aparecendo por cima" funciona melhor que "uma carteira bonita".
- **Peça várias opções de uma vez** e escolha. O gerador varia bastante.
- **As cores saem aproximadas.** O gerador não segue os códigos à risca; confira ao lado de uma tela do sistema.
- **Fundo:** peça o fundo na cor exata onde a imagem vai ficar (gelo `#eaeef3` ou lima `#d2f89e`). Para fundo transparente, recorte depois.

## Limites

- As imagens geradas servem bem como ilustração de tela. Para **ícone e logo**, o arquivo final precisa ser redesenhado em vetor a partir delas (está em [`PENDENCIAS.md`](PENDENCIAS.md)).
- Em tamanhos muito pequenos (16 px) a textura e os detalhes somem; ali vale uma versão simplificada.
