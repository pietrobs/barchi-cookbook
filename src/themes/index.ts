/**
 * Visual identity registry.
 *
 * A theme is a pure design contract: it never ships components, only tokens
 * and decorative rules scoped under `[data-theme='<id>']` in `themes.css`.
 * Adding a new visual model = new CSS block + new entry in this list.
 */
export type Theme = {
  id: string
  label: string
  /** One line describing the intent, shown in the theme switcher. */
  description: string
  /** Swatches shown in the switcher, purely illustrative. */
  swatch: [string, string, string]
}

const themes: Theme[] = [
  {
    id: 'editorial-moderno',
    label: 'Editorial Moderno',
    description: 'Serifa de alto contraste, muito branco, grid rígido.',
    swatch: ['#fbfaf8', '#11100e', '#b4451f'],
  },
  {
    id: 'rustico-artesanal',
    label: 'Rústico Artesanal',
    description: 'Papel off-white, old-style, paleta terrosa.',
    swatch: ['#f4ece0', '#3d2f22', '#7d7b3a'],
  },
  {
    id: 'vintage-70',
    label: 'Vintage Anos 70',
    description: 'Display gorda, bordas grossas, laranja queimado.',
    swatch: ['#f6e6c8', '#3a2113', '#d2601a'],
  },
]

/** The identity the book opens in, and the one the family sees first. */
export const defaultTheme = themes.find(
  theme => theme.id === 'rustico-artesanal',
) as Theme

export const findTheme = (id: string | null): Theme =>
  themes.find(theme => theme.id === id) ?? defaultTheme

export default themes
