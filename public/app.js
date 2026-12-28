// Flujo (igual que el de Emulingo):
//   1) pulsar Traducir / Espacio
//   2) pedir al emulador la pantalla a su resolución real, ampliarla SIN suavizado y exportarla a PNG base64
//   3) POST /api/translate { imageBase64, requestId, sourceLanguage, targetLanguage }
//   4) el servidor devuelve { original, translation, detectedLanguage, confidence, regions[] }
//   5) mostrar cada región (speaker / dialogue / choice) en el panel
//
// Modified 2026-12-27: the emulator is now EmulatorJS (running in a frame, see player.html) instead of gbajs.
// Modified 2026-12-27: more than one console (the list is in consoles.js), a console menu, PS1 BIOS, controllers.

const $ = (id) => document.getElementById(id);

// ---------- Idioma de la interfaz (inglés por defecto) ----------
// {nombre} se sustituye por los parámetros de t(). Para añadir un idioma basta otra entrada aquí.
const I18N = {
  en: {
    hold2x: "hold = 2× speed", empty1: "Load a game to start", empty2: "(click here)", hide: "Hide",
    saveTitle: "Save game state", loadTitle: "Load saved state", save: "Save", load: "Load",
    translate: "Translate", space: "Space", sound: "Sound", menu: "Menu", resume: "Resume",
    playing: "Playing", paused: "Paused", learn: "Learning mode", gloss: "Glosses", voice: "Auto voice",
    keys: "Keys", touchPad: "Touch controls", fullscreen: "Fullscreen", on: "On", off: "Off", speed: "Game speed", textSize: "Text size",
    normal: "Normal", theme: "Theme", auto: "Auto", light: "Light", dark: "Dark", panel: "Panel",
    beside: "Beside", below: "Below", uiLang: "Interface language", game: "Game", saveState: "Save state",
    loadState: "Load state", startOver: "Start over", files: "Files", loadRom: "Load game", loadSav: "Load save",
    downloadSav: "Download save", from: "From", to: "To", oldest: "Oldest", newest: "Newest", deleteAll: "🗑 Delete all", deleteAllTip: "Delete all saved dialogs", confirmDeleteAll: "Delete all {n} saved dialogs? This can't be undone.",
    helpServerTitle: "Can't reach the translation server", helpOllamaTitle: "Ollama isn't running", helpModelTitle: "Model not installed",
    helpServerIntro: "OpenEmuLingo translates with an AI model that runs on your computer, and the app can't reach it. Follow these steps:",
    helpOllamaIntro: "The translation server is running, but it can't connect to Ollama.",
    helpModelIntro: "Ollama is running, but the model OpenEmuLingo uses isn't installed yet.",
    stepInstall: "Install Ollama (skip this if you already have it).", stepInstallBtn: "Download Ollama",
    stepPull: "Download the model (only needed once; it takes a few GB).", stepServe: "Start the translation server from the project folder:",
    stepServeNote: "Keep it running while you play. It listens at {url}.", stepStartOllama: "Start Ollama: open the Ollama app, or run:",
    stepStartNote: "If it says the port is in use, Ollama is already running.", stepRetry: "Come back here and press Try again.",
    copy: "Copy", copied: "Copied", tryAgain: "Try again",
    vocabTitle: "Saved vocabulary", exportAnki: "Export for Anki", sourceCode: "Source code on GitHub", clear: "Clear", ready: "Ready",
    "lang.auto": "Auto", "lang.Japanese": "Japanese", "lang.English": "English", "lang.Spanish": "Spanish",
    "lang.French": "French", "lang.German": "German", "lang.Italian": "Italian", "lang.Portuguese": "Portuguese",
    "lang.Korean": "Korean", "lang.Chinese": "Chinese",
    badRom: "Invalid ROM", playingRom: "Playing · {name}",
    needRomThenSave: "Load the game first, then the save", noSramYet: "This game has no save yet",
    savLoaded: "Save loaded · {name}", needRom: "Load a game first", stateSaved: "State saved · {time}",
    stateSaveFail: "Could not save the state: {err}", noState: "No saved state for this game yet",
    stateLoadFail: "The saved state could not be loaded", stateLoaded: "State loaded · saved at {time}",
    restarted: "Game restarted from scratch · {name}", noStates: "(no states)",
    tooFast: "You're going too fast: wait a few seconds.", transFail: "Translation failed ({status}). {err}",
    noServer: "Can't reach the translation server at {url}. Run \"node server.js\" and make sure Ollama is running.",
    badResp: "Unreadable server response.", noText: "No readable text found on screen.",
    translating: "Translating…", done: "Done · {lang} · confidence {pct}%",
    vocabEmpty: "Tap “+” on a key word to save it here.", noWordsSaved: "You haven't saved any words yet",
    confirmClear: "Delete all saved vocabulary?", remove: "Remove", listen: "Listen", close: "Close",
    lookingUp: "Looking it up…", also: "Also: ", examples: "Examples", clickListen: "Click to listen",
    saveVocab: "+ Save to vocabulary", saved: "✓ Saved", wordFail: "Could not get the information ({status})",
    wordTip: "Tap for meaning and examples", delTitle: "Delete this translation",
    starting: "Starting · {name}", startFail: "{name} could not be started. Is it a {console} game?", captureFail: "Could not capture the game screen. Try again.", noSavePath: "This game does not use a save file",
    helpEmuTitle: "The emulator files for {console} are missing", helpEmuIntro: "OpenEmuLingo plays games with EmulatorJS, which is downloaded once to your computer (about 15 MB). If you did this for an earlier version, do it again: each console needs its own files.",
    stepSetup: "Open a terminal in the project folder and run:", stepSetupNote: "It needs an internet connection this one time. Nothing else is installed.",
    console: "Console", biosNone: "not added: a built-in substitute is used", biosAdd: "Choose file", biosRemove: "Remove",
    biosBad: "That is not a {console} BIOS file: it has to be exactly {kb} KB.",
    biosSaved: "BIOS kept in this browser. It is used from the next time a {console} game starts.", biosRemoved: "BIOS removed from this browser.",
    biosOwn: "your BIOS", biosBuiltin: "built-in BIOS substitute",
    biosAsGame: "That file looks like a {console} BIOS, not a game. Add it with “{console} BIOS” in the Menu.",
    cueFile: "A .cue file is only the list of a disc's parts. Load the .bin file itself, or a .zip that holds both.",
    perf: "Speed check", perfNone: "play for a few seconds, then look here", perfFps: "{n} frames per second",
    perfFull: "full speed", perfSlow: "too slow: full speed is 60, or 50 for European games",
    perfGraphics: "graphics: {name}", perfSoftware: "no graphics card in use, so 3D games will be slow",
    fastTag: "speed boost", fast: "{console} speed boost", fastNote: "(less exact; used the next time a game is loaded)",
    fastOn: "{console} speed boost is on. Load the game again to use it.", fastOff: "{console} speed boost is off. Load the game again to go back to normal.",
  },
  es: {
    hold2x: "mantener = velocidad 2×", empty1: "Carga un juego para empezar", empty2: "(clic aquí)", hide: "Ocultar",
    saveTitle: "Guardar estado de la partida", loadTitle: "Cargar el estado guardado", save: "Guardar", load: "Cargar",
    translate: "Traducir", space: "Espacio", sound: "Sonido", menu: "Menú", resume: "Reanudar",
    playing: "Jugando", paused: "Pausado", learn: "Modo aprendizaje", gloss: "Glosas", voice: "Voz auto",
    keys: "Teclas", touchPad: "Controles táctiles", fullscreen: "Pantalla completa", on: "Activado", off: "Desactivado", speed: "Velocidad",
    textSize: "Tamaño de texto", normal: "Normal", theme: "Tema", auto: "Auto", light: "Claro", dark: "Oscuro",
    panel: "Panel", beside: "Al lado", below: "Debajo", uiLang: "Idioma de la interfaz", game: "Partida",
    saveState: "Guardar estado", loadState: "Cargar estado", startOver: "Empezar de cero", files: "Archivos",
    loadRom: "Cargar juego", loadSav: "Cargar save", downloadSav: "Bajar save", from: "De", to: "A",
    helpServerTitle: "No se puede conectar con el servidor de traducción", helpOllamaTitle: "Ollama no está activo", helpModelTitle: "Modelo no instalado",
    helpServerIntro: "OpenEmuLingo traduce con un modelo de IA que corre en tu computadora y la app no puede conectarse. Sigue estos pasos:",
    helpOllamaIntro: "El servidor de traducción está activo, pero no puede conectarse a Ollama.",
    helpModelIntro: "Ollama está activo, pero el modelo que usa OpenEmuLingo todavía no está instalado.",
    stepInstall: "Instala Ollama (omítelo si ya lo tienes).", stepInstallBtn: "Descargar Ollama",
    stepPull: "Descarga el modelo (solo una vez; pesa unos GB).", stepServe: "Inicia el servidor de traducción desde la carpeta del proyecto:",
    stepServeNote: "Déjalo abierto mientras juegas. Escucha en {url}.", stepStartOllama: "Inicia Ollama: abre la app de Ollama o ejecuta:",
    stepStartNote: "Si dice que el puerto está en uso, Ollama ya está corriendo.", stepRetry: "Vuelve aquí y pulsa Reintentar.",
    copy: "Copiar", copied: "Copiado", tryAgain: "Reintentar",
    oldest: "Más antigua", newest: "Más reciente", deleteAll: "🗑 Borrar todo", deleteAllTip: "Borrar todos los diálogos guardados", confirmDeleteAll: "¿Borrar los {n} diálogos guardados? No se puede deshacer.", vocabTitle: "Vocabulario guardado",
    exportAnki: "Exportar para Anki", sourceCode: "Código fuente en GitHub", clear: "Vaciar", ready: "Listo",
    "lang.auto": "Auto", "lang.Japanese": "Japonés", "lang.English": "Inglés", "lang.Spanish": "Español",
    "lang.French": "Francés", "lang.German": "Alemán", "lang.Italian": "Italiano", "lang.Portuguese": "Portugués",
    "lang.Korean": "Coreano", "lang.Chinese": "Chino",
    badRom: "ROM inválida", playingRom: "Jugando · {name}",
    needRomThenSave: "Carga primero el juego y luego el save", noSramYet: "Este juego aún no tiene save",
    savLoaded: "Save cargado · {name}", needRom: "Carga primero un juego", stateSaved: "Estado guardado · {time}",
    stateSaveFail: "No se pudo guardar el estado: {err}", noState: "Todavía no hay un estado guardado para este juego",
    stateLoadFail: "El estado guardado no se pudo cargar", stateLoaded: "Estado cargado · guardado a las {time}",
    restarted: "Juego reiniciado desde cero · {name}", noStates: "(sin estados)",
    tooFast: "Vas muy rápido: espera unos segundos.", transFail: "Falló la traducción ({status}). {err}",
    noServer: "No se pudo conectar con el servidor de traducción en {url}. Ejecuta \"node server.js\" y verifica que Ollama esté activo.",
    badResp: "Respuesta ilegible del servidor.", noText: "No se encontró texto legible en la pantalla.",
    translating: "Traduciendo…", done: "Listo · {lang} · confianza {pct}%",
    vocabEmpty: "Toca «+» en una palabra clave para guardarla aquí.", noWordsSaved: "Todavía no has guardado palabras",
    confirmClear: "¿Borrar todo el vocabulario guardado?", remove: "Quitar", listen: "Escuchar", close: "Cerrar",
    lookingUp: "Buscando información…", also: "También: ", examples: "Ejemplos", clickListen: "Clic para escuchar",
    saveVocab: "+ Guardar en vocabulario", saved: "✓ Guardada", wordFail: "No se pudo obtener la información ({status})",
    wordTip: "Toca para ver significado y ejemplos", delTitle: "Borrar esta traducción",
    starting: "Iniciando · {name}", startFail: "No se pudo iniciar {name}. ¿Es un juego de {console}?", captureFail: "No se pudo capturar la pantalla del juego. Inténtalo de nuevo.", noSavePath: "Este juego no usa archivo de guardado",
    helpEmuTitle: "Faltan los archivos del emulador para {console}", helpEmuIntro: "OpenEmuLingo usa EmulatorJS para ejecutar los juegos; se descarga una sola vez a tu computadora (unos 15 MB). Si ya lo hiciste con una versión anterior, repítelo: cada consola necesita sus archivos.",
    stepSetup: "Abre una terminal en la carpeta del proyecto y ejecuta:", stepSetupNote: "Solo esta vez necesita conexión a internet. No instala nada más.",
    console: "Consola", biosNone: "sin añadir: se usa un sustituto incorporado", biosAdd: "Elegir archivo", biosRemove: "Quitar",
    biosBad: "Ese archivo no es un BIOS de {console}: debe pesar exactamente {kb} KB.",
    biosSaved: "BIOS guardado en este navegador. Se usará la próxima vez que inicies un juego de {console}.", biosRemoved: "BIOS quitado de este navegador.",
    biosOwn: "tu BIOS", biosBuiltin: "sustituto de BIOS incorporado",
    biosAsGame: "Ese archivo parece un BIOS de {console}, no un juego. Añádelo con «{console} BIOS» en el Menú.",
    cueFile: "Un archivo .cue solo es la lista de partes del disco. Carga el archivo .bin, o un .zip que contenga los dos.",
    perf: "Prueba de velocidad", perfNone: "juega unos segundos y mira aquí", perfFps: "{n} imágenes por segundo",
    perfFull: "velocidad completa", perfSlow: "demasiado lento: la velocidad completa es 60, o 50 en juegos europeos",
    perfGraphics: "gráficos: {name}", perfSoftware: "no se está usando la tarjeta gráfica, así que los juegos 3D irán lentos",
    fastTag: "acelerado", fast: "Acelerar {console}", fastNote: "(menos exacto; se usa la próxima vez que cargues un juego)",
    fastOn: "Acelerar {console} está activado. Vuelve a cargar el juego para usarlo.", fastOff: "Acelerar {console} está desactivado. Vuelve a cargar el juego para volver a lo normal.",
  },
};
// t() lee prefs.ui al llamarse, así que cambiar de idioma no exige recargar.
function t(key, vars) {
  const dict = I18N[prefs.ui] || I18N.en;
  let s = dict[key] ?? I18N.en[key] ?? key;
  if (vars) for (const k in vars) s = s.replaceAll("{" + k + "}", vars[k]);
  return s;
}
function applyI18n() {
  document.documentElement.lang = prefs.ui;
  document.querySelectorAll("[data-i18n]").forEach((n) => { n.textContent = t(n.dataset.i18n); });
  document.querySelectorAll("[data-i18n-title]").forEach((n) => { n.title = t(n.dataset.i18nTitle); });
  document.querySelectorAll("#src option, #dst option").forEach((o) => { o.textContent = t("lang." + o.value); });
}

