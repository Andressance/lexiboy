import type { Card, Grade, Keyword, LangCode } from '../types';

const DAY = 24 * 60 * 60 * 1000;

export function cardId(lang: LangCode, term: string): string {
  return `${lang}:${term.trim().toLowerCase()}`;
}

export function makeCard(lang: LangCode, kw: Keyword, source?: string, now = Date.now()): Card {
  return {
    id: cardId(lang, kw.term),
    term: kw.term.trim(),
    lang,
    meaning: kw.meaning.trim(),
    note: kw.note?.trim() || undefined,
    source,
    createdAt: now,
    due: now,
    interval: 0,
    ease: 2.5,
    reps: 0,
    lapses: 0,
  };
}

/** Days until the next review for each grade, without mutating the card. */
export function previewIntervals(card: Card, now = Date.now()): Record<Grade, number> {
  return {
    0: 0,
    1: Math.max(1, Math.round((card.interval || 1) * 1.2)),
    2: card.reps === 0 ? 1 : card.reps === 1 ? 3 : Math.max(1, Math.round(card.interval * card.ease)),
    3: card.reps === 0 ? 2 : Math.round((card.interval || 1) * card.ease * 1.3) + 1,
  };
}

/** SM-2 inspired scheduling. Returns a new card object. */
export function reviewCard(card: Card, grade: Grade, now = Date.now()): Card {
  const next: Card = { ...card };
  const days = previewIntervals(card, now);

  if (grade === 0) {
    next.lapses += 1;
    next.reps = 0;
    next.ease = Math.min(1.3, next.ease);
    next.ease = Math.max(1.3, next.ease - 0.2);
    next.interval = 0;
    // Reaparece en 10 minutos dentro de la misma sesión de repaso.
    next.due = now + 10 * 60 * 1000;
  } else {
    if (grade === 1) next.ease = Math.max(1.3, next.ease - 0.15);
    if (grade === 3) next.ease = Math.min(3.2, next.ease + 0.15);
    next.interval = days[grade];
    next.reps += 1;
    next.due = now + days[grade] * DAY;
  }
  next.lastReview = now;
  return next;
}

export function isDue(card: Card, now = Date.now()): boolean {
  return card.due <= now;
}

export function dueCards(cards: Card[], now = Date.now()): Card[] {
  return cards.filter((c) => isDue(c, now)).sort((a, b) => a.due - b.due);
}

export function formatInterval(days: number): string {
  if (days <= 0) return '10 min';
  if (days === 1) return '1 día';
  if (days < 30) return `${days} días`;
  const months = days / 30;
  if (months < 12) return `${months.toFixed(1)} meses`;
  return `${(months / 12).toFixed(1)} años`;
}

export function maturity(card: Card): 'nueva' | 'aprendiendo' | 'firme' {
  if (card.reps === 0) return 'nueva';
  if (card.interval < 21) return 'aprendiendo';
  return 'firme';
}

/** Build multiple-choice quiz questions from the cards the user has seen. */
export interface QuizQuestion {
  card: Card;
  options: string[];
  answer: string;
}

export function buildQuiz(cards: Card[], count = 10, rng: () => number = Math.random): QuizQuestion[] {
  const pool = cards.filter((c) => c.reps > 0 || c.lapses > 0);
  const source = pool.length >= 4 ? pool : cards;
  if (source.length < 2) return [];

  const shuffled = [...source].sort(() => rng() - 0.5);
  const picked = shuffled.slice(0, Math.min(count, shuffled.length));

  return picked.map((card) => {
    const distractors = source
      .filter((c) => c.id !== card.id && c.meaning !== card.meaning)
      .sort(() => rng() - 0.5)
      .slice(0, 3)
      .map((c) => c.meaning);
    const options = [card.meaning, ...distractors].sort(() => rng() - 0.5);
    return { card, options, answer: card.meaning };
  });
}
