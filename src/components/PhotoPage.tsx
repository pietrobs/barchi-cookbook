import type { Photograph } from '~/data/family'
import Page from '~/components/Page'
import { anchor } from '~/lib/comment'

type PhotoPageProps = {
  photographs: Photograph[]
  /** A wide picture across the whole sheet, above the grid. */
  featured?: Photograph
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
  /** Where each part of the sheet lives in the data, for comments. */
  anchors?: PhotoAnchors
}

export type PhotoAnchors = {
  scope: string
  /** Path of the sheet as a whole. */
  root?: string
  title?: string
  note?: string
  /** Path of the photograph shown at `index` on this sheet. */
  photo: (index: number) => string
  /** Path of the featured picture, if the sheet has one. */
  featured?: string
}

type FrameProps = {
  photograph: Photograph
  scope?: string
  path?: string
}

const anchorAt = (scope?: string, path?: string) =>
  scope && path ? anchor(scope, path) : {}

/**
 * A photograph in its frame. Without a file, the frame still prints: it is the
 * physical slot where the picture will be glued or pasted in later.
 */
const Frame = ({ photograph, scope, path }: FrameProps) => (
  <figure className="photo" {...anchorAt(scope, path)}>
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

    <figcaption
      className="photo__caption"
      {...anchorAt(scope, path && `${path}.caption`)}
    >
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
  featured,
  folio,
  runningHead,
  eyebrow,
  title,
  note,
  variant = 'album',
  anchors,
}: PhotoPageProps) => (
  <Page folio={folio} runningHead={runningHead} scope={anchors?.scope}>
    <div
      className={[
        'album',
        variant === 'portrait' && 'album--portrait',
        photographs.length === 1 && 'album--single',
      ]
        .filter(Boolean)
        .join(' ')}
      {...anchorAt(anchors?.scope, anchors?.root)}
    >
      <header className="album__header">
        <p className="eyebrow">{eyebrow}</p>

        {title ? (
          <h2
            className="album__title"
            {...anchorAt(anchors?.scope, anchors?.title)}
          >
            {title}
          </h2>
        ) : null}

        {note ? (
          <p
            className="album__note"
            {...anchorAt(anchors?.scope, anchors?.note)}
          >
            {note}
          </p>
        ) : null}
      </header>

      {featured ? (
        <div className="album__featured">
          <Frame
            path={anchors?.featured}
            photograph={featured}
            scope={anchors?.scope}
          />
        </div>
      ) : null}

      <div className="album__grid">
        {photographs.map((photograph, index) => (
          <Frame
            key={photograph.src ?? `${photograph.caption}-${index}`}
            path={anchors?.photo(index)}
            photograph={photograph}
            scope={anchors?.scope}
          />
        ))}
      </div>
    </div>
  </Page>
)

export default PhotoPage
