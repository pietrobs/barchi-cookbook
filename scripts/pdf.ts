import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'

import puppeteer from 'puppeteer'

/**
 * Renders the book to PDF, one file per visual identity.
 *
 * Usage: `pnpm preview` in one terminal, then `pnpm pdf [theme-id ...]`.
 */
const BASE_URL = process.env.BOOK_URL ?? 'http://localhost:4173'
const OUT_DIR = resolve(import.meta.dirname, '../out')

const themeIds =
  process.argv.slice(2).length > 0
    ? process.argv.slice(2)
    : ['editorial-moderno', 'rustico-artesanal', 'vintage-70']

const run = async () => {
  await mkdir(OUT_DIR, { recursive: true })

  const browser = await puppeteer.launch()

  try {
    for (const themeId of themeIds) {
      const page = await browser.newPage()

      await page.goto(`${BASE_URL}/?theme=${themeId}`, {
        waitUntil: 'networkidle0',
      })
      await page.evaluateHandle('document.fonts.ready')

      const path = resolve(OUT_DIR, `livro-receitas-${themeId}.pdf`)

      await page.pdf({
        format: 'A4',
        path,
        preferCSSPageSize: true,
        printBackground: true,
      })

      console.log(`✓ ${path}`)

      await page.close()
    }
  } finally {
    await browser.close()
  }
}

await run()
