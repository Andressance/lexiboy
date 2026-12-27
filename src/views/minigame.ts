import type { AppContext } from '../app';
import type { LessonLine } from '../types';
import type { MgLine, MiniGameLang, SceneId } from '../data/minigame';
import { MINIGAME_LANGS, MINIGAME_TITLE } from '../data/minigame';
import { clear, h } from '../lib/dom';
import { icon } from '../lib/icons';
import { createLessonPanel } from './lesson';
import type { ViewModule } from './types';

const SCENE_LABEL: Record<SceneId, string> = { inn: 'Posada', sea: 'Muelle', lighthouse: 'Faro' };

const SPEAKER_COLOR: Record<string, { body: string; hair: string; skin: string; hat?: string }> = {
  Marta: { body: '#3f7d4e', hair: '#5b3a1e', skin: '#f2c79b' },
  Emma: { body: '#b34a4a', hair: '#2b1b12', skin: '#f5d0a9' },
  Leo: { body: '#d9a520', hair: '#8a8f98', skin: '#e8b98d', hat: '#b8860b' },
};

function drawPerson(c: CanvasRenderingContext2D, side: 'left' | 'right', name: string): void {
  const col = SPEAKER_COLOR[name] ?? { body: '#6b7280', hair: '#333', skin: '#e8b98d' };
  const x = side === 'left' ? 44 : 196;
  c.fillStyle = col.body;
  c.fillRect(x - 10, 104, 20, 30); // body
  c.fillRect(x - 14, 108, 6, 20); // arm izq
  c.fillRect(x + 8, 108, 6, 20); // arm der
  c.fillStyle = col.skin;
  c.fillRect(x - 8, 86, 16, 18); // head
  c.fillStyle = col.hair;
  c.fillRect(x - 9, 83, 18, 6); // pelo
  c.fillStyle = '#1b1b1b';
  c.fillRect(x - 5, 93, 2, 3);
  c.fillRect(x + 3, 93, 2, 3);
  if (col.hat) {
    c.fillStyle = col.hat;
    c.fillRect(x - 12, 80, 24, 4);
    c.fillRect(x - 6, 74, 12, 6);
  }
}

function drawInn(c: CanvasRenderingContext2D, t: number): void {
  // pared de madera
  c.fillStyle = '#4a3423';
  c.fillRect(0, 0, 240, 160);
  c.fillStyle = '#3a2819';
  for (let x = 0; x < 240; x += 20) c.fillRect(x, 0, 2, 116);
  c.fillStyle = '#5a4130';
  c.fillRect(0, 116, 240, 44);
  c.fillStyle = '#422e1f';
  for (let x = 0; x < 240; x += 32) c.fillRect(x, 116, 2, 44);
  // ventana con noche
  c.fillStyle = '#20160e';
  c.fillRect(150, 22, 56, 48);
  c.fillStyle = '#0c1b3a';
  c.fillRect(154, 26, 48, 40);
  c.fillStyle = '#f4f1c9';
  c.fillRect(186, 32, 8, 8);
  c.fillStyle = '#9fb6e8';
  c.fillRect(162, 44, 2, 2);
  c.fillRect(170, 34, 2, 2);
  c.fillStyle = '#20160e';
  c.fillRect(176, 26, 3, 40);
  c.fillRect(154, 44, 48, 3);
  // chimenea
  c.fillStyle = '#5c5c66';
  c.fillRect(20, 56, 52, 60);
  c.fillStyle = '#3e3e47';
  c.fillRect(32, 80, 28, 36);
  const flick = Math.floor(t / 140) % 3;
  c.fillStyle = '#f59e0b';
  c.fillRect(36, 96 - flick * 2, 20, 20 + flick * 2);
  c.fillStyle = '#fde047';
  c.fillRect(41, 102 - flick, 10, 14 + flick);
  // mesa y jarra
  c.fillStyle = '#6b4a2c';
  c.fillRect(84, 104, 44, 6);
  c.fillRect(88, 110, 4, 28);
  c.fillRect(120, 110, 4, 28);
  c.fillStyle = '#c9a35a';
  c.fillRect(100, 92, 10, 12);
  c.fillStyle = '#8b6b3a';
  c.fillRect(102, 88, 6, 4);
}

