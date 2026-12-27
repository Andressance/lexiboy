import type { Keyword, LangCode } from '../../types';

export type SnesSceneId = 'forest' | 'bridge' | 'cave' | 'tower';

export interface SnesLine {
  speaker: string;
  speakerEs: string;
  side: 'left' | 'right' | 'narrator';
  text: string;
  es: string;
  explanation: string;
  keywords: Keyword[];
}

export interface SnesChoice {
  prompt: SnesLine;
  options: Array<{ label: string; es: string; reply: SnesLine }>;
}

export type SnesStep =
  | { kind: 'line'; scene: SnesSceneId; line: SnesLine }
  | { kind: 'choice'; scene: SnesSceneId; choice: SnesChoice };

export interface SnesGameLang {
  lang: LangCode;
  label: string;
  flag: string;
  blurb: string;
  steps: SnesStep[];
  ending: { title: string; text: string };
}

export const YUNA: Pick<SnesLine, 'speaker' | 'speakerEs' | 'side'> = { speaker: 'Yuna', speakerEs: 'Yuna (exploradora)', side: 'right' };
export const BRAM: Pick<SnesLine, 'speaker' | 'speakerEs' | 'side'> = { speaker: 'Bram', speakerEs: 'Bram (guardián)', side: 'left' };
export const NARR: Pick<SnesLine, 'speaker' | 'speakerEs' | 'side'> = { speaker: 'Narrador', speakerEs: 'Narrador', side: 'narrator' };
