import './styles.css';
import { createApp, type AppContext, type TabId } from './app';
import { clear, h } from './lib/dom';
import { dueCards } from './lib/srs';
import { createEmulatorView } from './views/emulator';
import { createMinigameView } from './views/minigame';
import { createHistoryView } from './views/history';
import { createVocabView } from './views/vocab';
import { createQuizView } from './views/quiz';
import { createSettingsView } from './views/settings';
import type { ViewModule } from './views/types';

const TABS: Array<{ id: TabId; label: string; icon: string }> = [
  { id: 'emulador', label: 'Emulador GBA', icon: '🎮' },
  { id: 'minijuego', label: 'Mini juego', icon: '🏮' },
  { id: 'historial', label: 'Historial', icon: '📜' },
  { id: 'vocabulario', label: 'Vocabulario', icon: '🃏' },
  { id: 'quiz', label: 'Quiz', icon: '❓' },
  { id: 'ajustes', label: 'Ajustes', icon: '⚙️' },
];

const validTabs = new Set<string>(TABS.map((t) => t.id));

function hashTab(): TabId {
  const raw = location.hash.replace(/^#\/?/, '').split('?')[0];
  return (validTabs.has(raw) ? raw : 'emulador') as TabId;
}

let current: TabId = 'emulador';
let views: Record<TabId, ViewModule>;
let ctx: AppContext;
const tabButtons = new Map<TabId, HTMLButtonElement>();
const badges = new Map<TabId, HTMLElement>();

function navigate(tab: TabId, updateHash = true): void {
  if (!views) return;
  if (tab === current) return;
  views[current]?.onHide?.();
  current = tab;
  for (const t of TABS) {
    const section = document.getElementById(`view-${t.id}`);
    if (section) section.hidden = t.id !== tab;
    tabButtons.get(t.id)?.classList.toggle('active', t.id === tab);
    tabButtons.get(t.id)?.setAttribute('aria-current', t.id === tab ? 'page' : 'false');
  }
  views[tab]?.onShow?.();
  if (updateHash) {
    const newHash = `#${tab}`;
    if (location.hash !== newHash) history.replaceState(null, '', newHash);
  }
  updateBadges();
  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
}

function updateBadges(): void {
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
      { class: 'tab', type: 'button', onclick: () => navigate(t.id) },
      h('span', { class: 'tab-icon', 'aria-hidden': 'true' }, t.icon),
      h('span', { class: 'tab-label' }, t.label),
      badge,
    );
    tabButtons.set(t.id, btn);
    badges.set(t.id, badge);
    nav.append(btn);
  }
}

function boot(): void {
  ctx = createApp((tab) => navigate(tab, false));
  buildTabs();

  views = {
    emulador: createEmulatorView(ctx),
    minijuego: createMinigameView(ctx),
    historial: createHistoryView(ctx),
    vocabulario: createVocabView(ctx),
    quiz: createQuizView(ctx),
    ajustes: createSettingsView(ctx),
  };

  for (const t of TABS) {
    const section = document.getElementById(`view-${t.id}`)!;
    clear(section);
    section.append(views[t.id].el);
    section.hidden = t.id !== current;
    void views[t.id].mount?.();
  }

  current = hashTab();
  // Fuerza la activación de la pestaña inicial.
  const initial = current;
  current = 'emulador';
  if (initial === 'emulador') {
    views.emulador.onShow?.();
    tabButtons.get('emulador')?.classList.add('active');
    tabButtons.get('emulador')?.setAttribute('aria-current', 'page');
  } else {
    navigate(initial, false);
  }

  ctx.onDataChange(updateBadges);
  updateBadges();

  document.getElementById('brand')?.addEventListener('click', () => navigate('emulador'));
  window.addEventListener('hashchange', () => {
    const t = hashTab();
    if (t !== current) navigate(t, false);
  });

  // Al ocultar la pestaña del navegador, pausa el emulador y la animación.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) views[current]?.onHide?.();
    else views[current]?.onShow?.();
  });
}

boot();
