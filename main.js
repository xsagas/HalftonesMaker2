/*
 * HalfTonesMaker2
 * Copyright (C) 2026 Marlon
 * SPDX-License-Identifier: GPL-3.0-only
 */

/**
 * HalfTonesMaker2 - Arranque del panel.
 *
 * Por qué este archivo es "defensivo":
 *  - En UXP el callback `create()` del panel puede ejecutarse antes de que el
 *    DOM esté listo y `show()` no siempre se dispara (sólo una vez por sesión
 *    en varias versiones de Photoshop). Si la inicialización depende sólo de
 *    entrypoints, el panel puede quedar "pintado" pero sin listeners: los
 *    botones no hacen nada y no hay ningún error visible.
 *  - Además, `entrypoints.setup` tiene un timeout de 300 ms por callback, así
 *    que aquí sólo se registran manejadores que no bloquean.
 *
 * Estrategia:
 *  1. Inicializar también en DOMContentLoaded (readyState guard).
 *  2. Reintentar la inicialización con esperas cortas hasta que existan los
 *     controles del panel (initPanel es idempotente).
 *  3. Mostrar el estado real en la cabecera: el badge arranca en "Cargando…"
 *     (ver index.html) y sólo pasa a "Listo" cuando el cableado funcionó.
 *  4. Nunca fallar en silencio y nunca abrir diálogos: los errores se registran
 *     en consola y se muestran en línea, bajo la cabecera del panel.
 */

// Esta primera línea es el diagnóstico más útil: si no aparece en la consola
// de UXP Developer Tool, el archivo ni siquiera se ejecutó.
console.log("[HalfTonesMaker2] main.js cargado");

const { entrypoints } = require("uxp");

const PANEL_KEY = "halftonesMaker2Panel";
const RETRY_DELAYS_MS = [0, 50, 150, 300, 600, 1200];

// Carga tolerante de módulos: si algo falla, queremos poder contarlo en el
// panel en lugar de dejar la UI muerta sin explicación.
let UIController = null;
let DEFAULT_PARAMS = null;
let applyHalftones = null;
let loadError = null;

try {
  ({ UIController, DEFAULT_PARAMS } = require("./modules/uiController.js"));
  ({ applyHalftones } = require("./modules/halftoneEngine.js"));
} catch (error) {
  loadError = error;
  console.error("[HalfTonesMaker2] No se pudieron cargar los módulos del plugin:", error);
}

let uiController = null;
let booted = false;
let busy = false;
let retryCount = 0;
let retryTimer = null;
let fatalReported = false;

/** Cambia el texto del badge de estado aunque no exista el controlador. */
function setBadge(text) {
  const badge = document.getElementById("status-badge");
  if (badge) badge.textContent = text;
}

function getController() {
  if (!uiController && UIController) {
    uiController = new UIController();
  }
  return uiController;
}

/**
 * Pinta un mensaje en línea bajo la cabecera del panel.
 *
 * El plugin NO usa `core.showAlert`: ningún aviso debe abrir una ventana modal
 * que le robe el foco a Photoshop. Esta función escribe directamente en el DOM,
 * así que funciona incluso cuando los módulos no se pudieron cargar.
 *
 * @param {string} text
 */
function setMessageText(text) {
  const box = document.getElementById("status-message");
  if (!box) return;

  const message = text == null ? "" : String(text);
  box.textContent = message;

  if (box.classList) {
    if (message) box.classList.remove("hidden");
    else box.classList.add("hidden");
  }
}

/** Texto legible para cualquier valor lanzado como error. */
function errorText(value) {
  if (!value) return "Error desconocido.";
  if (value.message) return String(value.message);
  return String(value);
}

/** Flujo de "Aplicar Semitonos". */
async function handleApply(params) {
  const ui = getController();
  if (!ui || busy) return;

  if (typeof applyHalftones !== "function") {
    ui.setStatus("Error");
    ui.setMessage("Los módulos del plugin no se cargaron. Recarga el plugin desde UXP Developer Tool.");
    return;
  }

  busy = true;
  ui.clearMessage();
  ui.setProgress(0, "Preparando...");
  ui.setLocked(true, "Aplicando Semitonos...");
  ui.setStatus("Procesando");

  try {
    await applyHalftones(params, (percent, message) => {
      ui.setProgress(percent, message);
    });
    ui.setProgress(100, "Completado");
    ui.setStatus("Completado");
    // Deja visible el 100 % un instante antes de retirar el overlay.
    await new Promise((resolve) => setTimeout(resolve, 350));
  } catch (error) {
    console.error("[HalfTonesMaker2] Error:", error);
    ui.setStatus("Error");
    ui.setMessage(errorText(error) || "Ocurrió un error al aplicar los semitonos.");
  } finally {
    busy = false;
    ui.setLocked(false);
  }
}

