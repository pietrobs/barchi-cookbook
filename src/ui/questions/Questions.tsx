import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

import questions, { priorities, type Question } from '~/data/questions'
import { ANCHOR_ATTRIBUTE } from '~/lib/comment'
import pages from '~/lib/layout'
import type { Recipe } from '~/lib/recipe'
import { describePath, locate } from '~/ui/comments/anchors'
import '~/ui/questions/questions.css'

/**
 * The recipe page: what is still missing for each recipe, as messages ready
 * to send to the person it came from. Screen only, dev server only.
 *
 * The button in the top right corner follows the scroll: over a recipe sheet
 * it opens that recipe's page, anywhere else it opens the list of all of
 * them. Each page lives at `#duvidas/<slug>`, so the browser's back button
 * returns to the book where it was.
 */

const ROUTE = 'duvidas'
const SENT_KEY = 'livro-receitas.questions.sent'

/** Recipes in print order, the order the book reads them. */
const recipes: Recipe[] = pages.flatMap(page =>
  page.kind === 'recipe' ? [page.recipe] : [],
)

/** Essentials first: the order they show and the order they are copied. */
const questionsOf = (slug: string): Question[] =>
  priorities.flatMap(priority =>
    (questions[slug] ?? []).filter(question => question.priority === priority),
  )

const sentKey = (slug: string, id: string) => `${slug}:${id}`

const readSent = (): Set<string> => {
  try {
    return new Set(JSON.parse(localStorage.getItem(SENT_KEY) ?? '[]'))
  } catch {
    return new Set()
  }
}

const saveSent = (sent: Set<string>) => {
  try {
    localStorage.setItem(SENT_KEY, JSON.stringify([...sent]))
  } catch {
    /* Private window: the marks just are not remembered. */
  }
}

type Route = { slug?: string } | null

const parseHash = (hash: string): Route => {
  const [route, slug] = hash.replace(/^#\/?/, '').split('/')

  if (route !== ROUTE) return null

  return slug && recipes.some(recipe => recipe.slug === slug) ? { slug } : {}
}

const hashOf = (route: Route) =>
  route ? `#${ROUTE}${route.slug ? `/${route.slug}` : ''}` : ''

const useRoute = () => {
  const [route, setRoute] = useState(() => parseHash(window.location.hash))

  useEffect(() => {
    const sync = () => setRoute(parseHash(window.location.hash))

    window.addEventListener('hashchange', sync)

    return () => window.removeEventListener('hashchange', sync)
  }, [])

  const go = useCallback((next: Route) => {
    const { pathname, search } = window.location

    window.history.pushState(null, '', `${pathname}${search}${hashOf(next)}`)
    setRoute(next)
  }, [])

  return [route, go] as const
}

/** The recipe whose sheet crosses the middle of the window, if any. */
const useRecipeInView = () => {
  const [slug, setSlug] = useState<string | null>(null)

  useEffect(() => {
    let frame = 0

    const measure = () => {
      const middle = window.innerHeight / 2
      const sheet = [...document.querySelectorAll<HTMLElement>('.page')].find(
        page => {
          const rect = page.getBoundingClientRect()

          return rect.top <= middle && rect.bottom >= middle
        },
      )
      const scope = sheet?.getAttribute(ANCHOR_ATTRIBUTE) ?? ''

      setSlug(scope.startsWith('recipe:') ? scope.slice('recipe:'.length) : null)
    }

    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    }

    measure()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  return slug
}

const copy = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text)

    return true
  } catch {
    const area = document.createElement('textarea')

    area.value = text
    document.body.append(area)
    area.select()
    const copied = document.execCommand('copy')
    area.remove()

    return copied
  }
}

/** "Copiar" that says "Copiado" for a moment. */
const CopyButton = ({
  text,
  label = 'Copiar',
  primary,
}: {
  text: string
  label?: string
  primary?: boolean
}) => {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return

    const timer = setTimeout(() => setCopied(false), 1600)

    return () => clearTimeout(timer)
  }, [copied])

  return (
    <button
      className={primary ? 'questions-button is-primary' : 'questions-button'}
      onClick={() => void copy(text).then(setCopied)}
      type="button"
    >
      {copied ? 'Copiado' : label}
    </button>
  )
}

