import type { AppContext, TabId } from '../app';
import { clear, h } from '../lib/dom';
import { icon, type IconName } from '../lib/icons';
import { dueCards } from '../lib/srs';
import type { ViewModule } from './types';

interface ConsoleCard {
  icon: IconName;
  title: string;
  text: string;
  actions: Array<{ label: string; tab: TabId; primary?: boolean; ghost?: boolean }>;
}

const CONSOLES: ConsoleCard[] = [
  {
    icon: 'gba',
    title: 'Game Boy Advance',
    text: 'Tus archivos .gba con sonido, mandos táctiles y guardado propio. Tres ranuras de estado (F4 y F5) y OCR con corrección de palabras.',
    actions: [{ label: 'Abrir GBA', tab: 'emulador' }],
  },
  {
    icon: 'snes',
    title: 'Super Nintendo',
    text: 'Tus archivos .sfc y .smc con sonido y mando en pantalla, guardado .sav exportable y las mismas herramientas de idioma.',
    actions: [
      { label: 'Abrir SNES', tab: 'snes' },
      { label: 'Cuento SNES', tab: 'snesjuego', ghost: true },
    ],
  },
  {
    icon: 'nes',
    title: 'NES / Famicom',
    text: 'Tus archivos .nes con el núcleo fceumm. Sonido, mando en pantalla y OCR adaptado a 256×240.',
    actions: [{ label: 'Abrir NES', tab: 'nes' }],
  },
  {
    icon: 'gb',
    title: 'Game Boy y Game Boy Color',
    text: 'Tus archivos .gb y .gbc con el núcleo gambatte. OCR adaptado a 160×144 y las mismas herramientas de idioma.',
    actions: [{ label: 'Abrir Game Boy', tab: 'gb' }],
  },
  {
    icon: 'megadrive',
    title: 'Sega Mega Drive / Genesis',
    text: 'Tus archivos .md, .gen y .bin con el núcleo genesis_plus_gx. Sonido, guardado y OCR a 320×224.',
    actions: [{ label: 'Abrir Mega Drive', tab: 'md' }],
  },
  {
    icon: 'sega8',
    title: 'Master System y Game Gear',
    text: 'Tus archivos .sms y .gg en una sola pestaña, con mandos táctiles, guardado y OCR a 256×192.',
    actions: [{ label: 'Abrir Sega 8 bits', tab: 'smsgg' }],
  },
  {
    icon: 'n64',
    title: 'Nintendo 64',
    text: 'Tus archivos .z64, .n64 y .v64 con el núcleo mupen64plus_next y OCR a 320×240. En móvil pide un dispositivo potente.',
    actions: [{ label: 'Abrir N64', tab: 'n64' }],
  },
  {
    icon: 'nds',
    title: 'Nintendo DS',
    text: 'Tus archivos .nds con el núcleo desmume (sin BIOS). Dos pantallas, pantalla táctil y OCR a 256×192.',
    actions: [{ label: 'Abrir NDS', tab: 'nds' }],
  },
  {
    icon: 'ps1',
    title: 'PlayStation 1',
    text: 'Tus imágenes .bin, .chd, .iso o .zip (con el .cue y el .bin juntos) con pcsx_rearmed. Necesita tu propia BIOS: sin BIOS no arranca.',
    actions: [{ label: 'Abrir PS1', tab: 'ps1' }],
  },
  {
    icon: 'lighthouse',
    title: 'El faro de Puerto Alba',
    text: 'Cuento original de GBA en inglés, japonés, francés o alemán. Una historia corta para practicar sin ROM.',
    actions: [{ label: 'Jugar al faro', tab: 'minijuego', ghost: true }],
  },
  {
    icon: 'tower',
    title: 'La torre de cristal',
    text: 'Cuento original para SNES, con estética de 16 bits, caja de diálogo propia y panel de lección al lado.',
    actions: [{ label: 'Jugar a la torre', tab: 'snesjuego', ghost: true }],
  },
];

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

    const consoleCard = (c: ConsoleCard) =>
      h(
        'article',
        { class: 'console' },
        h('span', { class: 'console-icon' }, icon(c.icon)),
        h('h3', null, c.title),
        h('p', { class: 'muted' }, c.text),
        h(
          'div',
          { class: 'row wrap' },
          ...c.actions.map((a) =>
            h('button', { class: `btn btn-small ${a.ghost ? 'btn-ghost' : ''}`, type: 'button', onclick: () => ctx.navigate(a.tab) }, a.label),
          ),
        ),
      );

    el.append(
      h(
        'section',
        { class: 'home-hero' },
        h('p', { class: 'home-kicker' }, '9 consolas en el navegador'),
        h('h2', null, 'Tus juegos, ahora también en clase de idiomas.'),
        h('span', { class: 'pixel-stair', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')),
        h(
          'p',
          { class: 'home-lead' },
          'LexiBoy lee el diálogo de la pantalla, lo traduce al español, te lo explica palabra por palabra y guarda las palabras nuevas como tarjetas para repasar. Funciona con tus ROMs de GBA, SNES, NES, Game Boy, Mega Drive, Master System, Game Gear, Nintendo 64, Nintendo DS y PlayStation 1 (con tu BIOS), y con dos cuentos originales que no necesitan ROM.',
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
          step('1', 'Elige un juego', 'Carga tu ROM legal de GBA, SNES, NES, Game Boy, Mega Drive, Sega 8 bits, Nintendo 64, Nintendo DS o PlayStation 1, o abre un cuento original gratis para probar sin ROM.', [
            { label: 'Abrir GBA', tab: 'emulador', primary: true },
            { label: 'Abrir SNES', tab: 'snes' },
            { label: 'Abrir NES', tab: 'nes' },
          ]),
          step('2', 'Lee y traduce el diálogo', 'Cuando aparezca la caja de texto, pulsa Capturar pantalla y traducir (o F2). LexiBoy recorta la caja, amplía la letra y pasa el OCR con la resolución de cada consola. Si una palabra sale dudosa, tócala para corregirla. También puedes escribir la frase a mano.', [
            { label: 'Leer en GBA', tab: 'emulador' },
            { label: 'Leer en SNES', tab: 'snes' },
            { label: 'Leer en NES', tab: 'nes' },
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
        ...CONSOLES.map(consoleCard),
      ),
      h(
        'p',
        { class: 'legal-note' },
        'LexiBoy no incluye ni distribuye ROMs, BIOS ni juegos de Nintendo, Sega ni Sony. GBA usa una BIOS libre incluida en gbajs2; el resto usa EmulatorJS cargado desde su CDN oficial. PlayStation 1 necesita tu propia BIOS. Usa solo tus copias legales.',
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
