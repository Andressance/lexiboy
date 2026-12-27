import type { SaveStateMeta } from '../types';
import { idbGet, idbKeys, idbSet, idbDelete } from './storage';

/** Minimal typing for the vendored gbajs2 library (loaded as plain scripts). */
interface GbaAudio {
  context: AudioContext | null;
  masterVolume: number;
  masterEnable: boolean;
}
interface GbaKeypad {
  keyboardDown: number;
  updateCurrentDown(previous: number): void;
  pollGamepads?(): void;
}
interface GbaInstance {
  setCanvas(canvas: HTMLCanvasElement): void;
  setBios(bios: ArrayBuffer, real?: boolean): void;
  loadRomFromFile(file: File, cb: (ok: boolean) => void): void;
  setRom(buffer: ArrayBuffer): boolean;
  runStable(): void;
  pause(): void;
  reset(): void;
  advanceFrame(): void;
  freeze(): unknown;
  defrost(frost: unknown): void;
  downloadSavedata(): boolean;
  loadSavedataFromFile(file: File): Promise<boolean>;
  storeSavedata(): void;
  setLogger(fn: (level: number, msg: unknown) => void): void;
  setSavedata(data: ArrayBuffer | ArrayBufferView): void;
  getSavedataView(): DataView | null;
  keypad: GbaKeypad;
  audio: GbaAudio;
  rom: { title?: string; code?: string } | null;
  mmu: { save?: unknown; cart?: { code?: string; title?: string } };
  indirectCanvas?: HTMLCanvasElement;
  targetCanvas?: HTMLCanvasElement;
  video: { drawCallback?: () => void };
  context?: CanvasRenderingContext2D;
  LOG_ERROR: number;
  logLevel: number;
}

declare global {
  interface Window {
    GameBoyAdvance?: new () => GbaInstance;
    GameBoyAdvanceKeypad?: { prototype: { registerHandlers?: () => void } };
    biosBin?: ArrayBuffer;
  }
}

export type ButtonName = 'A' | 'B' | 'SELECT' | 'START' | 'RIGHT' | 'LEFT' | 'UP' | 'DOWN' | 'R' | 'L';

const BUTTON_INDEX: Record<ButtonName, number> = {
  A: 0, B: 1, SELECT: 2, START: 3, RIGHT: 4, LEFT: 5, UP: 6, DOWN: 7, R: 8, L: 9,
};

const SCRIPTS = [
  'js/util.js',
  'js/core.js',
  'js/arm.js',
  'js/thumb.js',
  'js/mmu.js',
  'js/io.js',
  'js/audio.js',
  'js/video.js',
  'js/video/proxy.js',
  'js/video/software.js',
  'js/irq.js',
  'js/keypad.js',
  'js/sio.js',
  'js/savedata.js',
  'js/gpio.js',
  'js/gba.js',
  'biosbin.js',
];

let scriptsPromise: Promise<void> | null = null;

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = false;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`No se pudo cargar ${src}`));
    document.head.appendChild(s);
  });
}

/** Load the vendored gbajs2 scripts in order (once). The BIOS is the tiny open-source one from gbajs2. */
export function loadEmulatorScripts(): Promise<void> {
  if (!scriptsPromise) {
    scriptsPromise = (async () => {
      const base = new URL('gbajs/', document.baseURI).href;
      for (const file of SCRIPTS) {
        await loadScript(base + file);
      }
      // gbajs2 declares its classes with `class` and `let` in classic scripts, so they live in
      // the global lexical scope instead of on `window`. Expose them with an indirect eval.
      const readGlobal = (name: string): unknown => (0, eval)(`typeof ${name} !== 'undefined' ? ${name} : undefined`);
      window.GameBoyAdvance = readGlobal('GameBoyAdvance') as Window['GameBoyAdvance'];
      window.GameBoyAdvanceKeypad = readGlobal('GameBoyAdvanceKeypad') as Window['GameBoyAdvanceKeypad'];
      window.biosBin = readGlobal('biosBin') as ArrayBuffer | undefined;
      // We handle keyboard input ourselves (see GbaEmulator.setKey).
      const proto = window.GameBoyAdvanceKeypad?.prototype;
      if (proto) proto.registerHandlers = function registerHandlersDisabled() {};
      if (!window.GameBoyAdvance || !window.biosBin) throw new Error('El emulador no se cargó correctamente.');
    })();
    scriptsPromise.catch(() => {
      scriptsPromise = null;
    });
  }
  return scriptsPromise;
}

