import { h } from './dom';

/**
 * Iconos de LexiBoy: un solo trazo (1.8), esquinas redondeadas, 24×24,
 * heredan el color del texto. Sustituyen a los emojis de la interfaz.
 */
const PATHS = {
  home: '<path d="M4 10.5 12 4l8 6.5"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',
  gba: '<rect x="6" y="3" width="12" height="18" rx="3"/><rect x="8.5" y="6" width="7" height="5" rx="1"/><path d="M11 14.5v3M9.5 16h3"/><circle cx="14.8" cy="15" r=".7" fill="currentColor"/><circle cx="13.6" cy="17" r=".7" fill="currentColor"/>',
  snes: '<path d="M7 8h10a4 4 0 0 1 3.8 5.2l-.8 2.6a2 2 0 0 1-3.4.8L14.5 14h-5l-2.1 2.6a2 2 0 0 1-3.4-.8l-.8-2.6A4 4 0 0 1 7 8Z"/><path d="M8.5 10.5v2M7.5 11.5h2"/><circle cx="15" cy="11" r=".7" fill="currentColor"/><circle cx="16.6" cy="12.4" r=".7" fill="currentColor"/>',
  lighthouse: '<path d="M9 21l1.2-12h3.6L15 21z"/><path d="M10 9V6h4v3"/><path d="M8 6 5 5M16 6l3-1M5 9l4 1M19 9l-4 1"/><path d="M6.5 21h11"/>',
  tower: '<path d="M9 21V8l3-5 3 5v13z"/><path d="M9 12h6M9 16h6"/><path d="M6 21h12"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  cards: '<rect x="4" y="6" width="12" height="15" rx="2"/><path d="M8 3h10a2 2 0 0 1 2 2v12"/>',
  quiz: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.6 2.2c-.8.5-1.2 1-1.2 1.9"/><circle cx="12" cy="16.6" r=".7" fill="currentColor"/>',
  sliders: '<path d="M5 7h7M17 7h2M5 17h2M11 17h8"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  cartridge: '<path d="M6 4h12a1 1 0 0 1 1 1v15l-3-2-3 2-3-2-3 2V5a1 1 0 0 1 1-1Z"/><rect x="9" y="7.5" width="6" height="5" rx="1"/>',
  play: '<path d="M8 5l11 7-11 7z"/>',
  pause: '<path d="M9 5v14M15 5v14"/>',
  restart: '<path d="M5 12a7 7 0 1 0 2.5-5.4"/><path d="M5 5v5h5"/>',
  soundOn: '<path d="M4 10v4h3l5 4V6l-5 4H4Z"/><path d="M15.5 9.5a4 4 0 0 1 0 5M18 7a7 7 0 0 1 0 10"/>',
  soundOff: '<path d="M4 10v4h3l5 4V6l-5 4H4Z"/><path d="M16 10l5 5M21 10l-5 5"/>',
  save: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',
  load: '<path d="M12 4v11M8 11l4 4 4-4M5 20h14"/>',
  expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  trash: '<path d="M5 7h14M9 7V5h6v2M7 7l1 13h8l1-13M10 11v5M14 11v5"/>',
  scan: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M7 12h10"/>',
  nes: '<rect x="4" y="7" width="16" height="10" rx="2"/><path d="M8 10v4M6 12h4"/><circle cx="15" cy="11" r=".7" fill="currentColor"/><circle cx="17" cy="13" r=".7" fill="currentColor"/>',
  gb: '<rect x="7" y="3" width="10" height="18" rx="3"/><rect x="9" y="5.5" width="6" height="5" rx="1"/><path d="M10 14v3M8.5 15.5h3"/><circle cx="15" cy="15" r=".7" fill="currentColor"/><circle cx="13.6" cy="17" r=".7" fill="currentColor"/>',
  megadrive: '<rect x="4" y="8" width="16" height="8" rx="2"/><path d="M7 11v2M6 12h2"/><circle cx="15" cy="11" r=".7" fill="currentColor"/><circle cx="16.8" cy="13" r=".7" fill="currentColor"/><circle cx="13" cy="13" r=".7" fill="currentColor"/>',
  sega8: '<rect x="4" y="7" width="16" height="10" rx="3"/><circle cx="9" cy="12" r="2"/><circle cx="15" cy="10.5" r=".8" fill="currentColor"/><circle cx="17" cy="13.5" r=".8" fill="currentColor"/>',
  n64: '<path d="M8 8l2-4h4l2 4"/><rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 10v4M9 17h6"/><circle cx="10" cy="14" r=".8" fill="currentColor"/><circle cx="14" cy="14" r=".8" fill="currentColor"/>',
  nds: '<rect x="8" y="3" width="8" height="18" rx="2"/><path d="M8 12h8M4 7v10M20 7v10"/>',
  ps1: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2"/><path d="M14.5 10.5 18.5 6.5"/>',
} as const;

export type IconName = keyof typeof PATHS;

export function icon(name: IconName, cls = ''): HTMLElement {
  return h('span', {
    class: `icon ${cls}`.trim(),
    'aria-hidden': 'true',
    html: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false">${PATHS[name]}</svg>`,
  });
}
