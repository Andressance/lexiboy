import type { LangCode, WordInfo } from '../types';
import { DICT } from '../data/dictionary';
import { normalizeText } from './lang';

// ---------- Japonés: kana → romaji ----------

const KANA: Record<string, string> = {};
function addRomaji(pairs: Array<[string, string]>): void {
  for (const [k, r] of pairs) KANA[k] = r;
}
addRomaji([
  ['あ', 'a'], ['い', 'i'], ['う', 'u'], ['え', 'e'], ['お', 'o'],
  ['か', 'ka'], ['き', 'ki'], ['く', 'ku'], ['け', 'ke'], ['こ', 'ko'],
  ['さ', 'sa'], ['し', 'shi'], ['す', 'su'], ['せ', 'se'], ['そ', 'so'],
  ['た', 'ta'], ['ち', 'chi'], ['つ', 'tsu'], ['て', 'te'], ['と', 'to'],
  ['な', 'na'], ['に', 'ni'], ['ぬ', 'nu'], ['ね', 'ne'], ['の', 'no'],
  ['は', 'ha'], ['ひ', 'hi'], ['ふ', 'fu'], ['へ', 'he'], ['ほ', 'ho'],
  ['ま', 'ma'], ['み', 'mi'], ['む', 'mu'], ['め', 'me'], ['も', 'mo'],
  ['や', 'ya'], ['ゆ', 'yu'], ['よ', 'yo'],
  ['ら', 'ra'], ['り', 'ri'], ['る', 'ru'], ['れ', 're'], ['ろ', 'ro'],
  ['わ', 'wa'], ['を', 'o'], ['ん', 'n'],
  ['が', 'ga'], ['ぎ', 'gi'], ['ぐ', 'gu'], ['げ', 'ge'], ['ご', 'go'],
  ['ざ', 'za'], ['じ', 'ji'], ['ず', 'zu'], ['ぜ', 'ze'], ['ぞ', 'zo'],
  ['だ', 'da'], ['ぢ', 'ji'], ['づ', 'zu'], ['で', 'de'], ['ど', 'do'],
  ['ば', 'ba'], ['び', 'bi'], ['ぶ', 'bu'], ['べ', 'be'], ['ぼ', 'bo'],
  ['ぱ', 'pa'], ['ぴ', 'pi'], ['ぷ', 'pu'], ['ぺ', 'pe'], ['ぽ', 'po'],
  ['ぁ', 'a'], ['ぃ', 'i'], ['ぅ', 'u'], ['ぇ', 'e'], ['ぉ', 'o'],
  ['ゃ', 'ya'], ['ゅ', 'yu'], ['ょ', 'yo'], ['ゎ', 'wa'], ['ゔ', 'vu'],
  ['ア', 'a'], ['イ', 'i'], ['ウ', 'u'], ['エ', 'e'], ['オ', 'o'],
  ['カ', 'ka'], ['キ', 'ki'], ['ク', 'ku'], ['ケ', 'ke'], ['コ', 'ko'],
  ['サ', 'sa'], ['シ', 'shi'], ['ス', 'su'], ['セ', 'se'], ['ソ', 'so'],
  ['タ', 'ta'], ['チ', 'chi'], ['ツ', 'tsu'], ['テ', 'te'], ['ト', 'to'],
  ['ナ', 'na'], ['ニ', 'ni'], ['ヌ', 'nu'], ['ネ', 'ne'], ['ノ', 'no'],
  ['ハ', 'ha'], ['ヒ', 'hi'], ['フ', 'fu'], ['ヘ', 'he'], ['ホ', 'ho'],
  ['マ', 'ma'], ['ミ', 'mi'], ['ム', 'mu'], ['メ', 'me'], ['モ', 'mo'],
  ['ヤ', 'ya'], ['ユ', 'yu'], ['ヨ', 'yo'],
  ['ラ', 'ra'], ['リ', 'ri'], ['ル', 'ru'], ['レ', 're'], ['ロ', 'ro'],
  ['ワ', 'wa'], ['ヲ', 'o'], ['ン', 'n'],
  ['ガ', 'ga'], ['ギ', 'gi'], ['グ', 'gu'], ['ゲ', 'ge'], ['ゴ', 'go'],
  ['ザ', 'za'], ['ジ', 'ji'], ['ズ', 'zu'], ['ゼ', 'ze'], ['ゾ', 'zo'],
  ['ダ', 'da'], ['ヂ', 'ji'], ['ヅ', 'zu'], ['デ', 'de'], ['ド', 'do'],
  ['バ', 'ba'], ['ビ', 'bi'], ['ブ', 'bu'], ['ベ', 'be'], ['ボ', 'bo'],
  ['パ', 'pa'], ['ピ', 'pi'], ['プ', 'pu'], ['ペ', 'pe'], ['ポ', 'po'],
  ['ァ', 'a'], ['ィ', 'i'], ['ゥ', 'u'], ['ェ', 'e'], ['ォ', 'o'],
  ['ャ', 'ya'], ['ュ', 'yu'], ['ョ', 'yo'], ['ー', ''],
]);
const YOON: Record<string, string> = {
  'きゃ': 'kya', 'きゅ': 'kyu', 'きょ': 'kyo', 'しゃ': 'sha', 'しゅ': 'shu', 'しょ': 'sho',
  'ちゃ': 'cha', 'ちゅ': 'chu', 'ちょ': 'cho', 'にゃ': 'nya', 'にゅ': 'nyu', 'にょ': 'nyo',
  'ひゃ': 'hya', 'ひゅ': 'hyu', 'ひょ': 'hyo', 'みゃ': 'mya', 'みゅ': 'myu', 'みょ': 'myo',
  'りゃ': 'rya', 'りゅ': 'ryu', 'りょ': 'ryo', 'ぎゃ': 'gya', 'ぎゅ': 'gyu', 'ぎょ': 'gyo',
  'じゃ': 'ja', 'じゅ': 'ju', 'じょ': 'jo', 'びゃ': 'bya', 'びゅ': 'byu', 'びょ': 'byo',
  'ぴゃ': 'pya', 'ぴゅ': 'pyu', 'ぴょ': 'pyo',
};

