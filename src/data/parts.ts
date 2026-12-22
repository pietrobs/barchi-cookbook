/*
 * How the book is divided.
 *
 * Part 1 is fixed: the family. Every part after it comes from the recipes
 * themselves, one part per `category`. Adding a new kind of recipe needs no
 * code: drop a JSON file with a new category and, optionally, describe it here.
 */

export type PartMeta = {
  title: string
  subtitle?: string
  /** A line printed on the part divider, in the family's own voice. */
  epigraph?: string
}

/** Part 1: who we are, before any recipe. */
export const familyPart: PartMeta = {
  title: 'Nossa família',
  subtitle: 'Quem ensinou a gente a cozinhar.',
  epigraph:
    'Antes das receitas, as pessoas. Sem elas, isto aqui seria só uma lista de ingredientes.',
}

/**
 * Order of the category parts. Categories missing from this list still get a
 * part — they are appended in alphabetical order.
 */
export const categoryOrder = [
  'Salgados',
  'Pratos principais',
  'Acompanhamentos',
  'Café da tarde',
  'Doces',
  'Bebidas',
  'Festas',
]

/** Optional copy per category. Unlisted categories fall back to the title. */
export const categoryParts: Record<string, PartMeta> = {
  Salgados: {
    title: 'Salgados',
    subtitle: 'O que se come em pé, na cozinha, antes de sentar.',
    epigraph: 'Ninguém nunca esperou o salgado chegar à mesa.',
  },
  'Pratos principais': {
    title: 'Pratos principais',
    subtitle: 'A comida dos almoços que duravam a tarde inteira.',
    epigraph: 'Era por causa destes pratos que domingo começava às nove da manhã.',
  },
  Acompanhamentos: {
    title: 'Acompanhamentos',
    subtitle: 'O que nunca é o prato principal e sempre acaba primeiro.',
  },
  'Café da tarde': {
    title: 'Café da tarde',
    subtitle: 'Entre o almoço e a janta, a desculpa para não ir embora.',
    epigraph: 'A visita que ficava para o café era a visita que a gente gostava.',
  },
  Doces: {
    title: 'Doces',
    subtitle: 'O fim de toda refeição que mereceu ser lembrada.',
    epigraph: 'Sobremesa não se pergunta se vai querer. Se serve.',
  },
  Bebidas: {
    title: 'Bebidas',
    subtitle: 'Do café passado na hora ao que só aparecia em festa.',
    epigraph: 'Em dia frio, ninguém ia embora antes da segunda caneca.',
  },
  Festas: {
    title: 'Festas',
    subtitle: 'Natal, aniversários e as datas que só existem nesta família.',
    epigraph: 'Receita de festa é receita dobrada. Sempre.',
  },
}
