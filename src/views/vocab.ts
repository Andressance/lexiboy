import type { AppContext } from '../app';
import type { Card, Grade, LangCode } from '../types';
import { clear, formatRelative, h } from '../lib/dom';
import { icon } from '../lib/icons';
import { LANGS, SOURCE_LANGS } from '../lib/lang';
import { dueCards, formatInterval, maturity, previewIntervals, reviewCard } from '../lib/srs';
import type { ViewModule } from './types';

export function createVocabView(ctx: AppContext): ViewModule {
  const el = h('div', { class: 'view-inner' });

  // Estado de la sesión de repaso (se conserva al cambiar de pestaña).
  let queue: Card[] = [];
  let current: Card | null = null;
  let revealed = false;
  let sessionDone = 0;
  let sessionAgain = 0;
  let streak = 0;
  let bestStreak = 0;
  let sessionStartedAt = 0;
  let sessionActive = false;

  function newCardId(lang: LangCode, term: string): string {
    return `${lang}:${term.trim().toLowerCase()}`;
  }

  function pickNext(): void {
    const now = Date.now();
    const next = queue.shift();
    if (!next) {
      current = null;
      sessionActive = false;
      return;
    }
    // La tarjeta puede haber cambiado mientras estaba en cola.
    current = ctx.cards.find((c) => c.id === next.id) ?? next;
    revealed = false;
  }

  function startSession(): void {
    queue = dueCards(ctx.cards);
    if (!queue.length) {
      ctx.toast('No hay tarjetas pendientes ahora mismo. Vuelve más tarde o añade palabras nuevas.', 'info');
      return;
    }
    queue = queue.slice(0, 40);
    sessionDone = 0;
    sessionAgain = 0;
    streak = 0;
    bestStreak = 0;
    sessionStartedAt = Date.now();
    sessionActive = true;
    pickNext();
    render();
  }

  function grade(g: Grade): void {
    if (!current || !revealed) return;
    const updated = reviewCard(current, g);
    ctx.updateCard(updated);
    sessionDone += 1;
    if (g === 0) {
      sessionAgain += 1;
      // Vuelve al final de la cola, pero no se repite de inmediato si quedan más tarjetas.
      if (queue.length > 0 && queue[queue.length - 1].id !== updated.id) queue.push(updated);
    }
    if (g >= 2) {
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
    } else {
      streak = 0;
    }
    pickNext();
    render();
  }

  function renderReviewArea(): HTMLElement {
    const due = dueCards(ctx.cards);
    const box = h('div', { class: 'panel review-panel' });

    if (!ctx.cards.length) {
      box.append(
        h('h2', null, 'Repaso espaciado'),
        h('p', { class: 'muted' }, 'Aún no tienes tarjetas. Traduce una línea en el emulador o juega al mini juego: sus palabras clave se guardarán aquí como tarjetas y se repasarán con repetición espaciada.'),
      );
      return box;
    }

    if (sessionActive && current) {
      const lang = LANGS[current.lang];
      const previews = previewIntervals(current);
      const remaining = queue.length + 1;
      const total = sessionDone + remaining;
      box.append(
        h('div', { class: 'panel-head' },
          h('h2', null, 'Repaso espaciado'),
          h('span', { class: 'pill' }, `${sessionDone + 1} / ${total}`),
          h('span', { class: `pill ${streak >= 2 ? 'pill-streak' : ''}` }, `Racha: ${streak}`),
        ),
        h('span', {
          class: 'progress',
          role: 'progressbar',
          'aria-label': 'Progreso del repaso',
          'aria-valuemin': '0',
          'aria-valuemax': String(total),
          'aria-valuenow': String(sessionDone),
        }, h('span', { class: 'progress-bar', style: `--progress:${total ? sessionDone / total : 0}` })),
        h('div', { class: 'flashcard' },
          h('div', { class: 'flashcard-top' },
            h('span', { class: 'pill pill-lang' }, `${lang.code.slice(0, 2).toUpperCase()}  ${lang.name}`),
            h('span', { class: 'muted small' }, current.reps === 0 ? 'Tarjeta nueva' : `Repasada ${current.reps} ${current.reps === 1 ? 'vez' : 'veces'}`),
          ),
          h('p', { class: 'flashcard-term', lang: current.lang }, current.term),
          revealed
            ? h('div', { class: 'flashcard-answer' },
                h('p', { class: 'flashcard-meaning' }, current.meaning),
                current.note ? h('p', { class: 'muted small' }, current.note) : null,
              )
            : h('p', { class: 'muted small' }, 'Piensa el significado y pulsa «Mostrar respuesta».'),
        ),
      );

      if (!revealed) {
        box.append(
          h('div', { class: 'row center' },
            h('button', { class: 'btn btn-primary btn-big', onclick: () => { revealed = true; render(); } }, 'Mostrar respuesta (Espacio)'),
          ),
        );
      } else {
        box.append(
          h('div', { class: 'grade-grid' },
            gradeBtn(0, 'Otra vez', previews[0], 'grade-again', '1'),
            gradeBtn(1, 'Difícil', previews[1], 'grade-hard', '2'),
            gradeBtn(2, 'Bien', previews[2], 'grade-good', '3'),
            gradeBtn(3, 'Fácil', previews[3], 'grade-easy', '4'),
          ),
          h('p', { class: 'muted small center' }, 'Atajos de teclado: 1 Otra vez, 2 Difícil, 3 Bien, 4 Fácil.'),
        );
      }
      return box;
    }

    // Resumen / inicio de sesión
    if (sessionDone > 0) {
      box.append(
        h('div', { class: 'panel-head' }, h('h2', null, 'Sesión terminada'), h('span', { class: 'pill pill-ok' }, 'Completada')),
        h('p', null, `Has repasado ${sessionDone} ${sessionDone === 1 ? 'tarjeta' : 'tarjetas'}. Mejor racha: ${bestStreak} ${bestStreak === 1 ? 'acierto' : 'aciertos'}.`),
      );
      if (sessionAgain) {
        box.append(
          h('p', { class: 'muted small' }, `${sessionAgain} ${sessionAgain === 1 ? 'tarjeta marcada como «Otra vez» vuelve' : 'tarjetas marcadas como «Otra vez» vuelven'} a estar disponibles en 10 minutos: aparecerán en el próximo repaso para que las fijes.`),
        );
      }
    } else {
      box.append(
        h('div', { class: 'panel-head' }, h('h2', null, 'Repaso espaciado'), h('span', { class: 'pill' }, `${due.length} para hoy`)),
        h('p', { class: 'muted' }, 'Cada palabra que guardas vuelve a aparecer justo antes de que la olvides. Las tarjetas nuevas entran directamente en el repaso de hoy.'),
      );
    }
    box.append(
      h('div', { class: 'row wrap' },
        h('button', { class: 'btn btn-primary btn-big', disabled: due.length === 0, onclick: () => startSession() }, due.length ? `Repasar ${Math.min(due.length, 40)} tarjetas` : 'Nada que repasar hoy'),
        h('button', { class: 'btn btn-small', onclick: () => { ctx.cards.forEach((c) => ctx.updateCard({ ...c, due: Date.now() })); ctx.toast('Todas las tarjetas están disponibles para repasar.', 'ok'); render(); } }, 'Repasar todas'),
      ),
    );
    return box;
  }

  function gradeBtn(g: Grade, label: string, days: number, cls: string, key: string): HTMLElement {
    return h(
      'button',
      { class: `grade-btn ${cls}`, onclick: () => grade(g), title: `Tecla ${key}: ${label}`, 'aria-keyshortcuts': key },
      h('strong', null, label),
      h('span', { class: 'tiny' }, formatInterval(days)),
    );
  }

  function renderList(): HTMLElement {
    const wrap = h('div', { class: 'panel' });
    const cards = [...ctx.cards].sort((a, b) => a.due - b.due);
    wrap.append(h('div', { class: 'panel-head' }, h('h2', null, 'Todas las tarjetas'), h('span', { class: 'pill' }, `${cards.length}`)));

    // Añadir a mano
    const term = h('input', { class: 'input', placeholder: 'Palabra o frase (idioma original)', 'aria-label': 'Palabra' });
    const meaning = h('input', { class: 'input', placeholder: 'Significado en español', 'aria-label': 'Significado' });
    const langSel = h('select', { class: 'select', 'aria-label': 'Idioma' }, ...SOURCE_LANGS.map((l) => h('option', { value: l, selected: l === 'eng' }, LANGS[l].name)));
    wrap.append(
      h('div', { class: 'manual-add' },
        term,
        meaning,
        langSel,
        h('button', {
          class: 'btn btn-small',
          onclick: () => {
            if (!term.value.trim() || !meaning.value.trim()) {
              ctx.toast('Escribe la palabra y su significado.', 'warn');
              return;
            }
            let added = false;
            for (const t of term.value.split(',').map((s) => s.trim()).filter(Boolean)) {
              if (ctx.addKeyword(langSel.value as LangCode, { term: t, meaning: meaning.value }, 'manual')) added = true;
            }
            if (added) {
              ctx.emitDataChange();
              ctx.toast('Tarjeta añadida.', 'ok');
              render();
            } else {
              ctx.toast('Esa palabra ya existe en tu vocabulario.', 'info');
            }
          },
        }, icon('plus'), 'Añadir tarjeta'),
      ),
    );

    if (!cards.length) {
      wrap.append(h('p', { class: 'muted' }, 'No hay tarjetas todavía.'));
      return wrap;
    }

    const table = h('div', { class: 'vocab-list' });
    for (const c of cards) {
      const m = maturity(c);
      table.append(
        h('div', { class: 'vocab-row' },
          h('span', { class: 'pill pill-lang' }, (LANGS[c.lang]?.code ?? c.lang).slice(0, 2).toUpperCase()),
          h('div', { class: 'vocab-main' },
            h('strong', { lang: c.lang }, c.term),
            h('span', { class: 'vocab-meaning' }, c.meaning),
          ),
          h('span', { class: `pill mat-${m}` }, m),
          h('span', { class: 'muted small vocab-due', title: 'Próximo repaso' }, c.reps === 0 ? 'nueva' : formatRelative(c.due)),
          h('button', {
            class: 'btn btn-tiny btn-ghost',
            title: 'Borrar tarjeta',
            'aria-label': `Borrar ${c.term}`,
            onclick: () => {
              ctx.deleteCard(c.id);
              queue = queue.filter((q) => q.id !== c.id);
              render();
            },
          }, icon('trash')),
        ),
      );
    }
    wrap.append(table);
    wrap.append(
      h('p', { class: 'muted small' }, 'El vocabulario y el progreso del repaso se guardan solo en este navegador.'),
    );
    return wrap;
  }

  function render(): void {
    clear(el);
    const cards = ctx.cards;
    const now = Date.now();
    const due = dueCards(cards, now);
    const nuevas = cards.filter((c) => maturity(c) === 'nueva').length;
    const aprendiendo = cards.filter((c) => maturity(c) === 'aprendiendo').length;
    const firmes = cards.filter((c) => maturity(c) === 'firme').length;

    el.append(
      h('div', { class: 'stat-row' },
        stat('Tarjetas', cards.length),
        stat('Para hoy', due.length),
        stat('Nuevas', nuevas),
        stat('Aprendiendo', aprendiendo),
        stat('Firmes', firmes),
      ),
      renderReviewArea(),
      renderList(),
    );
  }

  function stat(label: string, value: number): HTMLElement {
    return h('div', { class: 'stat panel' }, h('span', { class: 'stat-value' }, String(value)), h('span', { class: 'stat-label' }, label));
  }

  // Atajos de teclado para el repaso.
  window.addEventListener('keydown', (e) => {
    if (el.hidden || !sessionActive || !current) return;
    const t = e.target as HTMLElement | null;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return;
    if (!revealed && (e.code === 'Space' || e.code === 'Enter')) {
      e.preventDefault();
      revealed = true;
      render();
      return;
    }
    if (revealed && ['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) {
      e.preventDefault();
      grade((Number(e.code.slice(-1)) - 1) as Grade);
    }
  });

  return {
    el,
    mount() {
      render();
      ctx.onDataChange(() => {
        if (!el.hidden) render();
      });
    },
    onShow() {
      render();
    },
  };
}
