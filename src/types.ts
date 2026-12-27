export type LangCode = 'eng' | 'jpn' | 'fra' | 'deu' | 'spa' | 'por' | 'ita';

export type ProviderId = 'offline' | 'browser' | 'ollama';
export type SourceId =
  | 'gba'
  | 'snes'
  | 'nes'
  | 'gb'
  | 'md'
  | 'smsgg'
  | 'n64'
  | 'nds'
  | 'ps1'
  | 'minijuego'
  | 'minijuego-snes'
  | 'manual';

export interface Keyword {
  term: string;
  meaning: string;
  note?: string;
}

/** One word of the sentence, with reading (romaji for Japanese) and meaning. */
export interface WordInfo {
  term: string;
  reading?: string;
  meaning?: string;
}

export interface LessonLine {
  id: string;
  lang: LangCode;
  original: string;
  translation: string;
  explanation: string;
  keywords: Keyword[];
  provider: string;
  quality: 'exact' | 'ai' | 'rough';
  source: SourceId;
  createdAt: number;
  warnings?: string[];
  /** Word-by-word analysis. */
  words?: WordInfo[];
}

export interface Card {
  id: string;
  term: string;
  lang: LangCode;
  meaning: string;
  note?: string;
  source?: string;
  createdAt: number;
  due: number;
  interval: number; // days
  ease: number;
  reps: number;
  lapses: number;
  lastReview?: number;
}

export type Grade = 0 | 1 | 2 | 3; // otra vez, difícil, bien, fácil

export interface Settings {
  provider: ProviderId;
  browserModel: string;
  ollamaUrl: string;
  ollamaModel: string;
  ocrLang: string;
  ocrBottomOnly: boolean;
  autoTranslate: boolean;
  soundOn: boolean;
  onboarded?: boolean;
}

export interface SaveStateMeta {
  key: string;
  romCode: string;
  romTitle: string;
  savedAt: number;
  thumbnail?: string;
}
