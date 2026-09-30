import type { Photograph } from '~/data/family'
import Page from '~/components/Page'

type PhotoPageProps = {
  photographs: Photograph[]
  folio: number
  runningHead: string
  eyebrow: string
  title?: string
  note?: string
  /**
   * `album` crops every frame to the grid; `portrait` keeps each picture
   * whole, for the one or two portraits that get a sheet of their own.
   */
  variant?: 'album' | 'portrait'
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

/**
 * A sheet of photographs: the ancestors and the album inside Part 1, or the
 * pictures sent with a recipe.
 */
const PhotoPage = ({
  photographs,
  folio,
  runningHead,
  eyebrow,
  title,
  note,
  variant = 'album',
}: PhotoPageProps) => (
  <Page folio={folio} runningHead={runningHead}>
    <div className={variant === 'portrait' ? 'album album--portrait' : 'album'}>
      <header className="album__header">
        <p className="eyebrow">{eyebrow}</p>

        {title ? <h2 className="album__title">{title}</h2> : null}

        {note ? <p className="album__note">{note}</p> : null}
      </header>

      <div className="album__grid">
        {photographs.map((photograph, index) => (
          <Frame
            key={photograph.src ?? `${photograph.caption}-${index}`}
            photograph={photograph}
          />
        ))}
      </div>
    </div>
  </Page>
)

export default PhotoPage