function drawSea(c: CanvasRenderingContext2D, t: number): void {
  const grad = c.createLinearGradient(0, 0, 0, 100);
  grad.addColorStop(0, '#0a1530');
  grad.addColorStop(1, '#1b3a6b');
  c.fillStyle = grad;
  c.fillRect(0, 0, 240, 100);
  c.fillStyle = '#f4f1c9';
  for (const [sx, sy] of [[30, 18], [70, 34], [110, 12], [150, 28], [200, 16], [222, 40], [90, 52]]) {
    c.fillRect(sx, sy, 2, 2);
  }
  c.fillStyle = '#ffe9a8';
  c.beginPath();
  c.arc(182, 32, 12, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#0e2244';
  c.beginPath();
  c.arc(187, 28, 10, 0, Math.PI * 2);
  c.fill();
  // mar
  c.fillStyle = '#12325c';
  c.fillRect(0, 100, 240, 60);
  c.fillStyle = '#1e4a80';
  for (let i = 0; i < 9; i++) {
    const x = ((i * 47 + Math.floor(t / 90) * 6) % 260) - 20;
    c.fillRect(x, 106 + (i % 4) * 12, 18, 2);
  }
  // muelle
  c.fillStyle = '#6b4a2c';
  c.fillRect(0, 118, 70, 8);
  c.fillStyle = '#4d3520';
  for (let x = 6; x < 70; x += 16) c.fillRect(x, 126, 4, 20);
  // faro al fondo
  c.fillStyle = '#c8ccd8';
  c.fillRect(206, 56, 16, 48);
  c.fillStyle = '#b03a3a';
  c.fillRect(206, 66, 16, 8);
  c.fillRect(206, 86, 16, 8);
  c.fillStyle = '#2b2f3a';
  c.fillRect(203, 50, 22, 7);
  const pulse = 0.55 + 0.45 * Math.sin(t / 300);
  c.fillStyle = `rgba(253, 224, 71, ${0.25 + pulse * 0.65})`;
  c.fillRect(209, 52, 10, 4);
  // haz de luz
  c.save();
  c.globalAlpha = 0.16 + pulse * 0.16;
  c.fillStyle = '#fde68a';
  c.beginPath();
  c.moveTo(214, 54);
  c.lineTo(-30, 30 - pulse * 10);
  c.lineTo(-30, 76 + pulse * 10);
  c.closePath();
  c.fill();
  c.restore();
}

function drawLighthouse(c: CanvasRenderingContext2D, t: number): void {
  c.fillStyle = '#2a2c40';
  c.fillRect(0, 0, 240, 160);
  c.fillStyle = '#232536';
  for (let y = 0; y < 160; y += 16) {
    c.fillRect(0, y, 240, 2);
    for (let x = (y % 32 === 0 ? 0 : 16); x < 240; x += 32) c.fillRect(x, y, 2, 16);
  }
  // ventanal
  c.fillStyle = '#0c1b3a';
  c.fillRect(84, 20, 72, 58);
  c.fillStyle = '#f4f1c9';
  c.fillRect(96, 30, 3, 3);
  c.fillRect(132, 40, 3, 3);
  c.fillRect(146, 26, 3, 3);
  c.fillStyle = '#12325c';
  c.fillRect(84, 62, 72, 16);
  c.fillStyle = '#2a2c40';
  c.fillRect(118, 20, 4, 58);
  c.fillRect(84, 46, 72, 3);
  // lámpara gigante
  const glow = 0.65 + 0.35 * Math.sin(t / 220);
  c.fillStyle = `rgba(253, 224, 71, ${0.18 + glow * 0.2})`;
  c.beginPath();
  c.arc(120, 94, 46, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#6b7280';
  c.fillRect(104, 108, 32, 8);
  c.fillRect(112, 74, 16, 6);
  c.fillStyle = `rgba(253, 224, 71, ${0.55 + glow * 0.45})`;
  c.beginPath();
  c.arc(120, 94, 16, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#fff7c2';
  c.beginPath();
  c.arc(120, 94, 8, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#3f4254';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(104, 94);
  c.lineTo(136, 94);
  c.moveTo(120, 78);
  c.lineTo(120, 110);
  c.stroke();
}

export function createMinigameView(ctx: AppContext): ViewModule {
  const canvas = h('canvas', { class: 'mg-canvas', width: 480, height: 320, 'aria-label': 'Escena del mini juego' });
  const c2d = canvas.getContext('2d')!;
  c2d.imageSmoothingEnabled = false;

  const screen = h('div', { class: 'mg-screen' }, canvas);
  const sceneTag = h('span', { class: 'mg-scene-tag' }, '');
  const progressTag = h('span', { class: 'mg-progress' }, '');
  const dialogue = h('div', { class: 'mg-dialogue', hidden: true });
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
        h('h2', null, `Mini juego original: «${MINIGAME_TITLE}»`),
        h(
          'p',
          { class: 'muted' },
          'Una historia corta hecha para LexiBoy, sin ROM ni BIOS. Elige el idioma que quieres practicar: los diálogos están escritos en ese idioma y se traducen y explican al español automáticamente.',
        ),
      ),
      screen,
      h('p', { class: 'muted small' }, 'Pulsa Enter, Espacio o haz clic en el cuadro de diálogo para avanzar. Todo lo que leas se guarda en tu historial y tus palabras clave pasan a Vocabulario.'),
    ),
    h('div', { class: 'mg-right' }, h('div', { class: 'panel lesson-panel' }, h('div', { class: 'panel-head' }, h('h2', null, 'Lección')), lesson.el)),
  );

  let active = false;
  let raf = 0;
  let animStart = performance.now();
  let currentLang: MiniGameLang | null = null;
  let stepIndex = 0;
  let pendingReply: MgLine | null = null;
  let currentScene: SceneId = 'inn';
  let currentLine: MgLine | null = null;
  let currentSide: 'left' | 'right' | 'narrator' = 'narrator';
  let currentSpeakerName = '';
  let typingTimer = 0;
  let typingFull = '';
  let typingShown = 0;
  let awaitingChoice = false;

  function toLessonLine(line: MgLine, lang: MiniGameLang): LessonLine {
    return {
      id: `mg-${lang.lang}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      lang: lang.lang,
      original: line.text,
      translation: line.es,
      explanation: line.explanation,
      keywords: line.keywords,
      provider: 'minijuego',
      quality: 'exact',
      source: 'minijuego',
      createdAt: Date.now(),
    };
  }

  function loop(now: number): void {
    if (!active) return;
    const t = now - animStart;
    c2d.save();
    c2d.setTransform(2, 0, 0, 2, 0, 0);
    c2d.imageSmoothingEnabled = false;
    if (currentScene === 'inn') drawInn(c2d, t);
    else if (currentScene === 'sea') drawSea(c2d, t);
    else drawLighthouse(c2d, t);
    if (currentSide !== 'narrator' && currentSpeakerName && SPEAKER_COLOR[currentSpeakerName]) {
      drawPerson(c2d, currentSide, currentSpeakerName);
    }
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
    currentLine = null;
    currentSide = 'narrator';
    currentSpeakerName = '';
    currentScene = 'inn';
    dialogue.hidden = true;
    endEl.hidden = true;
    selectEl.hidden = false;
    sceneTag.textContent = '';
    progressTag.textContent = '';
    lesson.show(null);
    clear(selectEl);
    selectEl.append(
      h('div', { class: 'mg-select-card' },
        h('h3', null, `«${MINIGAME_TITLE}»`),
        h('p', { class: 'muted small' }, 'Elige el idioma de la historia:'),
        h(
          'div',
          { class: 'mg-lang-grid' },
          ...MINIGAME_LANGS.map((l) =>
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

  function startGame(lang: MiniGameLang): void {
    currentLang = lang;
    stepIndex = 0;
    pendingReply = null;
    selectEl.hidden = true;
    endEl.hidden = true;
    dialogue.hidden = false;
    currentScene = 'inn';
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
      // Elección: primero se muestra la pregunta y luego los botones.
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

  function showLine(line: MgLine, afterTyping?: () => void): void {
    if (!currentLang) return;
    currentLine = line;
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

    // Lección (traducción + explicación) y guardado.
    const lessonLine = toLessonLine(line, currentLang);
    lesson.show(lessonLine);
    ctx.addLesson(lessonLine, { silent: true });

    // Efecto de máquina de escribir.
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
    // Si aún no se ha mostrado el botón de siguiente (fin de una línea), avanzamos.
    stepIndex += 1;
    if (pendingReply) {
      renderBeat();
      return;
    }
    renderBeat();
  }

  function showEnding(): void {
    if (!currentLang) return;
    dialogue.hidden = true;
    endEl.hidden = false;
    clear(endEl);
    endEl.append(
      h('div', { class: 'mg-end-card' },
        h('span', { class: 'mg-end-icon' }, icon('lighthouse')),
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
