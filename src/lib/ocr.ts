/**
 * Captura de texto desde la pantalla del emulador con Tesseract.js.
 *
 * Las fuentes de píxel de GBA/SNES son de 7-9 px de alto. Ampliarlas con
 * vecino más cercano y binarizarlas hace que Tesseract confunda letras
 * («World» → «BHorLd»). Por eso ahora se recorta la caja de diálogo a
 * resolución nativa, se estira el contraste, se amplía con remuestreo suave
 * (Lanczos3 y Catmull-Rom) hasta ~160-220 px de alto y se mantiene una pasada
 * con vecino más cercano como reserva. Cada pasada devuelve un texto; se
 * agrupan los resultados idénticos y gana el grupo con más votos (desempate
 * por confianza).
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
  /** Resolución nativa de la consola (240×160 en GBA, 256×224 en SNES). */
  nativeSize?: { w: number; h: number };
}

/** Si la captura es un múltiplo entero de la resolución nativa (p. ej. 480×320), la reduce. */
function toNativeSource(source: HTMLCanvasElement, native: { w: number; h: number }): HTMLCanvasElement {
  const rx = source.width / native.w;
  const ry = source.height / native.h;
  if (rx < 2 || rx !== ry || rx % 1 !== 0) return source;
  const c = document.createElement('canvas');
  c.width = native.w;
  c.height = native.h;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(source, 0, 0, native.w, native.h);
  return c;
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
  gray: Float32Array; // tinta oscura sobre fondo claro (fondo ≈ 255)
}

/**
 * Recorta la caja a resolución nativa, pasa a escala de grises, invierte si el
 * fondo era oscuro y estira el contraste (percentiles 2 % y 98 %).
 */
function cropNativeGray(source: HTMLCanvasElement, box: Box): GrayImage {
  const tmp = document.createElement('canvas');
  tmp.width = box.w;
  tmp.height = box.h;
  const tctx = tmp.getContext('2d', { willReadFrequently: true })!;
  tctx.imageSmoothingEnabled = false;
  tctx.drawImage(source, box.x, box.y, box.w, box.h, 0, 0, box.w, box.h);
  const d = tctx.getImageData(0, 0, box.w, box.h).data;
  const n = box.w * box.h;
  const gray = new Float32Array(n);
  let sum = 0;
  for (let i = 0, p = 0; i < n; i++, p += 4) {
    const g = (d[p] * 77 + d[p + 1] * 150 + d[p + 2] * 29) >> 8;
    gray[i] = g;
    sum += g;
  }
  if (sum / n < 128) {
    for (let i = 0; i < n; i++) gray[i] = 255 - gray[i];
  }
  // Estirar contraste entre los percentiles 2 % y 98 %.
  const hist = new Uint32Array(256);
  for (let i = 0; i < n; i++) hist[Math.max(0, Math.min(255, Math.round(gray[i])))]++;
  const loRank = Math.floor(n * 0.02);
  const hiRank = Math.floor(n * 0.98);
  let acc = 0;
  let lo = 0;
  let hi = 255;
  for (let v = 0; v < 256; v++) {
    acc += hist[v];
    if (acc > loRank) { lo = v; break; }
  }
  acc = 0;
  for (let v = 0; v < 256; v++) {
    acc += hist[v];
    if (acc > hiRank) { hi = v; break; }
  }
  const span = Math.max(1, hi - lo);
  for (let i = 0; i < n; i++) gray[i] = Math.max(0, Math.min(255, ((gray[i] - lo) / span) * 255));
  return { w: box.w, h: box.h, gray };
}

/**
 * Si la imagen viene ampliada ×2 con vecino más cercano (algunos lienzos de
 * emulador dibujan 240×160 en un canvas de 480×320), la devuelve a su
 * resolución nativa para que el remuestreo suave parta del píxel original.
 */
function dedupeDoubled(img: GrayImage): GrayImage {
  if (img.w % 2 !== 0 || img.h % 2 !== 0 || img.w < 64 || img.h < 32) return img;
  let same = 0;
  const total = (img.w / 2) * (img.h / 2);
  for (let y = 0; y < img.h; y += 2) {
    for (let x = 0; x < img.w; x += 2) {
      const p = y * img.w + x;
      const a = img.gray[p];
      if (Math.abs(a - img.gray[p + 1]) < 12 && Math.abs(a - img.gray[p + img.w]) < 12 && Math.abs(a - img.gray[p + img.w + 1]) < 12) same++;
    }
  }
  if (same / total < 0.9) return img;
  const w = img.w / 2;
  const h = img.h / 2;
  const gray = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = (y * 2) * img.w + x * 2;
      gray[y * w + x] = (img.gray[p] + img.gray[p + 1] + img.gray[p + img.w] + img.gray[p + img.w + 1]) / 4;
    }
  }
  return { w, h, gray };
}

