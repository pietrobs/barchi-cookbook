import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
} from 'react'
import { createPortal } from 'react-dom'

import {
  ANCHOR_ATTRIBUTE,
  COMMENTS_CHANGED_EVENT,
  commentKinds,
  type Comment,
  type CommentKind,
} from '~/lib/comment'
import {
  byPagePosition,
  closestAnchor,
  hasChanged,
  locate,
  parseKey,
  quoteOf,
  type Located,
} from '~/ui/comments/anchors'
import * as api from '~/ui/comments/api'
import '~/ui/comments/comments.css'

/**
 * Editorial comments over the book, on screen only (dev server).
 *
 * "Comentar" turns on picking: hover outlines the commentable spot, a click
 * opens the composer there (a text selection inside the spot becomes the
 * quote). Open comments show as pins beside their spot; a resolved one leaves
 * the page and only shows in the list with "mostrar resolvidos" on. Comments
 * written by `pnpm comments` arrive live through the dev server.
 */

const AUTHOR_KEY = 'livro-receitas.comments.author'

const readAuthor = () => {
  try {
    return localStorage.getItem(AUTHOR_KEY) ?? ''
  } catch {
    return ''
  }
}

const saveAuthor = (author: string) => {
  try {
    localStorage.setItem(AUTHOR_KEY, author)
  } catch {
    /* Private window: the name just is not remembered. */
  }
}

type Draft = { scope: string; path?: string; quote?: string }

type Box = { top: number; left: number; width: number; height: number }

const boxOf = (element: HTMLElement): Box => {
  const rect = element.getBoundingClientRect()

  return {
    top: rect.top + window.scrollY,
    left: rect.left + window.scrollX,
    width: rect.width,
    height: rect.height,
  }
}

const POPOVER_WIDTH = 320

/** Just under the spot, kept inside the window. */
const below = (located: Located | null): CSSProperties | undefined => {
  if (!located) return undefined

  const box = boxOf(located.element)
  const maxLeft = window.scrollX + window.innerWidth - POPOVER_WIDTH - 16

  return { top: box.top + box.height + 8, left: Math.min(box.left, maxLeft) }
}

const FIELDS: Record<string, string> = {
  album: 'fotografias',
  albumNote: 'nota do álbum',
  ancestors: 'antepassados',
  caption: 'legenda',
  closing: 'fechamento',
  concept: 'conceito',
  cookTime: 'cozimento',
  difficulty: 'dificuldade',
  epigraph: 'epígrafe',
  from: 'de quem',
  group: 'grupo',
  image: 'foto',
  ingredients: 'ingredientes',
  intro: 'introdução',
  items: 'item',
  letter: 'carta',
  note: 'nota',
  paragraphs: 'parágrafo',
  photographs: 'foto',
  prepTime: 'preparo',
  signature: 'assinatura',
  source: 'origem',
  steps: 'passo',
  story: 'história',
  subtitle: 'subtítulo',
  tags: 'tags',
  tips: 'dica',
  title: 'título',
  titleLines: 'título',
  year: 'ano',
  yield: 'rendimento',
}

/** `steps.1` -> "passo 2". */
const describePath = (path?: string) =>
  path
    ? path
        .split('.')
        .map(segment =>
          /^\d+$/.test(segment)
            ? String(Number(segment) + 1)
            : (FIELDS[segment] ?? segment),
        )
        .join(' ')
    : 'folha inteira'

const pageTitle = (comment: Comment, located: Located | null) =>
  located?.element
    .closest('.page')
    ?.querySelector('h1, h2')
    ?.textContent?.trim() ?? comment.scope

const when = (at: string) =>
  new Date(at).toLocaleString('pt-BR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })

/** Re-renders when anything on the book moves: fonts, auto-fit, new content. */
const useLayoutTick = () => {
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let frame = 0
    const bump = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setTick(value => value + 1))
    }
    const book = document.querySelector('.book')
    const observer = new MutationObserver(bump)

    if (book)
      observer.observe(book, {
        attributes: true,
        characterData: true,
        childList: true,
        subtree: true,
      })

    window.addEventListener('resize', bump)
    void document.fonts.ready.then(bump)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize', bump)
    }
  }, [])

  return tick
}

const isUi = (target: EventTarget | null) =>
  target instanceof Element && Boolean(target.closest('.comments-ui'))

type AuthorFieldProps = { author: string; onChange: (author: string) => void }

