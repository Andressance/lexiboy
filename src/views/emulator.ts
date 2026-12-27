import type { AppContext } from '../app';
import type { SaveStateMeta } from '../types';
import { clear, formatRelative, h } from '../lib/dom';
import { OCR_LANGS } from '../lib/lang';
import { GbaEmulator, type ButtonName } from '../lib/emulator';
import { captureText } from '../lib/ocr';
import { translateText } from '../lib/translate';
import { createLessonPanel } from './lesson';
import type { ViewModule } from './types';

const KEY_MAP: Record<string, ButtonName> = {
  ArrowUp: 'UP',
  ArrowDown: 'DOWN',
  ArrowLeft: 'LEFT',
  ArrowRight: 'RIGHT',
  KeyW: 'UP',
  KeyS: 'DOWN',
  KeyA: 'LEFT',
  KeyD: 'RIGHT',
  KeyJ: 'A',
  KeyZ: 'A',
  KeyK: 'B',
  KeyX: 'B',
  Enter: 'START',
  ShiftLeft: 'SELECT',
  ShiftRight: 'SELECT',
  KeyQ: 'L',
  KeyE: 'R',
};

const SLOTS: { id: string; label: string }[] = [
  { id: 'quick', label: 'Rápido' },
  { id: '1', label: 'Ranura 1' },
  { id: '2', label: 'Ranura 2' },
  { id: '3', label: 'Ranura 3' },
];

function isTypingTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}

