/*
 * HalfTonesMaker2
 * Copyright (C) 2026 Marlon
 * SPDX-License-Identifier: GPL-3.0-only
 */

const photoshop = require("photoshop");
const {
  play,
  getActiveTargetContext,
  selectLayerById,
  duplicateActiveLayer,
  convertActiveLayerToSmartObject
} = require("./layerUtils.js");

/** Espera con promesa (UXP soporta setTimeout). */
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Enum `shape` de Photoshop para cada forma del panel.
 *
 * El valor del `sp-picker` es un identificador de la interfaz y NO siempre
 * coincide con el enum de Action Manager. El caso crítico es "Línea": Photoshop
 * lo graba como `lineClass` (ver resources/descriptores.md). Si se envía un
 * valor que Photoshop no reconoce, el comando `convertMode` abre el diálogo
 * "Pantalla de semitono" para que el usuario complete la configuración, incluso
 * con `dialogOptions: "silent"`. Por eso se traduce siempre antes de enviarlo.
 */
const SHAPE_ENUMS = Object.freeze({
  round: "round",
  diamond: "diamond",
  ellipse: "ellipse",
  line: "lineClass",
  // Alias exacto: el picker también puede enviar el enum ya traducido.
  lineclass: "lineClass",
  square: "square",
  cross: "cross"
});

/** Orden de búsqueda por etiqueta; "lineClass" antes que "line". */
const SHAPE_ALIASES = ["lineclass", "ellipse", "diamond", "square", "cross", "round", "line"];

/**
 * Traduce la forma elegida en el panel al enum que espera Photoshop.
 * Acepta tanto el identificador de la UI (`line`) como el enum exacto
 * (`lineClass`) o una etiqueta como "Línea (Line)". Si no se reconoce se usa
 * "round" para no abrir nunca el diálogo.
 *
 * @param {string} shape
 * @returns {string}
 */
function toShapeEnum(shape) {
  const normalized = String(shape || "").trim().toLowerCase();

  if (Object.prototype.hasOwnProperty.call(SHAPE_ENUMS, normalized)) {
    return SHAPE_ENUMS[normalized];
  }

  // Respaldo para valores que lleguen como texto visible del menú.
  for (const alias of SHAPE_ALIASES) {
    if (normalized.includes(alias)) return SHAPE_ENUMS[alias];
  }

  console.warn(`[HalfTonesMaker2] Forma de punto desconocida: "${shape}". Se usa "round".`);
  return SHAPE_ENUMS.round;
}

/**
 * Espera a que el documento activo cumpla una condición.
 * Necesario porque abrir/cerrar el contenido de un Objeto Inteligente cambia
 * el documento activo y la lectura inmediata puede devolver el anterior.
 *
 * @param {(doc: object) => boolean} predicate
 * @param {string} description
 * @param {number} [timeoutMs]
 */
async function waitForActiveDocument(predicate, description, timeoutMs = 3000) {
  const start = Date.now();

  for (;;) {
    const doc = photoshop.app.activeDocument;
    if (doc && predicate(doc)) return doc;

    if (Date.now() - start >= timeoutMs) {
      throw new Error(`Photoshop no activó ${description} a tiempo.`);
    }
    await delay(50);
  }
}

/** Propiedades de "Color Settings" que controlan las confirmaciones. */
const COLOR_ALERT_KEYS = ["askMismatchOpening", "askMismatchPasting", "askMissing"];

/** Referencia a los ajustes de color de la aplicación. */
const COLOR_SETTINGS_TARGET = [
  { _property: "colorSettings", _ref: "property" },
  { _ref: "application" }
];

/**
 * Lee las confirmaciones de gestión de color activas.
 *
 * El diálogo "Embedded Profile Mismatch" que aparece al abrir el contenido de
 * un Objeto Inteligente NO depende de `dialogOptions` (que ya va en "silent"):
 * depende de Editar > Configuración de color. Por eso hay que leer estos
 * indicadores y apagarlos mientras dura el proceso.
 *
 * @returns {Promise<object|null>} null si Photoshop no devuelve el descriptor.
 */
