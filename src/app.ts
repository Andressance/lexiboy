import type { Card, Keyword, LangCode, LessonLine, Settings } from './types';
import {
  loadCards,
  loadHistory,
  loadSettings,
  saveCards,
  saveHistory,
  saveSettings,
} from './lib/storage';
import { normalizeText } from './lib/lang';
import { cardId, makeCard } from './lib/srs';
import { h } from './lib/dom';

export type TabId =
  | 'inicio'
  | 'emulador'
  | 'snes'
  | 'nes'
  | 'gb'
  | 'md'
  | 'smsgg'
  | 'n64'
  | 'nds'
  | 'ps1'
  | 'minijuego'
  | 'snesjuego'
  | 'historial'
  | 'vocabulario'
  | 'quiz'
  | 'ajustes';

export interface AddLessonResult {
  isNew: boolean;
  addedCards: number;
}

export interface AppContext {
  settings: Settings;
  history: LessonLine[];
  cards: Card[];
  persistSettings(): void;
  addLesson(line: LessonLine, opts?: { silent?: boolean }): AddLessonResult;
  addKeyword(lang: LangCode, kw: Keyword, source?: string): boolean;
  addKeywords(lang: LangCode, kws: Keyword[], source?: string): number;
  deleteCard(id: string): void;
  updateCard(card: Card): void;
  deleteHistory(id: string): void;
  clearHistory(): void;
  clearCards(): void;
  toast(message: string, kind?: 'info' | 'ok' | 'warn' | 'error'): void;
  navigate(tab: TabId): void;
  onDataChange(fn: () => void): void;
  emitDataChange(): void;
}

export function createApp(navigate: (tab: TabId) => void): AppContext {
  const listeners = new Set<() => void>();
  const ctx: AppContext = {
    settings: loadSettings(),
    history: loadHistory(),
    cards: loadCards(),

    persistSettings() {
      saveSettings(ctx.settings);
    },

    addKeyword(lang, kw, source) {
      const id = cardId(lang, kw.term);
      if (!kw.term.trim() || !kw.meaning.trim()) return false;
      if (ctx.cards.some((c) => c.id === id)) return false;
      ctx.cards.unshift(makeCard(lang, kw, source));
      saveCards(ctx.cards);
      return true;
    },

    addKeywords(lang, kws, source) {
      let n = 0;
      for (const kw of kws) {
        if (ctx.addKeyword(lang, kw, source)) n += 1;
      }
      if (n > 0) {
        saveCards(ctx.cards);
        ctx.emitDataChange();
      }
      return n;
    },

    addLesson(line, opts) {
      const key = `${line.lang}|${normalizeText(line.original)}`;
      const existingIdx = ctx.history.findIndex((l) => `${l.lang}|${normalizeText(l.original)}` === key);
      const isNew = existingIdx === -1;
      if (!isNew) ctx.history.splice(existingIdx, 1);
      ctx.history.unshift(line);
      if (ctx.history.length > 500) ctx.history.length = 500;
      saveHistory(ctx.history);

      let addedCards = 0;
      for (const kw of line.keywords) {
        if (ctx.addKeyword(line.lang, kw, line.source)) addedCards += 1;
      }
      saveCards(ctx.cards);
      ctx.emitDataChange();
      if (!opts?.silent) {
        const extra = addedCards > 0 ? ` y ${addedCards} ${addedCards === 1 ? 'tarjeta nueva' : 'tarjetas nuevas'}` : '';
        ctx.toast(`Guardado en el historial${extra}.`, 'ok');
      }
      return { isNew, addedCards };
    },

    deleteCard(id) {
      ctx.cards = ctx.cards.filter((c) => c.id !== id);
      saveCards(ctx.cards);
      ctx.emitDataChange();
    },

    updateCard(card) {
      const idx = ctx.cards.findIndex((c) => c.id === card.id);
      if (idx >= 0) ctx.cards[idx] = card;
      else ctx.cards.unshift(card);
      saveCards(ctx.cards);
      ctx.emitDataChange();
    },

    deleteHistory(id) {
      ctx.history = ctx.history.filter((l) => l.id !== id);
      saveHistory(ctx.history);
      ctx.emitDataChange();
    },

    clearHistory() {
      ctx.history = [];
      saveHistory(ctx.history);
      ctx.emitDataChange();
    },

    clearCards() {
      ctx.cards = [];
      saveCards(ctx.cards);
      ctx.emitDataChange();
    },

    toast(message, kind = 'info') {
      const root = document.getElementById('toast-root');
      if (!root) return;
      const node = h('div', { class: `toast toast-${kind}`, role: 'status' }, message);
      root.append(node);
      setTimeout(() => node.classList.add('toast-out'), 3600);
      setTimeout(() => node.remove(), 4100);
    },

    navigate,

    onDataChange(fn) {
      listeners.add(fn);
    },

    emitDataChange() {
      for (const fn of listeners) {
        try {
          fn();
        } catch (e) {
          console.error(e);
        }
      }
    },
  };
  return ctx;
}
