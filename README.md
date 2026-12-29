<div align="center">
  <img src="./assets/pster-logo-banner.png" alt="Pster Logo Generator" width="100%" />

  <br />
  <br />

**Zero-Dependency Brand-as-Code Vector Compiler.**
<br />
Extracted and generalized from Harpia Studio's deterministic SVG engine: bilateral mirror-symmetry DSL, full A–Z / 0–9 font-free geometric stencil typography, sculpted OS app icons, README banners, OG social cards, and ANSI Truecolor terminal marks.

  <br />

[![License: MIT](https://img.shields.io/badge/License-MIT-D9531E?style=flat-square&labelColor=0F1115)](./LICENSE.md)
[![Node.js 22+](https://img.shields.io/badge/Node.js-22%2B-339933?style=flat-square&logo=node.js&logoColor=white&labelColor=0F1115)](./package.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-Zero%20Deps-3178C6?style=flat-square&logo=typescript&logoColor=white&labelColor=0F1115)](./src)
[![Harpia Standard](https://img.shields.io/badge/Standard-Harpia%20Brand--as--Code-FFFFFF?style=flat-square&labelColor=0F1115)](#outputs)
</div>

---

## Why Brand-as-Code?

Design files drift, fonts render differently across Linux/macOS/Windows, and manually resizing 19 SVGs + icons + banners is error-prone. **Pster Logo Generator** defines each brand once in pure TypeScript geometry (`BrandSpec`) and deterministically compiles every asset with automated mathematical symmetry and drift checks.

## Features

| Capability | What it does |
| :--- | :--- |
| **Parametric Symmetry DSL (`src/dsl.ts`)** | Author bilateral shapes once on the left half (`mirrorPoly`, `symPoly`) and mathematically mirror across `axisX = 500` with zero seam cracks. |
| **Font-Free Geometric Typography (`src/wordmark.ts`)** | Complete uppercase `A–Z`, `0–9`, and symbol (`- . + /`) pure-SVG `<path>` stencil typeface (`H=110, S=22, BAR=20`) with optical kerning and multi-segment brand coloring — zero `<text>` tags, zero font files. |
| **Harpia-Standard Outputs (`src/render.ts`)** | Compiles 19 deterministic SVGs per brand: 6 mark themes (`dark`, `light`, `transparent`, `mono-light`, `mono-dark`, `accent`), CAD `blueprint` sheet, sculpted squircle app icons (`prod`, `preview`, `dev`), favicons, lockups, `1280×360` README banners, and `1200×630` OG social cards. |
| **Raster Bridge (`src/raster.ts`)** | Rasterizes crisp PNGs & multi-res `.ico` files via `librsvg` (`python3` + `gi.repository.Rsvg` + `cairo`) with automatic ImageMagick (`magick`) fallback. |
| **ANSI Terminal Marks (`src/ascii.ts`)** | Point-in-polygon rasterizer compiling the exact same mark geometry into 24-bit Truecolor half-block (`▀`) CLI art. |
| **Geometric Invariant & CI Checks (`src/spec.ts`)** | Verifies exact bilateral symmetry, finite artboard bounds, balanced margins, and `--check` CI drift detection. |

## Quick Start

```bash
# List built-in presets
node ./bin/pster-logo.mjs list-presets

# Compile a built-in preset into any repository
node ./bin/pster-logo.mjs build --preset exiletome --out /path/to/exiletome
node ./bin/pster-logo.mjs build --preset pster-finance --out /path/to/pster-finance

# Compile using your own custom brand.config.ts
node ./bin/pster-logo.mjs build --config ./brand.config.ts --out .

# Verify tracked SVGs match code (for CI)
node ./bin/pster-logo.mjs check --preset pster-logo --out .

# Preview ANSI Truecolor terminal mark
node ./bin/pster-logo.mjs ascii --preset exiletome
```

## Outputs

Running `pster-logo build` generates:

- `assets/brand/<slug>-mark-{dark,light,transparent,mono-light,mono-dark,accent,blueprint}.svg`
- `assets/brand/<slug>-wordmark-{dark,light}.svg`
- `assets/brand/<slug>-lockup-{dark,light}.svg`
- `assets/brand/<slug>-banner.svg` & `assets/brand/<slug>-banner-light.svg`
- `assets/brand/<slug>-og.svg`
- `assets/brand/<slug>-icon-{prod,preview,dev}.svg`, `<slug>-favicon.svg`, `<slug>-in-app.svg`
- `assets/<slug>-banner.png` (`1280×360` flat-canvas GitHub README hero banner)
- `assets/<slug>-social-preview.png` (`1200×630` Open Graph card)
- Optional `--app-icon <path>` (`1024×1024` sculpted squircle PNG) & `--web-public <dir>` (favicon + PWA PNG/ICO set)

## Built-In Presets

| Preset | Repository | Accent |
| :--- | :--- | :--- |
| `pster-logo` | `pster-logo-generator` | `#D9531E` |
| `exiletome` | `exiletome` | `#D6A954` + `#5DB075` |
| `pster-finance` | `pster-finance` | `#D49E32` |

## Testing & Verification

```bash
npm test            # Node built-in test runner (glyphs, symmetry invariants, deterministic SVGs)
npm run brand:check # Verify self-hosted SVGs are up to date
```

## License

Licensed under the **MIT License** — see [LICENSE.md](./LICENSE.md). Inspired by and generalized from [Harpia Studio](https://getharpia.dev)'s Brand-as-Code architecture.
