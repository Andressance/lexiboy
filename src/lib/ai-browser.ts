import type { LangCode } from '../types';
import { LANGS } from './lang';

export interface BrowserModelOption {
  id: string;
  label: string;
  size: string;
  langs: LangCode[];
  note: string;
}

export const BROWSER_MODELS: BrowserModelOption[] = [
  {
    id: 'Xenova/opus-mt-en-es',
    label: 'Opus-MT inglés → español (ligero)',
    size: '~110 MB',
    langs: ['eng'],
    note: 'Rápido y ligero. Solo traduce inglés.',
  },
  {
    id: 'Xenova/opus-mt-fr-es',
    label: 'Opus-MT francés → español',
    size: '~120 MB',
    langs: ['fra'],
    note: 'Solo traduce francés.',
  },
  {
    id: 'Xenova/opus-mt-de-es',
    label: 'Opus-MT alemán → español',
    size: '~105 MB',
    langs: ['deu'],
    note: 'Solo traduce alemán.',
  },
  {
    id: 'Xenova/nllb-200-distilled-600M',
    label: 'NLLB-200 (multilingüe, también japonés)',
    size: '~900 MB',
    langs: ['eng', 'jpn', 'fra', 'deu', 'spa', 'por', 'ita'],
    note: 'Pesado: la primera vez descarga ~900 MB y necesita bastante memoria. Incluye japonés.',
  },
];

export type ProgressFn = (msg: string, pct?: number) => void;

type Translator = (text: string, opts?: Record<string, unknown>) => Promise<Array<{ translation_text?: string }>>;

let translator: Translator | null = null;
let loadedId = '';
let loadingId = '';
let loadingPromise: Promise<void> | null = null;

export function webgpuAvailable(): boolean {
  return typeof navigator !== 'undefined' && 'gpu' in navigator && !!(navigator as unknown as { gpu?: unknown }).gpu;
}

export function currentBrowserModel(): string {
  return loadedId;
}

export function browserModelCovers(modelId: string, lang: LangCode): boolean {
  const opt = BROWSER_MODELS.find((m) => m.id === modelId);
  return !!opt && opt.langs.includes(lang);
}

export async function ensureBrowserModel(modelId: string, onProgress?: ProgressFn): Promise<void> {
  if (translator && loadedId === modelId) return;
  if (loadingPromise && loadingId === modelId) return loadingPromise;

  loadingId = modelId;
  loadingPromise = (async () => {
    const { pipeline, env } = await import('@huggingface/transformers');
    env.allowLocalModels = false;
    env.useBrowserCache = true;

    const device = webgpuAvailable() ? 'webgpu' : 'wasm';
    onProgress?.(`Cargando modelo (${device === 'webgpu' ? 'WebGPU' : 'WASM/CPU'})…`, 0);

    const progress_callback = (p: { status?: string; file?: string; loaded?: number; total?: number }) => {
      if (p.status === 'progress' && p.total) {
        const pct = Math.min(100, Math.round((p.loaded! / p.total) * 100));
        onProgress?.(`Descargando ${p.file ?? 'modelo'}…`, pct);
      } else if (p.status === 'ready') {
        onProgress?.('Modelo listo', 100);
      }
    };

    try {
      translator = (await pipeline('translation', modelId, {
        dtype: 'q8',
        device,
        progress_callback,
      } as never)) as unknown as Translator;
    } catch (err) {
      if (device === 'webgpu') {
        onProgress?.('WebGPU falló; probando con WASM/CPU…', 0);
        translator = (await pipeline('translation', modelId, {
          dtype: 'q8',
          device: 'wasm',
          progress_callback,
        } as never)) as unknown as Translator;
      } else {
        throw err;
      }
    }
    loadedId = modelId;
    onProgress?.('Modelo listo', 100);
  })();

  try {
    await loadingPromise;
  } finally {
    loadingPromise = null;
  }
}

export async function translateWithBrowser(
  text: string,
  lang: LangCode,
  modelId: string,
  onProgress?: ProgressFn,
): Promise<string> {
  if (lang === 'spa') return text;
  if (!browserModelCovers(modelId, lang)) {
    const opt = BROWSER_MODELS.find((m) => m.id === modelId);
    throw new Error(
      `El modelo «${opt?.label ?? modelId}» no traduce ${LANGS[lang].name}. Elige NLLB-200 en Ajustes o usa Ollama.`,
    );
  }
  await ensureBrowserModel(modelId, onProgress);
  if (!translator) throw new Error('El modelo no está cargado.');

  const isNllb = modelId.includes('nllb');
  const opts = isNllb ? { src_lang: LANGS[lang].nllb, tgt_lang: 'spa_Latn', max_new_tokens: 200 } : { max_new_tokens: 200 };
  const out = await translator(text, opts);
  const result = out?.[0]?.translation_text?.trim();
  if (!result) throw new Error('El modelo no devolvió texto.');
  return result;
}