// ---------- Emulator (EmulatorJS, in a frame) ----------
// The game runs in its own small page (player.html) shown inside the screen box. Because it is a separate page, a
// game can be swapped by replacing that frame while this page, with the lesson panel, stays exactly as it is.
//
// CONSOLES (consoles.js) lists the consoles. prefs.console is the one chosen in the menu; "playing" is the one the
// running game belongs to. They only differ if you change the menu while a game is running.
let ejs = null;     // EmulatorJS's main object inside the frame; null until a game is running
let frame = null;   // the <iframe> that holds player.html
let romName = "";
let playing = null; // the CONSOLES entry of the running game
for (const id in CONSOLES) { // each console's keyboard layout as one lookup: key -> button slot
  CONSOLES[id].keymap = Object.assign({}, ...CONSOLES[id].keys.map(([, keys]) => keys));
}

// Game speed uses EmulatorJS's fast-forward: normal is 1×, and the menu's 2× or holding Alt switch it on.
let boost = false; // Alt held: 2× while it is down. It leaves prefs.speed alone, so letting go returns to what you had.
let fastOn = false;
function applySpeed() {
  const fast = boost || prefs.speed === 2;
  if (!ejs || fast === fastOn) return;
  fastOn = fast;
  ejs.gameManager.setFastForwardRatio(2);
  ejs.gameManager.toggleFastForward(fast ? 1 : 0);
}

