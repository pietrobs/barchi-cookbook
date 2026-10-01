import { readFile, rename, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

import {
  commentsSchema,
  newCommentSchema,
  type Comment,
} from '../../src/lib/comment.ts'

/**
 * Reads and writes `comments.json`, the one file behind every comment: the
 * one typed on the page (through the dev server) and the one left by a skill
 * (through `pnpm comments`).
 */
export const COMMENTS_FILE = resolve(import.meta.dirname, '../../comments.json')

const now = () => new Date().toISOString()

const newId = () =>
  `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`

export const readComments = async (): Promise<Comment[]> => {
  const raw = await readFile(COMMENTS_FILE, 'utf8').catch(() => '[]')

  return commentsSchema.parse(JSON.parse(raw))
}

/** Temp file + rename, so the page never reads a half-written file. */
const writeComments = async (comments: Comment[]) => {
  const temp = `${COMMENTS_FILE}.tmp`

  await writeFile(temp, `${JSON.stringify(comments, null, 2)}\n`)
  await rename(temp, COMMENTS_FILE)
}

const update = async (id: string, change: (comment: Comment) => Comment) => {
  const comments = await readComments()

  if (!comments.some(comment => comment.id === id))
    throw new Error(`comentário ${id} não existe`)

  const next = comments.map(comment =>
    comment.id === id ? change(comment) : comment,
  )

  await writeComments(next)

  return next.find(comment => comment.id === id)!
}

export const addComment = async (input: unknown) => {
  const comment: Comment = {
    ...newCommentSchema.parse(input),
    id: newId(),
    at: now(),
    replies: [],
  }

  await writeComments([...(await readComments()), comment])

  return comment
}

export const replyToComment = (id: string, author: string, body: string) =>
  update(id, comment => ({
    ...comment,
    replies: [...comment.replies, { author, body, at: now() }],
  }))

export const resolveComment = (id: string, by: string, note?: string) =>
  update(id, comment => ({
    ...comment,
    resolved: { by, at: now(), ...(note ? { note } : {}) },
  }))

export const reopenComment = (id: string) =>
  update(id, ({ resolved: _resolved, ...comment }) => comment)
