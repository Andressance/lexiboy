import type { AppContext } from '../app';
import { clear, h } from '../lib/dom';
import { icon, type IconName } from '../lib/icons';
import { captureText } from '../lib/ocr';
import { SnesEmulator } from '../lib/snes';
import { createOcrBox } from './ocr-box';
import type { ViewModule } from './types';

const STATE_SLOTS = [1, 2, 3];

export function createSnesView(ctx: AppContext): ViewModule {
  const playerHost = h('div', { class: 'snes-player' });
  const snes = new SnesEmulator(playerHost);
  let loaded = false;
  let title = '';
  let active = false;

  const screenWrap = h('div', { class: 'snes-screen-wrap' });
  const overlay = h('div', { class: 'gba-overlay' });
  const titleEl = h('span', { class: 'rom-title' }, 'Sin ROM');
  const fileInput = h('input', { type: 'file', accept: '.sfc,.smc,.fig,.SFC,.SMC', hidden: true });
  const saveInput = h('input', { type: 'file', accept: '.sav,.SAV', hidden: true });
  const restartBtn = h('button', { class: 'btn btn-small', disabled: true }, 'Reiniciar');
  const soundBtn = h('button', { class: 'btn btn-small' });
  function renderSoundLabel(): void {
    clear(soundBtn);
    soundBtn.append(icon(ctx.settings.soundOn ? 'soundOn' : 'soundOff'), ctx.settings.soundOn ? 'Sonido' : 'Silencio');
  }
  renderSoundLabel();
  const withIcon = (name: IconName, label: string): Array<HTMLElement | string> => [icon(name), label];
  const fsBtn = h('button', { class: 'btn btn-small', disabled: true }, ...withIcon('expand', 'Pantalla completa'));
  const slotSel = h('select', { class: 'select select-small', 'aria-label': 'Ranura de estado' }, ...STATE_SLOTS.map((n) => h('option', { value: String(n) }, `Ranura ${n}`)));
  const saveStateBtn = h('button', { class: 'btn btn-small', disabled: true }, ...withIcon('save', 'Guardar estado'));
  const loadStateBtn = h('button', { class: 'btn btn-small', disabled: true }, ...withIcon('load', 'Cargar estado'));
  const exportBtn = h('button', { class: 'btn btn-small', disabled: true }, 'Exportar .sav');
  const importBtn = h('button', { class: 'btn btn-small', disabled: true }, 'Importar .sav');

  const ocr = createOcrBox(
    ctx,
    {
      async capture(o) {
        const canvas = (await snes.captureCanvas()) ?? snes.getCanvas();
        if (!canvas) return null;
        return captureText(canvas, { ...o, nativeSize: { w: 256, h: 224 } });
      },
    },
    {
      source: 'snes',
      captureLabel: 'Capturar pantalla y traducir (F2)',
      emptyMessage: 'Carga una ROM de SNES, abre un diálogo y pulsa «Capturar pantalla y traducir». También puedes escribir una frase y pulsar «Traducir texto».',
    },
  );

  const root = h(
    'div',
    { class: 'emu-layout' },
    h(
      'div',
      { class: 'emu-left' },
      h(
        'div',
        { class: 'snes-frame' },
        h('div', { class: 'gba-frame-top' }, h('span', { class: 'led led-snes' }), h('span', { class: 'gba-brand' }, 'LexiBoy Super'), titleEl),
        screenWrap,
        h(
          'div',
          { class: 'gba-frame-bottom' },
          restartBtn,
          soundBtn,
          fsBtn,
          h('span', { class: 'gba-hint' }, 'Teclado: flechas para cruzar, Z/X = A/B, A/S = X/Y, Enter = Start, Shift = Select. En móvil, mando en pantalla.'),
        ),
      ),
      h(
        'div',
        { class: 'panel details snes-saves' },
        h('h2', null, 'Guardado de SNES'),
        h('p', { class: 'muted small' }, 'La partida del juego y los estados se guardan en este navegador (EmulatorJS). Puedes exportar e importar el archivo .sav.'),
        h('div', { class: 'row wrap' }, h('label', { class: 'field-inline' }, h('span', null, 'Estado'), slotSel), saveStateBtn, loadStateBtn),
        h('div', { class: 'row wrap' }, exportBtn, importBtn, saveInput),
        h('p', { class: 'muted small' }, 'Emulador: EmulatorJS (GPL-3.0) con el núcleo snes9x, cargado desde su CDN oficial la primera vez que se usa. No se incluyen ROMs ni BIOS de Nintendo: usa tu copia legal.'),
      ),
    ),
    h('div', { class: 'emu-right' }, h('div', { class: 'panel lesson-panel' }, ocr.el)),
  );
  screenWrap.append(playerHost, overlay);

  function refresh(): void {
    restartBtn.disabled = !loaded;
    fsBtn.disabled = !loaded;
    saveStateBtn.disabled = !loaded;
    loadStateBtn.disabled = !loaded;
    exportBtn.disabled = !loaded;
    importBtn.disabled = !loaded;
    ocr.setEnabled(loaded);
  }

  function showStart(): void {
    clear(overlay);
    overlay.hidden = false;
    overlay.classList.add('gba-overlay-start');
    overlay.append(
      h('div', { class: 'overlay-card' },
        h('span', { class: 'overlay-icon' }, icon('snes')),
        h('h3', null, 'Carga tu propia ROM de Super Nintendo'),
        h('p', null, 'Arrastra un .sfc o .smc o elígelo desde tu equipo.'),
        h('button', { class: 'btn btn-primary', onclick: () => fileInput.click() }, 'Elegir archivo .sfc / .smc'),
        h('p', { class: 'tiny muted' }, 'No se incluyen ROMs ni BIOS de Nintendo. Usa tu copia legal.'),
      ),
    );
  }

  function showLoading(msg: string): void {
    clear(overlay);
    overlay.hidden = false;
    overlay.classList.remove('gba-overlay-start');
    overlay.append(h('div', { class: 'overlay-card' }, h('span', { class: 'spinner' }), h('p', null, msg)));
  }

  async function loadRomFile(file: File): Promise<void> {
    showLoading('Cargando emulador de SNES… (la primera vez descarga EmulatorJS y su núcleo, unos segundos)');
    try {
      const info = await snes.load(file);
      title = info.title;
      titleEl.textContent = `${info.title} · SNES`;
      overlay.hidden = true;
      clear(overlay);
      loaded = true;
      snes.setSound(ctx.settings.soundOn);
      refresh();
      ctx.toast(`ROM de SNES cargada: ${info.title}.`, 'ok');
    } catch (err) {
      loaded = false;
      refresh();
      ctx.toast((err as Error).message, 'error');
      showStart();
      const p = h('p', { class: 'tiny muted' }, (err as Error).message);
      overlay.querySelector('.overlay-card')?.append(p);
    }
  }

  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    fileInput.value = '';
    if (file) void loadRomFile(file);
  });
  saveInput.addEventListener('change', async () => {
    const file = saveInput.files?.[0];
    saveInput.value = '';
    if (!file) return;
    const ok = await snes.importSave(file);
    ctx.toast(ok ? 'Partida .sav importada.' : 'No se pudo importar el .sav.', ok ? 'ok' : 'error');
  });

  restartBtn.addEventListener('click', () => { if (loaded) { snes.restart(); ctx.toast('Juego reiniciado.', 'ok'); } });
  soundBtn.addEventListener('click', () => {
    ctx.settings.soundOn = !ctx.settings.soundOn;
    ctx.persistSettings();
    snes.setSound(ctx.settings.soundOn);
    renderSoundLabel();
  });
  fsBtn.addEventListener('click', () => snes.fullscreen());
  saveStateBtn.addEventListener('click', () => {
    if (!loaded) return;
    const ok = snes.saveState(Number(slotSel.value));
    ctx.toast(ok ? `Estado guardado en la ranura ${slotSel.value}.` : 'No se pudo guardar el estado.', ok ? 'ok' : 'warn');
  });
  loadStateBtn.addEventListener('click', () => {
    if (!loaded) return;
    snes.loadState(Number(slotSel.value));
    ctx.toast(`Estado cargado de la ranura ${slotSel.value}.`, 'ok');
  });
  exportBtn.addEventListener('click', () => {
    const blob = snes.exportSave();
    if (!blob) { ctx.toast('Este juego aún no tiene datos de guardado.', 'warn'); return; }
    const a = h('a', { href: URL.createObjectURL(blob), download: `${title || 'lexiboy-snes'}.sav` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    ctx.toast('Archivo .sav exportado.', 'ok');
  });
  importBtn.addEventListener('click', () => {
    if (!loaded) { ctx.toast('Carga primero la ROM y después importa el .sav.', 'warn'); return; }
    saveInput.click();
  });

  const frame = root.querySelector<HTMLElement>('.snes-frame')!;
  frame.addEventListener('dragover', (e) => { e.preventDefault(); frame.classList.add('drag-over'); });
  frame.addEventListener('dragleave', () => frame.classList.remove('drag-over'));
  frame.addEventListener('drop', (e) => {
    e.preventDefault();
    frame.classList.remove('drag-over');
    const file = e.dataTransfer?.files?.[0];
    if (file) void loadRomFile(file);
  });

  window.addEventListener('keydown', (e) => {
    if (!active || !loaded) return;
    if (e.code === 'F2') {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return;
      e.preventDefault();
      ocr.triggerCapture();
    }
  });

  root.append(fileInput);

  return {
    el: root,
    mount() {
      ocr.refreshProviderNote();
      showStart();
      refresh();
    },
    onShow() {
      active = true;
      ocr.refreshProviderNote();
      refresh();
    },
    onHide() {
      active = false;
    },
  };
}
