/*
 * HalfTonesMaker2
 * Copyright (C) 2026 Marlon
 * SPDX-License-Identifier: GPL-3.0-only
 */

/**
 * HalfTonesMaker2 - Controlador de la UI del panel.
 *
 * IMPORTANTE (UXP): Photoshop puede reconstruir el DOM del panel y los ciclos
 * de vida `create`/`show` de los entrypoints no son fiables en todas las
 * versiones (create puede ejecutarse antes de que el DOM esté listo y show
 * sólo se dispara una vez). Por eso este controlador:
 *   - NO cachea referencias a los controles: los resuelve por id en cada uso.
 *   - Reengancha los listeners a los elementos vivos cada vez que se llama a
 *     bindEvents() (idempotente gracias a los WeakSet).
 *   - Usa delegación de eventos a nivel de documento como respaldo, de modo
 *     que un botón recién creado por UXP siga respondiendo.
 */

const DEFAULT_PARAMS = {
  frequency: 35,
  resolution: 300,
  shape: "round",
  angleA: 22.5,
  angleB: 90,
  inputShadow: 10,
  inputMid: 50,
  outputMin: 0,
  outputMax: 200,
  includeFill: true,
  fillColor: {
    red: 11,
    green: 10,
    blue: 10
  }
};

/** Pares [slider, etiqueta numérica] que deben permanecer sincronizados. */
const READOUT_PAIRS = [
  ["frequency-slider", "frequency-value"],
  ["resolution-slider", "resolution-value"],
  ["angle-a-slider", "angle-a-value"],
  ["angle-b-slider", "angle-b-value"],
  ["input-shadow-slider", "input-shadow-value"],
  ["input-mid-slider", "input-mid-value"],
  ["output-min-slider", "output-min-value"],
  ["output-max-slider", "output-max-value"],
  ["color-r-slider", "color-r-value"],
  ["color-g-slider", "color-g-value"],
  ["color-b-slider", "color-b-value"]
];

const COLOR_SLIDER_IDS = ["color-r-slider", "color-g-slider", "color-b-slider"];

const REQUIRED_IDS = [
  "reset-btn",
  "apply-btn",
  "frequency-slider",
  "resolution-slider",
  "shape-picker",
  "include-fill-checkbox"
];

function byId(id) {
  return document.getElementById(id);
}

function setDisabled(el, disabled) {
  if (!el) return;
  try {
    el.disabled = disabled;
  } catch (_) {
    // Algunos widgets UXP sólo reflejan el atributo.
  }
  try {
    if (disabled) el.setAttribute("disabled", "");
    else el.removeAttribute("disabled");
  } catch (_) {
    // Si el elemento no soporta atributos, el estado por propiedad basta.
  }
}

function toggleClass(el, name, on) {
  if (!el || !el.classList) return;
  if (on) el.classList.add(name);
  else el.classList.remove(name);
}

/** Devuelve el id del primer ancestro con id del evento (soporta widgets). */
function getEventId(event) {
  if (!event) return null;

  if (typeof event.composedPath === "function") {
    try {
      const path = event.composedPath();
      for (const node of path) {
        if (node && node.id) return node.id;
        if (node === document) break;
      }
    } catch (_) {
      // composedPath no disponible: se usa el recorrido manual.
    }
  }

  let node = event.target;
  while (node && node !== document) {
    if (node.id) return node.id;
    node = node.parentElement || node.parentNode;
  }
  return null;
}

class UIController {
  constructor() {
    this._buttonListeners = new WeakSet();
    this._sliderListeners = new WeakSet();
    this._handledEvents = new WeakSet();
    this._documentEventsBound = false;
    this._callbacks = {};
  }

  /** ¿Ya se engancharon los listeners de documento? */
  isBound() {
    return this._documentEventsBound;
  }

  /**
   * Verifica que los controles críticos existan en el DOM actual.
   * Lanza un error explícito en lugar de fallar en silencio.
   */
  assertReady() {
    const missing = REQUIRED_IDS.filter((id) => !byId(id));
    if (missing.length > 0) {
      throw new Error(`Faltan controles en el panel: #${missing.join(", #")}`);
    }
  }