// Speed check: how fast the game is really running. The emulator counts the pictures (frames) it has made; once a
// second this looks at how far the count has moved. Full speed is 60 a second (50 for European games). Only normal
// speed is measured, not 2×. The menu shows the result, next to the graphics chip the browser draws with.
let fps = 0; // frames per second, smoothed over the last few seconds; 0 = not measured yet
let fpsFrom = null; // the previous look: { frames, time }
setInterval(() => {
  if (!ejs || ejs.paused || document.hidden || fastOn) return void (fpsFrom = null);
  const now = { frames: ejs.gameManager.getFrameNum(), time: performance.now() };
  if (fpsFrom && now.frames >= fpsFrom.frames) {
    const rate = (now.frames - fpsFrom.frames) / ((now.time - fpsFrom.time) / 1000);
    fps = fps ? fps * 0.6 + rate * 0.4 : rate;
  }
  fpsFrom = now;
}, 1000);

let graphics; // name of the graphics chip, asked once
function graphicsName() {
  if (graphics !== undefined) return graphics;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    graphics = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))
      .replace(/^ANGLE \((?:[^,]*, )?/, "") // browsers wrap the name: "ANGLE (NVIDIA, NVIDIA GeForce ... Direct3D11 ..., D3D11)"
      .replace(/ \(0x[0-9a-f]{4,}\).*$| Direct3D.*$|, or similar$|\)$/i, "");
    const lose = gl.getExtension("WEBGL_lose_context");
    if (lose) lose.loseContext(); // this little test picture is not needed any more
  } catch { graphics = ""; }
  return graphics;
}
function refreshPerf() {
  const parts = [];
  if (!fps) parts.push(t("perfNone"));
  else {
    const fullSpeed = fps >= 58.5 || (fps >= 49 && fps <= 51);
    parts.push(t("perfFps", { n: Math.round(fps) }) + " (" + t(fullSpeed ? "perfFull" : "perfSlow") + ")");
  }
  const name = graphicsName();
  if (name) parts.push(/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name) ? t("perfSoftware") : t("perfGraphics", { name }));
  $("perfinfo").textContent = parts.join(" · ");
}

// Browsers keep sound "suspended" until you click or press a key in the page that plays it. Our clicks and key
// presses happen in this page, not inside the frame, so the frame's sound is woken up from here.
function unlockAudio() {
  const al = ejs && ejs.Module.AL && ejs.Module.AL.currentCtx;
  const ctx = al && al.audioCtx;
  if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
}
["pointerdown", "keydown", "touchstart"].forEach((ev) => window.addEventListener(ev, unlockAudio));

// ---------- Preferencias + menú ----------
const DEFAULTS = { ui: "en", src: "auto", dst: "Spanish", sound: true, voice: true, learn: true, gloss: true, keys: true, touch: window.matchMedia("(pointer: coarse)").matches, speed: 1, text: 1, theme: "auto", panel: "beside", console: "gba", fast: false };
let prefs = { ...DEFAULTS };
let storedPrefs = {};
try { storedPrefs = JSON.parse(localStorage.getItem("gbat-prefs") || "{}"); } catch {}
Object.assign(prefs, storedPrefs);
if (prefs.speed !== 1 && prefs.speed !== 2) prefs.speed = prefs.speed > 1 ? 2 : 1; // older versions also had ½× and 3×
if (!CONSOLES[prefs.console]) prefs.console = "gba";
// Migración: antes la voz automática venía desactivada y savePrefs() guardaba ese false. Se activa una sola vez
// (marca voiceDefault en lo GUARDADO, no en DEFAULTS); si luego la apagas, queda apagada.
if (storedPrefs.voiceDefault !== 2) prefs.voice = true;
prefs.voiceDefault = 2;
const savePrefs = () => localStorage.setItem("gbat-prefs", JSON.stringify(prefs));
const parseVal = (v) => { try { return JSON.parse(v); } catch { return v; } };

// The console buttons in the menu are made from the list in consoles.js.
for (const id in CONSOLES) {
  const b = document.createElement("button");
  b.dataset.val = id;
  b.textContent = CONSOLES[id].short;
  b.title = CONSOLES[id].name;
  $("consoleseg").append(b);
}
// A zipped game is fine too: consoleFor() looks inside the .zip to see which console it is for.
$("rom").accept = Object.values(CONSOLES).flatMap((c) => c.files).concat("zip").map((ending) => "." + ending).join(",");

// The line of keys under the game: for the game that is running, or else for the console chosen in the menu.
const KEY_NAMES = { ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→" };
function renderKeys() {
  $("keylist").replaceChildren(...(playing || CONSOLES[prefs.console]).keys.map(([label, keys]) => {
    const group = document.createElement("span");
    for (const code in keys) {
      const key = document.createElement("kbd");
      key.textContent = KEY_NAMES[code] || code.replace(/^Key/, "");
      group.append(key);
    }
    if (label.length === 1) { // a single letter or symbol is drawn like the button itself
      const dot = document.createElement("b");
      dot.className = "dot";
      dot.textContent = label;
      group.append(dot);
    } else group.append(" " + label);
    return group;
  }));
}

function applyPrefs() {
  const root = document.documentElement;
  const cons = CONSOLES[prefs.console];
  if (prefs.theme === "auto") delete root.dataset.theme; else root.dataset.theme = prefs.theme;
  root.style.setProperty("--ts", prefs.text);
  document.querySelector("main").classList.toggle("below", prefs.panel === "below");
  $("keybar").hidden = !prefs.keys;
  $("pad").hidden = !prefs.touch || !(playing || cons).touch; // the touch buttons only cover the GBA's buttons for now
  if ($("pad").hidden) releasePad();
  $("biosrow").hidden = !cons.bios;
  $("fastrow").hidden = !cons.faster;
  $("fastname").textContent = t("fast", { console: cons.short });
  $("padturbo").classList.toggle("on", boost);
  $("soundbtn").textContent = prefs.sound ? "🔊" : "🔇";
  $("boost").hidden = !boost;
  if (ejs) {
    ejs.setVolume(prefs.sound ? 1 : 0);
    applySpeed();
  }
  document.querySelectorAll("[data-toggle]").forEach((tile) => {
    const on = !!prefs[tile.dataset.toggle];
    tile.classList.toggle("on", on);
    tile.querySelector("small").textContent = on ? t("on") : t("off");
  });
  $("fs").querySelector("small").textContent = document.fullscreenElement ? t("on") : t("off");
  $("fs").classList.toggle("on", !!document.fullscreenElement);
  document.querySelectorAll(".seg[data-pref]").forEach((seg) => {
    seg.querySelectorAll("button").forEach((b) =>
      b.classList.toggle("on", parseVal(b.dataset.val) === prefs[seg.dataset.pref]));
  });
}
function setPref(k, v) {
  prefs[k] = v;
  savePrefs();
  if (k === "console") { renderKeys(); refreshBios(); }
  if (k === "fast" && playing && playing.faster) setStatus(t(v ? "fastOn" : "fastOff", { console: playing.short }));
  if (k === "ui") { // cambiar de idioma: repintar todo lo que tiene texto
    applyI18n();
    refreshBios();
    refreshPerf();
    renderEntry();
    renderVocab();
    syncRun();
    refreshStateInfo();
    if (!busy) setStatus(t("ready"));
  }
  applyPrefs();
  if (k === "gloss") renderEntry(); // las glosas cambian el aspecto de la tarjeta actual
}

// Los idiomas De / A se recuerdan entre visitas (localStorage, dentro de gbat-prefs).
for (const k of ["src", "dst"]) $(k).addEventListener("change", (e) => setPref(k, e.target.value));

document.querySelectorAll("[data-toggle]").forEach((tile) =>
  tile.addEventListener("click", () => setPref(tile.dataset.toggle, !prefs[tile.dataset.toggle])));
document.querySelectorAll(".seg[data-pref] button").forEach((b) =>
  b.addEventListener("click", () => setPref(b.parentElement.dataset.pref, parseVal(b.dataset.val))));
$("soundbtn").addEventListener("click", () => setPref("sound", !prefs.sound));
$("keyclose").addEventListener("click", () => setPref("keys", false));
$("fs").addEventListener("click", () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.querySelector(".screen-wrap").requestFullscreen().then(closeMenu, () => {}); // the menu cannot be reached in fullscreen, so it closes and the game goes on
});
document.addEventListener("fullscreenchange", applyPrefs);