async function readColorAlerts() {
  try {
    const result = await play(
      [{ _obj: "get", _target: COLOR_SETTINGS_TARGET }],
      { modalBehavior: "execute" }
    );

    const payload = result && result[0];
    const settings = (payload && payload.colorSettings) || payload;
    if (!settings || typeof settings !== "object") return null;

    const snapshot = {};
    for (const key of COLOR_ALERT_KEYS) {
      if (typeof settings[key] === "boolean") snapshot[key] = settings[key];
    }
    return Object.keys(snapshot).length > 0 ? snapshot : null;
  } catch (error) {
    console.warn("[HalfTonesMaker2] No se pudieron leer los ajustes de color:", error);
    return null;
  }
}

/**
 * Escribe los indicadores indicados en "Color Settings".
 * @param {object} flags
 */
async function writeColorAlerts(flags) {
  await play(
    [
      {
        _obj: "set",
        _target: COLOR_SETTINGS_TARGET,
        to: { _obj: "colorSettings", ...flags }
      }
    ],
    { modalBehavior: "execute" }
  );
}

/**
 * Desactiva temporalmente las confirmaciones de gestión de color.
 *
 * Se usan los valores por defecto de las políticas (preservar/convertir) pero
 * sin preguntar. Si no se pueden leer los valores actuales NO se toca nada,
 * para no dejarle al usuario una configuración modificada.
 *
 * @returns {Promise<object|null>} estado previo, o null si no se modificó.
 */
async function muteColorAlerts() {
  const previous = await readColorAlerts();
  if (!previous) return null;

  const muted = {};
  for (const key of Object.keys(previous)) muted[key] = false;

  try {
    await writeColorAlerts(muted);
    return previous;
  } catch (error) {
    console.warn("[HalfTonesMaker2] No se pudieron silenciar los avisos de color:", error);
    return null;
  }
}

/**
 * Restaura las confirmaciones de gestión de color previas.
 * @param {object|null} previous
 */
async function restoreColorAlerts(previous) {
  if (!previous) return;

  try {
    await writeColorAlerts(previous);
  } catch (error) {
    console.warn("[HalfTonesMaker2] No se pudieron restaurar los avisos de color:", error);
  }
}

/**
 * Procesa una capa Objeto Inteligente: abre su contenido, aplica Escala de Grises,
 * Niveles y Mapa de Bits (Halftone Screen), copia el resultado y cierra el Smart Object.
 *
 * @param {number} hostDocId
 * @param {number} smartLayerId
 * @param {object} params
 * @param {number} angle
 * @param {function} [onProgress] Recibe (porcentaje 0–100, mensaje).
 * @param {number} [basePercent] Porcentaje inicial de esta etapa.
 * @param {number} [spanPercent] Porcentaje que consume esta etapa.
 */
