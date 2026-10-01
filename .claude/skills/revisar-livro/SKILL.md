---
name: revisar-livro
description: Revisão editorial do Livro de Receitas da Família Barchi, como um revisor de editora faria antes de mandar para a gráfica. Confere fidelidade de cada receita ao texto original, língua (ortografia, pontuação, concordância), voz do livro, consistência entre receitas, textos da Parte 1 e da abertura, lacunas que só a família preenche e se cada folha cabe no A4. Não revisa código. Use quando o usuário pedir "revisa o livro", "revisão", "confere as receitas", "tá pronto para imprimir?", ou passar uma receita específica para revisar. Lê os comentários deixados nas páginas (pedidos e respostas da família) antes de revisar e registra cada achado como comentário no ponto exato da página; use também para "trata os comentários" ou "revisa os comentários".
---

# Revisar o livro

Revisão de **conteúdo**, não de código: não opine sobre TypeScript, CSS ou
componentes. O que se revisa é o que vai para o papel.

O critério que manda: **cada receita conta uma história, cada história guarda uma
pessoa**, e **a receita não muda**: quantidade, ingrediente e passo ficam como a
pessoa mandou; o que se edita é a forma. As regras de edição completas estão em
`.claude/skills/adicionar-receita/SKILL.md`: leia antes de revisar, elas são o
padrão contra o qual cada receita é medida.

**Comentários.** A revisão acontece dentro do livro: cada achado vira um
comentário no ponto da página onde está o problema, e os comentários que já
existem (pedidos de pessoas, respostas da família, decisões tomadas) são entrada
da revisão. O protocolo está em
`.claude/skills/revisar-livro/references/comentarios.md`: leia antes de começar.

## Escopo

Sem argumento: o livro inteiro. Com argumento: só o que foi pedido (um slug, uma
pessoa, "parte 1", "abertura"). Mesmo numa revisão parcial, rode os passos 0, 1
e 2. Com "comentários" como escopo: só o passo 0, depois relatório e aplicação.

## 0. Comentários existentes

```bash
pnpm comments list --all --json
```

Trate cada comentário como diz o protocolo, antes de revisar:

- **Pedido de pessoa** (aberto, autor que não é skill): entra na revisão como
  achado prioritário. Claro e dentro das regras: vai para a aplicação (passo 8).
  Contra a fidelidade ou pouco claro: responda no comentário.
- **Resposta da família** a uma pergunta de skill: vai para a aplicação (passo
  8), com registro em `## Complementos da família`.
- **Pendente** (pergunta de skill sem resposta): não pergunte de novo. Entra no
  relatório como "aguardando".
- **`stale: true`** (o texto mudou): confira se a edição já resolveu. Se sim,
  resolva com nota. Se o ponto só mudou de lugar, recrie no caminho novo e
  resolva o antigo citando o id novo.
- **Escopo que não existe mais** (receita renomeada ou removida): resolva com
  nota explicando, ou recrie no escopo novo se o assunto continua valendo.
- **Resolvidos**: guarde como decisões. Achado que repete assunto já resolvido no
  mesmo ponto não é reportado de novo.

## 1. Inventário e sincronia

Liste `recipes/`, `formatted-recipes/` e `src/data/recipes/` e cruze:

- texto cru em `recipes/<pessoa>.md` sem receita editada correspondente;
- receita editada cuja `## Texto original` não bate com o que está em `recipes/`;
- JSON em `src/data/recipes/` sem `.md` de origem (permitido, mas avise: fica fora
  da revisão de fidelidade por não ter original);
- slug do front matter diferente do nome do arquivo/pasta.

Depois regenere e valide:

```bash
pnpm recipes
git status --porcelain src/data/recipes public/images/receitas
node --experimental-strip-types .claude/skills/revisar-livro/scripts/validate.ts
```

Se o `pnpm recipes` alterou algum JSON, o JSON estava desatualizado em relação ao
Markdown: registre no relatório (a regeneração já corrigiu). Falha de validação
bloqueia impressão: a página não renderiza.

## 2. Folhas no A4

Com `pnpm dev` rodando. Se `curl -s localhost:5180` responde, use o servidor que
já está de pé; senão, suba em background, guarde o PID e no fim derrube só ele
(nunca `pkill vite`: mata o servidor do usuário). Se subir em outra porta, passe
`BOOK_URL=http://localhost:<porta>`.

```bash
node --experimental-strip-types .claude/skills/revisar-livro/scripts/fit-check.ts
```

- `✗ CORTADA`: conteúdo passa da folha mesmo no piso de 74%. Bloqueia impressão.
- `~ reduzida` abaixo de ~80%: letra pequena demais para leitura confortável.
  Aponte o que pesa e proponha onde enxugar (intro e dicas redundantes antes;
  história por último, e só com aval).
- Reduzida acima de ~80%: normal, não reporte item a item; só o resumo.

## 3. Cada receita

Leia o `.md` inteiro, com o `## Texto original` ao lado.

### Fidelidade (o mais importante)

Compare item por item com o original:

- toda quantidade, unidade e ingrediente do original está na lista, igual;
- nenhum ingrediente, quantidade, temperatura, tempo, rendimento ou dificuldade
  que o original não sustente (`yield`, `prepTime`, `cookTime`, `difficulty`
  precisam de trecho no original que os justifique: cite o trecho);
- os passos estão na ordem da pessoa e nenhum foi perdido ou acrescentado;
- ingrediente citado só no preparo aparece na lista;
- a história não atribui à pessoa nada que ela não disse, e não perdeu nomes de
  pessoas nem de lugares;
- falas e diálogos citados continuam atribuídos a quem falou;
- o `## Texto original` está intacto (nunca é corrigido).

