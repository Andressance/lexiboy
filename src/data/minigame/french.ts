import type { MiniGameLang } from './types';
import { MARTA, EMMA, LEO, NARR } from './types';

export const french: MiniGameLang = {
  lang: 'fra',
  label: 'Français (francés)',
  flag: '🇫🇷',
  blurb: 'Una noche de tormenta en el pueblo de Puerto Alba. Ayuda a Leo, el farero, y practica francés.',
  steps: [
    {
      kind: 'line',
      scene: 'inn',
      line: {
        ...MARTA,
        text: 'Bienvenue à Puerto Alba, voyageur ! La nuit est froide.',
        es: '¡Bienvenido a Puerto Alba, viajero! La noche es fría.',
        explanation:
          '«Bienvenue à…» = bienvenido a…. «Voyageur» = viajero. «La nuit» = la noche (femenino). «Est» = es o está, y «froide» es fría en femenino; concuerda con «la nuit».',
        keywords: [
          { term: 'bienvenue', meaning: 'bienvenido/a' },
          { term: 'voyageur', meaning: 'viajero' },
          { term: 'nuit', meaning: 'noche' },
          { term: 'froide', meaning: 'fría' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'inn',
      line: {
        ...MARTA,
        text: 'Voulez-vous une chambre ? Elle coûte seulement cinq pièces.',
        es: '¿Quiere una habitación? Solo cuesta cinco monedas.',
        explanation:
          '«Voulez-vous…?» = ¿quiere usted…? (pregunta con inversión del sujeto, muy habitual en francés). «Une chambre» = una habitación. «Elle coûte» = ella cuesta; «elle» sustituye a «la chambre». «Seulement» = solamente.',
        keywords: [
          { term: 'voulez-vous', meaning: '¿quiere usted?' },
          { term: 'chambre', meaning: 'habitación' },
          { term: 'coûte', meaning: 'cuesta' },
          { term: 'seulement', meaning: 'solamente' },
          { term: 'pièces', meaning: 'monedas' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'inn',
      line: {
        ...EMMA,
        text: "Oui, s'il vous plaît. J'ai aussi besoin d'une carte de l'île.",
        es: 'Sí, por favor. También necesito un mapa de la isla.',
        explanation:
          '«S\'il vous plaît» = por favor (formal). «J\'ai besoin de…» = necesito…. «Aussi» = también. «Une carte de l\'île» = un mapa de la isla.',
        keywords: [
          { term: "s'il vous plaît", meaning: 'por favor' },
          { term: "j'ai besoin", meaning: 'necesito' },
          { term: 'aussi', meaning: 'también' },
          { term: 'carte', meaning: 'mapa' },
          { term: 'île', meaning: 'isla' },
        ],
      },
    },
    {
      kind: 'choice',
      scene: 'inn',
      choice: {
        prompt: {
          ...MARTA,
          text: "Le gardien du phare cherche de l'aide. Voulez-vous lui parler ?",
          es: 'El guardián del faro busca ayuda. ¿Quiere hablar con él?',
          explanation:
            '«Le gardien du phare» = el guardián del faro. «Cherche» = busca. «De l\'aide» = ayuda (partitivo). «Lui parler» = hablarle: el pronombre «lui» va delante del verbo.',
          keywords: [
            { term: 'gardien', meaning: 'guardián' },
            { term: 'phare', meaning: 'faro' },
            { term: 'cherche', meaning: 'busca' },
            { term: 'aide', meaning: 'ayuda' },
          ],
        },
        options: [
          {
            label: "Bien sûr ! Où est le phare ?",
            es: '¡Por supuesto! ¿Dónde está el faro?',
            reply: {
              ...MARTA,
              text: 'Suivez la route vers la mer. Vous le verrez.',
              es: 'Siga el camino hacia el mar. Lo verá.',
              explanation:
                '«Suivez» = siga (imperativo formal). «Vers la mer» = hacia el mar. «Vous le verrez» = lo verá: «le» es el objeto directo y «verrez» es futuro.',
              keywords: [
                { term: 'bien sûr', meaning: 'por supuesto' },
                { term: 'où', meaning: 'dónde' },
                { term: 'suivez', meaning: 'siga' },
                { term: 'mer', meaning: 'mar' },
              ],
            },
          },
          {
            label: 'Pas maintenant. Je suis très fatigué.',
            es: 'Ahora no. Estoy muy cansado.',
            reply: {
              ...MARTA,
              text: "Reposez-vous d'abord. La lumière vous attendra.",
              es: 'Descanse primero. La luz lo esperará.',
              explanation:
                '«Reposez-vous» = descanse (imperativo con pronombre reflexivo). «D\'abord» = primero. «Attendra» es futuro de «attendre» (esperar).',
              keywords: [
                { term: 'maintenant', meaning: 'ahora' },
                { term: 'je suis', meaning: 'soy / estoy' },
                { term: 'très', meaning: 'muy' },
                { term: 'fatigué', meaning: 'cansado' },
                { term: 'lumière', meaning: 'luz' },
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
        text: "Bonjour, mon ami ! Je m'appelle Léo. Je suis le gardien du phare.",
        es: '¡Hola, amigo! Me llamo Leo. Soy el guardián del faro.',
        explanation:
          '«Je m\'appelle…» = me llamo…. «Je suis» = soy o estoy. «Mon ami» = amigo mío. «Le gardien du phare» = el guardián del faro («du» = de + le).',
        keywords: [
          { term: 'bonjour', meaning: 'hola / buenos días' },
          { term: 'ami', meaning: 'amigo' },
          { term: "je m'appelle", meaning: 'me llamo' },
          { term: 'je suis', meaning: 'soy / estoy' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'sea',
      line: {
        ...LEO,
        text: 'Une grande tempête arrive, et la lampe est cassée.',
        es: 'Llega una gran tormenta y la lámpara está rota.',
        explanation:
          '«Une grande tempête» = una gran tormenta. «Arrive» = llega. «Et» = y. «La lampe est cassée» = la lámpara está rota: «cassée» concuerda en femenino con «lampe».',
        keywords: [
          { term: 'grande', meaning: 'grande' },
          { term: 'tempête', meaning: 'tormenta' },
          { term: 'arrive', meaning: 'llega' },
          { term: 'lampe', meaning: 'lámpara' },
          { term: 'cassée', meaning: 'rota' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'sea',
      line: {
        ...EMMA,
        text: 'Ne vous inquiétez pas. Je peux vous aider cette nuit.',
        es: 'No se preocupe. Puedo ayudarle esta noche.',
        explanation:
          '«Ne … pas» rodea al verbo para negar: «Ne vous inquiétez pas» = no se preocupe. «Je peux» = puedo, y va seguido del infinitivo «aider» (ayudar). «Cette nuit» = esta noche.',
        keywords: [
          { term: 'ne vous inquiétez pas', meaning: 'no se preocupe' },
          { term: 'je peux', meaning: 'puedo' },
          { term: 'aider', meaning: 'ayudar' },
          { term: 'cette nuit', meaning: 'esta noche' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'lighthouse',
      line: {
        ...LEO,
        text: 'Merci beaucoup ! La mer sera de nouveau sûre.',
        es: '¡Muchas gracias! El mar volverá a estar seguro.',
        explanation:
          '«Merci beaucoup» = muchas gracias. «Sera» es el futuro de «être»: será o estará. «De nouveau» = de nuevo, y «sûre» = segura.',
        keywords: [
          { term: 'merci beaucoup', meaning: 'muchas gracias' },
          { term: 'sera', meaning: 'será / estará' },
          { term: 'de nouveau', meaning: 'de nuevo' },
          { term: 'sûre', meaning: 'segura' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'lighthouse',
      line: {
        ...NARR,
        text: 'La lumière brille sur la mer. Bonne nuit et bonne chance !',
        es: 'La luz brilla sobre el mar. ¡Buenas noches y buena suerte!',
        explanation:
          '«Brille» = brilla (verbo «briller»). «Sur la mer» = sobre el mar. «Bonne nuit» = buenas noches, y «bonne chance» = buena suerte.',
        keywords: [
          { term: 'brille', meaning: 'brilla' },
          { term: 'sur', meaning: 'sobre' },
          { term: 'bonne nuit', meaning: 'buenas noches' },
          { term: 'bonne chance', meaning: 'buena suerte' },
        ],
      },
    },
  ],
  ending: { title: 'Fin !', text: 'Has ayudado a Leo y el faro vuelve a brillar. Repasa tus palabras en Vocabulario.' },
};
