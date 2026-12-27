// Descarga gbajs2 (BSD-2-Clause) en la versión fijada y lo copia a public/gbajs.
// Se ejecuta antes de "npm run dev" y "npm run build" (y en GitHub Actions).
import { execFileSync } from 'node:child_process';
import { createWriteStream, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const COMMIT = 'dee456f8ac40c776be03662e5db48adc5f8486cd';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const target = join(root, 'public', 'gbajs');
const marker = join(target, '.gbajs2-commit');

const FILES = [
  'js/util.js', 'js/core.js', 'js/arm.js', 'js/thumb.js', 'js/mmu.js', 'js/io.js', 'js/audio.js',
  'js/video.js', 'js/video/proxy.js', 'js/video/software.js', 'js/irq.js', 'js/keypad.js',
  'js/sio.js', 'js/savedata.js', 'js/gpio.js', 'js/gba.js', 'COPYING',
];

if (existsSync(marker) && readFileSync(marker, 'utf8').trim() === COMMIT && existsSync(join(target, 'biosbin.js'))) {
  console.log(`[gbajs] ya está en la versión ${COMMIT.slice(0, 7)}`);
  process.exit(0);
}

const url = `https://codeload.github.com/andychase/gbajs2/tar.gz/${COMMIT}`;
const tmp = mkdtempSync(join(tmpdir(), 'gbajs2-'));
const archive = join(tmp, 'gbajs2.tar.gz');
console.log(`[gbajs] descargando ${url}`);
const res = await fetch(url);
if (!res.ok || !res.body) throw new Error(`No se pudo descargar gbajs2: HTTP ${res.status}`);
await pipeline(Readable.fromWeb(res.body), createWriteStream(archive));
execFileSync('tar', ['-xzf', archive, '-C', tmp]);

const src = join(tmp, `gbajs2-${COMMIT}`);
rmSync(target, { recursive: true, force: true });
for (const rel of FILES) {
  const dest = join(target, rel);
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(join(src, rel), dest);
}
// Copia la BIOS libre y mínima del proyecto (biosbin.js define `biosBin`).
copyFileSync(join(src, 'resources', 'biosbin.js'), join(target, 'biosbin.js'));

// Cambio local: desactiva el render por worker para usar siempre el render software.
const proxy = join(target, 'js/video/proxy.js');
const code = readFileSync(proxy, 'utf8');
const needle = "this.worker = new Worker('js/video/worker.js');";
if (!code.includes(needle)) throw new Error('No se encontró la línea del worker en proxy.js');
writeFileSync(proxy, code.replace(needle, "throw new Error('Worker renderer disabled in LexiBoy: use software renderer');"));

writeFileSync(marker, COMMIT + '\n');
rmSync(tmp, { recursive: true, force: true });
console.log(`[gbajs] listo (${COMMIT.slice(0, 7)}) en public/gbajs`);
