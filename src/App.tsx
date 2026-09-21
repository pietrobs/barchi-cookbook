import { useEffect, useState } from 'react'

import Book from '~/components/Book'
import { findTheme, type Theme } from '~/themes'
import ThemeSwitcher from '~/ui/ThemeSwitcher'

const themeFromUrl = (): Theme =>
  findTheme(new URLSearchParams(window.location.search).get('theme'))

const App = () => {
  const [theme, setTheme] = useState<Theme>(themeFromUrl)

  useEffect(() => {
    document.documentElement.dataset.theme = theme.id

    const url = new URL(window.location.href)

    url.searchParams.set('theme', theme.id)
    window.history.replaceState(null, '', url)
  }, [theme])

  return (
    <>
      <ThemeSwitcher current={theme} onChange={setTheme} />
      <Book />
    </>
  )
}

export default App
