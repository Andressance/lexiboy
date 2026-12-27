/**
 * Envoltorio genérico de EmulatorJS (GPL-3.0) para las consolas retro.
 *
 * EmulatorJS se ejecuta dentro de un iframe propio (ejs-frame.html) porque su
 * cargador declara clases globales y no se puede volver a inyectar en la misma
 * página. Así cada consola tiene su propio núcleo aislado, se carga solo cuando
 * se abre esa consola y se puede cambiar de ROM sin recargar la app.
 * EmulatorJS y sus núcleos se descargan del CDN oficial al usarlos; LexiBoy no
 * incluye ROMs ni BIOS.
 */

import type { IconName } from './icons';

export type RetroSystemId = 'nes' | 'gb' | 'md' | 'smsgg' | 'n64' | 'nds' | 'ps1';

export interface RetroBiosConfig {
  accept: string;
  button: string;
  hint: string;
  validate(file: File): string;
}

export interface RetroSystem {
  id: RetroSystemId;
  tabLabel: string;
  short: string;
  name: string;
  brand: string;
  icon: IconName;
  ledClass: string;
  accept: string;
  coreFor(file: File): string;
  coreLabel: string;
  native: { w: number; h: number };
  aspect: string;
  aspectFor?: (file: File) => string;
  startButton: string;
  startText: string;
  dropHint: string;
  keyboardHint: string;
  ocrEmpty: string;
  coreNote: string;
  bios?: RetroBiosConfig;
  validate(file: File): string;
}

export function extOf(name: string): string {
  const m = /\.([a-z0-9]+)$/i.exec(name);
  return m ? m[1].toLowerCase() : '';
}

export function baseOf(name: string): string {
  return name.replace(/\.[a-z0-9]+$/i, '') || 'rom';
}

function requireExt(file: File, exts: string[], message: string): string {
  const ext = extOf(file.name);
  if (!exts.includes(ext)) throw new Error(message);
  return ext;
}

const KIB = 1024;

