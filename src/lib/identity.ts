/*
 * Visual identities of the book. `atual` is the look as it was approved; the
 * others are alternatives for older readers, switchable on screen and in the
 * PDF. The choice lives in `?identidade=<id>` (so a link or `pnpm pdf` can
 * pick one) and is remembered between visits.
 */

export const identities = [
  { id: 'atual', name: 'Atual' },
  { id: 'atual-refinado', name: 'Atual, com fontes novas' },
  { id: 'classico', name: 'Clássico editorial' },
  { id: 'moderno', name: 'Moderno e claro' },
  { id: 'familia', name: 'Livro de família' },
] as const

export type IdentityId = (typeof identities)[number]['id']

const STORAGE_KEY = 'livro-receitas.identidade'
const PARAM = 'identidade'

const isIdentity = (value: string | null): value is IdentityId =>
  identities.some(identity => identity.id === value)

export const currentIdentity = (): IdentityId => {
  const fromUrl = new URLSearchParams(window.location.search).get(PARAM)
  if (isIdentity(fromUrl)) return fromUrl

  const stored = window.localStorage.getItem(STORAGE_KEY)
  return isIdentity(stored) ? stored : 'atual'
}

/** `atual` is the absence of the attribute: its styles stay untouched. */
export const applyIdentity = (id: IdentityId) => {
  const root = document.documentElement
  if (id === 'atual') delete root.dataset.identity
  else root.dataset.identity = id

  window.localStorage.setItem(STORAGE_KEY, id)

  const url = new URL(window.location.href)
  if (id === 'atual') url.searchParams.delete(PARAM)
  else url.searchParams.set(PARAM, id)
  window.history.replaceState(null, '', url)
}