const STATE_PREFIX = 'state:';

/**
 * gbajs2's freeze() stores every memory block as a Blob built with Serializer.prefix():
 * 4 bytes with the size followed by the raw bytes. IndexedDB can clone arrays and
 * ArrayBuffers but defrost() needs plain buffers, so convert each Blob to an ArrayBuffer
 * without the 4-byte size prefix.
 */
async function materializeState(value: unknown): Promise<unknown> {
  if (typeof Blob !== 'undefined' && value instanceof Blob) {
    const buffer = await value.arrayBuffer();
    return buffer.byteLength >= 4 ? buffer.slice(4) : buffer;
  }
  if (value instanceof ArrayBuffer || ArrayBuffer.isView(value)) return value;
  if (Array.isArray(value)) {
    const out: unknown[] = [];
    for (const item of value) out.push(await materializeState(item));
    return out;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) out[k] = await materializeState(v);
    return out;
  }
  return value;
}

export class GbaEmulator {
  gba: GbaInstance | null = null;
  canvas: HTMLCanvasElement | null = null;
  loaded = false;
  running = false;
  romTitle = '';
  romCode = '';
  private romBuffer: ArrayBuffer | null = null;
  onError?: (message: string) => void;

  async init(canvas: HTMLCanvasElement): Promise<void> {
    await loadEmulatorScripts();
    this.canvas = canvas;
    const Ctor = window.GameBoyAdvance!;
    const gba = new Ctor();
    this.gba = gba;
    gba.setCanvas(canvas);
    gba.setBios(window.biosBin!);
    gba.logLevel = gba.LOG_ERROR;
    gba.setLogger((level, msg) => {
      if (level === gba.LOG_ERROR) {
        this.running = false;
        console.error('[gbajs]', msg);
        this.onError?.(typeof msg === 'string' ? msg : 'El juego encontró un error y se detuvo.');
      }
    });
  }

  async loadRom(file: File): Promise<{ title: string; code: string }> {
    if (!this.gba) throw new Error('El emulador aún no está listo.');
    const header = new Uint8Array(await file.slice(0, 0xc0).arrayBuffer());
    if (header.length < 0xc0 || header[0xb2] !== 0x96) {
      throw new Error('El archivo no parece una ROM de Game Boy Advance (.gba).');
    }
    this.pause();
    const buffer = await file.arrayBuffer();
    this.romBuffer = buffer;
    await new Promise<void>((resolve, reject) => {
      this.gba!.loadRomFromFile(file, (ok) => (ok ? resolve() : reject(new Error('No se pudo cargar la ROM.'))));
    });
    const rom = this.gba.rom;
    this.romTitle = (rom?.title || '').replace(/\0/g, '').trim() || file.name.replace(/\.gba$/i, '');
    this.romCode = (rom?.code || this.gba.mmu.cart?.code || 'GBA').replace(/\0/g, '').trim() || 'GBA';
    this.loaded = true;
    // Los navegadores bloquean el audio hasta un gesto del usuario; cargar la ROM ya lo es.
    try {
      await this.gba.audio.context?.resume();
    } catch {
      /* sin audio */
    }
    return { title: this.romTitle, code: this.romCode };
  }

  async restart(): Promise<void> {
    if (!this.gba || !this.romBuffer) return;
    this.pause();
    this.gba.reset();
    this.gba.setRom(this.romBuffer.slice(0));
    this.loaded = true;
  }

  start(): void {
    if (!this.gba || !this.loaded) return;
    this.running = true;
    try {
      this.gba.audio.context?.resume();
    } catch {
      /* ignora */
    }
    this.gba.runStable();
  }

  pause(): void {
    if (!this.gba) return;
    this.running = false;
    this.gba.pause();
  }

