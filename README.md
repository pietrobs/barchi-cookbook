# O Livro de Receitas da Família Barchi

> Sabores, histórias e memórias que passam de geração em geração.

Livro digital de receitas renderizado como HTML de impressão (A4 retrato) e
exportado para PDF. Sem banco de dados: cada receita é um arquivo JSON local.

O conceito que manda em tudo: **cada receita conta uma história, cada história
guarda uma pessoa**. Por isso a receita não é só ingrediente e modo de preparo:
ela carrega de quem veio (`from`), de onde foi copiada (`source`) e a memória
que vem junto (`story`).

## Rodando

```bash
pnpm install
pnpm dev          # http://localhost:5180
```

O botão "Imprimir / salvar PDF" (canto superior esquerdo) só aparece na tela,
nunca é impresso.

## Gerando o PDF

```bash
pnpm build && pnpm preview     # terminal 1
pnpm pdf                       # terminal 2 -> out/livro-receitas.pdf
```

Alternativa sem Puppeteer: `Cmd+P` no navegador, margens em "nenhuma" e
"imprimir gráficos de fundo" ligado.

## Estrutura do livro

| Parte | Conteúdo |
| --- | --- |
| Abertura | capa, frase-conceito e sumário |
| Parte 1 | Nossa família: retratos dos antepassados, fotografias antigas, mensagem de abertura |
| Parte 2, 3, … | uma parte por tipo de receita, criada a partir das próprias receitas |
| Fechamento | a frase que encerra o livro |

A ordem das folhas, os fólios e o sumário saem todos de `src/lib/layout.ts`.
Nenhum componente decide posição: o layout monta a lista de páginas e o
`Book` só renderiza. Parte nova não exige código: basta receita com categoria
nova (e, se quiser, uma descrição dela em `src/data/parts.ts`).

## Estrutura de arquivos

```
src/
  data/recipes/*.json   uma receita por arquivo
  data/recipes.ts       glob + validação zod no build
  data/book.ts          capa, conceito e frase de fechamento
  data/family.ts        antepassados, fotografias e mensagem de abertura (Parte 1)
  data/parts.ts         ordem e texto das partes
  lib/recipe.ts         schema da receita
  lib/layout.ts         ordem das páginas, fólios e sumário
  lib/use-auto-fit.ts   encolhe a folha que não couber, em vez de cortar
  components/           Page (folha A4) + uma por tipo de página
  styles/base.css       estrutura: geometria da página, impressão, esqueleto
  styles/theme.css      a cara do livro: paleta, fontes, moldura, capa
  lib/comment.ts        schema e âncoras dos comentários
  ui/                   controles de tela, nunca impressos
  ui/comments/          comentários na página (só no pnpm dev)
scripts/pdf.ts          exporta o livro em PDF
scripts/recipes.ts      gera os JSON a partir de formatted-recipes/*.md
scripts/comments/       CLI e API do dev server dos comentários
comments.json           os comentários do livro
recipes/                receitas como chegaram da família, sem edição
formatted-recipes/      receitas editadas e padronizadas, uma por arquivo
```

## Adicionando uma receita

### Receita enviada pela família

O texto que chega (mensagem, e-mail, foto do caderno) vai cru para
`recipes/<pessoa>.md`. A versão editada vai para
`formatted-recipes/<slug>.md`, no mesmo formato das que já estão lá:
front matter com os campos simples (`title`, `category`, `from`, `tags`…) e
seções `## Introdução`, `## Ingredientes` (grupos com `###`),
`## Modo de preparo`, `## Dicas` e `## A história`. A seção
`## Texto original` guarda o texto como veio e não é impressa.

Receita que veio com fotografia vira pasta: `formatted-recipes/<slug>/receita.md`
ao lado das imagens, listadas na seção `## Fotografias` como
`- arquivo.jpeg - Legenda` (o parágrafo da seção vira a nota da folha). O
`pnpm recipes` copia as imagens para `public/images/receitas/<slug>/` e o livro
imprime uma folha de fotografias logo depois da receita.

A regra da edição: a receita não muda. Quantidade, ingrediente e passo ficam
como a pessoa mandou; o que se ajusta é a forma: passos numerados, lista de
ingredientes, e a voz do livro na introdução. O que a pessoa não disse
(temperatura, tempo, rendimento) fica de fora em vez de ser inventado.

```bash
pnpm recipes      # formatted-recipes/*.md -> src/data/recipes/<slug>.json
```

### Direto no JSON

Crie `src/data/recipes/<slug>.json` seguindo `src/lib/recipe.ts`. O loader
valida no build: campo errado quebra o build em vez de gerar página torta.
As receitas são ordenadas por categoria e, dentro dela, por título.

Campos que dão alma à página:

- `from`: de quem é a receita. Aparece sob o título e no sumário.
- `source`: de onde foi copiada ("Do caderno de receitas de …").
- `story`: a memória, impressa no rodapé da receita.
- `image` / `imageCredit`: o prato fotografado, em `public/`.
- `album`: fotografias enviadas com a receita (pessoas, lugares, o caderno),
  impressas numa folha própria logo depois dela.

Toda receita imprime uma moldura de foto, com `image` ou sem: sem arquivo, sai
o retângulo tracejado: o espaço para colar a foto no livro impresso.

