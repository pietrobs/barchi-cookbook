import book from '~/data/book'
import Page from '~/components/Page'
import { contents } from '~/lib/layout'

type TableOfContentsProps = {
  folio: number
}

/** One line per part, one line per page worth pointing at. */
const TableOfContents = ({ folio }: TableOfContentsProps) => (
  <Page folio={folio} runningHead={book.shortTitle} scope="contents">
    <p className="eyebrow">Sumário</p>
    <h2 className="toc__title">O que tem aqui dentro</h2>
    <hr className="rule" />

    <div className="toc">
      {contents().map(group => (
        <div className="toc__group" key={group.part.id}>
          <p className="toc__part">
            <span className="eyebrow toc__part-number">
              Parte {group.part.number}
            </span>
            <span className="toc__part-title">{group.part.title}</span>
            <span className="toc__leader" />
            <span className="toc__page">{group.folio}</span>
          </p>

          <ul className="toc__list">
            {group.entries.map(entry => (
              <li className="toc__item" key={`${entry.title}-${entry.folio}`}>
                <span>
                  {entry.title}
                  {entry.note ? (
                    <span className="toc__note"> · {entry.note}</span>
                  ) : null}
                </span>
                <span className="toc__leader" />
                <span className="toc__page">{entry.folio}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  </Page>
)

export default TableOfContents
