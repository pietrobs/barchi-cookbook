import { copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { basename, resolve } from 'node:path'

/**
 * Turns the edited recipes in `formatted-recipes/*.md` into the JSON files the
 * book reads (`src/data/recipes/<slug>.json`).
 *
 * The Markdown is the source of truth for recipes sent by the family: it keeps
 * the original text next to the edited one. Validation stays in the build —
 * `src/data/recipes.ts` rejects any file that does not match the schema.
 *
 * A recipe that came with photographs is a folder instead of a file:
 * `formatted-recipes/<slug>/receita.md` next to its images. The images listed
 * under `## Fotografias` are copied to `public/images/receitas/<slug>/`.
 *
 * Usage: `pnpm recipes`
 */
const SOURCE_DIR = resolve(import.meta.dirname, '../formatted-recipes')
const OUT_DIR = resolve(import.meta.dirname, '../src/data/recipes')
const PUBLIC_DIR = resolve(import.meta.dirname, '../public')
const RECIPE_FILE = 'receita.md'

/** Markdown section heading -> recipe field. Unlisted sections are ignored. */
const SECTIONS = {
  Introdução: 'intro',
  Ingredientes: 'ingredients',
  'Modo de preparo': 'steps',
  Dicas: 'tips',
  'A história': 'story',
  Fotografias: 'album',
} as const

type IngredientGroup = { group?: string; items: string[] }

const listItems = (lines: string[], marker: RegExp) =>
  lines.filter(line => marker.test(line)).map(line => line.replace(marker, ''))

const paragraph = (lines: string[]) =>
  lines
    .map(line => line.trim())
    .filter(Boolean)
    .join(' ')

const ingredientGroups = (lines: string[]): IngredientGroup[] =>
  lines.reduce<IngredientGroup[]>((groups, line) => {
    const heading = line.match(/^###\s+(.+)$/)

    if (heading) return [...groups, { group: heading[1], items: [] }]

    const item = line.match(/^-\s+(.+)$/)

    if (!item) return groups

    const current = groups.at(-1) ?? { items: [] }
    const rest = groups.length ? groups.slice(0, -1) : []

    return [...rest, { ...current, items: [...current.items, item[1]!] }]
  }, [])

/** `- retrato-1.jpeg — Legenda` -> file + caption; any other line is the note. */
const album = (lines: string[]) => {
  const photo = /^-\s+(\S+\.(?:jpe?g|png|webp))\s+[—–-]\s+(.+)$/i
  const photographs = lines
    .map(line => line.match(photo))
    .filter((match): match is RegExpMatchArray => Boolean(match))
    .map(([, file, caption]) => ({ file: file!, caption: caption!.trim() }))
  const note = paragraph(lines.filter(line => !photo.test(line)))

  return { ...(note ? { note } : {}), photographs }
}

const frontMatter = (block: string) =>
  Object.fromEntries(
    block
      .split('\n')
      .map(line => line.match(/^(\w+):\s*(.*)$/))
      .filter((match): match is RegExpMatchArray => Boolean(match?.[2]))
      .map(([, key, value]) => {
        if (key === 'tags') return [key, value!.split(',').map(tag => tag.trim())]

        return [key, value!.trim()]
      }),
  )

const parse = (markdown: string, file: string) => {
  const match = markdown.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)

  if (!match) throw new Error(`${file}: missing front matter`)

  const recipe: Record<string, unknown> = frontMatter(match[1]!)

  for (const section of match[2]!.split(/^##\s+/m).slice(1)) {
    const [heading = '', ...lines] = section.split('\n')
    const field = SECTIONS[heading.trim() as keyof typeof SECTIONS]

    if (field === 'ingredients') recipe[field] = ingredientGroups(lines)
    else if (field === 'steps') recipe[field] = listItems(lines, /^\d+\.\s+/)
    else if (field === 'tips') recipe[field] = listItems(lines, /^-\s+/)
    else if (field === 'album') recipe[field] = album(lines)
    else if (field) recipe[field] = paragraph(lines)
  }

  return recipe
}

type Photo = { file: string; caption: string }

/** Copies the album's images next to the book and points the JSON at them. */
const publishAlbum = async (
  recipe: Record<string, unknown>,
  slug: string,
  folder: string,
) => {
  const { photographs, ...rest } = recipe.album as { photographs: Photo[] }
  const target = `images/receitas/${slug}`

  await mkdir(resolve(PUBLIC_DIR, target), { recursive: true })

  for (const { file } of photographs)
    await copyFile(resolve(folder, file), resolve(PUBLIC_DIR, target, file))

  return {
    ...rest,
    photographs: photographs.map(({ file, caption }) => ({
      src: `${target}/${file}`,
      caption,
    })),
  }
}

const run = async () => {
  const entries = await readdir(SOURCE_DIR, { withFileTypes: true })

  for (const entry of entries) {
    const isFolder = entry.isDirectory()

    if (!isFolder && !entry.name.endsWith('.md')) continue

    const folder = resolve(SOURCE_DIR, isFolder ? entry.name : '')
    const file = isFolder ? `${entry.name}/${RECIPE_FILE}` : entry.name
    const recipe = parse(await readFile(resolve(SOURCE_DIR, file), 'utf8'), file)
    const slug = String(recipe.slug ?? basename(entry.name, '.md'))

    if (recipe.album) recipe.album = await publishAlbum(recipe, slug, folder)

    const out = resolve(OUT_DIR, `${slug}.json`)

    await writeFile(out, `${JSON.stringify({ slug, ...recipe }, null, 2)}\n`)
    console.log(`${file} -> src/data/recipes/${slug}.json`)
  }
}

run().catch(error => {
  console.error(error)
  process.exit(1)
})
