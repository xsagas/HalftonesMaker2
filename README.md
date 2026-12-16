# HalfTonesMaker2

[![License: GPL v3](https://img.shields.io/badge/license-GPL--3.0-blue.svg)](LICENSE)
[![Photoshop 26+](https://img.shields.io/badge/Photoshop-26.0%2B-31A8FF.svg)](https://www.adobe.com/products/photoshop.html)
[![UXP manifest v5](https://img.shields.io/badge/UXP-manifest%20v5-1473E6.svg)](https://developer.adobe.com/photoshop/uxp/)

Non-destructive halftone plugin for Adobe Photoshop, built with UXP (manifest v5).
It recreates the classic **Bitmap → Halftone Screen** workflow while keeping the
original layer untouched.

> Español: [README.es.md](README.es.md)

## Features

- Duplicates the active layer twice and converts each copy into a **Smart Object**.
- Generates the halftone inside the Smart Object content (Grayscale → Levels →
  Bitmap/Halftone Screen), so the pattern stays editable.
- Applies the result as a **layer mask**, one mask per screen angle.
- Optional **solid color fill** layer behind the halftone layers.
- Runs inside `executeAsModal` with history suspension: if any step fails, the
  document is rolled back instead of being left half-processed.
- **No native dialogs**: every command is sent with `_options.dialogOptions =
  "silent"`, and the color-management confirmations (`askMismatchOpening`,
  `askMismatchPasting`, `askMissing`) are disabled only while the plugin runs
  and restored afterwards. The Mode/Bitmap prompts, "Discard color
  information?", "Embedded Profile Mismatch" and "Save changes to the Smart
  Object?" never open. Errors are shown inline in the panel.
- **Progress bar**: while applying, the panel shows a fixed "Aplicando Semitonos..."
  title, a real 0–100 % bar and the current step (opening content, converting to
  grayscale, applying the halftone screen, pasting the mask, fill layer).
- Spanish UI, built with native Spectrum UXP widgets.

## Requirements

- Adobe Photoshop **26.0** or newer (Windows or macOS).
- [UXP Developer Tool](https://developer.adobe.com/photoshop/uxp/2022/guides/devtool/)
  to load and debug the plugin.
- No build step: the plugin runs directly from source (`require` + CommonJS).

## Installation

1. Open **UXP Developer Tool**.
2. Choose **Add Plugin** and select this folder (the one containing `manifest.json`).
3. Press **Load**. The panel shows up under **Plugins → HalfTonesMaker2**.
4. After editing files, press **Reload** in UXP Developer Tool (Photoshop caches
   the HTML/manifest).

## Usage

1. Open a document and select a **pixel layer** (not locked).
2. Adjust the parameters and press **Aplicar Semitonos** (*Apply Halftones*).
3. The plugin creates two Smart Object layers with halftone masks plus an
   optional solid color fill.

| Control | Range | Default | Description |
| --- | --- | --- | --- |
| Frequency (LPI) | 5–150 | 35 | Halftone screen frequency (lines per inch). |
| Resolution (PPI) | 72–600 | 300 | Output resolution used by Bitmap mode. |
| Dot shape | round, diamond, ellipse, line, square, cross | round | Halftone screen dot shape. |
| Layer 1 angle | 0–180° | 22.5 | Screen angle of the first Smart Object. |
| Layer 2 angle | 0–180° | 90 | Screen angle of the second Smart Object. |
| Input shadows | 0–255 | 10 | Levels input shadow point. |
| Input midtones | 0–255 | 50 | Levels input midtone point. |
| Output min | 0–255 | 0 | Levels output minimum. |
| Output max | 0–255 | 200 | Levels output maximum. |
| Solid fill layer | on/off | on | Creates a solid color layer behind the halftones. |
| Fill RGB | 0–255 each | 11 / 10 / 10 | Color of the solid fill layer. |

## How it works

1. The active layer is duplicated twice; each copy is converted to a Smart Object.
2. The Smart Object content is opened (`placedLayerEditContents`) and processed:
   Grayscale → Levels → Bitmap with **Halftone Screen** (angle, frequency,
   resolution, shape). The result is copied to the clipboard.
3. The content document is closed and the plugin creates a **layer mask** on the
   Smart Object, then pastes the halftone into the mask channel.
4. Optionally, a solid color fill layer is created below the halftone layers.

All Photoshop mutations happen inside a single `executeAsModal` scope with
`suspendHistory`/`resumeHistory`; on error the history is resumed with
`commit = false`, so the document is restored.

## Project structure

```
manifest.json               Manifest v5. "main" must point to the panel HTML.
index.html                  Panel UI (native Spectrum sp-* widgets).
styles.css                  Styles (flexbox only: UXP has no CSS Grid/gap).
main.js                     Panel bootstrap, entrypoints and error reporting.
modules/uiController.js     Reads/writes controls, status and event wiring.
modules/halftoneEngine.js   batchPlay workflow inside executeAsModal.
modules/layerUtils.js       Layer helpers (select, duplicate, smart object).
icons/                      Panel and plugin icons (1x and @2x).
resources/                  Original HF2 action (.atn) and recorded descriptors.
scripts/                    Development helpers (icons, static validation).
```

## Development

There is no bundler. Validate changes with Node.js:

```bash
node --check main.js
node scripts/validate-plugin.js   # manifest, icons and DOM ids used by the panel
node scripts/static-check.js      # HTML balance, unsupported CSS, require() graph
```

The icons can be regenerated on Windows with PowerShell:

```powershell
powershell -File scripts/generate-icons.ps1
```

A GitHub Actions workflow runs the same checks on every push and pull request.
See [CHANGELOG.md](CHANGELOG.md) for the release history.

## Troubleshooting

- The status badge starts as **"Cargando…"** and only switches to **"Listo"**
  once the listeners are attached. If it stays on "Cargando…", `main.js` did not
  run; if it shows "Error de inicio", controls are missing from the DOM.
- The UXP Developer Tool console should print
  `[HalfTonesMaker2] main.js cargado` and
  `[HalfTonesMaker2] Panel inicializado y listeners enlazados.`
- From the console you can force the wiring with `window.ht2Debug.reinit()` and
  inspect `ht2Debug.booted` / `ht2Debug.loadError`.
- "No hay ningún documento abierto en Photoshop." means the panel was applied
  without an active document.
- Errors never open a modal dialog: they appear as a red line under the panel
  header (and in the UXP Developer Tool console).
- If a command would require a native prompt (for example the Bitmap dialog),
  Photoshop returns a scripting error instead of showing the window; the panel
  displays that error inline.
- If Photoshop reports that the layer mask could not be created, check that the
  selected layer is a regular pixel layer and that its Smart Object content is
  editable (not a linked/unsupported asset).

## Known limitations

- The halftone is transferred through the **system clipboard**; avoid copying
  anything else while the plugin is running.
- The Smart Object content and the host document should have the same canvas
  size for the mask paste to cover the whole mask.
- Halftone Screen requires Bitmap mode, so the Smart Object content is flattened
  internally (the host document and the original layer remain untouched).
- Color-management prompts are disabled temporarily during the run and restored
  on both success and error paths. If Photoshop crashes mid-run, check
  **Edit → Color Settings** and re-enable "Ask When Opening" if needed.

## License

This project is licensed under the **GNU General Public License v3.0 only**
(`GPL-3.0-only`). See [LICENSE](LICENSE) for the full text.

```
Copyright (C) 2026 Marlon
```

This program is free software: you can redistribute it and/or modify it under
the terms of the GNU General Public License as published by the Free Software
Foundation, version 3 of the License.

This program is distributed in the hope that it will be useful, but **WITHOUT
ANY WARRANTY**; without even the implied warranty of MERCHANTABILITY or FITNESS
FOR A PARTICULAR PURPOSE. See the GNU General Public License for more details.

## Contributing

Issues and pull requests are welcome. Please run the validation commands above
before opening a PR, and keep the UXP constraints in mind (no ES modules, no CSS
Grid, `sp-*` widgets).
