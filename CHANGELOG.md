# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-15

First public release of the plugin.

### Added

- UXP panel (manifest v5) with native Spectrum widgets for halftone frequency,
  output resolution, dot shape, two screen angles, Levels input/output points,
  and an optional solid color fill layer.
- Non-destructive workflow: the active layer is duplicated twice, each copy is
  converted to a Smart Object, and the halftone is applied as a layer mask.
- BatchPlay pipeline running inside `executeAsModal` with history suspension and
  rollback (`commit = false`) when any step fails.
- Diagnostics: status badge, console logs, global error handlers and the
  `window.ht2Debug` helper.
- Determinate progress bar (0–100 %) with the fixed title "Aplicando Semitonos...",
  a percentage readout and the current step, driven by real milestones reported
  from the engine.
- Static validation scripts and a GitHub Actions workflow.

### Fixed

- `manifest.json` used `"main": "main.js"`, so Photoshop loaded the script as the
  panel content and the panel appeared empty. It now points to `index.html`.
- `<script type="module">` was used for the panel script; UXP does not support ES
  modules, so the script never ran and no listener was attached. It is now a
  classic CommonJS script.
- `styles.css` relied on CSS Grid and `gap`, which UXP does not implement
  (documented cause of blank panels). Layouts were rewritten with flexbox.
- The manifest declared plugin icons that did not exist, failing manifest icon
  validation. Icons were generated in `icons/` (24 px and 48 px variants).
- `core.showAlert(message)` was called with a string; the API expects
  `{ message }`, so errors were never shown to the user.
- Panel initialization depended only on `entrypoints.setup` `create()`/`show()`
  callbacks, and `initPanel()` bailed out silently (`?.`,
  `document.body.contains`). The panel rendered but every control was inert and
  the status badge stayed on "Listo". Initialization now runs from
  `create`/`show`, `DOMContentLoaded` and staggered retries, with document-level
  event delegation and visible errors.
- The layer-mask descriptor sent `at` as an **array** (and `levels.channel` too).
  Photoshop did not create the layer mask (or created an alpha channel), the flow
  finished as "Completado", and the halftone never reached the Smart Object mask.
  Both fields are now references (objects), the mask channel is selected
  explicitly, a `deselect` runs before pasting, and `hasUserMask` is verified.
- The paste step could silently create a new layer instead of filling the mask.
  It is now detected, undone and reported.
- The Smart Object content document was read from `activeDocument` immediately
  after `placedLayerEditContents`; the plugin now waits until the content document
  (and later the host document) is active, so the mask cannot be created in the
  wrong document.
- Native Photoshop dialogs appeared while the plugin ran: the Mode → Grayscale
  prompt ("Discard color information?"), the Bitmap conversion dialog and the
  "Save changes to the Smart Object?" prompt. Every batchPlay descriptor now
  sets `_options.dialogOptions = "silent"` (plus `suppressProgressBar`), and the
  `close` descriptor no longer requests `forceNotify`. If a command would need
  a prompt, Photoshop returns a scripting error instead of opening a window.
- Panel errors were reported with `core.showAlert` (a modal window). They are now
  rendered inline below the header (`#status-message`), so the plugin never
  steals focus from Photoshop.
- The **embedded-profile mismatch** dialog still appeared when opening the Smart
  Object content, because `dialogOptions` does not control color management
  prompts. The plugin now disables `askMismatchOpening`, `askMismatchPasting` and
  `askMissing` in Color Settings for the duration of the run and restores the
  previous values in a `finally` block (it does not touch them if the current
  values cannot be read).
- Changing **Dot shape** away from Round opened the native **Halftone Screen**
  dialog during the run. The picker sent `line` for *Line*, but Photoshop's enum
  is `lineClass` (`BitmapHalfToneType.LINE`); an invalid enum makes `convertMode`
  ask for the missing settings even with `dialogOptions: "silent"`. Every shape
  is now mapped to the exact enum recorded in `resources/descriptores.md`
  (`round`, `diamond`, `ellipse`, `lineClass`, `square`, `cross`) and unknown
  values fall back to `round`, so the dialog never opens.

### Known limitations

- The halftone is transferred through the system clipboard.
- The Smart Object content should match the host document canvas size.
- Bitmap/Halftone Screen flattens the Smart Object content internally.
