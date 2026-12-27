import type { MiniGameLang } from './types';
import { MARTA, EMMA, LEO, NARR } from './types';

export const english: MiniGameLang = {
  lang: 'eng',
  label: 'English',
  flag: '🇬🇧',
  blurb: 'Una noche de tormenta en el pueblo de Puerto Alba. Ayuda a Leo, el farero, y practica inglés.',
  steps: [
    {
      kind: 'line',
      scene: 'inn',
      line: {
        ...MARTA,
        text: 'Welcome to Puerto Alba, traveler! The night is cold.',
        es: '¡Bienvenido a Puerto Alba, viajero! La noche es fría.',
        explanation:
          '«Welcome to…» es una bienvenida hecha: «Bienvenido a…». «Traveler» es viajero. El verbo «is» significa es o está, y aquí describe cómo está la noche: fría.',
        keywords: [
          { term: 'welcome', meaning: 'bienvenido/a' },
          { term: 'traveler', meaning: 'viajero' },
          { term: 'night', meaning: 'noche' },
          { term: 'cold', meaning: 'frío / fría' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'inn',
      line: {
        ...MARTA,
        text: 'Do you want a room? It is only five coins.',
        es: '¿Quieres una habitación? Solo cuesta cinco monedas.',
        explanation:
          'La pregunta empieza por «Do you want…?» = «¿Quieres…?». «It is» (es / está) se usa para el precio: «cuesta». «Only» es solo o solamente, y «coins» es el plural de «coin» (moneda).',
        keywords: [
          { term: 'want', meaning: 'querer' },
          { term: 'room', meaning: 'habitación' },
          { term: 'only', meaning: 'solo / solamente' },
          { term: 'coins', meaning: 'monedas' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'inn',
      line: {
        ...EMMA,
        text: 'Yes, please. I also need a map of the island.',
        es: 'Sí, por favor. También necesito un mapa de la isla.',
        explanation:
          '«Yes, please» es la respuesta cortés: sí, por favor. «Also» significa también. «I need» es necesito. La preposición «of» indica pertenencia, como la «de» española: «a map of the island» = un mapa de la isla.',
        keywords: [
          { term: 'please', meaning: 'por favor' },
          { term: 'also', meaning: 'también' },
          { term: 'need', meaning: 'necesitar' },
          { term: 'map', meaning: 'mapa' },
          { term: 'island', meaning: 'isla' },
        ],
      },
    },
    {
      kind: 'choice',
      scene: 'inn',
      choice: {
        prompt: {
          ...MARTA,
          text: 'The lighthouse keeper is looking for help. Will you talk to him?',
          es: 'El guardián del faro busca ayuda. ¿Hablarás con él?',
          explanation:
            '«Lighthouse keeper» es una palabra compuesta: lighthouse (faro) + keeper (guardián). «Is looking for» es «está buscando» (presente continuo). «Will you…?» forma el futuro en preguntas: ¿harás…?',
          keywords: [
            { term: 'lighthouse', meaning: 'faro' },
            { term: 'keeper', meaning: 'guardián' },
            { term: 'help', meaning: 'ayuda' },
            { term: 'looking for', meaning: 'buscando' },
          ],
        },
        options: [
          {
            label: 'Of course! Where is the lighthouse?',
            es: '¡Por supuesto! ¿Dónde está el faro?',
            reply: {
              ...MARTA,
              text: 'Follow the road to the sea. You will see it.',
              es: 'Sigue el camino hacia el mar. Lo verás.',
              explanation:
                '«Follow» es un imperativo: sigue. «Will see» es futuro: verás. «It» sustituye a «the lighthouse» para no repetir la palabra.',
              keywords: [
                { term: 'of course', meaning: 'por supuesto' },
                { term: 'follow', meaning: 'seguir' },
                { term: 'road', meaning: 'camino' },
                { term: 'sea', meaning: 'mar' },
              ],
            },
          },
          {
            label: 'Not now. I am very tired.',
            es: 'Ahora no. Estoy muy cansado.',
            reply: {
              ...MARTA,
              text: 'Rest first. The light will wait for you.',
              es: 'Descansa primero. La luz te esperará.',
              explanation:
                '«Rest first» = descansa primero (imperativo + adverbio). «Will wait for you» es futuro con «will»: esperará por ti / te esperará.',
              keywords: [
                { term: 'rest', meaning: 'descansar' },
                { term: 'tired', meaning: 'cansado/a' },
                { term: 'light', meaning: 'luz' },
                { term: 'wait for', meaning: 'esperar a' },
              ],
            },
          },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'sea',
      line: {
        ...LEO,
        text: 'Hello, friend! My name is Leo. I am the keeper of the lighthouse.',
        es: '¡Hola, amigo! Me llamo Leo. Soy el guardián del faro.',
        explanation:
          'Para presentarte: «My name is…» = me llamo… o mi nombre es…. «I am» significa soy o estoy; aquí es soy. «The keeper of the lighthouse» usa «of» para decir «el guardián del faro».',
        keywords: [
          { term: 'friend', meaning: 'amigo' },
          { term: 'my name is', meaning: 'me llamo' },
          { term: 'i am', meaning: 'soy / estoy' },
          { term: 'keeper', meaning: 'guardián' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'sea',
      line: {
        ...LEO,
        text: 'A big storm is coming, and the lamp is broken.',
        es: 'Se acerca una gran tormenta y la lámpara está rota.',
        explanation:
          '«Is coming» es presente continuo: está llegando o se acerca. «Big» es grande. «Storm» es tormenta. «Broken» es roto o rota: describe la lámpara. La conjunción «and» es y.',
        keywords: [
          { term: 'big', meaning: 'grande' },
          { term: 'storm', meaning: 'tormenta' },
          { term: 'is coming', meaning: 'se acerca / está llegando' },
          { term: 'lamp', meaning: 'lámpara' },
          { term: 'broken', meaning: 'roto / rota' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'sea',
      line: {
        ...EMMA,
        text: "Don't worry. I can help you tonight.",
        es: 'No te preocupes. Puedo ayudarte esta noche.',
        explanation:
          '«Don\'t worry» es un imperativo negativo: no te preocupes. «Can» es poder: «I can help» = puedo ayudar. «Tonight» significa esta noche.',
        keywords: [
          { term: 'worry', meaning: 'preocuparse' },
          { term: 'can', meaning: 'poder' },
          { term: 'help', meaning: 'ayudar' },
          { term: 'tonight', meaning: 'esta noche' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'lighthouse',
      line: {
        ...LEO,
        text: 'Thank you so much! The sea will be safe again.',
        es: '¡Muchísimas gracias! El mar volverá a estar seguro.',
        explanation:
          '«Thank you so much» es «muchísimas gracias» (so much = tanto). «Will be» es futuro: será o estará. «Safe» es seguro, y «again» es otra vez o de nuevo.',
        keywords: [
          { term: 'thank you so much', meaning: 'muchísimas gracias' },
          { term: 'safe', meaning: 'seguro / segura' },
          { term: 'again', meaning: 'otra vez' },
          { term: 'will be', meaning: 'será / estará' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'lighthouse',
      line: {
        ...NARR,
        text: 'The light shines over the sea. Good night, and good luck!',
        es: 'La luz brilla sobre el mar. ¡Buenas noches y buena suerte!',
        explanation:
          '«Shines» viene de «shine» (brillar); con -s porque «the light» es tercera persona del singular. «Over» es sobre o por encima de. «Good luck» es buena suerte.',
        keywords: [
          { term: 'shines', meaning: 'brilla' },
          { term: 'over', meaning: 'sobre / por encima de' },
          { term: 'good night', meaning: 'buenas noches' },
          { term: 'good luck', meaning: 'buena suerte' },
        ],
      },
    },
  ],
  ending: { title: '¡Fin!', text: 'Has ayudado a Leo y el faro vuelve a brillar. Repasa tus palabras en Vocabulario.' },
};
