import { ANCHOR_ATTRIBUTE, anchorKey, type Comment } from '~/lib/comment'

/**
 * Finding a comment's spot on the page.
 *
 * A path can stop existing (a step removed, a list reordered), so the lookup
 * walks up the path until something is there: `steps.4` falls back to `steps`,
 * then to the sheet itself. `exact` tells the two cases apart.
 */
export type Located = { element: HTMLElement; exact: boolean }

const byKey = (key: string) =>
  document.querySelector<HTMLElement>(
    `[${ANCHOR_ATTRIBUTE}="${CSS.escape(key)}"]`,
  )

export const locate = (scope: string, path?: string): Located | null => {
  const segments = path ? path.split('.') : []

  for (let size = segments.length; size >= 0; size -= 1) {
    const element = byKey(
      anchorKey(scope, segments.slice(0, size).join('.') || undefined),
    )

    if (element) return { element, exact: size === segments.length }
  }

  return null
}

/** Splits an anchor attribute back into scope and path. */
export const parseKey = (key: string) => {
  const [scope = '', path] = key.split('#')

  return { scope, path }
}

export const closestAnchor = (target: EventTarget | null) =>
  target instanceof Element
    ? target.closest<HTMLElement>(`[${ANCHOR_ATTRIBUTE}]`)
    : null

const text = (element: HTMLElement) =>
  (element.textContent ?? '').replace(/\s+/g, ' ').trim()

/** The text a new comment quotes: the selection inside the spot, or the spot itself. */
export const quoteOf = (element: HTMLElement, hasPath: boolean) => {
  const selection = window.getSelection()
  const selected = selection?.toString().replace(/\s+/g, ' ').trim()

  if (
    selected &&
    selection?.anchorNode &&
    element.contains(selection.anchorNode)
  )
    return selected

  return hasPath ? text(element).slice(0, 280) || undefined : undefined
}

/** True when the quoted text is no longer on the page where it was. */
export const hasChanged = (comment: Comment, located: Located | null) =>
  Boolean(
    comment.quote &&
    (!located?.exact || !text(located.element).includes(comment.quote)),
  )

/** Page order, so the list reads like the book. */
export const byPagePosition = (a: Located | null, b: Located | null) => {
  if (!a || !b) return a ? -1 : b ? 1 : 0
  if (a.element === b.element) return 0

  return a.element.compareDocumentPosition(b.element) &
    Node.DOCUMENT_POSITION_FOLLOWING
    ? -1
    : 1
}

const FIELDS: Record<string, string> = {
  album: 'fotografias',
  albumNote: 'nota do álbum',
  ancestors: 'antepassados',
  featured: 'foto do casal',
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
  photograph: 'foto',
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
export const describePath = (path?: string) =>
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
