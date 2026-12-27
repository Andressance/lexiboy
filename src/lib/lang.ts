import type { LangCode } from '../types';

export interface LangInfo {
  code: LangCode;
  name: string;
  flag: string;
  nllb: string;
  opus: string | null;
  tesseract: string;
  tts: string;
}

export const LANGS: Record<LangCode, LangInfo> = {
  eng: { code: 'eng', name: 'Inglés', flag: '🇬🇧', nllb: 'eng_Latn', opus: 'Xenova/opus-mt-en-es', tesseract: 'eng', tts: 'en-US' },
  jpn: { code: 'jpn', name: 'Japonés', flag: '🇯🇵', nllb: 'jpn_Jpan', opus: null, tesseract: 'jpn', tts: 'ja-JP' },
  fra: { code: 'fra', name: 'Francés', flag: '🇫🇷', nllb: 'fra_Latn', opus: 'Xenova/opus-mt-fr-es', tesseract: 'fra', tts: 'fr-FR' },
  deu: { code: 'deu', name: 'Alemán', flag: '🇩🇪', nllb: 'deu_Latn', opus: 'Xenova/opus-mt-de-es', tesseract: 'deu', tts: 'de-DE' },
  spa: { code: 'spa', name: 'Español', flag: '🇪🇸', nllb: 'spa_Latn', opus: null, tesseract: 'spa', tts: 'es-ES' },
  por: { code: 'por', name: 'Portugués', flag: '🇵🇹', nllb: 'por_Latn', opus: null, tesseract: 'por', tts: 'pt-PT' },
  ita: { code: 'ita', name: 'Italiano', flag: '🇮🇹', nllb: 'ita_Latn', opus: null, tesseract: 'ita', tts: 'it-IT' },
};

export const SOURCE_LANGS: LangCode[] = ['eng', 'jpn', 'fra', 'deu'];

export const OCR_LANGS: { value: string; label: string }[] = [
  { value: 'eng', label: 'Inglés (eng)' },
  { value: 'jpn', label: 'Japonés (jpn)' },
  { value: 'fra', label: 'Francés (fra)' },
  { value: 'deu', label: 'Alemán (deu)' },
  { value: 'spa', label: 'Español (spa)' },
  { value: 'por', label: 'Portugués (por)' },
  { value: 'ita', label: 'Italiano (ita)' },
];

export function langName(code: LangCode): string {
  return LANGS[code]?.name ?? code;
}

/** Simple, rule-based language guess from the script and common words. */
export function detectLang(text: string): LangCode {
  const t = text.trim();
  if (!t) return 'eng';
  if (/[\u3040-\u30ff\u3400-\u9fff]/.test(t)) return 'jpn';
  if (/[ñ¿¡]/i.test(t)) return 'spa';
  const lower = ' ' + t.toLowerCase().replace(/[^\p{L}\s']/gu, ' ') + ' ';
  const has = (words: string[]) => words.some((w) => lower.includes(` ${w} `));

  if (/[ßäöü]/i.test(t) || has(['ich', 'nicht', 'und', 'ist', 'ein', 'eine', 'danke', 'hallo', 'bitte', 'mein', 'dein', 'sind', 'wird', 'kann', 'möchte', 'der', 'das', 'mit', 'auf'])) {
    return 'deu';
  }
  if (/[çœ]/i.test(t) || has(['le', 'la', 'les', 'est', 'vous', 'je', 'nous', 'et', 'une', 'pas', 'bonjour', 'merci', "s'il", 'plaît', 'dans', 'pour', 'avec', 'qui', 'ce', 'cette', 'mon', 'votre', 'suis', 'êtes', 'très', 'aussi', 'besoin', 'heure', 'où', 'sont', 'avez', 'fait', 'plus', 'bien'])) {
    if (has(['le', 'la', 'les', 'est', 'vous', 'je', 'nous', 'et', 'une', 'pas', 'bonjour', 'merci', 'dans', 'pour', 'avec', 'qui', 'ce', 'cette', 'mon', 'votre', 'suis', 'êtes', 'très', 'aussi', 'besoin', 'heure', 'où', 'sont', 'avez', 'fait', 'plus', 'bien'])) return 'fra';
  }
  return 'eng';
}

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/^[\s"'«»“”\-–—]+|[\s"'«»“”\-–—]+$/g, '')
    .trim();
}
