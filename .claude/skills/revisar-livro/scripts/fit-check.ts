import puppeteer from 'puppeteer'

/**
 * Lists the sheets that did not fit their A4 page at full size.
 *
 * `use-auto-fit` shrinks an overflowing sheet down to 74%; below that the
 * content is cut off on paper. This reports every shrunk sheet and flags the
 * ones whose content still runs past the frame.
 *
 * Usage: `pnpm dev` in one terminal, then
 * `node --experimental-strip-types .claude/skills/revisar-livro/scripts/fit-check.ts`
 */
const BASE_URL = process.env.BOOK_URL ?? 'http://localhost:5180'

const browser = await puppeteer.launch()

try {
  const page = await browser.newPage()

  await page.setViewport({ width: 1400, height: 1000 })
  await page.goto(BASE_URL, { waitUntil: 'networkidle0' })
  await page.evaluateHandle('document.fonts.ready')
  await new Promise(done => setTimeout(done, 500))

  const sheets = await page.$$eval('.page', pages =>
    pages.map((sheet, index) => {
      const frame = sheet.querySelector('.page__frame') as HTMLElement
      const content = sheet.querySelector('.page__content') as HTMLElement
      const range = document.createRange()

      range.selectNodeContents(content)

      return {
        folio: index + 1,
        heading:
          sheet.querySelector('h1, h2, h3')?.textContent?.trim() ?? '(sem título)',
        zoom: Number(content.style.zoom || 1),
        cut:
          range.getBoundingClientRect().bottom >
          frame.getBoundingClientRect().bottom + 1,
      }
    }),
  )

  const tight = sheets.filter(sheet => sheet.zoom < 1 || sheet.cut)

  for (const sheet of tight)
    console.log(
      `${sheet.cut ? '✗ CORTADA' : '~ reduzida'}  folha ${sheet.folio}  ${Math.round(sheet.zoom * 100)}%  ${sheet.heading}`,
    )

  console.log(
    `${sheets.length} folhas · ${tight.length} reduzidas · ${tight.filter(sheet => sheet.cut).length} cortadas`,
  )
} finally {
  await browser.close()
}
