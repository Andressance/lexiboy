import type { SnesGameLang } from './types';
import { YUNA, BRAM, NARR } from './types';

export const japanese: SnesGameLang = {
  lang: 'jpn',
  label: '日本語',
  flag: '🇯🇵',
  blurb: 'Un RPG de 16 bits: ayuda a Yuna a despertar la torre de cristal. Practica japonés con romaji.',
  steps: [
    {
      kind: 'line',
      scene: 'forest',
      line: {
        ...YUNA,
        text: '今夜、森は静かです。クリスタルの塔はどこですか。',
        es: 'Esta noche el bosque está tranquilo. ¿Dónde está la torre de cristal?',
        explanation: '今夜 (kon\'ya) = esta noche. 森 (mori) = bosque. 静か (shizuka) = tranquilo. 塔 (tō) = torre. どこ (doko) = dónde.',
        keywords: [
          { term: '今夜', meaning: 'esta noche' },
          { term: '森', meaning: 'bosque' },
          { term: '静か', meaning: 'tranquilo' },
          { term: '塔', meaning: 'torre' },
          { term: 'どこ', meaning: 'dónde' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'bridge',
      line: {
        ...BRAM,
        text: '待ってください、旅人さん！橋は壊れていて、川は深いです。',
        es: '¡Espera, viajero! El puente está roto y el río es profundo.',
        explanation: '待ってください (matte kudasai) = espera, por favor. 旅人 (tabibito) = viajero. 橋 (hashi) = puente. 壊れていて (kowarete ite) = estar roto. 川 (kawa) = río. 深い (fukai) = profundo.',
        keywords: [
          { term: '待って', meaning: 'espera' },
          { term: '旅人', meaning: 'viajero' },
          { term: '橋', meaning: 'puente' },
          { term: '川', meaning: 'río' },
          { term: '深い', meaning: 'profundo' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'bridge',
      line: {
        ...NARR,
        text: '塔から冷たい風が吹いています。年老いた守り人が空を見上げています。',
        es: 'Desde la torre sopla un viento frío. El anciano guardián mira el cielo.',
        explanation: 'から (kara) = desde. 冷たい (tsumetai) = frío. 風 (kaze) = viento. 吹いています (fuite imasu) = está soplando. 空 (sora) = cielo. 見上げています (miagete imasu) = está mirando hacia arriba.',
        keywords: [
          { term: '冷たい', meaning: 'frío' },
          { term: '風', meaning: 'viento' },
          { term: '守り人', meaning: 'guardián' },
          { term: '空', meaning: 'cielo' },
        ],
      },
    },
    {
      kind: 'choice',
      scene: 'bridge',
      choice: {
        prompt: {
          ...BRAM,
          text: '橋を直すのを手伝ってくれますか。光の石が三つ必要です。',
          es: '¿Me ayudas a arreglar el puente? Necesitamos tres piedras de luz.',
          explanation: '手伝う (tetsudau) = ayudar. ～てくれますか = ¿podrías hacer… por mí? 直す (naosu) = arreglar. 光 (hikari) = luz. 石 (ishi) = piedra. 三つ (mittsu) = tres. 必要 (hitsuyō) = necesario.',
          keywords: [
            { term: '手伝う', meaning: 'ayudar' },
            { term: '直す', meaning: 'arreglar' },
            { term: '光', meaning: 'luz' },
            { term: '石', meaning: 'piedra' },
            { term: '必要', meaning: 'necesario' },
          ],
        },
        options: [
          {
            label: 'はい！石はどこにありますか。',
            es: '¡Sí! ¿Dónde están las piedras?',
            reply: {
              ...BRAM,
              text: '塔の下の洞窟にあります。このランプを持って行ってください。',
              es: 'Están en la cueva bajo la torre. Lleva esta lámpara.',
              explanation: '下 (shita) = debajo. 洞窟 (dōkutsu) = cueva. あります (arimasu) = hay/están (cosas). 持って行く (motte iku) = llevar.',
              keywords: [
                { term: '洞窟', meaning: 'cueva' },
                { term: '下', meaning: 'debajo' },
                { term: '持ちます', meaning: 'llevar / tener' },
              ],
            },
          },
          {
            label: '今はだめです。疲れました。',
            es: 'Ahora no. Estoy cansado.',
            reply: {
              ...BRAM,
              text: 'ここで休んでください、友よ。待っていますよ。',
              es: 'Descansa aquí, amigo. Te esperaré.',
              explanation: 'ここ (koko) = aquí. 休む (yasumu) = descansar. 友 (tomo) = amigo. 待っています (matte imasu) = estoy esperando.',
              keywords: [
                { term: '休む', meaning: 'descansar' },
                { term: '友', meaning: 'amigo' },
                { term: '待つ', meaning: 'esperar' },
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
        text: 'ありがとう、ブラム。石は三つともあります。行きましょう！',
        es: 'Gracias, Bram. Tengo las tres piedras. ¡Vamos!',
        explanation: 'ありがとう (arigatō) = gracias. 三つとも (mittsu tomo) = las tres. 行きましょう (ikimashō) = vamos.',
        keywords: [
          { term: 'ありがとう', meaning: 'gracias' },
          { term: '行く', meaning: 'ir' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'tower',
      line: {
        ...NARR,
        text: 'クリスタルの塔が再び輝きます。森は安全です。旅の幸運を祈ります！',
        es: 'La torre de cristal brilla de nuevo. El bosque está a salvo. ¡Buena suerte en tu viaje!',
        explanation: '再び (futatabi) = de nuevo. 輝く (kagayaku) = brillar. 安全 (anzen) = seguro. 旅 (tabi) = viaje. 幸運 (kōun) = buena suerte.',
        keywords: [
          { term: '輝く', meaning: 'brillar' },
          { term: '再び', meaning: 'de nuevo' },
          { term: '安全', meaning: 'seguro' },
          { term: '旅', meaning: 'viaje' },
        ],
      },
    },
  ],
  ending: { title: 'おわり', text: '¡Has despertado la torre de cristal! Repasa las palabras nuevas en Vocabulario.' },
};
