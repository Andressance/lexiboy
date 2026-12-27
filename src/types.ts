export type LangCode = 'eng' | 'jpn' | 'fra' | 'deu' | 'spa' | 'por' | 'ita';

export type ProviderId = 'offline' | 'browser' | 'ollama';
export type SourceId = 'gba' | 'minijuego' | 'manual';

export interface Keyword {
  term: string;
  meaning: string;
  note?: string;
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
}

export interface SaveStateMeta {
  key: string;
  romCode: string;
  romTitle: string;
  savedAt: number;
  thumbnail?: string;
}