const AuthorField = ({ author, onChange }: AuthorFieldProps) => (
  <input
    className="comments-input"
    onChange={event => onChange(event.target.value)}
    placeholder="Seu nome"
    value={author}
  />
)

type ComposerProps = AuthorFieldProps & {
  draft: Draft
  style?: CSSProperties
  onCancel: () => void
  onSave: (kind: CommentKind, body: string) => Promise<boolean>
}

const Composer = ({
  draft,
  style,
  author,
  onChange,
  onCancel,
  onSave,
}: ComposerProps) => {
  const [kind, setKind] = useState<CommentKind>('nota')
  const [body, setBody] = useState('')

  return (
    <div
      className={style ? 'comments-popover' : 'comments-popover is-floating'}
      style={style}
    >
      <p className="comments-where">{describePath(draft.path)}</p>

      {draft.quote ? (
        <blockquote className="comments-quote">{draft.quote}</blockquote>
      ) : null}

      <div className="comments-kinds">
        {commentKinds.map(option => (
          <button
            className={
              option === kind ? 'comments-kind is-active' : 'comments-kind'
            }
            data-kind={option}
            key={option}
            onClick={() => setKind(option)}
            type="button"
          >
            {option}
          </button>
        ))}
      </div>

      <textarea
        autoFocus
        className="comments-input"
        onChange={event => setBody(event.target.value)}
        placeholder="O que precisa ser visto aqui?"
        rows={4}
        value={body}
      />

      <AuthorField author={author} onChange={onChange} />

      <div className="comments-actions">
        <button className="comments-button" onClick={onCancel} type="button">
          Cancelar
        </button>
        <button
          className="comments-button is-primary"
          disabled={!body.trim() || !author.trim()}
          onClick={() => void onSave(kind, body.trim())}
          type="button"
        >
          Comentar
        </button>
      </div>
    </div>
  )
}

type ThreadProps = AuthorFieldProps & {
  comment: Comment
  located: Located | null
  style?: CSSProperties
  onClose: () => void
  onReply: (body: string) => Promise<boolean>
  onResolve: (note?: string) => Promise<boolean>
  onReopen: () => Promise<boolean>
}

const Thread = ({
  comment,
  located,
  style,
  author,
  onChange,
  onClose,
  onReply,
  onResolve,
  onReopen,
}: ThreadProps) => {
  const [text, setText] = useState('')
  const clear = (saved: boolean) => saved && setText('')

  return (
    <div
      className={style ? 'comments-popover' : 'comments-popover is-floating'}
      style={style}
    >
      <header className="comments-thread-head">
        <span className="comments-badge" data-kind={comment.kind}>
          {comment.kind}
        </span>
        <span className="comments-where">
          {pageTitle(comment, located)} · {describePath(comment.path)}
        </span>
        <button
          aria-label="Fechar"
          className="comments-close"
          onClick={onClose}
          type="button"
        >
          ×
        </button>
      </header>

      {!located?.exact ? (
        <p className="comments-warning">
          Este ponto não existe mais na página.
        </p>
      ) : hasChanged(comment, located) ? (
        <p className="comments-warning">O texto mudou desde o comentário.</p>
      ) : null}

      {comment.quote ? (
        <blockquote className="comments-quote">{comment.quote}</blockquote>
      ) : null}

      <ol className="comments-entries">
        {[
          { author: comment.author, body: comment.body, at: comment.at },
          ...comment.replies,
        ].map(entry => (
          <li key={`${entry.at}-${entry.author}`}>
            <p className="comments-meta">
              <strong>{entry.author}</strong> · {when(entry.at)}
            </p>
            <p className="comments-body">{entry.body}</p>
          </li>
        ))}
      </ol>

      {comment.resolved ? (
        <p className="comments-resolved">
          Resolvido por <strong>{comment.resolved.by}</strong> ·{' '}
          {when(comment.resolved.at)}
          {comment.resolved.note ? `: ${comment.resolved.note}` : ''}
        </p>
      ) : null}

      <textarea
        className="comments-input"
        onChange={event => setText(event.target.value)}
        placeholder={
          comment.resolved ? 'Responder' : 'Responder, ou nota ao resolver'
        }
        rows={2}
        value={text}
      />

      <AuthorField author={author} onChange={onChange} />

      <div className="comments-actions">
        {comment.resolved ? (
          <button
            className="comments-button"
            onClick={() => void onReopen()}
            type="button"
          >
            Reabrir
          </button>
        ) : (
          <button
            className="comments-button"
            disabled={!author.trim()}
            onClick={() => void onResolve(text.trim() || undefined).then(clear)}
            type="button"
          >
            Resolver
          </button>
        )}
        <button
          className="comments-button is-primary"
          disabled={!text.trim() || !author.trim()}
          onClick={() => void onReply(text.trim()).then(clear)}
          type="button"
        >
          Responder
        </button>
      </div>
    </div>
  )
}

