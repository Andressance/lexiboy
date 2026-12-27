import type { Keyword, LangCode, LessonLine, Settings, SourceId } from '../types';
import { loadCache, loadUserDict, saveCache, saveUserDict } from './storage';
import { detectLang, langName, normalizeText } from './lang';
import { translateOffline } from './offline';
import { translateWithBrowser } from './ai-browser';
import { translateWithOllama } from './ai-ollama';

export interface TranslateOptions {
  text: string;
  lang: LangCode | 'auto';
  source: SourceId;
  settings: Settings;
  onProgress?: (msg: string, pct?: number) => void;
}

let cache = loadCache();
let userDict = loadUserDict();

function rememberWords(lang: LangCode, keywords: Keyword[]): void {
  if (!keywords.length) return;
  userDict[lang] = userDict[lang] ?? {};
  let changed = false;
  for (const k of keywords) {
    const key = normalizeText(k.term);
    if (key && k.meaning && !userDict[lang][key]) {
      userDict[lang][key] = k.meaning;
      changed = true;
    }
  }
  if (changed) saveUserDict(userDict);
}

export function updateUserDict(lang: LangCode, term: string, meaning: string): void {
  const key = normalizeText(term);
  if (!key || !meaning.trim()) return;
  userDict[lang] = userDict[lang] ?? {};
  userDict[lang][key] = meaning.trim();
  saveUserDict(userDict);
}

export async function translateText(opts: TranslateOptions): Promise<LessonLine> {
  const text = opts.text.replace(/\r/g, '').replace(/[ \t]+/g, ' ').trim();
  if (!text) throw new Error('No hay texto para traducir.');

  const lang: LangCode = opts.lang === 'auto' ? detectLang(text) : opts.lang;
  const norm = normalizeText(text);
  const cacheKey = `${opts.settings.provider}|${opts.settings.browserModel}|${lang}|${norm}`;
  const cached = cache[cacheKey];
  if (cached) {
    return { ...cached, source: opts.source, createdAt: Date.now(), warnings: undefined };
  }

  const warnings: string[] = [];
  const userWords = userDict[lang] ?? {};
  const offline = translateOffline(text, lang, userWords);
  let translation = offline.translation;
  let explanation = offline.explanation;
  let keywords: Keyword[] = offline.keywords;
  let quality: LessonLine['quality'] = offline.quality;
  let provider: string = 'offline';
  let finalLang = lang;

  const mode = opts.settings.provider;

  if (mode === 'browser') {
    try {
      opts.onProgress?.('Cargando modelo en el navegador…');
      const aiText = await translateWithBrowser(text, lang, opts.settings.browserModel, opts.onProgress);
      translation = aiText;
      quality = 'ai';
      provider = 'browser';
      // La explicación se construye con el diccionario local + notas de gramática,
      // sin el aviso de "traducción aproximada" (la frase ya viene de la IA).
      const expl = offline.explanation
        .replace(/^Traducción aproximada[\s\S]*?Ajustes\.\s*/u, '')
        .replace(/^No hay pista suficiente[\s\S]*$/u, '')
        .trim();
      explanation = (expl ? expl + '\n' : '') + 'Frase traducida por la IA en tu navegador; revisa las palabras clave.';
      rememberWords(lang, keywords);
      opts.onProgress?.('Listo', 100);
    } catch (err) {
      warnings.push(`IA del navegador: ${(err as Error).message} Se usó el diccionario local.`);
    }
  } else if (mode === 'ollama') {
    try {
      opts.onProgress?.('Consultando a Ollama…');
      const ai = await translateWithOllama(text, lang, opts.settings.ollamaUrl, opts.settings.ollamaModel);
      finalLang = ai.detectedLang ?? lang;
      translation = ai.translation;
      quality = 'ai';
      provider = 'ollama';
      if (ai.detectedLang && ai.detectedLang !== lang) {
        const offlineAlt = translateOffline(text, finalLang, userDict[finalLang] ?? {});
        keywords = ai.keywords.length ? ai.keywords : offlineAlt.keywords;
      } else {
        keywords = ai.keywords.length ? ai.keywords : keywords;
      }
      const hint = finalLang !== lang ? `Idioma detectado: ${langName(finalLang)}. ` : '';
      explanation = hint + (ai.explanation || offline.explanation);
      rememberWords(finalLang, keywords);
      opts.onProgress?.('Listo', 100);
    } catch (err) {
      warnings.push(`Ollama: ${(err as Error).message} Se usó el diccionario local.`);
    }
  }

  if (quality === 'rough' && !warnings.length) {
    warnings.push('Traducción aproximada: el diccionario local solo conoce algunas palabras. Activa un modelo de IA en Ajustes o edita una palabra clave.');
  }

  const line: LessonLine = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    lang: finalLang,
    original: text,
    translation: translation || '—',
    explanation: explanation || 'Sin explicación disponible.',
    keywords,
    provider,
    quality,
    source: opts.source,
    createdAt: Date.now(),
    warnings: warnings.length ? warnings : undefined,
  };

  cache[cacheKey] = line;
  const keys = Object.keys(cache);
  if (keys.length > 400) {
    for (const k of keys.slice(0, keys.length - 400)) delete cache[k];
  }
  saveCache(cache);
  return line;
}

export function clearTranslationCache(): void {
  cache = {};
  saveCache(cache);
}
