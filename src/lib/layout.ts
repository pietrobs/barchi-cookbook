import { photographs, type Photograph } from '~/data/family'
import {
  categoryOrder,
  categoryParts,
  familyPart,
  type PartMeta,
} from '~/data/parts'
import recipes from '~/data/recipes'
import type { Recipe } from '~/lib/recipe'

/**
 * Turns the book's content into a flat, ordered list of printed pages.
 *
 * Everything downstream — folio numbers, running heads, the table of contents —
 * reads from this single list, so page order lives in exactly one place and a
 * new part never needs a component change.
 */

export type Part = PartMeta & { id: string; number: number }

export type BookPage =
  | { kind: 'cover' }
  | { kind: 'opening' }
  | { kind: 'contents' }
  | { kind: 'part'; part: Part }
  | { kind: 'ancestors' }
  | { kind: 'photos'; photographs: Photograph[]; continued: boolean }
  | { kind: 'letter' }
  | { kind: 'recipe'; recipe: Recipe; part: Part }
  | { kind: 'recipe-album'; recipe: Recipe; part: Part }
  | { kind: 'closing' }

/** A page after pagination: same descriptor, plus where it landed. */
export type PrintedPage = BookPage & { id: string; folio: number }

const PHOTOS_PER_PAGE = 4

const chunk = <T>(items: T[], size: number): T[][] =>
  items.reduce<T[][]>(
    (pages, item, index) =>
      index % size === 0
        ? [...pages, [item]]
        : pages.map((page, pageIndex) =>
            pageIndex === pages.length - 1 ? [...page, item] : page,
          ),
    [],
  )

const byTitle = (a: Recipe, b: Recipe) =>
  a.title.localeCompare(b.title, 'pt-BR')

/** Configured categories come first, in order; the rest follow alphabetically. */
const byConfiguredOrder = (a: string, b: string) => {
  const rank = (category: string) => {
    const index = categoryOrder.indexOf(category)

    return index === -1 ? categoryOrder.length : index
  }

  return rank(a) - rank(b) || a.localeCompare(b, 'pt-BR')
}

const slugify = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

type RecipeSection = { meta: PartMeta; id: string; recipes: Recipe[] }

/** One part per category, right after the family. */
const recipeSections = (): RecipeSection[] =>
  [...new Set(recipes.map(recipe => recipe.category))]
    .sort(byConfiguredOrder)
    .map<RecipeSection>(category => ({
      id: slugify(category),
      meta: categoryParts[category] ?? { title: category },
      recipes: recipes
        .filter(recipe => recipe.category === category)
        .sort(byTitle),
    }))

const buildPages = (): BookPage[] => {
  const family: Part = { ...familyPart, id: 'nossa-familia', number: 1 }

  const photoPages = chunk(photographs, PHOTOS_PER_PAGE).map<BookPage>(
    (page, index) => ({
      kind: 'photos',
      photographs: page,
      continued: index > 0,
    }),
  )

  const sections = recipeSections().flatMap<BookPage>((section, index) => {
    const part: Part = { ...section.meta, id: section.id, number: index + 2 }

    return [
      { kind: 'part', part },
      /* A recipe that came with photographs gets a second sheet for them,
         right after its own page. */
      ...section.recipes.flatMap<BookPage>(recipe => [
        { kind: 'recipe', recipe, part },
        ...(recipe.album
          ? [{ kind: 'recipe-album', recipe, part } as const]
          : []),
      ]),
    ]
  })

  return [
    { kind: 'cover' },
    { kind: 'opening' },
    { kind: 'contents' },
    { kind: 'part', part: family },
    { kind: 'ancestors' },
    ...photoPages,
    { kind: 'letter' },
    ...sections,
    { kind: 'closing' },
  ]
}

const identify = (page: BookPage, index: number) => {
  if (page.kind === 'recipe') return `recipe-${page.recipe.slug}`
  if (page.kind === 'recipe-album') return `recipe-album-${page.recipe.slug}`
  if (page.kind === 'part') return `part-${page.part.id}`

  return `${page.kind}-${index}`
}

/**
 * The book, page by page. The cover is folio 1 but never prints its number,
 * so folios match the physical sheet count.
 */
const pages: PrintedPage[] = buildPages().map((page, index) => ({
  ...page,
  id: identify(page, index),
  folio: index + 1,
}))

export type ContentsEntry = { title: string; note?: string; folio: number }

export type ContentsGroup = {
  part: Part
  folio: number
  entries: ContentsEntry[]
}

const entryOf = (page: PrintedPage): ContentsEntry | null => {
  if (page.kind === 'recipe')
    return {
      title: page.recipe.title,
      note: page.recipe.from,
      folio: page.folio,
    }

  if (page.kind === 'ancestors')
    return { title: 'Nossos antepassados', folio: page.folio }

  if (page.kind === 'photos' && !page.continued)
    return { title: 'Fotografias antigas', folio: page.folio }

  if (page.kind === 'letter')
    return { title: 'Mensagem de abertura', folio: page.folio }

  return null
}

/** The table of contents, derived from the very pages it points at. */
export const contents = (): ContentsGroup[] =>
  pages.reduce<ContentsGroup[]>((groups, page) => {
    if (page.kind === 'part')
      return [...groups, { part: page.part, folio: page.folio, entries: [] }]

    const entry = entryOf(page)
    const current = groups.at(-1)

    if (entry && current) current.entries.push(entry)

    return groups
  }, [])

export default pages