/** Romaji for a string of kana (and ー). Returns null if it contains characters it cannot read. */
export function kanaToRomaji(text: string): string | null {
  let out = '';
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    const yoon = YOON[text.slice(i, i + 2)];
    if (yoon) { out += yoon; i += 2; continue; }
    if (ch === 'っ' || ch === 'ッ') {
      const next = YOON[text.slice(i + 1, i + 3)] ?? KANA[text[i + 1]] ?? '';
      out += next ? next[0] : '';
      i += 1; continue;
    }
    if (ch === 'ー') {
      const v = out.match(/[aeiou]$/);
      out += v ? v[0] : '';
      i += 1; continue;
    }
    const r = KANA[ch];
    if (r === undefined) return null;
    out += r; i += 1;
  }
  return out;
}

/** Lecturas (romaji) de kanji frecuentes en el diccionario y el mini juego. */
const KANJI: Record<string, string> = {
  私: 'watashi', 僕: 'boku', 俺: 'ore', 何: 'nani', 誰: 'dare', 人: 'hito', 友: 'tomo', 達: 'tachi', 名: 'na', 前: 'mae',
  夜: 'yoru', 朝: 'asa', 今: 'ima', 日: 'hi', 月: 'tsuki', 年: 'toshi', 時: 'toki', 間: 'ma', 分: 'fun', 光: 'hikari',
  海: 'umi', 島: 'shima', 地: 'chi', 図: 'zu', 灯: 'tou', 台: 'dai', 守: 'mamori', 助: 'tasuke', 力: 'chikara', 手: 'te',
  部: 'he', 屋: 'ya', 欲: 'ho', 金: 'kane', 五: 'go', 枚: 'mai', 雨: 'ame', 火: 'hi', 水: 'mizu', 風: 'kaze',
  空: 'sora', 星: 'hoshi', 山: 'yama', 川: 'kawa', 森: 'mori', 木: 'ki', 花: 'hana', 草: 'kusa', 石: 'ishi', 道: 'michi',
  町: 'machi', 村: 'mura', 城: 'shiro', 家: 'ie', 店: 'mise', 宿: 'yado', 王: 'ou', 女: 'onna', 男: 'otoko', 子: 'ko',
  勇: 'yuu', 者: 'sha', 魔: 'ma', 旅: 'tabi', 冒: 'bou', 険: 'ken', 危: 'ki', 安: 'an', 全: 'zen', 心: 'kokoro',
  配: 'hai', 大: 'dai', 丈: 'jou', 夫: 'bu', 元: 'gen', 気: 'ki', 天: 'ten', 世: 'se', 界: 'kai', 物: 'mono',
  語: 'gata', 法: 'hou', 剣: 'ken', 盾: 'tate', 鍵: 'kagi', 扉: 'tobira', 宝: 'takara', 薬: 'kusuri', 船: 'fune', 港: 'minato',
  橋: 'hashi', 電: 'den', 車: 'sha', 本: 'hon', 当: 'tou', 真: 'shin', 実: 'jitsu', 知: 'shi', 思: 'omo', 食: 'ta',
  飲: 'no', 行: 'i', 来: 'ki', 見: 'mi', 聞: 'ki', 話: 'hana', 待: 'ma', 休: 'yasu', 出: 'de', 入: 'hai',
  上: 'ue', 下: 'shita', 中: 'naka', 右: 'migi', 左: 'hidari', 外: 'soto', 内: 'uchi', 新: 'atara', 古: 'furu', 高: 'taka',
  長: 'naga', 強: 'tsuyo', 弱: 'yowa', 明: 'aka', 暗: 'kura', 早: 'haya', 遅: 'oso', 近: 'chika', 遠: 'too', 東: 'higashi',
  西: 'nishi', 南: 'minami', 北: 'kita', 国: 'kuni', 都: 'to', 京: 'kyou', 父: 'chichi', 母: 'haha', 兄: 'ani', 弟: 'otouto',
  姉: 'ane', 妹: 'imouto', 先生: 'sensei', 学: 'gaku', 生: 'sei', 友達: 'tomodachi',
};

