import { z } from 'zod'

/**
 * Schema of a single recipe file (`src/data/recipes/<slug>.json`).
 * Field names are English; the content itself is pt-BR.
 */
export const recipeSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().optional(),
  category: z.string().min(1),
  intro: z.string().optional(),
  /** Whose recipe it is — the person the page is really about. */
  from: z.string().optional(),
  /** Where it was copied from: a notebook, a recipe card, a phone call. */
  source: z.string().optional(),
  /** The memory attached to the recipe, printed beside it. */
  story: z.string().optional(),
  /**
   * Recipes found in the notebooks of people who are no longer here. They are
   * gathered in their own part instead of being filed by category.
   */
  heritage: z.boolean().optional(),
  yield: z.string().optional(),
  prepTime: z.string().optional(),
  cookTime: z.string().optional(),
  difficulty: z.enum(['fácil', 'média', 'difícil']).optional(),
  ingredients: z
    .array(
      z.object({
        group: z.string().optional(),
        items: z.array(z.string().min(1)).min(1),
      }),
    )
    .min(1),
  steps: z.array(z.string().min(1)).min(1),
  tips: z.array(z.string().min(1)).optional(),
  tags: z.array(z.string().min(1)).optional(),
  /** Path relative to `public/`, e.g. `images/bolo-de-fuba.jpg`. */
  image: z.string().optional(),
  imageCredit: z.string().optional(),
})

export type Recipe = z.infer<typeof recipeSchema>
