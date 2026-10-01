import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { parseArgs } from 'node:util'

import { commentKinds, type Comment } from '../../src/lib/comment.ts'
import {
  addComment,
  readComments,
  reopenComment,
  replyToComment,
  resolveComment,
} from './store.ts'

/**
 * The comments from the terminal, for people and for the book's skills.
 *
 *   pnpm comments list [--scope <scope>] [--all] [--json]
 *   pnpm comments add --scope <scope> [--path <path>] --kind <kind> --body <texto> [--author <quem>] [--quote <trecho>]
 *   pnpm comments reply <id> --body <texto> [--author <quem>]
 *   pnpm comments resolve <id> [--note <texto>] [--by <quem>]
 *   pnpm comments reopen <id>
 *
 * `add` checks that the path exists and fills `quote` with the text found
 * there. `list` flags the comments whose text has changed since.
 */
const DATA_DIR = resolve(import.meta.dirname, '../../src/data')

/* Same rule as `slugify` in `src/lib/layout.ts`: turns a category into a part id. */
const slugify = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

/** The data a scope points at, or `undefined` when it has no data behind it. */
const source = async (scope: string): Promise<unknown> => {
  const [kind, id = ''] = scope.split(':')

  if (kind === 'recipe')
    return JSON.parse(
      await readFile(resolve(DATA_DIR, `recipes/${id}.json`), 'utf8'),
    )
  if (kind === 'book') return (await import('../../src/data/book.ts')).default
  if (kind === 'family')
    return { ...(await import('../../src/data/family.ts')) }
  if (kind === 'part') {
    const { categoryParts, familyPart } =
      await import('../../src/data/parts.ts')

    if (id === 'nossa-familia') return familyPart

    const category = Object.keys(categoryParts).find(key => slugify(key) === id)

    return category ? categoryParts[category] : { title: id }
  }

  return undefined
}

const walk = (data: unknown, path?: string) =>
  (path ? path.split('.') : []).reduce<unknown>(
    (value, key) =>
      value && typeof value === 'object'
        ? (value as Record<string, unknown>)[key]
        : undefined,
    data,
  )

const textAt = async (scope: string, path?: string) => {
  const data = await source(scope).catch(() => {
    throw new Error(`escopo sem dados: ${scope}`)
  })

  if (data === undefined) return { known: false as const }

  const value = walk(data, path)

  if (value === undefined)
    throw new Error(`caminho não existe em ${scope}: ${path}`)

  return {
    known: true as const,
    text: typeof value === 'string' ? value : undefined,
  }
}

/** An open comment whose quoted text is no longer where it pointed. */
const isStale = async (comment: Comment) => {
  if (!comment.quote) return false

  const found = await textAt(comment.scope, comment.path).catch(() => null)

  if (!found) return true

  return (
    found.known &&
    found.text !== undefined &&
    !found.text.includes(comment.quote)
  )
}

const where = (comment: Comment) =>
  comment.path ? `${comment.scope} · ${comment.path}` : comment.scope

const print = async (comment: Comment) => {
  const status = comment.resolved ? 'resolvido' : 'aberto'
  const stale =
    !comment.resolved && (await isStale(comment)) ? ' · TEXTO MUDOU' : ''
  const lines = [
    `${comment.id}  [${comment.kind}] ${status}${stale}  ${where(comment)}`,
    comment.quote ? `  trecho: “${comment.quote}”` : null,
    `  ${comment.author}: ${comment.body}`,
    ...comment.replies.map(reply => `    ↳ ${reply.author}: ${reply.body}`),
    comment.resolved
      ? `  resolvido por ${comment.resolved.by}${comment.resolved.note ? `: ${comment.resolved.note}` : ''}`
      : null,
  ]

  console.log(lines.filter(Boolean).join('\n'))
}

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    all: { type: 'boolean' },
    author: { type: 'string' },
    body: { type: 'string' },
    by: { type: 'string' },
    json: { type: 'boolean' },
    kind: { type: 'string' },
    note: { type: 'string' },
    path: { type: 'string' },
    quote: { type: 'string' },
    scope: { type: 'string' },
  },
})

const [command, id] = positionals
const author = values.author ?? 'Claude'

const run = async () => {
  if (command === 'list') {
    const comments = (await readComments()).filter(
      comment =>
        (values.all || !comment.resolved) &&
        (!values.scope || comment.scope === values.scope),
    )

    if (values.json) {
      const withStale = await Promise.all(
        comments.map(async comment => ({
          ...comment,
          stale: await isStale(comment),
        })),
      )

      return console.log(JSON.stringify(withStale, null, 2))
    }

    for (const comment of comments) await print(comment)

    return console.log(`${comments.length} comentário(s)`)
  }

  if (command === 'add') {
    if (!values.scope || !values.body)
      throw new Error('add precisa de --scope e --body')
    if (!commentKinds.includes(values.kind as never))
      throw new Error(`--kind deve ser um de: ${commentKinds.join(', ')}`)

    const found = await textAt(values.scope, values.path)

    if (!found.known)
      console.warn(
        `aviso: escopo ${values.scope} sem dados, caminho não conferido`,
      )

    const quote = values.quote ?? (found.known ? found.text : undefined)

    return print(
      await addComment({
        scope: values.scope,
        path: values.path,
        quote,
        kind: values.kind,
        author,
        body: values.body,
      }),
    )
  }

  if (!id)
    throw new Error(`${command ?? '(nada)'}: comando desconhecido ou sem id`)

  if (command === 'reply') {
    if (!values.body) throw new Error('reply precisa de --body')

    return print(await replyToComment(id, author, values.body))
  }

  if (command === 'resolve')
    return print(await resolveComment(id, values.by ?? author, values.note))

  if (command === 'reopen') return print(await reopenComment(id))

  throw new Error(`comando desconhecido: ${command}`)
}

run().catch((error: Error) => {
  console.error(`✗ ${error.message}`)
  process.exit(1)
})