Informação que veio depois, pela família, conta como original: item em
`## Complementos da família` ou resposta num comentário resolvido. Divergência
sustentada por eles não é quebra; divergência sem fonte nenhuma é.

Divergência aqui é sempre **Bloqueia**. Se o original é ambíguo (ingrediente sem
quantidade que parece esquecido, passo que não fecha), é **Lacuna da família**:
não resolva por conta própria.

### Forma e voz

- `title` em caixa de frase, nome como a família chama;
- `subtitle` curto, específico desta receita, sem fato inventado;
- introdução na voz do livro (não em primeira pessoa), 1 a 3 frases, sem
  adjetivo vazio e sem repetir a história;
- ingredientes com quantidade primeiro, grupos `###` só quando há preparações
  distintas;
- passos no imperativo, um por etapa;
- história na primeira pessoa de quem mandou, com as expressões dela preservadas
  (revisão que "normaliza" o jeito de falar da pessoa é defeito, não melhoria);
- dicas sem repetir o que já está nos passos;
- `category` exatamente igual a uma de `categoryOrder` em `src/data/parts.ts`;
- sem `tags` (a família decidiu tirar).

### Língua

Ortografia, acentuação, concordância, regência, crase ("a gosto", não "à gosto"),
pontuação, vírgula antes de "ou" nas alternativas, aspas curvas “ ”, reticências
…, emoji fora do texto editado, espaço duplo, maiúscula indevida. Só nas partes
editadas: o `## Texto original` fica como veio.

## 4. O livro como um todo

- **Nomes**: a mesma pessoa aparece com o mesmo nome em todas as receitas (`from`)
  e nas histórias. Formatos mistos entre pessoas diferentes (só primeiro nome ×
  nome e sobrenome) também são achado: aparecem lado a lado no sumário.
  Pergunte ao usuário qual padrão quer.
- **Títulos** repetidos ou quase iguais.
- **Partes**: toda categoria em uso tem `subtitle` e `epigraph` em
  `categoryParts` (sem isso o divisor sai só com o título); parte com uma receita
  só vale mencionar como sugestão de fusão.
- **Pessoas**: quem aparece nas histórias e no `from`. Não é erro, mas mostre ao
  usuário a lista de quem está no livro; ajuda a ver quem ainda falta mandar
  receita.
- **Tom**: subtítulos e introduções que soam repetidos entre si (mesma estrutura,
  mesmas palavras).
- **Fotos**: a família decidiu deixar as receitas sem foto do prato (sem
  `image`, a folha não reserva espaço). Receita com `image` é achado.

## 5. Textos editoriais

Leia como texto, ignorando a sintaxe TypeScript em volta:

- `src/data/book.ts`: título, subtítulo, conceito, epígrafe, fechamento;
- `src/data/parts.ts`: `familyPart` e `categoryParts`;
- `src/data/family.ts`: antepassados, carta de abertura, nota e legendas das
  fotografias.

Revise língua e tom (caloroso, simples, sem pieguice, coerente entre si). Todo
`[colchete]` é **Lacuna da família**: liste cada um com arquivo e linha, e diga o
que falta (nome, ano, cidade). Legenda sem `src` imprime moldura vazia: liste.

## 6. Comentar os achados

Todo achado com lugar na página vira comentário, com `--author revisar-livro`,
no ponto mais específico e sem duplicar o que já existe (aberto ou resolvido):

| Severidade | Tipo | Texto começa com |
| --- | --- | --- |
| **Bloqueia**: quebra de fidelidade, validação falhando, folha cortada | `correção` | `Bloqueia:` |
| **Corrigir**: erro de língua, campo fora do padrão, inconsistência de nome ou categoria | `correção` | |
| **Sugestão**: voz, tom, ritmo, enxugar para caber melhor | `melhoria` | |
| **Lacuna da família**: o que só a família responde, `[colchete]` | `lacuna` | |
| Não entendeu algo do original ou do texto editado | `dúvida` | |

O texto do comentário traz o trecho atual, a proposta e o motivo, como no
relatório. Achado do livro inteiro (padrão de nomes, tom repetido entre receitas)
vai em `contents`. O que não tem lugar na página (JSON sem `.md`, texto cru sem
receita, JSON desatualizado) fica só no relatório.

## 7. Relatório

Um relatório só, em português, agrupado por arquivo, e dentro dele por
severidade (**Bloqueia**, **Corrigir**, **Sugestão**, **Lacuna da família**).
Cada item:

```
formatted-recipes/<slug>.md:<linha>  <trecho atual> → <proposta>  (motivo)  [c123abc]
```

com o id do comentário criado. Depois, os comentários existentes: pedidos e
respostas que vão ser aplicados, pendentes aguardando resposta, e os que a
revisão resolveu no passo 0.

Feche com um resumo de uma linha por severidade: quantos itens, e se o livro está
pronto para imprimir (nenhum comentário aberto de tipo `correção`, `dúvida` ou
`lacuna`). Lembre que tudo aparece na página com `pnpm dev`.

## 8. Aplicar correções

Só depois do relatório, e só o que o usuário aprovar (aprovar pode ser na
conversa ou respondendo o comentário na página). Edite `formatted-recipes/` (e os
arquivos de `src/data/` do passo 5 quando o ajuste for neles), nunca `recipes/`
nem a seção `## Texto original`. Resposta da família que traz informação nova
entra em `## Complementos da família`. Depois rode `pnpm recipes` e o
`validate.ts` de novo, e resolva cada comentário tratado com `--note` dizendo o
que mudou (`--by revisar-livro`). Não faça commit a menos que o usuário peça.
