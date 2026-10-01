import {
  COMMENTS_API,
  commentsSchema,
  type Comment,
  type NewComment,
} from '~/lib/comment'

/** Client for the dev server's `/__comments` API. Every call returns the full list. */
const call = async (path = '', body?: object): Promise<Comment[]> => {
  const response = await fetch(`${COMMENTS_API}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  const payload: unknown = await response.json()

  if (!response.ok)
    throw new Error((payload as { error?: string }).error ?? 'falha ao salvar')

  return commentsSchema.parse(payload)
}

export const listComments = () => call()

export const createComment = (comment: NewComment) => call('', comment)

export const replyToComment = (id: string, author: string, body: string) =>
  call(`/${id}/replies`, { author, body })

export const resolveComment = (id: string, by: string, note?: string) =>
  call(`/${id}/resolve`, { by, note })

export const reopenComment = (id: string) => call(`/${id}/reopen`, {})
