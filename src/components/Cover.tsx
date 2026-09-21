import book from '~/data/book'
import Page from '~/components/Page'
import Sprig from '~/components/Sprig'

/** Front cover: title, subtitle and the family's signature. */
const Cover = () => (
  <Page cover>
    <div className="cover">
      <p className="eyebrow cover__year">{book.year}</p>

      <div className="cover__block">
        <p className="cover__kicker">{book.titleLines[0]}</p>
        <h1 className="cover__title">{book.titleLines[1]}</h1>

        <Sprig className="cover__ornament" />

        <p className="cover__subtitle">{book.subtitle}</p>

        <hr className="rule cover__rule" />

        <p className="cover__epigraph">{book.concept}</p>
      </div>

      <p className="cover__author">{book.signature}</p>
    </div>
  </Page>
)

export default Cover
