import { mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

import puppeteer from 'puppeteer'

/**
 * Renders the book to PDF.
 *
 * Usage: `pnpm preview` in one terminal, then `pnpm pdf`.
 */
const BASE_URL = process.env.BOOK_URL ?? 'http://localhost:4173'
const OUT_FILE = resolve(import.meta.dirname, '../out/livro-receitas.pdf')

const run = async () => {
  await mkdir(dirname(OUT_FILE), { recursive: true })

  const browser = await puppeteer.launch()

  try {
    const page = await browser.newPage()

    await page.goto(BASE_URL, { waitUntil: 'networkidle0' })
    await page.evaluateHandle('document.fonts.ready')

    await page.pdf({
      format: 'A4',
      path: OUT_FILE,
      preferCSSPageSize: true,
      printBackground: true,
    })

    console.log(`✓ ${OUT_FILE}`)
  } finally {
    await browser.close()
  }
}

await run()
