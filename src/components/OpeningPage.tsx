import book from '~/data/book'
import Page from '~/components/Page'

type OpeningPageProps = {
  folio: number
}

/**
 * The page right after the cover: the idea the whole book hangs on, alone on
 * the sheet so it reads as a statement and not as an introduction.
 */
const OpeningPage = ({ folio }: OpeningPageProps) => (
  <Page folio={folio} runningHead={book.shortTitle}>
    <div className="opening">
      <p className="eyebrow">Abertura</p>

      <blockquote className="opening__concept">{book.concept}</blockquote>

      <p className="opening__note">{book.epigraph}</p>
    </div>
  </Page>
)

export default OpeningPage
