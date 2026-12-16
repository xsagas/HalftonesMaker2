/*
 * HalfTonesMaker2
 * Copyright (C) 2026 Marlon
 * SPDX-License-Identifier: GPL-3.0-only
 */

const photoshop = require("photoshop");
const { batchPlay } = photoshop.action;

/**
 * Ejecuta batchPlay sin abrir NINGUNA ventana nativa de Photoshop.
 *
 * `dialogOptions: "silent"` es el modo más estricto (y el que documenta Adobe):
 * si un comando necesitara parámetros extra o quisiera confirmar algo
 * ("¿Descartar la información de color?" al pasar a Escala de Grises, el
 * diálogo de Mapa de Bits, "¿Guardar los cambios del Objeto Inteligente?"...)
 * Photoshop devuelve un error de scripting en lugar de mostrar la ventana.
 * El panel pinta ese error en línea; nunca se abre un diálogo modal.
 *
 * `suppressProgressBar` evita además las barras de progreso flotantes.
 *
 * @param {object[]} descriptors
 * @param {object} [options]
 */
function play(descriptors, options = {}) {
  const prepared = descriptors.map((descriptor) => ({
    ...descriptor,
    _options: {
      dialogOptions: "silent",
      suppressProgressBar: true,
      ...(descriptor._options || {})
    }
  }));

  return batchPlay(prepared, { modalBehavior: "execute", ...options });
}

/**
 * Obtiene y valida el documento activo y la capa objetivo actual.
 * @returns {{ doc: object, activeLayer: object, docId: number, layerId: number }}
 */
function getActiveTargetContext() {
  const app = photoshop.app;
  const doc = app.activeDocument;

  if (!doc) {
    throw new Error("No hay ningún documento abierto en Photoshop.");
  }

  const activeLayers = doc.activeLayers || [];
  if (activeLayers.length === 0) {
    throw new Error("Selecciona una capa válida antes de aplicar semitonos.");
  }

  const activeLayer = activeLayers[0];

  if (activeLayer.locked) {
    throw new Error(`La capa "${activeLayer.name}" está bloqueada.`);
  }

  return {
    doc,
    activeLayer,
    docId: doc.id,
    layerId: activeLayer.id
  };
}

/**
 * Selecciona una capa específica por su ID.
 * @param {number} layerId
 * @param {boolean} [makeVisible=false]
 */
async function selectLayerById(layerId, makeVisible = false) {
  await play(
    [
      {
        _obj: "select",
        _target: [{ _ref: "layer", _id: layerId }],
        makeVisible
      }
    ],
    { modalBehavior: "execute" }
  );
}

/**
 * Duplica la capa activa asignándole un nombre y devuelve el ID de la nueva capa.
 * @param {string} newName
 * @returns {Promise<number>}
 */
async function duplicateActiveLayer(newName) {
  const result = await play(
    [
      {
        _obj: "duplicate",
        _target: [{ _ref: "layer", _enum: "ordinal", _value: "targetEnum" }],
        name: newName,
        version: 5
      }
    ],
    { modalBehavior: "execute" }
  );

  const newLayerId = result?.[0]?.ID?.[0] ?? photoshop.app.activeDocument?.activeLayers?.[0]?.id;
  if (!newLayerId) {
    throw new Error(`No se pudo obtener el ID de la capa duplicada "${newName}".`);
  }
  return newLayerId;
}

/**
 * Convierte la capa activa actual en Objeto Inteligente y devuelve su ID.
 * @returns {Promise<number>}
 */
async function convertActiveLayerToSmartObject() {
  await play(
    [
      {
        _obj: "newPlacedLayer"
      }
    ],
    { modalBehavior: "execute" }
  );

  const smartLayerId = photoshop.app.activeDocument?.activeLayers?.[0]?.id;
  if (!smartLayerId) {
    throw new Error("No se pudo convertir la capa en Objeto Inteligente.");
  }
  return smartLayerId;
}

module.exports = {
  play,
  getActiveTargetContext,
  selectLayerById,
  duplicateActiveLayer,
  convertActiveLayerToSmartObject
};