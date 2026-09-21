import { Fragment } from 'react'

import ClosingPage from '~/components/ClosingPage'
import Cover from '~/components/Cover'
import HistoryPage from '~/components/HistoryPage'
import LetterPage from '~/components/LetterPage'
import OpeningPage from '~/components/OpeningPage'
import PartDivider from '~/components/PartDivider'
import PhotoPage from '~/components/PhotoPage'
import RecipePage from '~/components/RecipePage'
import TableOfContents from '~/components/TableOfContents'
import pages, { type PrintedPage } from '~/lib/layout'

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
    case 'history':
      return <HistoryPage folio={page.folio} />
    case 'photos':
      return (
        <PhotoPage
          continued={page.continued}
          folio={page.folio}
          photographs={page.photographs}
        />
      )
    case 'letter':
      return <LetterPage folio={page.folio} />
    case 'recipe':
      return (
        <RecipePage folio={page.folio} part={page.part} recipe={page.recipe} />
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
