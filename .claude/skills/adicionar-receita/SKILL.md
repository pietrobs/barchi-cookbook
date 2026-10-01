---
name: adicionar-receita
description: Adiciona uma receita enviada pela família ao Livro de Receitas da Família Barchi. Recebe o texto como chegou (mensagem, e-mail, áudio transcrito, foto do caderno), guarda o original em recipes/, escreve a versão editada em formatted-recipes/ na voz do livro sem mudar a receita, gera o JSON e confere se a folha cabe no A4. Use quando o usuário colar ou anexar uma receita, disser "adiciona essa receita", "chegou receita da <pessoa>", ou mandar fotos que acompanham uma receita. Deixa comentários na página para toda dúvida, lacuna ou ponto de melhoria, e usa as respostas dos comentários: use também quando o usuário disser "respondi os comentários da receita <x>".
---

# Adicionar receita

O livro existe por uma ideia: **cada receita conta uma história, cada história
guarda uma pessoa**. A receita não é só ingrediente e modo de preparo: carrega de
quem veio, de onde foi copiada e a memória que vem junto.

A regra da edição, que vence qualquer outra: **a receita não muda.** Quantidade,
ingrediente e passo ficam como a pessoa mandou. O que se ajusta é a forma. O que a
pessoa não disse (temperatura, tempo, rendimento, quantidade) fica de fora em vez
de ser inventado.

Antes de escrever, leia as receitas já editadas em `formatted-recipes/` para pegar
o tom. Elas são a referência de estilo; esta skill descreve o porquê.

**Comentários.** Tudo o que a skill não sabe, não entendeu ou acha que pode
melhorar vira um comentário no ponto exato da página, não uma pergunta solta no
chat: a família responde ali mesmo, pela tela. E o que já foi comentado é entrada
do trabalho. Leia `.claude/skills/revisar-livro/references/comentarios.md` antes
de começar: tem o CLI (`pnpm comments`), os escopos e caminhos, os tipos e as
regras de ler, escrever e resolver.

## 1. Reunir o material

Precisa de:

- **O texto cru**, exatamente como chegou.
- **Quem mandou** (`from`): se não estiver claro, pergunte. Confira em
  `formatted-recipes/*.md` se a pessoa já tem receita no livro e use o nome
  **igual** ao que já está lá.
- **Fotografias**, se vieram junto (do prato, de pessoas, do caderno).

Se a receita veio em **foto de caderno ou print**, transcreva literalmente, com os
erros de grafia da pessoa. No texto cru, palavra ilegível vira `[ilegível]` e
leitura duvidosa vira `palavra [?]`. Na versão editada, use a leitura mais provável
e deixe um comentário `dúvida` no ponto (passo 6); o que é ilegível de todo fica
`[ilegível]` também no editado, com um comentário `lacuna`. Dúvida não trava o
trabalho: a receita entra, e a pergunta fica na página esperando resposta.

Se a receita **já está no livro** (a pessoa mandou de novo, corrigida ou
completada), não crie outra: leia os comentários dela
(`pnpm comments list --scope recipe:<slug> --all`) e siga como em
"Quando os comentários foram respondidos", no fim.

Se o texto traz **mais de uma receita**, trate cada uma como uma receita separada
(um arquivo editado por receita).

## 2. Guardar o original

Salve em `recipes/<pessoa>.md` (slug da pessoa: minúsculas, sem acento, hífen,
ex.: `ana-claudia.md`, `ines.md`). O texto vai **sem nenhuma edição**: sem corrigir
grafia, sem tirar emoji, sem arrumar espaço duplo.

Se o arquivo da pessoa já existe, acrescente ao final, separado por uma linha em
branco, `---` e outra linha em branco. Nunca reescreva o que já está lá.

## 3. Escolher slug e categoria

- **Slug**: do título, minúsculas, sem acento, hífen (`polenta-com-frango`).
  Confira que não existe em `formatted-recipes/` nem em `src/data/recipes/`.
- **Categoria**: uma das de `categoryOrder` em `src/data/parts.ts`, escrita
  exatamente igual (`Salgados`, `Pratos principais`, `Acompanhamentos`,
  `Café da tarde`, `Doces`, `Bebidas`, `Festas`). Categoria nova cria uma parte
  nova no livro: só use se nenhuma servir e confirme com o usuário. Nesse caso,
  proponha também a entrada em `categoryOrder` (posição) e em `categoryParts`
  (`title`, `subtitle`, `epigraph` na voz das que já existem) e peça aprovação do
  texto antes de gravar.

## 4. Escrever a versão editada

Arquivo: `formatted-recipes/<slug>.md`. Se vieram fotografias para o álbum, vira
pasta: `formatted-recipes/<slug>/receita.md` com as imagens ao lado (renomeie para
kebab-case sem espaço, ex.: `caderno-da-nona.jpeg`).

### Modelo

