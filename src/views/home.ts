import type { AppContext, TabId } from '../app';
import { clear, h } from '../lib/dom';
import { dueCards } from '../lib/srs';
import type { ViewModule } from './types';

export function createHomeView(ctx: AppContext): ViewModule {
  const el = h('div', { class: 'view-inner home' });

  function stats(): HTMLElement {
    const due = dueCards(ctx.cards).length;
    return h(
      'div',
      { class: 'home-stats' },
      h('div', { class: 'stat' }, h('strong', null, String(ctx.cards.length)), h('span', null, 'tarjetas')),
      h('div', { class: 'stat stat-due' }, h('strong', null, String(due)), h('span', null, 'por repasar')),
      h('div', { class: 'stat' }, h('strong', null, String(ctx.history.length)), h('span', null, 'líneas leídas')),
    );
  }

  function render(): void {
    clear(el);
    const step = (n: string, title: string, text: string, actions: Array<{ label: string; tab: TabId; primary?: boolean }>) =>
      h(
        'div',
        { class: 'step-card' },
        h('span', { class: 'step-num' }, n),
        h('h3', null, title),
        h('p', { class: 'muted' }, text),
        h('div', { class: 'row wrap' }, ...actions.map((a) => h('button', { class: `btn btn-small ${a.primary ? 'btn-primary' : ''}`, onclick: () => ctx.navigate(a.tab) }, a.label))),
      );

    el.append(
      h(
        'section',
        { class: 'home-hero panel' },
        h('p', { class: 'home-kicker' }, 'Gratis · Sin cuentas · Sin claves · Todo en tu navegador'),
        h('h2', null, 'Juega en Game Boy Advance o Super Nintendo y aprende el idioma mientras juegas'),
        h(
          'p',
          { class: 'home-lead' },
          'LexiBoy lee los diálogos de la pantalla, los traduce al español, te los explica palabra por palabra (con romaji si es japonés) y convierte las palabras nuevas en tarjetas de repaso y quizzes. Funciona con tus propias ROMs (.gba, .sfc o .smc) y también con dos mini juegos originales que no necesitan ninguna ROM.',
        ),
        stats(),
        h('div', { class: 'row wrap home-cta' },
          h('button', { class: 'btn btn-primary btn-big', onclick: () => ctx.navigate('emulador') }, '🎮 Empezar con GBA'),
          h('button', { class: 'btn btn-primary btn-big btn-snes', onclick: () => ctx.navigate('snes') }, '🍄 Empezar con SNES'),
          h('button', { class: 'btn btn-big', onclick: () => ctx.navigate('minijuego') }, '🏮 Mini juego gratis'),
        ),
      ),
      h(
        'section',
        { class: 'panel' },
        h('h2', null, 'Cómo empezar en 3 pasos'),
        h('p', { class: 'muted' }, 'No hace falta configurar nada: la traducción básica funciona sin internet y puedes activar una IA gratuita en Ajustes cuando quieras frases más naturales.'),
        h(
          'div',
          { class: 'steps-grid' },
          step('1', 'Elige un juego', 'Carga tu propia ROM legal de GBA (.gba) o de SNES (.sfc / .smc), o abre un mini juego original gratis para probar sin ROM.', [
            { label: 'Cargar ROM de GBA', tab: 'emulador', primary: true },
            { label: 'Cargar ROM de SNES', tab: 'snes' },
            { label: 'Mini juego SNES', tab: 'snesjuego' },
          ]),
          step('2', 'Lee y traduce el diálogo', 'Cuando aparezca una caja de texto, toca el botón grande «Capturar y traducir» (o pulsa F2). LexiBoy recorta la caja, amplía la letra y pasa el OCR. Si alguna palabra sale dudosa, tócala para corregirla. También puedes escribir la frase a mano.', [
            { label: 'Abrir GBA y leer', tab: 'emulador' },
            { label: 'Abrir SNES y leer', tab: 'snes' },
          ]),
          step('3', 'Repasa y juega', 'Cada frase queda en el Historial con su explicación. Añade las palabras clave a Vocabulario y repásalas con fichas y con el Quiz cuando toque.', [
            { label: 'Ir a Vocabulario', tab: 'vocabulario', primary: true },
            { label: 'Hacer un Quiz', tab: 'quiz' },
            { label: 'Ver Ajustes', tab: 'ajustes' },
          ]),
        ),
      ),
      h(
        'section',
        { class: 'home-grid' },
        h(
          'div',
          { class: 'panel console-card' },
          h('h3', null, '🎮 Game Boy Advance'),
          h('ul', { class: 'check-list' },
            h('li', null, 'Tus archivos .gba, con sonido y mandos táctiles.'),
            h('li', null, 'Guardado propio y 3 ranuras de estado (F4 / F5).'),
            h('li', null, 'OCR desde la pantalla del emulador con corrección de palabras dudosas.'),
          ),
          h('button', { class: 'btn btn-primary', onclick: () => ctx.navigate('emulador') }, 'Abrir emulador de GBA'),
        ),
        h(
          'div',
          { class: 'panel console-card console-card-snes' },
          h('h3', null, '🍄 Super Nintendo (SNES)'),
          h('ul', { class: 'check-list' },
            h('li', null, 'Tus archivos .sfc / .smc, con sonido y mando en pantalla.'),
            h('li', null, 'Guardado .sav exportable/importable y ranuras de estado.'),
            h('li', null, 'Las mismas herramientas de idioma: leer, traducir, explicar, vocabulario y quiz.'),
            h('li', null, 'Emulador libre EmulatorJS (GPL-3.0, núcleo snes9x).'),
          ),
          h('div', { class: 'row wrap' },
            h('button', { class: 'btn btn-primary btn-snes', onclick: () => ctx.navigate('snes') }, 'Abrir emulador de SNES'),
            h('button', { class: 'btn', onclick: () => ctx.navigate('snesjuego') }, 'Mini juego SNES gratis'),
          ),
        ),
        h(
          'div',
          { class: 'panel console-card' },
          h('h3', null, '🏮 Mini juego original de GBA · «El faro de Puerto Alba»'),
          h('p', { class: 'muted small' }, 'Una historia corta en inglés, japonés, francés o alemán con la que practicar sin necesidad de ROM.'),
          h('button', { class: 'btn', onclick: () => ctx.navigate('minijuego') }, 'Jugar al faro'),
        ),
      ),
      h('p', { class: 'legal-note' }, '⚖️ Aviso legal: LexiBoy no incluye ni distribuye ROMs, BIOS ni juegos de Nintendo. GBA usa una BIOS libre incluida en gbajs2; SNES usa EmulatorJS cargado desde su CDN oficial. Usa solo tus copias legales.'),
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
