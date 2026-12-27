import type { Keyword, LangCode } from '../../types';

export type SceneId = 'inn' | 'sea' | 'lighthouse';

export interface MgLine {
  speaker: string;
  speakerEs: string;
  side: 'left' | 'right' | 'narrator';
  text: string;
  es: string;
  explanation: string;
  keywords: Keyword[];
}

export interface MgChoice {
  prompt: MgLine;
  options: Array<{ label: string; es: string; reply: MgLine }>;
}

export type MgStep = { kind: 'line'; scene: SceneId; line: MgLine } | { kind: 'choice'; scene: SceneId; choice: MgChoice };

export interface MiniGameLang {
  lang: LangCode;
  label: string;
  flag: string;
  blurb: string;
  steps: MgStep[];
  ending: { title: string; text: string };
}

export const MARTA: Pick<MgLine, 'speaker' | 'speakerEs' | 'side'> = { speaker: 'Marta', speakerEs: 'Marta (posadera)', side: 'left' };
export const EMMA: Pick<MgLine, 'speaker' | 'speakerEs' | 'side'> = { speaker: 'Emma', speakerEs: 'Emma (viajera)', side: 'right' };
export const LEO: Pick<MgLine, 'speaker' | 'speakerEs' | 'side'> = { speaker: 'Leo', speakerEs: 'Leo (farero)', side: 'left' };
export const NARR: Pick<MgLine, 'speaker' | 'speakerEs' | 'side'> = { speaker: 'Narrador', speakerEs: 'Narrador', side: 'narrator' };
