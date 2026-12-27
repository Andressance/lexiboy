import type { SnesGameLang } from './types';
import { YUNA, BRAM, NARR } from './types';

export const french: SnesGameLang = {
  lang: 'fra',
  label: 'Français',
  flag: '🇫🇷',
  blurb: 'Un RPG de 16 bits: ayuda a Yuna a despertar la torre de cristal. Practica francés.',
  steps: [
    {
      kind: 'line',
      scene: 'forest',
      line: {
        ...YUNA,
        text: 'La forêt est silencieuse cette nuit. Où est la tour de cristal ?',
        es: 'El bosque está en silencio esta noche. ¿Dónde está la torre de cristal?',
        explanation: '«La forêt» = el bosque. «Est silencieuse» = está en silencio (est = es/está). «Cette nuit» = esta noche. «Où est… ?» = ¿Dónde está…?',
        keywords: [
          { term: 'forêt', meaning: 'bosque' },
          { term: 'silencieuse', meaning: 'silenciosa' },
          { term: 'cette nuit', meaning: 'esta noche' },
          { term: 'tour', meaning: 'torre' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'bridge',
      line: {
        ...BRAM,
        text: 'Attends, voyageur ! Le pont est cassé et la rivière est profonde.',
        es: '¡Espera, viajero! El puente está roto y el río es profundo.',
        explanation: '«Attends» = espera (imperativo). «Le pont» = el puente. «Cassé» = roto. «La rivière» = el río. «Profonde» = profunda.',
        keywords: [
          { term: 'attends', meaning: 'espera' },
          { term: 'voyageur', meaning: 'viajero' },
          { term: 'pont', meaning: 'puente' },
          { term: 'cassé', meaning: 'roto' },
          { term: 'rivière', meaning: 'río' },
          { term: 'profonde', meaning: 'profunda' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'bridge',
      line: {
        ...NARR,
        text: 'Un vent froid souffle de la tour. Le vieux gardien regarde le ciel.',
        es: 'Un viento frío sopla desde la torre. El viejo guardián mira el cielo.',
        explanation: '«Un vent froid» = un viento frío. «Souffle de» = sopla desde. «Le vieux gardien» = el viejo guardián. «Regarde le ciel» = mira el cielo.',
        keywords: [
          { term: 'vent', meaning: 'viento' },
          { term: 'froid', meaning: 'frío' },
          { term: 'gardien', meaning: 'guardián' },
          { term: 'ciel', meaning: 'cielo' },
        ],
      },
    },
    {
      kind: 'choice',
      scene: 'bridge',
      choice: {
        prompt: {
          ...BRAM,
          text: 'Veux-tu m’aider à réparer le pont ? Nous avons besoin de trois pierres de lumière.',
          es: '¿Quieres ayudarme a arreglar el puente? Necesitamos tres piedras de luz.',
          explanation: '«Veux-tu… ?» = ¿quieres…? «M’aider à réparer» = ayudarme a arreglar. «Nous avons besoin de» = necesitamos. «Pierres de lumière» = piedras de luz.',
          keywords: [
            { term: 'veux', meaning: 'quiero / quieres' },
            { term: 'aider', meaning: 'ayudar' },
            { term: 'réparer', meaning: 'arreglar' },
            { term: 'avons besoin de', meaning: 'necesitamos' },
            { term: 'pierres', meaning: 'piedras' },
            { term: 'lumière', meaning: 'luz' },
          ],
        },
        options: [
          {
            label: 'Oui ! Où sont les pierres ?',
            es: '¡Sí! ¿Dónde están las piedras?',
            reply: {
              ...BRAM,
              text: 'Elles sont dans la grotte sous la tour. Prends cette lampe.',
              es: 'Están en la cueva bajo la torre. Toma esta lámpara.',
              explanation: '«Elles sont» = están (ellas). «Dans la grotte» = en la cueva. «Sous la tour» = bajo la torre. «Prends» = toma (imperativo).',
              keywords: [
                { term: 'grotte', meaning: 'cueva' },
                { term: 'sous', meaning: 'bajo' },
                { term: 'prends', meaning: 'toma' },
                { term: 'lampe', meaning: 'lámpara' },
              ],
            },
          },
          {
            label: 'Pas maintenant. Je suis fatigué.',
            es: 'Ahora no. Estoy cansado.',
            reply: {
              ...BRAM,
              text: 'Repose-toi ici, mon ami. Je t’attendrai.',
              es: 'Descansa aquí, amigo mío. Te esperaré.',
              explanation: '«Repose-toi» = descansa (pronombre reflexivo). «Ici» = aquí. «Mon ami» = amigo mío. «Je t’attendrai» = te esperaré (futuro).',
              keywords: [
                { term: 'repose-toi', meaning: 'descansa' },
                { term: 'ami', meaning: 'amigo' },
                { term: 'attendrai', meaning: 'esperaré' },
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
        text: 'Merci, Bram. J’ai les trois pierres. Allons-y !',
        es: 'Gracias, Bram. Tengo las tres piedras. ¡Vamos!',
        explanation: '«Merci» = gracias. «J’ai» = tengo (avoir). «Allons-y !» = ¡vamos!',
        keywords: [
          { term: 'merci', meaning: 'gracias' },
          { term: 'avons', meaning: 'tenemos' },
          { term: 'allons', meaning: 'vamos' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'tower',
      line: {
        ...NARR,
        text: 'La tour de cristal brille de nouveau. La forêt est en sécurité. Bonne chance dans ton voyage !',
        es: 'La torre de cristal brilla de nuevo. El bosque está a salvo. ¡Buena suerte en tu viaje!',
        explanation: '«Brille de nouveau» = brilla de nuevo. «En sécurité» = a salvo. «Bonne chance» = buena suerte. «Voyage» = viaje.',
        keywords: [
          { term: 'brille', meaning: 'brilla' },
          { term: 'de nouveau', meaning: 'de nuevo' },
          { term: 'bonne chance', meaning: 'buena suerte' },
          { term: 'voyage', meaning: 'viaje' },
        ],
      },
    },
  ],
  ending: { title: 'Fin', text: '¡Has despertado la torre de cristal! Repasa las palabras nuevas en Vocabulario.' },
};
