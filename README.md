# O Livro de Receitas da Família Barchi

> Sabores, histórias e memórias que passam de geração em geração.

Livro digital de receitas renderizado como HTML de impressão (A4 retrato) e
exportado para PDF. Sem banco de dados: cada receita é um arquivo JSON local.

O conceito que manda em tudo: **cada receita conta uma história, cada história
guarda uma pessoa**. Por isso a receita não é só ingrediente e modo de preparo —
ela carrega de quem veio (`from`), de onde foi copiada (`source`) e a memória
que vem junto (`story`).

## Rodando

```bash
pnpm install
pnpm dev          # http://localhost:5180
```

O seletor de identidade visual (canto superior esquerdo) só aparece na tela —
nunca é impresso. A escolha fica na URL (`?theme=rustico-artesanal`), então o
link é compartilhável e o script de PDF usa o mesmo parâmetro.

## Gerando o PDF

```bash
pnpm build && pnpm preview     # terminal 1
pnpm pdf                       # terminal 2 -> out/livro-receitas-<tema>.pdf
pnpm pdf vintage-70            # só um tema
```

Alternativa sem Puppeteer: `Cmd+P` no navegador, margens em "nenhuma" e
"imprimir gráficos de fundo" ligado.

## Estrutura do livro

| Parte | Conteúdo |
| --- | --- |
| Abertura | capa, frase-conceito e sumário |
| Parte 1 | Nossa família: história dos Barchi, fotografias antigas, mensagem de abertura |
| Parte 2 | Receitas que vieram antes de nós — as que estavam em cadernos de quem não está mais aqui |
| Parte 3, 4, … | uma parte por tipo de receita, criada a partir das próprias receitas |
| Fechamento | a frase que encerra o livro |

A ordem das folhas, os fólios e o sumário saem todos de `src/lib/layout.ts`.
Nenhum componente decide posição: o layout monta a lista de páginas e o
`Book` só renderiza. Parte nova não exige código — basta receita com categoria
nova (e, se quiser, uma descrição dela em `src/data/parts.ts`).

## Estrutura de arquivos

```
src/
  data/recipes/*.json   uma receita por arquivo
  data/recipes.ts       glob + validação zod no build
  data/book.ts          capa, conceito e frase de fechamento
  data/family.ts        história, fotografias e mensagem de abertura (Parte 1)
  data/parts.ts         ordem e texto das partes
  lib/recipe.ts         schema da receita
  lib/layout.ts         ordem das páginas, fólios e sumário
  lib/use-auto-fit.ts   encolhe a folha que não couber, em vez de cortar
  components/           Page (folha A4) + uma por tipo de página
  themes/               base.css (estrutura) + um diretório por identidade
  ui/                   controles de tela, nunca impressos
scripts/pdf.ts          exporta um PDF por identidade
```

## Adicionando uma receita

Crie `src/data/recipes/<slug>.json` seguindo `src/lib/recipe.ts`. O loader
valida no build: campo errado quebra o build em vez de gerar página torta.
As receitas são ordenadas por categoria e, dentro dela, por título.

Campos que dão alma à página:

- `from` — de quem é a receita. Aparece sob o título e no sumário.
- `source` — de onde foi copiada ("Do caderno de receitas de …").
- `story` — a memória, impressa no rodapé da receita.
- `heritage: true` — manda a receita para a Parte 2 em vez da parte da categoria.
- `image` / `imageCredit` — o prato fotografado, em `public/`.

Toda receita imprime uma moldura de foto, com `image` ou sem: sem arquivo, sai
o retângulo tracejado — o espaço para colar a foto no livro impresso.

## Preenchendo a Parte 1

`src/data/family.ts` é texto editorial, não código. O que está entre
[colchetes] é lacuna que só a família preenche: nomes, anos, cidades. As
fotografias entram em `public/images/familia/` e viram `src` em
`photographs`; sem `src`, a moldura é impressa vazia — o espaço físico para
colar a foto depois.

## Adicionando uma identidade visual

1. `src/themes/<id>/theme.css` com os tokens dentro de `[data-theme='<id>']`.
2. `@import` no `src/themes/themes.css`.
3. Entrada no array de `src/themes/index.ts`.
4. Fontes novas: adicione o `<link>` do Google Fonts no `index.html`.

A capa tem paleta própria: `--cover-page`, `--cover-ink`, `--cover-ink-muted`,
`--cover-accent`, `--cover-rule` e `--cover-texture`. Por padrão ela herda as
cores da página, então quem não mexe fica com a capa clara; `rustico-artesanal`
define a sua e vira capa verde-oliva com tipografia creme. Os tokens são
redefinidos na própria `.page--cover`, então tudo dentro dela — inclusive a
moldura decorativa do tema — repinta sozinho.

Nenhum componente muda. Os tokens disponíveis estão documentados no topo de
`src/themes/base.css` — cor, tipografia, geometria da página e detalhamento
(espessura de fio, raio, marcador de passo). Um tema pode ir além dos tokens e
estilizar classes de componente (`.page`, `.recipe__header`, `.ingredients`)
dentro do seu próprio seletor, como `vintage-70` faz com a moldura da página.

## Decisões

- **CSS puro com custom properties**, sem Tailwind: troca de identidade visual
  vira troca de tokens, e tipografia de impressão fica legível no CSS.
- **Uma receita por página A4**. Receita que não couber é reduzida por
  `use-auto-fit` até caber (piso de 74% do tamanho normal), porque em papel o
  que sobra é cortado e não reflui. Paginação de uma receita em duas folhas
  ainda não existe.
- **Medidas em mm e pt** no livro, px apenas nos controles de tela.