type Filter = 'nearest' | 'catrom' | 'lanczos';

function cubicWeight(x: number): number {
  // Catmull-Rom (a = -0.5)
  const a = Math.abs(x);
  if (a < 1) return 1.5 * a * a * a - 2.5 * a * a + 1;
  if (a < 2) return -0.5 * a * a * a + 2.5 * a * a - 4 * a + 2;
  return 0;
}

function lanczosWeight(x: number): number {
  const a = Math.abs(x);
  if (a < 1e-6) return 1;
  if (a >= 3) return 0;
  const px = Math.PI * a;
  return (Math.sin(px) / px) * (Math.sin(px / 3) / (px / 3));
}

/** Remuestrea una fila (1D) con el filtro indicado. */
function resampleRow(src: Float32Array, outW: number, filter: Filter): Float32Array {
  const inW = src.length;
  const out = new Float32Array(outW);
  if (filter === 'nearest') {
    for (let x = 0; x < outW; x++) out[x] = src[Math.min(inW - 1, Math.floor(((x + 0.5) * inW) / outW))];
    return out;
  }
  const radius = filter === 'lanczos' ? 3 : 2;
  const weight = filter === 'lanczos' ? lanczosWeight : cubicWeight;
  const ratio = inW / outW;
  const support = ratio > 1 ? radius * ratio : radius;
  for (let x = 0; x < outW; x++) {
    const center = (x + 0.5) * ratio - 0.5;
    const from = Math.max(0, Math.ceil(center - support));
    const to = Math.min(inW - 1, Math.floor(center + support));
    let sum = 0;
    let wsum = 0;
    for (let i = from; i <= to; i++) {
      const w = weight((i - center) / (ratio > 1 ? ratio : 1));
      sum += src[i] * w;
      wsum += w;
    }
    out[x] = wsum > 0 ? sum / wsum : 0;
  }
  return out;
}

/** Amplía la imagen con el filtro indicado y añade un margen blanco. */
function resample(img: GrayImage, outW: number, outH: number, filter: Filter, pad: number): HTMLCanvasElement {
  const tmp = new Float32Array(outW * img.h);
  for (let y = 0; y < img.h; y++) {
    const row = img.gray.subarray(y * img.w, y * img.w + img.w);
    tmp.set(resampleRow(row, outW, filter), y * outW);
  }
  const canvas = document.createElement('canvas');
  canvas.width = outW + pad * 2;
  canvas.height = outH + pad * 2;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const out = ctx.createImageData(outW, outH);
  const d = out.data;
  for (let x = 0; x < outW; x++) {
    const col = new Float32Array(img.h);
    for (let y = 0; y < img.h; y++) col[y] = tmp[y * outW + x];
    const res = resampleRow(col, outH, filter);
    for (let y = 0; y < outH; y++) {
      const v = Math.max(0, Math.min(255, Math.round(res[y])));
      const o = (y * outW + x) * 4;
      d[o] = d[o + 1] = d[o + 2] = v;
      d[o + 3] = 255;
    }
  }
  ctx.putImageData(out, pad, pad);
  return canvas;
}

