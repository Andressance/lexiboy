import type { AppContext } from '../app';
import type { LessonLine } from '../types';
import type { SnesGameLang, SnesLine, SnesSceneId } from '../data/snesgame';
import { SNESGAME_LANGS, SNESGAME_TITLE } from '../data/snesgame';
import { clear, h } from '../lib/dom';
import { icon } from '../lib/icons';
import { createLessonPanel } from './lesson';
import type { ViewModule } from './types';

const SCENE_LABEL: Record<SnesSceneId, string> = {
  forest: 'Bosque de Alba',
  bridge: 'Puente roto',
  cave: 'Cueva de cristal',
  tower: 'Torre de cristal',
};

const SPRITES: Record<string, { tunic: string; hair: string; skin: string; cloak?: string }> = {
  Yuna: { tunic: '#3b82f6', hair: '#7c2d12', skin: '#f8d3ad', cloak: '#1e3a8a' },
  Bram: { tunic: '#6b7280', hair: '#e5e7eb', skin: '#eab68d', cloak: '#374151' },
};

function drawSprite(c: CanvasRenderingContext2D, side: 'left' | 'right', name: string, t: number): void {
  const col = SPRITES[name] ?? { tunic: '#8b5cf6', hair: '#333', skin: '#f0c090' };
  const x = side === 'left' ? 58 : 198;
  const bob = Math.sin(t / 420) >= 0 ? 0 : 1;
  // Capa
  if (col.cloak) {
    c.fillStyle = col.cloak;
    c.fillRect(x - 13, 150 + bob, 26, 44);
  }
  // Cuerpo
  c.fillStyle = col.tunic;
  c.fillRect(x - 10, 150 + bob, 20, 38);
  c.fillStyle = '#1f2937';
  c.fillRect(x - 8, 176 + bob, 6, 16);
  c.fillRect(x + 2, 176 + bob, 6, 16);
  // Cabeza 16 bits
  c.fillStyle = col.skin;
  c.fillRect(x - 8, 128 + bob, 16, 18);
  // Pelo
  c.fillStyle = col.hair;
  c.fillRect(x - 9, 124 + bob, 18, 7);
  c.fillRect(side === 'left' ? x - 9 : x + 6, 130 + bob, 3, 10);
  // Ojos
  c.fillStyle = '#111827';
  c.fillRect(x - 5, 137 + bob, 2, 3);
  c.fillRect(x + 3, 137 + bob, 2, 3);
  // Brazo
  c.fillStyle = col.tunic;
  c.fillRect(side === 'left' ? x + 8 : x - 13, 156 + bob, 5, 20);
}

function drawNightSky(c: CanvasRenderingContext2D, t: number): void {
  const g = c.createLinearGradient(0, 0, 0, 224);
  g.addColorStop(0, '#070b24');
  g.addColorStop(0.55, '#152254');
  g.addColorStop(1, '#25376e');
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 224);
  const stars: Array<[number, number]> = [[14, 16], [38, 30], [62, 10], [88, 24], [116, 14], [142, 34], [170, 12], [198, 26], [224, 18], [240, 44], [30, 54], [74, 46], [128, 52]];
  for (let i = 0; i < stars.length; i++) {
    const [sx, sy] = stars[i];
    const tw = (Math.floor(t / 500) + i) % 5 === 0 ? 1 : 3;
    c.fillStyle = tw === 1 ? '#93c5fd' : '#fef9c3';
    c.fillRect(sx, sy, tw, tw);
  }
  // Luna
  c.fillStyle = '#fef3c7';
  c.beginPath();
  c.arc(212, 34, 14, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#0f1b46';
  c.beginPath();
  c.arc(218, 30, 12, 0, Math.PI * 2);
  c.fill();
}

function pine(c: CanvasRenderingContext2D, x: number, base: number, s: number, dark: boolean): void {
  c.fillStyle = '#3b2416';
  c.fillRect(x - 2 * s, base - 12 * s, 4 * s, 12 * s);
  for (let i = 0; i < 3; i++) {
    c.fillStyle = dark ? (i % 2 ? '#14532d' : '#166534') : i % 2 ? '#15803d' : '#16a34a';
    const y = base - 12 * s - i * 14 * s;
    const w = (20 - i * 4) * s;
    c.beginPath();
    c.moveTo(x, y - 20 * s);
    c.lineTo(x - w, y);
    c.lineTo(x + w, y);
    c.closePath();
    c.fill();
  }
}

