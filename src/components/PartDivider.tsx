import book from '~/data/book'
import Page from '~/components/Page'
import { anchor } from '~/lib/comment'
import type { Part } from '~/lib/layout'

type PartDividerProps = {
  part: Part
  folio: number
}

/** Half-title sheet announcing a part of the book. */
const PartDivider = ({ part, folio }: PartDividerProps) => (
  <Page folio={folio} runningHead={book.shortTitle} scope={`part:${part.id}`}>
    <div className="part">
      <p className="eyebrow part__number">Parte {part.number}</p>

      <h2 className="part__title" {...anchor(`part:${part.id}`, 'title')}>
        {part.title}
      </h2>

      {part.subtitle ? (
        <p
          className="part__subtitle"
          {...anchor(`part:${part.id}`, 'subtitle')}
        >
          {part.subtitle}
        </p>
      ) : null}

      <hr className="rule part__rule" />

      {part.epigraph ? (
        <p
          className="part__epigraph"
          {...anchor(`part:${part.id}`, 'epigraph')}
        >
          {part.epigraph}
        </p>
      ) : null}
    </div>
  </Page>
)

export default PartDivider
