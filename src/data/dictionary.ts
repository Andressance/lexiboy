import type { LangCode } from '../types';

/**
 * Diccionario básico integrado (sin descargas) para explicar palabras clave
 * y para dar una traducción aproximada cuando no hay ningún modelo de IA.
 * Ampliable: cada palabra que un modelo local añade se guarda en el diccionario
 * del usuario.
 */
import { DICT_ENG } from './dictionary-eng';
import { DICT_JPN } from './dictionary-jpn';
import { DICT_FRA } from './dictionary-fra';
import { DICT_DEU } from './dictionary-deu';
import { DICT_EXTRA } from './dictionary-extra';

function merge(base: Record<string, string>, extra: Record<string, string>): Record<string, string> {
  return { ...base, ...extra };
}

/** Palabras función que faltaban: artículos, preposiciones y cortesía muy comunes. */
const DICT_CORE: Record<string, Record<string, string>> = {
  eng: {
    the: 'el / la / los / las', a: 'un / una', an: 'un / una', to: 'a / para', in: 'en', on: 'en / sobre',
    with: 'con', for: 'para / por', you: 'tú / usted', i: 'yo', we: 'nosotros', they: 'ellos / ellas',
    he: 'él', she: 'ella', it: 'ello / lo', my: 'mi', your: 'tu / su', this: 'esto / este', that: 'eso / ese',
    here: 'aquí', there: 'allí / hay', yes: 'sí', no: 'no', not: 'no', and: 'y', or: 'o', but: 'pero',
    help: 'ayudar / ayuda', please: 'por favor', sorry: 'lo siento', hello: 'hola', goodbye: 'adiós',
    have: 'tener / haber', do: 'hacer', go: 'ir', come: 'venir', see: 'ver', know: 'saber / conocer',
    want: 'querer', can: 'poder', will: 'futuro: ir a / -ré', very: 'muy', good: 'bueno', bad: 'malo',
    big: 'grande', small: 'pequeño', new: 'nuevo', old: 'viejo', happy: 'feliz', sad: 'triste',
  },
  fra: {
    le: 'el', la: 'la', les: 'los / las', un: 'un', une: 'una', des: 'unos / unas', et: 'y', ou: 'o',
    je: 'yo', tu: 'tú', il: 'él', elle: 'ella', nous: 'nosotros', vous: 'usted / vosotros', ils: 'ellos',
    est: 'es / está', sont: 'son / están', suis: 'soy / estoy', avec: 'con', pour: 'para / por',
    dans: 'en', sur: 'sobre', qui: 'quien / que', que: 'que', pas: 'no (en ne... pas)', oui: 'sí', non: 'no',
    ici: 'aquí', merci: 'gracias', bonjour: 'hola / buenos días', au: 'al', aux: 'a los', du: 'del', de: 'de',
    mon: 'mi', ma: 'mi', ton: 'tu', votre: 'su / vuestro', ce: 'este / eso', cette: 'esta', très: 'muy',
    aide: 'ayuda / ayudar', aidez: 'ayude / ayudad', faire: 'hacer', aller: 'ir', voir: 'ver',
  },
  deu: {
    der: 'el', die: 'la / los / las', das: 'el / lo', ein: 'un', eine: 'una', einen: 'un', und: 'y', oder: 'o',
    ich: 'yo', du: 'tú', er: 'él', sie: 'ella / ellos', es: 'eso', wir: 'nosotros', ihr: 'vosotros',
    ist: 'es / está', sind: 'son / están', bin: 'soy / estoy', habe: 'tengo', hat: 'tiene', mit: 'con',
    für: 'para / por', in: 'en', auf: 'en / sobre', nicht: 'no', kein: 'ningún', ja: 'sí', nein: 'no',
    hier: 'aquí', danke: 'gracias', hallo: 'hola', bitte: 'por favor', mein: 'mi', dein: 'tu', sehr: 'muy',
    hilfe: 'ayuda', helfen: 'ayudar', machen: 'hacer', gehen: 'ir', sehen: 'ver', gut: 'bueno', schlecht: 'malo',
  },
  jpn: {},
};

export const DICT: Record<string, Record<string, string>> = {
  eng: merge(merge(DICT_ENG, DICT_EXTRA.eng), DICT_CORE.eng),
  jpn: merge(merge(DICT_JPN, DICT_EXTRA.jpn), DICT_CORE.jpn),
  fra: merge(merge(DICT_FRA, DICT_EXTRA.fra), DICT_CORE.fra),
  deu: merge(merge(DICT_DEU, DICT_EXTRA.deu), DICT_CORE.deu),
};

export const GRAMMAR_NOTES: Record<LangCode, string[]> = {
  eng: [
    '"is / are / am" = ser o estar. El inglés usa un solo verbo donde el español tiene dos.',
    '"I am" = soy / estoy; "I have" = tengo; "I want" = quiero; "I need" = necesito.',
    'Pregunta con "Do you...?" = ¿...tú? (Do you want...? = ¿Quieres...?).',
    '"Don\'t + verbo" = imperativo negativo: Don\'t worry = no te preocupes.',
    '"can + verbo" = poder: I can help = puedo ayudar.',
    '"will + verbo" = futuro: I will go = iré / voy a ir.',
    'El plural suele ser el nombre + s: coins = monedas; monsters = monstruos.',
  ],
  jpn: [
    'El orden japonés es sujeto + objeto + verbo: "私は りんごを 食べる" = yo manzana como.',
    'La partícula は (wa) marca el tema de la frase; が (ga) marca el sujeto.',
    'を (o) marca el objeto directo; に (ni) indica dirección, tiempo o destinatario; で (de) indica lugar o medio; の (no) = "de".',
    'です (desu) es el verbo de cortesía "es / soy / está" al final de la frase.',
    'ます (masu) es la terminación cortés de los verbos; ました (mashita) es pasado cortés; ません (masen) es negación cortés.',
    'か (ka) al final convierte la frase en pregunta.',
    '～てください (te kudasai) = "por favor, haz...": 見てください = míralo, por favor.',
    '～ましょう (mashou) = "vamos a...": 行きましょう = vamos.',
    'No hay espacios entre palabras: separa por partículas y terminaciones verbales.',
  ],
  fra: [
    '"est" = es / está; "sont" = son / están; "suis" = soy / estoy; "êtes" = es (usted) / sois.',
    '"je" = yo, "tu" = tú, "il / elle" = él / ella, "nous" = nosotros, "vous" = usted / vosotros.',
    '"le / la / les" = el / la / los / las; "un / une / des" = un / una / unos.',
    'La negación rodea el verbo: "ne ... pas" (Je ne sais pas = no sé).',
    '"Je voudrais..." = querría / me gustaría (cortesía).',
    '"Vous" sirve para una persona a la que se trata de usted y también para varias personas.',
    '"C\'est..." = es / esto es; "il y a" = hay.',
  ],
  deu: [
    '"ist" = es / está; "sind" = son / están; "bin" = soy / estoy.',
    '"ich" = yo, "du" = tú, "er / sie / es" = él / ella / ello, "wir" = nosotros, "Sie" = usted (formal).',
    '"der / die / das" = el / la / lo; el género de los nombres se aprende con la palabra.',
    'Los verbos van en segunda posición: "Ich bin der Wärter" = yo soy el guardián.',
    '"nicht" = no; "kein / keine" = ningún / ninguna.',
    '"Möchten Sie...?" = ¿desea usted...? (cortesía).',
    'Los nombres se escriben con mayúscula inicial.',
  ],
  spa: [],
  por: [],
  ita: [],
};