async function renderHalftoneIntoSmartObject(
  hostDocId,
  smartLayerId,
  params,
  angle,
  onProgress,
  basePercent = 0,
  spanPercent = 26
) {
  // `fraction` va de 0 a 1 dentro de esta etapa; así el llamador decide qué
  // tramo de la barra consume cada trama (Capa B / Capa A).
  const report = (fraction, message) => {
    if (typeof onProgress !== "function") return;
    const percent = basePercent + Math.max(0, Math.min(1, fraction)) * spanPercent;
    onProgress(percent, message);
  };

  report(0, `Abriendo trama (${angle}°)...`);

  await selectLayerById(smartLayerId, false);

  // Abrir contenido del Objeto Inteligente
  await play(
    [
      {
        _obj: "placedLayerEditContents",
        documentID: hostDocId,
        layerID: smartLayerId
      }
    ],
    { modalBehavior: "execute" }
  );

  // El documento del contenido NO es el host: se espera a que Photoshop lo active.
  const smartDoc = await waitForActiveDocument(
    (doc) => doc.id !== hostDocId,
    "el contenido del Objeto Inteligente"
  );
  const smartDocId = smartDoc.id;

  report(0.2, `Convirtiendo a grises (${angle}°)...`);

  let renderError = null;

  try {
    // Convertir a escala de grises y aplicar niveles. El diálogo
    // "¿Descartar la información de color?" no aparece: play() lo silencia.
    await play(
      [
        {
          _obj: "convertMode",
          to: { _class: "grayscaleMode" }
        },
        {
          _obj: "levels",
          presetKind: { _enum: "presetKindType", _value: "presetKindCustom" },
          adjustment: [
            {
              _obj: "levelsAdjustment",
              // `channel` es una referencia (objeto), no un array: si se envía
              // como array Photoshop ignora los niveles.
              channel: { _ref: "channel", _enum: "channel", _value: "gray" },
              input: [params.inputShadow, params.inputMid],
              output: [params.outputMin, params.outputMax]
            }
          ]
        }
      ],
      { modalBehavior: "execute" }
    );

    report(0.45, `Aplicando trama de semitono (${angle}°)...`);

    // Convertir a Bitmap con pantalla de semitono
    await play(
      [
        {
          _obj: "convertMode",
          to: {
            _obj: "bitmapMode",
            resolution: { _unit: "densityUnit", _value: params.resolution },
            method: { _enum: "method", _value: "halftoneScreen" },
            frequency: { _unit: "densityUnit", _value: params.frequency },
            angle: { _unit: "angleUnit", _value: angle },
            shape: { _enum: "shape", _value: toShapeEnum(params.shape) }
          }
        },
        // Seleccionar todo y copiar píxeles
        {
          _obj: "set",
          _target: [{ _ref: "channel", _property: "selection" }],
          to: { _enum: "ordinal", _value: "allEnum" }
        },
        {
          _obj: "copyEvent",
          copyHint: "pixels"
        }
      ],
      { modalBehavior: "execute" }
    );

    report(0.9, `Copiando trama (${angle}°)...`);
  } catch (error) {
    renderError = error;
  }

  // Cerrar SIEMPRE el contenido del Objeto Inteligente, sin guardar y sin
  // diálogos. Se omite `forceNotify` a propósito: no necesitamos la
  // notificación de cierre y así Photoshop no tiene motivo para preguntar
  // "¿Guardar los cambios del Objeto Inteligente?".
  try {
    await play(
      [
        {
          _obj: "close",
          documentID: smartDocId,
          saving: { _enum: "yesNo", _value: "no" }
        }
      ],
      { modalBehavior: "execute" }
    );
  } catch (error) {
    console.error("[HalfTonesMaker2] No se pudo cerrar el contenido del Objeto Inteligente:", error);
    if (!renderError) renderError = error;
  }

  // Al cerrar el contenido, Photoshop vuelve al documento host: sin esta
  // espera, la máscara podría crearse en el documento equivocado.
  try {
    await waitForActiveDocument((doc) => doc.id === hostDocId, "el documento original");
  } catch (error) {
    console.error("[HalfTonesMaker2] No se pudo volver al documento original:", error);
    if (!renderError) renderError = error;
  }

  if (renderError) throw renderError;

  report(1, `Trama ${angle}° lista.`);
}

/** Referencia al canal de máscara de la capa activa. */
const MASK_CHANNEL_REF = { _ref: "channel", _enum: "channel", _value: "mask" };

/**
 * Indica si la capa activa tiene máscara de usuario.
 * @returns {Promise<boolean|null>} null si Photoshop no responde a la consulta.
 */
async function activeLayerHasMask() {
  try {
    const result = await play(
      [
        {
          _obj: "get",
          _target: [
            { _property: "hasUserMask" },
            { _ref: "layer", _enum: "ordinal", _value: "targetEnum" }
          ]
        }
      ],
      { modalBehavior: "execute", synchronousExecution: true }
    );

    if (!result || !result[0] || !("hasUserMask" in result[0])) return null;
    return Boolean(result[0].hasUserMask);
  } catch (error) {
    console.warn("[HalfTonesMaker2] No se pudo consultar hasUserMask:", error);
    return null;
  }
}

/**
 * Crea una máscara de capa en la capa activa.
 *
 * OJO: en el descriptor `at` debe ser una REFERENCIA (objeto), no un array.
 * Enviarlo como array hace que Photoshop no cree la máscara de capa (o cree
 * un canal alfa), el flujo "termina bien" y la trama nunca llega a la máscara.
 *
 * @param {"revealAll"|"revealSelection"|"hideAll"} revealMode
 */
async function createLayerMask(revealMode) {
  await play(
    [
      {
        _obj: "make",
        new: { _class: "channel" },
        at: { ...MASK_CHANNEL_REF },
        using: { _enum: "userMaskEnabled", _value: revealMode }
      }
    ],
    { modalBehavior: "execute" }
  );
}

