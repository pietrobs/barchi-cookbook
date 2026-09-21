import book from '~/data/book'
import type { Photograph } from '~/data/family'
import Page from '~/components/Page'

type PhotoPageProps = {
  photographs: Photograph[]
  folio: number
  /** Second sheet onwards, so the heading is not repeated in full. */
  continued: boolean
}

type FrameProps = {
  photograph: Photograph
}

/**
 * A photograph in its frame. Without a file, the frame still prints: it is the
 * physical slot where the picture will be glued or pasted in later.
 */
const Frame = ({ photograph }: FrameProps) => (
  <figure className="photo">
    {photograph.src ? (
      <img
        alt={photograph.caption}
        className="photo__image"
        src={`/${photograph.src}`}
      />
    ) : (
      <div className="photo__slot">
        <span>foto</span>
      </div>
    )}

    <figcaption className="photo__caption">
      {photograph.caption}
      {photograph.when || photograph.where ? (
        <span className="photo__meta">
          {[photograph.when, photograph.where].filter(Boolean).join(' · ')}
        </span>
      ) : null}
    </figcaption>
  </figure>
)

/** The album spread inside Part 1. */
const PhotoPage = ({ photographs, folio, continued }: PhotoPageProps) => (
  <Page folio={folio} runningHead={`${book.shortTitle} · Nossa família`}>
    <div className="album">
      <header className="album__header">
        <p className="eyebrow">Fotografias antigas</p>

        {continued ? null : (
          <p className="album__note">
            Os retratos que ficaram guardados em caixas, gavetas e envelopes de
            revelação — e as pessoas que estão por trás de cada receita daqui
            para a frente.
          </p>
        )}
      </header>

      <div className="album__grid">
        {photographs.map(photograph => (
          <Frame key={photograph.caption} photograph={photograph} />
        ))}
      </div>
    </div>
  </Page>
)

export default PhotoPage
