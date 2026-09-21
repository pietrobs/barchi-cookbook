/*
 * Part 1 content: the family itself.
 *
 * Everything here is editorial copy, not code. Text between [colchetes] is a
 * slot only the family can fill — names, years, cities. Replace them before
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

/** Short history of the Barchi, opening Part 1. */
export const history = {
  title: 'Uma pequena história dos Barchi',
  lead: 'Toda família tem um ponto de partida. O nosso tem cheiro de cozinha.',
  paragraphs: [
    'Os Barchi chegaram a [cidade] em [ano], vindos de [origem], com pouca bagagem e uma lista curta de coisas que não se deixa para trás: as ferramentas de trabalho, os retratos e as receitas. Nenhuma delas estava escrita. Estavam na mão, na medida do olho, no ponto que só se aprende olhando alguém fazer.',
    'A casa de [nome] foi a primeira mesa grande. Era ali que domingo começava cedo, com a panela no fogo antes das nove, e terminava tarde, com todo mundo ainda sentado muito depois de o prato estar vazio. Quem chegava sem avisar sempre cabia. Sempre sobrava.',
    'Os anos passaram e a família se espalhou. Cada um levou a sua parte: um levou o tempero, outro levou a panela, outro levou o jeito de chamar todo mundo para comer. As casas mudaram, as cidades mudaram, a mesa continuou a mesma.',
    'Este livro existe porque algumas dessas receitas quase se perderam. Estavam em cadernos amassados, em papéis de pão, em bilhetes de letra apertada — e, em alguns casos, só na memória de quem comeu. Reunir tudo aqui é uma forma de garantir que a próxima geração não precise adivinhar.',
  ],
}

/** The message that closes Part 1 and hands the book over to the reader. */
export const letter = {
  eyebrow: 'Mensagem de abertura',
  title: 'Antes de você virar a página',
  paragraphs: [
    'Este livro não é um manual de cozinha. É uma caixa de lembranças que, por acaso, tem medidas e modo de preparo.',
    'Você vai encontrar aqui receitas que nunca foram exatas. Onde está escrito "a gosto", é porque era assim mesmo: a gosto de quem estava com a colher na mão. Onde está escrito um tempo, é uma estimativa honesta — o forno de cada casa tem opinião própria.',
    'Se uma receita sair diferente da que você lembra, não é erro seu. Faltou a cozinha certa, o barulho certo, a pessoa certa do lado. Faça de novo mesmo assim. É fazendo que a receita continua viva.',
    'E quando você acrescentar a sua, escreva. Não confie na memória — ela é boa para guardar o cheiro, mas péssima para guardar a quantidade de fermento.',
  ],
  signature: 'Com carinho, Família Barchi',
}

/**
 * Old photographs, printed as an album spread. An entry without `src` prints
 * an empty frame with its caption — a real slot to be filled later.
 */
export const photographs: Photograph[] = [
  {
    caption: 'Almoço de domingo na casa de [nome]',
    when: '[década]',
    where: '[cidade]',
  },
  { caption: '[nome] na cozinha, preparando o de sempre', when: '[ano]' },
  { caption: 'A mesa grande, cheia como sempre ficava', when: '[ano]' },
  { caption: 'Festa de [ocasião], todo mundo reunido', when: '[ano]' },
  { caption: 'Café da tarde no quintal', when: '[década]' },
  { caption: 'O caderno de receitas de [nome]', when: 'sem data' },
]
