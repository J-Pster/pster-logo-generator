#!/usr/bin/env node
/**
 * pster-logo CLI — Brand-as-Code compiler extracted and generalized from Harpia Studio.
 *
 * Usage:
 *   pster-logo build --preset <name> --out <dir> [--svg-only] [--app-icon <relPath>] [--web-public <relDir>] [--logo-svg <relPath>]
 *   pster-logo build --config <path/to/brand.config.ts> --out <dir>
 *   pster-logo check --preset <name> --out <dir>
 *   pster-logo ascii --preset <name> [--width 36] [--plain]
 *   pster-logo list-presets
 */

import * as NodePath from "node:path";
import * as NodeURL from "node:url";
import {
  PRESETS,
  checkBrandInvariants,
  compileBrand,
  renderTerminalMark,
} from "../src/index.ts";

function parseArgs(argv) {
  const command = argv[0] ?? "help";
  const flags = {};
  for (let i = 1; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg) continue;
    if (arg.startsWith("--")) {
      const key = arg.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i += 1;
      }
    }
  }
  return { command, flags };
}

async function resolveSpec(flags) {
  if (typeof flags.config === "string") {
    const abs = NodePath.resolve(process.cwd(), flags.config);
    const mod = await import(NodeURL.pathToFileURL(abs).href);
    const spec = mod.default ?? mod.brand ?? mod.BRAND;
    if (!spec || typeof spec.slug !== "string") {
      throw new Error(`Config module ${abs} must export a BrandSpec as default, 'brand', or 'BRAND'.`);
    }
    return spec;
  }
  const presetName = typeof flags.preset === "string" ? flags.preset : "pster-logo";
  const spec = PRESETS[presetName];
  if (!spec) {
    throw new Error(
      `Unknown preset '${presetName}'. Available presets: ${Object.keys(PRESETS).join(", ")}`,
    );
  }
  return spec;
}

function printHelp() {
  console.log(`pster-logo — Brand-as-Code Vector Generator

Commands:
  build          Compile all SVGs, README banner (1280x360), OG card (1200x630), and optional icons
  check          Verify generated SVGs on disk match Brand-as-Code source (CI drift check)
  ascii          Render ANSI Truecolor half-block terminal mark
  list-presets   List built-in brand presets

Options:
  --preset <name>        Built-in preset (${Object.keys(PRESETS).join(", ")})
  --config <file>        Path to a custom JS/TS BrandSpec config file
  --out <dir>            Output repository root directory (default: .)
  --svg-only             Skip PNG/ICO rasterization
  --banner-png <path>    Override banner PNG output path (default: assets/<slug>-banner.png)
  --og-png <path>        Override OG social preview PNG path (default: assets/<slug>-social-preview.png)
  --app-icon <path>      Also emit 1024x1024 prod app icon PNG at this path
  --web-public <dir>     Also emit web favicon & PWA icon PNG/ICO set into this folder
  --logo-svg <path>      Also emit standalone transparent mark SVG at this path
  --width <cols>         ASCII terminal mark width (default: 38)
  --plain                Disable ANSI colors for ascii command`);
}

async function main() {
  const { command, flags } = parseArgs(process.argv.slice(2));

  if (command === "help" || command === "--help" || command === "-h") {
    printHelp();
    process.exit(0);
  }

  if (command === "list-presets") {
    for (const [key, spec] of Object.entries(PRESETS)) {
      console.log(`${key.padEnd(16)} ${spec.displayName} (${spec.tagline})`);
    }
    process.exit(0);
  }

  const spec = await resolveSpec(flags);
  const invariantErrors = checkBrandInvariants(spec);
  if (invariantErrors.length > 0) {
    console.error(`Brand invariant check failed for '${spec.slug}':`);
    for (const err of invariantErrors) console.error(`  - ${err}`);
    process.exit(1);
  }

  if (command === "ascii") {
    const width = typeof flags.width === "string" ? Number.parseInt(flags.width, 10) : 38;
    console.log(renderTerminalMark(spec, { width, color: !flags.plain }));
    process.exit(0);
  }

  const outDir = typeof flags.out === "string" ? flags.out : ".";

  if (command === "check") {
    const res = compileBrand(spec, {
      outDir,
      check: true,
      logoSvgPath: typeof flags["logo-svg"] === "string" ? flags["logo-svg"] : undefined,
    });
    if (res.staleFiles.length > 0) {
      console.error(`\nBrand check failed: ${res.staleFiles.length} SVG asset(s) out of date:`);
      for (const f of res.staleFiles) console.error(`  - ${f}`);
      process.exit(1);
    }
    console.log(`Brand check passed: all ${res.svgCount} SVG assets match code.`);
    process.exit(0);
  }

  if (command === "build") {
    const res = compileBrand(spec, {
      outDir,
      svgOnly: Boolean(flags["svg-only"]),
      bannerPngPath: typeof flags["banner-png"] === "string" ? flags["banner-png"] : undefined,
      ogPngPath: typeof flags["og-png"] === "string" ? flags["og-png"] : undefined,
      appIconPngPath: typeof flags["app-icon"] === "string" ? flags["app-icon"] : undefined,
      webPublicDir: typeof flags["web-public"] === "string" ? flags["web-public"] : undefined,
      logoSvgPath: typeof flags["logo-svg"] === "string" ? flags["logo-svg"] : undefined,
    });
    console.log(
      `\nBrand-as-Code build complete for ${spec.displayName}: ${res.svgCount} SVGs, ${res.pngCount} PNGs, ${res.icoCount} ICOs.`,
    );
    process.exit(0);
  }

  console.error(`Unknown command '${command}'. Run 'pster-logo help' for usage.`);
  process.exit(1);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
