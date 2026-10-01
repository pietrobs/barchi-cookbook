import book from '~/data/book'
import Page from '~/components/Page'
import { anchor } from '~/lib/comment'
import type { Part } from '~/lib/layout'
import type { Recipe } from '~/lib/recipe'

type RecipePageProps = {
  recipe: Recipe
  part: Part
  folio: number
}

type MetaEntry = { term: string; value: string; field: string }

const metaEntries = (recipe: Recipe): MetaEntry[] =>
  [
    { term: 'Rende', value: recipe.yield, field: 'yield' },
    { term: 'Preparo', value: recipe.prepTime, field: 'prepTime' },
    { term: 'Cozimento', value: recipe.cookTime, field: 'cookTime' },
    { term: 'Dificuldade', value: recipe.difficulty, field: 'difficulty' },
  ].filter((entry): entry is MetaEntry => Boolean(entry.value))

/** One recipe on one A4 sheet. */
const RecipePage = ({ recipe, part, folio }: RecipePageProps) => {
  const meta = metaEntries(recipe)
  const scope = `recipe:${recipe.slug}`

  return (
    <Page
      folio={folio}
      runningHead={`${book.shortTitle} · ${part.title}`}
      scope={scope}
    >
      <article className="recipe">
        <header className="recipe__header">
          <p className="eyebrow">{recipe.category}</p>
          <h2 className="recipe__title" {...anchor(scope, 'title')}>
            {recipe.title}
          </h2>

          {recipe.from ? (
            <p className="recipe__from" {...anchor(scope, 'from')}>
              De <strong>{recipe.from}</strong>
              {recipe.source ? (
                <span className="recipe__source" {...anchor(scope, 'source')}>
                  {' '}
                  · {recipe.source}
                </span>
              ) : null}
            </p>
          ) : null}

          {recipe.subtitle ? (
            <p className="recipe__subtitle" {...anchor(scope, 'subtitle')}>
              {recipe.subtitle}
            </p>
          ) : null}

          {recipe.intro ? (
            <p className="recipe__intro" {...anchor(scope, 'intro')}>
              {recipe.intro}
            </p>
          ) : null}

          {meta.length ? (
            <dl className="recipe__meta">
              {meta.map(entry => (
                <div key={entry.term} {...anchor(scope, entry.field)}>
                  <dt>{entry.term}</dt>
                  <dd>{entry.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </header>

        <div className="recipe__body">
          <div>
            <div className="ingredients" {...anchor(scope, 'ingredients')}>
              <p className="eyebrow">Ingredientes</p>

              {recipe.ingredients.map((group, index) => (
                <div
                  className="ingredients__group"
                  key={group.group ?? `group-${index}`}
                >
                  {group.group ? (
                    <p
                      className="ingredients__group-name"
                      {...anchor(scope, `ingredients.${index}.group`)}
                    >
                      <strong>{group.group}</strong>
                    </p>
                  ) : null}

                  <ul className="ingredients__list">
                    {group.items.map((item, itemIndex) => (
                      <li
                        className="ingredients__item"
                        key={item}
                        {...anchor(
                          scope,
                          `ingredients.${index}.items.${itemIndex}`,
                        )}
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <figure className="recipe__photo" {...anchor(scope, 'image')}>
              {recipe.image ? (
                <img
                  alt={recipe.title}
                  className="recipe__image"
                  src={`/${recipe.image}`}
                />
              ) : (
                /* Every recipe keeps its frame, photographed or not: on paper
                   it is the space to glue the picture in later. */
                <div className="recipe__slot">
                  <span>foto</span>
                </div>
              )}

              {recipe.imageCredit ? (
                <figcaption className="recipe__credit">
                  {recipe.imageCredit}
                </figcaption>
              ) : null}
            </figure>
          </div>

          <div>
            <p className="eyebrow">Modo de preparo</p>

            <ol className="steps">
              {recipe.steps.map((step, index) => (
                <li
                  className="steps__item"
                  key={step}
                  {...anchor(scope, `steps.${index}`)}
                >
                  <p style={{ margin: 0 }}>{step}</p>
                </li>
              ))}
            </ol>

            {recipe.tips?.length ? (
              <aside className="tips">
                <p className="eyebrow tips__title">Dicas</p>

                <ul className="tips__list">
                  {recipe.tips.map((tip, index) => (
                    <li key={tip} {...anchor(scope, `tips.${index}`)}>
                      {tip}
                    </li>
                  ))}
                </ul>
              </aside>
            ) : null}
          </div>
        </div>

        {recipe.story ? (
          <aside className="story">
            <p className="eyebrow story__title">A história</p>
            <p className="story__text" {...anchor(scope, 'story')}>
              {recipe.story}
            </p>
          </aside>
        ) : null}

        {recipe.tags?.length ? (
          <ul className="tags" {...anchor(scope, 'tags')}>
            {recipe.tags.map(tag => (
              <li className="tags__item" key={tag}>
                {tag}
              </li>
            ))}
          </ul>
        ) : null}
      </article>
    </Page>
  )
}

export default RecipePage