/** Deja el canal de la máscara como destino de edición. */
async function selectMaskChannel() {
  try {
    await play(
      [{ _obj: "select", _target: [{ ...MASK_CHANNEL_REF }], makeVisible: true }],
      { modalBehavior: "execute" }
    );
  } catch (error) {
    // Respaldo: el canal "target" es la máscara justo después de crearla.
    console.warn("[HalfTonesMaker2] select mask directo falló, usando targetEnum:", error);
    await play(
      [
        {
          _obj: "select",
          _target: [{ _ref: "channel", _enum: "ordinal", _value: "targetEnum" }],
          makeVisible: true
        }
      ],
      { modalBehavior: "execute" }
    );
  }
}

/** Vuelve al canal compuesto RGB (no deja la máscara "en edición"). */
async function selectCompositeChannel() {
  await play(
    [
      {
        _obj: "select",
        _target: [{ _ref: "channel", _enum: "channel", _value: "RGB" }],
        makeVisible: false
      }
    ],
    { modalBehavior: "execute" }
  );
}

/**
 * Crea la máscara en la capa activa (el Objeto Inteligente) y pega la trama
 * copiada desde el contenido del Smart Object.
 *
 * @param {"revealAll"|"revealSelection"} revealMode
 */
async function pasteHalftoneToLayerMask(revealMode = "revealAll") {
  const doc = photoshop.app.activeDocument;
  if (!doc) {
    throw new Error("No hay documento activo al crear la máscara.");
  }
  const layersBefore = doc.layers ? doc.layers.length : null;

  await createLayerMask(revealMode);

  // Verificación: si la máscara no existe, "seguir" sólo dejaría canales alfa
  // sueltos y una capa sin efecto aparente. Se reintenta por si Photoshop
  // actualiza el estado de la capa con un pequeño retardo.
  let hasMask = await activeLayerHasMask();
  for (let attempt = 0; hasMask === false && attempt < 4; attempt += 1) {
    await delay(50);
    hasMask = await activeLayerHasMask();
  }

  if (hasMask === false) {
    throw new Error(
      "Photoshop no creó la máscara de capa sobre el Objeto Inteligente; la trama no se puede aplicar."
    );
  }

  await selectMaskChannel();

  // Si el documento tenía una selección activa, el pegado iría recortado a
  // ella y el resto de la máscara quedaría en blanco.
  try {
    await play(
      [
        {
          _obj: "deselect",
          _target: [{ _ref: "channel", _property: "selection" }]
        }
      ],
      { modalBehavior: "execute" }
    );
  } catch (error) {
    console.warn("[HalfTonesMaker2] No se pudo deseleccionar antes de pegar:", error);
  }

  // Pegar la trama dentro de la máscara.
  await play(
    [
      {
        _obj: "paste",
        antiAlias: { _enum: "antiAliasType", _value: "antiAliasNone" },
        as: { _class: "pixel" }
      }
    ],
    { modalBehavior: "execute" }
  );

  // Guardia: si el pegado hubiera ido a la capa en vez de a la máscara, habría
  // aparecido una capa nueva. Se elimina y se informa del problema real.
  if (layersBefore !== null && doc.layers && doc.layers.length > layersBefore) {
    try {
      await play(
        [{ _obj: "delete", _target: [{ _ref: "layer", _enum: "ordinal", _value: "targetEnum" }] }],
        { modalBehavior: "execute" }
      );
    } catch (_) {
      // Si no se puede deshacer el pegado, al menos se informa.
    }
    await selectCompositeChannel();
    throw new Error(
      "El pegado de la trama se aplicó a una capa nueva en lugar de a la máscara. Revisa el portapapeles de Windows."
    );
  }

  await selectCompositeChannel();

  console.log(`[HalfTonesMaker2] Trama pegada en la máscara (${revealMode}).`);
}

/**
 * Crea una capa de relleno de color sólido en el documento actual.
 * @param {{ red: number, green: number, blue: number }} color
 */
