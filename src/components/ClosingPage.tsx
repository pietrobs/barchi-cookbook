import book from '~/data/book'
import Page from '~/components/Page'
import { anchor } from '~/lib/comment'

type ClosingPageProps = {
  folio: number
}

/** The last sheet: the sentence the book is meant to end on. */
const ClosingPage = ({ folio }: ClosingPageProps) => (
  <Page folio={folio} runningHead={book.shortTitle} scope="book">
    <div className="closing">
      <hr className="rule closing__rule" />

      <p className="closing__text" {...anchor('book', 'closing.text')}>
        {book.closing.text}
      </p>

      <p
        className="closing__signature"
        {...anchor('book', 'closing.signature')}
      >
        {book.closing.signature}
      </p>
    </div>
  </Page>
)

export default ClosingPage