function drawForest(c: CanvasRenderingContext2D, t: number): void {
  drawNightSky(c, t);
  c.fillStyle = '#1a2b4a';
  c.beginPath();
  c.moveTo(0, 224);
  c.lineTo(0, 150);
  c.quadraticCurveTo(70, 118, 140, 146);
  c.quadraticCurveTo(210, 120, 256, 150);
  c.lineTo(256, 224);
  c.fill();
  // Torre lejana
  c.fillStyle = '#4c5a8f';
  c.fillRect(150, 84, 22, 62);
  c.fillStyle = '#3d4a7a';
  c.fillRect(146, 78, 30, 8);
  const glow = 0.5 + 0.5 * Math.sin(t / 380);
  c.fillStyle = `rgba(147, 197, 253, ${0.35 + glow * 0.55})`;
  c.fillRect(157, 66, 8, 12);
  c.fillStyle = '#0f172a';
  c.fillRect(159, 98, 4, 8);
  // Arboles
  pine(c, 24, 210, 1.6, true);
  pine(c, 60, 206, 1.3, true);
  pine(c, 226, 212, 1.8, true);
  pine(c, 196, 204, 1.2, true);
  // Suelo
  c.fillStyle = '#14532d';
  c.fillRect(0, 196, 256, 28);
  c.fillStyle = '#166534';
  for (let x = 0; x < 256; x += 16) c.fillRect(x + ((t / 200) % 16), 200, 6, 2);
}

function drawBridge(c: CanvasRenderingContext2D, t: number): void {
  drawNightSky(c, t);
  // Rio
  c.fillStyle = '#0c2f5e';
  c.fillRect(0, 158, 256, 66);
  c.fillStyle = '#1d4f8f';
  for (let i = 0; i < 11; i++) {
    const x = ((i * 43 + Math.floor(t / 70) * 5) % 290) - 30;
    c.fillRect(x, 166 + ((i * 7) % 46), 20, 2);
  }
  // Orillas
  c.fillStyle = '#1f3a2b';
  c.fillRect(0, 150, 70, 12);
  c.fillRect(186, 150, 70, 12);
  // Puente roto
  c.fillStyle = '#6b4226';
  c.fillRect(22, 146, 52, 6);
  c.fillRect(134, 146, 100, 6);
  c.fillStyle = '#4a2d19';
  for (let x = 26; x < 72; x += 10) c.fillRect(x, 152, 3, 10);
  for (let x = 138; x < 230; x += 10) c.fillRect(x, 152, 3, 10);
  // Tablas caidas
  c.fillStyle = '#7c4d2c';
  c.fillRect(86, 170, 18, 4);
  c.fillRect(104, 178, 16, 4);
  c.fillStyle = '#3d4a7a';
  c.fillRect(196, 84, 24, 64);
  c.fillStyle = '#2b3559';
  c.fillRect(192, 78, 32, 8);
  const glow = 0.5 + 0.5 * Math.sin(t / 380);
  c.fillStyle = `rgba(147, 197, 253, ${0.3 + glow * 0.5})`;
  c.fillRect(204, 66, 8, 12);
}

function drawCave(c: CanvasRenderingContext2D, t: number): void {
  c.fillStyle = '#141322';
  c.fillRect(0, 0, 256, 224);
  c.fillStyle = '#1f1d33';
  c.fillRect(0, 190, 256, 34);
  // Estalactitas
  c.fillStyle = '#2b2947';
  for (let i = 0; i < 9; i++) {
    const x = 10 + i * 30;
    const hgt = 18 + ((i * 13) % 26);
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x + 8, hgt);
    c.lineTo(x + 16, 0);
    c.fill();
  }
  // Cristales brillantes
  const cols = ['#60a5fa', '#a78bfa', '#38bdf8', '#c4b5fd'];
  for (let i = 0; i < 7; i++) {
    const x = 24 + i * 34;
    const y = 168 - ((i * 9) % 14);
    const pulse = 0.55 + 0.45 * Math.sin(t / 300 + i);
    c.fillStyle = cols[i % cols.length];
    c.globalAlpha = 0.55 + pulse * 0.45;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + 5, y + 14);
    c.lineTo(x, y + 28);
    c.lineTo(x - 5, y + 14);
    c.closePath();
    c.fill();
    c.globalAlpha = 1;
    c.fillStyle = `rgba(191, 219, 254, ${pulse * 0.25})`;
    c.beginPath();
    c.arc(x, y + 12, 14, 0, Math.PI * 2);
    c.fill();
  }
  // Linterna
  const fx = 130 + Math.sin(t / 600) * 30;
  const fy = 120;
  c.fillStyle = `rgba(253, 224, 71, 0.14)`;
  c.beginPath();
  c.arc(fx, fy, 44, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#fde047';
  c.fillRect(fx - 3, fy - 4, 6, 8);
}

