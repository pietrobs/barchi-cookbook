/** Front-matter of the book, shared by every visual identity. */
const book = {
  title: 'O Livro de Receitas da Família Barchi',
  /** The title broken the way it is set on the cover. */
  titleLines: ['O Livro de Receitas da', 'Família Barchi'],
  /** Short form for running heads, where the full title does not fit. */
  shortTitle: 'Família Barchi',
  subtitle: 'Sabores, histórias e memórias que passam de geração em geração.',
  /** The idea the whole book hangs on. Printed on the opening page. */
  concept: 'Cada receita conta uma história, cada história guarda uma pessoa.',
  epigraph:
    'Tem comida que a gente reconhece pelo cheiro antes mesmo de chegar à mesa.',
  signature: 'Família Barchi',
  year: new Date().getFullYear(),
  /** The sentence the book ends on, split so the signature can be set apart. */
  closing: {
    text: 'Que estas receitas continuem passando de mão em mão, de mesa em mesa e de geração em geração.',
    signature: 'Com carinho, Família Barchi',
  },
}

export default book
