# Comentários do livro: protocolo das skills

Os comentários são a conversa sobre o livro que fica **no próprio livro**: cada
um aponta um ponto de uma página (um passo, um ingrediente, a história, uma
legenda). Pessoas comentam pela tela (`pnpm dev`, botão "Comentar"); as skills
comentam e leem pelo terminal. Os dois lados escrevem no mesmo `comments.json`,
e a página atualiza sozinha quando o arquivo muda.

**Nunca edite `comments.json` à mão.** Use sempre o CLI:

```bash
pnpm comments list [--scope <escopo>] [--all] [--json]
pnpm comments add --scope <escopo> [--path <caminho>] --kind <tipo> --body "<texto>" --author <skill> [--quote "<trecho>"]
pnpm comments reply <id> --body "<texto>" --author <skill>
pnpm comments resolve <id> --note "<o que foi feito>" --by <skill>
pnpm comments reopen <id>
```

`list` mostra só os abertos; `--all` inclui os resolvidos; `--json` dá o dado
completo (com `stale: true` quando o texto apontado mudou). Na saída de texto,
`TEXTO MUDOU` marca o mesmo caso.

## Onde o comentário aponta

`scope` diz de onde vem o texto e `path` caminha dentro dele, com os mesmos nomes
de campo dos dados. Índices começam em 0 (`steps.0` é o passo 1).

| Escopo | Dados | Caminhos comuns |
| --- | --- | --- |
| `recipe:<slug>` | `src/data/recipes/<slug>.json` | `title`, `subtitle`, `from`, `source`, `intro`, `yield`, `prepTime`, `cookTime`, `difficulty`, `ingredients.<g>.group`, `ingredients.<g>.items.<i>`, `steps.<i>`, `tips.<i>`, `story`, `tags`, `image`, `album.note`, `album.photographs.<i>.caption` |
| `book` | `src/data/book.ts` | `titleLines.0`, `titleLines.1`, `subtitle`, `concept`, `epigraph`, `signature`, `closing.text`, `closing.signature` |
| `family` | `src/data/family.ts` | `ancestors.title`, `ancestors.note`, `ancestors.photographs.<i>.caption`, `albumNote`, `photographs.<i>.caption`, `letter.title`, `letter.paragraphs.<i>`, `letter.signature` |
| `part:<id>` | `src/data/parts.ts` (id = categoria sem acento, com hífen; `nossa-familia` é a Parte 1) | `title`, `subtitle`, `epigraph` |
| `contents` | sumário (sem dados) | nenhum: comentário da folha inteira |

Sem `--path`, o comentário é da folha inteira. O `add` recusa caminho que não
existe e preenche o `quote` com o texto encontrado. Em campo longo (`story`,
`intro`, parágrafo da carta), passe `--quote` com o trecho exato que motiva o
comentário: fica claro do que se fala, e o comentário só vira `TEXTO MUDOU`
quando aquele trecho mudar.

Aponte sempre o ponto mais específico. Achado que vale para o livro inteiro (nomes
em formatos diferentes no sumário, por exemplo) vai em `contents`.

## Tipos

| Tipo | Quando a skill usa |
| --- | --- |
| `dúvida` | A skill não entendeu ou não tem certeza: leitura duvidosa na transcrição, passo que não fecha, expressão ou pessoa sem explicação ("quem é a Lidia?"). Pede resposta. |
| `lacuna` | Falta informação que só a família tem: ingrediente sem quantidade que parece esquecido, legenda sem nome, `[colchete]` em aberto. Pede resposta. |
| `correção` | Algo está errado e precisa mudar: quebra de fidelidade, erro de língua, campo fora do padrão, folha cortada. Comece o texto com `Bloqueia:` quando impede a impressão. |
| `melhoria` | Sugestão que não é erro: voz, tom, ritmo, enxugar para caber melhor. |
| `nota` | Registro de uma decisão de edição que não é óbvia (o que ficou fora da história, por que um campo ficou vazio). Não pede nada; resolver é dar o aval. |

## Como escrever

- Um assunto por comentário, em português, que se entenda sem abrir o chat.
- Diga o que viu, por que importa e o que propõe: `"2/meio" não é medida
  conhecida. Proposta: "2 e meio copos de leite", se for isso. Qual é a medida?`
- Pergunta de `dúvida`/`lacuna` direta, que a família consiga responder numa
  linha.
- `--author` é sempre o nome da skill (`adicionar-receita`, `revisar-livro`).
  Tudo que tem outro autor foi escrito por uma pessoa.

## Antes de criar: não duplicar

Rode `pnpm comments list --scope <escopo> --all` antes de comentar numa página.

- Já existe comentário **aberto** sobre o mesmo assunto no mesmo ponto: não crie
  outro. Se tem informação nova, responda nele (`reply`).
- Existe comentário **resolvido** sobre o mesmo assunto: a decisão foi tomada
  (principalmente se a nota diz "manter assim" ou parecido). Não levante de novo.
  Só se o texto mudou de um jeito que reabre o problema: crie um novo e cite o id
  antigo no texto.

## Ler: comentários também são entrada

Todo trabalho das skills começa lendo os comentários do que vai mexer.

- **Aberto, escrito por pessoa**: é um pedido. Se é claro e respeita as regras do
  livro, aplique, responda dizendo o que mudou e resolva. Se contraria a regra da
  fidelidade (mudar quantidade ou passo sem ter vindo da família), responda
  explicando e deixe aberto. Se não está claro, responda com a pergunta.
- **Aberto, escrito por skill, com resposta de pessoa**: é a resposta. Aplique,
  registre (ver abaixo) e resolva com nota do que foi feito.
- **Aberto, escrito por skill, sem resposta**: pendente. Não repita a pergunta;
  conte no relatório como "aguardando".
- **`TEXTO MUDOU`**: confira se a mudança já resolveu o assunto. Se sim, resolva
  (`--note "resolvido pela edição: ..."`). Se o ponto só mudou de lugar (passo
  renumerado), crie o comentário no caminho novo e resolva o antigo citando o id
  novo.
- **Resolvido**: histórico. Serve para não repetir assunto e como fonte (abaixo).

## Resposta da família é fonte

Quando uma resposta traz informação que não estava no texto original (a medida
que faltava, o nome na foto, quem era a Lidia), ela é tão legítima quanto o texto
original. Registre no `.md` da receita, numa seção que não é impressa, logo antes
de `## Texto original`:

```markdown
## Complementos da família

- 30/09/2026 · Alice Paula (comentário c123abc): são 2 copos e meio de leite.
```

Na revisão de fidelidade, divergência sustentada por um item de
`## Complementos da família` (ou por resposta num comentário resolvido) não é
quebra.

## Resolver

- A skill resolve o **próprio** comentário quando o assunto foi tratado, e o de uma
  pessoa depois de aplicar o que ela pediu. Sempre com `--note` dizendo o que foi
  feito.
- `dúvida` e `lacuna` só se resolvem com resposta. A skill nunca responde a
  própria pergunta.
- `nota` e `melhoria` recusada: quem resolve é a pessoa, pela tela.

## Pronto para imprimir

O livro está pronto quando não há comentário aberto de tipo `correção`, `dúvida`
ou `lacuna`. `melhoria` e `nota` abertas não bloqueiam, mas entram no relatório.