// Mantener Alt = juego a 2×; al soltarlo vuelve a la velocidad elegida (1× por defecto).
function setBoost(on) {
  if (boost === on) return;
  boost = on;
  applyPrefs();
}
window.addEventListener("keydown", (e) => {
  if (e.key !== "Alt") return;
  e.preventDefault(); // Alt suelto activa la barra de menús del navegador en Windows
  if (!e.repeat) setBoost(true);
});
window.addEventListener("keyup", (e) => {
  if (e.key !== "Alt") return;
  e.preventDefault();
  setBoost(false);
});
// si la ventana pierde el foco con Alt pulsado (Alt+Tab) nunca llegará el keyup: se suelta aquí
window.addEventListener("blur", () => setBoost(false));
document.addEventListener("visibilitychange", () => { if (document.hidden) setBoost(false); });

// ---------- Controls ----------
// The keyboard and the touch pad press "input slots": the numbers EmulatorJS uses for a controller's buttons (they
// are listed at the top of consoles.js). Slots 16 and up are stick directions, which take a strength, not on/off.
function press(slot, down) {
  if (ejs) ejs.gameManager.simulateInput(0, slot, down ? (slot >= 16 ? 0x7fff : 1) : 0);
}

// A controller is read by EmulatorJS itself, inside the game frame. This is the layout it is given: every button
// goes to the slot in the same position, so the bottom button of your controller is the bottom button of the
// console's own controller. (EmulatorJS's stock layout goes by Nintendo's letters instead, which swaps the
// PlayStation buttons around.) The names on the right are EmulatorJS's names for a standard controller's buttons.
const PAD_LAYOUT = {
  0: "BUTTON_1", 8: "BUTTON_2", 1: "BUTTON_3", 9: "BUTTON_4", // face buttons: bottom, right, left, top
  2: "SELECT", 3: "START", 4: "DPAD_UP", 5: "DPAD_DOWN", 6: "DPAD_LEFT", 7: "DPAD_RIGHT",
  10: "LEFT_TOP_SHOULDER", 11: "RIGHT_TOP_SHOULDER", 12: "LEFT_BOTTOM_SHOULDER", 13: "RIGHT_BOTTOM_SHOULDER",
  14: "LEFT_STICK", 15: "RIGHT_STICK",
  16: "LEFT_STICK_X:+1", 17: "LEFT_STICK_X:-1", 18: "LEFT_STICK_Y:+1", 19: "LEFT_STICK_Y:-1",
  20: "RIGHT_STICK_X:+1", 21: "RIGHT_STICK_X:-1", 22: "RIGHT_STICK_Y:+1", 23: "RIGHT_STICK_Y:-1",
};

// Keyboard. The game frame never has the keyboard focus: keys are read here and passed on, so the game responds
// no matter where you last clicked. e.code is the key's position on the keyboard, so it works with any layout.
// Which key is which button comes from the running game's console (the "keys" lists in consoles.js).
const keysHeld = new Map(); // keys held right now -> the slot each one is pressing
function releaseKeys() { keysHeld.forEach((slot) => press(slot, false)); keysHeld.clear(); }
window.addEventListener("keydown", (e) => {
  const slot = playing ? playing.keymap[e.code] : undefined;
  if (slot === undefined || !ejs || menuOpen || !$("help").hidden || e.ctrlKey || e.metaKey) return; // Ctrl+S / Ctrl+L are shortcuts, not buttons
  e.preventDefault(); // keeps Backspace, Enter and the arrows from also scrolling the page or pressing a focused button
  if (e.repeat) return;
  keysHeld.set(e.code, slot);
  press(slot, true);
});
window.addEventListener("keyup", (e) => {
  if (!keysHeld.has(e.code)) return;
  e.preventDefault();
  press(keysHeld.get(e.code), false);
  keysHeld.delete(e.code);
});
// if the window loses focus while a key is down, its "key up" never arrives: let go of everything here
window.addEventListener("blur", releaseKeys);
document.addEventListener("visibilitychange", () => { if (document.hidden) releaseKeys(); });

// ---------- Controles táctiles ----------
// Pulsan los mismos botones que el teclado. (The touch pad has the GBA's buttons; these are their slots.)
const TOUCH = { A: 8, B: 0, L: 10, R: 11, SELECT: 2, START: 3, UP: 4, DOWN: 5, LEFT: 6, RIGHT: 7 };
const padHeld = new Set(); // teclas que mantiene el dedo ahora mismo
function padKey(name, down) {
  if (!(name in TOUCH)) return;
  press(TOUCH[name], down);
  if (down) padHeld.add(name); else padHeld.delete(name);
}
function releasePad() { [...padHeld].forEach((k) => padKey(k, false)); document.querySelectorAll(".pbtn.down").forEach((b) => b.classList.remove("down")); }
const buzz = () => { try { navigator.vibrate && navigator.vibrate(8); } catch {} };

document.querySelectorAll(".pbtn").forEach((b) => {
  const k = b.dataset.k;
  b.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    unlockAudio();
    b.setPointerCapture(e.pointerId);
    b.classList.add("down");
    buzz();
    if (k === "TURBO") return setBoost(!boost);
    padKey(k, true);
  });
  const up = () => { b.classList.remove("down"); if (k !== "TURBO") padKey(k, false); };
  b.addEventListener("pointerup", up);
  b.addEventListener("pointercancel", up);
});

// La cruceta es una sola zona: según dónde esté el dedo se activan una o dos direcciones (diagonales),
// y se puede deslizar de una a otra sin levantarlo.
const dpad = $("dpad");
let dpadPointer = null;
function dpadUpdate(e) {
  const r = dpad.getBoundingClientRect();
  const dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5;
  const dead = 0.12;
  const want = { LEFT: dx < -dead, RIGHT: dx > dead, UP: dy < -dead, DOWN: dy > dead };
  for (const d of ["LEFT", "RIGHT", "UP", "DOWN"]) {
    if (want[d] !== padHeld.has(d)) padKey(d, want[d]);
    dpad.classList.toggle(d.toLowerCase(), want[d]);
  }
}
function dpadRelease() {
  dpadPointer = null;
  for (const d of ["LEFT", "RIGHT", "UP", "DOWN"]) { padKey(d, false); dpad.classList.remove(d.toLowerCase()); }
}
dpad.addEventListener("pointerdown", (e) => { e.preventDefault(); unlockAudio(); dpadPointer = e.pointerId; dpad.setPointerCapture(e.pointerId); buzz(); dpadUpdate(e); });
dpad.addEventListener("pointermove", (e) => { if (e.pointerId === dpadPointer) dpadUpdate(e); });
dpad.addEventListener("pointerup", dpadRelease);
dpad.addEventListener("pointercancel", dpadRelease);
$("pad").addEventListener("contextmenu", (e) => e.preventDefault());
$("pad").addEventListener("selectstart", (e) => e.preventDefault());
$("pad").addEventListener("touchstart", (e) => e.preventDefault(), { passive: false }); // sin scroll, zoom ni selección al jugar
// si se pierde el foco con un dedo apoyado, nunca llegará el "soltar": se sueltan todas aquí
window.addEventListener("blur", () => { dpadRelease(); releasePad(); });
document.addEventListener("visibilitychange", () => { if (document.hidden) { dpadRelease(); releasePad(); } });

// Una sola función decide si el juego corre: ni menú abierto ni ventana oculta/minimizada.
let menuOpen = false;
function syncRun() {
  const label = $("menu").querySelector(".menu-head small");
  if (!ejs) return void (label.textContent = t("paused"));
  const shouldRun = !menuOpen && !document.hidden;
  if (shouldRun) { unlockAudio(); ejs.play(); } else ejs.pause();
  label.textContent = shouldRun ? t("playing") : t("paused");
}
function openMenu() {
  menuOpen = true;
  releaseKeys();
  $("menu").hidden = false;
  $("menutitle").textContent = romName || "OpenEmuLingo";
  syncRun();
  refreshStateInfo();
  refreshBios();
  refreshPerf();
}
function closeMenu() {
  menuOpen = false;
  $("menu").hidden = true;
  syncRun();
  if (document.activeElement) document.activeElement.blur(); // so Enter (Start) cannot re-press a menu button
}
$("menubtn").addEventListener("click", () => (menuOpen ? closeMenu() : openMenu()));
$("resume").addEventListener("click", closeMenu);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) flushSaves();
  syncRun();
});
window.addEventListener("keydown", (e) => { if (e.key === "Escape" && menuOpen) closeMenu(); });

