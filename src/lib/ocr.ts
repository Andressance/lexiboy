/**
 * Captura de texto desde la pantalla del emulador con Tesseract.js.
 * Todo ocurre en el navegador; los datos de idioma se descargan gratis desde
 * el CDN de jsDelivr la primera vez que se usa cada idioma.
 */

interface TesseractWorker {
  recognize: (image: HTMLCanvasElement | string) => Promise<{ data: { text: string; confidence?: number } }>;
  setParameters: (p: Record<string, string>) => Promise<unknown>;
  terminate: () => Promise<unknown>;
}

const workers = new Map<string, Promise<TesseractWorker>>();
const workerProgress = new Map<string, (msg: string, pct?: number) => void>();

async function getWorker(lang: string, onProgress?: (msg: string, pct?: number) => void): Promise<TesseractWorker> {
  const key = lang;
  if (onProgress) workerProgress.set(key, onProgress);
  let p = workers.get(key);
  if (!p) {
    p = (async () => {
      const { createWorker, PSM } = await import('tesseract.js');
      const worker = (await createWorker(lang, 1, {
        logger: (m: { status?: string; progress?: number }) => {
          const cb = workerProgress.get(key);
          if (!cb) return;
          if (m.status === 'loading tesseract core') cb('Cargando OCR…', Math.round((m.progress ?? 0) * 100));
          else if (m.status === 'loading language traineddata') cb('Descargando datos de idioma del OCR…', Math.round((m.progress ?? 0) * 100));
          else if (m.status === 'recognizing text') cb('Leyendo el texto de la pantalla…', Math.round((m.progress ?? 0) * 100));
        },
      })) as unknown as TesseractWorker;
      await worker.setParameters({
        tessedit_pageseg_mode: String(PSM.SINGLE_BLOCK),
        preserve_interword_spaces: '1',
      });
      return worker;
    })();
    p.catch(() => workers.delete(key));
    workers.set(key, p);
  }
  return p;
}

export interface CaptureOptions {
  bottomOnly: boolean;
  lang: string;
  onProgress?: (msg: string, pct?: number) => void;
}

/** Crop the GBA frame, scale it up, clean it and return an image for OCR. */
export function prepareOcrCanvas(source: HTMLCanvasElement, bottomOnly: boolean): HTMLCanvasElement {
  const sw = source.width;
  const sh = source.height;
  // Zona del diálogo: parte inferior de la pantalla (aprox. 58% a 100%).
  const cropY = bottomOnly ? Math.floor(sh * 0.58) : 0;
  const cropH = bottomOnly ? sh - cropY : sh;

  const scale = 4;
  const pad = 20;
  const out = document.createElement('canvas');
  out.width = sw * scale + pad * 2;
  out.height = cropH * scale + pad * 2;
  const ctx = out.getContext('2d', { willReadFrequently: true })!;

  // 1) Copia ampliada sin suavizado.
  const tmp = document.createElement('canvas');
  tmp.width = sw;
  tmp.height = cropH;
  const tctx = tmp.getContext('2d', { willReadFrequently: true })!;
  tctx.imageSmoothingEnabled = false;
  tctx.drawImage(source, 0, cropY, sw, cropH, 0, 0, sw, cropH);

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(tmp, pad, pad, sw * scale, cropH * scale);

  // 2) Escala de grises, detección de fondo oscuro, inversión y umbral adaptativo simple.
  const img = ctx.getImageData(pad, pad, sw * scale, cropH * scale);
  const d = img.data;
  let sum = 0;
  const n = d.length / 4;
  for (let i = 0; i < d.length; i += 4) {
    const g = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    d[i] = d[i + 1] = d[i + 2] = g;
    sum += g;
  }
  const mean = sum / n;
  const invert = mean < 120;

  // Histograma para el umbral de Otsu.
  const hist = new Array<number>(256).fill(0);
  for (let i = 0; i < d.length; i += 4) {
    const v = invert ? 255 - d[i] : d[i];
    hist[Math.max(0, Math.min(255, Math.round(v)))]++;
  }
  let total = n;
  let sumAll = 0;
  for (let t = 0; t < 256; t++) sumAll += t * hist[t];
  let sumB = 0;
  let wB = 0;
  let best = 0;
  let threshold = 128;
  for (let t = 0; t < 256; t++) {
    wB += hist[t];
    if (wB === 0) continue;
    const wF = total - wB;
    if (wF === 0) break;
    sumB += t * hist[t];
    const mB = sumB / wB;
    const mF = (sumAll - sumB) / wF;
    const between = wB * wF * (mB - mF) * (mB - mF);
    if (between > best) {
      best = between;
      threshold = t;
    }
  }
  // Si la imagen es casi uniforme, no merece la pena binarizar.
  const contrast = Math.max(...hist.map((_, v) => (hist[v] > total * 0.02 ? v : 0))) - Math.min(...hist.map((_, v) => (hist[v] > total * 0.02 ? v : 255)));
  const useThreshold = contrast > 30;
  for (let i = 0; i < d.length; i += 4) {
    let v = invert ? 255 - d[i] : d[i];
    if (useThreshold) v = v > threshold ? 255 : 0;
    d[i] = d[i + 1] = d[i + 2] = v;
  }
  ctx.putImageData(img, pad, pad);

  // 3) Borde blanco.
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, out.width, pad);
  ctx.fillRect(0, out.height - pad, out.width, pad);
  ctx.fillRect(0, 0, pad, out.height);
  ctx.fillRect(out.width - pad, 0, pad, out.height);
  return out;
}

function cleanOcrText(raw: string): string {
  return raw
    .split(/\r?\n/)
    .map((l) => l.replace(/[|_~`^]+/g, ' ').replace(/\s+/g, ' ').trim())
    .filter((l) => (l.match(/[\p{L}\p{N}]/gu)?.length ?? 0) >= 2)
    .join(' ')
    .replace(/\s+([.,!?;:])/g, '$1')
    .trim();
}

export async function captureText(source: HTMLCanvasElement, opts: CaptureOptions): Promise<string> {
  opts.onProgress?.('Preparando la imagen…', 5);
  const canvas = prepareOcrCanvas(source, opts.bottomOnly);
  const worker = await getWorker(opts.lang, opts.onProgress);
  // El callback de progreso se actualiza por idioma.
  if (opts.onProgress) workerProgress.set(opts.lang, opts.onProgress);
  const result = await worker.recognize(canvas);
  return cleanOcrText(result.data.text ?? '');
}

export function terminateOcr(): void {
  for (const p of workers.values()) {
    p.then((w) => w.terminate()).catch(() => undefined);
  }
  workers.clear();
}
