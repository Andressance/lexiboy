/**
 * Captura de texto desde la pantalla del emulador con Tesseract.js.
 * Antes de pasar la imagen al OCR se recorta la zona del diálogo (detectada
 * automáticamente), se amplía con vecino más cercano (4x), se pasa a escala de
 * grises y se binariza. Se prueban varias versiones de la imagen y se elige la
 * lectura con más confianza.
 */

interface TesseractWord {
  text?: string;
  confidence?: number;
}
interface TesseractWorker {
  recognize: (
    image: HTMLCanvasElement | string,
    opts?: unknown,
    output?: unknown,
  ) => Promise<{ data: { text: string; confidence?: number; words?: TesseractWord[] } }>;
  setParameters: (p: Record<string, string>) => Promise<unknown>;
  terminate: () => Promise<unknown>;
}

const workers = new Map<string, Promise<TesseractWorker>>();
const workerProgress = new Map<string, (msg: string, pct?: number) => void>();

export interface DoubtfulWord {
  word: string;
  confidence: number;
}

export interface OcrResult {
  text: string;
  confidence: number;
  doubtful: DoubtfulWord[];
}

export interface CaptureOptions {
  bottomOnly: boolean;
  lang: string;
  onProgress?: (msg: string, pct?: number) => void;
}