/** Romaji approximation of a Japanese word (kana + known kanji). Undefined if it has unknown kanji. */
export function japaneseReading(term: string): string | undefined {
  let out = '';
  let ok = true;
  for (const ch of term) {
    if (KANJI[ch]) { out += KANJI[ch]; continue; }
    const r = kanaToRomaji(ch);
    if (r === null) { ok = false; continue; }
    out += r;
  }
  return ok && out ? out : undefined;
}

const PARTICLES: Record<string, string> = {
  は: 'tema (wa)', が: 'sujeto (ga)', を: 'objeto (o)', に: 'a / en (ni)', で: 'en / con (de)', の: 'de (no)', も: 'también (mo)',
  と: 'y / con (to)', へ: 'hacia (e)', か: '¿? (ka)', よ: 'énfasis (yo)', ね: '¿verdad? (ne)', をください: 'por favor',
};

// ---------- Separación palabra por palabra ----------

const NOISE = /^[\s.,!?;:¡!¿?"'«»“”()\[\]{}…—–\-_/\\|]+$/;

function dictLookup(dict: Record<string, string>, word: string): string | undefined {
  const n = normalizeText(word);
  if (!n) return undefined;
  if (dict[n]) return dict[n];
  // plurales y terminaciones sencillas (inglés, francés, alemán)
  const tries: string[] = [];
  if (n.length > 3) {
    if (n.endsWith('ies')) tries.push(n.slice(0, -3) + 'y');
    if (n.endsWith('es')) tries.push(n.slice(0, -2));
    if (n.endsWith('s')) tries.push(n.slice(0, -1));
    if (n.endsWith('en')) tries.push(n.slice(0, -2));
    if (n.endsWith('n')) tries.push(n.slice(0, -1));
    if (n.endsWith('e')) tries.push(n.slice(0, -1));
    if (n.endsWith('ing')) tries.push(n.slice(0, -3), n.slice(0, -3) + 'e');
    if (n.endsWith('ed')) tries.push(n.slice(0, -2), n.slice(0, -1));
    if (n.endsWith('er')) tries.push(n.slice(0, -2));
  }
  for (const t of tries) {
    if (t.length >= 2 && dict[t]) return dict[t];
  }
  // alemán: nombres con mayúscula
  const lower = word.toLowerCase();
  if (dict[lower]) return dict[lower];
  return undefined;
}

function breakJapanese(dict: Record<string, string>, text: string): WordInfo[] {
  const keys = Object.keys(dict).filter((k) => k.length >= 1).sort((a, b) => b.length - a.length);
  const maxLen = Math.min(8, keys.length ? keys[0].length : 1);
  const out: WordInfo[] = [];
  let i = 0;
  while (i < text.length && out.length < 48) {
    const ch = text[i];
    if (NOISE.test(ch)) { i += 1; continue; }
    let matched = '';
    for (let len = Math.min(maxLen, text.length - i); len >= 1; len--) {
      const sub = text.slice(i, i + len);
      if (dict[sub]) { matched = sub; break; }
    }
    if (!matched) {
      matched = ch;
      if (/[\u3040-\u30ff\u3400-\u9fff]/.test(ch) && PARTICLES[ch]) {
        out.push({ term: ch, reading: kanaToRomaji(ch) ?? undefined, meaning: PARTICLES[ch] });
        i += 1;
        continue;
      }
      if (!/[\u3040-\u30ff\u3400-\u9fff]/.test(ch)) { i += 1; continue; }
    }
    out.push({ term: matched, reading: japaneseReading(matched), meaning: dict[matched] ?? PARTICLES[matched] });
    i += matched.length;
  }
  return out;
}

/** Word-by-word breakdown of a sentence in any supported source language. */
export function breakWords(text: string, lang: LangCode, userDict: Record<string, string> = {}): WordInfo[] {
  const dict: Record<string, string> = { ...(DICT[lang] ?? {}), ...userDict };
  if (lang === 'jpn') return breakJapanese(dict, text);

  const raw = text.split(/\s+/).filter(Boolean);
  const out: WordInfo[] = [];
  let i = 0;
  while (i < raw.length && out.length < 48) {
    const clean = raw[i].replace(/^[^\p{L}\p{N}'’]+|[^\p{L}\p{N}'’]+$/gu, '');
    if (!clean) { i += 1; continue; }
    // Prueba con expresiones de 3, 2 y 1 palabra.
    let matched = '';
    for (let span = Math.min(3, raw.length - i); span >= 1; span--) {
      const parts = raw.slice(i, i + span).map((w) => w.replace(/^[^\p{L}\p{N}'’]+|[^\p{L}\p{N}'’]+$/gu, ''));
      if (parts.some((p) => !p)) continue;
      const candidate = parts.join(' ').toLowerCase();
      if (span > 1 && (dict[candidate] || dict[candidate.replace(/’/g, "'")])) {
        matched = parts.join(' ');
        out.push({ term: matched, meaning: dict[candidate] ?? dict[candidate.replace(/’/g, "'")] });
        i += span;
        break;
      }
    }
    if (matched) continue;
    const meaning = dictLookup(dict, clean);
    const info: WordInfo = { term: clean };
    if (meaning) info.meaning = meaning;
    out.push(info);
    i += 1;
  }
  return out;
}

/** Common OCR confusions → candidate fixes, ordered by likelihood. */
export function ocrConfusionVariants(word: string): string[] {
  const out = new Set<string>();
  const base = word.replace(/[|_~`^]+/g, (m) => (m === '|' ? 'l' : m === '~' ? '-' : ''));
  out.add(base);
  out.add(base.replace(/0/g, 'o').replace(/1/g, 'l').replace(/5/g, 's').replace(/8/g, 'b'));
  out.add(base.replace(/0/g, 'o').replace(/1/g, 'i').replace(/5/g, 's').replace(/8/g, 'b').replace(/6/g, 'g').replace(/9/g, 'g'));
  out.add(base.replace(/rn/g, 'm').replace(/vv/g, 'w').replace(/cl/g, 'd').replace(/ii/g, 'll'));
  out.add(base.replace(/[^A-Za-zÀ-ÿ'’\u3040-\u30ff\u3400-\u9fff-]/g, ''));
  out.add(base.toLowerCase());
  out.add(base.charAt(0).toUpperCase() + base.slice(1).toLowerCase());
  out.delete('');
  out.delete(word);
  return [...out];
}
