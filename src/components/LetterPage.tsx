import book from '~/data/book'
import { letter } from '~/data/family'
import Page from '~/components/Page'
import { anchor } from '~/lib/comment'

type LetterPageProps = {
  folio: number
}

/** The message that hands the book over to whoever is holding it. */
const LetterPage = ({ folio }: LetterPageProps) => (
  <Page
    folio={folio}
    runningHead={`${book.shortTitle} · Nossa família`}
    scope="family"
  >
    <article className="letter" {...anchor('family', 'letter')}>
      <p className="eyebrow" {...anchor('family', 'letter.eyebrow')}>
        {letter.eyebrow}
      </p>
      <h2 className="letter__title" {...anchor('family', 'letter.title')}>
        {letter.title}
      </h2>

      <div className="letter__body">
        {letter.paragraphs.map((paragraph, index) => (
          <p
            key={paragraph}
            {...anchor('family', `letter.paragraphs.${index}`)}
          >
            {paragraph}
          </p>
        ))}
      </div>

      <p
        className="letter__signature"
        {...anchor('family', 'letter.signature')}
      >
        {letter.signature}
      </p>
    </article>
  </Page>
)

export default LetterPage
