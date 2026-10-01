import { readdir, readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

import { recipeSchema } from '../../../../src/lib/recipe.ts'

/**
 * Validates every `src/data/recipes/*.json` against the recipe schema.
 *
 * The book only parses them in the browser, so a broken file shows up as a
 * blank page. This catches it from the terminal instead.
 *
 * Usage: `node --experimental-strip-types .claude/skills/revisar-livro/scripts/validate.ts`
 */
const RECIPES_DIR = resolve(import.meta.dirname, '../../../../src/data/recipes')

const files = (await readdir(RECIPES_DIR)).filter(file => file.endsWith('.json'))
const failures = []

for (const file of files) {
  const result = recipeSchema.safeParse(
    JSON.parse(await readFile(resolve(RECIPES_DIR, file), 'utf8')),
  )

  if (result.success) continue

  failures.push(file)
  console.log(`✗ ${file}`)

  for (const issue of result.error.issues)
    console.log(`  ${issue.path.join('.') || '(raiz)'}: ${issue.message}`)
}

console.log(`${files.length - failures.length}/${files.length} receitas válidas`)

if (failures.length) process.exit(1)
