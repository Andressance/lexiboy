import type { MiniGameLang } from './types';
import { english } from './english';
import { japanese } from './japanese';
import { french } from './french';
import { german } from './german';

export * from './types';
export { english, japanese, french, german };

export const MINIGAME_LANGS: MiniGameLang[] = [english, japanese, french, german];
export const MINIGAME_TITLE = 'El faro de Puerto Alba';
