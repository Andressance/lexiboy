import type { AppContext } from '../app';
import type { ProviderId } from '../types';
import { clear, h } from '../lib/dom';
import { BROWSER_MODELS, ensureBrowserModel, webgpuAvailable, currentBrowserModel } from '../lib/ai-browser';
import { listOllamaModels } from '../lib/ai-ollama';
import { clearTranslationCache } from '../lib/translate';
import type { ViewModule } from './types';

const PROVIDERS: Array<{ id: ProviderId; title: string; badge: string; desc: string }> = [
  {
    id: 'offline',
    title: 'Diccionario local (sin IA)',
    badge: 'Siempre disponible',
    desc: 'No descarga nada. Reconoce palabras y frases hechas (inglés, japonés, francés y alemán) y explica la gramática básica. La traducción de frases largas es aproximada: úsalo como base o cuando no tengas internet.',
  },
  {
    id: 'browser',
    title: 'IA en tu navegador (WebGPU / WASM)',
    badge: 'Gratis · descarga el modelo una vez',
    desc: 'Traduce con modelos de traducción abiertos ejecutados por transformers.js dentro de la pestaña. Nada sale de tu equipo. El modelo se guarda en la caché del navegador y la primera vez tarda en descargarse.',
  },
  {
    id: 'ollama',
    title: 'Ollama (modelo local en tu PC)',
    badge: 'Gratis · requiere Ollama instalado',
    desc: 'Si tienes Ollama, LexiBoy le pide la traducción, la explicación y las palabras clave. Es la opción con mejores explicaciones y cubre cualquier idioma. Necesita permitir el origen de esta web.',
  },
];

