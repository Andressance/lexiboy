type Child = Node | string | number | null | undefined | false;

/** Tiny DOM helper: h('div', { class: 'x', onclick: fn }, 'text', childNode) */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs?: Record<string, unknown> | null,
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (attrs) {
    for (const [key, value] of Object.entries(attrs)) {
      if (value === undefined || value === null || value === false) continue;
      if (key === 'class') el.className = String(value);
      else if (key === 'text') el.textContent = String(value);
      else if (key === 'html') el.innerHTML = String(value);
      else if (key === 'dataset') Object.assign(el.dataset, value as Record<string, string>);
      else if (key.startsWith('on') && typeof value === 'function') {
        el.addEventListener(key.slice(2).toLowerCase(), value as EventListener);
      } else if (key === 'value' && 'value' in el) {
        (el as unknown as HTMLInputElement).value = String(value);
      } else if (key === 'checked' && 'checked' in el) {
        (el as unknown as HTMLInputElement).checked = Boolean(value);
      } else if (key === 'disabled' && 'disabled' in el) {
        (el as unknown as HTMLButtonElement).disabled = Boolean(value);
      } else if (key === 'hidden') {
        (el as HTMLElement).hidden = Boolean(value);
      } else if (value === true) {
        el.setAttribute(key, '');
      } else {
        el.setAttribute(key, String(value));
      }
    }
  }
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    el.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return el;
}

export function clear(el: HTMLElement): void {
  while (el.firstChild) el.removeChild(el.firstChild);
}

export function formatDate(ts: number): string {
  try {
    return new Date(ts).toLocaleString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  } catch {
    return new Date(ts).toISOString();
  }
}

export function formatRelative(ts: number, now = Date.now()): string {
  const diff = ts - now;
  const abs = Math.abs(diff);
  const min = 60 * 1000;
  const hour = 60 * min;
  const day = 24 * hour;
  if (abs < min) return diff <= 0 ? 'ahora' : 'en menos de 1 min';
  if (abs < hour) return diff < 0 ? `hace ${Math.round(abs / min)} min` : `en ${Math.round(abs / min)} min`;
  if (abs < day) return diff < 0 ? `hace ${Math.round(abs / hour)} h` : `en ${Math.round(abs / hour)} h`;
  const days = Math.round(abs / day);
  return diff < 0 ? `hace ${days} d` : `en ${days} d`;
}