```markdown
---
slug: <slug>
title: <Título>
subtitle: <uma linha>
category: <Categoria>
from: <Nome>
source: <de onde veio>          # só se o texto disser
yield: <rendimento>             # só se o texto disser
prepTime: <tempo de preparo>    # só se o texto disser
cookTime: <tempo de forno/fogo> # só se o texto disser
difficulty: fácil               # fácil | média | difícil, só se o texto sustentar
tags: tag um, tag dois, tag três
---

## Introdução

## Ingredientes

### <Grupo>            (só quando há preparações separadas)

- <item>

## Modo de preparo

1. <passo>

## Dicas

- <dica>

## A história

## Fotografias         (só na versão pasta)

<nota da folha de fotografias>

- arquivo.jpeg - Legenda

## Complementos da família   (só se houver respostas em comentários)

- DD/MM/AAAA · <quem> (comentário <id>): <o que respondeu>

## Texto original

<cópia exata do texto cru>
```

Campo vazio sai do front matter (não deixe `yield:` sem valor). Seção sem conteúdo
sai do arquivo. Front matter é `chave: valor` numa linha só; `tags` separadas por
vírgula.

### Campo a campo

**`title`**: o nome como a família chama o prato, em caixa de frase
("Neguinho de alma branca", não "Neguinho De Alma Branca"). Nome alternativo
("palha italiana") pode ir no subtítulo ou na introdução.

**`subtitle`**: uma linha curta e evocativa, que só existe nesta receita: uma
pessoa, um lugar, um jeito de medir, uma origem. Tem que sair do texto enviado,
nunca de fato inventado. Ex.: "Doce ou salgado, tudo medido na lata"; "Do monjolo
do sítio dos avós Renzi ao pirex de hoje".

**`from`**: quem mandou, com o mesmo nome já usado no livro para essa pessoa.
**`source`**: só quando o texto diz de onde veio ("Do caderno de receitas da nona",
"Receita de origem italiana, dos avós Renzi").

**`yield` / `prepTime` / `cookTime` / `difficulty`**: só com base no que a pessoa
disse. "Para 3 pessoas" vira `yield: 3 porções`; "rápido, fácil" sustenta
`difficulty: fácil`. Sem menção, o campo não existe. Nunca estime.

**`tags`**: 2 a 4, minúsculas, concretas: utensílio (liquidificador, forma de
buraco), técnica (sem forno, uma panela), ingrediente-chave (fubá, leite
condensado), origem (origem italiana).

**Introdução**: a **voz do livro** (impessoal ou terceira pessoa), 1 a 3 frases,
por volta de 25 a 50 palavras. Diz o que o prato é e o que tem de particular. Não
repete a história nem a abre; não usa adjetivo vazio ("deliciosa", "incrível").

**Ingredientes**:

- Um por linha, quantidade primeiro, na unidade que a pessoa usou ("colher",
  "lata", "pacote"). Não converta para gramas nem acrescente "de sopa".
- Marcas ficam (Toddy, pó Royal, milharina).
- Medida implícita que o próprio texto define fica explícita:
  "a mesma medida de leite" → "1 lata (a mesma medida) de leite".
- Ingrediente que só aparece no modo de preparo entra na lista, sem quantidade
  inventada: "manteiga para untar", "Açúcar refinado (ou cristal) para passar",
  "Tomate, para o molho".
- Alternativas ficam no próprio item: "1 lata de açúcar, para a versão doce, ou
  1 colher de sal, para a salgada".
- Grupos `###` só quando a receita tem preparações distintas (massa, recheio,
  cobertura, montagem). Uma lista só não leva grupo.

**Modo de preparo**:

- Passos numerados, no imperativo ("Bata", "Misture", "Leve ao fogo"), na ordem
  da pessoa. Uma etapa por passo; texto corrido é quebrado nas ações.
- Nada acrescentado: se a pessoa escreveu "assar em forma de buraco", o passo é
  "Despeje numa forma de buraco e leve para assar", sem temperatura nem tempo.
