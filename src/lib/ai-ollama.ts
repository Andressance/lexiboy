import type { Keyword, LangCode } from '../types';
import { LANGS } from './lang';

export interface OllamaResult {
  translation: string;
  explanation: string;
  keywords: Keyword[];
  detectedLang?: LangCode;
}

const NAME_TO_LANG: Record<string, LangCode> = {
  inglés: 'eng', ingles: 'eng', english: 'eng',
  japonés: 'jpn', japones: 'jpn', japanese: 'jpn',
  francés: 'fra', frances: 'fra', french: 'fra',
  alemán: 'deu', aleman: 'deu', german: 'deu',
  español: 'spa', espanol: 'spa', spanish: 'spa',
  portugués: 'por', portugues: 'por', portuguese: 'por',
  italiano: 'ita', italian: 'ita',
};

function cleanUrl(url: string): string {
  return url.trim().replace(/\/+$/, '');
}

export async function listOllamaModels(url: string): Promise<string[]> {
  const res = await fetch(`${cleanUrl(url)}/api/tags`, { method: 'GET' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as { models?: Array<{ name: string }> };
  return (data.models ?? []).map((m) => m.name);
}

function extractJson(raw: string): Record<string, unknown> | null {
  const attempts: string[] = [raw.trim()];
  const fence = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) attempts.push(fence[1].trim());
  const first = raw.indexOf('{');
  const last = raw.lastIndexOf('}');
  if (first >= 0 && last > first) attempts.push(raw.slice(first, last + 1));
  for (const a of attempts) {
    try {
      const parsed = JSON.parse(a);
      if (parsed && typeof parsed === 'object') return parsed as Record<string, unknown>;
    } catch {
      // siguiente intento
    }
  }
  return null;
}

export async function translateWithOllama(
  text: string,
  langHint: LangCode | 'auto',
  url: string,
  model: string,
): Promise<OllamaResult> {
  const langText = langHint === 'auto' ? 'detéctalo por el texto' : LANGS[langHint].name;
  const system = [
    'Eres un profesor de idiomas que ayuda a hispanohablantes a entender diálogos de videojuegos.',
    'Devuelve SIEMPRE un único objeto JSON válido, sin texto extra, con esta forma exacta:',
    '{"language":"inglés|japonés|francés|alemán|español|portugués|italiano","translation":"traducción natural al español","explanation":"explicación breve y sencilla en español (máximo 70 palabras) de la gramática o de las palabras clave","keywords":[{"term":"palabra o expresión en el idioma original","meaning":"significado en español"}]}',
    'Incluye entre 2 y 5 keywords útiles para aprender. No inventes palabras que no estén en el texto.',
  ].join(' ');

  const user = `Idioma original: ${langText}.\nTexto: ${JSON.stringify(text)}`;

  let res: Response;
  try {
    res = await fetch(`${cleanUrl(url)}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        stream: false,
        format: 'json',
        options: { temperature: 0.2 },
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
      }),
    });
  } catch {
    throw new Error(
      `No se pudo conectar con Ollama en ${cleanUrl(url)}. Comprueba que está abierto, que ejecutaste "ollama pull ${model}" y que lo arrancaste con OLLAMA_ORIGINS=* para permitir este sitio.`,
    );
  }
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Ollama respondió HTTP ${res.status}. ${detail.slice(0, 200)}`);
  }
  const data = (await res.json()) as { message?: { content?: string } };
  const content = data.message?.content ?? '';
  const json = extractJson(content);
  if (!json || typeof json.translation !== 'string') {
    throw new Error('Ollama no devolvió un JSON válido. Prueba con un modelo más grande (por ejemplo qwen2.5:3b o llama3.2).');
  }

  const keywords: Keyword[] = [];
  if (Array.isArray(json.keywords)) {
    for (const k of json.keywords) {
      if (!k || typeof k !== 'object') continue;
      const term = String((k as Record<string, unknown>).term ?? '').trim();
      const meaning = String((k as Record<string, unknown>).meaning ?? '').trim();
      if (term && meaning) keywords.push({ term, meaning });
    }
  }
  const langKey = typeof json.language === 'string' ? json.language.trim().toLowerCase() : '';
  return {
    translation: json.translation.trim(),
    explanation: typeof json.explanation === 'string' ? json.explanation.trim() : '',
    keywords,
    detectedLang: NAME_TO_LANG[langKey],
  };
}
