import { useRef, type ReactNode } from 'react'

import { anchor } from '~/lib/comment'
import useAutoFit from '~/lib/use-auto-fit'

type PageProps = {
  children: ReactNode
  /** The cover reads from its own palette tokens, set per identity. */
  cover?: boolean
  /** Printed folio number; omit on the cover. */
  folio?: number
  /** Running head, usually the book or chapter title. */
  runningHead?: string
  /** Comment scope of the whole sheet (see `~/lib/comment`). */
  scope?: string
}

/**
 * A single A4 sheet. Every printed surface goes through this component so the
 * page geometry — and the auto-fit that keeps content inside it — lives in
 * exactly one place.
 */
const Page = ({ children, cover, folio, runningHead, scope }: PageProps) => {
  const frame = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)

  useAutoFit(frame, content)

  return (
    <section
      className={cover ? 'page page--cover' : 'page'}
      {...(scope ? anchor(scope) : {})}
    >
      <div className="page__frame" ref={frame}>
        <div className="page__content" ref={content}>
          {children}
        </div>
      </div>

      {folio ? (
        <div className="page__folio">
          <span>{runningHead}</span>
          <span>{folio}</span>
        </div>
      ) : null}
    </section>
  )
}

export default Page
