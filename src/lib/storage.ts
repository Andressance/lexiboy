import type { Card, LessonLine, Settings } from '../types';

const PREFIX = 'lexiboy.';

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch (e) {
    console.warn('No se pudo guardar en localStorage', e);
  }
}

export const DEFAULT_SETTINGS: Settings = {
  provider: 'offline',
  browserModel: 'Xenova/opus-mt-en-es',
  ollamaUrl: 'http://localhost:11434',
  ollamaModel: 'qwen2.5:3b',
  ocrLang: 'eng',
  ocrBottomOnly: true,
  autoTranslate: true,
  soundOn: true,
};

export function loadSettings(): Settings {
  return { ...DEFAULT_SETTINGS, ...read<Partial<Settings>>('settings', {}) };
}

export function saveSettings(s: Settings): void {
  write('settings', s);
}

export function loadHistory(): LessonLine[] {
  return read<LessonLine[]>('history', []);
}

export function saveHistory(items: LessonLine[]): void {
  write('history', items);
}

export function loadCards(): Card[] {
  return read<Card[]>('cards', []);
}

export function saveCards(items: Card[]): void {
  write('cards', items);
}

/** Cache of translations by provider, so the same line is not translated twice. */
export type TranslationCache = Record<string, LessonLine>;
export function loadCache(): TranslationCache {
  return read<TranslationCache>('cache', {});
}
export function saveCache(c: TranslationCache): void {
  write('cache', c);
}

/** Words learned from the user's AI models, reused offline later. */
export type UserDict = Record<string, Record<string, string>>;
export function loadUserDict(): UserDict {
  return read<UserDict>('userdict', {});
}
export function saveUserDict(d: UserDict): void {
  write('userdict', d);
}

export function loadJSON<T>(key: string, fallback: T): T {
  return read<T>(key, fallback);
}
export function saveJSON<T>(key: string, value: T): void {
  write<T>(key, value);
}

// ---------- IndexedDB (save states y ROMs, que son binarios grandes) ----------

const DB_NAME = 'lexiboy';
const DB_VERSION = 1;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('states')) db.createObjectStore('states');
      if (!db.objectStoreNames.contains('misc')) db.createObjectStore('misc');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function idbSet(store: 'states' | 'misc', key: string, value: unknown): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    tx.objectStore(store).put(value, key);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function idbGet<T>(store: 'states' | 'misc', key: string): Promise<T | undefined> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readonly');
    const req = tx.objectStore(store).get(key);
    req.onsuccess = () => {
      db.close();
      resolve(req.result as T | undefined);
    };
    req.onerror = () => {
      db.close();
      reject(req.error);
    };
  });
}

export async function idbDelete(store: 'states' | 'misc', key: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    tx.objectStore(store).delete(key);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function idbKeys(store: 'states' | 'misc'): Promise<string[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readonly');
    const req = tx.objectStore(store).getAllKeys();
    req.onsuccess = () => {
      db.close();
      resolve((req.result as IDBValidKey[]).map(String));
    };
    req.onerror = () => {
      db.close();
      reject(req.error);
    };
  });
}
