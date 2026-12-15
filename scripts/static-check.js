/*
 * HalfTonesMaker2
 * Copyright (C) 2026 Marlon
 * SPDX-License-Identifier: GPL-3.0-only
 */

const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");

// Balance de etiquetas (ignora void elements y comentarios)
const voidTags = new Set(["meta", "link", "br", "hr", "img", "input"]);
const withoutComments = html.replace(/<!--[\s\S]*?-->/g, "");
const stack = [];
const errors = [];

for (const match of withoutComments.matchAll(/<\/?([a-zA-Z0-9-]+)([^>]*)>/g)) {
  const raw = match[0];
  const tag = match[1].toLowerCase();
  if (voidTags.has(tag)) continue;
  if (raw.startsWith("</")) {
    const open = stack.pop();
    if (open !== tag) errors.push(`cierre </${tag}> no coincide con <${open}>`);
  } else if (!raw.endsWith("/>")) {
    stack.push(tag);
  }
}

console.log("Etiquetas sin cerrar:", stack.length ? stack : "ninguna");
console.log("Errores de anidación:", errors.length ? errors : "ninguno");

const styles = fs.readFileSync(path.join(root, "styles.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const forbidden = ["display: grid", "display:grid", "gap:", "text-transform", "float", "backdrop-filter", "inset:"];
for (const prop of forbidden) {
  if (styles.includes(prop)) console.log(`AVISO: styles.css usa "${prop}" (no soportado en UXP)`);
}

for (const file of ["main.js", "modules/uiController.js", "modules/halftoneEngine.js", "modules/layerUtils.js"]) {
  const src = fs.readFileSync(path.join(root, file), "utf8");
  const requires = Array.from(src.matchAll(/require\("([^"]+)"\)/g), (m) => m[1]);
  console.log(`${file} requires:`, requires);
}
