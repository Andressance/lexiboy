import type { AppContext } from '../app';
import type { Card } from '../types';
import { clear, h } from '../lib/dom';
import { LANGS } from '../lib/lang';
import { buildQuiz, reviewCard, type QuizQuestion } from '../lib/srs';
import type { ViewModule } from './types';

export function createQuizView(ctx: AppContext): ViewModule {
  const el = h('div', { class: 'view-inner' });
  let questions: QuizQuestion[] = [];
  let index = 0;
  let score = 0;
  let chosen: string | null = null;
  let answered = false;
  let finished = false;
  let started = false;

  function start(): void {
    questions = buildQuiz(ctx.cards, 10);
    if (questions.length < 2) {
      ctx.toast('Necesitas al menos 2 tarjetas en vocabulario para hacer el quiz.', 'warn');
      return;
    }
    index = 0;
    score = 0;
    chosen = null;
    answered = false;
    finished = false;
    started = true;
    render();
  }

  function answer(opt: string): void {
    if (answered) return;
    chosen = opt;
    answered = true;
    const q = questions[index];
    const ok = opt === q.answer;
    if (ok) {
      score += 1;
      // Refuerzo positivo suave: cuenta como un repaso "bien".
      const card = ctx.cards.find((c) => c.id === q.card.id);
      if (card) ctx.updateCard(reviewCard(card, 2));
    } else {
      const card = ctx.cards.find((c) => c.id === q.card.id);
      if (card) ctx.updateCard(reviewCard(card, 0));
    }
    render();
  }

  function next(): void {
    if (!answered) return;
    if (index + 1 >= questions.length) {
      finished = true;
    } else {
      index += 1;
      chosen = null;
      answered = false;
    }
    render();
  }

  function render(): void {
    clear(el);
    const total = ctx.cards.length;
    const seen = ctx.cards.filter((c) => c.reps > 0 || c.lapses > 0).length;

    if (!started || finished) {
      const panel = h('div', { class: 'panel quiz-panel' });
      if (finished) {
        const pct = Math.round((score / questions.length) * 100);
        const msg = pct === 100 ? '¡Perfecto! Dominas todas las palabras de esta ronda.' : pct >= 70 ? '¡Muy bien! Repasa las falladas en Vocabulario.' : 'Buen intento. Repasa las tarjetas y vuelve a probar.';
        panel.append(
          h('span', { class: 'quiz-big' }, `${score} / ${questions.length}`),
          h('h2', { class: 'center' }, pct >= 70 ? '¡Buen resultado!' : 'Sigue practicando'),
          h('p', { class: 'muted center' }, msg),
          h('div', { class: 'row wrap center' },
            h('button', { class: 'btn btn-primary', onclick: () => start() }, 'Hacer otro quiz'),
            h('button', { class: 'btn', onclick: () => ctx.navigate('vocabulario') }, 'Ir a vocabulario'),
          ),
        );
      } else {
        panel.append(
          h('h2', null, 'Quiz de vocabulario'),
          h('p', { class: 'muted' }, `Elige el significado correcto de cada palabra. Hay ${total} ${total === 1 ? 'tarjeta' : 'tarjetas'} en tu vocabulario (${seen} ya repasadas).`),
          h('p', { class: 'muted small' }, 'Las preguntas salen de las palabras que has visto en el emulador o en el mini juego. Si aciertas, la tarjeta se refuerza; si fallas, vuelve antes al repaso.'),
          h('div', { class: 'row wrap' },
            h('button', { class: 'btn btn-primary btn-big', disabled: total < 2, onclick: () => start() }, total < 2 ? 'Necesitas 2 tarjetas o más' : 'Empezar quiz'),
          ),
        );
      }
      el.append(panel);
      return;
    }

    const q = questions[index];
    const lang = LANGS[q.card.lang];
    const card: Card = q.card;
    const panel = h('div', { class: 'panel quiz-panel' });
    panel.append(
      h('div', { class: 'panel-head' },
        h('h2', null, 'Quiz de vocabulario'),
        h('span', { class: 'pill' }, `Pregunta ${index + 1} / ${questions.length}`),
        h('span', { class: 'pill pill-ok' }, `Aciertos: ${score}`),
      ),
      h('div', { class: 'quiz-question' },
        h('span', { class: 'pill pill-lang' }, `${lang.code.slice(0, 2).toUpperCase()}  ${lang.name}`),
        h('p', { class: 'quiz-term', lang: card.lang }, card.term),
        h('p', { class: 'muted small' }, '¿Qué significa en español?'),
      ),
      h('div', { class: 'quiz-options' },
        ...q.options.map((opt) => {
          let cls = 'quiz-option';
          if (answered) {
            if (opt === q.answer) cls += ' correct';
            else if (opt === chosen) cls += ' wrong';
            else cls += ' dim';
          }
          return h('button', { class: cls, disabled: answered, onclick: () => answer(opt) }, opt);
        }),
      ),
    );
    if (answered) {
      panel.append(
        h('p', { class: `quiz-feedback ${chosen === q.answer ? 'ok' : 'bad'}` }, chosen === q.answer ? 'Correcto.' : `Casi. La respuesta correcta es «${q.answer}».`),
        h('div', { class: 'row center' },
          h('button', { class: 'btn btn-primary', onclick: () => next() }, index + 1 >= questions.length ? 'Ver resultado' : 'Siguiente pregunta (Enter)'),
        ),
      );
    }
    el.append(panel);
  }

  window.addEventListener('keydown', (e) => {
    if (el.hidden || !started || finished) return;
    if (e.code === 'Enter' && answered) {
      e.preventDefault();
      next();
    } else if (!answered && ['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) {
      const q = questions[index];
      const i = Number(e.code.slice(-1)) - 1;
      if (q.options[i] !== undefined) {
        e.preventDefault();
        answer(q.options[i]);
      }
    }
  });

  return {
    el,
    mount() {
      render();
      ctx.onDataChange(() => {
        if (!el.hidden && !started) render();
      });
    },
    onShow() {
      if (!started || finished) {
        started = false;
        finished = false;
      }
      render();
    },
  };
}
