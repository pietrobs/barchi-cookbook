import book from '~/data/book'
import Page from '~/components/Page'
import { anchor } from '~/lib/comment'
import Sprig from '~/components/Sprig'

/** Front cover: title, subtitle and the family's signature. */
const Cover = () => (
  <Page cover scope="book">
    <div className="cover">
      <p className="eyebrow cover__year" {...anchor('book', 'year')}>
        {book.year}
      </p>

      <div className="cover__block">
        <p className="cover__kicker" {...anchor('book', 'titleLines.0')}>
          {book.titleLines[0]}
        </p>
        <h1 className="cover__title" {...anchor('book', 'titleLines.1')}>
          {book.titleLines[1]}
        </h1>

        <Sprig className="cover__ornament" />

        <p className="cover__subtitle" {...anchor('book', 'subtitle')}>
          {book.subtitle}
        </p>
      </div>

      <p className="cover__author" {...anchor('book', 'signature')}>
        {book.signature}
      </p>
    </div>
  </Page>
)

export default Cover