async function getWorker(lang: string, onProgress?: (msg: string, pct?: number) => void): Promise<TesseractWorker> {
  if (onProgress) workerProgress.set(lang, onProgress);
  let p = workers.get(lang);
  if (!p) {
    p = (async () => {
      const { createWorker, PSM } = await import('tesseract.js');
      const worker = (await createWorker(lang, 1, {
        logger: (m: { status?: string; progress?: number }) => {
          const cb = workerProgress.get(lang);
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
    p.catch(() => workers.delete(lang));
    workers.set(lang, p);
  }
  return p;
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Busca la caja de diálogo: la franja de la parte inferior con más "bordes"
 * (cambios bruscos de brillo, típicos de la letra de píxel). Devuelve null si
 * no encuentra nada fiable.
 */
export function detectDialogueBox(source: HTMLCanvasElement): Box | null {
  const sw = source.width;
  const sh = source.height;
  if (sw < 32 || sh < 32) return null;
  const tmp = document.createElement('canvas');
  tmp.width = sw;
  tmp.height = sh;
  const ctx = tmp.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  let data: Uint8ClampedArray;
  try {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(source, 0, 0, sw, sh, 0, 0, sw, sh);
    data = ctx.getImageData(0, 0, sw, sh).data;
  } catch {
    return null;
  }
  const gray = new Uint8Array(sw * sh);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    gray[p] = (data[i] * 77 + data[i + 1] * 150 + data[i + 2] * 29) >> 8;
  }

  const edge = (a: number, b: number) => (a > b ? a - b : b - a);

  /** Busca una franja de filas con muchos bordes (letra) y devuelve su caja. */
  const scan = (yStart: number): Box | null => {
    const rowEdges = new Int16Array(sh);
    for (let y = 1; y < sh; y++) {
      let n = 0;
      for (let x = 1; x < sw; x++) {
        const p = y * sw + x;
        if (edge(gray[p], gray[p - 1]) > 48) n++;
      }
      rowEdges[y] = n;
    }
    let maxRow = 0;
    for (let y = yStart; y < sh; y++) if (rowEdges[y] > maxRow) maxRow = rowEdges[y];
    if (maxRow < 4) return null;
    const rowMin = Math.max(3, Math.floor(maxRow * 0.3));

    let bestStart = -1;
    let bestEnd = -1;
    let curStart = -1;
    let curEnd = -1;
    let gap = 0;
    for (let y = yStart; y < sh; y++) {
      if (rowEdges[y] >= rowMin) {
        if (curStart < 0) curStart = y;
        curEnd = y;
        gap = 0;
      } else if (curStart >= 0) {
        gap++;
        if (gap > 4) {
          if (curEnd - curStart > bestEnd - bestStart) { bestStart = curStart; bestEnd = curEnd; }
          curStart = -1; curEnd = -1; gap = 0;
        }
      }
    }
    if (curStart >= 0 && curEnd - curStart > bestEnd - bestStart) { bestStart = curStart; bestEnd = curEnd; }
    if (bestStart < 0 || bestEnd - bestStart < 4) return null;

    // Columnas que contienen letra dentro de esa franja.
    const top = Math.max(0, bestStart - 2);
    const bottom = Math.min(sh - 1, bestEnd + 2);
    const colScore = new Int16Array(sw);
    for (let x = 1; x < sw; x++) {
      let n = 0;
      for (let y = top; y <= bottom; y++) {
        if (edge(gray[y * sw + x], gray[y * sw + x - 1]) > 48) n++;
      }
      colScore[x] = n;
    }
    let left = -1;
    let right = -1;
    for (let x = 0; x < sw; x++) {
      if (colScore[x] > 0) { if (left < 0) left = x; right = x; }
    }
    if (left < 0) { left = 0; right = sw - 1; }
    const padX = Math.round(sw * 0.012);
    const padY = 3;
    const x = Math.max(0, left - padX);
    const w = Math.min(sw - 1, right + padX) - x + 1;
    const y = Math.max(0, top - padY);
    const h = Math.min(sh - 1, bottom + padY) - y + 1;
    if (w < sw * 0.08 || h < 5) return null;
    return { x, y, w, h };
  };

  // Primero la zona inferior (caja de diálogo típica); si no hay nada, toda la pantalla.
  return scan(Math.floor(sh * 0.3)) ?? scan(0);
}

interface GrayImage {
  w: number;
  h: number;
  gray: Uint8Array; // ya invertida si el fondo era oscuro
}

function cropToGray(source: HTMLCanvasElement, box: Box, scale: number, pad: number): GrayImage {
  const tmp = document.createElement('canvas');
  tmp.width = box.w;
  tmp.height = box.h;
  const tctx = tmp.getContext('2d', { willReadFrequently: true })!;
  tctx.imageSmoothingEnabled = false;
  tctx.drawImage(source, box.x, box.y, box.w, box.h, 0, 0, box.w, box.h);

  const w = box.w * scale + pad * 2;
  const h = box.h * scale + pad * 2;
  const big = document.createElement('canvas');
  big.width = w;
  big.height = h;
  const bctx = big.getContext('2d', { willReadFrequently: true })!;
  bctx.fillStyle = '#ffffff';
  bctx.fillRect(0, 0, w, h);
  bctx.imageSmoothingEnabled = false;
  bctx.drawImage(tmp, pad, pad, box.w * scale, box.h * scale);
  const img = bctx.getImageData(0, 0, w, h);
  const d = img.data;
  const gray = new Uint8Array(w * h);
  let sum = 0;
  for (let i = 0, p = 0; i < d.length; i += 4, p++) {
    const g = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8;
    gray[p] = g;
    sum += g;
  }
  const mean = sum / (w * h);
  if (mean < 128) {
    for (let p = 0; p < gray.length; p++) gray[p] = 255 - gray[p];
  }
  return { w, h, gray };
}

function otsu(gray: Uint8Array): number {
  const hist = new Array<number>(256).fill(0);
  for (let i = 0; i < gray.length; i++) hist[gray[i]]++;
  const total = gray.length;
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
    if (between > best) { best = between; threshold = t; }
  }
  return threshold;
}

function toCanvas(img: GrayImage, mode: 'otsu' | 'gray' | 'adaptive'): HTMLCanvasElement {
  const { w, h, gray } = img;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const out = ctx.createImageData(w, h);
  const d = out.data;

  let thr = 128;
  if (mode === 'otsu') thr = otsu(gray);

  // Imagen integral para el umbral adaptativo.
  let integral: Int32Array | null = null;
  let win = 0;
  if (mode === 'adaptive') {
    integral = new Int32Array((w + 1) * (h + 1));
    for (let y = 0; y < h; y++) {
      let rowSum = 0;
      for (let x = 0; x < w; x++) {
        rowSum += gray[y * w + x];
        integral[(y + 1) * (w + 1) + (x + 1)] = integral[y * (w + 1) + (x + 1)] + rowSum;
      }
    }
    win = Math.max(8, Math.round(h * 0.35));
  }

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      let v = gray[p];
      if (mode === 'otsu') {
        v = v > thr ? 255 : 0;
      } else if (mode === 'adaptive' && integral) {
        const x0 = Math.max(0, x - win), y0 = Math.max(0, y - win);
        const x1 = Math.min(w, x + win + 1), y1 = Math.min(h, y + win + 1);
        const I = integral;
        const sum = I[y1 * (w + 1) + x1] - I[y0 * (w + 1) + x1] - I[y1 * (w + 1) + x0] + I[y0 * (w + 1) + x0];
        const area = (x1 - x0) * (y1 - y0);
        const local = sum / area;
        v = v < local - 10 ? 0 : 255;
      }
      const o = p * 4;
      d[o] = d[o + 1] = d[o + 2] = v;
      d[o + 3] = 255;
    }
  }
  ctx.putImageData(out, 0, 0);
  return canvas;
}

function cleanWords(raw: TesseractWord[]): { text: string; doubtful: DoubtfulWord[]; letters: number; junk: number } {
  const parts: string[] = [];
  const doubtful: DoubtfulWord[] = [];
  let letters = 0;
  let junk = 0;
  for (const w of raw) {
    const t = (w.text ?? '').replace(/[|_~`^]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (!t) continue;
    const letterCount = (t.match(/[\p{L}\p{N}]/gu) ?? []).length;
    if (letterCount < 1) { junk += 1; continue; }
    parts.push(t);
    const l = (t.match(/\p{L}/gu) ?? []).length;
    letters += l;
    junk += Math.max(0, t.length - l);
    const conf = typeof w.confidence === 'number' ? w.confidence : 0;
    const suspicious =
      /[^\p{L}\p{N}'’.,!?;:¡¿"«»()\-…]/u.test(t) ||
      /[\p{L}][0-9]|[0-9][\p{L}]/u.test(t) ||
      (t.length === 1 && !/^[aiAI]$/.test(t) && !/[\u3040-\u30ff\u3400-\u9fff]/.test(t));
    if (conf > 0 && conf < 72) doubtful.push({ word: t, confidence: Math.round(conf) });
    else if (suspicious && (conf === 0 || conf < 92)) doubtful.push({ word: t, confidence: Math.round(conf || 50) });
  }
  let text = parts
    .join(' ')
    .replace(/\s+([.,!?;:])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  text = text.replace(/^[^\p{L}\p{N}"]+/u, '');
  return { text, doubtful: doubtful.slice(0, 8), letters, junk };
}

/**
 * Recorta, amplía y binariza la pantalla, prueba varias versiones y devuelve
 * la lectura con mayor confianza junto con las palabras dudosas.
 */
export async function captureText(source: HTMLCanvasElement, opts: CaptureOptions): Promise<OcrResult> {
  opts.onProgress?.('Preparando la imagen…', 5);
  const sw = source.width;
  const sh = source.height;

  let box: Box;
  if (opts.bottomOnly) {
    const detected = detectDialogueBox(source);
    box = detected ?? { x: 0, y: Math.floor(sh * 0.52), w: sw, h: sh - Math.floor(sh * 0.52) };
  } else {
    box = { x: 0, y: 0, w: sw, h: sh };
  }
  // Ampliación con vecino más cercano: letra de ~30-40 px de alto para el OCR.
  let scale = Math.max(4, Math.min(14, Math.round(320 / Math.max(8, box.h))));
  if (box.w * scale > 4200) scale = Math.max(3, Math.floor(4200 / box.w));
  const img = cropToGray(source, box, scale, 24);

  const worker = await getWorker(opts.lang, opts.onProgress);
  if (opts.onProgress) workerProgress.set(opts.lang, opts.onProgress);

  const passes: Array<'otsu' | 'adaptive' | 'gray'> = ['otsu', 'adaptive', 'gray'];
  let best: { text: string; doubtful: DoubtfulWord[]; score: number; confidence: number } | null = null;
  let lastText = '';
  for (let i = 0; i < passes.length; i++) {
    opts.onProgress?.(`Pasada ${i + 1}/${passes.length}…`, 20 + i * 25);
    const canvas = toCanvas(img, passes[i]);
    let data: { text?: string; confidence?: number; words?: TesseractWord[] } = {};
    try {
      const res = await worker.recognize(canvas, {}, { text: true, blocks: true });
      data = res.data;
    } catch {
      continue;
    }
    const words = Array.isArray(data.words) && data.words.length
      ? data.words
      : (data.text ?? '').split(/\s+/).filter(Boolean).map((t) => ({ text: t, confidence: 80 }));
    const { text, doubtful, letters, junk } = cleanWords(words);
    if (!text) continue;
    lastText = lastText || text;
    const baseConf = typeof data.confidence === 'number' ? data.confidence : 60;
    const score = baseConf - (junk / Math.max(1, letters + junk)) * 45 + Math.min(10, letters / 8);
    if (!best || score > best.score) best = { text, doubtful, score, confidence: Math.round(baseConf) };
    if (score >= 84) break;
  }
  if (!best) {
    if (lastText) return { text: lastText, confidence: 0, doubtful: [] };
    return { text: '', confidence: 0, doubtful: [] };
  }
  return { text: best.text, confidence: best.confidence, doubtful: best.doubtful };
}

export function terminateOcr(): void {
  for (const p of workers.values()) {
    p.then((w) => w.terminate()).catch(() => undefined);
  }
  workers.clear();
}
