/*
  The public landing page (docs/design/screens/landing.md).

  Every claim here is something the app does today. The numbers are not written in the text:
  they come from features/landing/facts.ts, which mirrors the backend, so a change to the
  points changes one file and every language at once.
*/
export const landing = {
  pt: {
    navLabel: 'Seções da página',
    navHow: 'Como funciona',
    navPoints: 'Pontos',
    navPrice: 'Preço',
    navFaq: 'Dúvidas',
    login: 'Entrar',
    signUp: 'Criar conta',

    heroTitle: 'Comida e treino',
    heroSub: 'valendo um jantar',
    heroText:
      'Você e outra pessoa registram comida e treino por {{days}} dias, cada um com a própria meta. Cada dia registrado vale ponto, e quem tiver menos pontos no fim paga o que vocês combinaram, como um jantar. Esses {{days}} dias são a temporada.',
    heroCta: 'Criar conta grátis',
    heroHaveAccount: 'Já tenho conta',
    heroFree: 'Não pede cartão.',

    demoTry: 'Experimente',
    demoLabel: 'Exemplo de placar',
    demoDay: 'Exemplo · dia {{day}} de {{days}}',
    demoAsk: 'Toque ou clique num cartão:',
    demoYou: 'Você',
    demoOther: 'Outra pessoa',
    demoScore: '{{who}}, {{n}} pontos',
    demoMeal: 'Registrei uma refeição',
    demoMealHint: '+{{n}} pela primeira refeição do dia',
    demoWorkout: 'Fiz um treino',
    demoWorkoutHint: '+{{n}} pelo primeiro treino do dia',
    demoMealDone: 'Feito: +{{n}}. A próxima refeição de hoje não soma ponto.',
    demoWorkoutDone: 'Feito: +{{n}}. O próximo treino de hoje não soma ponto.',
    demoSaysStart: 'Já fiz o treino de hoje. E você?',
    demoSaysBehind: 'Ainda estou na frente.',
    demoSaysAhead: 'Passou na frente. Amanhã eu treino mais cedo.',
    demoReset: 'Zerar o exemplo',

    howTitle: 'Como funciona',
    howGoalTitle: 'Cada um com a sua meta',
    howGoalText:
      'Perder peso, ganhar massa, manter o peso ou ganhar fôlego. O app calcula as calorias e a proteína do dia de cada pessoa.',
    howLogTitle: 'Como se registra',
    howLogText:
      'Busque o alimento, ajuste a quantidade e pronto. O que se repete fica nos favoritos, e o treino entra com o tipo e a duração.',
    howStakeTitle: 'Vale um jantar',
    howStakeText:
      'Quem perder paga o que a dupla combinou: um jantar, a escolha do filme, a louça da semana. Fica escrito no app até o fim da temporada.',

    pointsTitle: 'Os pontos',
    pointsSub: 'Iguais para os dois',
    pointsText:
      'Os pontos vêm da primeira refeição e do primeiro treino de cada dia. O que você registra depois não soma ponto, mas entra na sua meta de calorias. Os desafios da semana, como treinar 3 vezes, valem pontos extras.',
    pointsPaper: 'Como se ganha ponto',
    pointsMeal: '1ª refeição do dia',
    pointsWorkout: '1º treino do dia',
    pointsStreak: '{{days}} dias seguidos',
    pointsMission: 'Desafio da semana',
    pointsMissionValue: '{{min}} a {{max}}',
    pointsWeight: 'Peso não dá ponto. O placar conta quem cumpriu o dia, não quem emagreceu mais.',

    priceTitle: 'Quanto custa',
    priceSub: 'Usar é grátis',
    freeName: 'Grátis',
    freeItems: [
      'A dupla, o placar e a temporada',
      'Meta de calorias e proteína',
      'Registro de comida e treino',
      'Peso e desafios da semana',
    ],
    freeNote: 'Sem prazo e sem cartão.',
    paidName: 'Plano da dupla',
    paidItems: [
      'Calorias pela foto do prato',
      'Cardápio da semana',
      'Treino da semana',
      'Um assina, os dois usam',
    ],
    paidNote: 'Ainda não está à venda. O preço aparece aqui antes de qualquer cobrança.',

    faqTitle: 'Dúvidas',
    faq: [
      {
        q: 'Dá para usar sozinho?',
        a: 'Dá. Você registra, acompanha a sua meta e chama alguém quando quiser. O link de convite aparece no fim do cadastro, e quem recebe cria a própria conta por ele.',
      },
      {
        q: 'O que a outra pessoa vê?',
        a: 'O que você registra: a refeição com as calorias, o treino e os pontos. O peso fica só com você.',
      },
      {
        q: 'Serve para quem quer ganhar massa?',
        a: 'Serve. Cada pessoa tem a própria meta de calorias e proteína, e o ponto vem de registrar o dia, não do peso. Quem quer emagrecer disputa de igual para igual com quem quer ganhar massa.',
      },
      {
        q: 'Preciso pesar tudo o que como?',
        a: 'Não. Um valor aproximado já serve.',
      },
      {
        q: 'E se eu parar no meio?',
        a: 'A temporada fecha no último dia de qualquer jeito, e a próxima começa logo depois. Dá para voltar quando quiser.',
      },
      {
        q: 'Precisa instalar alguma coisa?',
        a: 'Não. Abre no navegador do celular ou do computador.',
      },
    ],

    endTitle: 'Comece hoje',
    endSub: 'Você convida alguém no fim do cadastro',
    endCta: 'Criar minha conta',

    footerRights: '© 2026 VitalPair',
    footerPrivacy: 'Privacidade',
    footerTerms: 'Termos',
    footerContact: 'Contato',
    footerLanguage: 'Idioma',
  },
  en: {
    navLabel: 'Page sections',
    navHow: 'How it works',
    navPoints: 'Points',
    navPrice: 'Price',
    navFaq: 'Questions',
    login: 'Sign in',
    signUp: 'Sign up',

    heroTitle: 'Food and workouts',
    heroSub: 'with dinner on the line',
    heroText:
      'You and someone else log food and workouts for {{days}} days, each with your own goal. Every day you log scores, and whoever has fewer points at the end pays what you agreed on, like a dinner. Those {{days}} days are the season.',
    heroCta: 'Sign up free',
    heroHaveAccount: 'I already have an account',
    heroFree: 'No card needed.',

    demoTry: 'Try it',
    demoLabel: 'Example scoreboard',
    demoDay: 'Example · day {{day}} of {{days}}',
    demoAsk: 'Tap or click a card:',
    demoYou: 'You',
    demoOther: 'The other person',
    demoScore: '{{who}}, {{n}} points',
    demoMeal: 'I logged a meal',
    demoMealHint: '+{{n}} for the first meal of the day',
    demoWorkout: 'I worked out',
    demoWorkoutHint: '+{{n}} for the first workout of the day',
    demoMealDone: 'Done: +{{n}}. Another meal today scores nothing.',
    demoWorkoutDone: 'Done: +{{n}}. Another workout today scores nothing.',
    demoSaysStart: 'My workout is done for today. Yours?',
    demoSaysBehind: 'Still ahead of you.',
    demoSaysAhead: 'You passed me. I am training earlier tomorrow.',
    demoReset: 'Reset the example',

    howTitle: 'How it works',
    howGoalTitle: 'Each with their own goal',
    howGoalText:
      'Lose weight, build muscle, stay where you are or get fitter. The app works out the calories and protein for each person’s day.',
    howLogTitle: 'How logging works',
    howLogText:
      'Search for the food, set the amount and you are done. What you eat often stays in your favourites, and a workout goes in with its type and length.',
    howStakeTitle: 'Playing for dinner',
    howStakeText:
      'Whoever loses pays what the two of you agreed: a dinner, picking the film, a week of dishes. It stays written in the app until the season ends.',

    pointsTitle: 'The points',
    pointsSub: 'The same for both',
    pointsText:
      'Points come from the first meal and the first workout of each day. What you log after that scores nothing, but it counts towards your calorie goal. Weekly challenges, like 3 workouts, earn extra points.',
    pointsPaper: 'How to score',
    pointsMeal: 'First meal of the day',
    pointsWorkout: 'First workout of the day',
    pointsStreak: '{{days}} days in a row',
    pointsMission: 'Weekly challenge',
    pointsMissionValue: '{{min}} to {{max}}',
    pointsWeight: 'Weight scores nothing. The board counts who showed up, not who lost the most.',

    priceTitle: 'What it costs',
    priceSub: 'Using it is free',
    freeName: 'Free',
    freeItems: [
      'The pair, the scoreboard and the season',
      'Calorie and protein goal',
      'Food and workout logging',
      'Weight and weekly challenges',
    ],
    freeNote: 'No time limit, no card.',
    paidName: 'Pair plan',
    paidItems: [
      'Calories from a meal photo',
      'A week of meals',
      'A week of workouts',
      'One pays, both use it',
    ],
    paidNote: 'Not on sale yet. The price shows here before anyone is charged.',

    faqTitle: 'Questions',
    faq: [
      {
        q: 'Can I use it on my own?',
        a: 'Yes. You log, follow your goal and invite someone whenever you like. The invite link shows at the end of sign-up, and whoever gets it creates their own account from it.',
      },
      {
        q: 'What does the other person see?',
        a: 'What you log: the meal with its calories, the workout and the points. Your weight stays with you.',
      },
      {
        q: 'Does it work for building muscle?',
        a: 'Yes. Each person has their own calorie and protein goal, and points come from logging the day, not from weight. Someone losing weight competes on equal terms with someone building muscle.',
      },
      {
        q: 'Do I have to weigh everything I eat?',
        a: 'No. A rough number is enough.',
      },
      {
        q: 'What if I stop halfway?',
        a: 'The season closes on its last day anyway, and the next one starts right after. You can come back whenever you want.',
      },
      {
        q: 'Do I need to install anything?',
        a: 'No. It opens in the browser on your phone or computer.',
      },
    ],

    endTitle: 'Start today',
    endSub: 'You invite someone at the end of sign-up',
    endCta: 'Create my account',

    footerRights: '© 2026 VitalPair',
    footerPrivacy: 'Privacy',
    footerTerms: 'Terms',
    footerContact: 'Contact',
    footerLanguage: 'Language',
  },
  es: {
    navLabel: 'Secciones de la página',
    navHow: 'Cómo funciona',
    navPoints: 'Puntos',
    navPrice: 'Precio',
    navFaq: 'Dudas',
    login: 'Entrar',
    signUp: 'Crear cuenta',

    heroTitle: 'Comida y entrenamiento',
    heroSub: 'con una cena en juego',
    heroText:
      'Tú y otra persona registran comida y entrenamiento durante {{days}} días, cada uno con su propia meta. Cada día registrado suma puntos, y quien tenga menos al final paga lo acordado, como una cena. Esos {{days}} días son la temporada.',
    heroCta: 'Crear cuenta gratis',
    heroHaveAccount: 'Ya tengo cuenta',
    heroFree: 'No pide tarjeta.',

    demoTry: 'Pruébalo',
    demoLabel: 'Ejemplo de marcador',
    demoDay: 'Ejemplo · día {{day}} de {{days}}',
    demoAsk: 'Toca o haz clic en una tarjeta:',
    demoYou: 'Tú',
    demoOther: 'La otra persona',
    demoScore: '{{who}}, {{n}} puntos',
    demoMeal: 'Registré una comida',
    demoMealHint: '+{{n}} por la primera comida del día',
    demoWorkout: 'Entrené',
    demoWorkoutHint: '+{{n}} por el primer entrenamiento del día',
    demoMealDone: 'Hecho: +{{n}}. Otra comida hoy no suma puntos.',
    demoWorkoutDone: 'Hecho: +{{n}}. Otro entrenamiento hoy no suma puntos.',
    demoSaysStart: 'Ya entrené hoy. ¿Y tú?',
    demoSaysBehind: 'Sigo por delante.',
    demoSaysAhead: 'Me pasaste. Mañana entreno más temprano.',
    demoReset: 'Reiniciar el ejemplo',

    howTitle: 'Cómo funciona',
    howGoalTitle: 'Cada uno con su meta',
    howGoalText:
      'Bajar de peso, ganar masa, mantener el peso o ganar resistencia. La app calcula las calorías y la proteína del día de cada persona.',
    howLogTitle: 'Cómo se registra',
    howLogText:
      'Busca el alimento, ajusta la cantidad y listo. Lo que se repite queda en favoritos, y el entrenamiento entra con el tipo y la duración.',
    howStakeTitle: 'Se juega una cena',
    howStakeText:
      'Quien pierda paga lo que acordaron: una cena, elegir la película, los platos de la semana. Queda escrito en la app hasta el fin de la temporada.',

    pointsTitle: 'Los puntos',
    pointsSub: 'Iguales para los dos',
    pointsText:
      'Los puntos vienen de la primera comida y del primer entrenamiento de cada día. Lo que registres después no suma puntos, pero cuenta para tu meta de calorías. Los retos de la semana, como entrenar 3 veces, dan puntos extra.',
    pointsPaper: 'Cómo se suman puntos',
    pointsMeal: '1.ª comida del día',
    pointsWorkout: '1.er entrenamiento del día',
    pointsStreak: '{{days}} días seguidos',
    pointsMission: 'Reto de la semana',
    pointsMissionValue: '{{min}} a {{max}}',
    pointsWeight:
      'El peso no da puntos. El marcador cuenta quién cumplió el día, no quién adelgazó más.',

    priceTitle: 'Cuánto cuesta',
    priceSub: 'Usarla es gratis',
    freeName: 'Gratis',
    freeItems: [
      'La pareja, el marcador y la temporada',
      'Meta de calorías y proteína',
      'Registro de comida y entrenamiento',
      'Peso y retos de la semana',
    ],
    freeNote: 'Sin plazo y sin tarjeta.',
    paidName: 'Plan de pareja',
    paidItems: [
      'Calorías con foto del plato',
      'Menú de la semana',
      'Entrenamiento semanal',
      'Uno paga, los dos lo usan',
    ],
    paidNote: 'Todavía no está a la venta. El precio aparecerá aquí antes de cualquier cobro.',

    faqTitle: 'Dudas',
    faq: [
      {
        q: '¿Puedo usarla solo?',
        a: 'Sí. Registras, sigues tu meta e invitas a alguien cuando quieras. El enlace de invitación aparece al final del registro, y quien lo recibe crea su propia cuenta con él.',
      },
      {
        q: '¿Qué ve la otra persona?',
        a: 'Lo que registras: la comida con sus calorías, el entrenamiento y los puntos. Tu peso queda solo para ti.',
      },
      {
        q: '¿Sirve para ganar masa?',
        a: 'Sí. Cada persona tiene su propia meta de calorías y proteína, y los puntos vienen de registrar el día, no del peso. Quien quiere adelgazar compite de igual a igual con quien quiere ganar masa.',
      },
      {
        q: '¿Tengo que pesar todo lo que como?',
        a: 'No. Un valor aproximado basta.',
      },
      {
        q: '¿Y si lo dejo a la mitad?',
        a: 'La temporada cierra en su último día de todos modos, y la siguiente empieza enseguida. Puedes volver cuando quieras.',
      },
      {
        q: '¿Hay que instalar algo?',
        a: 'No. Se abre en el navegador del móvil o del ordenador.',
      },
    ],

    endTitle: 'Empieza hoy',
    endSub: 'Invitas a alguien al final del registro',
    endCta: 'Crear mi cuenta',

    footerRights: '© 2026 VitalPair',
    footerPrivacy: 'Privacidad',
    footerTerms: 'Términos',
    footerContact: 'Contacto',
    footerLanguage: 'Idioma',
  },
  fr: {
    navLabel: 'Sections de la page',
    navHow: 'Comment ça marche',
    navPoints: 'Points',
    navPrice: 'Prix',
    navFaq: 'Questions',
    login: 'Se connecter',
    signUp: 'Créer un compte',

    heroTitle: 'Repas et séances',
    heroSub: 'avec un dîner en jeu',
    heroText:
      'Vous et une autre personne notez repas et séances pendant {{days}} jours, chacun avec son objectif. Chaque jour noté rapporte des points, et celui qui en a le moins à la fin paie ce qui a été convenu, comme un dîner. Ces {{days}} jours forment la saison.',
    heroCta: 'Créer un compte gratuit',
    heroHaveAccount: 'J’ai déjà un compte',
    heroFree: 'Aucune carte demandée.',

    demoTry: 'Essayez',
    demoLabel: 'Exemple de tableau',
    demoDay: 'Exemple · jour {{day}} sur {{days}}',
    demoAsk: 'Touchez ou cliquez sur une carte :',
    demoYou: 'Vous',
    demoOther: 'L’autre personne',
    demoScore: '{{who}}, {{n}} points',
    demoMeal: 'J’ai noté un repas',
    demoMealHint: '+{{n}} pour le premier repas du jour',
    demoWorkout: 'J’ai fait une séance',
    demoWorkoutHint: '+{{n}} pour la première séance du jour',
    demoMealDone: 'Fait : +{{n}}. Un autre repas aujourd’hui ne rapporte rien.',
    demoWorkoutDone: 'Fait : +{{n}}. Une autre séance aujourd’hui ne rapporte rien.',
    demoSaysStart: 'Ma séance du jour est faite. Et vous ?',
    demoSaysBehind: 'Je suis toujours devant.',
    demoSaysAhead: 'Vous m’avez dépassé. Demain je m’entraîne plus tôt.',
    demoReset: 'Remettre l’exemple à zéro',

    howTitle: 'Comment ça marche',
    howGoalTitle: 'Chacun son objectif',
    howGoalText:
      'Perdre du poids, prendre du muscle, garder son poids ou gagner en endurance. L’app calcule les calories et les protéines du jour de chacun.',
    howLogTitle: 'Comment on note',
    howLogText:
      'Cherchez l’aliment, ajustez la quantité, c’est fait. Ce qui revient souvent reste dans les favoris, et une séance se note avec son type et sa durée.',
    howStakeTitle: 'Un dîner en jeu',
    howStakeText:
      'Celui qui perd paie ce que vous avez convenu : un dîner, le choix du film, la vaisselle de la semaine. C’est écrit dans l’app jusqu’à la fin de la saison.',

    pointsTitle: 'Les points',
    pointsSub: 'Les mêmes pour les deux',
    pointsText:
      'Les points viennent du premier repas et de la première séance de chaque jour. Ce que vous notez ensuite ne rapporte rien, mais compte dans votre objectif de calories. Les défis de la semaine, comme 3 séances, rapportent des points en plus.',
    pointsPaper: 'Comment marquer des points',
    pointsMeal: '1er repas du jour',
    pointsWorkout: '1re séance du jour',
    pointsStreak: '{{days}} jours d’affilée',
    pointsMission: 'Défi de la semaine',
    pointsMissionValue: '{{min}} à {{max}}',
    pointsWeight:
      'Le poids ne rapporte rien. Le tableau compte qui a tenu sa journée, pas qui a le plus maigri.',

    priceTitle: 'Combien ça coûte',
    priceSub: 'L’utiliser est gratuit',
    freeName: 'Gratuit',
    freeItems: [
      'Le duo, le tableau et la saison',
      'Objectif de calories et de protéines',
      'Repas et séances notés',
      'Poids et défis de la semaine',
    ],
    freeNote: 'Sans limite de durée, sans carte.',
    paidName: 'Formule duo',
    paidItems: [
      'Calories par photo du plat',
      'Menus de la semaine',
      'Séances de la semaine',
      'Un paie, les deux en profitent',
    ],
    paidNote: 'Pas encore en vente. Le prix s’affichera ici avant tout paiement.',

    faqTitle: 'Questions',
    faq: [
      {
        q: 'Peut-on l’utiliser seul ?',
        a: 'Oui. Vous notez, suivez votre objectif et invitez quelqu’un quand vous voulez. Le lien d’invitation apparaît à la fin de l’inscription, et la personne qui le reçoit crée son compte avec.',
      },
      {
        q: 'Que voit l’autre personne ?',
        a: 'Ce que vous notez : le repas avec ses calories, la séance et les points. Votre poids reste à vous.',
      },
      {
        q: 'Ça marche pour prendre du muscle ?',
        a: 'Oui. Chacun a son objectif de calories et de protéines, et les points viennent des journées notées, pas du poids. Celui qui veut maigrir joue à égalité avec celui qui veut prendre du muscle.',
      },
      {
        q: 'Faut-il tout peser ?',
        a: 'Non. Une valeur approximative suffit.',
      },
      {
        q: 'Et si j’arrête en cours de route ?',
        a: 'La saison se termine de toute façon à son dernier jour, et la suivante commence juste après. Vous pouvez revenir quand vous voulez.',
      },
      {
        q: 'Faut-il installer quelque chose ?',
        a: 'Non. Ça s’ouvre dans le navigateur du téléphone ou de l’ordinateur.',
      },
    ],

    endTitle: 'Commencez aujourd’hui',
    endSub: 'Vous invitez quelqu’un à la fin de l’inscription',
    endCta: 'Créer mon compte',

    footerRights: '© 2026 VitalPair',
    footerPrivacy: 'Confidentialité',
    footerTerms: 'Conditions',
    footerContact: 'Contact',
    footerLanguage: 'Langue',
  },
}
