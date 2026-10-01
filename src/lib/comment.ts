import { z } from 'zod'

/**
 * Schema of the editorial comments kept in `comments.json`.
 *
 * A comment points at a spot of the book through the data it came from, not
 * through the DOM: `scope` names the source (`recipe:<slug>`, `book`, `family`,
 * `part:<id>`, `contents`) and `path` walks into it (`steps.1`,
 * `letter.paragraphs.2`). Anyone reading the file, people or skills, can find
 * the text without opening the page.
 */
export const commentKinds = [
  'dúvida',
  'lacuna',
  'correção',
  'melhoria',
  'nota',
] as const

export type CommentKind = (typeof commentKinds)[number]

const entry = z.object({
  author: z.string().min(1),
  body: z.string().min(1),
  at: z.string().min(1),
})

export const commentSchema = z.object({
  id: z.string().min(1),
  scope: z.string().min(1),
  /** Omitted: the comment is about the whole page. */
  path: z.string().min(1).optional(),
  /** The text pointed at when the comment was made; tells when it changed. */
  quote: z.string().optional(),
  kind: z.enum(commentKinds),
  author: z.string().min(1),
  body: z.string().min(1),
  at: z.string().min(1),
  replies: z.array(entry).default([]),
  /** Set once resolved: the comment stops showing on the page. */
  resolved: z
    .object({
      by: z.string().min(1),
      at: z.string().min(1),
      note: z.string().optional(),
    })
    .optional(),
})

export const commentsSchema = z.array(commentSchema)

export type Comment = z.infer<typeof commentSchema>

export const newCommentSchema = commentSchema.pick({
  scope: true,
  path: true,
  quote: true,
  kind: true,
  author: true,
  body: true,
})

export type NewComment = z.infer<typeof newCommentSchema>

/** Dev-server route and the push event sent when `comments.json` changes. */
export const COMMENTS_API = '/__comments'
export const COMMENTS_CHANGED_EVENT = 'comments:changed'

/** The attribute that marks a commentable spot on the page. */
export const ANCHOR_ATTRIBUTE = 'data-comment'

export const anchorKey = (scope: string, path?: string) =>
  path ? `${scope}#${path}` : scope

/** Spread on an element to make it commentable: `{...anchor(scope, path)}`. */
export const anchor = (scope: string, path?: string) => ({
  [ANCHOR_ATTRIBUTE]: anchorKey(scope, path),
})