export const RETRO_SYSTEMS: Record<RetroSystemId, RetroSystem> = {
  nes: {
    id: 'nes',
    tabLabel: 'Emulador NES',
    short: 'NES',
    name: 'Nintendo Entertainment System (NES / Famicom)',
    brand: 'LexiBoy NES',
    icon: 'nes',
    ledClass: 'led-nes',
    accept: '.nes,.NES',
    coreFor: () => 'nes',
    coreLabel: 'fceumm',
    native: { w: 256, h: 240 },
    aspect: '4 / 3',
    startButton: 'Elegir archivo .nes',
    startText: 'Arrastra un .nes o elígelo desde tu equipo.',
    dropHint: 'Arrastra aquí tu ROM .nes',
    keyboardHint: 'Teclado: flechas, Z/X = A/B, Enter = Start, Shift = Select. En móvil, mando en pantalla. F2 capturar.',
    ocrEmpty: 'Carga una ROM de NES, abre un diálogo y pulsa «Capturar pantalla y traducir». También puedes escribir una frase y pulsar «Traducir texto».',
    coreNote: 'Emulador: EmulatorJS (GPL-3.0) con el núcleo fceumm, cargado desde su CDN oficial la primera vez que se usa. No necesita BIOS.',
    validate(file) {
      requireExt(file, ['nes'], 'El archivo debe ser una ROM de NES (.nes).');
      if (file.size < 16) throw new Error('El archivo no parece una ROM de NES válida.');
      return baseOf(file.name);
    },
  },
  gb: {
    id: 'gb',
    tabLabel: 'Emulador Game Boy',
    short: 'GB',
    name: 'Game Boy y Game Boy Color',
    brand: 'LexiBoy Boy',
    icon: 'gb',
    ledClass: 'led-gb',
    accept: '.gb,.gbc,.GB,.GBC',
    coreFor: () => 'gb',
    coreLabel: 'gambatte',
    native: { w: 160, h: 144 },
    aspect: '10 / 9',
    startButton: 'Elegir archivo .gb / .gbc',
    startText: 'Arrastra un .gb o .gbc o elígelo desde tu equipo.',
    dropHint: 'Arrastra aquí tu ROM .gb o .gbc',
    keyboardHint: 'Teclado: flechas, Z/X = A/B, Enter = Start, Shift = Select. En móvil, mando en pantalla. F2 capturar.',
    ocrEmpty: 'Carga una ROM de Game Boy o Game Boy Color, abre un diálogo y pulsa «Capturar pantalla y traducir». También puedes escribir una frase y pulsar «Traducir texto».',
    coreNote: 'Emulador: EmulatorJS (GPL-3.0) con el núcleo gambatte, cargado desde su CDN oficial la primera vez que se usa. No necesita BIOS.',
    validate(file) {
      requireExt(file, ['gb', 'gbc'], 'El archivo debe ser una ROM de Game Boy (.gb) o Game Boy Color (.gbc).');
      if (file.size < 16 * KIB) throw new Error('El archivo no parece una ROM de Game Boy válida.');
      return baseOf(file.name);
    },
  },
  md: {
    id: 'md',
    tabLabel: 'Emulador Mega Drive',
    short: 'MD',
    name: 'Sega Mega Drive / Genesis',
    brand: 'LexiBoy Mega',
    icon: 'megadrive',
    ledClass: 'led-md',
    accept: '.md,.gen,.bin,.MD,.GEN,.BIN',
    coreFor: () => 'segaMD',
    coreLabel: 'genesis_plus_gx',
    native: { w: 320, h: 224 },
    aspect: '10 / 7',
    startButton: 'Elegir archivo .md / .gen / .bin',
    startText: 'Arrastra un .md, .gen o .bin o elígelo desde tu equipo.',
    dropHint: 'Arrastra aquí tu ROM .md, .gen o .bin',
    keyboardHint: 'Teclado: flechas, Z/X = A/B, A/S = Y/X, Q/E = L/R, Enter = Start, Shift = Select. En móvil, mando en pantalla. F2 capturar.',
    ocrEmpty: 'Carga una ROM de Mega Drive, abre un diálogo y pulsa «Capturar pantalla y traducir». También puedes escribir una frase y pulsar «Traducir texto».',
    coreNote: 'Emulador: EmulatorJS (GPL-3.0) con el núcleo genesis_plus_gx, cargado desde su CDN oficial la primera vez que se usa. No necesita BIOS.',
    validate(file) {
      requireExt(file, ['md', 'gen', 'bin'], 'El archivo debe ser una ROM de Mega Drive / Genesis (.md, .gen o .bin).');
      if (file.size < 4 * KIB) throw new Error('El archivo no parece una ROM de Mega Drive válida.');
      return baseOf(file.name);
    },
  },
  smsgg: {
    id: 'smsgg',
    tabLabel: 'Emulador Sega 8 bits',
    short: 'SMS/GG',
    name: 'Sega Master System y Game Gear',
    brand: 'LexiBoy Sega 8',
    icon: 'sega8',
    ledClass: 'led-smsgg',
    accept: '.sms,.gg,.SMS,.GG',
    coreFor: () => 'segaMS',
    coreLabel: 'smsplus',
    native: { w: 256, h: 192 },
    aspect: '4 / 3',
    aspectFor: (file) => (extOf(file.name) === 'gg' ? '10 / 9' : '4 / 3'),
    startButton: 'Elegir archivo .sms / .gg',
    startText: 'Arrastra un .sms (Master System) o .gg (Game Gear) o elígelo desde tu equipo.',
    dropHint: 'Arrastra aquí tu ROM .sms o .gg',
    keyboardHint: 'Teclado: flechas, Z/X = 1/2, Enter = Start (Pausa). En móvil, mando en pantalla. F2 capturar.',
    ocrEmpty: 'Carga una ROM de Master System o Game Gear, abre un diálogo y pulsa «Capturar pantalla y traducir». También puedes escribir una frase y pulsar «Traducir texto».',
    coreNote: 'Emulador: EmulatorJS (GPL-3.0) con el núcleo smsplus, cargado desde su CDN oficial la primera vez que se usa. No necesita BIOS.',
    validate(file) {
      requireExt(file, ['sms', 'gg'], 'El archivo debe ser una ROM de Master System (.sms) o Game Gear (.gg).');
      if (file.size < 4 * KIB) throw new Error('El archivo no parece una ROM de Sega 8 bits válida.');
      return baseOf(file.name);
    },
  },
  n64: {
    id: 'n64',
    tabLabel: 'Emulador Nintendo 64',
    short: 'N64',
    name: 'Nintendo 64',
    brand: 'LexiBoy 64',
    icon: 'n64',
    ledClass: 'led-n64',
    accept: '.z64,.n64,.v64,.Z64,.N64,.V64',
    coreFor: () => 'n64',
    coreLabel: 'mupen64plus_next',
    native: { w: 320, h: 240 },
    aspect: '4 / 3',
    startButton: 'Elegir archivo .z64 / .n64 / .v64',
    startText: 'Arrastra un .z64, .n64 o .v64 o elígelo desde tu equipo. En móvil necesita un dispositivo potente.',
    dropHint: 'Arrastra aquí tu ROM .z64, .n64 o .v64',
    keyboardHint: 'Teclado: flechas, Z/X = A/B, Enter = Start, Shift = Select, A/S = L/R. En móvil, mando en pantalla. F2 capturar.',
    ocrEmpty: 'Carga una ROM de Nintendo 64, abre un diálogo y pulsa «Capturar pantalla y traducir». También puedes escribir una frase y pulsar «Traducir texto».',
    coreNote: 'Emulador: EmulatorJS (GPL-3.0) con el núcleo mupen64plus_next, cargado desde su CDN oficial la primera vez que se usa. No necesita BIOS.',
    validate(file) {
      requireExt(file, ['z64', 'n64', 'v64'], 'El archivo debe ser una ROM de Nintendo 64 (.z64, .n64 o .v64).');
      if (file.size < 1 * 1024 * KIB) throw new Error('El archivo no parece una ROM de Nintendo 64 válida.');
      return baseOf(file.name);
    },
  },
  nds: {
    id: 'nds',
    tabLabel: 'Emulador Nintendo DS',
    short: 'NDS',
    name: 'Nintendo DS',
    brand: 'LexiBoy DS',
    icon: 'nds',
    ledClass: 'led-nds',
    accept: '.nds,.NDS',
    coreFor: () => 'desmume',
    coreLabel: 'desmume',
    native: { w: 256, h: 192 },
    aspect: '2 / 3',
    startButton: 'Elegir archivo .nds',
    startText: 'Arrastra un .nds o elígelo desde tu equipo. Se usan las dos pantallas; toca la pantalla táctil con el dedo o el ratón.',
    dropHint: 'Arrastra aquí tu ROM .nds',
    keyboardHint: 'Teclado: flechas, Z/X = A/B, A/S = X/Y, Q/E = L/R, Enter = Start, Shift = Select. En móvil, mando en pantalla. F2 capturar.',
    ocrEmpty: 'Carga una ROM de Nintendo DS, abre un diálogo y pulsa «Capturar pantalla y traducir». También puedes escribir una frase y pulsar «Traducir texto».',
    coreNote: 'Emulador: EmulatorJS (GPL-3.0) con el núcleo desmume, cargado desde su CDN oficial la primera vez que se usa. Este núcleo no necesita BIOS.',
    validate(file) {
      requireExt(file, ['nds'], 'El archivo debe ser una ROM de Nintendo DS (.nds).');
      if (file.size < 64 * KIB) throw new Error('El archivo no parece una ROM de Nintendo DS válida.');
      return baseOf(file.name);
    },
  },
  ps1: {
    id: 'ps1',
    tabLabel: 'Emulador PlayStation',
    short: 'PS1',
    name: 'PlayStation 1',
    brand: 'LexiBoy PSX',
    icon: 'ps1',
    ledClass: 'led-ps1',
    accept: '.bin,.cue,.chd,.iso,.img,.zip,.BIN,.CUE,.CHD,.ISO,.ZIP',
    coreFor: () => 'pcsx_rearmed',
    coreLabel: 'pcsx_rearmed',
    native: { w: 320, h: 240 },
    aspect: '4 / 3',
    startButton: 'Elegir archivo .bin / .chd / .iso / .zip',
    startText: 'Primero carga tu propia BIOS (.bin). Después elige la imagen del juego: .bin, .chd, .iso o un .zip con el .cue y el .bin juntos.',
    dropHint: 'Arrastra aquí tu imagen de PlayStation (.bin, .chd, .iso o .zip)',
    keyboardHint: 'Teclado: flechas, Z/X = □/×, A/S = △/○, Q/E = L1/R1, Enter = Start, Shift = Select. En móvil, mando en pantalla. F2 capturar.',
    ocrEmpty: 'Carga tu BIOS y una imagen de PlayStation, abre un diálogo y pulsa «Capturar pantalla y traducir». También puedes escribir una frase y pulsar «Traducir texto».',
    coreNote: 'Emulador: EmulatorJS (GPL-3.0) con el núcleo pcsx_rearmed, cargado desde su CDN oficial la primera vez que se usa. No se incluye BIOS de Sony: carga tu propia BIOS.',
    bios: {
      accept: '.bin,.rom,.BIN,.ROM',
      button: 'Elegir BIOS (.bin)',
      hint: 'Sin BIOS de PlayStation no arranca. Tu BIOS se queda en este navegador y no se sube a ningún servidor.',
      validate(file) {
        requireExt(file, ['bin', 'rom'], 'La BIOS debe ser un archivo .bin de PlayStation.');
        if (file.size < 64 * KIB || file.size > 4 * 1024 * KIB) {
          throw new Error('El archivo no parece una BIOS de PlayStation (debe medir entre 64 KB y 4 MB).');
        }
        return file.name;
      },
    },
    validate(file) {
      const ext = requireExt(file, ['bin', 'cue', 'chd', 'iso', 'img', 'zip'], 'El archivo debe ser una imagen de PlayStation (.bin, .cue, .chd, .iso o .zip).');
      if (ext === 'cue') {
        throw new Error('Un .cue necesita su .bin: comprime los dos juntos en un .zip, o elige el .bin, .chd o .iso.');
      }
      if (file.size < 64 * KIB) throw new Error('El archivo no parece una imagen de PlayStation válida.');
      return baseOf(file.name);
    },
  },
};

