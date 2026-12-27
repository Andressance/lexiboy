import { DICT, GRAMMAR_NOTES } from '../data/dictionary';
import { LANGS, normalizeText } from './lang';
import { breakWords } from './wordbreak';
import type { Keyword, LangCode, WordInfo } from '../types';

export interface OfflineResult {
  translation: string;
  explanation: string;
  keywords: Keyword[];
  words: WordInfo[];
  quality: 'exact' | 'rough';
  coverage: number;
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Look for dictionary words and multi-word expressions in the text. */
export function findKeywords(text: string, lang: LangCode, userDict: Record<string, string> = {}): Keyword[] {
  const dict = { ...(DICT[lang] ?? {}), ...userDict };
  const norm = normalizeText(text);
  const entries = Object.keys(dict)
    .filter((k) => k.length > 0)
    .sort((a, b) => b.length - a.length);

  const found: Keyword[] = [];
  const usedTerms = new Set<string>();
  let masked = norm;

  const isCjk = lang === 'jpn';
  for (const term of entries) {
    if (found.length >= 10) break;
    const key = normalizeText(term);
    if (!key || usedTerms.has(key)) continue;
    let hit = false;
    if (isCjk) {
      if (masked.includes(key)) hit = true;
    } else if (/^[a-zà-ÿ' -]+$/i.test(key)) {
      const re = new RegExp(`(?<![\\p{L}])${escapeRegex(key)}(?![\\p{L}])`, 'iu');
      if (re.test(masked)) hit = true;
    }
    if (hit) {
      found.push({ term, meaning: dict[term] });
      usedTerms.add(key);
      // Evita contar dos veces la misma parte del texto (p. ej. "thank" dentro de "thank you").
      const reGlobal = isCjk
        ? new RegExp(escapeRegex(key), 'g')
        : new RegExp(`(?<![\\p{L}])${escapeRegex(key)}(?![\\p{L}])`, 'giu');
      masked = masked.replace(reGlobal, ' ');
    }
  }
  // Ordena según la posición en la frase original.
  found.sort((a, b) => {
    const ia = norm.indexOf(normalizeText(a.term));
    const ib = norm.indexOf(normalizeText(b.term));
    return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
  });
  return found;
}

function grammarHints(text: string, lang: LangCode): string[] {
  const hints: string[] = [];
  const t = text.trim();

  if (lang === 'eng') {
    if (/\b(i'm|you're|we're|they're|it's|that's|there's)\b/i.test(t)) hints.push('Las formas con apóstrofo son contracciones: I\'m = I am (soy/estoy), it\'s = it is (es/está), there\'s = there is (hay).');
    if (/\b(is|are|am)\b/i.test(t)) hints.push('"is / are / am" = ser o estar (el español elige según el contexto).');
    if (/\b(don't|doesn't|didn't|can't|won't)\b/i.test(t)) hints.push('"don\'t / doesn\'t" = no + verbo; "can\'t" = no poder; "won\'t" = no + futuro.');
    if (/\b(do|does|did)\s+(you|he|she|they|we|it)\b/i.test(t)) hints.push('Pregunta en presente con "do / does": Do you want...? = ¿Quieres...?');
    if (/\b(can|must|should|will|would|may)\s+\w+/i.test(t)) hints.push('Los verbos modales (can, must, will, should) van seguidos del verbo en forma base: can help = puede ayudar, will be = será.');
    if (/\bto\s+\w+/i.test(t)) hints.push('"to + verbo" es el infinitivo: to help = ayudar.');
    if (/\b(please|thank you|thanks|sorry|welcome)\b/i.test(t)) hints.push('Fórmula de cortesía: "please" = por favor; "thank you" = gracias; "sorry" = lo siento; "welcome" = bienvenido/a.');
    if (/\?\s*$/.test(t)) hints.push('Termina en "?": es una pregunta; en inglés suele empezar por do/does/is/are/can/what/where/who/why/how.');
    if (/\b[a-z]+'s\b/i.test(t) && !/\b(it's|that's|what's|he's|she's|there's|let's)\b/i.test(t)) hints.push('El apóstrofo + s ("\'s") indica posesión: Leo\'s lamp = la lámpara de Leo.');
    if (/\b(going to|gonna)\s+\w+/i.test(t)) hints.push('"going to + verbo" = futuro cercano o intención: I\'m going to help = voy a ayudar.');
  } else if (lang === 'jpn') {
    if (/[は]/.test(t)) hints.push('は (se lee "wa") marca el tema: "私は" = en cuanto a mí / yo.');
    if (/[が]/.test(t)) hints.push('が (ga) marca el sujeto que hace la acción o que existe.');
    if (/[を]/.test(t)) hints.push('を (se lee "o") marca el objeto directo: "手伝いを" = la ayuda.');
    if (/[に]/.test(t)) hints.push('に (ni) indica dirección, tiempo o destinatario ("a", "en", "hacia").');
    if (/[で]/.test(t)) hints.push('で (de) indica lugar de la acción o medio ("en", "con").');
    if (/[の]/.test(t)) hints.push('の (no) une dos nombres: "島の地図" = el mapa de la isla.');
    if (/です|ます/.test(t)) hints.push('です / ます dan cortesía a la frase y van al final.');
    if (/ました|でした/.test(t)) hints.push('ました / でした es pasado cortés ("fue", "hizo").');
    if (/ません|ない/.test(t)) hints.push('ません / ない es negación ("no").');
    if (/か[。？?]?$/.test(t)) hints.push('か (ka) al final es la marca de pregunta.');
    if (/ください/.test(t)) hints.push('ください (kudasai) = "por favor": pide que alguien haga algo.');
    if (/ましょう/.test(t)) hints.push('ましょう (mashou) = "vamos a..." (invitación).');
    if (/ています/.test(t)) hints.push('～ています indica una acción en curso o un estado: 来ています = está llegando.');
  } else if (lang === 'fra') {
    if (/\b(est|sont|suis|êtes|était|étaient)\b/i.test(t)) hints.push('est / sont / suis / êtes = ser o estar (est = es/está, suis = soy/estoy, êtes = es usted / sois).');
    if (/\b(ne|n')\b.*\bpas\b/i.test(t)) hints.push('La negación francesa va en dos partes: "ne ... pas" alrededor del verbo (Je ne sais pas = no sé).');
    if (/\b(je|j'|tu|il|elle|nous|vous|ils|elles)\b/i.test(t)) hints.push('Delante del verbo: je = yo, tu = tú, il/elle = él/ella, nous = nosotros, vous = usted/vosotros.');
    if (/\b(le|la|les)\b/i.test(t)) hints.push('le / la / les = el / la / los / las (artículo definido).');
    if (/\b(un|une|des)\b/i.test(t)) hints.push('un / une / des = un / una / unos (artículo indefinido).');
    if (/\?\s*$/.test(t)) hints.push('Termina en "?": es una pregunta. En francés hablado se suele repetir el sujeto ("Vous êtes... ?").');
    if (/s'il vous plaît/i.test(t)) hints.push('"s\'il vous plaît" = por favor (formal); con amigos se dice "s\'il te plaît".');
  } else if (lang === 'deu') {
    if (/\b(ist|sind|bin|bist|waren|war)\b/i.test(t)) hints.push('ist / sind / bin = ser o estar (ist = es/está, sind = son/están, bin = soy/estoy).');
    if (/\b(ich|du|er|sie|es|wir|ihr|Sie)\b/i.test(t)) hints.push('ich = yo, du = tú, er/sie/es = él/ella/ello, wir = nosotros, Sie = usted (formal).');
    if (/\b(nicht|kein|keine|keinen)\b/i.test(t)) hints.push('nicht = no; kein/keine = ningún/ninguna.');
    if (/\b(der|die|das)\b/i.test(t)) hints.push('der / die / das = el / la / lo; aprende cada nombre con su artículo.');
    if (/\b(möchte|möchten|kann|kannst|will|willst|muss|musst)\b/i.test(t)) hints.push('Los verbos modales van en segunda posición y el verbo principal al final: Ich kann dir helfen = puedo ayudarte.');
    if (/\?\s*$/.test(t)) hints.push('Termina en "?": es una pregunta; el verbo suele ir al principio.');
  }

  return hints;
}

function baseExplanation(lang: LangCode, keywords: Keyword[], hints: string[], quality: 'exact' | 'rough', coverage: number): string {
  const parts: string[] = [];
  const name = LANGS[lang]?.name ?? lang;
  if (quality === 'exact') {
    parts.push(`Frase hecha en ${name.toLowerCase()}: su traducción es directa.`);
  } else {
    const pct = Math.round(coverage * 100);
    if (pct > 0) parts.push(`Traducción aproximada palabra por palabra (se reconoce el ${pct}% del texto). Revisa la lista de abajo y, si quieres una frase natural, activa un modelo de IA en Ajustes.`);
  }
  if (keywords.length) {
    parts.push('Palabras clave: ' + keywords.map((k) => `${k.term} = ${k.meaning}`).join('; ') + '.');
  }
  if (hints.length) {
    parts.push('Gramática: ' + hints.join(' '));
  }
  if (!keywords.length && !hints.length && quality !== 'exact') {
    parts.push('No hay pista suficiente en el diccionario local. Elige un modelo de IA en Ajustes para una traducción completa, o corrige el texto a mano.');
  }
  return parts.join('\n');
}

/** Gloss in Spanish, keeping the word order of the original. Unknown words in [brackets]. */
function glossTranslate(dict: Record<string, string>, tokens: string[]): { text: string; known: number; total: number } {
  const out: string[] = [];
  let known = 0;
  let total = 0;
  let i = 0;
  while (i < tokens.length) {
    const raw = tokens[i];
    const clean = raw.replace(/^[^\p{L}\p{N}'’]+|[^\p{L}\p{N}'’]+$/gu, '');
    if (!clean) { i += 1; continue; }
    total += 1;
    let done = false;
    for (let span = Math.min(4, tokens.length - i); span >= 1; span--) {
      const parts = tokens.slice(i, i + span).map((w) => w.replace(/^[^\p{L}\p{N}'’]+|[^\p{L}\p{N}'’]+$/gu, '').toLowerCase().replace(/’/g, "'"));
      if (parts.some((p) => !p)) continue;
      const phrase = parts.join(' ');
      const found = dict[phrase];
      if (found && span > 1) {
        out.push(found);
        known += span;
        total += span - 1;
        i += span;
        done = true;
        break;
      }
    }
    if (done) continue;
    const lower = clean.toLowerCase().replace(/’/g, "'");
    let found = dict[lower];
    if (!found && clean !== raw) found = dict[lower];
    if (!found) {
      // plurales / terminaciones sencillas
      const tries: string[] = [];
      if (lower.length > 3) {
        if (lower.endsWith('ies')) tries.push(lower.slice(0, -3) + 'y');
        if (lower.endsWith('es')) tries.push(lower.slice(0, -2));
        if (lower.endsWith('s')) tries.push(lower.slice(0, -1));
        if (lower.endsWith('en')) tries.push(lower.slice(0, -2));
        if (lower.endsWith('e')) tries.push(lower.slice(0, -1));
        if (lower.endsWith('ing')) tries.push(lower.slice(0, -3), lower.slice(0, -3) + 'e');
        if (lower.endsWith('ed')) tries.push(lower.slice(0, -2), lower.slice(0, -1));
      }
      for (const t of tries) {
        if (t.length >= 2 && dict[t]) { found = dict[t]; break; }
      }
    }
    if (found) {
      out.push(found);
      known += 1;
    } else {
      out.push(`[${clean}]`);
    }
    i += 1;
  }
  return { text: out.join(' '), known, total };
}

/** Translate without any AI: phrasebook-like lookup + word-by-word gloss. */
export function translateOffline(text: string, lang: LangCode, userDict: Record<string, string> = {}): OfflineResult {
  const dict = { ...(DICT[lang] ?? {}), ...userDict };
  const norm = normalizeText(text);
  const hints = grammarHints(text, lang);
  const keywords = findKeywords(text, lang, userDict);
  const words = breakWords(text, lang, userDict);

  // 1) Frase exacta o casi exacta en el diccionario.
  const exactKey = Object.keys(dict).find((k) => normalizeText(k) === norm);
  if (exactKey) {
    return {
      translation: dict[exactKey],
      explanation: baseExplanation(lang, keywords, hints, 'exact', 1),
      keywords,
      words,
      quality: 'exact',
      coverage: 1,
    };
  }

  // 2) Traducción aproximada palabra por palabra (solo para idiomas con espacios).
  let translation: string;
  let coverage: number;
  if (lang === 'jpn') {
    coverage = keywords.length ? 0.5 : 0;
    translation = keywords.length ? keywords.map((k) => k.meaning).join(' · ') : '—';
  } else {
    const tokens = text.trim().split(/\s+/).filter(Boolean);
    const gloss = glossTranslate(dict, tokens);
    coverage = gloss.total ? gloss.known / gloss.total : 0;
    if (gloss.known > 0 && coverage >= 0.34) {
      translation = gloss.text;
    } else if (keywords.length) {
      translation = keywords.map((k) => `${k.term} = ${k.meaning}`).join(' · ');
    } else {
      translation = '—';
    }
  }

  const explanation = baseExplanation(lang, keywords, hints, 'rough', coverage);
  return { translation, explanation, keywords, words, quality: 'rough', coverage };
}

export function offlineGlossary(lang: LangCode): Record<string, string> {
  return DICT[lang] ?? {};
}

export function generalGrammarNote(lang: LangCode): string {
  const notes = GRAMMAR_NOTES[lang] ?? [];
  return notes.length ? notes[0] : '';
}
