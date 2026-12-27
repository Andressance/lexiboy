import type { MiniGameLang } from './types';
import { MARTA, EMMA, LEO, NARR } from './types';

export const german: MiniGameLang = {
  lang: 'deu',
  label: 'Deutsch (alemán)',
  flag: '🇩🇪',
  blurb: 'Una noche de tormenta en el pueblo de Puerto Alba. Ayuda a Leo, el farero, y practica alemán.',
  steps: [
    {
      kind: 'line',
      scene: 'inn',
      line: {
        ...MARTA,
        text: 'Willkommen in Puerto Alba, Reisender! Die Nacht ist kalt.',
        es: '¡Bienvenido a Puerto Alba, viajero! La noche es fría.',
        explanation:
          '«Willkommen in…» = bienvenido a…. «Reisender» = viajero. «Die Nacht» = la noche (femenino). «Ist» = es o está, y «kalt» = frío o fría.',
        keywords: [
          { term: 'willkommen', meaning: 'bienvenido/a' },
          { term: 'Reisender', meaning: 'viajero' },
          { term: 'Nacht', meaning: 'noche' },
          { term: 'kalt', meaning: 'frío / fría' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'inn',
      line: {
        ...MARTA,
        text: 'Möchten Sie ein Zimmer? Es kostet nur fünf Münzen.',
        es: '¿Desea una habitación? Solo cuesta cinco monedas.',
        explanation:
          '«Möchten Sie…?» = ¿desea usted…? (fórmula cortés). «Ein Zimmer» = una habitación. «Es kostet» = cuesta. «Nur» = solo o solamente, y «Münzen» = monedas.',
        keywords: [
          { term: 'möchten', meaning: 'desear (cortés)' },
          { term: 'Zimmer', meaning: 'habitación' },
          { term: 'kostet', meaning: 'cuesta' },
          { term: 'nur', meaning: 'solo / solamente' },
          { term: 'Münzen', meaning: 'monedas' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'inn',
      line: {
        ...EMMA,
        text: 'Ja, bitte. Ich brauche auch eine Karte von der Insel.',
        es: 'Sí, por favor. También necesito un mapa de la isla.',
        explanation:
          '«Ja, bitte» = sí, por favor. «Ich brauche» = necesito. «Auch» = también. «Eine Karte von der Insel» = un mapa de la isla: «von» = de.',
        keywords: [
          { term: 'bitte', meaning: 'por favor' },
          { term: 'brauche', meaning: 'necesito' },
          { term: 'auch', meaning: 'también' },
          { term: 'Karte', meaning: 'mapa' },
          { term: 'Insel', meaning: 'isla' },
        ],
      },
    },
    {
      kind: 'choice',
      scene: 'inn',
      choice: {
        prompt: {
          ...MARTA,
          text: 'Der Leuchtturmwärter sucht Hilfe. Wirst du mit ihm sprechen?',
          es: 'El guardián del faro busca ayuda. ¿Hablarás con él?',
          explanation:
            '«Der Leuchtturmwärter» = el guardián del faro (palabra compuesta: Leuchtturm + Wärter). «Sucht» = busca. «Wirst … sprechen» forma el futuro: hablarás. «Mit ihm» = con él.',
          keywords: [
            { term: 'Leuchtturm', meaning: 'faro' },
            { term: 'Wärter', meaning: 'guardián / vigilante' },
            { term: 'sucht', meaning: 'busca' },
            { term: 'Hilfe', meaning: 'ayuda' },
          ],
        },
        options: [
          {
            label: 'Natürlich! Wo ist der Leuchtturm?',
            es: '¡Por supuesto! ¿Dónde está el faro?',
            reply: {
              ...MARTA,
              text: 'Folge der Straße zum Meer. Du wirst ihn sehen.',
              es: 'Sigue la calle hacia el mar. Lo verás.',
              explanation:
                '«Folge» = sigue (imperativo). «Zum Meer» = hacia el mar (zu + dem). «Du wirst … sehen» = lo verás: el verbo «sehen» va al final.',
              keywords: [
                { term: 'natürlich', meaning: 'por supuesto' },
                { term: 'wo', meaning: 'dónde' },
                { term: 'Folge', meaning: 'sigue' },
                { term: 'Meer', meaning: 'mar' },
              ],
            },
          },
          {
            label: 'Jetzt nicht. Ich bin sehr müde.',
            es: 'Ahora no. Estoy muy cansado.',
            reply: {
              ...MARTA,
              text: 'Ruh dich zuerst aus. Das Licht wird auf dich warten.',
              es: 'Descansa primero. La luz te esperará.',
              explanation:
                '«Ruh dich aus» = descansa (verbo reflexivo separable). «Zuerst» = primero. «Wird … warten» = esperará. «Auf dich» = por ti / a ti.',
              keywords: [
                { term: 'jetzt', meaning: 'ahora' },
                { term: 'ich bin', meaning: 'soy / estoy' },
                { term: 'sehr', meaning: 'muy' },
                { term: 'müde', meaning: 'cansado/a' },
                { term: 'Licht', meaning: 'luz' },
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
        text: 'Hallo, mein Freund! Ich heiße Leo. Ich bin der Wärter des Leuchtturms.',
        es: '¡Hola, amigo! Me llamo Leo. Soy el guardián del faro.',
        explanation:
          '«Ich heiße…» = me llamo…. «Ich bin» = soy o estoy. «Mein Freund» = amigo mío. «Des Leuchtturms» = del faro (genitivo, equivale a «de + el»).',
        keywords: [
          { term: 'mein Freund', meaning: 'amigo mío' },
          { term: 'ich heiße', meaning: 'me llamo' },
          { term: 'ich bin', meaning: 'soy / estoy' },
          { term: 'Leuchtturm', meaning: 'faro' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'sea',
      line: {
        ...LEO,
        text: 'Ein großer Sturm kommt, und die Lampe ist kaputt.',
        es: 'Llega una gran tormenta y la lámpara está rota.',
        explanation:
          '«Ein großer Sturm» = una gran tormenta. «Kommt» = viene o llega. «Und» = y. «Die Lampe ist kaputt» = la lámpara está rota.',
        keywords: [
          { term: 'groß', meaning: 'grande' },
          { term: 'Sturm', meaning: 'tormenta' },
          { term: 'kommt', meaning: 'viene / llega' },
          { term: 'Lampe', meaning: 'lámpara' },
          { term: 'kaputt', meaning: 'roto / rota' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'sea',
      line: {
        ...EMMA,
        text: 'Keine Sorge. Ich kann dir heute Nacht helfen.',
        es: 'No te preocupes. Puedo ayudarte esta noche.',
        explanation:
          '«Keine Sorge» = no te preocupes (literalmente: ninguna preocupación). «Ich kann … helfen» = puedo ayudar: el verbo «helfen» va al final. «Heute Nacht» = esta noche.',
        keywords: [
          { term: 'keine Sorge', meaning: 'no te preocupes' },
          { term: 'kann', meaning: 'puedo / puede' },
          { term: 'helfen', meaning: 'ayudar' },
          { term: 'heute Nacht', meaning: 'esta noche' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'lighthouse',
      line: {
        ...LEO,
        text: 'Vielen Dank! Das Meer wird wieder sicher sein.',
        es: '¡Muchas gracias! El mar volverá a estar seguro.',
        explanation:
          '«Vielen Dank» = muchas gracias. «Wird … sein» = será o estará (futuro con «werden»). «Wieder» = otra vez o de nuevo. «Sicher» = seguro.',
        keywords: [
          { term: 'vielen Dank', meaning: 'muchas gracias' },
          { term: 'wieder', meaning: 'otra vez / de nuevo' },
          { term: 'sicher', meaning: 'seguro / segura' },
          { term: 'wird', meaning: 'será / va a (futuro)' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'lighthouse',
      line: {
        ...NARR,
        text: 'Das Licht leuchtet über das Meer. Gute Nacht und viel Glück!',
        es: 'La luz brilla sobre el mar. ¡Buenas noches y buena suerte!',
        explanation:
          '«Leuchtet» = brilla o ilumina. «Über das Meer» = sobre el mar. «Gute Nacht» = buenas noches, y «viel Glück» = buena suerte (literalmente: mucha suerte).',
        keywords: [
          { term: 'leuchtet', meaning: 'brilla / ilumina' },
          { term: 'über', meaning: 'sobre' },
          { term: 'gute Nacht', meaning: 'buenas noches' },
          { term: 'viel Glück', meaning: 'buena suerte' },
        ],
      },
    },
  ],
  ending: { title: 'Ende!', text: 'Has ayudado a Leo y el faro vuelve a brillar. Repasa tus palabras en Vocabulario.' },
};
