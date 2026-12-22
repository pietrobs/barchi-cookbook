import recipes from '~/data/recipes'

/*
 * What is still missing for each recipe to be finished, written to be sent
 * to the person the recipe came from.
 *
 * Editorial copy, not code. `message` goes out as is, one message after the
 * other, in a conversation that already started: no greeting, no "oi
 * fulana". The page sends essentials first, so the first essential names
 * the recipe and the rest do not repeat it. `why` is ours:
 * what changes on the page once the answer arrives. When an answer comes in,
 * apply it to `formatted-recipes/<slug>.md` and delete the question here.
 */

export const priorities = ['essencial', 'complemento'] as const

export type Priority = (typeof priorities)[number]

export type Question = {
  /** Stable within the recipe: keeps the "enviada" mark when copy changes. */
  id: string
  /** Sent as is, straight into the conversation. */
  message: string
  /** Never sent: what the book needs the answer for. */
  why: string
  /** `essencial`: the recipe cannot be made right without it. */
  priority: Priority
  /** Spot on the recipe sheet it is about, as in comments (`steps.1`). */
  path?: string
}

const questions: Record<string, Question[]> = {}

for (const slug of Object.keys(questions))
  if (!recipes.some(recipe => recipe.slug === slug))
    throw new Error(`Questions for unknown recipe "${slug}"`)

export default questions
