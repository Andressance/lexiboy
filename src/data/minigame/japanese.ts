import type { MiniGameLang } from './types';
import { MARTA, EMMA, LEO, NARR } from './types';

export const japanese: MiniGameLang = {
  lang: 'jpn',
  label: '日本語 (japonés)',
  flag: '🇯🇵',
  blurb: 'Una noche de tormenta en el pueblo de Puerto Alba. Ayuda a Leo, el farero, y practica japonés.',
  steps: [
    {
      kind: 'line',
      scene: 'inn',
      line: {
        ...MARTA,
        text: 'ようこそ、旅人さん！夜は寒いですよ。',
        es: '¡Bienvenido, viajero! La noche es fría.',
        explanation:
          '«ようこそ» = bienvenido. «旅人» (tabibito) = viajero; «さん» es un sufijo de cortesía. La partícula «は» (se lee wa) marca el tema: «夜は» = en cuanto a la noche. «寒い» = frío, y «です» da cortesía a la frase.',
        keywords: [
          { term: 'ようこそ', meaning: 'bienvenido/a' },
          { term: '旅人', meaning: 'viajero' },
          { term: '夜', meaning: 'noche' },
          { term: '寒い', meaning: 'frío / fría' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'inn',
      line: {
        ...MARTA,
        text: '部屋が欲しいですか。お金は五枚だけです。',
        es: '¿Quieres una habitación? Solo son cinco monedas.',
        explanation:
          '«部屋» = habitación. «欲しい» = querer o desear; «か» al final convierte la frase en pregunta. «お金» = dinero. «五枚» = cinco monedas (el contador «枚» se usa para objetos planos). «だけ» = solo o solamente.',
        keywords: [
          { term: '部屋', meaning: 'habitación' },
          { term: '欲しい', meaning: 'querer / desear' },
          { term: 'お金', meaning: 'dinero' },
          { term: '五枚', meaning: 'cinco monedas' },
          { term: 'だけ', meaning: 'solo / solamente' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'inn',
      line: {
        ...EMMA,
        text: 'はい、お願いします。島の地図も必要です。',
        es: 'Sí, por favor. También necesito un mapa de la isla.',
        explanation:
          '«はい» = sí. «お願いします» = por favor. La partícula «の» une dos nombres: «島の地図» = el mapa de la isla. «も» significa también, y «必要» es necesario.',
        keywords: [
          { term: 'お願いします', meaning: 'por favor' },
          { term: '島', meaning: 'isla' },
          { term: '地図', meaning: 'mapa' },
          { term: 'も', meaning: 'también' },
          { term: '必要', meaning: 'necesario' },
        ],
      },
    },
    {
      kind: 'choice',
      scene: 'inn',
      choice: {
        prompt: {
          ...MARTA,
          text: '灯台の守り人が助けを探しています。彼と話しますか。',
          es: 'El guardián del faro busca ayuda. ¿Hablarás con él?',
          explanation:
            '«灯台» = faro; «守り人» = guardián. «を» marca el objeto directo de «探しています» (está buscando). «彼» = él, «と» = con, y «か» final marca la pregunta.',
          keywords: [
            { term: '灯台', meaning: 'faro' },
            { term: '守り人', meaning: 'guardián' },
            { term: '助け', meaning: 'ayuda' },
            { term: '探しています', meaning: 'está buscando' },
          ],
        },
        options: [
          {
            label: 'もちろんです！灯台はどこですか。',
            es: '¡Por supuesto! ¿Dónde está el faro?',
            reply: {
              ...MARTA,
              text: '海への道をまっすぐ行ってください。',
              es: 'Sigue recto por el camino hacia el mar.',
              explanation:
                '«まっすぐ» = recto o directo. «〜てください» = por favor, haz…: «行ってください» = ve, por favor. «へ» indica dirección: hacia el mar.',
              keywords: [
                { term: 'もちろん', meaning: 'por supuesto' },
                { term: 'まっすぐ', meaning: 'recto / directo' },
                { term: '道', meaning: 'camino' },
                { term: '海', meaning: 'mar' },
              ],
            },
          },
          {
            label: '今はだめです。とても疲れました。',
            es: 'Ahora no. Estoy muy cansado.',
            reply: {
              ...MARTA,
              text: 'まず休んでください。光は待っていますよ。',
              es: 'Descansa primero. La luz te esperará.',
              explanation:
                '«まず» = primero. «休んでください» = descansa, por favor. «光» = luz, «待っています» = está esperando (～ています indica acción en curso).',
              keywords: [
                { term: '今', meaning: 'ahora' },
                { term: 'とても', meaning: 'muy' },
                { term: 'まず', meaning: 'primero' },
                { term: '光', meaning: 'luz' },
                { term: '待っています', meaning: 'está esperando' },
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
        text: 'こんにちは、友達！私の名前はレオです。灯台の守り人です。',
        es: '¡Hola, amigo! Me llamo Leo. Soy el guardián del faro.',
        explanation:
          '«こんにちは» = hola (de día). «友達» = amigo. «私の名前は…» = mi nombre es… o me llamo…. «です» = es, soy, con cortesía.',
        keywords: [
          { term: 'こんにちは', meaning: 'hola' },
          { term: '友達', meaning: 'amigo / amiga' },
          { term: '名前', meaning: 'nombre' },
          { term: '私', meaning: 'yo' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'sea',
      line: {
        ...LEO,
        text: '大きな嵐が来ています。そして、ランプは壊れています。',
        es: 'Se acerca una gran tormenta. Y la lámpara está rota.',
        explanation:
          '«大きな» = grande. «嵐» = tormenta. «が» marca el sujeto que hace la acción. «来ています» = está llegando o viene (～ています). «そして» = y. «壊れています» = está roto.',
        keywords: [
          { term: '大きな', meaning: 'grande' },
          { term: '嵐', meaning: 'tormenta' },
          { term: '来ています', meaning: 'viene / está llegando' },
          { term: 'ランプ', meaning: 'lámpara' },
          { term: '壊れています', meaning: 'está roto/a' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'sea',
      line: {
        ...EMMA,
        text: '心配しないでください。今夜、私が手伝えます。',
        es: 'No te preocupes. Esta noche puedo ayudarte.',
        explanation:
          '«心配» = preocupación; «心配しないでください» = no te preocupes, por favor. «今夜» = esta noche. La partícula «が» marca quién hace la acción: «私が» = yo (soy quien ayuda). «手伝えます» = puedo ayudar.',
        keywords: [
          { term: '心配しないでください', meaning: 'no te preocupes' },
          { term: '今夜', meaning: 'esta noche' },
          { term: '手伝えます', meaning: 'puedo ayudar' },
          { term: '手伝う', meaning: 'ayudar' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'lighthouse',
      line: {
        ...LEO,
        text: '本当にありがとう！海はまた安全になります。',
        es: '¡Muchísimas gracias! El mar volverá a estar seguro.',
        explanation:
          '«本当に» = de verdad o realmente. «ありがとう» = gracias. «また» = otra vez. «安全» = seguro, y «になります» = llegar a ser o volverse.',
        keywords: [
          { term: '本当にありがとう', meaning: 'muchísimas gracias' },
          { term: 'また', meaning: 'otra vez / de nuevo' },
          { term: '安全', meaning: 'seguro / segura' },
          { term: 'なります', meaning: 'llegar a ser / volverse' },
        ],
      },
    },
    {
      kind: 'line',
      scene: 'lighthouse',
      line: {
        ...NARR,
        text: '光が海を照らしています。おやすみなさい、幸運を祈ります！',
        es: 'La luz brilla sobre el mar. ¡Buenas noches y buena suerte!',
        explanation:
          '«光が» = la luz (marca el sujeto con が). «海を» = el mar (objeto directo con を). «照らしています» = está iluminando o brillando sobre. «おやすみなさい» = buenas noches, y «幸運を祈ります» = deseo buena suerte.',
        keywords: [
          { term: '光', meaning: 'luz' },
          { term: '照らしています', meaning: 'ilumina / brilla sobre' },
          { term: 'おやすみなさい', meaning: 'buenas noches' },
          { term: '幸運を祈ります', meaning: 'buena suerte' },
        ],
      },
    },
  ],
  ending: { title: 'おわり · ¡Fin!', text: 'Has ayudado a Leo y el faro vuelve a brillar. Repasa tus palabras en Vocabulario.' },
};
