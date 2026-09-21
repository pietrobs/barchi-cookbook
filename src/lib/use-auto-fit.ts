import { useEffect, type RefObject } from 'react'

/** Below this the type stops being comfortable to read on paper. */
const MIN_SCALE = 0.74

/**
 * Keeps a sheet's content inside the sheet.
 *
 * A printed page cannot reflow: whatever does not fit is simply cut off. So a
 * page that overflows is shrunk just enough to fit, and a page that fits is
 * left at full size. The measurement runs once the fonts are in, because
 * fallback metrics lie about how tall a block really is.
 */
const useAutoFit = (
  frame: RefObject<HTMLElement | null>,
  content: RefObject<HTMLElement | null>,
) => {
  useEffect(() => {
    const frameElement = frame.current
    const contentElement = content.current

    if (!frameElement || !contentElement) return

    const fit = () => {
      // Natural height first: an explicit height would hide the overflow we
      // are trying to measure.
      contentElement.style.zoom = '1'
      contentElement.style.height = 'auto'

      const available = frameElement.clientHeight
      const needed = contentElement.scrollHeight
      const scale =
        needed > available ? Math.max(MIN_SCALE, available / needed) : 1

      contentElement.style.zoom = `${scale}`
      contentElement.style.height = `${available / scale}px`
    }

    fit()
    void document.fonts.ready.then(fit)
    window.addEventListener('resize', fit)

    return () => window.removeEventListener('resize', fit)
  })
}

export default useAutoFit