function drawTower(c: CanvasRenderingContext2D, t: number): void {
  drawNightSky(c, t);
  // Suelo
  c.fillStyle = '#14532d';
  c.fillRect(0, 196, 256, 28);
  // Torre
  c.fillStyle = '#6472a8';
  c.fillRect(104, 60, 48, 140);
  c.fillStyle = '#4f5b8d';
  c.fillRect(100, 54, 56, 10);
  c.fillRect(100, 96, 56, 4);
  c.fillRect(100, 140, 56, 4);
  // Ventanas
  c.fillStyle = '#0f172a';
  c.fillRect(116, 72, 8, 14);
  c.fillRect(132, 72, 8, 14);
  c.fillRect(124, 160, 8, 22);
  // Cima
  c.fillStyle = '#4f5b8d';
  c.fillRect(96, 40, 64, 14);
  c.fillStyle = '#7c8bc7';
  c.fillRect(122, 20, 12, 22);
  // Cristal giratorio
  const pulse = 0.6 + 0.4 * Math.sin(t / 260);
  const cx = 128;
  const cy = 14;
  c.fillStyle = `rgba(147, 197, 253, ${0.25 + pulse * 0.3})`;
  c.beginPath();
  c.arc(cx, cy + 4, 26, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#bfdbfe';
  c.beginPath();
  c.moveTo(cx, cy - 8);
  c.lineTo(cx + 7, cy + 4);
  c.lineTo(cx, cy + 16);
  c.lineTo(cx - 7, cy + 4);
  c.closePath();
  c.fill();
  c.fillStyle = '#eff6ff';
  c.fillRect(cx - 2, cy - 2, 3, 6);
  // Rayos
  c.save();
  c.globalAlpha = 0.2 + pulse * 0.2;
  c.fillStyle = '#93c5fd';
  for (let i = 0; i < 6; i++) {
    const a = t / 900 + (i * Math.PI) / 3;
    c.beginPath();
    c.moveTo(cx, cy + 4);
    c.lineTo(cx + Math.cos(a) * 120, cy + 4 + Math.sin(a) * 90);
    c.lineTo(cx + Math.cos(a + 0.16) * 120, cy + 4 + Math.sin(a + 0.16) * 90);
    c.closePath();
    c.fill();
  }
  c.restore();
  // Otros arboles
  pine(c, 22, 212, 1.5, true);
  pine(c, 232, 212, 1.5, true);
}

export function createSnesGameView(ctx: AppContext): ViewModule {
  const canvas = h('canvas', { class: 'mg-canvas snes-canvas', width: 512, height: 448, 'aria-label': 'Escena del mini juego de SNES' });
  const c2d = canvas.getContext('2d')!;
  c2d.imageSmoothingEnabled = false;

  const screen = h('div', { class: 'mg-screen snes-screen' }, canvas);
  const sceneTag = h('span', { class: 'mg-scene-tag' }, '');
  const progressTag = h('span', { class: 'mg-progress' }, '');
  const dialogue = h('div', { class: 'mg-dialogue snes-dialogue', hidden: true });
  const selectEl = h('div', { class: 'mg-select' });
  const endEl = h('div', { class: 'mg-end', hidden: true });
  screen.append(sceneTag, progressTag, dialogue, selectEl, endEl);

  const lesson = createLessonPanel(ctx, 'Elige un idioma y empieza la historia. Cada línea aparecerá aquí traducida y explicada.');

  const root = h(
    'div',
    { class: 'mg-layout' },
    h(
      'div',
      { class: 'mg-left' },
      h(
        'div',
        { class: 'panel mg-intro' },
        h('h2', null, `Mini juego original para SNES: «${SNESGAME_TITLE}»`),
        h(
          'p',
          { class: 'muted' },
          'Un RPG corto de 16 bits hecho para LexiBoy, sin ROM ni BIOS: se juega en el navegador. Elige el idioma que practicas y lee los diálogos del juego; cada frase se traduce y se explica al español.',
        ),
      ),
      screen,
      h('p', { class: 'muted small' }, 'Pulsa Enter, Espacio o toca el cuadro de diálogo para avanzar. Todo lo que leas se guarda en tu historial y tus palabras clave pasan a Vocabulario.'),
    ),
    h('div', { class: 'mg-right' }, h('div', { class: 'panel lesson-panel' }, h('div', { class: 'panel-head' }, h('h2', null, 'Lección')), lesson.el)),
  );

  let active = false;
  let raf = 0;
  let animStart = performance.now();
  let currentLang: SnesGameLang | null = null;
  let stepIndex = 0;
  let pendingReply: SnesLine | null = null;
  let currentScene: SnesSceneId = 'forest';
  let currentSide: 'left' | 'right' | 'narrator' = 'narrator';
  let currentSpeakerName = '';
  let typingTimer = 0;
  let typingFull = '';
  let typingShown = 0;
  let awaitingChoice = false;

  function toLessonLine(line: SnesLine, lang: SnesGameLang): LessonLine {
    return {
      id: `mg-snes-${lang.lang}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      lang: lang.lang,
      original: line.text,
      translation: line.es,
      explanation: line.explanation,
      keywords: line.keywords,
      provider: 'minijuego',
      quality: 'exact',
      source: 'minijuego-snes',
      createdAt: Date.now(),
    };
  }

  function loop(now: number): void {
    if (!active) return;
    const t = now - animStart;
    c2d.save();
    c2d.setTransform(2, 0, 0, 2, 0, 0);
    c2d.imageSmoothingEnabled = false;
    if (currentScene === 'forest') drawForest(c2d, t);
    else if (currentScene === 'bridge') drawBridge(c2d, t);
    else if (currentScene === 'cave') drawCave(c2d, t);
    else drawTower(c2d, t);
    if (currentSide !== 'narrator' && SPRITES[currentSpeakerName]) drawSprite(c2d, currentSide, currentSpeakerName, t);
    c2d.restore();
    raf = requestAnimationFrame(loop);
  }

  function startAnim(): void {
    cancelAnimationFrame(raf);
    animStart = performance.now();
    raf = requestAnimationFrame(loop);
  }

  function totalBeats(): number {
    if (!currentLang) return 0;
    return currentLang.steps.reduce((n, s) => n + (s.kind === 'choice' ? 2 : 1), 0);
  }

  function showSelect(): void {
    currentLang = null;
    currentSide = 'narrator';
    currentSpeakerName = '';
    currentScene = 'forest';
    dialogue.hidden = true;
    endEl.hidden = true;
    selectEl.hidden = false;
    sceneTag.textContent = '';
    progressTag.textContent = '';
    lesson.show(null);
    clear(selectEl);
    selectEl.append(
      h('div', { class: 'mg-select-card snes-select-card' },
        h('h3', null, `«${SNESGAME_TITLE}»`),
        h('p', { class: 'muted small' }, 'Elige el idioma de la historia:'),
        h(
          'div',
          { class: 'mg-lang-grid' },
          ...SNESGAME_LANGS.map((l) =>
            h(
              'button',
              { class: 'mg-lang-btn', onclick: () => startGame(l) },
              h('span', { class: 'mg-lang-code' }, l.lang.slice(0, 2).toUpperCase()),
              h('strong', null, l.label),
              h('span', { class: 'tiny muted' }, l.blurb),
            ),
          ),
        ),
      ),
    );
    startAnim();
  }

  function startGame(lang: SnesGameLang): void {
    currentLang = lang;
    stepIndex = 0;
    pendingReply = null;
    selectEl.hidden = true;
    endEl.hidden = true;
    dialogue.hidden = false;
    currentScene = 'forest';
    renderBeat();
  }

  function updateProgress(): void {
    if (!currentLang) return;
    progressTag.textContent = `${Math.min(stepIndex + 1, totalBeats())} / ${totalBeats()}`;
    sceneTag.textContent = SCENE_LABEL[currentScene];
  }

  function renderBeat(): void {
    if (!currentLang) return;
    if (stepIndex >= currentLang.steps.length) {
      showEnding();
      return;
    }
    const step = currentLang.steps[stepIndex];
    currentScene = step.scene;
    awaitingChoice = false;
    if (pendingReply) {
      const reply = pendingReply;
      pendingReply = null;
      showLine(reply);
      updateProgress();
      return;
    }
    if (step.kind === 'line') {
      showLine(step.line);
    } else {
      showLine(step.choice.prompt, () => {
        awaitingChoice = true;
        const box = h('div', { class: 'mg-choices' });
        for (const opt of step.choice.options) {
          box.append(
            h(
              'button',
              {
                class: 'mg-choice-btn',
                onclick: (e: Event) => {
                  e.stopPropagation();
                  if (!awaitingChoice) return;
                  awaitingChoice = false;
                  pendingReply = opt.reply;
                  renderBeat();
                },
              },
              opt.label,
            ),
          );
        }
        dialogue.append(box);
      });
    }
    updateProgress();
  }

  function showLine(line: SnesLine, afterTyping?: () => void): void {
    if (!currentLang) return;
    currentSide = line.side;
    currentSpeakerName = line.speaker;
    updateProgress();
    clear(dialogue);
    dialogue.hidden = false;
    dialogue.classList.toggle('mg-narrator', line.side === 'narrator');
    const nameEl = h('span', { class: 'mg-speaker' }, line.speaker);
    const textEl = h('p', { class: 'mg-text' }, '');
    const indicator = h('span', { class: 'mg-next', hidden: true }, '▼');
    dialogue.append(nameEl, textEl, indicator);

    const lessonLine = toLessonLine(line, currentLang);
    lesson.show(lessonLine);
    ctx.addLesson(lessonLine, { silent: true });

    window.clearInterval(typingTimer);
    typingFull = line.text;
    typingShown = 0;
    textEl.textContent = '';
    const speed = line.text.length > 70 ? 14 : 22;
    typingTimer = window.setInterval(() => {
      typingShown += 1;
      textEl.textContent = typingFull.slice(0, typingShown);
      if (typingShown >= typingFull.length) {
        window.clearInterval(typingTimer);
        typingTimer = 0;
        indicator.hidden = false;
        afterTyping?.();
      }
    }, speed);

    (dialogue as HTMLElement & { _finish?: () => void })._finish = () => {
      window.clearInterval(typingTimer);
      typingTimer = 0;
      textEl.textContent = typingFull;
      indicator.hidden = false;
      afterTyping?.();
    };
  }

  function advance(): void {
    if (!currentLang || awaitingChoice) return;
    if (typingTimer) {
      (dialogue as HTMLElement & { _finish?: () => void })._finish?.();
      return;
    }
    stepIndex += 1;
    renderBeat();
  }

  function showEnding(): void {
    if (!currentLang) return;
    dialogue.hidden = true;
    endEl.hidden = false;
    clear(endEl);
    endEl.append(
      h('div', { class: 'mg-end-card snes-end-card' },
        h('span', { class: 'mg-end-icon' }, icon('tower')),
        h('h3', null, currentLang.ending.title),
        h('p', null, currentLang.ending.text),
        h('div', { class: 'row wrap center' },
          h('button', { class: 'btn btn-primary', onclick: () => showSelect() }, 'Probar otro idioma'),
          h('button', { class: 'btn', onclick: () => ctx.navigate('vocabulario') }, 'Repasar vocabulario'),
          h('button', { class: 'btn btn-ghost', onclick: () => ctx.navigate('quiz') }, 'Hacer un quiz'),
        ),
      ),
    );
  }

  dialogue.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('.mg-choice-btn')) return;
    advance();
  });

  window.addEventListener('keydown', (e) => {
    if (!active || !currentLang) return;
    const t = e.target as HTMLElement | null;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return;
    if (e.code === 'Enter' || e.code === 'Space') {
      e.preventDefault();
      advance();
    }
  });

  return {
    el: root,
    mount() {
      showSelect();
    },
    onShow() {
      active = true;
      startAnim();
    },
    onHide() {
      active = false;
      cancelAnimationFrame(raf);
      window.clearInterval(typingTimer);
      typingTimer = 0;
    },
  };
}
