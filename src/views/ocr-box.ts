import type { AppContext } from '../app';
import type { LangCode, LessonLine, SourceId } from '../types';
import { DICT } from '../data/dictionary';
import { clear, h } from '../lib/dom';
import { OCR_LANGS, normalizeText } from '../lib/lang';
import { captureText, type CaptureOptions, type DoubtfulWord, type OcrResult } from '../lib/ocr';
import { translateText } from '../lib/translate';
import { ocrConfusionVariants } from '../lib/wordbreak';
import { createLessonPanel } from './lesson';

export interface CaptureProvider {
  /** Devuelve la captura o null si no hay imagen disponible. */
  capture(opts: CaptureOptions): Promise<OcrResult | null>;
  /** Avisa al proveedor de que empieza o termina una captura (p. ej. para pausar). */
  setCapturing?(busy: boolean): void;
}

export interface OcrBoxOptions {
  source: SourceId;
  emptyMessage: string;
  captureLabel?: string;
  hint?: string;
}

export interface OcrBox {
  el: HTMLElement;
  setEnabled(enabled: boolean): void;
  refreshProviderNote(): void;
  triggerCapture(): void;
  translateNow(): Promise<void>;
}

/** Convierte el código OCR de Tesseract en idioma de LexiBoy. */
export function ocrLangToLang(code: string): LangCode {
  const map: Record<string, LangCode> = { eng: 'eng', jpn: 'jpn', fra: 'fra', deu: 'deu', spa: 'spa', por: 'por', ita: 'ita' };
  return map[code] ?? 'eng';
}

