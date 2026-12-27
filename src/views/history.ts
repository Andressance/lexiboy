import type { AppContext } from '../app';
import { clear, formatDate, h } from '../lib/dom';
import { icon } from '../lib/icons';
import { LANGS } from '../lib/lang';
import type { ViewModule } from './types';

const SOURCE_LABEL: Record<string, string> = {
  gba: 'GBA',
  snes: 'SNES',
  nes: 'NES',
  gb: 'Game Boy',
  md: 'Mega Drive',
  smsgg: 'Sega 8 bits',
  n64: 'Nintendo 64',
  nds: 'Nintendo DS',
  ps1: 'PlayStation',
  minijuego: 'Mini juego',
  'minijuego-snes': 'Cuento SNES',
  manual: 'Manual',
};

export function createHistoryView(ctx: AppContext): ViewModule {
  const el = h('div', { class: 'view-inner' });
  let query = '';

  function render(): void {
    clear(el);
    const list = ctx.history;
    const q = query.trim().toLowerCase();
    const filtered = q
      ? list.filter((l) =>
          [l.original, l.translation, l.explanation, ...l.keywords.map((k) => `${k.term} ${k.meaning}`)]
            .join(' ')
            .toLowerCase()
            .includes(q),
        )
      : list;

    const head = h(
      'div',
      { class: 'panel' },
      h('div', { class: 'panel-head' },
        h('h2', null, 'Historial de líneas traducidas'),
        h('span', { class: 'pill' }, `${list.length} ${list.length === 1 ? 'línea' : 'líneas'}`),
      ),
      h('div', { class: 'row wrap' },
        h('input', {
          class: 'input grow',
          type: 'search',
          placeholder: 'Buscar en el historial…',
          value: query,
          oninput: (e: Event) => {
            query = (e.target as HTMLInputElement).value;
            const pos = (e.target as HTMLInputElement).selectionStart;
            render();
            const input = el.querySelector<HTMLInputElement>('input[type="search"]');
            if (input) {
              input.focus();
              input.setSelectionRange(pos, pos);
            }
          },
        }),
      ),
    );

    if (!list.length) {
      head.append(
        h('p', { class: 'muted' }, 'Todavía no hay líneas guardadas. Traduce un diálogo en el emulador o juega al mini juego y aparecerán aquí automáticamente.'),
      );
      el.append(head);
      return;
    }

    const items = h('div', { class: 'history-list' });
    for (const line of filtered) {
      const lang = LANGS[line.lang];
      const item = h(
        'article',
        { class: 'panel history-item' },
        h('div', { class: 'history-head' },
          h('span', { class: 'pill pill-lang' }, `${(lang?.code ?? line.lang).slice(0, 2).toUpperCase()}  ${lang?.name ?? line.lang}`),
          h('span', { class: 'pill' }, SOURCE_LABEL[line.source] ?? line.source),
          h('span', { class: 'muted small' }, formatDate(line.createdAt)),
          h('span', { class: 'grow' }),
          h('button', {
            class: 'btn btn-tiny btn-ghost',
            title: 'Borrar esta línea',
            onclick: () => {
              ctx.deleteHistory(line.id);
              render();
            },
          }, icon('trash'), h('span', null, 'Borrar')),
        ),
        h('div', { class: 'lesson-pair' },
          h('div', { class: 'lesson-box lesson-original' }, h('span', { class: 'lesson-label' }, 'Original'), h('p', { class: 'lesson-text', lang: line.lang }, line.original)),
          h('div', { class: 'lesson-box lesson-translation' }, h('span', { class: 'lesson-label' }, 'Español'), h('p', { class: 'lesson-text' }, line.translation)),
        ),
        h('details', { class: 'history-more' },
          h('summary', null, 'Explicación y palabras clave'),
          h('p', { class: 'lesson-expl-text' }, line.explanation),
          line.keywords.length
            ? h('div', { class: 'chips' }, ...line.keywords.map((k) => h('span', { class: 'chip' }, h('strong', null, k.term), ' = ', k.meaning)))
            : null,
        ),
      );
      items.append(item);
    }

    if (!filtered.length) items.append(h('p', { class: 'muted panel' }, 'No hay resultados para esa búsqueda.'));

    el.append(
      head,
      items,
      h('div', { class: 'row wrap' },
        h('button', {
          class: 'btn btn-danger',
          onclick: () => {
            if (confirm('¿Borrar todo el historial? Esta acción no se puede deshacer.')) {
              ctx.clearHistory();
              ctx.toast('Historial borrado.', 'ok');
              render();
            }
          },
        }, 'Borrar todo el historial'),
      ),
    );
  }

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