export function createSettingsView(ctx: AppContext): ViewModule {
  const el = h('div', { class: 'view-inner' });
  const browserStatus = h('div', { class: 'status-box' });
  const ollamaStatus = h('div', { class: 'status-box' });
  let loadingBrowser = false;

  function setBrowserStatus(msg: string, kind: 'info' | 'ok' | 'error' = 'info', pct?: number): void {
    clear(browserStatus);
    browserStatus.className = `status-box status-${kind}`;
    browserStatus.append(h('span', null, msg));
    if (typeof pct === 'number') {
      browserStatus.append(h('span', { class: 'progress' }, h('span', { class: 'progress-bar', style: `--progress:${Math.max(0, Math.min(100, pct)) / 100}` })));
    }
  }

  function setOllamaStatus(msg: string, kind: 'info' | 'ok' | 'error' = 'info'): void {
    clear(ollamaStatus);
    ollamaStatus.className = `status-box status-${kind}`;
    ollamaStatus.append(h('span', null, msg));
  }

  function render(): void {
    clear(el);
    const s = ctx.settings;

    // ---------- Traductor ----------
    const providerSection = h('section', { class: 'panel' });
    providerSection.append(
      h('h2', null, 'Traductor'),
      h('p', { class: 'muted' }, 'Elige cómo se traducen y se explican las frases. Todo es gratis: no hay claves de pago ni cuentas.'),
      h(
        'div',
        { class: 'provider-grid' },
        ...PROVIDERS.map((p) => {
          const radio = h('input', {
            type: 'radio',
            name: 'provider',
            value: p.id,
            checked: s.provider === p.id,
            onchange: () => {
              s.provider = p.id;
              ctx.persistSettings();
              ctx.toast(`Traductor: ${p.title}.`, 'ok');
              render();
            },
          });
          return h(
            'label',
            { class: `provider-card ${s.provider === p.id ? 'selected' : ''}` },
            h('div', { class: 'provider-head' }, radio, h('strong', null, p.title)),
            h('span', { class: 'pill pill-soft' }, p.badge),
            h('p', { class: 'muted small' }, p.desc),
          );
        }),
      ),
    );

    // ---------- IA en el navegador ----------
    const browserSection = h('section', { class: 'panel' });
    const modelSel = h(
      'select',
      {
        class: 'select grow',
        onchange: (e: Event) => {
          s.browserModel = (e.target as HTMLSelectElement).value;
          ctx.persistSettings();
          currentBrowserModel(); // sin efecto, solo claridad
          setBrowserStatus('Modelo cambiado. Pulsa «Cargar modelo» para descargarlo y probarlo.', 'info');
        },
      },
      ...BROWSER_MODELS.map((m) =>
        h('option', { value: m.id, selected: m.id === s.browserModel }, `${m.label} · ${m.size}`),
      ),
    );
    browserSection.append(
      h('div', { class: 'panel-head' }, h('h2', null, 'Modelo de IA en el navegador'), h('span', { class: 'pill' }, webgpuAvailable() ? 'WebGPU disponible' : 'Solo WASM/CPU')),
      h('p', { class: 'muted small' }, webgpuAvailable()
        ? 'Tu navegador tiene WebGPU: la traducción irá bastante más rápida. Si falla, LexiBoy probará automáticamente con WASM (CPU).'
        : 'Tu navegador no ofrece WebGPU: el modelo funcionará con WASM (CPU). Los modelos pequeños van bien; NLLB-200 puede tardar bastante. Para japonés o frases difíciles, Ollama da mejor resultado.'),
      h('div', { class: 'row wrap' }, modelSel),
      h('p', { class: 'muted small' }, BROWSER_MODELS.find((m) => m.id === s.browserModel)?.note ?? ''),
      h(
        'div',
        { class: 'row wrap' },
        h('button', {
          class: 'btn btn-primary',
          disabled: loadingBrowser,
          onclick: async (e: Event) => {
            const btn = e.currentTarget as HTMLButtonElement;
            loadingBrowser = true;
            btn.disabled = true;
            setBrowserStatus('Iniciando descarga del modelo…', 'info', 0);
            try {
              await ensureBrowserModel(s.browserModel, (msg, pct) => setBrowserStatus(msg, 'info', pct ?? 0));
              setBrowserStatus('Modelo listo. Ya puedes traducir con él (pestaña Emulador o Mini juego).', 'ok');
            } catch (err) {
              setBrowserStatus(`No se pudo cargar el modelo: ${(err as Error).message}`, 'error');
            } finally {
              loadingBrowser = false;
              btn.disabled = false;
            }
          },
        }, 'Cargar modelo ahora'),
        h('button', {
          class: 'btn',
          disabled: loadingBrowser,
          onclick: async () => {
            const url = 'https://huggingface.co/' + s.browserModel;
            window.open(url, '_blank', 'noopener');
          },
        }, 'Ver ficha del modelo'),
      ),
      browserStatus,
      h('p', { class: 'muted small' }, 'Nota: Opus-MT solo traduce su idioma (inglés, francés o alemán). Para japonés, elige NLLB-200 (pesado, ~900 MB) o usa Ollama. La explicación de gramática se genera con el diccionario local cuando usas la IA del navegador.'),
    );
    setBrowserStatus('El modelo se descarga desde Hugging Face (gratis, sin cuenta) y se guarda en la caché del navegador.', 'info');

    // ---------- Ollama ----------
    const ollamaSection = h('section', { class: 'panel' });
    const urlInput = h('input', {
      class: 'input grow',
      value: s.ollamaUrl,
      placeholder: 'http://localhost:11434',
      onchange: (e: Event) => {
        s.ollamaUrl = (e.target as HTMLInputElement).value.trim() || 'http://localhost:11434';
        ctx.persistSettings();
      },
    });
    const modelInput = h('input', {
      class: 'input',
      value: s.ollamaModel,
      placeholder: 'qwen2.5:3b',
      onchange: (e: Event) => {
        s.ollamaModel = (e.target as HTMLInputElement).value.trim() || 'qwen2.5:3b';
        ctx.persistSettings();
      },
    });
    ollamaSection.append(
      h('h2', null, 'Ollama: modelo local en tu equipo'),
      h('p', { class: 'muted small' }, 'Instala Ollama (ollama.com, gratis), descarga un modelo y arranca Ollama permitiendo el origen de esta web. Después elige «Ollama» arriba como traductor.'),
      h('pre', { class: 'code' }, `ollama pull ${s.ollamaModel}\nOLLAMA_ORIGINS=* ollama serve`),
      h('div', { class: 'row wrap' }, h('label', { class: 'field-inline grow' }, h('span', null, 'URL'), urlInput)),
      h('div', { class: 'row wrap' }, h('label', { class: 'field-inline' }, h('span', null, 'Modelo'), modelInput)),
      h(
        'div',
        { class: 'row wrap' },
        h('button', {
          class: 'btn',
          onclick: async () => {
            setOllamaStatus('Conectando con Ollama…', 'info');
            try {
              const models = await listOllamaModels(s.ollamaUrl);
              if (models.length) {
                setOllamaStatus(`Conectado. Modelos instalados: ${models.join(', ')}.${models.includes(s.ollamaModel) ? '' : ` Atención: «${s.ollamaModel}» no está en la lista; ejecuta «ollama pull ${s.ollamaModel}».`}`, models.includes(s.ollamaModel) ? 'ok' : 'info');
              } else {
                setOllamaStatus('Ollama responde, pero no hay modelos. Ejecuta «ollama pull ' + s.ollamaModel + '».', 'error');
              }
            } catch {
              setOllamaStatus('No se pudo conectar. Comprueba que Ollama está abierto en esa URL y arrancado con OLLAMA_ORIGINS=*.', 'error');
            }
          },
        }, 'Probar conexión'),
      ),
      ollamaStatus,
      h('p', { class: 'muted small' }, 'Si abres LexiBoy desde una web https y el navegador bloquea la conexión a http://localhost, usa la IA en el navegador o ejecuta LexiBoy en local («npm run dev»).'),
    );
    setOllamaStatus('Sin comprobar.', 'info');

    // ---------- Datos ----------
    const dataSection = h('section', { class: 'panel' });
    dataSection.append(
      h('h2', null, 'Tus datos'),
      h('p', { class: 'muted small' }, `Historial: ${ctx.history.length} líneas · Vocabulario: ${ctx.cards.length} tarjetas. Todo se guarda en este navegador (localStorage e IndexedDB). No se envía nada a ningún servidor de LexiBoy.`),
      h(
        'div',
        { class: 'row wrap' },
        h('button', {
          class: 'btn btn-small',
          onclick: () => {
            if (confirm('¿Borrar solo el historial?')) {
              ctx.clearHistory();
              ctx.toast('Historial borrado.', 'ok');
              render();
            }
          },
        }, 'Borrar historial'),
        h('button', {
          class: 'btn btn-small',
          onclick: () => {
            if (confirm('¿Borrar todas las tarjetas de vocabulario y su progreso?')) {
              ctx.clearCards();
              ctx.toast('Vocabulario borrado.', 'ok');
              render();
            }
          },
        }, 'Borrar vocabulario'),
        h('button', {
          class: 'btn btn-small',
          onclick: () => {
            clearTranslationCache();
            ctx.toast('Caché de traducciones borrada.', 'ok');
          },
        }, 'Borrar caché de traducciones'),
        h('button', {
          class: 'btn btn-small btn-danger',
          onclick: () => {
            if (confirm('¿Borrar historial, vocabulario y caché? Los guardados de juegos (.sav y ranuras) no se tocan.')) {
              ctx.clearHistory();
              ctx.clearCards();
              clearTranslationCache();
              ctx.toast('Datos borrados.', 'ok');
              render();
            }
          },
        }, 'Borrar todo'),
      ),
    );

    // ---------- Acerca de ----------
    const about = h(
      'section',
      { class: 'panel about' },
      h('h2', null, 'Acerca de LexiBoy'),
      h('p', { class: 'muted small' }, 'LexiBoy es un proyecto abierto con licencia MIT. Usa gbajs2 (licencia BSD, basado en GBA.js de Jeffrey Pfau), tesseract.js para leer el texto de la pantalla, transformers.js para la IA en el navegador y, si lo tienes, Ollama.'),
      h('p', { class: 'muted small' }, 'No incluye ni distribuye ROMs, BIOS ni juegos de Nintendo. Las partidas, los textos y las traducciones se quedan en tu navegador.'),
    );

    el.append(
      h(
        'div',
        { class: 'view-head' },
        h('h1', null, 'Ajustes'),
        h('p', { class: 'muted' }, 'Traductor, modelo local, OCR y datos.'),
      ),
      providerSection,
      browserSection,
      ollamaSection,
      dataSection,
      about,
    );
  }

  return {
    el,
    mount() {
      render();
    },
    onShow() {
      render();
    },
  };
}
