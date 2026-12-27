import type { SnesGameLang } from './types';
import { YUNA, BRAM, NARR } from './types';

export const german: SnesGameLang = {
  lang: 'deu',
  label: 'Deutsch',
  flag: '🇩🇪',
  blurb: 'Un RPG de 16 bits: ayuda a Yuna a despertar la torre de cristal. Practica alemán.',
  steps: [
    {
      kind: 'line',
      scene: 'forest',
      line: {
        ...YUNA,
        text: 'Der Wald ist heute Nacht still. Wo ist der Kristallturm?',
        es: 'El bosque está en silencio esta noche. ¿Dónde está la torre de cristal?',
        explanation: '«Der Wald» = el bosque. «Ist still» = está en silencio (ist = es/está). «Heute Nacht» = esta noche. «Wo ist…?» = ¿Dónde está…?',
        keywords: [
          { term: 'wald', meaning: 'bosque' },
          { term: 'still', meaning: 'silencioso' },
          { term: 'heute nacht', meaning: 'esta noche' },
          { term: 'wo', meaning: 'dónde' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'bridge',
      line: {
        ...BRAM,
        text: 'Warte, Reisender! Die Brücke ist kaputt und der Fluss ist tief.',
        es: '¡Espera, viajero! El puente está roto y el río es profundo.',
        explanation: '«Warte» = espera (imperativo). «Die Brücke» = el puente. «Kaputt» = roto. «Der Fluss» = el río. «Tief» = profundo.',
        keywords: [
          { term: 'warte', meaning: 'espera' },
          { term: 'brücke', meaning: 'puente' },
          { term: 'kaputt', meaning: 'roto' },
          { term: 'fluss', meaning: 'río' },
          { term: 'tief', meaning: 'profundo' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'bridge',
      line: {
        ...NARR,
        text: 'Ein kalter Wind weht vom Turm. Der alte Wächter schaut zum Himmel.',
        es: 'Un viento frío sopla desde la torre. El viejo guardián mira el cielo.',
        explanation: '«Ein kalter Wind» = un viento frío. «Weht vom Turm» = sopla desde la torre. «Der alte Wächter» = el viejo guardián. «Zum Himmel» = al cielo.',
        keywords: [
          { term: 'wind', meaning: 'viento' },
          { term: 'kalt', meaning: 'frío' },
          { term: 'turm', meaning: 'torre' },
          { term: 'himmel', meaning: 'cielo' },
        ],
      },
    },
    {
      kind: 'choice',
      scene: 'bridge',
      choice: {
        prompt: {
          ...BRAM,
          text: 'Hilfst du mir, die Brücke zu reparieren? Wir brauchen drei Steine des Lichts.',
          es: '¿Me ayudas a arreglar el puente? Necesitamos tres piedras de luz.',
          explanation: '«Hilfst du mir» = ¿me ayudas? «Zu reparieren» = a arreglar (verbo al final con zu). «Wir brauchen» = necesitamos. «Drei Steine» = tres piedras.',
          keywords: [
            { term: 'hilfst', meaning: 'ayudas' },
            { term: 'reparieren', meaning: 'arreglar' },
            { term: 'brauchen', meaning: 'necesitar' },
            { term: 'steine', meaning: 'piedras' },
            { term: 'licht', meaning: 'luz' },
          ],
        },
        options: [
          {
            label: 'Ja! Wo sind die Steine?',
            es: '¡Sí! ¿Dónde están las piedras?',
            reply: {
              ...BRAM,
              text: 'Sie sind in der Höhle unter dem Turm. Nimm diese Lampe.',
              es: 'Están en la cueva bajo la torre. Toma esta lámpara.',
              explanation: '«Sie sind» = están (sie = ellas). «In der Höhle» = en la cueva. «Unter dem Turm» = bajo la torre. «Nimm» = toma (imperativo).',
              keywords: [
                { term: 'höhle', meaning: 'cueva' },
                { term: 'unter', meaning: 'bajo' },
                { term: 'nimm', meaning: 'toma' },
                { term: 'lampe', meaning: 'lámpara' },
              ],
            },
          },
          {
            label: 'Jetzt nicht. Ich bin müde.',
            es: 'Ahora no. Estoy cansado.',
            reply: {
              ...BRAM,
              text: 'Ruh dich hier aus, mein Freund. Ich werde auf dich warten.',
              es: 'Descansa aquí, amigo mío. Te esperaré.',
              explanation: '«Ruh dich aus» = descansa (verbo separable). «Hier» = aquí. «Mein Freund» = amigo mío. «Ich werde auf dich warten» = te esperaré.',
              keywords: [
                { term: 'ruh dich aus', meaning: 'descansa' },
                { term: 'freund', meaning: 'amigo' },
                { term: 'warten', meaning: 'esperar' },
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
        text: 'Danke, Bram. Ich habe die drei Steine. Los geht’s!',
        es: 'Gracias, Bram. Tengo las tres piedras. ¡Vamos!',
        explanation: '«Danke» = gracias. «Ich habe» = tengo. «Los geht’s!» = ¡vamos! (expresión coloquial).',
        keywords: [
          { term: 'danke', meaning: 'gracias' },
          { term: 'habe', meaning: 'tengo' },
          { term: 'los geht’s', meaning: 'vamos' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'tower',
      line: {
        ...NARR,
        text: 'Der Kristallturm leuchtet wieder. Der Wald ist sicher. Viel Glück auf deiner Reise!',
        es: 'La torre de cristal brilla de nuevo. El bosque está a salvo. ¡Buena suerte en tu viaje!',
        explanation: '«Leuchtet wieder» = brilla de nuevo. «Sicher» = seguro / a salvo. «Viel Glück» = mucha suerte. «Reise» = viaje.',
        keywords: [
          { term: 'leuchtet', meaning: 'brilla' },
          { term: 'wieder', meaning: 'de nuevo' },
          { term: 'sicher', meaning: 'seguro' },
          { term: 'viel glück', meaning: 'buena suerte' },
          { term: 'reise', meaning: 'viaje' },
        ],
      },
    },
  ],
  ending: { title: 'Ende', text: '¡Has despertado la torre de cristal! Repasa las palabras nuevas en Vocabulario.' },
};