// ---------- Loading a game ----------
// Which console a file is for: its ending decides when only one console uses it (.gba, .z64, .chd ...). For a .zip
// it is the endings of the files inside. If that does not settle it, the console chosen in the menu is used.
async function consoleFor(file) {
  const names = /\.zip$/i.test(file.name) ? await zipNames(file).catch(() => []) : [file.name];
  const endings = names.map((name) => name.split(".").pop().toLowerCase());
  const users = Object.keys(CONSOLES).filter((id) => endings.some((ending) => CONSOLES[id].files.includes(ending)));
  return users.length === 1 ? users[0] : prefs.console;
}

// The names of the files inside a .zip. A zip ends with a list of what it holds; only that list is read, nothing
// is unpacked here (the emulator does that).
async function zipNames(file) {
  const tail = new DataView(await file.slice(Math.max(0, file.size - 66000)).arrayBuffer());
  let end = tail.byteLength - 22;
  while (end >= 0 && tail.getUint32(end, true) !== 0x06054b50) end--; // the mark that starts the "end of list" record
  if (end < 0) return [];
  const count = tail.getUint16(end + 10, true);
  const start = tail.getUint32(end + 16, true);
  const list = new DataView(await file.slice(start, start + tail.getUint32(end + 12, true)).arrayBuffer());
  const names = [];
  for (let at = 0; names.length < count && at + 46 <= list.byteLength && list.getUint32(at, true) === 0x02014b50;) {
    const nameLength = list.getUint16(at + 28, true);
    names.push(new TextDecoder().decode(new Uint8Array(list.buffer, at + 46, nameLength)));
    at += 46 + nameLength + list.getUint16(at + 30, true) + list.getUint16(at + 32, true); // on to the next entry
  }
  return names;
}

// Checks that setup.js has been run, then puts a fresh player.html frame in the screen box. player.html reads what
// to run from OEL_BOOT and calls onStart once the game is on screen.
async function bootGame(file) {
  const id = await consoleFor(file);
  if (id !== prefs.console) setPref("console", id); // the menu follows the game
  const cons = CONSOLES[id];
  if (/\.cue$/i.test(file.name)) return setStatus(t("cueFile"), true);
  if (cons.bios && file.size === cons.bios.bytes) return setStatus(t("biosAsGame", { console: cons.short }), true);
  const present = await Promise.all(["ejs/loader.js", "ejs/cores/reports/" + cons.core + ".json"]
    .map((url) => fetch(url, { method: "HEAD" }).then((r) => r.ok, () => false)));
  if (present.includes(false)) return showHelp("emulator_missing", cons.name, () => bootGame(file));
  const bios = cons.bios ? await idb("readonly", (st) => st.get("bios:" + id)).catch(() => null) : null;
  await flushSaves(); // let the game that is running store its in-game save before its frame goes away
  if (frame) frame.remove();
  ejs = null;
  playing = null;
  renderKeys();
  fps = 0;
  fastOn = false;
  keysHeld.clear();
  padHeld.clear();
  romName = file.name;
  romId = await fingerprint(file);
  $("empty").style.display = "none";
  setStatus(t("starting", { name: romName }));
  const boosted = prefs.fast && !!cons.faster; // this console's speed boost is switched on
  const mine = (frame = document.createElement("iframe"));
  frame.title = romName;
  frame.tabIndex = -1;
  window.OEL_BOOT = {
    core: cons.core,
    file,
    bios: bios && { name: cons.bios.as, data: bios.data },
    pad: PAD_LAYOUT,
    keepPicture: !!cons.screen, // see captureScreen()
    options: boosted ? cons.faster : null,
    volume: prefs.sound ? 1 : 0,
    language: prefs.ui === "es" ? "es-ES" : "en-US",
    onStart(emulator) {
      if (frame !== mine) return; // another game was loaded in the meantime
      ejs = emulator;
      playing = cons;
      renderKeys();
      setStatus(t("playingRom", { name: romName }) + (cons.bios ? " · " + t(bios ? "biosOwn" : "biosBuiltin") : "") + (boosted ? " · " + t("fastTag") : ""));
      applyPrefs(); // volume and speed
      closeMenu(); // closes the menu if it was open and starts the game through syncRun()
    },
  };
  frame.src = "player.html";
  $("screen").replaceChildren(frame);
  // When a game cannot start, EmulatorJS writes its own message inside the frame; say so in the status line too.
  const watch = setInterval(() => {
    if (frame !== mine || ejs) return clearInterval(watch);
    const emulator = mine.contentWindow && mine.contentWindow.EJS_emulator;
    if (emulator && emulator.failedToStart) { clearInterval(watch); setStatus(t("startFail", { name: romName, console: cons.name }), true); }
  }, 500);
}
$("rom").addEventListener("change", (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (file) bootGame(file);
});

// ---------- In-game saves (the game's own save file) ----------
// The emulator keeps the save file in this browser (IndexedDB), under the ROM's file name. It only writes the file
// when asked, so we ask every 2 seconds (it takes about 0.2 ms), when the tab is hidden and before the game's frame
// is replaced. A save made in the game is therefore safe about 2 seconds later.
// (EmulatorJS's own save-on-close is switched off in player.html because it erases saves; see the note there.)
function flushSaves() {
  return new Promise((done) => {
    if (!ejs) return done();
    setTimeout(done, 1500); // never wait longer than this
    try {
      ejs.gameManager.saveSaveFiles();
      ejs.gameManager.FS.syncfs(false, done);
    } catch { done(); }
  });
}
setInterval(() => {
  try { if (ejs) ejs.gameManager.saveSaveFiles(); } catch {}
}, 2000);

// El juego lee su guardado al arrancar, así que un .sav cargado en caliente no se vería: se escribe el archivo,
// se le pide al emulador que lo relea y se reinicia el juego.
$("sav").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  if (!ejs) return setStatus(t("needRomThenSave"), true);
  const gm = ejs.gameManager;
  const savePath = gm.getSaveFilePath();
  if (!savePath) return setStatus(t("noSavePath"), true);
  gm.writeFile(savePath, new Uint8Array(await file.arrayBuffer()));
  gm.loadSaveFiles();
  gm.restart();
  setStatus(t("savLoaded", { name: romName }));
  closeMenu();
});

$("dlsave").addEventListener("click", () => {
  if (!ejs) return setStatus(t("needRom"), true);
  const data = ejs.gameManager.getSaveFile(); // this also asks the emulator to write the file first
  if (!data) return setStatus(t("noSramYet"), true);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data]));
  a.download = romName.replace(/\.[^.]+$/, "") + "." + playing.save;
  a.click();
});