interface PendingRequest {
  resolve: (msg: { buffer?: ArrayBuffer; ok?: boolean; error?: string }) => void;
  reject: (err: Error) => void;
  timer: number;
}

export interface RetroLoadOptions {
  system: RetroSystem;
  file: File;
  bios?: File | null;
  soundOn: boolean;
}

interface RetroInfo {
  title: string;
}

export class RetroEmulator {
  private iframe: HTMLIFrameElement | null = null;
  private frameReady: Promise<void> | null = null;
  private frameReadyResolve: (() => void) | null = null;
  private pending = new Map<number, PendingRequest>();
  private seq = 0;
  private startWaiter: { resolve: () => void; reject: (err: Error) => void; timer: number } | null = null;
  private bootFailed: ((err: Error) => void) | null = null;
  loaded = false;

  constructor(private host: HTMLElement) {
    window.addEventListener('message', this.onMessage);
  }

  private onMessage = (ev: MessageEvent): void => {
    if (!this.iframe || ev.source !== this.iframe.contentWindow) return;
    if (ev.origin !== location.origin) return;
    const msg = ev.data as { type?: string; name?: string; message?: string; id?: number; error?: string; buffer?: ArrayBuffer; ok?: boolean } | null;
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'frame-ready') {
      this.frameReadyResolve?.();
      this.frameReadyResolve = null;
      return;
    }
    if (msg.type === 'error') {
      this.failBoot(new Error(msg.message || 'No se pudo iniciar el emulador.'));
      return;
    }
    if (msg.type === 'event' && msg.name === 'started') {
      this.resolveStart();
      return;
    }
    if (msg.type === 'result' && typeof msg.id === 'number') {
      const p = this.pending.get(msg.id);
      if (!p) return;
      window.clearTimeout(p.timer);
      this.pending.delete(msg.id);
      if (msg.error) p.reject(new Error(msg.error));
      else p.resolve(msg);
    }
  };

  private resolveStart(): void {
    const w = this.startWaiter;
    if (!w) return;
    this.startWaiter = null;
    window.clearTimeout(w.timer);
    w.resolve();
  }

  private failBoot(err: Error): void {
    if (this.bootFailed) {
      const fail = this.bootFailed;
      this.bootFailed = null;
      fail(err);
      return;
    }
    this.rejectStart(err);
  }

  private rejectStart(err: Error): void {
    const w = this.startWaiter;
    if (!w) return;
    this.startWaiter = null;
    window.clearTimeout(w.timer);
    w.reject(err);
  }

  private ensureFrame(): Promise<void> {
    if (this.iframe && this.frameReady) return this.frameReady;
    const iframe = document.createElement('iframe');
    iframe.className = 'retro-iframe';
    iframe.title = 'Emulador';
    iframe.setAttribute('allow', 'autoplay; fullscreen; gamepad');
    iframe.setAttribute('allowfullscreen', '');
    iframe.src = new URL('ejs-frame.html', document.baseURI).toString();
    this.iframe = iframe;
    this.frameReady = new Promise<void>((resolve, reject) => {
      const timer = window.setTimeout(() => {
        if (this.frameReadyResolve === ready) this.frameReadyResolve = null;
        reject(new Error('El emulador tardó demasiado en prepararse.'));
      }, 15000);
      const ready = () => {
        window.clearTimeout(timer);
        resolve();
      };
      this.frameReadyResolve = ready;
    });
    this.frameReady.catch(() => undefined);
    this.host.append(iframe);
    return this.frameReady;
  }

  /** Arranca EmulatorJS con la ROM indicada. Devuelve cuando el juego ya corre. */
  async load(opts: RetroLoadOptions): Promise<RetroInfo> {
    const { system, file, bios, soundOn } = opts;
    const title = system.validate(file);
    this.unload();
    await this.ensureFrame();
    const rom = await file.arrayBuffer();
    const biosBuf = bios ? await bios.arrayBuffer() : null;
    const slug = `lexiboy-${system.id}-${title.replace(/[^a-z0-9]+/gi, '-').toLowerCase().slice(0, 32)}`;

    const started = new Promise<void>((resolve, reject) => {
      const timer = window.setTimeout(() => {
        if (this.startWaiter) this.startWaiter = null;
        reject(new Error(`El emulador de ${system.short} tardó demasiado en arrancar. Comprueba tu conexión (EmulatorJS y su núcleo se descargan de su CDN).`));
      }, 90000);
      this.startWaiter = { resolve, reject, timer };
      this.bootFailed = (err) => {
        if (this.startWaiter) {
          const w = this.startWaiter;
          this.startWaiter = null;
          window.clearTimeout(w.timer);
          w.reject(err);
        }
      };
    });

    const transfer: Transferable[] = [rom];
    if (biosBuf) transfer.push(biosBuf);
    this.iframe!.contentWindow!.postMessage(
      {
        type: 'boot',
        core: system.coreFor(file),
        gameName: title,
        slug,
        rom,
        bios: biosBuf,
        volume: soundOn ? 1 : 0,
      },
      location.origin,
      transfer,
    );

    try {
      await started;
    } catch (err) {
      this.unload();
      throw err;
    }
    this.loaded = true;
    this.setSound(soundOn);
    return { title };
  }

  unload(): void {
    this.loaded = false;
    for (const p of this.pending.values()) {
      window.clearTimeout(p.timer);
      p.reject(new Error('Emulador cerrado.'));
    }
    this.pending.clear();
    this.rejectStart(new Error('Emulador cerrado.'));
    this.bootFailed = null;
    this.frameReadyResolve = null;
    this.frameReady = null;
    if (this.iframe) {
      try {
        this.iframe.src = 'about:blank';
      } catch { /* ignora */ }
      this.iframe.remove();
      this.iframe = null;
    }
    this.host.innerHTML = '';
  }

  private request<T extends { buffer?: ArrayBuffer; ok?: boolean }>(type: string, payload: Record<string, unknown> = {}, transfer: Transferable[] = []): Promise<T> {
    const win = this.iframe?.contentWindow;
    if (!win) return Promise.reject(new Error('El emulador no está listo.'));
    const id = ++this.seq;
    return new Promise<T>((resolve, reject) => {
      const timer = window.setTimeout(() => {
        this.pending.delete(id);
        reject(new Error('El emulador no respondió.'));
      }, 15000);
      this.pending.set(id, { resolve: resolve as PendingRequest['resolve'], reject, timer });
      win.postMessage({ type, id, ...payload }, location.origin, transfer);
    });
  }

  /** Captura la pantalla nativa del núcleo como canvas 2D legible. */
  async captureCanvas(): Promise<HTMLCanvasElement | null> {
    if (!this.loaded) return null;
    let blob: Blob;
    try {
      const res = await this.request<{ buffer?: ArrayBuffer }>('screenshot');
      if (!res.buffer) return null;
      blob = new Blob([res.buffer], { type: 'image/png' });
    } catch {
      return null;
    }
    try {
      const bmp = await createImageBitmap(blob);
      const c = document.createElement('canvas');
      c.width = bmp.width;
      c.height = bmp.height;
      c.getContext('2d')!.drawImage(bmp, 0, 0);
      bmp.close?.();
      return c;
    } catch {
      return null;
    }
  }

  setSound(on: boolean): void {
    void this.request('volume', { on }).catch(() => undefined);
  }

  restart(): void {
    void this.request('restart').catch(() => undefined);
  }

  pause(): void {
    if (!this.loaded) return;
    void this.request('pause').catch(() => undefined);
  }

  resume(): void {
    if (!this.loaded) return;
    void this.request('resume').catch(() => undefined);
  }

  fullscreen(): void {
    void this.request('fullscreen').catch(() => undefined);
  }

  async saveState(slot: number): Promise<boolean> {
    try {
      const res = await this.request<{ ok?: boolean }>('saveState', { slot });
      return !!res.ok;
    } catch {
      return false;
    }
  }

  async loadState(slot: number): Promise<boolean> {
    try {
      await this.request('loadState', { slot });
      return true;
    } catch {
      return false;
    }
  }

  async exportSave(): Promise<Blob | null> {
    try {
      const res = await this.request<{ buffer?: ArrayBuffer }>('exportSave');
      if (!res.buffer || !res.buffer.byteLength) return null;
      return new Blob([res.buffer], { type: 'application/octet-stream' });
    } catch {
      return null;
    }
  }

  async importSave(file: File): Promise<boolean> {
    try {
      const buf = await file.arrayBuffer();
      const res = await this.request<{ ok?: boolean }>('importSave', { buffer: buf }, [buf]);
      return !!res.ok;
    } catch {
      return false;
    }
  }

  forwardKey(key: { code: string; key: string; keyCode: number; down: boolean; repeat?: boolean }): void {
    const win = this.iframe?.contentWindow;
    if (!win) return;
    win.postMessage({ type: 'key', ...key }, location.origin);
  }
}