  /**
   * Inicializa listeners de sliders, botones y valores por defecto.
   * Es idempotente: puede llamarse en cada create/show del entrypoint.
   * @param {{ onApply: (params: object) => Promise<void>, onReset?: () => void }} callbacks
   */
  bindEvents(callbacks = {}) {
    const onApply = callbacks.onApply;
    const onReset = callbacks.onReset;

    this.assertReady();

    // Los callbacks se guardan para que la delegación use siempre los últimos
    // aunque el panel se reconstruya y se vuelva a llamar a bindEvents().
    this._callbacks = { onApply, onReset };

    // Listeners directos sobre los elementos actuales.
    this._bindButton("reset-btn", () => this.resetToDefaults(onReset));
    this._bindButton("apply-btn", () => this._requestApply(onApply));

    for (const [sliderId] of READOUT_PAIRS) {
      this._bindSlider(sliderId);
    }

    this._bindCheckbox("include-fill-checkbox");

    // Respaldo por delegación: cubre DOM reconstruido y widgets cuyo click
    // no llega al elemento cacheado.
    if (!this._documentEventsBound) {
      this._documentEventsBound = true;

      document.addEventListener("click", (event) => {
        const id = getEventId(event);
        if (id !== "reset-btn" && id !== "apply-btn") return;
        if (!this._consumeEvent(event)) return;

        if (id === "reset-btn") this.resetToDefaults(this._callbacks.onReset);
        else this._requestApply(this._callbacks.onApply);
      });

      document.addEventListener("input", () => this.syncReadouts());
      document.addEventListener("change", () => {
        this.syncReadouts();
        this.syncFillState();
      });
    }

    this.syncReadouts();
    this.syncFillState();
  }

  /**
   * Aplica los valores por defecto y actualiza el estado visible.
   * @param {function} [onReset]
   */
  resetToDefaults(onReset) {
    this.setParams(DEFAULT_PARAMS);
    this.setStatus("Valores restablecidos");
    this.clearMessage();
    if (typeof onReset === "function") onReset();
  }

  _requestApply(onApply) {
    if (typeof onApply !== "function") {
      console.error("[HalfTonesMaker2] No hay manejador onApply registrado.");
      return;
    }
    const params = this.getParams();
    Promise.resolve(onApply(params)).catch((error) => {
      console.error("[HalfTonesMaker2] Error al aplicar:", error);
    });
  }

  _consumeEvent(event) {
    if (!event || typeof event !== "object") return true;
    if (this._handledEvents.has(event)) return false;
    this._handledEvents.add(event);
    return true;
  }

  _bindButton(id, handler) {
    const el = byId(id);
    if (!el || this._buttonListeners.has(el)) return;
    this._buttonListeners.add(el);
    el.addEventListener("click", (event) => {
      if (!this._consumeEvent(event)) return;
      handler();
    });
  }

  _bindSlider(id) {
    const slider = byId(id);
    if (!slider || this._sliderListeners.has(slider)) return;
    this._sliderListeners.add(slider);
    const sync = () => this.syncReadouts();
    slider.addEventListener("input", sync);
    slider.addEventListener("change", sync);
  }

  _bindCheckbox(id) {
    const checkbox = byId(id);
    if (!checkbox || this._buttonListeners.has(checkbox)) return;
    this._buttonListeners.add(checkbox);
    checkbox.addEventListener("change", () => this.syncFillState());
  }

  /** Copia el valor de cada slider a su etiqueta numérica. */
  syncReadouts() {
    for (const [sliderId, readoutId] of READOUTS()) {
      const slider = byId(sliderId);
      const readout = byId(readoutId);
      if (slider && readout) readout.textContent = String(slider.value);
    }
  }

  /** Habilita/deshabilita los sliders RGB según la capa de relleno. */
  syncFillState() {
    const checkbox = byId("include-fill-checkbox");
    const enabled = checkbox ? Boolean(checkbox.checked) : true;
    for (const id of COLOR_SLIDER_IDS) {
      setDisabled(byId(id), !enabled);
    }
  }

  /**
   * Establece los valores en los controles de la UI.
   * @param {object} params
   */
  setParams(params) {
    const p = { ...DEFAULT_PARAMS, ...(params || {}) };
    const fill = { ...DEFAULT_PARAMS.fillColor, ...(p.fillColor || {}) };

    this._setValue("frequency-slider", p.frequency);
    this._setValue("resolution-slider", p.resolution);
    this._setValue("angle-a-slider", p.angleA);
    this._setValue("angle-b-slider", p.angleB);
    this._setValue("input-shadow-slider", p.inputShadow);
    this._setValue("input-mid-slider", p.inputMid);
    this._setValue("output-min-slider", p.outputMin);
    this._setValue("output-max-slider", p.outputMax);
    this._setValue("color-r-slider", fill.red);
    this._setValue("color-g-slider", fill.green);
    this._setValue("color-b-slider", fill.blue);

    const picker = byId("shape-picker");
    if (picker) picker.value = p.shape;

    const checkbox = byId("include-fill-checkbox");
    if (checkbox) checkbox.checked = Boolean(p.includeFill);

    this.syncReadouts();
    this.syncFillState();
  }

  _setValue(id, value) {
    const el = byId(id);
    if (el) el.value = value;
  }

