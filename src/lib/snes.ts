/**
 * Envoltorio de EmulatorJS (GPL-3.0) para Super Nintendo.
 * EmulatorJS y su núcleo snes9x se cargan desde su CDN oficial en el momento de
 * usarlos; no se incluyen en el repositorio. Solo se aporta la ROM del usuario.
 */

const EJS_CDN = 'https://cdn.emulatorjs.org/stable/data/';

interface EjsGameManager {
  restart?: () => void;
  quickSave?: (slot?: number) => boolean;
  quickLoad?: (slot?: number) => void;
  getSaveFile?: (trigger?: boolean) => Uint8Array | false;
  loadSaveFiles?: () => void;
  FS?: {
    writeFile: (path: string, data: Uint8Array) => void;
    analyzePath: (path: string) => { exists: boolean };
    unlink: (path: string) => void;
    mkdir?: (path: string) => void;
  };
  getSaveFilePath?: () => string;
  screenshot?: () => Promise<Uint8Array> | Uint8Array;
}

interface EjsInstance {
  screenshot?: (cb: (blob: Blob | null) => void) => unknown;
  gameManager?: EjsGameManager;
  setVolume?: (v: number) => void;
  toggleFullscreen?: (on: boolean) => void;
  pause?: () => void;
  play?: () => void;
  volume?: number;
}

export interface SnesInfo {
  title: string;
  code: string;
}

let loaderCounter = 0;

export class SnesEmulator {
  private ejs: EjsInstance | null = null;
  private url: string | null = null;
  private slugId = '';
  exited = false;

  constructor(private container: HTMLElement) {}

  get instance(): EjsInstance | null {
    return this.ejs;
  }

  /** Valida que el archivo parezca una ROM de SNES (.sfc / .smc). */
  static validate(file: File): string {
    const size = file.size;
    if (!/\.(sfc|smc|fig)$/i.test(file.name)) {
      throw new Error('El archivo debe ser una ROM de Super Nintendo (.sfc o .smc).');
    }
    if (size < 0x8000 || size % 512 !== 0) {
      throw new Error('El archivo no parece una ROM de Super Nintendo válida.');
    }
    return file.name.replace(/\.(sfc|smc|fig)$/i, '');
  }

  /** Arranca EmulatorJS con la ROM indicada. Devuelve cuando el juego ya corre. */
  async load(file: File): Promise<SnesInfo> {
    const title = SnesEmulator.validate(file);
    this.unload();
    loaderCounter += 1;
    const id = `snes-ejs-${loaderCounter}`;
    this.slugId = `lexiboy-${title.replace(/[^a-z0-9]+/gi, '-').toLowerCase().slice(0, 40)}-${loaderCounter}`;
    this.container.innerHTML = '';
    this.container.id = id;

    // Copia en memoria para no depender del archivo original.
    const bytes = await file.arrayBuffer();
    this.url = URL.createObjectURL(new Blob([bytes], { type: 'application/octet-stream' }));

    const w = window as unknown as Record<string, unknown>;
    w.EJS_player = `#${id}`;
    w.EJS_core = 'snes';
    w.EJS_gameUrl = this.url;
    w.EJS_gameName = title;
    w.EJS_gameID = this.slugId;
    w.EJS_pathtodata = EJS_CDN;
    w.EJS_startOnLoaded = true;
    w.EJS_backgroundColor = '#05060e';
    w.EJS_color = '#8b5cf6';
    w.EJS_disableCue = true;
    w.EJS_volume = 1;
    w.EJS_language = 'es-ES';

    await new Promise<void>((resolve, reject) => {
      let done = false;
      const timer = window.setTimeout(() => {
        if (done) return;
        done = true;
        reject(new Error('El emulador de SNES tardó demasiado en arrancar. Comprueba tu conexión (EmulatorJS se descarga de su CDN).'));
      }, 45000);
      const finish = () => {
        if (done) return;
        done = true;
        window.clearTimeout(timer);
        resolve();
      };
      w.EJS_onGameStart = () => {
        this.bindInstance();
        finish();
      };
      w.EJS_ready = () => {
        this.bindInstance();
        // Algunos navegadores no arrancan solos: pulsa su botón de inicio si existe.
        window.setTimeout(() => {
          const startBtn = this.container.querySelector<HTMLElement>('.ejs_start_button');
          if (startBtn) startBtn.click();
        }, 300);
      };
      const s = document.createElement('script');
      s.src = `${EJS_CDN}loader.js?t=${Date.now()}-${loaderCounter}`;
      s.onerror = () => {
        window.clearTimeout(timer);
        reject(new Error('No se pudo descargar EmulatorJS desde su CDN.'));
      };
      document.head.appendChild(s);
    });

    return { title, code: 'SNES' };
  }