const PRIORITY_NOTES: Record<Question['priority'], string> = {
  essencial: 'Sem estas respostas, a receita não sai certa na cozinha de quem lê.',
  complemento: 'Deixam a página completa: medidas, rendimento, a história.',
}

type RecipeViewProps = {
  recipe: Recipe
  sent: Set<string>
  onToggle: (key: string) => void
  onShow: (path?: string) => void
}

const RecipeView = ({ recipe, sent, onToggle, onShow }: RecipeViewProps) => {
  const list = questionsOf(recipe.slug)
  const sentCount = list.filter(question =>
    sent.has(sentKey(recipe.slug, question.id)),
  ).length
  const pending = list.filter(
    question => !sent.has(sentKey(recipe.slug, question.id)),
  )
  let number = 0

  return (
    <article className="questions-recipe">
      <header className="questions-head">
        <p className="questions-eyebrow">
          Página da receita · {recipe.category}
        </p>
        <h1 className="questions-title">{recipe.title}</h1>
        <p className="questions-to">
          Para <strong>{recipe.from ?? 'quem mandou a receita'}</strong>
          {recipe.source ? <span> · {recipe.source}</span> : null}
        </p>

        {list.length ? (
          <div className="questions-summary">
            <span>
              {list.length} pergunta{list.length === 1 ? '' : 's'} ·{' '}
              {sentCount} enviada{sentCount === 1 ? '' : 's'}
            </span>
            <div className="questions-actions">
              <button
                className="questions-button"
                onClick={() => onShow()}
                type="button"
              >
                Ver a folha
              </button>
              {pending.length && pending.length !== list.length ? (
                <CopyButton
                  label={`Copiar as ${pending.length} que faltam`}
                  text={pending.map(question => question.message).join('\n\n')}
                />
              ) : null}
              <CopyButton
                label="Copiar todas"
                primary
                text={list.map(question => question.message).join('\n\n')}
              />
            </div>
          </div>
        ) : null}
      </header>

      {list.length ? (
        priorities.map(priority => {
          const group = list.filter(question => question.priority === priority)

          if (!group.length) return null

          return (
            <section className="questions-group" key={priority}>
              <h2 className="questions-group-title" data-priority={priority}>
                {priority === 'essencial' ? 'Essenciais' : 'Complementos'}
              </h2>
              <p className="questions-group-note">{PRIORITY_NOTES[priority]}</p>

              <ol className="questions-list">
                {group.map(question => {
                  const key = sentKey(recipe.slug, question.id)
                  const isSent = sent.has(key)

                  number += 1

                  return (
                    <li
                      className={isSent ? 'questions-item is-sent' : 'questions-item'}
                      key={question.id}
                    >
                      <span className="questions-number">{number}</span>

                      <div className="questions-content">
                        <p className="questions-message">{question.message}</p>
                        <p className="questions-why">
                          <strong>Por que perguntar</strong> {question.why}
                        </p>

                        <div className="questions-actions">
                          <CopyButton text={question.message} />
                          <button
                            aria-pressed={isSent}
                            className={
                              isSent
                                ? 'questions-button is-sent'
                                : 'questions-button'
                            }
                            onClick={() => onToggle(key)}
                            type="button"
                          >
                            {isSent ? 'Enviada' : 'Marcar enviada'}
                          </button>
                          {question.path ? (
                            <button
                              className="questions-button is-quiet"
                              onClick={() => onShow(question.path)}
                              title={describePath(question.path)}
                              type="button"
                            >
                              Ver na folha
                            </button>
                          ) : null}
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ol>
            </section>
          )
        })
      ) : (
        <p className="questions-empty">
          Nenhuma dúvida em aberto: a receita está pronta para o livro.
        </p>
      )}
    </article>
  )
}

type OverviewProps = { sent: Set<string>; onOpen: (slug: string) => void }

const Overview = ({ sent, onOpen }: OverviewProps) => {
  const total = recipes.reduce(
    (sum, recipe) => sum + questionsOf(recipe.slug).length,
    0,
  )

  return (
    <article className="questions-recipe">
      <header className="questions-head">
        <p className="questions-eyebrow">Páginas das receitas</p>
        <h1 className="questions-title">O que falta perguntar</h1>
        <p className="questions-to">
          {total} perguntas em {recipes.length} receitas. Role o livro até uma
          receita, ou escolha aqui.
        </p>
      </header>

      <ul className="questions-index">
        {recipes.map(recipe => {
          const list = questionsOf(recipe.slug)
          const essential = list.filter(
            question => question.priority === 'essencial',
          ).length
          const sentCount = list.filter(question =>
            sent.has(sentKey(recipe.slug, question.id)),
          ).length

          return (
            <li key={recipe.slug}>
              <button
                className="questions-index-item"
                onClick={() => onOpen(recipe.slug)}
                type="button"
              >
                <span className="questions-index-title">{recipe.title}</span>
                <span className="questions-index-count">
                  {list.length
                    ? [
                        essential ? `${essential} essenciais` : 'sem essenciais',
                        list.length - essential
                          ? `${list.length - essential} complementos`
                          : '',
                      ]
                        .filter(Boolean)
                        .join(' · ')
                    : 'pronta'}
                </span>
                <span className="questions-index-from">{recipe.from}</span>
                <span className="questions-index-sent">
                  {list.length ? `${sentCount}/${list.length} enviadas` : ''}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </article>
  )
}

const Questions = () => {
  const [route, go] = useRoute()
  const [sent, setSent] = useState(readSent)
  const inView = useRecipeInView()
  const viewed = recipes.find(recipe => recipe.slug === inView)
  const open = route ? recipes.find(recipe => recipe.slug === route.slug) : null

  useEffect(() => {
    if (!route) return

    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') go(null)
    }

    document.body.classList.add('questions-open')
    document.addEventListener('keydown', escape)

    return () => {
      document.body.classList.remove('questions-open')
      document.removeEventListener('keydown', escape)
    }
  }, [route, go])

  const toggle = (key: string) =>
    setSent(current => {
      const next = new Set(current)

      if (next.has(key)) next.delete(key)
      else next.add(key)

      saveSent(next)

      return next
    })

  /* Back to the book, on the spot the question is about. */
  const show = (slug: string, path?: string) => {
    go(null)
    requestAnimationFrame(() =>
      locate(`recipe:${slug}`, path)?.element.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      }),
    )
  }

  const index = open ? recipes.indexOf(open) : -1
  const previous = index > 0 ? recipes[index - 1] : undefined
  const next = index >= 0 ? recipes[index + 1] : undefined
  const viewedCount = viewed ? questionsOf(viewed.slug).length : 0

  return createPortal(
    <div className="questions-ui screen-only">
      {route ? null : (
        <button
          className="questions-launcher"
          onClick={() => go(viewed ? { slug: viewed.slug } : {})}
          type="button"
        >
          {viewed ? (
            <>
              <span className="questions-launcher-label">Página da receita</span>
              <span className="questions-launcher-title">{viewed.title}</span>
              <span className="questions-launcher-count">
                {viewedCount || 'pronta'}
              </span>
            </>
          ) : (
            <span className="questions-launcher-label">
              Páginas das receitas
            </span>
          )}
        </button>
      )}

      {route ? (
        <div aria-modal className="questions-screen" role="dialog">
          <nav className="questions-nav">
            <button
              className="questions-button"
              onClick={() => go(null)}
              type="button"
            >
              ← Voltar ao livro
            </button>

            {open ? (
              <div className="questions-actions">
                <button
                  className="questions-button is-quiet"
                  onClick={() => go({})}
                  type="button"
                >
                  Todas as receitas
                </button>
                <button
                  className="questions-button"
                  disabled={!previous}
                  onClick={() => previous && go({ slug: previous.slug })}
                  type="button"
                >
                  ‹ Anterior
                </button>
                <button
                  className="questions-button"
                  disabled={!next}
                  onClick={() => next && go({ slug: next.slug })}
                  type="button"
                >
                  Próxima ›
                </button>
              </div>
            ) : null}
          </nav>

          {open ? (
            <RecipeView
              key={open.slug}
              onShow={path => show(open.slug, path)}
              onToggle={toggle}
              recipe={open}
              sent={sent}
            />
          ) : (
            <Overview onOpen={slug => go({ slug })} sent={sent} />
          )}
        </div>
      ) : null}
    </div>,
    document.body,
  )
}

export default Questions