- Observação de ponto ou de técnica colada à ação fica no passo ("O ponto não é o
  do brigadeiro: a massa deve ficar um pouco mais mole.").
- A exclamação característica da pessoa pode ficar ("Hunnn, que delícia: o queijo
  derrete… mamma mia!"). É ela que faz a página soar como alguém.

**Dicas**: variações, substituições e avisos que estavam soltos no texto ("Pode
colocar pedaços de queijo na massa"). Fala de alguém vai entre aspas curvas
“assim”, com o nome de quem falou. Diálogos são tesouro: preserve.

**A história**: a **voz da própria pessoa**, em primeira pessoa. Ajuste só
ortografia, pontuação e concordância; mantenha vocabulário e expressões
("baita caçarola", "Pensa: não sobrava nada."). Tire o que não é memória:
saudação ("Oi Leila"), despedida, e o trecho que já é a receita. Nomes de pessoas e
lugares ficam todos. Se não veio memória nenhuma, a seção sai (não escreva uma).

**Fotografias** (pasta): o parágrafo vira a nota da folha; cada foto em
`- arquivo.jpeg - Legenda`. Legenda diz quem, onde, quando, só com o que a família
contou; o que falta, pergunte. Foto do **prato pronto** não vai no álbum: copie
para `public/images/receitas/<slug>/prato.jpeg` e use `image:
images/receitas/<slug>/prato.jpeg` (e `imageCredit:` se souber quem fotografou).

**Complementos da família**: o que a família respondeu nos comentários e mudou a
receita (a medida que faltava, o nome de quem está na foto). Não é impresso; é a
prova de onde veio o que não estava no texto original.

**Texto original**: cópia exata do que foi salvo em `recipes/`. Nunca é
impresso, é a prova de que a receita não mudou.

### Língua

Português do Brasil, grafia corrigida só nas partes editadas ("à gosto" → "a
gosto", "pô" → "por", "MN" → "minutos"). Emoji não entra no texto editado
("🍅 tomate" → "tomate"). Aspas curvas “ ”, reticências …, frações como `1/2`.

## 5. Gerar e conferir

```bash
pnpm recipes
node --experimental-strip-types .claude/skills/revisar-livro/scripts/validate.ts
```

O primeiro gera `src/data/recipes/<slug>.json` (e copia as fotos do álbum para
`public/images/receitas/<slug>/`); o segundo valida contra o schema de
`src/lib/recipe.ts`.

Depois, confira se a folha cabe no A4. Se `curl -s localhost:5180` responde, o
usuário já tem o `pnpm dev` de pé: use esse. Senão, suba em background e guarde o
PID. Rode:

```bash
node --experimental-strip-types .claude/skills/revisar-livro/scripts/fit-check.ts
```

- `~ reduzida` acima de ~80%: normal, as receitas atuais saem entre 84% e 96%.
- Abaixo de ~80%: comentário `melhoria` na folha (sem `--path`) dizendo a escala
  e o que pesa (história longa, muitas dicas, intro comprida).
- `✗ CORTADA`: comentário `correção` começando com `Bloqueia:`.
- Nos dois casos, **não corte receita nem memória por conta própria**: proponha
  no comentário onde enxugar, primeiro intro e dicas redundantes, por último a
  história.

Se você subiu o servidor, derrube só ele, pelo PID. Nunca `pkill vite`: mata o
servidor do usuário e os de outros projetos.

## 6. Comentar

Com o JSON gerado (o `add` confere o caminho nos dados), deixe um comentário para
cada ponto em aberto, sempre com `--author adicionar-receita`, no ponto mais
específico e sem duplicar o que já existe:

| O que aconteceu | Tipo | Onde |
| --- | --- | --- |
| Leitura duvidosa, passo que não fecha, expressão ou pessoa sem explicação | `dúvida` | o item, o passo, `story` com `--quote` |
| Informação que só a família tem: quantidade que parece esquecida, legenda sem nome, `[ilegível]` | `lacuna` | o item, `album.photographs.<i>.caption` |
| Decisão de edição que não é óbvia: trecho que ficou fora da história, fala que virou dica, campo vazio por falta de informação | `nota` | o campo afetado |
| Folha abaixo de ~80%, subtítulo ou intro que você achou fraco | `melhoria` | a folha ou o campo |
| Folha cortada | `correção` | a folha |

Exemplo:

```bash
pnpm comments add --scope recipe:doce-de-amendoim --path ingredients.0.items.1 \
  --kind dúvida --author adicionar-receita \
  --body "No caderno está \"2/meio\" de leite, sem unidade. É 2 copos e meio? Ou meio litro?"
```

## 7. Entregar

Mostre ao usuário, curto:

- arquivos criados (cru, editado, JSON, imagens);
- os comentários criados, com id, tipo e uma linha cada. Lembre que eles
  aparecem na página com `pnpm dev` e que a família pode responder ali mesmo;
- a escala da folha no fit-check.

Não faça commit a menos que o usuário peça.

## Quando os comentários foram respondidos

Pedido típico: "respondi os comentários do doce de amendoim".

1. `pnpm comments list --scope recipe:<slug> --json` e trate cada aberto como
   diz o protocolo: resposta de pessoa a uma pergunta sua é resposta; comentário
   aberto por pessoa é pedido.
2. Aplique no `.md` editado. Resposta que traz informação nova entra em
   `## Complementos da família` com data, quem respondeu e id do comentário.
   O `## Texto original` e o `recipes/` continuam intocados.
3. `pnpm recipes` e `validate.ts`.
4. Resolva cada comentário tratado com `--note` dizendo o que mudou
   (`--by adicionar-receita`). Resposta que não resolve (a família também não
   sabe) fica aberta; responda nela se houver o que dizer.
5. Entregue: o que mudou, o que continua aberto.
