import type { AppContext, TabId } from '../app';
import { clear, h } from '../lib/dom';
import { icon } from '../lib/icons';
import { dueCards } from '../lib/srs';
import type { ViewModule } from './types';

export function createHomeView(ctx: AppContext): ViewModule {
  const el = h('div', { class: 'view-inner home' });

  function stats(): HTMLElement {
    const due = dueCards(ctx.cards).length;
    return h(
      'div',
      { class: 'home-stats' },
      h('span', { class: 'stat' }, h('strong', null, String(ctx.cards.length)), ' tarjetas'),
      h('span', { class: 'stat stat-due' }, h('strong', null, String(due)), ' para hoy'),
      h('span', { class: 'stat' }, h('strong', null, String(ctx.history.length)), ' frases leídas'),
    );
  }

  function render(): void {
    clear(el);
    const due = dueCards(ctx.cards).length;

    const step = (n: string, title: string, text: string, actions: Array<{ label: string; tab: TabId; primary?: boolean }>) =>
      h(
        'li',
        { class: 'step' },
        h('span', { class: 'step-num', 'aria-hidden': 'true' }, n),
        h(
          'div',
          { class: 'step-body' },
          h('h3', null, title),
          h('p', null, text),
          h('div', { class: 'row wrap step-actions' }, ...actions.map((a) => h('button', { class: `btn btn-small ${a.primary ? 'btn-primary' : ''}`, type: 'button', onclick: () => ctx.navigate(a.tab) }, a.label))),
        ),
      );

    el.append(
      h(
        'section',
        { class: 'home-hero' },
        h('p', { class: 'home-kicker' }, 'GBA y SNES en el navegador'),
        h('h2', null, 'Tus juegos, ahora también en clase de idiomas.'),
        h('span', { class: 'pixel-stair', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')),
        h(
          'p',
          { class: 'home-lead' },
          'LexiBoy lee el diálogo de la pantalla, lo traduce al español, te lo explica palabra por palabra y guarda las palabras nuevas como tarjetas para repasar. Funciona con tus ROMs de GBA y SNES y con dos cuentos originales que no necesitan ROM.',
        ),
        stats(),
        h(
          'div',
          { class: 'home-cta' },
          h('button', { class: 'btn btn-primary btn-big', type: 'button', onclick: () => ctx.navigate('emulador') }, icon('gba'), 'Cargar ROM de GBA'),
          h('button', { class: 'btn btn-big', type: 'button', onclick: () => ctx.navigate('snes') }, icon('snes'), 'Cargar ROM de SNES'),
          h('button', { class: 'btn btn-ghost btn-big', type: 'button', onclick: () => ctx.navigate('minijuego') }, icon('lighthouse'), 'Probar sin ROM'),
        ),
        due > 0
          ? h(
              'button',
              { class: 'home-resume', type: 'button', onclick: () => ctx.navigate('vocabulario') },
              icon('cards'),
              h('span', null, `${due} ${due === 1 ? 'tarjeta' : 'tarjetas'} por repasar`),
              h('strong', null, 'Repasar'),
            )
          : null,
      ),
      h(
        'section',
        { class: 'panel home-steps' },
        h('h2', null, 'Cómo funciona'),
        h('p', { class: 'muted' }, 'Sin configurar nada: la traducción básica funciona sin internet y puedes activar una IA gratuita en Ajustes cuando quieras frases más naturales.'),
        h(
          'ol',
          { class: 'steps-list' },
          step('1', 'Elige un juego', 'Carga tu ROM legal de GBA (.gba) o de SNES (.sfc / .smc), o abre un cuento original gratis para probar sin ROM.', [
            { label: 'Abrir GBA', tab: 'emulador', primary: true },
            { label: 'Abrir SNES', tab: 'snes' },
            { label: 'Cuento SNES', tab: 'snesjuego' },
          ]),
          step('2', 'Lee y traduce el diálogo', 'Cuando aparezca la caja de texto, pulsa Capturar pantalla y traducir (o F2). LexiBoy recorta la caja, amplía la letra y pasa el OCR. Si una palabra sale dudosa, tócala para corregirla. También puedes escribir la frase a mano.', [
            { label: 'Leer en GBA', tab: 'emulador' },
            { label: 'Leer en SNES', tab: 'snes' },
          ]),
          step('3', 'Repasa y juega', 'Cada frase queda en el Historial con su explicación. Guarda las palabras clave en Vocabulario y repásalas con tarjetas y con el Quiz.', [
            { label: 'Ir a Vocabulario', tab: 'vocabulario', primary: true },
            { label: 'Hacer un Quiz', tab: 'quiz' },
          ]),
        ),
      ),
      h(
        'section',
        { class: 'home-consoles', 'aria-label': 'Consolas y cuentos' },
        h(
          'article',
          { class: 'console' },
          h('span', { class: 'console-icon' }, icon('gba')),
          h('h3', null, 'Game Boy Advance'),
          h('p', { class: 'muted' }, 'Tus archivos .gba con sonido, mandos táctiles y guardado propio. Tres ranuras de estado (F4 y F5) y OCR con corrección de palabras.'),
          h('button', { class: 'btn btn-small', type: 'button', onclick: () => ctx.navigate('emulador') }, 'Abrir GBA'),
        ),
        h(
          'article',
          { class: 'console' },
          h('span', { class: 'console-icon' }, icon('snes')),
          h('h3', null, 'Super Nintendo'),
          h('p', { class: 'muted' }, 'Tus archivos .sfc y .smc con sonido y mando en pantalla, guardado .sav exportable y las mismas herramientas de idioma.'),
          h('div', { class: 'row wrap' },
            h('button', { class: 'btn btn-small', type: 'button', onclick: () => ctx.navigate('snes') }, 'Abrir SNES'),
            h('button', { class: 'btn btn-small btn-ghost', type: 'button', onclick: () => ctx.navigate('snesjuego') }, 'Cuento SNES'),
          ),
        ),
        h(
          'article',
          { class: 'console' },
          h('span', { class: 'console-icon' }, icon('lighthouse')),
          h('h3', null, 'El faro de Puerto Alba'),
          h('p', { class: 'muted' }, 'Cuento original de GBA en inglés, japonés, francés o alemán. Una historia corta para practicar sin ROM.'),
          h('button', { class: 'btn btn-small btn-ghost', type: 'button', onclick: () => ctx.navigate('minijuego') }, 'Jugar al faro'),
        ),
        h(
          'article',
          { class: 'console' },
          h('span', { class: 'console-icon' }, icon('tower')),
          h('h3', null, 'La torre de cristal'),
          h('p', { class: 'muted' }, 'Cuento original para SNES, con estética de 16 bits, caja de diálogo propia y panel de lección al lado.'),
          h('button', { class: 'btn btn-small btn-ghost', type: 'button', onclick: () => ctx.navigate('snesjuego') }, 'Jugar a la torre'),
        ),
      ),
      h(
        'p',
        { class: 'legal-note' },
        'LexiBoy no incluye ni distribuye ROMs, BIOS ni juegos de Nintendo. GBA usa una BIOS libre incluida en gbajs2; SNES usa EmulatorJS cargado desde su CDN oficial. Usa solo tus copias legales.',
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
