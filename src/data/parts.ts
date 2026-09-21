/*
 * How the book is divided.
 *
 * Parts 1 and 2 are fixed: the family, then the recipes inherited from people
 * who are no longer here. Every part after those comes from the recipes
 * themselves — one part per `category`. Adding a new kind of recipe needs no
 * code: drop a JSON file with a new category and, optionally, describe it here.
 */

export type PartMeta = {
  title: string
  subtitle?: string
  /** A line printed on the part divider, in the family's own voice. */
  epigraph?: string
}

/** Part 1 — who we are, before any recipe. */
export const familyPart: PartMeta = {
  title: 'Nossa família',
  subtitle: 'De onde vêm as mãos que fizeram tudo isto.',
  epigraph:
    'Antes das receitas, as pessoas. Sem elas, isto aqui seria só uma lista de ingredientes.',
}

/** Part 2 — recipes rescued from the notebooks of those who came before. */
export const heritagePart: PartMeta = {
  title: 'Receitas que vieram antes de nós',
  subtitle:
    'Copiadas de cadernos, bilhetes e papéis de quem não está mais aqui.',
  epigraph:
    'Quem escreveu estas páginas não vai ler esta. Fazer a receita é a forma que a gente encontrou de responder.',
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
  },
  Festas: {
    title: 'Festas',
    subtitle: 'Natal, aniversários e as datas que só existem nesta família.',
    epigraph: 'Receita de festa é receita dobrada. Sempre.',
  },
}
