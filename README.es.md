# HalfTonesMaker2

[![Licencia: GPL v3](https://img.shields.io/badge/licencia-GPL--3.0-blue.svg)](LICENSE)
[![Photoshop 26+](https://img.shields.io/badge/Photoshop-26.0%2B-31A8FF.svg)](https://www.adobe.com/products/photoshop.html)
[![UXP manifest v5](https://img.shields.io/badge/UXP-manifest%20v5-1473E6.svg)](https://developer.adobe.com/photoshop/uxp/)

Plugin de semitonos **no destructivo** para Adobe Photoshop, hecho con UXP
(manifest v5). Recrea el flujo clásico **Mapa de Bits → Pantalla de Semitono**
sin tocar la capa original.

> English: [README.md](README.md)

## Características

- Duplica la capa activa dos veces y convierte cada copia en **Objeto Inteligente**.
- Genera la trama dentro del contenido del Objeto Inteligente (Escala de Grises →
  Niveles → Mapa de Bits/Pantalla de Semitono), así que el patrón sigue editable.
- Aplica el resultado como **máscara de capa**, una máscara por ángulo de trama.
- Capa de **relleno sólido** opcional detrás de las capas de semitono.
- Todo se ejecuta dentro de `executeAsModal` con historial suspendido: si un paso
  falla, el documento se revierte en lugar de quedar a medias.
- **Sin diálogos nativos**: cada comando se envía con `_options.dialogOptions =
  "silent"`, y las confirmaciones de gestión de color (`askMismatchOpening`,
  `askMismatchPasting`, `askMissing`) se desactivan sólo mientras corre el
  plugin y se restauran al terminar. Así nunca aparecen las ventanas de Mapa de
  Bits, "¿Descartar la información de color?", "Perfil incrustado no coincide"
  ni "¿Guardar los cambios del Objeto Inteligente?". Los errores se muestran en
  línea dentro del panel.
- **Barra de progreso**: al aplicar se muestra el título fijo "Aplicando
  Semitonos...", una barra real de 0 a 100 % y el paso actual (abrir contenido,
  convertir a grises, aplicar la trama, pegar la máscara, capa de relleno).
- Interfaz en español, con widgets nativos Spectrum de UXP.

## Requisitos

- Adobe Photoshop **26.0** o superior (Windows o macOS).
- [UXP Developer Tool](https://developer.adobe.com/photoshop/uxp/2022/guides/devtool/)
  para cargar y depurar el plugin.
- Sin compilación: el plugin se ejecuta directamente desde el código
  (`require` + CommonJS).

## Instalación

1. Abre **UXP Developer Tool**.
2. Elige **Add Plugin** y selecciona esta carpeta (la que contiene `manifest.json`).
3. Pulsa **Load**. El panel aparece en **Plugins → HalfTonesMaker2**.
4. Tras editar archivos, pulsa **Reload** en UXP Developer Tool (Photoshop cachea
   el HTML/manifest).

## Uso

1. Abre un documento y selecciona una **capa de píxeles** (que no esté bloqueada).
2. Ajusta los parámetros y pulsa **Aplicar Semitonos**.
3. El plugin crea dos capas Objeto Inteligente con máscaras de semitono y,
   opcionalmente, una capa de relleno sólido.

| Control | Rango | Por defecto | Descripción |
| --- | --- | --- | --- |
| Frecuencia (LPI) | 5–150 | 35 | Frecuencia de la trama (líneas por pulgada). |
| Resolución (PPI) | 72–600 | 300 | Resolución de salida usada por el modo Mapa de Bits. |
| Forma del punto | redondo, diamante, elipse, línea, cuadrado, cruz | redondo | Forma del punto de la trama. |
| Ángulo Capa 1 | 0–180° | 22,5 | Ángulo de trama del primer Objeto Inteligente. |
| Ángulo Capa 2 | 0–180° | 90 | Ángulo de trama del segundo Objeto Inteligente. |
| Ent. Sombras | 0–255 | 10 | Punto de sombra de entrada de Niveles. |
| Ent. Medios | 0–255 | 50 | Punto medio de entrada de Niveles. |
| Sal. Mínima | 0–255 | 0 | Salida mínima de Niveles. |
| Sal. Máxima | 0–255 | 200 | Salida máxima de Niveles. |
| Capa de relleno | on/off | on | Crea una capa de color sólido detrás de los semitonos. |
| Relleno RGB | 0–255 cada uno | 11 / 10 / 10 | Color de la capa de relleno sólido. |

## Cómo funciona

1. La capa activa se duplica dos veces; cada copia se convierte en Objeto Inteligente.
2. Se abre el contenido del Objeto Inteligente (`placedLayerEditContents`) y se
   procesa: Escala de Grises → Niveles → Mapa de Bits con **Pantalla de Semitono**
   (ángulo, frecuencia, resolución y forma). El resultado se copia al portapapeles.
3. Se cierra el documento de contenido y el plugin crea una **máscara de capa**
   sobre el Objeto Inteligente, pegando la trama en el canal de la máscara.
4. Opcionalmente se crea una capa de relleno sólido debajo de las capas de semitono.

Todas las modificaciones ocurren dentro de un único `executeAsModal` con
`suspendHistory`/`resumeHistory`; si hay un error se reanuda con `commit = false`,
así que el documento se restaura.

## Estructura del proyecto

```
manifest.json               Manifest v5. "main" debe apuntar al HTML del panel.
index.html                  UI del panel (widgets nativos Spectrum sp-*).
styles.css                  Estilos (sólo flexbox: UXP no soporta CSS Grid ni gap).
main.js                     Arranque del panel, entrypoints y reporte de errores.
modules/uiController.js     Lectura/escritura de controles, estado y eventos.
modules/halftoneEngine.js   Flujo batchPlay dentro de executeAsModal.
modules/layerUtils.js       Helpers de capas (seleccionar, duplicar, smart object).
icons/                      Iconos del panel y del plugin (1x y @2x).
resources/                  Acción HF2 original (.atn) y descriptores grabados.
scripts/                    Utilidades de desarrollo (iconos, validación estática).
```

## Desarrollo

No hay bundler. Valida los cambios con Node.js:

```bash
node --check main.js
node scripts/validate-plugin.js   # manifest, iconos e IDs usados por el panel
node scripts/static-check.js      # HTML balanceado, CSS no soportado, require()
```

Los iconos se pueden regenerar en Windows con PowerShell:

```powershell
powershell -File scripts/generate-icons.ps1
```

Un workflow de GitHub Actions ejecuta las mismas comprobaciones en cada push y
pull request. Consulta [CHANGELOG.md](CHANGELOG.md) para el historial de versiones.

## Diagnóstico

- El badge de estado arranca en **"Cargando…"** y sólo pasa a **"Listo"** cuando
  los listeners están enlazados. Si se queda en "Cargando…", `main.js` no se
  ejecutó; si muestra "Error de inicio", faltan controles en el DOM.
- La consola de UXP Developer Tool debe mostrar
  `[HalfTonesMaker2] main.js cargado` y
  `[HalfTonesMaker2] Panel inicializado y listeners enlazados.`
- Desde la consola se puede forzar el cableado con `window.ht2Debug.reinit()` e
  inspeccionar `ht2Debug.booted` / `ht2Debug.loadError`.
- "No hay ningún documento abierto en Photoshop." significa que se aplicó el
  panel sin un documento activo.
- Los errores nunca abren un diálogo modal: aparecen como una línea roja bajo la
  cabecera del panel (y en la consola de UXP Developer Tool).
- Si un comando necesitara una ventana nativa (por ejemplo el diálogo de Mapa de
  Bits), Photoshop devuelve un error de scripting en lugar de mostrarla; el panel
  muestra ese error en línea.
- Si Photoshop avisa de que no pudo crear la máscara, comprueba que la capa
  seleccionada es una capa de píxeles normal y que el contenido de su Objeto
  Inteligente es editable (no un recurso vinculado o no soportado).

## Limitaciones conocidas

- La trama se transfiere por el **portapapeles del sistema**; evita copiar otra
  cosa mientras el plugin trabaja.
- El contenido del Objeto Inteligente y el documento host deben tener el mismo
  tamaño de lienzo para que el pegado cubra toda la máscara.
- Pantalla de Semitono exige el modo Mapa de Bits, así que el contenido del
  Objeto Inteligente se acopla internamente (el documento host y la capa
  original no se modifican).
- Las confirmaciones de gestión de color se desactivan temporalmente durante la
  ejecución y se restauran tanto si termina bien como si falla. Si Photoshop se
  cierra de golpe a mitad del proceso, revisa **Editar → Configuración de color**
  y vuelve a marcar "Preguntar al abrir" si hace falta.

## Licencia

Este proyecto está bajo la **GNU General Public License, versión 3**
(`GPL-3.0-only`, sólo esa versión). Consulta [LICENSE](LICENSE) para el texto
completo.

```
Copyright (C) 2026 Marlon
```

Este programa es software libre: puedes redistribuirlo y/o modificarlo bajo los
términos de la GNU General Public License publicada por la Free Software
Foundation, versión 3 de la licencia.

Este programa se distribuye con la esperanza de que sea útil, pero **SIN NINGUNA
GARANTÍA**; ni siquiera la garantía implícita de COMERCIABILIDAD o IDONEIDAD PARA
UN PROPÓSITO PARTICULAR. Consulta la GNU General Public License para más detalles.

## Contribuir

Se aceptan issues y pull requests. Ejecuta las comprobaciones de validación antes
de abrir un PR y ten en cuenta las limitaciones de UXP (sin ES modules, sin CSS
Grid, widgets `sp-*`).