async function createSolidColorFillLayer(color) {
  await play(
    [
      {
        _obj: "make",
        _target: [{ _ref: "contentLayer" }],
        using: {
          _obj: "contentLayer",
          type: {
            _obj: "solidColorLayer",
            color: {
              _obj: "RGBColor",
              red: color.red,
              green: color.green,
              blue: color.blue
            }
          }
        }
      }
    ],
    { modalBehavior: "execute" }
  );
}

/**
 * Ejecuta el flujo completo no destructivo de HalfTonesMaker2 dentro de executeAsModal.
 *
 * @param {object} params
 * @param {function} [onProgress]
 */
async function applyHalftones(params, onProgress) {
  const report = (percent, message) => {
    if (typeof onProgress !== "function") return;
    const value = Math.max(0, Math.min(100, percent));
    onProgress(value, message);
  };

  report(0, "Preparando...");

  await photoshop.core.executeAsModal(
    async (executionContext) => {
      // El contexto se resuelve DENTRO del estado modal: entre el click y la
      // ejecución el usuario (u otra acción) podría cambiar la capa activa.
      const { docId, layerId: originalLayerId } = getActiveTargetContext();

      const hostControl = executionContext.hostControl;

      // El diálogo de perfil incrustado ("Embedded Profile Mismatch") que
      // aparece al abrir el contenido del Objeto Inteligente depende de
      // Editar > Configuración de color, no de dialogOptions. Se apaga sólo
      // durante este proceso y se restaura en el finally.
      report(3, "Desactivando avisos de color...");
      const previousColorAlerts = await muteColorAlerts();

      try {
        const suspensionId = await hostControl.suspendHistory({
          documentID: docId,
          name: "HalfTonesMaker2"
        });

        try {
          report(6, "Duplicando capa de forma no destructiva...");

          // 1. Duplicar para Capa A (ángulo A) y convertir en Smart Object
          const dupAId = await duplicateActiveLayer(`${params.angleA}`);
          const smartAId = await convertActiveLayerToSmartObject();

          // Volver a la capa original para duplicar Capa B (ángulo B)
          await selectLayerById(originalLayerId, false);
          const dupBId = await duplicateActiveLayer(`${params.angleB}`);
          const smartBId = await convertActiveLayerToSmartObject();

          // Evitar advertencias por variables no usadas si se desea auditar el orden
          void dupAId;
          void dupBId;

          report(12, "Preparando tramas...");

          // 2. Procesar Capa B (ángulo B) y pegar la trama en su máscara
          await renderHalftoneIntoSmartObject(
            docId,
            smartBId,
            params,
            params.angleB,
            onProgress,
            12,
            38
          );
          report(52, `Aplicando máscara (${params.angleB}°)...`);
          await selectLayerById(smartBId, false);
          await pasteHalftoneToLayerMask("revealAll");

          // 3. Procesar Capa A (ángulo A) y pegar la trama en su máscara.
          // Se usa revealAll y no revealSelection porque en el documento host no
          // hay selección activa: el contenido final de la máscara lo pone el
          // pegado de la trama, así que el modo inicial sólo debe ser predecible.
          await renderHalftoneIntoSmartObject(
            docId,
            smartAId,
            params,
            params.angleA,
            onProgress,
            56,
            38
          );
          report(95, `Aplicando máscara (${params.angleA}°)...`);
          await selectLayerById(smartAId, false);
          await pasteHalftoneToLayerMask("revealAll");

          // 4. Volver a capa original y crear relleno sólido opcional
          await selectLayerById(originalLayerId, false);
          if (params.includeFill) {
            report(97, "Creando capa de relleno sólido...");
            await createSolidColorFillLayer(params.fillColor);
          }

          report(99, "Finalizando...");
          await hostControl.resumeHistory(suspensionId);
        } catch (err) {
          try {
            // commit = false: si algo falló a mitad, se revierte el estado del
            // documento en lugar de dejar capas duplicadas y máscaras a medias.
            await hostControl.resumeHistory(suspensionId, false);
          } catch (_) {
            // Ignorar si ya se reanudó o el documento cerró
          }
          throw err;
        }
      } finally {
        await restoreColorAlerts(previousColorAlerts);
      }
    },
    { commandName: "HalfTonesMaker2" }
  );

  report(100, "Completado.");
}

module.exports = {
  applyHalftones,
  // Expuesto para pruebas estáticas del mapeo de formas.
  toShapeEnum
};
