import book from '~/data/book'
import Page from '~/components/Page'
import type { Part } from '~/lib/layout'

type PartDividerProps = {
  part: Part
  folio: number
}

/** Half-title sheet announcing a part of the book. */
const PartDivider = ({ part, folio }: PartDividerProps) => (
  <Page folio={folio} runningHead={book.shortTitle}>
    <div className="part">
      <p className="eyebrow part__number">Parte {part.number}</p>

      <h2 className="part__title">{part.title}</h2>

      {part.subtitle ? <p className="part__subtitle">{part.subtitle}</p> : null}

      <hr className="rule part__rule" />

      {part.epigraph ? (
        <p className="part__epigraph">{part.epigraph}</p>
      ) : null}
    </div>
  </Page>
)

export default PartDivider