  private bindInstance(): void {
    const ejs = (window as unknown as { EJS_emulator?: EjsInstance }).EJS_emulator;
    if (ejs) this.ejs = ejs;
  }

  unload(): void {
    this.exited = true;
    try { this.ejs?.pause?.(); } catch { /* ignora */ }
    this.ejs = null;
    if (this.url) {
      URL.revokeObjectURL(this.url);
      this.url = null;
    }
    this.container.innerHTML = '';
  }

  /**
   * Captura la pantalla actual como canvas 2D normal.
   * El canvas de EmulatorJS es WebGL y no se puede leer directamente (sale en
   * negro), así que se pide una captura (Blob) a EmulatorJS y se dibuja aquí.
   */
  async captureCanvas(): Promise<HTMLCanvasElement | null> {
    const ejs = this.ejs;
    if (!ejs) return null;
    let blob: Blob | null = null;
    // 1) Captura nativa del núcleo (resolución real de la SNES, píxel a píxel).
    try {
      const raw = await Promise.resolve(ejs.gameManager?.screenshot?.());
      if (raw && raw.byteLength > 0) blob = new Blob([raw as unknown as BlobPart], { type: 'image/png' });
    } catch {
      blob = null;
    }
    // 2) Si no, captura general de EmulatorJS (escalada por su canvas WebGL).
    if (!blob) try {
      blob = await new Promise<Blob | null>((resolve) => {
        const timer = window.setTimeout(() => resolve(null), 4000);
        const done = (b: unknown) => {
          window.clearTimeout(timer);
          resolve(b instanceof Blob ? b : null);
        };
        try {
          const r = ejs.screenshot?.(done);
          if (r && typeof (r as Promise<unknown>).then === 'function') {
            (r as Promise<unknown>).then(done, () => done(null));
          }
        } catch {
          done(null);
        }
      });
    } catch {
      blob = null;
    }
    if (!blob) return null;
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

  /** Canvas donde dibuja EmulatorJS (misma resolución interna de la SNES). */
  getCanvas(): HTMLCanvasElement | null {
    const c = this.container.querySelector('canvas');
    return c instanceof HTMLCanvasElement && c.width > 0 ? c : null;
  }

  setSound(on: boolean): void {
    try {
      const ejs = this.ejs;
      if (!ejs) return;
      if (on) {
        if (ejs.volume === 0) ejs.volume = 0.7;
        ejs.setVolume?.(ejs.volume ?? 1);
      } else {
        ejs.volume = ejs.volume || 1;
        ejs.setVolume?.(0);
      }
    } catch { /* ignora */ }
  }

  restart(): void {
    try { this.ejs?.gameManager?.restart?.(); } catch { /* ignora */ }
  }

  pause(): void {
    try { this.ejs?.pause?.(); } catch { /* ignora */ }
  }

  resume(): void {
    try { this.ejs?.play?.(); } catch { /* ignora */ }
  }

  fullscreen(): void {
    try { this.ejs?.toggleFullscreen?.(true); } catch { /* ignora */ }
  }

  saveState(slot: number): boolean {
    try {
      return !!this.ejs?.gameManager?.quickSave?.(slot);
    } catch {
      return false;
    }
  }

  loadState(slot: number): void {
    try { this.ejs?.gameManager?.quickLoad?.(slot); } catch { /* ignora */ }
  }

  exportSave(): Blob | null {
    try {
      const gm = this.ejs?.gameManager;
      if (!gm?.getSaveFile) return null;
      const data = gm.getSaveFile(false);
      if (!data || !data.byteLength) return null;
      return new Blob([data as unknown as BlobPart], { type: 'application/octet-stream' });
    } catch {
      return null;
    }
  }

  async importSave(file: File): Promise<boolean> {
    try {
      const gm = this.ejs?.gameManager;
      if (!gm?.FS) return false;
      const path = gm.getSaveFilePath?.();
      if (!path) return false;
      const data = new Uint8Array(await file.arrayBuffer());
      if (gm.FS.analyzePath(path).exists) gm.FS.unlink(path);
      const dirs = path.split('/');
      dirs.pop();
      let cur = '';
      for (const d of dirs) {
        cur += (cur ? '/' : '') + d;
        if (cur && !gm.FS.analyzePath(cur).exists) gm.FS.mkdir?.(cur);
      }
      gm.FS.writeFile(path, data);
      gm.loadSaveFiles?.();
      return true;
    } catch {
      return false;
    }
  }
}
