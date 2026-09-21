import book from '~/data/book'
import { letter } from '~/data/family'
import Page from '~/components/Page'

type LetterPageProps = {
  folio: number
}

/** The message that hands the book over to whoever is holding it. */
const LetterPage = ({ folio }: LetterPageProps) => (
  <Page folio={folio} runningHead={`${book.shortTitle} · Nossa família`}>
    <article className="letter">
      <p className="eyebrow">{letter.eyebrow}</p>
      <h2 className="letter__title">{letter.title}</h2>

      <div className="letter__body">
        {letter.paragraphs.map(paragraph => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      <p className="letter__signature">{letter.signature}</p>
    </article>
  </Page>
)

export default LetterPage