// ---------- Save states (instantáneas completas, como el Save de Emulingo) ----------
// Se guardan en IndexedDB (aguanta cientos de KB por estado, localStorage no).
// Solo la ranura "manual" (botón Save / Ctrl+S): nada se guarda ni se carga solo.
let romId = "";
// identifica el juego: tamaño + muestreo de bytes (distingue parches y versiones)
// Cartridge games are read whole. A disc can be hundreds of MB, so only its first 64 MB are looked at.
async function fingerprint(file) {
  const v = new Uint8Array(await file.slice(0, 64 * 1024 * 1024).arrayBuffer());
  let h = 2166136261 ^ file.size;
  for (let i = 0; i < v.length; i += 4093) h = Math.imul(h ^ v[i], 16777619) >>> 0;
  return file.size.toString(36) + "-" + h.toString(36);
}
const stateDB = new Promise((res, rej) => {
  const r = indexedDB.open("gba-translator", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("states");
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
});
const idb = (mode, fn) => stateDB.then((db) => new Promise((res, rej) => {
  const tx = db.transaction("states", mode);
  const req = fn(tx.objectStore("states"));
  tx.oncomplete = () => res(req.result);
  tx.onerror = tx.onabort = () => rej(tx.error);
}));
// ":ejs:" keeps these apart from states saved by the previous emulator (gbajs), which EmulatorJS cannot read.
const stateKey = (slot) => romId + ":ejs:" + slot;
const getState = (slot) => idb("readonly", (st) => st.get(stateKey(slot)));
const putState = (slot) => {
  const s = { data: ejs.gameManager.getState(), savedAt: Date.now() };
  return idb("readwrite", (st) => st.put(s, stateKey(slot)));
};
const clock = (t) => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

function applyState(s) {
  try {
    ejs.play(); // the emulator only takes a state in while it is running
    ejs.gameManager.loadState(s.data);
    return true;
  } catch (e) {
    console.error("Could not restore the state:", e);
    return false;
  }
}

async function saveManual() {
  if (!ejs) return setStatus(t("needRom"), true);
  try {
    await putState("manual");
    setStatus(t("stateSaved", { time: clock(Date.now()) }));
  } catch (e) { setStatus(t("stateSaveFail", { err: e.message }), true); }
}

async function loadManual() {
  if (!ejs) return setStatus(t("needRom"), true);
  const s = await getState("manual").catch(() => null);
  if (!s) return setStatus(t("noState"), true);
  if (!applyState(s)) return setStatus(t("stateLoadFail"), true);
  setStatus(t("stateLoaded", { time: clock(s.savedAt) }));
  closeMenu();
}

async function restartGame() {
  if (!ejs) return;
  ejs.gameManager.restart();
  setStatus(t("restarted", { name: romName }));
  closeMenu();
}

async function refreshStateInfo() {
  const el = $("stateinfo");
  if (!ejs) return (el.textContent = "");
  const m = await getState("manual").catch(() => null);
  el.textContent = m ? "(" + clock(m.savedAt) + ")" : t("noStates");
}

$("savestate").addEventListener("click", saveManual);
$("loadstate").addEventListener("click", loadManual);
$("menusave").addEventListener("click", async () => { await saveManual(); refreshStateInfo(); });
$("menuload").addEventListener("click", loadManual);
$("restart").addEventListener("click", restartGame);

// ---------- BIOS file (PlayStation) ----------
// A BIOS is the console's own start-up program. You supply the file, copied from your own console. It is kept in
// this browser only (in the same storage as the save states) and handed to the emulator each time a game of that
// console starts. Without one, the emulator uses a built-in substitute that runs many games but not all.
async function refreshBios() {
  const cons = CONSOLES[prefs.console];
  if (!cons.bios) return;
  const kept = await idb("readonly", (st) => st.get("bios:" + prefs.console)).catch(() => null);
  $("biosname").textContent = cons.short + " BIOS";
  $("biosinfo").textContent = "(" + (kept ? kept.name : t("biosNone")) + ")";
  $("biosdel").hidden = !kept;
}
$("biosfile").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  const cons = CONSOLES[prefs.console];
  if (!file || !cons.bios) return;
  if (file.size !== cons.bios.bytes) return setStatus(t("biosBad", { console: cons.name, kb: cons.bios.bytes / 1024 }), true);
  const kept = { name: file.name, data: await file.arrayBuffer() };
  await idb("readwrite", (st) => st.put(kept, "bios:" + prefs.console));
  setStatus(t("biosSaved", { console: cons.name }));
  refreshBios();
});
$("biosdel").addEventListener("click", async () => {
  await idb("readwrite", (st) => st.delete("bios:" + prefs.console));
  setStatus(t("biosRemoved"));
  refreshBios();
});

// ---------- Captura ----------
// Asks the emulator for a picture of the game and gets it ready for the model to read.
//   GBA and PS1 give the console's own small picture (240×160 on a GBA). It is enlarged by a whole number without
//   smoothing, so every game pixel stays a sharp square.
//   PS1 games sometimes use pictures whose pixels are not square (512×240 still fills a 4:3 TV). Those are
//   brought to the shape the console shows, so letters are not stretched.
//   N64 pictures are drawn by the graphics card, and the emulator's own screenshot comes back black for those.
//   So the picture is copied from the screen, as large as it is shown there (player.html asks the browser to
//   keep it). The black bars beside it are cut off, and a very large picture is shrunk to 1024 wide.
async function captureScreen() {
  let shot;
  let shape = ejs.gameManager.getVideoDimensions("aspect"); // width ÷ height of the picture on a TV
  if (playing.screen) {
    const canvas = ejs.canvas; // what the emulator draws on, inside the game frame
    shape = shape || 4 / 3;
    const w = Math.min(canvas.width, Math.round(canvas.height * shape));
    const h = Math.min(canvas.height, Math.round(canvas.width / shape));
    shot = await createImageBitmap(canvas, Math.round((canvas.width - w) / 2), Math.round((canvas.height - h) / 2), w, h);
  } else {
    if (ejs.paused) ejs.play(); // the emulator only delivers a screenshot while it is running
    const png = await Promise.race([ejs.gameManager.screenshot(), sleep(3000)]);
    syncRun(); // back to paused if the menu is open
    if (!png) throw new Error(t("captureFail"));
    shot = await createImageBitmap(new Blob([png], { type: "image/png" }));
    shape = shape || shot.width / shot.height;
  }
  const squarePixels = Math.abs(shot.width / shot.height / shape - 1) < 0.03;
  const out = document.createElement("canvas");
  if (squarePixels) {
    const scale = Math.max(1, Math.round(720 / shot.width));
    out.width = shot.width * scale;
    out.height = shot.height * scale;
  } else {
    out.height = shot.height * Math.max(1, Math.round(480 / shot.height));
    out.width = Math.round(out.height * shape);
  }
  if (out.width > 1024) {
    out.height = Math.round(out.height * 1024 / out.width);
    out.width = 1024;
  }
  const ctx = out.getContext("2d");
  ctx.imageSmoothingEnabled = out.width % shot.width !== 0 || out.height % shot.height !== 0; // only when not a whole multiple
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(shot, 0, 0, out.width, out.height);
  return out.toDataURL("image/png");
}

// ---------- API base: same origin when served by server.js; localhost:3000 when hosted on GitHub Pages ----------
// Override with ?api=http://host:port (saved in localStorage); ?api= (empty) clears it.
const API = (() => {
  try {
    const q = new URLSearchParams(location.search).get("api");
    if (q !== null) { q ? localStorage.setItem("gbat-api", q) : localStorage.removeItem("gbat-api"); }
    const saved = localStorage.getItem("gbat-api");
    if (saved) return saved.replace(/\/+$/, "");
  } catch {}
  return location.hostname.endsWith(".github.io") ? "http://localhost:3000" : "";
})();

// ---------- Cliente de /api/translate ----------
class TranslationError extends Error {
  constructor(msg, retryable = false, code = null, model = null) {
    super(msg);
    this.retryable = retryable;
    this.code = code; // "server_down" | "ollama_down" | "model_missing" | null
    this.model = model;
  }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()));

function post(imageBase64, requestId, src, dst) {
  return fetch(API + "/api/translate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ imageBase64, requestId, sourceLanguage: src, targetLanguage: dst, learn: prefs.learn, console: playing ? playing.name : "" }),
  });
}

async function translateImage(imageBase64, src, dst) {
  const requestId = uid();
  let r;
  try {
    r = await post(imageBase64, requestId, src, dst);
  } catch {
    await sleep(750); // un reintento si falla la red
    try { r = await post(imageBase64, requestId, src, dst); }
    catch { throw new TranslationError(t("noServer", { url: API || location.origin }), true, "server_down"); }
  }
  if (r.status >= 500) { await sleep(750); r = await post(imageBase64, requestId, src, dst); }
  for (let i = 0; r.status === 409 && i < 4; i++) { await sleep(750); r = await post(imageBase64, requestId, src, dst); }

  if (r.status === 429) throw new TranslationError(t("tooFast"), true);
  if (!r.ok) {
    const j = await r.json().catch(() => ({}));
    throw new TranslationError(t("transFail", { status: r.status, err: j.error || "" }), r.status >= 500, j.code || null, j.model || null);
  }
  const data = await r.json().catch(() => null);
  if (!data) throw new TranslationError(t("badResp"), true);
  if (!data.original && !data.translation) throw new TranslationError(t("noText"));
  return data;
}

// ---------- UI ----------
function setStatus(msg, isErr = false) {
  $("status").textContent = msg;
  $("status").className = isErr ? "err" : "";
}

