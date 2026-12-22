import { Fragment } from 'react'

import book from '~/data/book'
import { albumNote, ancestors, couple, photographs } from '~/data/family'
import ClosingPage from '~/components/ClosingPage'
import Cover from '~/components/Cover'
import LetterPage from '~/components/LetterPage'
import OpeningPage from '~/components/OpeningPage'
import PartDivider from '~/components/PartDivider'
import PhotoPage from '~/components/PhotoPage'
import RecipePage from '~/components/RecipePage'
import TableOfContents from '~/components/TableOfContents'
import pages, { type PrintedPage } from '~/lib/layout'

/** Recipe sheets in print order, so each one knows its place in the book. */
const recipePages = pages.filter(page => page.kind === 'recipe')

/** Renders one laid-out page. Order and folios come from `~/lib/layout`. */
const render = (page: PrintedPage) => {
  switch (page.kind) {
    case 'cover':
      return <Cover />
    case 'opening':
      return <OpeningPage folio={page.folio} />
    case 'contents':
      return <TableOfContents folio={page.folio} />
    case 'part':
      return <PartDivider folio={page.folio} part={page.part} />
    case 'couple':
      return (
        <PhotoPage
          anchors={{
            scope: 'family',
            root: 'couple',
            title: 'couple.title',
            photo: () => 'couple.photograph',
          }}
          eyebrow="Nossa família"
          folio={page.folio}
          photographs={[couple.photograph]}
          runningHead={`${book.shortTitle} · Nossa família`}
          title={couple.title}
          variant="portrait"
        />
      )
    case 'ancestors':
      return (
        <PhotoPage
          anchors={{
            scope: 'family',
            root: 'ancestors',
            title: 'ancestors.title',
            note: 'ancestors.note',
            photo: index => `ancestors.photographs.${index}`,
          }}
          eyebrow="Nossa família"
          folio={page.folio}
          note={ancestors.note}
          photographs={ancestors.photographs}
          runningHead={`${book.shortTitle} · Nossa família`}
          title={ancestors.title}
          variant="portrait"
        />
      )
    case 'photos':
      return (
        <PhotoPage
          anchors={{
            scope: 'family',
            root: 'photographs',
            note: 'albumNote',
            photo: index =>
              `photographs.${photographs.indexOf(page.photographs[index]!)}`,
          }}
          eyebrow="Fotografias antigas"
          folio={page.folio}
          note={page.continued ? undefined : albumNote}
          photographs={page.photographs}
          runningHead={`${book.shortTitle} · Nossa família`}
        />
      )
    case 'letter':
      return <LetterPage folio={page.folio} />
    case 'recipe':
      return (
        <RecipePage
          folio={page.folio}
          order={recipePages.indexOf(page)}
          part={page.part}
          recipe={page.recipe}
        />
      )
    case 'recipe-album':
      return (
        <PhotoPage
          anchors={{
            scope: `recipe:${page.recipe.slug}`,
            root: 'album',
            note: 'album.note',
            photo: index => `album.photographs.${index}`,
          }}
          eyebrow={`${page.recipe.title} · Fotografias`}
          folio={page.folio}
          note={page.recipe.album?.note}
          photographs={page.recipe.album?.photographs ?? []}
          runningHead={`${book.shortTitle} · ${page.part.title}`}
          variant="portrait"
        />
      )
    case 'closing':
      return <ClosingPage folio={page.folio} />
  }
}

const Book = () => (
  <main className="book">
    {pages.map(page => (
      <Fragment key={page.id}>{render(page)}</Fragment>
    ))}
  </main>
)

export default Book
