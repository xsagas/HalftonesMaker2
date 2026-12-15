/*
 * HalfTonesMaker2
 * Copyright (C) 2026 Marlon
 * SPDX-License-Identifier: GPL-3.0-only
 */

const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const js = fs.readFileSync(path.join(root, "modules", "uiController.js"), "utf8");

const htmlIds = new Set(Array.from(html.matchAll(/id="([^"]+)"/g), (m) => m[1]));

/** Extrae los ids del bloque `const NAME = [ ... ];` (arreglos de strings). */
function idsFromBlock(name) {
  const match = js.match(new RegExp(`const ${name} = \\[([\\s\\S]*?)\\];`));
  if (!match) return [];
  return Array.from(match[1].matchAll(/"([^"]+)"/g), (m) => m[1]);
}

// uiController resuelve los controles con byId(), y algunos ids viven en
// constantes (READOUT_PAIRS, COLOR_SLIDER_IDS, REQUIRED_IDS).
const jsIds = Array.from(
  new Set([
    ...Array.from(js.matchAll(/getElementById\("([^"]+)"\)/g), (m) => m[1]),
    ...Array.from(js.matchAll(/byId\("([^"]+)"\)/g), (m) => m[1]),
    ...idsFromBlock("READOUT_PAIRS"),
    ...idsFromBlock("COLOR_SLIDER_IDS"),
    ...idsFromBlock("REQUIRED_IDS")
  ])
);

const missing = jsIds.filter((id) => !htmlIds.has(id));
const duplicated = jsIds.filter((id, i) => jsIds.indexOf(id) !== i);

console.log("IDs referenciados en uiController.js:", jsIds.length);
console.log("Faltantes en index.html:", missing.length ? missing : "ninguno");
console.log("Duplicados:", duplicated.length ? duplicated : "ninguno");
console.log("Scripts en index.html:", Array.from(html.matchAll(/<script[^>]*>/g), (m) => m[0]));

const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));
console.log("manifest main:", manifest.main);
console.log("main existe:", fs.existsSync(path.join(root, manifest.main)));

const iconPaths = [
  ...(manifest.icons || []),
  ...(manifest.entrypoints || []).flatMap((e) => e.icons || [])
].map((i) => i.path);
for (const p of new Set(iconPaths)) {
  const ok = fs.existsSync(path.join(root, p));
  const at2x = p.replace(/\.png$/, "@2x.png");
  console.log(`icono ${p}: ${ok ? "OK" : "FALTA"} | @2x: ${fs.existsSync(path.join(root, at2x)) ? "OK" : "FALTA"}`);
}
