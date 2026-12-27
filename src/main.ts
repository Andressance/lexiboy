import './styles.css';
import './styles/extra.css';
import { createApp, type AppContext, type TabId } from './app';
import { clear, h } from './lib/dom';
import { icon, type IconName } from './lib/icons';
import { dueCards } from './lib/srs';
import { createHomeView } from './views/home';
import { createEmulatorView } from './views/emulator';
import { createSnesView } from './views/snes';
import { createRetroView } from './views/retro';
import { RETRO_SYSTEMS, type RetroSystemId } from './lib/retro';
import { createMinigameView } from './views/minigame';
import { createSnesGameView } from './views/snes-game';
import { createHistoryView } from './views/history';
import { createVocabView } from './views/vocab';
import { createQuizView } from './views/quiz';
import { createSettingsView } from './views/settings';
import type { ViewModule } from './views/types';

const TABS: Array<{ id: TabId; label: string; short: string; icon: IconName; group?: 'primary' | 'secondary' }> = [
  { id: 'inicio', label: 'Inicio', short: 'Inicio', icon: 'home' },
  { id: 'emulador', label: 'Emulador GBA', short: 'GBA', icon: 'gba' },
  { id: 'snes', label: 'Emulador SNES', short: 'SNES', icon: 'snes' },
  { id: 'nes', label: 'Emulador NES', short: 'NES', icon: 'nes' },
  { id: 'gb', label: 'Emulador Game Boy', short: 'GB', icon: 'gb' },
  { id: 'md', label: 'Emulador Mega Drive', short: 'MD', icon: 'megadrive' },
  { id: 'smsgg', label: 'Emulador Sega 8 bits (Master System y Game Gear)', short: 'SMS/GG', icon: 'sega8' },
  { id: 'n64', label: 'Emulador Nintendo 64', short: 'N64', icon: 'n64' },
  { id: 'nds', label: 'Emulador Nintendo DS', short: 'NDS', icon: 'nds' },
  { id: 'ps1', label: 'Emulador PlayStation', short: 'PS1', icon: 'ps1' },
  { id: 'minijuego', label: 'Cuento GBA', short: 'Cuento GBA', icon: 'lighthouse' },
  { id: 'snesjuego', label: 'Cuento SNES', short: 'Cuento SNES', icon: 'tower' },
  { id: 'historial', label: 'Historial', short: 'Historial', icon: 'clock' },
  { id: 'vocabulario', label: 'Vocabulario', short: 'Vocab.', icon: 'cards' },
  { id: 'quiz', label: 'Quiz', short: 'Quiz', icon: 'quiz' },
  { id: 'ajustes', label: 'Ajustes', short: 'Ajustes', icon: 'sliders' },
];

const validTabs = new Set<string>(TABS.map((t) => t.id));
const DEFAULT_TAB: TabId = 'inicio';

function hashTab(): TabId {
  const raw = location.hash.replace(/^#\/?/, '').split('?')[0];
  if (raw === 'snes-juego') return 'snesjuego';
  return (validTabs.has(raw) ? raw : DEFAULT_TAB) as TabId;
}

let current: TabId | null = null;
let views: Record<TabId, ViewModule>;
let ctx: AppContext;
const tabButtons = new Map<TabId, HTMLButtonElement>();
const badges = new Map<TabId, HTMLElement>();

function activate(tab: TabId, updateHash: boolean): void {
  if (current === tab) return;
  if (current) views[current]?.onHide?.();
  current = tab;
  for (const t of TABS) {
    const section = document.getElementById(`view-${t.id}`);
    if (section) section.hidden = t.id !== tab;
    const btn = tabButtons.get(t.id);
    btn?.classList.toggle('active', t.id === tab);
    btn?.setAttribute('aria-current', t.id === tab ? 'page' : 'false');
    if (t.id === tab) btn?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }
  views[tab]?.onShow?.();
  if (updateHash) {
    const newHash = `#${tab}`;
    if (location.hash !== newHash) history.replaceState(null, '', newHash);
  }
  updateBadges();
  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
}

function navigate(tab: TabId): void {
  if (!views) return;
  activate(tab, false);
}

function updateBadges(): void {
  if (!ctx) return;
  const due = dueCards(ctx.cards).length;
  const hist = ctx.history.length;
  const set = (id: TabId, text: string) => {
    const b = badges.get(id);
    if (!b) return;
    b.textContent = text;
    b.hidden = !text;
  };
  set('vocabulario', due > 0 ? String(due) : '');
  set('historial', hist > 0 ? String(hist) : '');
}

function buildTabs(): void {
  const nav = document.getElementById('tabs')!;
  clear(nav);
  for (const t of TABS) {
    const badge = h('span', { class: 'tab-badge', hidden: true });
    const btn = h(
      'button',
      { class: `tab tab-${t.id}`, type: 'button', title: t.label, 'aria-label': t.label, onclick: () => activate(t.id, true) },
      h('span', { class: 'tab-icon', 'aria-hidden': 'true' }, icon(t.icon)),
      h('span', { class: 'tab-label' }, t.label),
      h('span', { class: 'tab-short' }, t.short),
      badge,
    );
    tabButtons.set(t.id, btn);
    badges.set(t.id, badge);
    nav.append(btn);
  }
}

function boot(): void {
  ctx = createApp((tab) => navigate(tab));
  buildTabs();

  views = {
    inicio: createHomeView(ctx),
    emulador: createEmulatorView(ctx),
    snes: createSnesView(ctx),
    nes: createRetroView(ctx, RETRO_SYSTEMS.nes),
    gb: createRetroView(ctx, RETRO_SYSTEMS.gb),
    md: createRetroView(ctx, RETRO_SYSTEMS.md),
    smsgg: createRetroView(ctx, RETRO_SYSTEMS.smsgg),
    n64: createRetroView(ctx, RETRO_SYSTEMS.n64),
    nds: createRetroView(ctx, RETRO_SYSTEMS.nds),
    ps1: createRetroView(ctx, RETRO_SYSTEMS.ps1),
    minijuego: createMinigameView(ctx),
    snesjuego: createSnesGameView(ctx),
    historial: createHistoryView(ctx),
    vocabulario: createVocabView(ctx),
    quiz: createQuizView(ctx),
    ajustes: createSettingsView(ctx),
  };

  for (const t of TABS) {
    const section = document.getElementById(`view-${t.id}`)!;
    clear(section);
    section.append(views[t.id].el);
    section.hidden = true;
    void views[t.id].mount?.();
  }

  ctx.onDataChange(updateBadges);
  activate(hashTab(), false);

  document.getElementById('brand')?.addEventListener('click', () => activate('inicio', true));
  window.addEventListener('hashchange', () => {
    const t = hashTab();
    if (t !== current) activate(t, false);
  });

  // Al ocultar la pestaña del navegador, pausa el emulador y la animación.
  document.addEventListener('visibilitychange', () => {
    if (!current) return;
    if (document.hidden) views[current]?.onHide?.();
    else views[current]?.onShow?.();
  });
}

boot();