  _readNumber(id, fallback) {
    const el = byId(id);
    const parsed = Number(el ? el.value : NaN);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  /**
   * Lee y normaliza los parámetros actuales del panel (siempre del DOM vivo).
   * @returns {object}
   */
  getParams() {
    const picker = byId("shape-picker");
    const checkbox = byId("include-fill-checkbox");

    return {
      frequency: this._readNumber("frequency-slider", DEFAULT_PARAMS.frequency),
      resolution: this._readNumber("resolution-slider", DEFAULT_PARAMS.resolution),
      shape: (picker && picker.value) || DEFAULT_PARAMS.shape,
      angleA: this._readNumber("angle-a-slider", DEFAULT_PARAMS.angleA),
      angleB: this._readNumber("angle-b-slider", DEFAULT_PARAMS.angleB),
      inputShadow: this._readNumber("input-shadow-slider", DEFAULT_PARAMS.inputShadow),
      inputMid: this._readNumber("input-mid-slider", DEFAULT_PARAMS.inputMid),
      outputMin: this._readNumber("output-min-slider", DEFAULT_PARAMS.outputMin),
      outputMax: this._readNumber("output-max-slider", DEFAULT_PARAMS.outputMax),
      includeFill: checkbox ? Boolean(checkbox.checked) : DEFAULT_PARAMS.includeFill,
      fillColor: {
        red: this._readNumber("color-r-slider", DEFAULT_PARAMS.fillColor.red),
        green: this._readNumber("color-g-slider", DEFAULT_PARAMS.fillColor.green),
        blue: this._readNumber("color-b-slider", DEFAULT_PARAMS.fillColor.blue)
      }
    };
  }

  /**
   * Bloquea o desbloquea la UI durante la ejecución modal.
   * @param {boolean} locked
   * @param {string} [message]
   */
  setLocked(locked, message = "Preparando...") {
    toggleClass(byId("controls-form"), "is-locked", locked);
    toggleClass(document.querySelector(".panel-footer"), "is-locked", locked);

    setDisabled(byId("apply-btn"), locked);
    setDisabled(byId("reset-btn"), locked);

    const overlay = byId("loading-overlay");
    if (overlay) {
      toggleClass(overlay, "hidden", !locked);
      try {
        overlay.setAttribute("aria-hidden", String(!locked));
      } catch (_) {
        // UXP ignora aria-*
      }
    }

    const text = byId("loading-text");
    if (text && message) text.textContent = message;
  }

  /**
   * Actualiza la barra de progreso (0–100 %) y el paso actual.
   * @param {number} percent
   * @param {string} [message]
   */
  setProgress(percent, message) {
    const parsed = Number(percent);
    const value = Number.isFinite(parsed)
      ? Math.max(0, Math.min(100, Math.round(parsed)))
      : 0;

    const fill = byId("progress-fill");
    if (fill) {
      try {
        fill.style.width = `${value}%`;
      } catch (_) {
        // UXP no soporta style en algunos widgets; el porcentaje sigue visible.
      }
      toggleClass(fill, "is-complete", value >= 100);
    }

    const track = byId("progress-track");
    if (track) {
      try {
        track.setAttribute("aria-valuenow", String(value));
      } catch (_) {
        // Atributo informativo.
      }
    }

    const readout = byId("progress-percent");
    if (readout) readout.textContent = `${value}%`;

    if (message) {
      const step = byId("loading-text");
      if (step) step.textContent = message;
    }
  }

  /** Reinicia la barra al 0 %. */
  resetProgress(message = "Preparando...") {
    this.setProgress(0, message);
  }

  /**
   * Actualiza la etiqueta de estado superior.
   * @param {string} text
   */
  setStatus(text) {
    const badge = byId("status-badge");
    if (badge) badge.textContent = text;
  }

  /**
   * Muestra un aviso en línea bajo la cabecera.
   *
   * Sustituye a los diálogos nativos (`core.showAlert`): el plugin nunca debe
   * abrir una ventana modal ni robarle el foco a Photoshop.
   *
   * @param {string} text
   * @param {"error"|"info"} [kind]
   */
  setMessage(text, kind = "error") {
    const box = byId("status-message");
    if (!box) return;

    const message = text == null ? "" : String(text);
    box.textContent = message;
    toggleClass(box, "hidden", message.length === 0);
    toggleClass(box, "is-info", kind === "info");

    try {
      box.setAttribute("role", kind === "error" ? "alert" : "status");
    } catch (_) {
      // UXP ignora role/aria-* en algunos widgets.
    }
  }

  /** Limpia el aviso en línea. */
  clearMessage() {
    this.setMessage("", "info");
  }
}

/** READOUT_PAIRS expuesto como función para evitar mutaciones accidentales. */
function READOUTS() {
  return READOUT_PAIRS;
}

module.exports = {
  UIController,
  DEFAULT_PARAMS
};