// ---------- Entradas con paginador, tarjetas de aprendizaje, panel de palabra y vocabulario ----------
// Todo el texto del modelo entra con textContent (nunca innerHTML).
const loadJSON = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
let entries = loadJSON("gbat-entries", []); // { at, src, dst, data }
let cur = entries.length - 1;
let vocab = loadJSON("gbat-vocab", []); // { term, meaning, reading, partOfSpeech, example, exampleTr, lang }
function persist() {
  try {
    localStorage.setItem("gbat-entries", JSON.stringify(entries));
    localStorage.setItem("gbat-vocab", JSON.stringify(vocab));
  } catch { /* cuota llena: seguimos sin persistir */ }
}
// Iconos que no son texto (▼ de "continuar", ♥, ♪, flechas...). El servidor ya los filtra, pero esto limpia también
// lo guardado antes y lo que se pronuncia: sin ello la voz dice "triángulo apuntando hacia abajo".
const SYMBOLS = /[\p{So}\p{Cf}\uFE0F\u2190-\u21FF]/gu;
const stripSymbols = (v) => String(v ?? "").replace(SYMBOLS, "").replace(/\s{2,}/g, " ").trim();
const hasText = (v) => /[\p{L}\p{N}]/u.test(v);
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

// -- vocabulario
const vkey = (t) => String(t).trim().toLowerCase();
const isSaved = (t) => vocab.some((v) => vkey(v.term) === vkey(t));
function toggleVocab(item) {
  const i = vocab.findIndex((v) => vkey(v.term) === vkey(item.term));
  if (i >= 0) vocab.splice(i, 1);
  else vocab.unshift({ ...item, at: Date.now() });
  persist();
  renderVocab();
  return i < 0; // true = quedó guardada
}
function renderVocab() {
  $("vocabn").textContent = vocab.length;
  const list = $("vocablist");
  list.replaceChildren();
  if (!vocab.length) list.append(el("p", "empty", t("vocabEmpty")));
  for (const v of vocab) {
    const row = el("div", "vitem");
    const main = el("div", "vmain");
    main.append(el("b", null, v.term));
    if (v.reading) main.append(el("span", "rd", " " + v.reading));
    main.append(el("div", "vm", v.meaning || ""));
    if (v.example) main.append(el("div", "vex", "“" + v.example + "”"));
    const x = el("button", "x", "×");
    x.title = t("remove");
    x.addEventListener("click", () => toggleVocab(v));
    row.append(main, x);
    list.append(row);
  }
}
// Exporta tabulado (frente / reverso): en Anki, Archivo → Importar.
$("vocabcsv").addEventListener("click", () => {
  if (!vocab.length) return setStatus(t("noWordsSaved"), true);
  const f = (s) => String(s || "").replace(/[\t\r\n]+/g, " ").trim();
  const lines = vocab.map((v) => [f(v.term + (v.reading ? " (" + v.reading + ")" : "")), f(v.meaning + (v.partOfSpeech ? " [" + v.partOfSpeech + "]" : "") + (v.example ? " — " + v.example + (v.exampleTr ? " = " + v.exampleTr : "") : ""))].join("\t"));
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" }));
  a.download = "vocabulary-anki.txt";
  a.click();
});
$("vocabclear").addEventListener("click", () => {
  if (vocab.length && confirm(t("confirmClear"))) { vocab = []; persist(); renderVocab(); }
});

// -- pronunciación (síntesis de voz del navegador)
function say(text, langName) {
  text = stripSymbols(text);
  if (!window.speechSynthesis || !text) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  // el modelo devuelve nombres como "English" o "japanese": se compara sin distinguir mayúsculas.
  // Si no se reconoce el idioma no se fuerza ninguno y el navegador elige su voz por defecto.
  const key = Object.keys(VOICE_LANG).find((k) => k.toLowerCase() === String(langName || "").trim().toLowerCase());
  if (key) u.lang = VOICE_LANG[key];
  speechSynthesis.speak(u);
}

// -- panel con el detalle de una palabra (significado, otros usos y ejemplos)
let wordReq = 0;
const wordCache = new Map();
function closeWord() {
  wordReq++;
  $("wordpanel").hidden = true;
  document.querySelectorAll(".w.sel").forEach((b) => b.classList.remove("sel"));
}
async function fetchWord(word, r, e) {
  const sourceLanguage = e.src === "auto" ? e.data.detectedLanguage || "auto" : e.src;
  const key = [word, r.original, sourceLanguage, e.dst].join("|");
  if (wordCache.has(key)) return wordCache.get(key);
  const res = await fetch(API + "/api/word", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ word, sentence: r.original, translation: r.translation, sourceLanguage, targetLanguage: e.dst }),
  }).catch(() => { throw new Error(t("noServer", { url: API || location.origin })); });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.error || t("wordFail", { status: res.status }));
  wordCache.set(key, j);
  return j;
}
async function openWord(word, r, e, btn) {
  const panel = $("wordpanel");
  const id = ++wordReq;
  document.querySelectorAll(".w.sel").forEach((b) => b.classList.remove("sel"));
  if (btn) btn.classList.add("sel");
  panel.hidden = false;
  panel.replaceChildren();
  const lang = e.src === "auto" ? e.data.detectedLanguage : e.src;
  const head = el("div", "wp-head");
  const listen = el("button", "ico", "🔊");
  listen.title = t("listen");
  listen.addEventListener("click", () => say(word, lang));
  const close = el("button", "ico", "×");
  close.title = t("close");
  close.addEventListener("click", closeWord);
  head.append(el("b", "wp-word", word), listen, close);
  const body = el("div", "wp-body", t("lookingUp"));
  panel.append(head, body);
  try {
    const d = await fetchWord(word, r, e);
    if (id !== wordReq) return; // el usuario ya tocó otra palabra
    body.replaceChildren();
    const meta = [d.reading, d.partOfSpeech].filter(Boolean).join(" · ");
    if (meta) body.append(el("div", "wp-meta", meta));
    if (d.meaning) body.append(el("div", "wp-meaning", d.meaning));
    if (d.otherMeanings) body.append(el("div", "wp-other", t("also") + d.otherMeanings));
    if (d.examples.length) {
      body.append(el("div", "wp-h", t("examples")));
      for (const ex of d.examples) {
        const row = el("div", "wp-ex");
        const line = el("div", "wp-ext", ex.text);
        line.title = t("clickListen");
        line.addEventListener("click", () => say(ex.text, lang));
        row.append(line);
        if (ex.translation) row.append(el("div", "wp-exm", ex.translation));
        body.append(row);
      }
    }
    if (d.note) body.append(el("div", "note", "💡 " + d.note));
    const item = { term: word, meaning: d.meaning, reading: d.reading, partOfSpeech: d.partOfSpeech, example: d.examples[0]?.text || r.original, exampleTr: d.examples[0]?.translation || r.translation, lang };
    const save = el("button", "btn save", isSaved(word) ? t("saved") : t("saveVocab"));
    save.addEventListener("click", () => { save.textContent = toggleVocab(item) ? t("saved") : t("saveVocab"); });
    body.append(save);
  } catch (err) {
    if (id !== wordReq) return;
    body.className = "wp-body err";
    body.textContent = err.message;
  }
}

// -- tarjeta de una región (speaker + original con glosas + traducción + nota + palabras clave)
function card(r, speaker, e) {
  const c = el("div", "region " + r.kind);
  if (speaker) {
    const s = el("div", "speaker");
    s.append(el("b", null, "👤 " + speaker.original), el("span", null, " " + speaker.translation));
    c.append(s);
  }
  const o = el("div", "o");
  const words = (r.words || []).filter((w) => hasText(w.w)); // un icono suelto no es una palabra
  if (words.length) {
    for (const w of words) {
      const b = el("button", "w");
      b.type = "button";
      if (prefs.gloss) b.append(el("span", "g", w.g || "\u00a0"));
      b.append(el("span", "wt", w.w));
      if (w.r) b.append(el("span", "rd", w.r));
      b.title = t("wordTip");
      b.addEventListener("click", () => openWord(w.w, r, e, b));
      o.append(b);
    }
  } else {
    o.textContent = stripSymbols(r.original);
  }
  c.append(o, el("div", "t", stripSymbols(r.translation)));
  if (r.note) c.append(el("div", "note", "💡 " + r.note));
  if (r.vocab && r.vocab.length) {
    const chips = el("div", "chips");
    for (const v of r.vocab.filter((v) => hasText(v.term))) {
      const b = el("button", "chip" + (isSaved(v.term) ? " on" : ""), (isSaved(v.term) ? "✓ " : "+ ") + v.term);
      b.type = "button";
      b.title = [v.reading, v.partOfSpeech, v.meaning].filter(Boolean).join(" · ");
      const lang = e.src === "auto" ? e.data.detectedLanguage : e.src;
      b.addEventListener("click", () => {
        const on = toggleVocab({ term: v.term, meaning: v.meaning, reading: v.reading, partOfSpeech: v.partOfSpeech, example: r.original, exampleTr: r.translation, lang });
        b.textContent = (on ? "✓ " : "+ ") + v.term;
        b.classList.toggle("on", on);
      });
      chips.append(b);
    }
    c.append(chips);
  }
  return c;
}