export function createEmulatorView(ctx: AppContext): ViewModule {
  const emu = new GbaEmulator();
  let active = false;
  let wasRunning = false;
  let ready = false;
  let busyCapture = false;

  const canvas = h('canvas', { id: 'gba-canvas', width: 480, height: 320, 'aria-label': 'Pantalla de Game Boy Advance' });
  const overlay = h('div', { class: 'gba-overlay' });
  const statusDot = h('span', { class: 'led', title: 'Estado' });
  const titleEl = h('span', { class: 'rom-title' }, 'Sin ROM');
  const pauseBtn = h('button', { class: 'btn btn-small', disabled: true }, 'Pausa');
  const restartBtn = h('button', { class: 'btn btn-small', disabled: true }, 'Reiniciar');
  const soundBtn = h('button', { class: 'btn btn-small' }, ctx.settings.soundOn ? '🔊 Sonido' : '🔇 Silenciado');
  const fileInput = h('input', { type: 'file', accept: '.gba,.GBA,application/octet-stream', hidden: true });
  const slotsEl = h('div', { class: 'slots' });

  const ocrLangSel = h(
    'select',
    { class: 'select', 'aria-label': 'Idioma del texto en pantalla' },
    ...OCR_LANGS.map((l) => h('option', { value: l.value, selected: l.value === ctx.settings.ocrLang }, l.label)),
  );
  const bottomOnly = h('input', { type: 'checkbox', checked: ctx.settings.ocrBottomOnly });
  const autoTranslate = h('input', { type: 'checkbox', checked: ctx.settings.autoTranslate });
  const ocrText = h('textarea', {
    class: 'textarea',
    rows: 3,
    placeholder: 'El texto leído de la pantalla aparece aquí. Puedes corregirlo antes de traducir.',
    spellcheck: 'false',
  });
  const captureBtn = h('button', { class: 'btn btn-primary', disabled: true }, '🎯 Capturar pantalla y traducir (F2)');
  const translateBtn = h('button', { class: 'btn' }, 'Traducir texto');
  const providerNote = h('p', { class: 'muted small' });

  const lesson = createLessonPanel(
    ctx,
    'Carga un juego, abre un diálogo y pulsa «Capturar pantalla y traducir». También puedes escribir una frase abajo y pulsar «Traducir texto».',
  );

  const root = h(
    'div',
    { class: 'emu-layout' },
    h(
      'div',
      { class: 'emu-left' },
      h(
        'div',
        { class: 'gba-frame' },
        h('div', { class: 'gba-frame-top' }, statusDot, h('span', { class: 'gba-brand' }, 'LexiBoy ADVANCE'), titleEl),
        h('div', { class: 'gba-screen-wrap' }, canvas, overlay),
        h('div', { class: 'gba-frame-bottom' }, pauseBtn, restartBtn, soundBtn, h('span', { class: 'gba-hint' }, 'Teclado: flechas/WASD mover · J/Z = A · K/X = B · Enter = Start')),
      ),
      buildTouchControls(),
      h(
        'details',
        { class: 'panel details' },
        h('summary', null, 'Guardado, controles y BIOS'),
        h(
          'div',
          { class: 'details-body' },
          h(
            'p',
            { class: 'muted small' },
            'El guardado propio del juego (memoria de la batería) se conserva solo en este navegador. Las ranuras guardan el estado completo (partida instantánea) en este navegador. Puedes exportar e importar el archivo .sav.',
          ),
          slotsEl,
          h(
            'div',
            { class: 'row wrap' },
            h('button', { class: 'btn btn-small', onclick: () => exportSave() }, 'Exportar .sav'),
            h('button', { class: 'btn btn-small', onclick: () => importInput.click() }, 'Importar .sav'),
            h('input', {
              type: 'file',
              accept: '.sav,.SAV',
              hidden: true,
              onchange: async (e: Event) => {
                const input = e.target as HTMLInputElement;
                const file = input.files?.[0];
                input.value = '';
                if (!file) return;
                if (!emu.loaded) {
                  ctx.toast('Carga primero la ROM y después importa el .sav.', 'warn');
                  return;
                }
                const ok = await emu.importSaveFile(file);
                ctx.toast(ok ? 'Partida .sav importada.' : 'No se pudo importar el .sav.', ok ? 'ok' : 'error');
              },
            }),
          ),
          h(
            'p',
            { class: 'muted small' },
            'BIOS: LexiBoy usa una BIOS libre y mínima incluida en gbajs2. No se incluye la BIOS de Nintendo; si tu juego la necesita, no hace falta descargarla para jugar a la mayoría de títulos. El núcleo es gbajs2 (licencia BSD, basado en GBA.js de Jeffrey Pfau).',
          ),
          h('div', { class: 'row wrap' }, h('button', { class: 'btn btn-small btn-primary', onclick: () => fileInput.click() }, 'Cambiar de ROM (.gba)')),
          fileInput,
        ),
      ),
    ),
    h(
      'div',
      { class: 'emu-right' },
      h(
        'div',
        { class: 'panel lesson-panel' },
        h('div', { class: 'panel-head' }, h('h2', null, 'Lección'), h('button', { class: 'btn btn-small btn-ghost', onclick: () => ctx.navigate('ajustes') }, 'Cambiar de traductor')),
        providerNote,
        h(
          'div',
          { class: 'capture-row' },
          captureBtn,
          h('label', { class: 'field-inline' }, h('span', null, 'Idioma OCR'), ocrLangSel),
        ),
        h('label', { class: 'check' }, bottomOnly, h('span', null, 'Leer solo la zona inferior (cuadro de diálogo)')),
        ocrText,
        h(
          'div',
          { class: 'row wrap' },
          translateBtn,
          h('label', { class: 'check' }, autoTranslate, h('span', null, 'Traducir automáticamente al capturar')),
        ),
        lesson.el,
      ),
    ),
  );

  const importInput = root.querySelector<HTMLInputElement>('input[type="file"][accept=".sav,.SAV"]')!;

  function buildTouchControls(): HTMLElement {
    const mk = (label: string, btn: ButtonName, cls = '') => {
      const b = h('button', { class: `pad-btn ${cls}`, type: 'button', 'aria-label': btn }, label);
      const down = (e: PointerEvent) => {
        e.preventDefault();
        (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
        emu.resumeAudio();
        emu.setKey(btn, true);
      };
      const up = (e: PointerEvent) => {
        e.preventDefault();
        emu.setKey(btn, false);
      };
      b.addEventListener('pointerdown', down);
      b.addEventListener('pointerup', up);
      b.addEventListener('pointercancel', up);
      b.addEventListener('pointerleave', up);
      b.addEventListener('contextmenu', (e) => e.preventDefault());
      return b;
    };

    return h(
      'div',
      { class: 'touch-controls' },
      h('div', { class: 'shoulders' }, mk('L', 'L', 'shoulder'), mk('R', 'R', 'shoulder')),
      h(
        'div',
        { class: 'touch-main' },
        h(
          'div',
          { class: 'dpad' },
          mk('▲', 'UP', 'dpad-up'),
          mk('◀', 'LEFT', 'dpad-left'),
          mk('▶', 'RIGHT', 'dpad-right'),
          mk('▼', 'DOWN', 'dpad-down'),
        ),
        h(
          'div',
          { class: 'mid-btns' },
          mk('SELECT', 'SELECT', 'pill-btn'),
          mk('START', 'START', 'pill-btn'),
        ),
        h(
          'div',
          { class: 'ab-btns' },
          mk('B', 'B', 'round-btn'),
          mk('A', 'A', 'round-btn'),
        ),
      ),
    );
  }

  function updateProviderNote(): void {
    const s = ctx.settings;
    let txt: string;
    if (s.provider === 'offline') txt = 'Traductor: diccionario local (sin IA). Traducción aproximada; cambia a IA en Ajustes para frases completas.';
    else if (s.provider === 'browser') txt = `Traductor: IA en el navegador (${s.browserModel.split('/').pop()}). La primera vez descarga el modelo.`;
    else txt = `Traductor: Ollama en ${s.ollamaUrl} (${s.ollamaModel}).`;
    providerNote.textContent = txt;
  }

  function setOverlayStart(): void {
    clear(overlay);
    overlay.hidden = false;
    overlay.classList.add('gba-overlay-start');
    overlay.append(
      h('div', { class: 'overlay-card' },
        h('span', { class: 'overlay-icon' }, '🕹️'),
        h('h3', null, 'Carga tu propia ROM .gba'),
        h('p', null, 'Arrastra aquí un archivo .gba o elígelo desde tu equipo.'),
        h('button', { class: 'btn btn-primary', onclick: () => fileInput.click() }, 'Elegir archivo .gba'),
        h('p', { class: 'tiny muted' }, 'LexiBoy no incluye ni distribuye ROMs, BIOS ni juegos de Nintendo. Usa solo tu copia legal.'),
      ),
    );
  }

  function setOverlayLoading(msg: string): void {
    clear(overlay);
    overlay.hidden = false;
    overlay.classList.remove('gba-overlay-start');
    overlay.append(h('div', { class: 'overlay-card' }, h('span', { class: 'spinner' }), h('p', null, msg)));
  }

  function refreshControls(): void {
    pauseBtn.disabled = !emu.loaded;
    restartBtn.disabled = !emu.loaded;
    captureBtn.disabled = !emu.loaded || busyCapture;
    pauseBtn.textContent = emu.running ? 'Pausa' : 'Reanudar';
  }

  async function loadRomFile(file: File): Promise<void> {
    if (!ready) {
      ctx.toast('El emulador aún está cargando. Espera un segundo.', 'warn');
      return;
    }
    setOverlayLoading('Cargando ROM…');
    try {
      emu.resumeAudio();
      const info = await emu.loadRom(file);
      titleEl.textContent = `${info.title} · ${info.code}`;
      overlay.hidden = true;
      clear(overlay);
      emu.setSound(ctx.settings.soundOn);
      emu.start();
      refreshControls();
      await renderSlots();
      ctx.toast(`ROM cargada: ${info.title}.`, 'ok');
      canvas.focus();
    } catch (err) {
      ctx.toast((err as Error).message, 'error');
      if (emu.loaded) overlay.hidden = true;
      else setOverlayStart();
    }
  }

  async function renderSlots(): Promise<void> {
    clear(slotsEl);
    if (!emu.loaded) {
      slotsEl.append(h('p', { class: 'muted small' }, 'Carga una ROM para ver sus ranuras.'));
      return;
    }
    let states: SaveStateMeta[] = [];
    try {
      states = await emu.listStates();
    } catch {
      states = [];
    }
    const row = h('div', { class: 'slot-grid' });
    for (const slot of SLOTS) {
      const meta = states.find((m) => m.key.endsWith(`:${slot.id}`));
      const card = h('div', { class: 'slot-card' });
      card.append(
        meta?.thumbnail
          ? h('img', { class: 'slot-thumb', src: meta.thumbnail, alt: `Vista previa de ${slot.label}` })
          : h('div', { class: 'slot-thumb slot-empty' }, '—'),
        h('div', { class: 'slot-info' },
          h('strong', null, slot.label),
          h('span', { class: 'muted small' }, meta ? formatRelative(meta.savedAt) : 'vacía'),
        ),
      );
      const btns = h('div', { class: 'slot-btns' });
      btns.append(
        h('button', { class: 'btn btn-tiny', onclick: () => saveSlot(slot.id) }, 'Guardar'),
        h('button', { class: 'btn btn-tiny', disabled: !meta, onclick: () => loadSlot(slot.id) }, 'Cargar'),
      );
      if (meta) btns.append(h('button', { class: 'btn btn-tiny btn-ghost', title: 'Borrar', onclick: () => deleteSlot(meta.key) }, '🗑'));
      card.append(btns);
      row.append(card);
    }
    slotsEl.append(row);
  }

  async function saveSlot(slot: string): Promise<void> {
    try {
      await emu.saveState(slot);
      ctx.toast('Estado guardado.', 'ok');
      await renderSlots();
    } catch (err) {
      ctx.toast((err as Error).message, 'error');
    }
  }

  async function loadSlot(slot: string): Promise<void> {
    try {
      const wasRunning = emu.running;
      emu.pause();
      const meta = await emu.loadState(slot);
      if (!meta) {
        ctx.toast('Esa ranura está vacía.', 'warn');
        return;
      }
      if (wasRunning) emu.start();
      refreshControls();
      ctx.toast(`Estado cargado (${formatRelative(meta.savedAt)}).`, 'ok');
    } catch (err) {
      ctx.toast((err as Error).message, 'error');
    }
  }

  async function deleteSlot(key: string): Promise<void> {
    await emu.deleteState(key);
    await renderSlots();
  }

  function exportSave(): void {
    if (!emu.loaded) {
      ctx.toast('Carga un juego primero.', 'warn');
      return;
    }
    emu.flushSave();
    const ok = emu.exportSaveFile();
    ctx.toast(ok ? 'Archivo .sav exportado.' : 'Este juego aún no tiene datos de guardado.', ok ? 'ok' : 'warn');
  }

  async function translateCurrentText(): Promise<void> {
    const text = ocrText.value.trim();
    if (!text) {
      ctx.toast('No hay texto para traducir.', 'warn');
      return;
    }
    lesson.setBusy(true, 'Traduciendo…');
    try {
      const line = await translateText({
        text,
        lang: 'auto',
        source: 'gba',
        settings: ctx.settings,
        onProgress: (msg, pct) => lesson.setBusy(true, msg, pct),
      });
      lesson.setBusy(false);
      lesson.show(line);
      ctx.addLesson(line);
    } catch (err) {
      lesson.setBusy(false);
      ctx.toast((err as Error).message, 'error');
    }
  }

  async function captureAndTranslate(): Promise<void> {
    if (busyCapture) return;
    if (!emu.loaded) {
      ctx.toast('Carga un juego primero.', 'warn');
      return;
    }
    const src = emu.getScreenSource();
    if (!src) {
      ctx.toast('No hay imagen en la pantalla.', 'warn');
      return;
    }
    busyCapture = true;
    refreshControls();
    try {
      const wasRunning = emu.running;
      // Con el juego en pausa la captura es más fiable.
      emu.pause();
      refreshControls();
      lesson.setBusy(true, 'Iniciando OCR…', 0);
      let text = '';
      try {
        text = await captureText(src, {
          bottomOnly: bottomOnly.checked,
          lang: ocrLangSel.value,
          onProgress: (msg, pct) => lesson.setBusy(true, msg, pct),
        });
      } catch (err) {
        lesson.setBusy(false);
        ctx.toast(`OCR: ${(err as Error).message}`, 'error');
      }
      if (wasRunning) emu.start();
      refreshControls();

      if (text) {
        ocrText.value = text;
        lesson.setBusy(false);
        if (autoTranslate.checked) {
          await translateCurrentText();
        } else {
          ctx.toast('Texto capturado. Revísalo y pulsa «Traducir texto».', 'ok');
        }
      } else {
        lesson.setBusy(false);
        ctx.toast('No se detectó texto. Prueba desmarcar «Solo zona inferior», cambia el idioma OCR o escribe la frase a mano.', 'warn');
      }
    } finally {
      busyCapture = false;
      refreshControls();
    }
  }

  // ---------- eventos ----------
  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    fileInput.value = '';
    if (file) void loadRomFile(file);
  });

  pauseBtn.addEventListener('click', () => {
    if (!emu.loaded) return;
    if (emu.running) emu.pause();
    else emu.start();
    refreshControls();
  });
  restartBtn.addEventListener('click', async () => {
    if (!emu.loaded) return;
    try {
      await emu.restart();
      emu.start();
      refreshControls();
      ctx.toast('Juego reiniciado.', 'ok');
    } catch (err) {
      ctx.toast((err as Error).message, 'error');
    }
  });
  soundBtn.addEventListener('click', () => {
    ctx.settings.soundOn = !ctx.settings.soundOn;
    ctx.persistSettings();
    emu.setSound(ctx.settings.soundOn);
    emu.resumeAudio();
    soundBtn.textContent = ctx.settings.soundOn ? '🔊 Sonido' : '🔇 Silenciado';
  });
  captureBtn.addEventListener('click', () => void captureAndTranslate());
  translateBtn.addEventListener('click', () => void translateCurrentText());
  ocrText.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      void translateCurrentText();
    }
  });
  ocrLangSel.addEventListener('change', () => {
    ctx.settings.ocrLang = ocrLangSel.value;
    ctx.persistSettings();
  });
  bottomOnly.addEventListener('change', () => {
    ctx.settings.ocrBottomOnly = bottomOnly.checked;
    ctx.persistSettings();
  });
  autoTranslate.addEventListener('change', () => {
    ctx.settings.autoTranslate = autoTranslate.checked;
    ctx.persistSettings();
  });

  // Arrastrar y soltar ROM sobre la consola.
  const frame = root.querySelector<HTMLElement>('.gba-frame')!;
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

  // Teclado.
  window.addEventListener('keydown', (e) => {
    if (!active || isTypingTarget(e.target)) return;
    if (e.code === 'F2' || e.code === 'F4' || e.code === 'F5') {
      e.preventDefault();
      if (!emu.loaded) return;
      if (e.code === 'F2') void captureAndTranslate();
      else if (e.code === 'F4') void saveSlot('quick');
      else if (e.code === 'F5') void loadSlot('quick');
      return;
    }
    const btn = KEY_MAP[e.code];
    if (!btn || !emu.loaded) return;
    e.preventDefault();
    emu.resumeAudio();
    emu.setKey(btn, true);
  });

  window.addEventListener('keyup', (e) => {
    const btn = KEY_MAP[e.code];
    if (!btn) return;
    emu.setKey(btn, false);
  });

  window.addEventListener('blur', () => emu.releaseAllKeys());

  // Footer/overlay drag & drop global while this view is visible.
  const onDocDragOver = (e: DragEvent) => {
    if (active) e.preventDefault();
  };
  document.addEventListener('dragover', onDocDragOver);

  return {
    el: root,
    async mount() {
      updateProviderNote();
      setOverlayLoading('Cargando emulador…');
      refreshControls();
      slotsEl.append(h('p', { class: 'muted small' }, 'Carga una ROM para ver sus ranuras.'));
      try {
        await emu.init(canvas);
        ready = true;
        emu.setSound(ctx.settings.soundOn);
        emu.onError = (msg) => {
          ctx.toast(`El juego se detuvo: ${msg}`, 'error');
          refreshControls();
        };
        setOverlayStart();
      } catch (err) {
        clear(overlay);
        overlay.append(h('div', { class: 'overlay-card' }, h('p', null, `No se pudo cargar el emulador: ${(err as Error).message}`)));
      }
      refreshControls();
    },
    onShow() {
      active = true;
      updateProviderNote();
      if (wasRunning && emu.loaded) {
        emu.start();
        wasRunning = false;
      }
      refreshControls();
      void renderSlots();
    },
    onHide() {
      active = false;
      if (emu.loaded && emu.running) {
        wasRunning = true;
        emu.pause();
        emu.flushSave();
      }
      emu.releaseAllKeys();
    },
  };
}
