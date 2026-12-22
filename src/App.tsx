import { lazy, Suspense } from 'react'

import Book from '~/components/Book'
import PrintButton from '~/ui/PrintButton'

/* Comments need the dev server to save, so they stay out of the build. */
const Comments = import.meta.env.DEV
  ? lazy(() => import('~/ui/comments/Comments'))
  : null

/* The recipe pages hold our questions to the family: editorial, dev only. */
const Questions = import.meta.env.DEV
  ? lazy(() => import('~/ui/questions/Questions'))
  : null

const App = () => (
  <>
    <PrintButton />
    <Book />
    {Comments ? (
      <Suspense>
        <Comments />
      </Suspense>
    ) : null}
    {Questions ? (
      <Suspense>
        <Questions />
      </Suspense>
    ) : null}
  </>
)

export default App