/** Mejores candidatos para corregir una palabra dudosa del OCR. */
export function correctionSuggestions(word: string, lang: LangCode): string[] {
  const dict = DICT[lang] ?? {};
  const out: string[] = [];
  const variants = ocrConfusionVariants(word);
  for (const v of variants) {
    const key = normalizeText(v);
    if (key && dict[key] && !out.includes(v)) out.push(v);
  }
  if (!out.length) {
    for (const v of variants) {
      const clean = v.replace(/[^\p{L}'-]/gu, '');
      if (clean.length >= 2 && clean !== word && /^[\p{L}'-]+$/u.test(clean)) out.push(clean);
    }
  }
  return out.slice(0, 6);
}

export function createOcrBox(ctx: AppContext, provider: CaptureProvider, opts: OcrBoxOptions): OcrBox {
  let busyCapture = false;
  let enabled = false;
  let doubtful: DoubtfulWord[] = [];

  const providerNote = h('p', { class: 'muted small' });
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
  const captureBtn = h('button', { class: 'btn btn-primary', disabled: true }, opts.captureLabel ?? '🎯 Capturar pantalla y traducir (F2)');
  const translateBtn = h('button', { class: 'btn' }, 'Traducir texto');
  const doubtfulEl = h('div', { class: 'doubtful', hidden: true });
  const metaEl = h('p', { class: 'muted small ocr-meta', hidden: true });

  const lesson = createLessonPanel(ctx, opts.emptyMessage);

  function refreshButtons(): void {
    captureBtn.disabled = !enabled || busyCapture;
    captureBtn.textContent = busyCapture ? 'Capturando…' : opts.captureLabel ?? '🎯 Capturar pantalla y traducir (F2)';
  }

  function applyCorrection(original: string, replacement: string, index: number): void {
    const value = ocrText.value;
    // Sustituye la aparición número `index` (de la lista de dudosas) de esa palabra.
    const esc = original.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(esc, 'g');
    let seen = -1;
    let target = -1;
    let m: RegExpExecArray | null;
    while ((m = re.exec(value))) {
      seen += 1;
      if (seen === index) { target = m.index; break; }
    }
    if (target >= 0) {
      ocrText.value = value.slice(0, target) + replacement + value.slice(target + original.length);
    } else {
      const pos = value.indexOf(original);
      if (pos >= 0) ocrText.value = value.slice(0, pos) + replacement + value.slice(pos + original.length);
    }
    doubtful = doubtful.filter((_, i) => i !== index);
    renderDoubtful();
  }

  function renderDoubtful(): void {
    clear(doubtfulEl);
    if (!doubtful.length) {
      doubtfulEl.hidden = true;
      return;
    }
    doubtfulEl.hidden = false;
    const lang = ocrLangToLang(ocrLangSel.value);
    doubtfulEl.append(
      h('span', { class: 'lesson-label' }, `Palabras dudosas (${doubtful.length}) · toca una para corregirla`),
    );
    const row = h('div', { class: 'doubtful-row' });
    doubtful.forEach((d, idx) => {
      const suggestions = correctionSuggestions(d.word, lang);
      const btn = h(
        'button',
        {
          class: `doubtful-chip ${suggestions.length ? 'has-fix' : ''}`,
          type: 'button',
          title: 'Toca para corregir',
          onclick: () => openEditor(idx),
        },
        h('span', { lang }, d.word),
        h('span', { class: 'doubtful-conf' }, `${d.confidence}%`),
      );
      row.append(btn);
    });
    doubtfulEl.append(row);

    function openEditor(idx: number): void {
      const d = doubtful[idx];
      if (!d) return;
      const suggestions = correctionSuggestions(d.word, lang);
      const input = h('input', { class: 'input grow', value: d.word, 'aria-label': `Corregir ${d.word}` });
      const box = h('div', { class: 'word-editor' });
      const applyBtn = h('button', { class: 'btn btn-small btn-primary', type: 'button', onclick: () => { const v = input.value.trim(); if (v) { applyCorrection(d.word, v, idx); } } }, 'Aplicar');
      const cancelBtn = h('button', { class: 'btn btn-small btn-ghost', type: 'button', onclick: () => renderDoubtful() }, 'Cerrar');
      box.append(h('span', { class: 'lesson-label' }, `Corregir «${d.word}»`), h('div', { class: 'row wrap' }, input, applyBtn, cancelBtn));
      if (suggestions.length) {
        const sug = h('div', { class: 'chips' });
        for (const s of suggestions) {
          sug.append(h('button', { class: 'chip chip-fix', type: 'button', onclick: () => applyCorrection(d.word, s, idx) }, s));
        }
        box.append(h('div', { class: 'row wrap' }, h('span', { class: 'tiny muted' }, 'Sugerencias:'), sug));
      }
      doubtfulEl.append(box);
      input.focus();
    }
  }

  async function translateCurrentText(): Promise<void> {
    const text = ocrText.value.trim();
    if (!text) {
      ctx.toast('No hay texto para traducir.', 'warn');
      return;
    }
    lesson.setBusy(true, 'Traduciendo…');
    try {
      const line: LessonLine = await translateText({
        text,
        lang: 'auto',
        source: opts.source,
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
    if (busyCapture || !enabled) return;
    busyCapture = true;
    refreshButtons();
    provider.setCapturing?.(true);
    lesson.setBusy(true, 'Iniciando OCR…', 0);
    try {
      const result = await provider.capture({
        bottomOnly: bottomOnly.checked,
        lang: ocrLangSel.value,
        onProgress: (msg, pct) => lesson.setBusy(true, msg, pct),
      });
      lesson.setBusy(false);
      if (!result) {
        ctx.toast('No hay imagen en la pantalla.', 'warn');
        return;
      }
      if (!result.text) {
        ctx.toast('No se detectó texto. Prueba desmarcar «Detectar caja de diálogo», cambia el idioma OCR o escribe la frase a mano.', 'warn');
        return;
      }
      ocrText.value = result.text;
      doubtful = result.doubtful;
      renderDoubtful();
      metaEl.hidden = false;
      metaEl.textContent = `Lectura: confianza ${result.confidence}% · ${result.text.length} caracteres.${doubtful.length ? ' Revisa las palabras dudosas.' : ''}`;
      if (autoTranslate.checked) await translateCurrentText();
      else ctx.toast('Texto capturado. Revísalo y pulsa «Traducir texto».', 'ok');
    } catch (err) {
      lesson.setBusy(false);
      ctx.toast(`OCR: ${(err as Error).message}`, 'error');
    } finally {
      busyCapture = false;
      provider.setCapturing?.(false);
      refreshButtons();
    }
  }

  function refreshProviderNote(): void {
    const s = ctx.settings;
    let txt: string;
    if (s.provider === 'offline') txt = 'Traductor: diccionario local (sin IA). Traducción aproximada; cambia a IA en Ajustes para frases completas.';
    else if (s.provider === 'browser') txt = `Traductor: IA en el navegador (${s.browserModel.split('/').pop()}). La primera vez descarga el modelo.`;
    else txt = `Traductor: Ollama en ${s.ollamaUrl} (${s.ollamaModel}).`;
    providerNote.textContent = txt;
  }

  ocrLangSel.addEventListener('change', () => {
    ctx.settings.ocrLang = ocrLangSel.value;
    ctx.persistSettings();
    renderDoubtful();
  });
  bottomOnly.addEventListener('change', () => {
    ctx.settings.ocrBottomOnly = bottomOnly.checked;
    ctx.persistSettings();
  });
  autoTranslate.addEventListener('change', () => {
    ctx.settings.autoTranslate = autoTranslate.checked;
    ctx.persistSettings();
  });
  captureBtn.addEventListener('click', () => void captureAndTranslate());
  translateBtn.addEventListener('click', () => void translateCurrentText());
  ocrText.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      void translateCurrentText();
    }
  });

  const el = h(
    'div',
    { class: 'ocr-box' },
    h('div', { class: 'panel-head' }, h('h2', null, 'Lección'), h('button', { class: 'btn btn-small btn-ghost', onclick: () => ctx.navigate('ajustes') }, 'Cambiar de traductor')),
    providerNote,
    h('div', { class: 'capture-row' }, captureBtn, h('label', { class: 'field-inline' }, h('span', null, 'Idioma OCR'), ocrLangSel)),
    h('label', { class: 'check' }, bottomOnly, h('span', null, 'Detectar la caja de diálogo automáticamente')),
    ocrText,
    doubtfulEl,
    metaEl,
    h('div', { class: 'row wrap' }, translateBtn, h('label', { class: 'check' }, autoTranslate, h('span', null, 'Traducir automáticamente al capturar'))),
    opts.hint ? h('p', { class: 'muted small' }, opts.hint) : null,
    lesson.el,
  );

  refreshProviderNote();
  refreshButtons();

  return {
    el,
    setEnabled(v) {
      enabled = v;
      refreshButtons();
    },
    refreshProviderNote,
    translateNow: translateCurrentText,
    triggerCapture: () => void captureAndTranslate(),
  };
}

export { captureText };
