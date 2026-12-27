import type { AppContext } from '../app';
import { clear, h } from '../lib/dom';
import { icon, type IconName } from '../lib/icons';
import { captureText } from '../lib/ocr';
import { RetroEmulator, type RetroSystem } from '../lib/retro';
import { createOcrBox } from './ocr-box';
import type { ViewModule } from './types';

const STATE_SLOTS = [1, 2, 3];

function isTypingTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}

export function createRetroView(ctx: AppContext, system: RetroSystem): ViewModule {
  const playerHost = h('div', { class: 'snes-player' });
  const emu = new RetroEmulator(playerHost);
  let loaded = false;
  let title = '';
  let active = false;
  let pausedByHide = false;
  let biosFile: File | null = null;

  const screenWrap = h('div', { class: 'snes-screen-wrap' });
  screenWrap.style.aspectRatio = system.aspect;
  const overlay = h('div', { class: 'gba-overlay' });
  const titleEl = h('span', { class: 'rom-title' }, 'Sin ROM');
  const fileInput = h('input', { type: 'file', accept: system.accept, hidden: true });
  const biosInput = h('input', { type: 'file', accept: system.bios?.accept ?? '', hidden: true });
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
  const biosStatus = h('p', { class: 'muted small' }, system.bios ? 'BIOS: sin cargar. Sin BIOS de PlayStation no arranca.' : '');

  const ocr = createOcrBox(
    ctx,
    {
      async capture(o) {
        const canvas = await emu.captureCanvas();
        if (!canvas) return null;
        return captureText(canvas, { ...o, nativeSize: system.native });
      },
    },
    {
      source: system.id,
      captureLabel: 'Capturar pantalla y traducir (F2)',
      emptyMessage: system.ocrEmpty,
    },
  );

  const frame = h(
    'div',
    { class: 'snes-frame' },
    h('div', { class: 'gba-frame-top' }, h('span', { class: `led ${system.ledClass}` }), h('span', { class: 'gba-brand' }, system.brand), titleEl),
    screenWrap,
    h(
      'div',
      { class: 'gba-frame-bottom' },
      restartBtn,
      soundBtn,
      fsBtn,
      h('span', { class: 'gba-hint' }, system.keyboardHint),
    ),
  );
  screenWrap.append(playerHost, overlay);

  const detailsBody = h(
    'div',
    { class: 'details-body' },
    h('p', { class: 'muted small' }, 'La partida del juego y los estados se guardan en este navegador (EmulatorJS). Puedes exportar e importar el archivo .sav.'),
    h('div', { class: 'row wrap' }, h('label', { class: 'field-inline' }, h('span', null, 'Estado'), slotSel), saveStateBtn, loadStateBtn),
    h('div', { class: 'row wrap' }, exportBtn, importBtn, saveInput),
    system.bios
      ? h(
          'div',
          { class: 'bios-box' },
          h('strong', null, 'BIOS de PlayStation (obligatoria)'),
          biosStatus,
          h('p', { class: 'tiny' }, system.bios.hint),
          h('div', { class: 'row wrap' }, h('button', { class: 'btn btn-small', onclick: () => biosInput.click() }, system.bios.button), biosInput),
        )
      : null,
    h('p', { class: 'muted small' }, system.coreNote),
    h('p', { class: 'muted small' }, 'No se incluyen ROMs ni BIOS de Nintendo, Sega ni Sony: usa tu copia legal.'),
  );

  const root = h(
    'div',
    { class: 'emu-layout' },
    h(
      'div',
      { class: 'emu-left' },
      frame,
      h(
        'div',
        { class: 'panel details snes-saves' },
        h('h2', null, `Guardado de ${system.short}`),
        detailsBody,
      ),
    ),
    h('div', { class: 'emu-right' }, h('div', { class: 'panel lesson-panel' }, ocr.el)),
  );
  root.append(fileInput, biosInput);

  function refresh(): void {
    restartBtn.disabled = !loaded;
    fsBtn.disabled = !loaded;
    saveStateBtn.disabled = !loaded;
    loadStateBtn.disabled = !loaded;
    exportBtn.disabled = !loaded;
    importBtn.disabled = !loaded;
    ocr.setEnabled(loaded);
  }

  function biosLabel(): string {
    if (!biosFile) return 'BIOS: sin cargar. Sin BIOS de PlayStation no arranca.';
    return `BIOS cargada: ${biosFile.name}. Lista para arrancar.`;
  }

  function showStart(): void {
    if (system.bios) biosStatus.textContent = biosLabel();
    clear(overlay);
    overlay.hidden = false;
    overlay.classList.add('gba-overlay-start');
    const card = h(
      'div',
      { class: 'overlay-card' },
      h('span', { class: 'overlay-icon' }, icon(system.icon)),
      h('h3', null, `Carga tu propia ROM de ${system.name}`),
      h('p', null, system.startText),
    );
    if (system.bios) {
      card.append(
        h(
          'p',
          { class: `bios-line ${biosFile ? 'bios-ok' : 'bios-missing'}` },
          biosFile ? `BIOS: ${biosFile.name}` : 'BIOS: sin cargar · sin BIOS no arranca',
        ),
        h(
          'div',
          { class: 'row wrap center' },
          h('button', { class: 'btn btn-primary', onclick: () => biosInput.click() }, system.bios.button),
          h('button', { class: 'btn btn-primary', disabled: !biosFile, onclick: () => fileInput.click() }, system.startButton),
        ),
        h('p', { class: 'tiny muted' }, system.bios.hint),
      );
    } else {
      card.append(h('button', { class: 'btn btn-primary', onclick: () => fileInput.click() }, system.startButton));
    }
    card.append(h('p', { class: 'tiny muted' }, 'No se incluyen ROMs ni BIOS de Nintendo, Sega ni Sony. Usa tu copia legal.'));
    overlay.append(card);
  }

  function showLoading(msg: string): void {
    clear(overlay);
    overlay.hidden = false;
    overlay.classList.remove('gba-overlay-start');
    overlay.append(h('div', { class: 'overlay-card' }, h('span', { class: 'spinner' }), h('p', null, msg)));
  }

  async function loadRomFile(file: File): Promise<void> {
    if (system.bios && !biosFile) {
      ctx.toast('Sin BIOS de PlayStation no se puede arrancar. Carga tu propia BIOS (.bin) primero.', 'warn');
      showStart();
      return;
    }
    screenWrap.style.aspectRatio = system.aspectFor ? system.aspectFor(file) : system.aspect;
    showLoading(`Cargando emulador de ${system.short}… (la primera vez descarga EmulatorJS y su núcleo; puede tardar unos segundos)`);
    try {
      const info = await emu.load({ system, file, bios: biosFile, soundOn: ctx.settings.soundOn });
      title = info.title;
      titleEl.textContent = `${info.title} · ${system.short}`;
      overlay.hidden = true;
      clear(overlay);
      loaded = true;
      refresh();
      ctx.toast(`ROM de ${system.short} cargada: ${info.title}.`, 'ok');
    } catch (err) {
      loaded = false;
      refresh();
      ctx.toast((err as Error).message, 'error');
      showStart();
      overlay.querySelector('.overlay-card')?.append(h('p', { class: 'tiny muted' }, (err as Error).message));
    }
  }

  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    fileInput.value = '';
    if (file) void loadRomFile(file);
  });
  biosInput.addEventListener('change', () => {
    const file = biosInput.files?.[0];
    biosInput.value = '';
    if (!file || !system.bios) return;
    try {
      system.bios.validate(file);
      biosFile = file;
      biosStatus.textContent = biosLabel();
      ctx.toast(`BIOS cargada: ${file.name}.`, 'ok');
      if (!loaded) showStart();
    } catch (err) {
      ctx.toast((err as Error).message, 'error');
    }
  });
  saveInput.addEventListener('change', async () => {
    const file = saveInput.files?.[0];
    saveInput.value = '';
    if (!file) return;
    const ok = await emu.importSave(file);
    ctx.toast(ok ? 'Partida .sav importada.' : 'No se pudo importar el .sav.', ok ? 'ok' : 'error');
  });

  restartBtn.addEventListener('click', () => {
    if (loaded) {
      emu.restart();
      ctx.toast('Juego reiniciado.', 'ok');
    }
  });
  soundBtn.addEventListener('click', () => {
    ctx.settings.soundOn = !ctx.settings.soundOn;
    ctx.persistSettings();
    emu.setSound(ctx.settings.soundOn);
    renderSoundLabel();
  });
  fsBtn.addEventListener('click', () => emu.fullscreen());
  saveStateBtn.addEventListener('click', async () => {
    if (!loaded) return;
    const ok = await emu.saveState(Number(slotSel.value));
    ctx.toast(ok ? `Estado guardado en la ranura ${slotSel.value}.` : 'No se pudo guardar el estado.', ok ? 'ok' : 'warn');
  });
  loadStateBtn.addEventListener('click', async () => {
    if (!loaded) return;
    const ok = await emu.loadState(Number(slotSel.value));
    ctx.toast(ok ? `Estado cargado de la ranura ${slotSel.value}.` : 'No se pudo cargar el estado.', ok ? 'ok' : 'warn');
  });
  exportBtn.addEventListener('click', async () => {
    const blob = await emu.exportSave();
    if (!blob) {
      ctx.toast('Este juego aún no tiene datos de guardado.', 'warn');
      return;
    }
    const a = h('a', { href: URL.createObjectURL(blob), download: `${title || `lexiboy-${system.id}`}.sav` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    ctx.toast('Archivo .sav exportado.', 'ok');
  });
  importBtn.addEventListener('click', () => {
    if (!loaded) {
      ctx.toast('Carga primero la ROM y después importa el .sav.', 'warn');
      return;
    }
    saveInput.click();
  });

  frame.addEventListener('dragover', (e) => {
    e.preventDefault();
    frame.classList.add('drag-over');
  });
  frame.addEventListener('dragleave', () => frame.classList.remove('drag-over'));
  frame.addEventListener('drop', (e) => {
    e.preventDefault();
    frame.classList.remove('drag-over');
    const file = e.dataTransfer?.files?.[0];
    if (file) void loadRomFile(file);
  });

  window.addEventListener('keydown', (e) => {
    if (!active || !loaded) return;
    if (isTypingTarget(e.target)) return;
    if (e.code === 'F2') {
      e.preventDefault();
      ocr.triggerCapture();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    emu.forwardKey({ code: e.code, key: e.key, keyCode: e.keyCode, down: true, repeat: e.repeat });
    e.preventDefault();
  });
  window.addEventListener('keyup', (e) => {
    if (!active || !loaded) return;
    if (isTypingTarget(e.target)) return;
    emu.forwardKey({ code: e.code, key: e.key, keyCode: e.keyCode, down: false });
  });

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
      if (loaded && pausedByHide) {
        emu.resume();
        pausedByHide = false;
      }
    },
    onHide() {
      active = false;
      if (loaded) {
        emu.pause();
        pausedByHide = true;
      }
    },
  };
}
