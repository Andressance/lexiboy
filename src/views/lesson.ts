import type { AppContext } from '../app';
import type { LessonLine } from '../types';
import { clear, h } from '../lib/dom';
import { icon } from '../lib/icons';
import { LANGS, normalizeText } from '../lib/lang';
import { cardId } from '../lib/srs';
import { breakWords } from '../lib/wordbreak';

export interface LessonPanel {
  el: HTMLElement;
  show(line: LessonLine | null): void;
  setBusy(busy: boolean, msg?: string, pct?: number): void;
  setEmptyMessage(msg: string): void;
}

const PROVIDER_LABEL: Record<string, string> = {
  offline: 'Diccionario local',
  browser: 'IA en el navegador',
  ollama: 'Ollama (modelo local)',
  minijuego: 'Mini juego (texto original)',
  cache: 'Caché',
};

const QUALITY_LABEL: Record<string, string> = {
  exact: 'traducción exacta',
  ai: 'traducido por IA',
  rough: 'traducción aproximada',
};

/** Shared lesson panel: original | translation, word-by-word, explanation and keyword chips. */
export function createLessonPanel(ctx: AppContext, emptyMessage = 'Aún no hay ninguna línea.'): LessonPanel {
  const el = h('div', { class: 'lesson' });
  let current: LessonLine | null = null;

  const busy = h('div', { class: 'lesson-busy', hidden: true });
  const body = h('div', { class: 'lesson-body' });

  function renderEmpty(msg: string): void {
    clear(body);
    body.append(h('p', { class: 'muted lesson-empty' }, msg));
  }

  function renderWords(line: LessonLine): HTMLElement | null {
    const rawWords = line.words?.length ? line.words : breakWords(line.original, line.lang);
    if (!rawWords.length) return null;
    const kwMap = new Map(line.keywords.map((k) => [normalizeText(k.term), k.meaning]));
    const words = rawWords.map((w) => {
      if (w.meaning) return w;
      const fromKw = kwMap.get(normalizeText(w.term));
      return fromKw ? { ...w, meaning: fromKw } : w;
    });
    const isJa = line.lang === 'jpn';
    const wrap = h('div', { class: 'lesson-words' });
    wrap.append(h('span', { class: 'lesson-label' }, isJa ? 'Palabra por palabra (con romaji)' : 'Palabra por palabra'));
    const list = h('div', { class: 'word-grid' });
    for (const w of words) {
      const known = !!w.meaning;
      list.append(
        h(
          'div',
          { class: `word-chip ${known ? '' : 'word-unknown'}`, title: known ? `${w.term} = ${w.meaning}` : 'Sin traducción en el diccionario local' },
          h('span', { class: 'word-term', lang: line.lang }, w.term),
          w.reading ? h('span', { class: 'word-reading' }, w.reading) : null,
          h('span', { class: 'word-meaning' }, known ? w.meaning : '¿?'),
        ),
      );
    }
    wrap.append(list);
    return wrap;
  }

  function renderLine(line: LessonLine): void {
    clear(body);
    const langInfo = LANGS[line.lang];

    const head = h(
      'div',
      { class: 'lesson-head' },
      h('span', { class: 'pill pill-lang' }, `${(langInfo?.code ?? line.lang).slice(0, 2).toUpperCase()}  ${langInfo?.name ?? line.lang}`),
      h('span', { class: `pill pill-quality pill-${line.quality}` }, QUALITY_LABEL[line.quality] ?? line.quality),
      h('span', { class: 'pill pill-provider' }, PROVIDER_LABEL[line.provider] ?? line.provider),
    );

    const pair = h(
      'div',
      { class: 'lesson-pair' },
      h(
        'div',
        { class: 'lesson-box lesson-original' },
        h('span', { class: 'lesson-label' }, 'Original'),
        h('p', { class: 'lesson-text', lang: line.lang }, line.original),
      ),
      h(
        'div',
        { class: 'lesson-box lesson-translation' },
        h('span', { class: 'lesson-label' }, 'Español'),
        h('p', { class: 'lesson-text' }, line.translation),
      ),
    );

    const wordsEl = renderWords(line);

    const expl = h(
      'div',
      { class: 'lesson-expl' },
      h('span', { class: 'lesson-label' }, 'Explicación'),
      h('p', { class: 'lesson-expl-text' }, line.explanation),
    );

    const kwWrap = h('div', { class: 'lesson-keywords' });
    if (line.keywords.length) {
      kwWrap.append(h('span', { class: 'lesson-label' }, 'Palabras clave'));
      const chips = h('div', { class: 'chips' });
      for (const kw of line.keywords) {
        const inVocab = ctx.cards.some((c) => c.id === cardId(line.lang, kw.term));
        chips.append(
          h(
            'span',
            { class: `chip ${inVocab ? 'chip-saved' : ''}`, title: inVocab ? 'Ya está en tu vocabulario' : 'Añadir a vocabulario' },
            h('strong', null, kw.term),
            ' = ',
            kw.meaning,
            inVocab ? h('span', { class: 'chip-check', title: 'Ya está en tu vocabulario' }, icon('check')) : null,
          ),
        );
      }
      kwWrap.append(chips);
    }

    const actions = h('div', { class: 'lesson-actions' });
    const missing = line.keywords.filter((kw) => !ctx.cards.some((c) => c.id === cardId(line.lang, kw.term)));
    if (missing.length) {
      actions.append(
        h(
          'button',
          {
            class: 'btn btn-small',
            onclick: () => {
              const n = ctx.addKeywords(line.lang, missing, line.source);
              ctx.toast(`${n} ${n === 1 ? 'palabra añadida' : 'palabras añadidas'} al vocabulario.`, 'ok');
              renderLine(line);
            },
          },
          `Añadir ${missing.length} ${missing.length === 1 ? 'palabra' : 'palabras'} a vocabulario`,
        ),
      );
    }
    // Añadir palabras sueltas del desglose que aún no estén en vocabulario.
    const extraFromWords = (line.words?.length ? line.words : [])
      .filter((w) => w.meaning && w.term.length > 1)
      .map((w) => ({ term: w.term, meaning: w.meaning as string }))
      .filter((kw) => !ctx.cards.some((c) => c.id === cardId(line.lang, kw.term)) && !missing.some((m) => m.term === kw.term));
    if (extraFromWords.length) {
      actions.append(
        h(
          'button',
          {
            class: 'btn btn-small btn-ghost',
            onclick: () => {
              const n = ctx.addKeywords(line.lang, extraFromWords, line.source);
              ctx.toast(`${n} ${n === 1 ? 'palabra añadida' : 'palabras añadidas'} al vocabulario.`, 'ok');
              renderLine(line);
            },
          },
          'Añadir todas las palabras',
        ),
      );
    }
    actions.append(
      h(
        'button',
        {
          class: 'btn btn-small btn-ghost',
          onclick: () => {
            const text = `${line.original}\n${line.translation}`;
            navigator.clipboard?.writeText(text).then(
              () => ctx.toast('Copiado al portapapeles.', 'ok'),
              () => ctx.toast('No se pudo copiar.', 'warn'),
            );
          },
        },
        'Copiar',
      ),
    );

    body.append(head, pair);
    if (wordsEl) body.append(wordsEl);
    body.append(expl);
    if (line.keywords.length) body.append(kwWrap);
    if (line.warnings?.length) {
      body.append(h('div', { class: 'lesson-warnings' }, ...line.warnings.map((w) => h('p', null, w))));
    }
    body.append(actions);
  }

  el.append(busy, body);
  renderEmpty(emptyMessage);

  return {
    el,
    show(line) {
      current = line;
      if (!line) {
        renderEmpty(emptyMessage);
        return;
      }
      renderLine(line);
    },
    setBusy(isBusy, msg, pct) {
      busy.hidden = !isBusy;
      clear(busy);
      if (isBusy) {
        busy.append(h('span', { class: 'spinner', 'aria-hidden': 'true' }));
        busy.append(h('span', null, msg ?? 'Trabajando…'));
        if (typeof pct === 'number') {
          busy.append(
            h('span', { class: 'progress' }, h('span', { class: 'progress-bar', style: `--progress:${Math.max(0, Math.min(100, pct)) / 100}` })),
          );
        }
      }
      if (current && !isBusy) renderLine(current);
    },
    setEmptyMessage(msg) {
      if (!current) renderEmpty(msg);
    },
  };
}
