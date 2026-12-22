/*
 * Part 1 content: the family itself.
 *
 * Everything here is editorial copy, not code. Text between [colchetes] is a
 * slot only the family can fill: names, years, cities. Replace them before
 * exporting the final PDF; nothing else needs to change.
 */

export type Photograph = {
  /** Path relative to `public/`, e.g. `images/familia/almoco-1974.jpg`. */
  src?: string
  caption: string
  /** Free text: a year, a decade, or "sem data". */
  when?: string
  where?: string
}

/**
 * Family portraits, from the Barchi who came before to the ones at the table
 * today, opening Part 1 ahead of any text. Files are cropped to the picture
 * itself, without the table or whatever else showed around the frame.
 */
export const ancestors: {
  title: string
  note: string
  photographs: Photograph[]
} = {
  title: 'Retratos de família',
  note: 'Antes de qualquer receita, os rostos dos Barchi: os que vieram antes de nós e os que hoje se sentam à mesa.',
  photographs: [
    { src: 'images/familia/retrato-1.jpeg', caption: 'Grisanto Barchi' },
    { src: 'images/familia/retrato-2.jpeg', caption: 'Tereza Renzi Barchi' },
  ],
}

/**
 * Grisanto and Tereza together, on a sheet of its own right before their
 * separate portraits. A wide picture, printed across the whole sheet.
 */
export const couple: { title: string; photograph: Photograph } = {
  title: 'Grisanto e Tereza',
  photograph: {
    src: 'images/familia/casal.jpeg',
    caption: 'Grisanto Barchi e Tereza Renzi Barchi',
  },
}

/** The message that closes Part 1 and hands the book over to the reader. */
export const letter = {
  eyebrow: 'Mensagem de abertura',
  title: 'Antes de você virar a página',
  paragraphs: [
    'Este livro não é um manual de cozinha. É uma caixa de lembranças que, por acaso, tem medidas e modo de preparo.',
    'Você vai encontrar aqui receitas que nunca foram exatas. Onde está escrito "a gosto", é porque era assim mesmo: a gosto de quem estava com a colher na mão. Onde está escrito um tempo, é uma estimativa honesta: o forno de cada casa tem opinião própria.',
    'Se uma receita sair diferente da que você lembra, não é erro seu. Faltou a cozinha certa, o barulho certo, a pessoa certa do lado. Faça de novo mesmo assim. É fazendo que a receita continua viva.',
    'E quando você acrescentar a sua, escreva. Não confie na memória. Ela é boa para guardar o cheiro, mas péssima para guardar a quantidade de fermento.',
  ],
  signature: 'Com carinho, Família Barchi',
}

/** Printed above the first sheet of old photographs. */
export const albumNote =
  'Os retratos que ficaram guardados em caixas, gavetas e envelopes de revelação, e as pessoas que estão por trás de cada receita daqui para a frente.'

/**
 * Old photographs, printed as an album spread. An entry without `src` prints
 * an empty frame with its caption, a real slot to be filled later.
 *
 * Empty on purpose: the family decided (22/12/2026) to leave the album out of
 * this edition and keep only the portraits above. With no entries, the album
 * sheet is not printed; `albumNote` stays for a second edition.
 */
export const photographs: Photograph[] = []
