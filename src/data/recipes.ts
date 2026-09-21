import { recipeSchema, type Recipe } from '~/lib/recipe'

const modules = import.meta.glob<{ default: unknown }>('./recipes/*.json', {
  eager: true,
})

/**
 * Loads and validates every recipe JSON file at build time.
 * A malformed file fails loudly instead of rendering a broken page.
 */
const parseAll = (): Recipe[] =>
  Object.entries(modules)
    .map(([path, module]) => {
      const result = recipeSchema.safeParse(module.default)

      if (!result.success)
        throw new Error(
          `Invalid recipe "${path}": ${result.error.issues
            .map(issue => `${issue.path.join('.')} ${issue.message}`)
            .join('; ')}`,
        )

      return result.data
    })
    .sort((a, b) =>
      a.category === b.category
        ? a.title.localeCompare(b.title, 'pt-BR')
        : a.category.localeCompare(b.category, 'pt-BR'),
    )

const recipes = parseAll()

export default recipes
