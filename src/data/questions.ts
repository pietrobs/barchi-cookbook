import recipes from '~/data/recipes'

/*
 * What is still missing for each recipe to be finished, written to be sent
 * to the person the recipe came from.
 *
 * Editorial copy, not code. `message` goes out as is, one message after the
 * other, in a conversation that already started: no greeting, no "oi
 * fulana". The page sends essentials first, so the first essential names
 * the recipe and the rest do not repeat it. `why` is ours:
 * what changes on the page once the answer arrives. When an answer comes in,
 * apply it to `formatted-recipes/<slug>.md` and delete the question here.
 */

export const priorities = ['essencial', 'complemento'] as const

export type Priority = (typeof priorities)[number]

export type Question = {
  /** Stable within the recipe: keeps the "enviada" mark when copy changes. */
  id: string
  /** Sent as is, straight into the conversation. */
  message: string
  /** Never sent: what the book needs the answer for. */
  why: string
  /** `essencial`: the recipe cannot be made right without it. */
  priority: Priority
  /** Spot on the recipe sheet it is about, as in comments (`steps.1`). */
  path?: string
}

const questions: Record<string, Question[]> = {
  'bolacha-de-nata': [
    {
      id: 'amido',
      priority: 'essencial',
      path: 'ingredients.0.items.3',
      message:
        'Na bolachinha de nata, o pacote médio de amido de milho é o de 500 g ou o de 200 g? Hoje tem os dois no mercado, e muda a massa toda.',
      why: 'O "pacote médio" não diz o peso. Com o peso, o item vira "1 pacote (500 g) de amido de milho" e a receita funciona para quem não conhece a marca.',
    },
    {
      id: 'copo',
      priority: 'essencial',
      path: 'ingredients.0.items.1',
      message:
        'O copo que você usa para medir a nata e o açúcar é o de requeijão ou o americano, aquele de bar?',
      why: 'Nata e açúcar vão em copos e a diferença entre os dois é de quase 60 ml. Entra entre parênteses no item.',
    },
    {
      id: 'crocante',
      priority: 'essencial',
      path: 'tips.1',
      message:
        'Na versão crocante, com metade amido de milho e metade farinha de trigo, é meio pacote de cada um? E qual das duas vocês fazem mais em casa, a crocante ou a de sequilho?',
      why: 'Hoje a receita principal é o sequilho e a crocante é dica, sem medida. A que a família mais faz deve ser a lista de ingredientes; a outra fica na dica, já com a medida.',
    },
    {
      id: 'dourada',
      priority: 'complemento',
      path: 'subtitle',
      message:
        'Tem quem goste delas mais douradas e quem prefira mais brancas: o que muda é só o tempo de forno? Quanto a mais, mais ou menos, para dourar?',
      why: 'O subtítulo fala das douradas e das brancas, mas a página não diz como chegar em cada uma. Vira uma dica.',
    },
    {
      id: 'rende',
      priority: 'complemento',
      message: 'Essa receita dá quantas bolachinhas, ou quantas assadeiras?',
      why: 'Sem rendimento na folha; entra em "Rende".',
    },
    {
      id: 'guardar',
      priority: 'complemento',
      message:
        'Depois de frias, você guarda em lata ou em pote fechado? Duram quantos dias crocantes?',
      why: 'Bolacha sempre gera essa pergunta em quem faz pela primeira vez. Vira dica.',
    },
    {
      id: 'historia',
      priority: 'complemento',
      message:
        'Tem alguma lembrança ligada a essa bolachinha? De quem você aprendeu, para quem costuma fazer, em que ocasião. Uma ou duas frases já bastam.',
      why: 'A folha não tem "A história". O livro é sobre as pessoas por trás de cada receita, e o subtítulo também pode sair dela.',
    },
  ],

  'bolo-de-milho': [
    {
      id: 'milho',
      priority: 'essencial',
      path: 'ingredients.0.items.0',
      message:
        'No bolo de milho, o milho vai para o liquidificador com a água da lata ou escorrido?',
      why: 'Muda a quantidade de líquido da massa. Entra no primeiro item.',
    },
    {
      id: 'oleo',
      priority: 'essencial',
      path: 'ingredients.0.items.2',
      message:
        'O "1/2 de óleo" é meia lata, medida na própria lata do milho, certo?',
      why: 'No original está só "1/2 de óleo". A edição leu como meia lata, e é a única medida da receita que não foi confirmada.',
    },
    {
      id: 'colher',
      priority: 'essencial',
      path: 'ingredients.0.items.5',
      message: 'A colher de fermento e a de sal são de sopa ou de chá?',
      why: 'Uma colher de sopa de sal é muito mais que uma de chá; na versão salgada isso decide se o bolo dá certo.',
    },
    {
      id: 'forno',
      priority: 'essencial',
      path: 'steps.1',
      message:
        'A forma de buraco vai untada com o quê? E o bolo assa a quantos graus, por quanto tempo, mais ou menos?',
      why: 'O passo 2 diz só "leve para assar". Com a resposta, o passo ganha temperatura e tempo, e a folha ganha "Cozimento".',
    },
    {
      id: 'queijo',
      priority: 'complemento',
      path: 'tips.1',
      message:
        'O queijo é só na versão salgada? Qual queijo você usa e quanto, e ele entra batido junto ou em pedaços depois que a massa já está na forma?',
      why: 'A dica do queijo hoje não diz qual, quanto, nem em que momento.',
    },
    {
      id: 'rende',
      priority: 'complemento',
      message: 'Rende quantos pedaços?',
      why: 'Sem rendimento na folha.',
    },
  ],

  'bolo-formigueiro': [
    {
      id: 'massa',
      priority: 'essencial',
      path: 'steps.0',
      message:
        'No bolo formigueiro da agenda, ficaram anotados só os ingredientes da massa. Como você faz: bate os ovos com o açúcar e a margarina primeiro? E o coco e o granulado entram por último, misturados com a colher?',
      why: 'O passo 1 está genérico ("prepare a massa") para não inventar. É a maior lacuna da receita.',
    },
    {
      id: 'forno',
      priority: 'essencial',
      path: 'steps.0',
      message:
        'Assa em que forma (redonda, retangular, de buraco), a quantos graus e por quanto tempo?',
      why: 'Sem forma, temperatura nem tempo de forno; a cobertura depende de o bolo sair quente na hora certa.',
    },
    {
      id: 'medidas',
      priority: 'complemento',
      path: 'ingredients.0.items.2',
      message:
        'O copo do leite, do açúcar e da farinha é o de requeijão ou o americano? E as colheres, de margarina e de achocolatado, são de sopa?',
      why: 'Massa e cobertura são medidas em copo e colher sem dizer qual. Uma resposta resolve todos os itens.',
    },
    {
      id: 'pacotes',
      priority: 'complemento',
      path: 'ingredients.0.items.5',
      message:
        'O pacote de coco e o de granulado são de quantos gramas, mais ou menos?',
      why: 'Pacote de coco ralado e de granulado tem vários tamanhos; o peso fica entre parênteses.',
    },
    {
      id: 'rende',
      priority: 'complemento',
      message: 'Dá quantos pedaços?',
      why: 'Sem rendimento na folha.',
    },
    {
      id: 'historia',
      priority: 'complemento',
      message:
        'Esse bolo tem alguma história? De quem você aprendeu, se era de aniversário, de café da tarde de alguém...',
      why: 'A folha não tem "A história". A agenda é de 2004; vale saber quem fazia e para quem.',
    },
  ],

  'bolo-salgado': [
    {
      id: 'quantidades',
      priority: 'essencial',
      path: 'ingredients.0.items.0',
      message:
        'No bolo salgado do caderno, quanto vai de peito de frango? E de cebola, alho, pimentão e palmito, se você lembrar (1 cebola, 2 dentes, meio pimentão, 1 vidro...). Se for tudo no olho, me fala que fica assim.',
      why: 'Seis itens do recheio estão sem medida. "No olho" também é resposta: aí ficam como estão.',
    },
    {
      id: 'pao',
      priority: 'essencial',
      path: 'ingredients.1.items.0',
      message:
        'Quanto vai de pão de forma, 1 pacote, 2? Tira a casca? E o pão vai seco ou você umedece com alguma coisa, leite ou o caldo do frango?',
      why: 'Pão seco ou umedecido muda o resultado do bolo; a montagem não diz nada sobre isso.',
    },
    {
      id: 'maionese',
      priority: 'essencial',
      path: 'ingredients.1.items.1',
      message:
        'A maionese é de pote ou caseira? Quanto vai, mais ou menos?',
      why: 'Maionese sem tipo nem quantidade. Se for caseira, pode até virar um grupo de ingredientes.',
    },
    {
      id: 'montagem',
      priority: 'essencial',
      path: 'steps.6',
      message:
        'Monta em qual forma ou travessa? E a camada de cima, a última, é de pão, de maionese ou de frango?',
      why: 'O passo 7 diz "até acabar", sem a forma nem como termina.',
    },
    {
      id: 'final',
      priority: 'essencial',
      message:
        'Depois de montado, vai para a geladeira? Quanto tempo antes de servir? E leva alguma coisa por cima, batata palha, ovo, azeitona?',
      why: 'A receita para na montagem. Falta o último passo: descanso e acabamento.',
    },
    {
      id: 'pressao',
      priority: 'complemento',
      path: 'steps.2',
      message:
        'Os 10 minutos de pressão contam a partir de quando a panela começa a chiar?',
      why: 'No caderno está "(10m)"; quem nunca fez conta do momento em que fecha a panela.',
    },
    {
      id: 'rende',
      priority: 'complemento',
      message: 'Serve quantas pessoas?',
      why: 'Sem rendimento na folha.',
    },
    {
      id: 'historia',
      priority: 'complemento',
      message:
        'E esse bolo, você lembra de onde veio? Era de festa, de aniversário, alguém te ensinou? Uma frase já vira o texto da página.',
      why: 'A folha não tem "A história".',
    },
  ],

  'doce-de-amendoim': [
    {
      id: 'leite',
      priority: 'essencial',
      path: 'ingredients.0.items.1',
      message:
        'No doce de amendoim, ficou uma dúvida do caderno: o "2 e meio de leite" é 2 copos e meio, ou 2 latas e meia, medindo na lata do leite condensado?',
      why: 'Única medida sem unidade da receita, e é a que mais muda o doce.',
    },
    {
      id: 'copo',
      priority: 'essencial',
      path: 'ingredients.0.items.2',
      message: 'E os 6 copos de açúcar são de qual copo, requeijão ou americano?',
      why: 'São 6 copos: a diferença entre os dois chega a mais de um copo inteiro de açúcar.',
    },
    {
      id: 'amendoim',
      priority: 'complemento',
      path: 'ingredients.0.items.3',
      message:
        'O amendoim vai sem pele? E triturado bem fino, quase farinha, ou em pedacinhos?',
      why: 'Muda a textura do doce; entra no item.',
    },
    {
      id: 'tempo',
      priority: 'complemento',
      path: 'steps.1',
      message:
        'Mais ou menos quanto tempo de fogo até chegar no ponto de fio? Só para quem nunca fez ter uma ideia.',
      why: 'O ponto está bem explicado, mas sem nenhuma noção de tempo. Entra como "Cozimento" aproximado.',
    },
    {
      id: 'assadeira',
      priority: 'complemento',
      path: 'steps.4',
      message: 'Qual o tamanho da assadeira? O doce fica com uns dois dedos de altura?',
      why: 'A assadeira define a altura dos quadrados.',
    },
    {
      id: 'rende',
      priority: 'complemento',
      message: 'Rende quantos pedaços, mais ou menos?',
      why: 'Sem rendimento na folha.',
    },
    {
      id: 'quem',
      priority: 'complemento',
      path: 'story',
      message:
        'Se você quiser contar: quem era a pessoa que cozinhava sorrindo? O nome dela pode entrar na história, se fizer sentido para você.',
      why: 'A história fala de "quem cozinhava sorrindo" sem dizer quem. Pedido delicado: é saudade de alguém; se não quiser, a frase fica como está.',
    },
  ],

  'frango-de-forno': [
    {
      id: 'creme',
      priority: 'essencial',
      path: 'ingredients.0.items.4',
      message:
        'No frango de forno, o creme de cebola é aquele de pacote, a sopa em pó? Quero deixar claro para ninguém confundir com creme de leite.',
      why: 'Quem não conhece pode usar outra coisa. Entra entre parênteses no item.',
    },
    {
      id: 'batata',
      priority: 'essencial',
      path: 'steps.1',
      message:
        'Como você corta as batatas: rodela, cubo ou gomo? Com ou sem casca? E elas vão cruas para a forma?',
      why: 'O passo 2 diz só "batatas cortadas". Rodela fina e gomo grosso não cozinham no mesmo tempo do frango.',
    },
    {
      id: 'dourar',
      priority: 'essencial',
      path: 'steps.4',
      message:
        'Depois de tirar o papel-alumínio, fica mais quanto tempo, mais ou menos, até dourar?',
      why: 'O "Cozimento" hoje diz "e mais até dourar". Com o tempo, a folha fecha a conta do forno.',
    },
    {
      id: 'marinar',
      priority: 'complemento',
      path: 'steps.0',
      message:
        'Depois de passar o tempero, o frango vai direto para o forno ou você deixa pegando gosto um tempo antes?',
      why: 'Se ela deixa marinar, vira passo ou dica.',
    },
    {
      id: 'colher',
      priority: 'complemento',
      path: 'ingredients.0.items.2',
      message: 'As colheres da maionese, da mostarda e do creme de cebola são de sopa?',
      why: 'Três itens em "colheres" sem dizer qual.',
    },
    {
      id: 'rende',
      priority: 'complemento',
      message: 'As 6 sobrecoxas servem quantas pessoas?',
      why: 'Sem rendimento na folha.',
    },
  ],

  'neguinho-de-alma-branca': [
    {
      id: 'lidia',
      priority: 'complemento',
      path: 'tips.0',
      message:
        'A Lidia aparece nas dicas. Quem é ela: prima, amiga, irmã? Quero apresentar ela direitinho no livro.',
      why: 'A Lidia fala nas duas dicas, mas o leitor não sabe quem é. Basta uma palavra ("a prima Lidia").',
    },
    {
      id: 'alice',
      priority: 'complemento',
      path: 'story',
      message:
        'A tia Alice da história é a Alice Paula, do doce de amendoim que também está no livro?',
      why: 'Se for, as duas receitas conversam: dá para ligar uma página à outra.',
    },
    {
      id: 'bolacha',
      priority: 'essencial',
      path: 'ingredients.0.items.3',
      message:
        'No neguinho de alma branca, o pacote de bolacha de maizena é aquele de 200 g?',
      why: 'O pacote é a medida principal da massa e tem tamanhos diferentes.',
    },
    {
      id: 'colher',
      priority: 'complemento',
      path: 'ingredients.0.items.2',
      message: 'A colher de manteiga e as 3 de Toddy são de sopa? Cheias ou rasas?',
      why: 'Colheres sem tipo; cheia ou rasa muda o ponto.',
    },
    {
      id: 'travessa',
      priority: 'complemento',
      path: 'steps.3',
      message:
        'Qual o tamanho da travessa de vidro, mais ou menos? Para esfriar, fica fora da geladeira mesmo?',
      why: 'A travessa define a altura dos quadradinhos; geladeira ou não muda o tempo de espera.',
    },
    {
      id: 'rende',
      priority: 'complemento',
      message: 'Dá quantos quadradinhos?',
      why: 'Sem rendimento na folha.',
    },
  ],

  'pave-de-pessego': [
    {
      id: 'nome',
      priority: 'complemento',
      path: 'title',
      message:
        'Na folha está escrito só "Pavê?". Vocês chamam de pavê de pêssego mesmo, ou tem outro nome em casa?',
      why: 'O título foi dado pela edição a partir do recheio.',
    },
    {
      id: 'creme',
      priority: 'essencial',
      path: 'ingredients.0.items.0',
      message:
        'No pavê da folha de agenda, do creme branco ficaram anotadas só as 3 gemas. O que mais vai nele e quanto (leite, leite condensado, açúcar, amido de milho)? E como faz: vai ao fogo mexendo até engrossar?',
      why: 'Sem isso não existe receita: o creme é metade do pavê e hoje tem um ingrediente só.',
    },
    {
      id: 'montagem',
      priority: 'essencial',
      path: 'steps.1',
      message:
        'Como você monta: qual camada vai primeiro, e quantas vezes repete bolacha, creme e pêssego?',
      why: 'O passo 2 diz só "monte o pavê".',
    },
    {
      id: 'bolacha',
      priority: 'essencial',
      path: 'ingredients.1.items.0',
      message:
        'A bolacha champagne vai molhada em alguma coisa antes, na calda do pêssego ou no leite? E quanto vai, 1 pacote, 2?',
      why: 'Bolacha seca não amolece no pavê; e a quantidade está em branco.',
    },
    {
      id: 'pessego',
      priority: 'essencial',
      path: 'ingredients.1.items.1',
      message: 'O pêssego é em calda, de lata? Uma lata dá? Vai picado ou em metades?',
      why: 'Ingrediente sem tipo nem quantidade.',
    },
    {
      id: 'cobertura',
      priority: 'essencial',
      path: 'steps.2',
      message:
        'Na cobertura, as claras em neve são batidas com o açúcar e depois misturadas ao creme de leite, tudo frio, sem ir ao fogo? Ou alguma parte vai ao fogo?',
      why: 'A edição escreveu "bata as claras em neve e junte o açúcar e o creme de leite". Precisa confirmar, e claras cruas merecem estar claras na página.',
    },
    {
      id: 'final',
      priority: 'essencial',
      message:
        'Depois de pronto, fica quanto tempo na geladeira antes de servir? Monta em que travessa, e rende quantas porções?',
      why: 'A receita termina na cobertura: falta o descanso, a travessa e o rendimento.',
    },
    {
      id: 'historia',
      priority: 'complemento',
      message:
        'A folha é de uma agenda de 2004. Lembra para quem ou em que ocasião você anotou esse pavê? Uma frase disso vira a história da página.',
      why: 'A folha não tem "A história"; a agenda é a pista.',
    },
  ],

  'polenta-com-frango': [
    {
      id: 'agua',
      priority: 'essencial',
      path: 'steps.1',
      message:
        'Na polenta, o copo de água em que você dilui o fubá faz parte do meio litro, ou é um copo a mais?',
      why: 'O texto fala em meio litro e em "fubá diluído em um copo de água". Muda o ponto da polenta.',
    },
    {
      id: 'fuba',
      priority: 'essencial',
      path: 'ingredients.0.items.1',
      message: 'As 4 colheres de fubá são de sopa, cheias?',
      why: '4 colheres para meio litro de água é pouco se forem rasas; é a medida que dá a consistência.',
    },
    {
      id: 'frango',
      priority: 'essencial',
      path: 'ingredients.1.items.0',
      message:
        'Para as 3 pessoas, quanto vai de frango, mais ou menos? E é peito, coxa ou sobrecoxa?',
      why: 'O frango, prato principal da receita, está sem quantidade nem corte.',
    },
    {
      id: 'molho',
      priority: 'essencial',
      path: 'ingredients.1.items.1',
      message: 'O molho é de tomate fresco ou de lata, de caixinha? Se for fresco, quantos tomates?',
      why: '"Tomate, para o molho" não diz o que comprar.',
    },
    {
      id: 'forno',
      priority: 'essencial',
      path: 'steps.7',
      message:
        'Depois de montado no pirex, vai ao forno para gratinar ou o calor da polenta já derrete o queijo?',
      why: 'A montagem termina com o queijo derretendo, sem dizer se vai ao forno.',
    },
    {
      id: 'mussarela',
      priority: 'complemento',
      path: 'ingredients.2.items.0',
      message: 'Quanto vai de mussarela, mais ou menos?',
      why: 'Mussarela sem quantidade.',
    },
    {
      id: 'temperos',
      priority: 'complemento',
      path: 'ingredients.1.items.2',
      message:
        'Quais temperos você costuma pôr no frango? Se for a gosto mesmo, fica assim.',
      why: 'Hoje é "temperos a gosto". Se ela tiver os de sempre, entram como sugestão.',
    },
    {
      id: 'nonos',
      priority: 'complemento',
      path: 'story',
      message:
        'O nono e a nona da história, como se chamavam? E a sua mãe, que fazia a baita caçarola, é a Tereza Renzi Barchi do retrato que abre o livro?',
      why: 'A história cita os avós Renzi e a mãe sem nome. Se a mãe for a Tereza dos retratos de família, a receita se liga à abertura do livro.',
    },
    {
      id: 'sitio',
      priority: 'complemento',
      path: 'story',
      message: 'E o sítio dos avós ficava onde, em que cidade?',
      why: 'O lugar dá chão à história; cabe numa palavra.',
    },
  ],

  'torta-paulista': [
    {
      id: 'assadeira',
      priority: 'essencial',
      path: 'steps.1',
      message:
        'Na torta paulista, qual o tamanho da assadeira que você usa? E unta com o quê, óleo e farinha?',
      why: 'A massa é mole e vai em duas camadas: o tamanho da assadeira decide a espessura e o tempo de forno.',
    },
    {
      id: 'recheio',
      priority: 'essencial',
      path: 'ingredients.1.items.0',
      message:
        'Quanto vai de mussarela e de presunto, mais ou menos? E quantos tomates?',
      why: 'O recheio está como "1 camada de" cada coisa, sem quantidade.',
    },
    {
      id: 'medidas',
      priority: 'complemento',
      path: 'ingredients.0.items.2',
      message:
        'As 10 colheres de farinha são de sopa, cheias ou rasas? E o pacotinho de queijo ralado é o de 50 g?',
      why: 'Dez colheres cheias ou rasas é quase o dobro de farinha.',
    },
    {
      id: 'ponto',
      priority: 'complemento',
      path: 'steps.4',
      message: 'Como você sabe que ela está pronta: quando doura por cima, ou pelo palito?',
      why: 'O tempo é "mais ou menos 30 minutos"; o sinal de pronto completa o passo.',
    },
    {
      id: 'rende',
      priority: 'complemento',
      message: 'Rende quantos pedaços?',
      why: 'Sem rendimento na folha.',
    },
    {
      id: 'historia',
      priority: 'complemento',
      message:
        'A torta tem alguma lembrança? Onde aprendeu, quando costuma fazer, para quem. Pode ser bem curtinho.',
      why: 'A folha não tem "A história", e o subtítulo hoje é só técnica. Com uma memória, os dois mudam.',
    },
  ],

  trancinha: [
    {
      id: 'massa',
      priority: 'essencial',
      path: 'steps.0',
      message:
        'Na trancinha da agenda, a massa: o fermento é dissolvido no leite morno antes, ou vai tudo junto? E mais ou menos quanto de farinha vai, perto de 1 kg?',
      why: 'O caderno diz "farinha até dar ponto", sem ordem nem quantidade aproximada; o passo 1 junta tudo para não inventar.',
    },
    {
      id: 'crescer',
      priority: 'essencial',
      path: 'steps.1',
      message: 'Deixa a massa crescer quanto tempo, até dobrar de tamanho?',
      why: 'O passo 2 diz só "deixe crescer".',
    },
    {
      id: 'forno',
      priority: 'essencial',
      path: 'steps.2',
      message: 'As trancinhas assam a quantos graus e por quanto tempo, mais ou menos?',
      why: 'Sem temperatura nem tempo de forno.',
    },
    {
      id: 'figo',
      priority: 'essencial',
      path: 'ingredients.1.items.2',
      message:
        'A folha de figo vai fresca, do pé, ou seca? Na agenda tem uma palavra riscada antes de "figo"; era só engano mesmo?',
      why: 'Ingrediente raro, que pouca gente sabe usar. A palavra riscada ficou de fora da edição.',
    },
    {
      id: 'calda',
      priority: 'essencial',
      path: 'steps.3',
      message:
        'A calda ferve até engrossar um pouco ou só até dissolver o açúcar? E as trancinhas entram com ela ainda quente?',
      why: 'O passo 4 diz "faça a calda" sem dizer até que ponto.',
    },
    {
      id: 'secar',
      priority: 'essencial',
      path: 'steps.4',
      message:
        'Depois da calda, as trancinhas voltam para a assadeira e secam fora do forno? Ou a assadeira volta ao forno para a calda secar?',
      why: 'A "Obs" da agenda ("voltar a assadeira e esperar secar") tem as duas leituras.',
    },
    {
      id: 'tamanho',
      priority: 'complemento',
      path: 'steps.2',
      message: 'Faz as trancinhas de que tamanho, e quantas a receita dá?',
      why: 'Sem tamanho nem rendimento.',
    },
    {
      id: 'historia',
      priority: 'complemento',
      message:
        'Tem alguma memória da trancinha que você queira contar? Quem fazia, em que época do ano, quem esperava por ela...',
      why: 'A folha não tem "A história".',
    },
  ],

  'vinagrete-perfeito': [
    {
      id: 'descanso',
      priority: 'complemento',
      path: 'steps.4',
      message:
        'No vinagrete, depois de temperar, você serve na hora ou deixa descansar um pouco para pegar gosto?',
      why: 'Último detalhe do modo de preparo.',
    },
    {
      id: 'tempero',
      priority: 'complemento',
      path: 'ingredients.0.items.4',
      message:
        'Mais ou menos quanto de azeite e de vinagre, ou limão, você põe? Se for no olho, fica a gosto.',
      why: 'Hoje é tudo a gosto; uma proporção ajuda quem nunca fez.',
    },
    {
      id: 'rende',
      priority: 'complemento',
      message: 'Essa quantidade serve quantas pessoas no churrasco?',
      why: 'Sem rendimento na folha.',
    },
  ],
}

/* A question for a recipe that does not exist is a typo: fail loudly. */
for (const slug of Object.keys(questions))
  if (!recipes.some(recipe => recipe.slug === slug))
    throw new Error(`Questions for unknown recipe "${slug}"`)

export default questions
