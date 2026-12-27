# LexiBoy

**Juega en Game Boy Advance y Super Nintendo y convierte cada diálogo en una lección de idioma.**

LexiBoy es una app web (100 % en el navegador, sin cuentas, sin claves de pago y sin servidores) que:

- Emula **Game Boy Advance** con [gbajs2](https://github.com/andychase/gbajs2) (fork de GBA.js): imagen, **sonido**, mandos de teclado, mandos táctiles, **guardado** de partidas y **ranuras de estado**. Carga tu propio archivo `.gba`.
- Emula **Super Nintendo (SNES)** con [EmulatorJS](https://emulatorjs.org) (GPL-3.0, núcleo snes9x): imagen, **sonido**, mando en pantalla, **guardado .sav** exportable/importable y **estados** guardados. Carga tu propio archivo `.sfc` o `.smc`.
- **Lee el texto del diálogo en pantalla** (OCR con Tesseract.js, gratis y en local): detecta la caja de diálogo, amplía la letra de píxel con vecino más cercano, binariza, prueba varias pasadas y se queda con la de más confianza. Las **palabras dudosas** aparecen como botones: tócalas para corregirlas con sugerencias.
- **Traduce al español** y muestra el original al lado de la traducción, una **explicación sencilla**, las **palabras clave** y el **desglose palabra por palabra** (palabra, lectura en romaji si es japonés y significado).
- Guarda cada línea en un **historial** y las palabras en **tarjetas de vocabulario** con **repaso espaciado**, además de un **quiz** con las palabras vistas.
- Incluye **dos mini juegos originales y gratuitos** para probar todo sin ninguna ROM: *«El faro de Puerto Alba»* (estilo GBA) y *«La torre de cristal»* (estilo RPG de SNES), con diálogos en **inglés, japonés, francés y alemán**.

> **Aviso legal:** LexiBoy **no incluye ni distribuye ROMs, BIOS ni juegos de Nintendo**. Cada persona carga su propia copia legal en formato `.gba`, `.sfc` o `.smc`. La BIOS de GBA es la BIOS libre y mínima que incluye gbajs2 (no es la de Nintendo); el emulador de SNES (EmulatorJS + snes9x) se descarga de su CDN oficial y no necesita BIOS. Los archivos que cargas no salen de tu navegador.

## Jugar ahora

- **GitHub Pages:** https://andressance.github.io/lexiboy/
- **Preview de Freebuff:** el enlace que aparece en el panel *Browser* de este chat.

La forma más rápida de probarlo sin ROM es abrir **Inicio** y elegir un mini juego.

## Cómo se usa (3 pasos)

1. **Elige un juego** en **Inicio**: carga tu ROM legal de GBA (`.gba`) o de SNES (`.sfc` / `.smc`), o abre un mini juego original gratis.
2. Cuando aparezca un diálogo, pulsa **F2** o **«Capturar pantalla y traducir»**. LexiBoy lee la caja de texto y traduce. Si alguna palabra sale dudosa, tócala y elige una sugerencia o escribe la correcta. También puedes escribir la frase a mano y pulsar **«Traducir texto»** (Ctrl+Enter).
3. Verás **Original | Español**, **palabra por palabra**, la **explicación** y las **palabras clave**. Cada línea se guarda en **Historial**; en **Vocabulario** repasa las tarjetas (Otra vez / Difícil / Bien / Fácil; teclas 1-4, Espacio para girar) y en **Quiz** te preguntan por su significado.

En móvil la navegación está en una barra inferior fija, los botones son táctiles y las herramientas se apilan en una columna.

### Controles

| Acción | GBA (teclado) | SNES (teclado) |
| --- | --- | --- |
| Cruzeta | Flechas o W/A/S/D | Flechas |
| A / B | J o Z / K o X | Z / X |
| X / Y | — | A / S |
| Start / Select | Enter / Shift | Enter / Shift |
| L / R | Q / E | (mando USB o en pantalla) |
| Capturar y traducir | F2 | F2 |
| Guardar / cargar estado | F4 / F5 (ranura rápida) | Selector de ranura + botones |
| Pausa / Reanudar | Botón Pausa | Botón «Reiniciar» / menú de EmulatorJS |

GBA tiene mando táctil (cruzeta, A/B, SELECT/START, L/R). En SNES, EmulatorJS muestra su propio mando en pantalla.

### Guardado de partidas

- **GBA:** el guardado propio del juego se conserva en `localStorage` y hay 4 ranuras de estado (Rápido, 1-3) en IndexedDB con miniatura. Exporta e importa `.sav`.
- **SNES:** la partida del juego se guarda en el almacenamiento de EmulatorJS (en tu navegador), exporta e importa `.sav` y usa 3 ranuras de estado.
- Los emuladores se pausan cuando cambias de sección o de pestaña.

## OCR de letra de píxel

1. Recorta la zona: busca la franja inferior con más bordes (letra) y, si no hay, recorre toda la pantalla. Se puede desactivar la detección y usar toda la pantalla.
2. Amplía con **vecino más cercano** hasta que la letra tenga ~30-40 px de alto (4x-14x).
3. Pasa a grises, invierte si el fondo es oscuro y prepara **tres versiones**: umbral global de Otsu, umbral adaptativo local y gris con contraste.
4. Reconoce las tres con Tesseract.js (bloque único) y elige la de mayor confianza (corrigiendo por proporción de basura). Se detiene antes si ya es muy buena.
5. Devuelve el texto, la confianza y las **palabras dudosas** (baja confianza o caracteres raros). Al tocar una, propone sustituciones usando confusiones típicas del OCR (l/1/I, O/0, rn/m…) validadas con el diccionario local.

### Límites honestos

- **El OCR no es perfecto**, sobre todo con fuentes de 8 px muy decoradas. Con la corrección de palabras dudosas y el texto editable, el resultado final queda en tus manos; se puede editar cualquier carácter antes de traducir.
- **La traducción offline es aproximada.** Sirve para reconocer palabras y frases hechas; para frases completas usa la IA del navegador o Ollama.
- **EmulatorJS se descarga de su CDN** la primera vez que usas SNES (necesita internet en ese momento). Su manejo de mandos y menús depende de esa librería.
- **Compatibilidad de juegos:** depende de gbajs2 y de snes9x; no son emuladores con precisión de hardware total.
- **Datos locales:** historial, vocabulario, ajustes y guardados viven solo en este navegador.

## Traducción: tres modos, todos gratis

| Modo | Qué hace | Coste / requisitos |
| --- | --- | --- |
| **Diccionario local** (por defecto) | Unas 1.500 entradas y expresiones (inglés, japonés, francés y alemán), palabras función, reglas de gramática y traducción palabra por palabra en el orden original. Sin descargas. | Cero. Funciona sin internet. |
| **IA en tu navegador** | Traducción con modelos abiertos vía `@huggingface/transformers` (WebGPU o WASM). Nada sale de tu equipo. La explicación y las palabras clave salen del diccionario local. | Gratis. Descarga el modelo desde Hugging Face (sin cuenta): Opus-MT en→es ≈ 110 MB, fr→es ≈ 120 MB, de→es ≈ 105 MB, NLLB-200 (con japonés) ≈ 900 MB. |
| **Ollama** | Un modelo local de tu PC traduce, explica y saca palabras clave (JSON). | Gratis. Requiere [Ollama](https://ollama.com) y un modelo (p. ej. `qwen2.5:3b`). |

```sh
ollama pull qwen2.5:3b
OLLAMA_ORIGINS=* ollama serve      # permite que la web llame a Ollama
```

Después, en **Ajustes → Ollama**, escribe la URL (`http://localhost:11434`) y el modelo, pulsa **Probar conexión** y elige **Ollama**.

## Mini juegos originales

- **«El faro de Puerto Alba»** (GBA, 9 escenas + una elección) y **«La torre de cristal»** (SNES, 6 escenas + una elección) son historias cortas escritas para LexiBoy en inglés, japonés, francés y alemán, con traducción, explicación y palabras clave ya preparadas. Se dibujan en canvas con estilo de 8 y 16 bits y funcionan sin ROM ni BIOS.

## Desarrollo

Requisitos: Node.js 20 o superior. El repositorio incluye `package-lock.json`, así que la instalación es reproducible con `npm ci`.

```sh
npm ci
npm run dev       # http://localhost:3000 (descarga gbajs2 en public/gbajs si falta)
npm run build     # comprueba tipos y genera docs/ (build de producción)
npm run preview   # sirve el último build
```

`npm run dev` y `npm run build` ejecutan antes `scripts/fetch-gbajs.mjs`, que descarga gbajs2 en una versión fijada (`dee456f`) desde GitHub, lo copia a `public/gbajs` y le aplica el cambio del render software. Por eso `public/gbajs` no está en el repositorio. El build se escribe en `docs/` (ignorada por git) con `base: './'`, así que funciona en GitHub Pages (subcarpeta `/lexiboy/`) o en cualquier alojamiento estático.

### Estructura

```
index.html                 Página única con las nueve secciones
scripts/fetch-gbajs.mjs    Descarga gbajs2 (commit fijado), lo copia a public/gbajs y desactiva el worker
src/main.ts                Arranque, pestañas (Inicio por defecto) y rutas (#inicio, #emulador, #snes, …)
src/app.ts                 Estado (historial, tarjetas, ajustes) y notificaciones
src/lib/emulator.ts        Carga de gbajs2, ROM, teclado, guardado y ranuras de estado (GBA)
src/lib/snes.ts            Envoltorio de EmulatorJS (carga de ROM .sfc/.smc, captura, sonido, estados y .sav)
src/lib/ocr.ts             Detección de la caja de diálogo, escalado, binarizado, varias pasadas y palabras dudosas
src/lib/wordbreak.ts       Desglose palabra por palabra: romaji, lecturas de kanji, significados y confusiones OCR
src/lib/translate.ts       Orquestador de traducción (caché, diccionario de usuario, avisos)
src/lib/ai-browser.ts      transformers.js (Opus-MT, NLLB-200) con WebGPU → WASM
src/lib/ai-ollama.ts       Cliente de Ollama (/api/chat con formato JSON)
src/lib/offline.ts         Diccionario local, frases hechas, traducción aproximada y notas de gramática
src/lib/srs.ts             Repetición espaciada (SM-2 simplificado) y quiz
src/data/dictionary*.ts    Diccionario, ampliación de frases y notas de gramática (en, ja, fr, de)
src/data/minigame/         Guion del mini juego de GBA en cuatro idiomas
src/data/snesgame/         Guion del mini juego de SNES en cuatro idiomas
src/styles/                Hojas de estilo (base, vistas y extra para móvil/SNES/OCR)
src/views/                 Vistas: inicio, emulador, snes, ocr-box, lesson, minijuego, snes-game, historial, vocabulario, quiz, ajustes
.github/workflows/pages.yml Despliegue en GitHub Pages con Actions (npm ci)
```

### Publicar en GitHub Pages

El flujo [`.github/workflows/pages.yml`](.github/workflows/pages.yml) construye el proyecto y lo publica en GitHub Pages en cada push a `main`. Solo hace falta activarlo una vez: **Settings → Pages → Build and deployment → Source: GitHub Actions**. La web queda en `https://<usuario>.github.io/lexiboy/`.

## Créditos y licencias

- **LexiBoy**: licencia [MIT](LICENSE), idea original de Andrés (Andressance).
- **gbajs2** (GBA.js community fork), de Jeffrey Pfau y Andrew Chase: BSD 2-Clause. Cambio local: se desactiva el render por *worker* para usar siempre el render software.
- **EmulatorJS**: GPL-3.0. Se carga desde `https://cdn.emulatorjs.org` en tiempo de ejecución (no se copia en el repositorio ni en el build); el núcleo de SNES es snes9x (licencia propia de snes9x, no comercial). EmulatorJS y snes9x son proyectos independientes de LexiBoy.
- **tesseract.js**: Apache-2.0 (OCR). Los datos de idioma se descargan de jsDelivr.
- **@huggingface/transformers** (transformers.js): Apache-2.0. Modelos: `Xenova/opus-mt-*-es` (CC-BY-4.0) y `Xenova/nllb-200-distilled-600M` (CC-BY-NC-4.0).
- **Ollama** y los modelos que instales tienen sus propias licencias.

LexiBoy no está afiliado a Nintendo, Creatures, GAME FREAK ni a los autores de Emulingo.
