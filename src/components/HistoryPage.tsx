import book from '~/data/book'
import { history } from '~/data/family'
import Page from '~/components/Page'

type HistoryPageProps = {
  folio: number
}

/** Part 1 opener: where the family — and the cooking — came from. */
const HistoryPage = ({ folio }: HistoryPageProps) => (
  <Page folio={folio} runningHead={`${book.shortTitle} · Nossa família`}>
    <article className="essay">
      <header className="essay__header">
        <p className="eyebrow">Nossa família</p>
        <h2 className="essay__title">{history.title}</h2>
        <p className="essay__lead">{history.lead}</p>
      </header>

      <hr className="rule" />

      <div className="essay__body">
        {history.paragraphs.map(paragraph => (
          <p className="essay__paragraph" key={paragraph}>
            {paragraph}
          </p>
        ))}
      </div>
    </article>
  </Page>
)

export default HistoryPage