## Comentários

Com `pnpm dev`, o botão "Comentar" (canto superior direito) liga a escolha de um
ponto: passe o mouse, clique no passo, no ingrediente, na história ou na legenda e
escreva. Texto selecionado dentro do ponto vira o trecho citado. Cada comentário
tem um tipo (`dúvida`, `lacuna`, `correção`, `melhoria`, `nota`), recebe respostas
e pode ser resolvido: resolvido, sai da página e só aparece na lista com "mostrar
resolvidos". Quando o texto apontado muda, o comentário avisa.

Tudo fica em `comments.json`. O comentário não aponta para o HTML, e sim para o
dado de onde o texto veio (`recipe:bolo-de-milho` + `steps.1`, `family` +
`letter.paragraphs.0`), então sobrevive a mudança de layout e se lê sem abrir a
página. Comentários não existem no build: nunca vão para o PDF.

As skills do projeto (`/adicionar-receita`, `/revisar-livro`) comentam sozinhas
o que não sabem ou acham que dá para melhorar, e leem as respostas para continuar.
Pelo terminal:

```bash
pnpm comments list [--scope recipe:<slug>] [--all] [--json]
pnpm comments add --scope <escopo> [--path <caminho>] --kind <tipo> --body "..." [--author <quem>]
pnpm comments reply <id> --body "..."
pnpm comments resolve <id> [--note "..."]
pnpm comments reopen <id>
```

Escopos, caminhos e as regras que as skills seguem estão em
`.claude/skills/revisar-livro/references/comentarios.md`.

## Páginas das receitas

Com `pnpm dev`, o botão do canto superior direito acompanha a rolagem: sobre
uma folha de receita ele vira "Página da receita · <título>" e abre o que ainda
falta perguntar a quem mandou a receita (`#duvidas/<slug>`); fora delas, abre a
lista de todas (`#duvidas`). Não espelha os comentários: cada pergunta é uma
mensagem pronta para mandar à pessoa, sem saudação, já que a conversa começa
antes. Essenciais vêm primeiro (sem elas a receita não sai certa), depois os
complementos (medida, rendimento, a história). Cada uma traz o "por que
perguntar", que é nosso e nunca vai na mensagem, e um "Ver na folha" que volta
ao livro no ponto exato.

As perguntas moram em `src/data/questions.ts`. Chegou a resposta: aplique em
`formatted-recipes/<slug>.md` e apague a pergunta. "Marcar enviada" fica só no
navegador. Como os comentários, nada disso existe no build.

## Preenchendo a Parte 1

`src/data/family.ts` é texto editorial, não código. `ancestors` abre a parte
com os retratos dos Barchi que vieram antes, inteiros, sem corte. O que está entre
[colchetes] é lacuna que só a família preenche: nomes, anos, cidades. As
fotografias entram em `public/images/familia/` e viram `src` em
`photographs`; sem `src`, a moldura é impressa vazia: o espaço físico para
colar a foto depois.

## Mudando o visual

O livro tem uma identidade só: papel off-white, serifa old-style e paleta
terrosa, com capa verde-oliva e tipografia creme. Mora toda em
`src/styles/theme.css`. Os tokens disponíveis estão documentados no topo de
`src/styles/base.css`: cor, tipografia, geometria da página e detalhamento
(espessura de fio, raio, marcador de passo). Ajuste de visual é troca de token
nesse arquivo; nenhum componente muda. Fonte nova exige o `<link>` do Google
Fonts no `index.html`.

A capa tem paleta própria (`--cover-page`, `--cover-ink`, `--cover-ink-muted`,
`--cover-accent`, `--cover-rule`, `--cover-texture`), redefinida na própria
`.page--cover`, então tudo dentro dela, inclusive a moldura decorativa,
repinta sozinho.

## Decisões

- **CSS puro com custom properties**, sem Tailwind: ajuste de visual vira
  troca de tokens, e tipografia de impressão fica legível no CSS.
- **Uma receita por página A4**. Receita que não couber é reduzida por
  `use-auto-fit` até caber (piso de 74% do tamanho normal), porque em papel o
  que sobra é cortado e não reflui. Paginação de uma receita em duas folhas
  ainda não existe.
- **Medidas em mm e pt** no livro, px apenas nos controles de tela.

## Identidades visuais

O seletor "Visual", no canto superior esquerdo (só na tela), troca o visual do
livro inteiro. "Atual" é o visual aprovado; as outras quatro foram pensadas para
leitores idosos (texto a partir de 12pt, nenhuma letra cursiva, contraste alto):

- **Atual, com fontes novas**: o visual atual (cores, papel, bordas), só com Newsreader no lugar de Cormorant, Lora e da letra cursiva.
- **Clássico editorial**: Fraunces + Source Serif 4, papel marfim, bordô.
- **Moderno e claro**: DM Serif Display + Atkinson Hyperlegible, papel branco, terracota.
- **Livro de família**: Libre Caslon Text + Literata, papel creme, azul-marinho.

A escolha fica na URL (`?identidade=atual-refinado`, `classico`, `moderno`, `familia`) e vale
também para o PDF: `BOOK_URL="http://localhost:4173/?identidade=familia" pnpm pdf`.
Os estilos ficam em `src/styles/identities/`.