function renderEntry() {
  const out = $("out");
  out.replaceChildren();
  closeWord();
  $("pager").hidden = !entries.length;
  if (!entries.length) return;
  cur = Math.max(0, Math.min(cur, entries.length - 1));
  $("ppos").textContent = cur + 1 + " / " + entries.length;
  $("pfirst").disabled = $("pprev").disabled = cur === 0;
  $("pnext").disabled = $("plast").disabled = cur === entries.length - 1;
  const e = entries[cur];
  const d = e.data;
  const regions = d.regions && d.regions.length ? d.regions : [{ kind: "dialogue", original: d.original, translation: d.translation }];
  let speaker = null;
  for (const r of regions) {
    if (r.kind === "speaker") {
      if (speaker) out.append(card(speaker, null, e)); // dos nombres seguidos: el primero va solo
      speaker = r;
      continue;
    }
    out.append(card(r, speaker, e));
    speaker = null;
  }
  if (speaker) out.append(card(speaker, null, e));
  const row = el("div", "actions");
  const del = el("button", "ico", "🗑");
  del.title = t("delTitle");
  del.addEventListener("click", () => { entries.splice(cur, 1); cur = Math.min(cur, entries.length - 1); persist(); renderEntry(); });
  row.append(del);
  out.append(row);
}
function addEntry(data, src, dst) {
  entries.push({ at: Date.now(), src, dst, data });
  if (entries.length > 50) entries.shift();
  cur = entries.length - 1;
  persist();
  renderEntry();
}
$("pfirst").addEventListener("click", () => { cur = 0; renderEntry(); });
$("pprev").addEventListener("click", () => { cur--; renderEntry(); });
$("pnext").addEventListener("click", () => { cur++; renderEntry(); });
$("plast").addEventListener("click", () => { cur = entries.length - 1; renderEntry(); });
$("pclear").addEventListener("click", () => {
  if (entries.length && confirm(t("confirmDeleteAll", { n: entries.length }))) { entries = []; cur = -1; persist(); renderEntry(); setStatus(t("ready")); }
});

let busy = false;
async function doTranslate() {
  if (busy) return;
  if (!ejs) return setStatus(t("needRom"), true);
  busy = true;
  $("translate").disabled = true;
  setStatus(t("translating"));
  try {
    const img = await captureScreen(); // se captura al instante, el juego sigue corriendo
    const data = await translateImage(img, $("src").value, $("dst").value);
    addEntry(data, $("src").value, $("dst").value);
    speak(data);
    setStatus(t("done", { lang: data.detectedLanguage || "?", pct: Math.round(data.confidence * 100) }));
  } catch (e) {
    setStatus(e.message, true);
    if (["server_down", "ollama_down", "model_missing"].includes(e.code)) showHelp(e.code, e.model);
  } finally {
    busy = false;
    $("translate").disabled = false;
  }
}

// ---------- Ayuda cuando el servidor / Ollama / el modelo no responden ----------
const DEFAULT_MODEL = "gemma4:e4b";
function helpStep(text, { cmd, link, note } = {}) {
  const li = el("li", "", text);
  if (link) { const a = el("a", "link", link.label); a.href = link.href; a.target = "_blank"; a.rel = "noopener"; li.append(document.createElement("br"), a); }
  if (cmd) {
    const row = el("div", "cmd");
    const code = el("code", "", cmd);
    const b = el("button", "copy", t("copy"));
    b.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(cmd); b.textContent = t("copied"); setTimeout(() => (b.textContent = t("copy")), 1500); } catch {}
    });
    row.append(code, b);
    li.append(row);
  }
  if (note) li.append(el("small", "", note));
  return li;
}
let helpRetry = doTranslate; // what the "Try again" button does
function showHelp(kind, model, retry = doTranslate) { // for "emulator_missing", model is the console's name instead
  helpRetry = retry;
  releaseKeys();
  model = model || DEFAULT_MODEL;
  const steps = $("helpsteps");
  steps.replaceChildren();
  const pull = { cmd: "ollama pull " + model };
  if (kind === "server_down") {
    $("helptitle").textContent = t("helpServerTitle");
    $("helpintro").textContent = t("helpServerIntro");
    steps.append(
      helpStep(t("stepInstall"), { link: { href: "https://ollama.com/download", label: t("stepInstallBtn") } }),
      helpStep(t("stepPull"), pull),
      helpStep(t("stepServe"), { cmd: "node server.js", note: t("stepServeNote", { url: API || location.origin }) }),
    );
  } else if (kind === "ollama_down") {
    $("helptitle").textContent = t("helpOllamaTitle");
    $("helpintro").textContent = t("helpOllamaIntro");
    steps.append(
      helpStep(t("stepStartOllama"), { cmd: "ollama serve", note: t("stepStartNote") }),
      helpStep(t("stepPull"), pull),
    );
  } else if (kind === "emulator_missing") {
    $("helptitle").textContent = t("helpEmuTitle", { console: model });
    $("helpintro").textContent = t("helpEmuIntro");
    steps.append(helpStep(t("stepSetup"), { cmd: "node setup.js", note: t("stepSetupNote") }));
  } else {
    $("helptitle").textContent = t("helpModelTitle");
    $("helpintro").textContent = t("helpModelIntro");
    steps.append(helpStep(t("stepPull"), pull));
  }
  steps.append(helpStep(t("stepRetry")));
  $("help").hidden = false;
  $("helpretry").focus();
}
const closeHelp = () => { $("help").hidden = true; };
$("helpclose").addEventListener("click", closeHelp);
$("helpretry").addEventListener("click", () => { closeHelp(); helpRetry(); });
$("help").addEventListener("click", (e) => { if (e.target === $("help")) closeHelp(); });

// Voz automática: lee con la síntesis de voz del navegador (ver speak()).
const VOICE_LANG = { Spanish: "es-ES", English: "en-US", French: "fr-FR", German: "de-DE", Italian: "it-IT", Portuguese: "pt-PT", Japanese: "ja-JP", Korean: "ko-KR", Chinese: "zh-CN" };
// Lee el texto ORIGINAL del juego, con la voz del idioma de entrada (no el de la traducción): sirve para
// oír cómo suena lo que estás aprendiendo. Con "De: Auto" se usa el idioma que detectó el modelo.
function speak(data) {
  if (!prefs.voice || !window.speechSynthesis) return;
  const regions = data.regions && data.regions.length ? data.regions : [data];
  const text = regions.filter((r) => r.kind !== "speaker").map((r) => r.original).filter(Boolean).join(". ");
  if (!text) return;
  const src = $("src").value;
  say(text, src === "auto" ? data.detectedLanguage : src);
}

$("translate").addEventListener("click", doTranslate);
window.addEventListener("keydown", (e) => {
  const typing = /SELECT|INPUT|TEXTAREA/.test(e.target.tagName);
  if (!$("help").hidden) { if (e.key === "Escape") closeHelp(); return; } // con el modal abierto no se juega ni se traduce
  if (e.code === "Space" && !typing && !menuOpen) {
    e.preventDefault();
    doTranslate();
  } else if ((e.ctrlKey || e.metaKey) && e.code === "KeyS") {
    e.preventDefault(); // evita el "Guardar página" del navegador
    saveManual();
  } else if ((e.ctrlKey || e.metaKey) && e.code === "KeyL") {
    e.preventDefault(); // evita que el navegador salte a la barra de direcciones
    loadManual();
  }
});

applyI18n();
// restaura los idiomas De / A elegidos en visitas anteriores (si siguen existiendo en la lista)
for (const k of ["src", "dst"]) if ([...$(k).options].some((o) => o.value === prefs[k])) $(k).value = prefs[k];
setStatus(t("ready"));
renderEntry();
renderVocab();
renderKeys();
refreshBios();
applyPrefs();