  setSound(on: boolean): void {
    if (!this.gba) return;
    this.gba.audio.masterVolume = on ? 1.0 : 0.0;
    this.gba.audio.masterEnable = true;
  }

  resumeAudio(): void {
    try {
      this.gba?.audio.context?.resume();
    } catch {
      /* sin audio */
    }
  }

  setKey(button: ButtonName, down: boolean): void {
    const kp = this.gba?.keypad;
    if (!kp) return;
    const prev = kp.keyboardDown;
    const mask = ~(1 << BUTTON_INDEX[button]);
    kp.keyboardDown = down ? kp.keyboardDown & mask : kp.keyboardDown | (1 << BUTTON_INDEX[button]);
    if (prev !== kp.keyboardDown) kp.updateCurrentDown(prev);
  }

  releaseAllKeys(): void {
    const kp = this.gba?.keypad;
    if (!kp) return;
    const prev = kp.keyboardDown;
    kp.keyboardDown = 0x03ff;
    if (prev !== kp.keyboardDown) kp.updateCurrentDown(prev);
  }

  /** Frame currently shown on screen (240x160 canvas), used for OCR and thumbnails. */
  getScreenSource(): HTMLCanvasElement | null {
    if (!this.gba || !this.canvas) return null;
    return this.gba.indirectCanvas ?? this.canvas;
  }

  drawFrame(): void {
    try {
      this.gba?.video.drawCallback?.();
    } catch {
      /* ignora */
    }
  }

  // ---------- Guardado ----------

  async saveState(slot: string): Promise<SaveStateMeta> {
    if (!this.gba || !this.loaded) throw new Error('Carga un juego primero.');
    const key = `${STATE_PREFIX}${this.romCode}:${slot}`;
    const frost = await materializeState(this.gba.freeze());
    const meta: SaveStateMeta = {
      key,
      romCode: this.romCode,
      romTitle: this.romTitle,
      savedAt: Date.now(),
      thumbnail: this.thumbnail(),
    };
    await idbSet('states', key, { frost, meta });
    return meta;
  }

  async loadState(slot: string): Promise<SaveStateMeta | null> {
    if (!this.gba || !this.loaded) throw new Error('Carga un juego primero.');
    const key = `${STATE_PREFIX}${this.romCode}:${slot}`;
    const entry = await idbGet<{ frost?: unknown; data?: ArrayBuffer; meta: SaveStateMeta }>('states', key);
    if (!entry) return null;
    // Acepta también estados antiguos guardados como un único ArrayBuffer serializado.
    const state = entry.frost !== undefined ? await materializeState(entry.frost) : entry.frost;
    if (!state) throw new Error('Estado guardado ilegible.');
    this.gba.defrost(state);
    this.drawFrame();
    return entry.meta;
  }

  async listStates(): Promise<SaveStateMeta[]> {
    const keys = await idbKeys('states');
    const out: SaveStateMeta[] = [];
    for (const key of keys) {
      if (!key.startsWith(`${STATE_PREFIX}${this.romCode}:`)) continue;
      const entry = await idbGet<{ meta: SaveStateMeta }>('states', key);
      if (entry?.meta) out.push(entry.meta);
    }
    return out.sort((a, b) => b.savedAt - a.savedAt);
  }

  async deleteState(key: string): Promise<void> {
    await idbDelete('states', key);
  }

  private thumbnail(): string | undefined {
    const src = this.getScreenSource();
    if (!src || src.width === 0) return undefined;
    try {
      return src.toDataURL('image/png');
    } catch {
      return undefined;
    }
  }

  exportSaveFile(): boolean {
    if (!this.gba) return false;
    return this.gba.downloadSavedata();
  }

  async importSaveFile(file: File): Promise<boolean> {
    if (!this.gba) return false;
    return this.gba.loadSavedataFromFile(file);
  }

  /** Called by the UI periodically: gbajs writes saves to localStorage once the game is idle. */
  flushSave(): void {
    try {
      this.gba?.storeSavedata();
    } catch {
      /* ignora */
    }
  }
}
