# LexiBoy

**Juega en Game Boy Advance y convierte cada diálogo en una lección de idioma.**

LexiBoy es una app web (100 % en el navegador, sin cuentas, sin claves de pago y sin servidores) que:

- Emula Game Boy Advance con [gbajs2](https://github.com/andychase/gbajs2) (fork de GBA.js): imagen, **sonido**, mandos de teclado, mandos táctiles, **guardado** de partidas y **ranuras de estado**.
- Carga el juego desde un archivo `.gba` que tú aportas.
- **Lee el texto del diálogo en pantalla** (OCR con Tesseract.js, gratis y en local), lo **traduce al español** y muestra el original al lado de la traducción con una **explicación sencilla** y **palabras clave**.
- Guarda cada línea en un **historial** y las palabras en **tarjetas de vocabulario** con **repaso espaciado**, además de un **quiz** con las palabras vistas.
- Incluye un **mini juego original y gratuito**, *«El faro de Puerto Alba»*, con diálogos en **inglés, japonés, francés y alemán**, para probar todo sin ninguna ROM.

> **Aviso legal:** LexiBoy **no incluye ni distribuye ROMs, BIOS ni juegos de Nintendo**. Cada persona carga su propia copia legal en formato `.gba`. La BIOS que usa el emulador es la BIOS libre y mínima que incluye gbajs2 (no es la de Nintendo). Los archivos que cargas no salen de tu navegador.

## Jugar ahora

- **GitHub Pages:** https://andressance.github.io/lexiboy/
- **Preview de Freebuff:** el enlace que aparece en el panel *Browser* de este chat.

La forma más rápida de probarlo sin ROM es abrir la pestaña **Mini juego** y elegir un idioma.

## Cómo se usa

1. **Emulador GBA**: pulsa «Elegir archivo .gba» o arrastra tu ROM a la consola. El juego arranca y empieza a sonar.
2. Cuando aparezca un diálogo en el juego, pulsa **F2** o el botón **«Capturar pantalla y traducir»**. También puedes escribir o corregir la frase en el cuadro de texto y pulsar **«Traducir texto»** (Ctrl+Enter).
3. A la derecha verás **Original | Español**, la **explicación** y las **palabras clave**. La línea se guarda sola en el **Historial** y las palabras pasan a **Vocabulario**.
4. En **Vocabulario** repasa las tarjetas con repetición espaciada (Otra vez / Difícil / Bien / Fácil; teclas 1-4, Espacio para girar). En **Quiz** te preguntan por el significado de las palabras que ya has visto.

### Controles del emulador

| Acción | Teclado | En pantalla |
| --- | --- | --- |
| Cruzeta | Flechas o W/A/S/D | D-pad táctil |
| Botón A | J o Z | Botón A |
| Botón B | K o X | Botón B |
| Start / Select | Enter / Shift | Botones SELECT y START |
| L / R | Q / E | Hombros L y R |
| Capturar y traducir | F2 | Botón «Capturar pantalla y traducir» |
| Guardar / cargar estado rápido | F4 / F5 | Dentro de «Guardado, controles y BIOS» |

### Guardado de partidas

- **Guardado propio del juego** (memoria de batería: SRAM, Flash, EEPROM): gbajs2 lo conserva en el `localStorage` de este navegador, asociado al código de la ROM. Puedes **Exportar .sav** e **Importar .sav** para llevarlo a otro sitio.
- **Ranuras de estado** (partida instantánea completa): 4 ranuras (Rápido, 1, 2 y 3) guardadas en IndexedDB, con miniatura y fecha. Se pueden cargar, sobrescribir y borrar.
- El emulador se pausa solo cuando cambias de pestaña o minimizas el navegador.

## Traducción: tres modos, todos gratis

Elige el traductor en **Ajustes → Traductor**.

| Modo | Qué hace | Coste / requisitos |
| --- | --- | --- |
| **Diccionario local** (por defecto) | Reconoce ~900 palabras y expresiones (inglés, japonés, francés y alemán), frases hechas y reglas de gramática básicas. No descarga nada. La traducción de frases largas es **aproximada** (lista de significados), marcada como tal. | Cero. Funciona sin internet. |
| **IA en tu navegador** | Traducción con modelos abiertos ejecutados por `@huggingface/transformers` (transformers.js) con WebGPU o, si no hay, WASM. Nada sale de tu equipo. La explicación y las palabras clave se generan con el diccionario local y sus notas de gramática. | Gratis. La primera vez descarga el modelo desde Hugging Face (sin cuenta): Opus-MT en→es ≈ 110 MB; fr→es ≈ 120 MB; de→es ≈ 105 MB; NLLB-200 multilingüe (incluye japonés) ≈ 900 MB. |
| **Ollama** | Le pide a un modelo local de tu PC la traducción, la explicación y las palabras clave (JSON). Es la opción con mejores explicaciones y cubre cualquier idioma. | Gratis. Requiere instalar [Ollama](https://ollama.com) y un modelo (por ejemplo `qwen2.5:3b`, ~2 GB). |

### Activar Ollama

```sh
ollama pull qwen2.5:3b
OLLAMA_ORIGINS=* ollama serve      # permite que la web llame a Ollama
```

Después, en **Ajustes → Ollama**, escribe la URL (`http://localhost:11434`) y el modelo (`qwen2.5:3b`), pulsa **Probar conexión** y elige **Ollama** como traductor. Si abres LexiBoy desde una web `https` y el navegador bloquea la llamada a `http://localhost`, usa la IA en el navegador o ejecuta LexiBoy en local (`npm run dev`).

### Límites honestos

- **El OCR no es perfecto.** Las fuentes de píxel de GBA son difíciles de leer. LexiBoy amplía, convierte a escala de grises y binariza la zona del diálogo antes de pasarla por Tesseract.js; aun así, algunas letras salen mal. Por eso el texto capturado aparece en un cuadro **editable**: corrige lo que haga falta y pulsa «Traducir texto». Capturar la pantalla completa («Solo zona inferior» desactivado) ayuda cuando el diálogo no está abajo.
- **La traducción offline es aproximada.** Sirve para reconocer palabras y frases hechas; para frases completas usa la IA del navegador o Ollama.
- **Los modelos del navegador son pesados.** Opus-MT (inglés/francés/alemán → español) es ligero y rápido; NLLB-200 ocupa ~900 MB y necesita memoria (mejor con WebGPU). En un equipo modesto, Ollama suele dar mejores resultados.
- **La explicación de gramática** es rica con Ollama; con la IA del navegador se limita a notas del diccionario local (los modelos Opus/NLLB solo traducen).
- **Compatibilidad de juegos:** depende de gbajs2. Muchos títulos funcionan, pero no es un emulador con precisión de hardware: algunos juegos raros o con chips especiales pueden fallar.
- **Datos locales:** historial, vocabulario, ajustes y guardados viven solo en este navegador. Si borras los datos del sitio, se pierden.

## Mini juego: «El faro de Puerto Alba»

Una historia corta original (9 escenas + una elección) escrita en **inglés, japonés, francés y alemán** con su traducción al español, explicación y palabras clave ya preparadas. Se dibuja en un canvas de 240×160 con estilo GBA y funciona sin ROM ni BIOS. Sirve para probar el flujo completo: lección, historial, vocabulario, repaso y quiz.

## Desarrollo

Requisitos: Node.js 20 o superior.

```sh
npm install
npm run dev       # http://localhost:3000 (descarga gbajs2 en public/gbajs si falta)
npm run build     # comprueba tipos y genera docs/ (build de producción)
npm run preview   # sirve el último build
```

`npm run dev` y `npm run build` ejecutan antes `scripts/fetch-gbajs.mjs`, que descarga gbajs2 en una versión fijada (`dee456f`) desde GitHub, lo copia a `public/gbajs` y le aplica el cambio del render software. Por eso `public/gbajs` no está en el repositorio. El build se escribe en `docs/` (ignorada por git) con `base: './'`, así que funciona en GitHub Pages (subcarpeta `/lexiboy/`) o en cualquier alojamiento estático.

### Estructura

```
index.html                 Página única con las seis secciones
scripts/fetch-gbajs.mjs    Descarga gbajs2 (commit fijado), lo copia a public/gbajs y desactiva el worker
src/main.ts                Arranque, pestañas y rutas (#emulador, #minijuego, …)
src/app.ts                 Estado (historial, tarjetas, ajustes) y notificaciones
src/lib/emulator.ts        Carga de gbajs2, ROM, teclado, guardado y ranuras de estado
src/lib/ocr.ts             Captura de pantalla + Tesseract.js (preprocesado y limpieza)
src/lib/translate.ts       Orquestador de traducción (caché, diccionario de usuario, avisos)
src/lib/ai-browser.ts      transformers.js (Opus-MT, NLLB-200) con WebGPU → WASM
src/lib/ai-ollama.ts       Cliente de Ollama (/api/chat con formato JSON)
src/lib/offline.ts         Diccionario local, palabras clave y notas de gramática
src/lib/srs.ts             Repetición espaciada (SM-2 simplificado) y quiz
src/data/dictionary*.ts    Diccionario y notas de gramática (en, ja, fr, de)
src/data/minigame/         Guion del mini juego en cuatro idiomas
src/styles/                Hojas de estilo (base y vistas)
src/views/                 Vistas: emulador, minijuego, historial, vocabulario, quiz, ajustes
.github/workflows/pages.yml Despliegue opcional en GitHub Pages con Actions
```

### Publicar en GitHub Pages

El flujo [`.github/workflows/pages.yml`](.github/workflows/pages.yml) construye el proyecto y lo publica en GitHub Pages en cada push a `main`. Solo hace falta activarlo una vez: **Settings → Pages → Build and deployment → Source: GitHub Actions** (el flujo también intenta activar Pages por su cuenta; si no tiene permiso, basta con ese clic). La web queda en `https://<usuario>.github.io/lexiboy/`. Si prefieres no usar Actions, ejecuta `npm run build` y publica la carpeta `docs/` en la rama `main` con **Deploy from a branch → `main` / `/docs`**.

## Créditos y licencias

- **LexiBoy**: licencia [MIT](LICENSE), idea original de Andrés (Andressance).
- **gbajs2** (GBA.js community fork), de Jeffrey Pfau y Andrew Chase: licencia BSD 2-Clause. El texto está en [`public/gbajs/COPYING`](public/gbajs/COPYING). Cambio local: se desactiva el render por *worker* para usar siempre el render software (evita problemas de rutas en sitios estáticos).
- **tesseract.js**: Apache-2.0 (OCR). Los datos de idioma se descargan de jsDelivr.
- **@huggingface/transformers** (transformers.js): Apache-2.0. Modelos: `Xenova/opus-mt-*-es` (CC-BY-4.0) y `Xenova/nllb-200-distilled-600M` (CC-BY-NC-4.0; solo uso no comercial).
- **Ollama** y los modelos que instales tienen sus propias licencias.

LexiBoy no está afiliado a Nintendo, Creatures, GAME FREAK ni a los autores de Emulingo.
