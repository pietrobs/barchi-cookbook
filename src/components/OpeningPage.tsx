import book from '~/data/book'
import Page from '~/components/Page'
import { anchor } from '~/lib/comment'

type OpeningPageProps = {
  folio: number
}

/**
 * The page right after the cover: the idea the whole book hangs on, alone on
 * the sheet so it reads as a statement and not as an introduction.
 */
const OpeningPage = ({ folio }: OpeningPageProps) => (
  <Page folio={folio} runningHead={book.shortTitle} scope="book">
    <div className="opening">
      <p className="eyebrow">Abertura</p>

      <blockquote className="opening__concept" {...anchor('book', 'concept')}>
        {book.concept}
      </blockquote>

      <p className="opening__note" {...anchor('book', 'epigraph')}>
        {book.epigraph}
      </p>
    </div>
  </Page>
)

export default OpeningPage