/**
 * Intenta cablear el panel con el DOM actual.
 * @returns {boolean} true si los controles quedaron enganchados.
 */
function initPanel() {
  const ui = getController();
  if (!ui) return false;

  try {
    ui.bindEvents({ onApply: handleApply });
  } catch (error) {
    // Normal en `create()`: el DOM puede no tener todavía los controles.
    console.warn("[HalfTonesMaker2] Panel aún no listo:", error.message);
    return false;
  }

  // Los valores por defecto se aplican una sola vez: si el usuario reabre el
  // panel no queremos borrarle lo que había configurado.
  if (!booted) {
    try {
      ui.setParams(DEFAULT_PARAMS);
    } catch (error) {
      console.error("[HalfTonesMaker2] No se pudieron aplicar los valores por defecto:", error);
    }
    booted = true;
    ui.setStatus("Listo");
    console.log("[HalfTonesMaker2] Panel inicializado y listeners enlazados.");
  }

  return true;
}

/** Informa del fallo de carga de módulos una sola vez. */
function reportLoadFailure() {
  if (fatalReported) return;
  fatalReported = true;

  const detail = loadError && loadError.message ? loadError.message : String(loadError);
  console.error("[HalfTonesMaker2] Error de carga irrecuperable:", detail);
  setBadge("Error de carga");
  setMessageText(
    `No se pudieron cargar los módulos del plugin: ${detail}\n\nRevisa la consola de UXP Developer Tool.`
  );
}

/**
 * Inicializa el panel, reintentando si los controles aún no existen.
 * Se puede llamar tantas veces como haga falta (create, show, DOM ready).
 */
function ensureInitialized() {
  if (initPanel()) {
    retryCount = 0;
    if (retryTimer !== null) {
      clearTimeout(retryTimer);
      retryTimer = null;
    }
    return;
  }

  if (loadError) {
    reportLoadFailure();
    return;
  }

  if (retryCount >= RETRY_DELAYS_MS.length) {
    console.error("[HalfTonesMaker2] No se pudo inicializar el panel: faltan controles en el DOM.");
    setBadge("Error de inicio");
    return;
  }

  const delay = RETRY_DELAYS_MS[retryCount];
  retryCount += 1;

  if (retryTimer !== null) clearTimeout(retryTimer);
  retryTimer = setTimeout(() => {
    retryTimer = null;
    ensureInitialized();
  }, delay);
}

/** Ejecuta el callback cuando el DOM ya está disponible. */
function whenDomReady(callback) {
  if (document.readyState === "loading") {
    const onReady = () => {
      document.removeEventListener("DOMContentLoaded", onReady);
      callback();
    };
    document.addEventListener("DOMContentLoaded", onReady);
    return;
  }
  callback();
}

// Diagnóstico global: un error de script debe verse en la cabecera, no quedar
// escondido en la consola.
window.addEventListener("error", (event) => {
  const detail = (event && (event.error || event.message)) || event;
  console.error("[HalfTonesMaker2] Error no controlado:", detail);
  if (uiController) {
    uiController.setStatus("Error");
    uiController.setMessage(errorText(detail));
  } else {
    setBadge("Error de script");
    setMessageText(errorText(detail));
  }
});

window.addEventListener("unhandledrejection", (event) => {
  const detail = event && event.reason;
  console.error("[HalfTonesMaker2] Promesa rechazada:", detail);
  if (uiController) {
    uiController.setStatus("Error");
    uiController.setMessage(errorText(detail));
  } else {
    setBadge("Error de script");
    setMessageText(errorText(detail));
  }
});

// Vía 1: ciclo de vida del panel (según versión de Photoshop puede no llegar).
try {
  entrypoints.setup({
    panels: {
      [PANEL_KEY]: {
        create() {
          ensureInitialized();
        },
        show() {
          // `show` sólo se dispara una vez en algunas versiones: al reabrir el
          // panel forzamos un nuevo intento de cableado.
          retryCount = 0;
          ensureInitialized();
        },
        hide() {},
        destroy() {
          booted = false;
        }
      }
    }
  });
} catch (error) {
  console.error("[HalfTonesMaker2] entrypoints.setup falló:", error);
}

// Vía 2: el propio documento. Es la ruta que sigue funcionando aunque los
// callbacks de entrypoints no se disparen.
whenDomReady(() => {
  ensureInitialized();

  // Vía 3: último recurso, cuando el DOM se reconstruye tarde (restaurar
  // espacio de trabajo, acoplar/desacoplar el panel, cambiar de tema, etc.).
  document.addEventListener("click", () => {
    if (!uiController || !uiController.isBound()) ensureInitialized();
  });
});

// Hook de depuración accesible desde la consola de UXP Developer Tool.
window.ht2Debug = {
  reinit: ensureInitialized,
  get controller() {
    return uiController;
  },
  get booted() {
    return booted;
  },
  get loadError() {
    return loadError;
  }
};