const Comments = () => {
  const [comments, setComments] = useState<Comment[]>([])
  const [error, setError] = useState<string | null>(null)
  const [picking, setPicking] = useState(false)
  const [hovered, setHovered] = useState<HTMLElement | null>(null)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [openId, setOpenId] = useState<string | null>(null)
  const [panel, setPanel] = useState(false)
  const [showResolved, setShowResolved] = useState(false)
  const [filter, setFilter] = useState<CommentKind | null>(null)
  const [author, setAuthor] = useState(readAuthor)
  const tick = useLayoutTick()

  const run = useCallback(
    (request: Promise<Comment[]>) =>
      request
        .then(list => {
          setComments(list)
          setError(null)

          return true
        })
        .catch((failure: Error) => {
          setError(failure.message)

          return false
        }),
    [],
  )

  useEffect(() => {
    const reload = () => void run(api.listComments())

    reload()
    import.meta.hot?.on(COMMENTS_CHANGED_EVENT, reload)

    return () => import.meta.hot?.off(COMMENTS_CHANGED_EVENT, reload)
  }, [run])

  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return

      setPicking(false)
      setHovered(null)
      setDraft(null)
      setOpenId(null)
    }

    document.addEventListener('keydown', escape)

    return () => document.removeEventListener('keydown', escape)
  }, [])

  useEffect(() => {
    if (!picking) return

    const over = (event: MouseEvent) =>
      setHovered(isUi(event.target) ? null : closestAnchor(event.target))

    const pick = (event: MouseEvent) => {
      const element = isUi(event.target) ? null : closestAnchor(event.target)

      if (!element) return

      event.preventDefault()
      event.stopPropagation()

      const { scope, path } = parseKey(
        element.getAttribute(ANCHOR_ATTRIBUTE) ?? '',
      )

      setDraft({ scope, path, quote: quoteOf(element, Boolean(path)) })
      setOpenId(null)
      setPicking(false)
      setHovered(null)
    }

    document.addEventListener('mouseover', over)
    document.addEventListener('click', pick, true)

    return () => {
      document.removeEventListener('mouseover', over)
      document.removeEventListener('click', pick, true)
    }
  }, [picking])

  const changeAuthor = (value: string) => {
    setAuthor(value)
    saveAuthor(value)
  }

  // `tick` re-runs the lookup whenever the book moves under the pins.
  const located = useMemo(
    () =>
      new Map(
        comments.map(comment => [
          comment.id,
          locate(comment.scope, comment.path),
        ]),
      ),
    [comments, tick],
  )

  const listed = comments
    .filter(
      comment =>
        (showResolved || !comment.resolved) &&
        (!filter || comment.kind === filter),
    )
    .sort((a, b) =>
      byPagePosition(located.get(a.id) ?? null, located.get(b.id) ?? null),
    )

  const pins = listed.flatMap(comment => {
    const spot = located.get(comment.id)

    if (!spot || (comment.resolved && comment.id !== openId)) return []

    const before = listed.filter(
      other =>
        other !== comment &&
        located.get(other.id)?.element === spot.element &&
        listed.indexOf(other) < listed.indexOf(comment),
    ).length

    return [{ comment, spot, box: boxOf(spot.element), offset: before }]
  })

  const openComment = comments.find(comment => comment.id === openId)
  const openSpot = openComment ? (located.get(openComment.id) ?? null) : null
  const draftSpot = draft ? locate(draft.scope, draft.path) : null
  const highlight = hovered ?? draftSpot?.element ?? openSpot?.element
  const highlightBox = highlight ? boxOf(highlight) : null
  const openCount = comments.filter(comment => !comment.resolved).length

  const focus = (comment: Comment) => {
    located
      .get(comment.id)
      ?.element.scrollIntoView({ behavior: 'smooth', block: 'center' })
    setDraft(null)
    setOpenId(comment.id)
  }

  return createPortal(
    <div className="comments-ui screen-only">
      <div className="comments-toolbar">
        <button
          className={picking ? 'comments-button is-primary' : 'comments-button'}
          onClick={() => {
            setPicking(value => !value)
            setHovered(null)
            setDraft(null)
          }}
          type="button"
        >
          {picking ? 'Clique num ponto da página · Esc cancela' : 'Comentar'}
        </button>
        <button
          className="comments-button"
          onClick={() => setPanel(value => !value)}
          type="button"
        >
          Comentários · {openCount}
        </button>
        {error ? <span className="comments-error">{error}</span> : null}
      </div>

      {highlightBox ? (
        <div
          className="comments-highlight"
          style={{
            top: highlightBox.top - 3,
            left: highlightBox.left - 3,
            width: highlightBox.width + 6,
            height: highlightBox.height + 6,
          }}
        />
      ) : null}

      {pins.map(({ comment, spot, box, offset }) => (
        <button
          className={[
            'comments-pin',
            comment.resolved ? 'is-resolved' : '',
            spot.exact ? '' : 'is-loose',
            comment.id === openId ? 'is-open' : '',
          ].join(' ')}
          data-kind={comment.kind}
          key={comment.id}
          onClick={() => {
            setDraft(null)
            setOpenId(comment.id === openId ? null : comment.id)
          }}
          style={{
            top: box.top - 6,
            left: box.left + box.width + 4 + offset * 22,
          }}
          title={`${comment.kind}: ${comment.body}`}
          type="button"
        >
          {comment.replies.length ? comment.replies.length + 1 : ''}
        </button>
      ))}

      {draft ? (
        <Composer
          author={author}
          draft={draft}
          onCancel={() => setDraft(null)}
          onChange={changeAuthor}
          onSave={(kind, body) =>
            run(
              api.createComment({
                ...draft,
                kind,
                body,
                author: author.trim(),
              }),
            ).then(saved => {
              if (saved) setDraft(null)

              return saved
            })
          }
          style={below(draftSpot)}
        />
      ) : null}

      {openComment ? (
        <Thread
          author={author}
          comment={openComment}
          key={openComment.id}
          located={openSpot}
          onChange={changeAuthor}
          onClose={() => setOpenId(null)}
          onReopen={() => run(api.reopenComment(openComment.id))}
          onReply={body =>
            run(api.replyToComment(openComment.id, author.trim(), body))
          }
          onResolve={note =>
            run(api.resolveComment(openComment.id, author.trim(), note)).then(
              saved => {
                if (saved && !showResolved) setOpenId(null)

                return saved
              },
            )
          }
          style={below(openSpot)}
        />
      ) : null}

      {panel ? (
        <aside className="comments-panel">
          <header className="comments-panel-head">
            <strong>Comentários</strong>
            <label className="comments-toggle">
              <input
                checked={showResolved}
                onChange={event => setShowResolved(event.target.checked)}
                type="checkbox"
              />
              mostrar resolvidos
            </label>
          </header>

          <div className="comments-kinds">
            {commentKinds.map(option => (
              <button
                className={
                  option === filter
                    ? 'comments-kind is-active'
                    : 'comments-kind'
                }
                data-kind={option}
                key={option}
                onClick={() => setFilter(option === filter ? null : option)}
                type="button"
              >
                {option} ·{' '}
                {
                  comments.filter(
                    c => c.kind === option && (showResolved || !c.resolved),
                  ).length
                }
              </button>
            ))}
          </div>

          {listed.length ? (
            <ul className="comments-list">
              {listed.map(comment => {
                const spot = located.get(comment.id) ?? null

                return (
                  <li key={comment.id}>
                    <button
                      className={[
                        'comments-item',
                        comment.resolved ? 'is-resolved' : '',
                        comment.id === openId ? 'is-open' : '',
                      ].join(' ')}
                      onClick={() => focus(comment)}
                      type="button"
                    >
                      <span className="comments-badge" data-kind={comment.kind}>
                        {comment.kind}
                      </span>
                      <span className="comments-where">
                        {pageTitle(comment, spot)} ·{' '}
                        {describePath(comment.path)}
                        {hasChanged(comment, spot) ? ' · mudou' : ''}
                      </span>
                      <span className="comments-body">{comment.body}</span>
                      <span className="comments-meta">
                        {comment.author}
                        {comment.replies.length
                          ? ` · ${comment.replies.length} resposta(s)`
                          : ''}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="comments-empty">Nenhum comentário aqui.</p>
          )}
        </aside>
      ) : null}
    </div>,
    document.body,
  )
}

export default Comments