/** Pasada antigua: vecino más cercano y binarizada. Se conserva como reserva. */
function nearestBinaryCanvas(img: GrayImage, scale: number, pad: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = img.w * scale + pad * 2;
  canvas.height = img.h * scale + pad * 2;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const out = ctx.createImageData(img.w * scale, img.h * scale);
  const d = out.data;
  for (let y = 0; y < img.h; y++) {
    for (let x = 0; x < img.w; x++) {
      const v = img.gray[y * img.w + x] > 127 ? 255 : 0;
      for (let dy = 0; dy < scale; dy++) {
        for (let dx = 0; dx < scale; dx++) {
          const o = ((y * scale + dy) * img.w * scale + x * scale + dx) * 4;
          d[o] = d[o + 1] = d[o + 2] = v;
          d[o + 3] = 255;
        }
      }
    }
  }
  ctx.putImageData(out, pad, pad);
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
      /[^\p{L}\p{N}'’.,!?;:¡¿"«»()\-…©@®]/u.test(t) ||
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

interface Pass {
  label: string;
  build: (img: GrayImage) => HTMLCanvasElement;
}

/**
 * Recorta, estira el contraste y amplía con remuestreo suave (varias escalas y
 * filtros), reconoce cada versión y se queda con el consenso: gana el texto
 * que más pasadas comparten; si empatan, el de mayor puntuación.
 */
export async function captureText(rawSource: HTMLCanvasElement, opts: CaptureOptions): Promise<OcrResult> {
  opts.onProgress?.('Preparando la imagen…', 5);
  const source = opts.nativeSize ? toNativeSource(rawSource, opts.nativeSize) : rawSource;
  const sw = source.width;
  const sh = source.height;

  let box: Box;
  if (opts.bottomOnly) {
    const detected = detectDialogueBox(source);
    box = detected ?? { x: 0, y: Math.floor(sh * 0.52), w: sw, h: sh - Math.floor(sh * 0.52) };
  } else {
    box = { x: 0, y: 0, w: sw, h: sh };
  }
  const native = dedupeDoubled(cropNativeGray(source, box));
  const PAD = 24;

  /** Escala para alcanzar `targetH` de alto sin pasar de 4200 px de ancho. */
  const sizeFor = (targetH: number): { w: number; h: number } => {
    const h = Math.max(8, targetH);
    let s = h / native.h;
    const maxW = 4200 - PAD * 2;
    if (native.w * s > maxW) s = maxW / native.w;
    return { w: Math.max(1, Math.round(native.w * s)), h: Math.max(1, Math.round(native.h * s)) };
  };

  // Altura objetivo por pasada: las cajas de diálogo pequeñas (SNES/GBA) siguen
  // en 160-220 px; las capturas más altas (pantalla completa de GB 144, NES 240,
  // NDS 384...) se amplían más para que la letra de píxel no llegue diminuta.
  const baseTarget = Math.max(160, Math.min(600, Math.round(native.h * 4)));
  const targets = [baseTarget, Math.round(baseTarget * 1.25), Math.round(baseTarget * 1.375)];
  const passes: Pass[] = [
    { label: `suave ${targets[0]} (Lanczos)`, build: (img) => { const { w, h } = sizeFor(targets[0]); return resample(img, w, h, 'lanczos', PAD); } },
    { label: `suave ${targets[1]} (Catmull-Rom)`, build: (img) => { const { w, h } = sizeFor(targets[1]); return resample(img, w, h, 'catrom', PAD); } },
    { label: `suave ${targets[2]} (Catmull-Rom)`, build: (img) => { const { w, h } = sizeFor(targets[2]); return resample(img, w, h, 'catrom', PAD); } },
    { label: 'píxel ×14', build: (img) => {
      let scale = Math.max(4, Math.min(14, Math.round(320 / Math.max(8, img.h))));
      if (img.w * scale > 4200) scale = Math.max(3, Math.floor(4200 / img.w));
      return nearestBinaryCanvas(img, scale, PAD);
    } },
  ];

  const worker = await getWorker(opts.lang, opts.onProgress);
  if (opts.onProgress) workerProgress.set(opts.lang, opts.onProgress);

  interface Reading { text: string; key: string; doubtful: DoubtfulWord[]; score: number; confidence: number }
  const readings: Reading[] = [];
  let lastText = '';
  for (let i = 0; i < passes.length; i++) {
    opts.onProgress?.(`Pasada ${i + 1}/${passes.length}…`, 20 + i * 18);
    const canvas = passes[i].build(native);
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
    // Penaliza basura y premia leer más letras; la confianza pesa lo más.
    const score = baseConf * 1.2 - (junk / Math.max(1, letters + junk)) * 45 + Math.min(10, letters / 8);
    readings.push({ text, key: text.toLowerCase().replace(/\s+/g, ' '), doubtful, score, confidence: Math.round(baseConf) });
  }

  if (!readings.length) {
    return { text: lastText, confidence: 0, doubtful: [] };
  }

  // Votación: agrupa lecturas idénticas y elige el grupo con más votos.
  const groups = new Map<string, { votes: number; total: number; best: Reading }>();
  for (const r of readings) {
    const g = groups.get(r.key);
    if (!g) groups.set(r.key, { votes: 1, total: r.score, best: r });
    else {
      g.votes += 1;
      g.total += r.score;
      if (r.score > g.best.score) g.best = r;
    }
  }
  let winner = readings[0];
  let bestRank = -Infinity;
  for (const g of groups.values()) {
    const rank = g.votes * 1000 + g.total;
    if (rank > bestRank) { bestRank = rank; winner = g.best; }
  }
  return { text: winner.text, confidence: winner.confidence, doubtful: winner.doubtful };
}

export function terminateOcr(): void {
  for (const p of workers.values()) {
    p.then((w) => w.terminate()).catch(() => undefined);
  }
  workers.clear();
}
