import type { IncomingMessage, ServerResponse } from 'node:http'

import type { Plugin } from 'vite'

import { COMMENTS_API, COMMENTS_CHANGED_EVENT } from '../../src/lib/comment.ts'
import {
  addComment,
  COMMENTS_FILE,
  readComments,
  reopenComment,
  replyToComment,
  resolveComment,
} from './store.ts'

/**
 * Dev-server side of the comments: a small JSON API under `/__comments` for
 * the page, and a push to the page whenever `comments.json` changes on disk,
 * so a comment left by `pnpm comments` shows up without a reload.
 *
 *   GET  /__comments              every comment
 *   POST /__comments              new comment
 *   POST /__comments/:id/replies  { author, body }
 *   POST /__comments/:id/resolve  { by, note? }
 *   POST /__comments/:id/reopen
 *
 * Every call answers with the full, updated list.
 */
const body = async (request: IncomingMessage) => {
  let raw = ''

  for await (const chunk of request) raw += chunk

  return raw ? (JSON.parse(raw) as Record<string, string>) : {}
}

const send = (response: ServerResponse, status: number, payload: unknown) => {
  response.statusCode = status
  response.setHeader('Content-Type', 'application/json')
  response.end(JSON.stringify(payload))
}

const route = async (request: IncomingMessage) => {
  const [id, action] = (request.url ?? '/')
    .split('?')[0]!
    .split('/')
    .filter(Boolean)

  if (request.method === 'GET' && !id) return

  if (request.method !== 'POST') throw new Error('método não suportado')

  const input = await body(request)

  if (!id) return void (await addComment(input))
  if (action === 'replies')
    return void (await replyToComment(id, input.author ?? '', input.body ?? ''))
  if (action === 'resolve')
    return void (await resolveComment(id, input.by ?? '', input.note))
  if (action === 'reopen') return void (await reopenComment(id))

  throw new Error(`rota desconhecida: ${request.url}`)
}

const commentsServer = (): Plugin => ({
  name: 'book-comments',
  apply: 'serve',
  configureServer(server) {
    server.watcher.add(COMMENTS_FILE)

    const notify = (file: string) => {
      if (file === COMMENTS_FILE)
        server.ws.send({ type: 'custom', event: COMMENTS_CHANGED_EVENT })
    }

    server.watcher.on('add', notify)
    server.watcher.on('change', notify)

    server.middlewares.use(COMMENTS_API, (request, response) => {
      route(request)
        .then(readComments)
        .then(comments => send(response, 200, comments))
        .catch((error: Error) => send(response, 400, { error: error.message }))
    })
  },
})

export default commentsServer
