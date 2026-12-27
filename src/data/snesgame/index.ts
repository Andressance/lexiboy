import type { SnesGameLang } from './types';
import { english } from './english';
import { japanese } from './japanese';
import { french } from './french';
import { german } from './german';

export * from './types';
export { english, japanese, french, german };

export const SNESGAME_LANGS: SnesGameLang[] = [english, japanese, french, german];
export const SNESGAME_TITLE = 'La torre de cristal';
