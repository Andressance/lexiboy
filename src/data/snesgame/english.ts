import type { SnesGameLang } from './types';
import { YUNA, BRAM, NARR } from './types';

export const english: SnesGameLang = {
  lang: 'eng',
  label: 'English',
  flag: '🇬🇧',
  blurb: 'Un RPG de 16 bits: ayuda a Yuna a despertar la torre de cristal. Practica inglés.',
  steps: [
    {
      kind: 'line',
      scene: 'forest',
      line: {
        ...YUNA,
        text: 'The forest is silent tonight. Where is the tower of crystal?',
        es: 'El bosque está en silencio esta noche. ¿Dónde está la torre de cristal?',
        explanation: '«Is silent» = está en silencio (is = está, silent = silencioso). «Where is…?» = ¿Dónde está…? «The tower of crystal» = la torre de cristal (of = de).',
        keywords: [
          { term: 'forest', meaning: 'bosque' },
          { term: 'silent', meaning: 'silencioso' },
          { term: 'tonight', meaning: 'esta noche' },
          { term: 'tower', meaning: 'torre' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'bridge',
      line: {
        ...BRAM,
        text: 'Wait, traveler! The bridge is broken, and the river is deep.',
        es: '¡Espera, viajero! El puente está roto y el río es profundo.',
        explanation: '«Wait» = espera (imperativo). «Is broken» = está roto. «And» = y. «Deep» = profundo; describe cómo es el río.',
        keywords: [
          { term: 'wait', meaning: 'esperar' },
          { term: 'traveler', meaning: 'viajero' },
          { term: 'bridge', meaning: 'puente' },
          { term: 'broken', meaning: 'roto' },
          { term: 'river', meaning: 'río' },
          { term: 'deep', meaning: 'profundo' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'bridge',
      line: {
        ...NARR,
        text: 'A cold wind blows from the tower. The old guardian looks at the sky.',
        es: 'Un viento frío sopla desde la torre. El viejo guardián mira el cielo.',
        explanation: '«Blows from» = sopla desde. Los verbos en presente llevan -s con he/she/it: blows (sopla), looks (mira). «Sky» = cielo.',
        keywords: [
          { term: 'wind', meaning: 'viento' },
          { term: 'cold', meaning: 'frío' },
          { term: 'guardian', meaning: 'guardián' },
          { term: 'sky', meaning: 'cielo' },
        ],
      },
    },
    {
      kind: 'choice',
      scene: 'bridge',
      choice: {
        prompt: {
          ...BRAM,
          text: 'Will you help me fix the bridge? We need three stones of light.',
          es: '¿Me ayudarás a arreglar el puente? Necesitamos tres piedras de luz.',
          explanation: '«Will you…?» = ¿harás…? (futuro usado para pedir ayuda). «Help me fix» = ayudarme a arreglar. «We need» = necesitamos.',
          keywords: [
            { term: 'will you', meaning: '¿harás…?' },
            { term: 'fix', meaning: 'arreglar' },
            { term: 'need', meaning: 'necesitar' },
            { term: 'stones', meaning: 'piedras' },
            { term: 'light', meaning: 'luz' },
          ],
        },
        options: [
          {
            label: 'Yes! Where are the stones?',
            es: '¡Sí! ¿Dónde están las piedras?',
            reply: {
              ...BRAM,
              text: 'They are in the cave under the tower. Take this lamp.',
              es: 'Están en la cueva bajo la torre. Toma esta lámpara.',
              explanation: '«They are» = están (they = ellas). «Under» = debajo de / bajo. «Take» = toma (imperativo).',
              keywords: [
                { term: 'cave', meaning: 'cueva' },
                { term: 'under', meaning: 'debajo de' },
                { term: 'take', meaning: 'tomar' },
                { term: 'lamp', meaning: 'lámpara' },
              ],
            },
          },
          {
            label: 'Not now. I am tired.',
            es: 'Ahora no. Estoy cansado.',
            reply: {
              ...BRAM,
              text: 'Rest here, friend. I will wait for you.',
              es: 'Descansa aquí, amigo. Te esperaré.',
              explanation: '«Rest» = descansa (imperativo). «I will wait for you» = te esperaré (will + verbo = futuro).',
              keywords: [
                { term: 'rest', meaning: 'descansar' },
                { term: 'friend', meaning: 'amigo' },
                { term: 'wait for', meaning: 'esperar a' },
              ],
            },
          },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'cave',
      line: {
        ...YUNA,
        text: 'Thank you, Bram. I have the three stones. Let’s go!',
        es: 'Gracias, Bram. Tengo las tres piedras. ¡Vamos!',
        explanation: '«I have» = tengo. «Let’s go!» = ¡vamos! (let us = déjanos; se usa para proponer algo).',
        keywords: [
          { term: 'thank you', meaning: 'gracias' },
          { term: 'stones', meaning: 'piedras' },
          { term: 'have', meaning: 'tener' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'tower',
      line: {
        ...NARR,
        text: 'The crystal tower shines again. The forest is safe. Good luck on your journey!',
        es: 'La torre de cristal vuelve a brillar. El bosque está a salvo. ¡Buena suerte en tu viaje!',
        explanation: '«Shines again» = brilla de nuevo. «Is safe» = está a salvo (safe = seguro). «Good luck» = buena suerte. «Journey» = viaje.',
        keywords: [
          { term: 'shines', meaning: 'brilla' },
          { term: 'again', meaning: 'otra vez' },
          { term: 'safe', meaning: 'a salvo / seguro' },
          { term: 'good luck', meaning: 'buena suerte' },
          { term: 'journey', meaning: 'viaje' },
        ],
      },
    },
  ],
  ending: { title: 'The End', text: '¡Has despertado la torre de cristal! Repasa las palabras nuevas en Vocabulario.' },
};
