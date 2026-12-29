/**
 * End-to-end Brand-as-Code compiler orchestrator (SVGs + PNGs + ICOs + CI drift check).
 */

import * as NodeFS from "node:fs";
import * as NodePath from "node:path";
import {
  detectRasterCapabilities,
  rasterizeCenteredPng,
  rasterizeIco,
  rasterizePng,
} from "./raster.ts";
import {
  renderAppIconSvg,
  renderBannerSvg,
  renderFaviconSvg,
  renderInAppLogoSvg,
  renderLockupSvg,
  renderMarkSvg,
  renderOgCardSvg,
  renderWordmarkSvg,
} from "./render.ts";
import { type BrandSpec } from "./spec.ts";

export interface CompileBrandOptions {
  /** Root output directory (usually target repository root) */
  readonly outDir: string;
  /** Only check whether tracked SVG outputs match generated output without writing */
  readonly check?: boolean;
  /** Skip PNG/ICO rasterization */
  readonly svgOnly?: boolean;
  /** Optional relative path for README banner PNG (default `assets/<slug>-banner.png`) */
  readonly bannerPngPath?: string;
  /** Optional relative path for OG social preview PNG (default `assets/<slug>-social-preview.png`) */
  readonly ogPngPath?: string;
  /** Optional relative path for 1024x1024 app icon PNG (if set, generates prod icon PNG) */
  readonly appIconPngPath?: string;
  /** Optional relative web public folder to emit favicon/PWA icon PNGs & ICO */
  readonly webPublicDir?: string;
  /** Optional relative path to export transparent `logo.svg` */
  readonly logoSvgPath?: string;
  /** Suppress stdout logs */
  readonly quiet?: boolean;
}

export interface CompileBrandResult {
  readonly svgCount: number;
  readonly pngCount: number;
  readonly icoCount: number;
  readonly staleFiles: readonly string[];
}

export function buildSvgManifest(
  spec: BrandSpec,
  options?: Pick<CompileBrandOptions, "logoSvgPath">,
): readonly [relPath: string, content: string][] {
  const s = spec.slug;
  const outputs: [string, string][] = [
    [`assets/brand/${s}-mark-dark.svg`, renderMarkSvg(spec, { theme: "dark", title: spec.displayName })],
    [`assets/brand/${s}-mark-light.svg`, renderMarkSvg(spec, { theme: "light", title: spec.displayName })],
    [`assets/brand/${s}-mark-transparent.svg`, renderMarkSvg(spec, { theme: "transparent", title: spec.displayName })],
    [`assets/brand/${s}-mark-mono-light.svg`, renderMarkSvg(spec, { theme: "mono-light", title: spec.displayName })],
    [`assets/brand/${s}-mark-mono-dark.svg`, renderMarkSvg(spec, { theme: "mono-dark", title: spec.displayName })],
    [`assets/brand/${s}-mark-accent.svg`, renderMarkSvg(spec, { theme: "accent", title: spec.displayName })],
    [`assets/brand/${s}-mark-blueprint.svg`, renderMarkSvg(spec, { theme: "dark", blueprint: true, title: `${spec.displayName} Blueprint` })],
    [`assets/brand/${s}-wordmark-dark.svg`, renderWordmarkSvg(spec, { theme: "dark" })],
    [`assets/brand/${s}-wordmark-light.svg`, renderWordmarkSvg(spec, { theme: "light" })],
    [`assets/brand/${s}-lockup-dark.svg`, renderLockupSvg(spec, { theme: "dark" })],
    [`assets/brand/${s}-lockup-light.svg`, renderLockupSvg(spec, { theme: "light" })],
    [`assets/brand/${s}-banner.svg`, renderBannerSvg(spec, { theme: "dark" })],
    [`assets/brand/${s}-banner-light.svg`, renderBannerSvg(spec, { theme: "light" })],
    [`assets/brand/${s}-og.svg`, renderOgCardSvg(spec)],
    [`assets/brand/${s}-icon-prod.svg`, renderAppIconSvg(spec, { channel: "prod" })],
    [`assets/brand/${s}-icon-preview.svg`, renderAppIconSvg(spec, { channel: "preview" })],
    [`assets/brand/${s}-icon-dev.svg`, renderAppIconSvg(spec, { channel: "dev" })],
    [`assets/brand/${s}-favicon.svg`, renderFaviconSvg(spec, "prod")],
    [`assets/brand/${s}-in-app.svg`, renderInAppLogoSvg(spec, "prod")],
  ];

  if (options?.logoSvgPath) {
    outputs.push([
      options.logoSvgPath,
      renderMarkSvg(spec, { theme: "transparent", title: spec.displayName }),
    ]);
  }

  return outputs;
}

export function compileBrand(spec: BrandSpec, options: CompileBrandOptions): CompileBrandResult {
  const root = NodePath.resolve(options.outDir);
  const log = (msg: string) => {
    if (!options.quiet) console.log(msg);
  };

  const svgs = buildSvgManifest(spec, { logoSvgPath: options.logoSvgPath });
  const staleFiles: string[] = [];

  for (const [relPath, content] of svgs) {
    const absPath = NodePath.resolve(root, relPath);
    if (options.check) {
      let existing = "";
      try {
        existing = NodeFS.readFileSync(absPath, "utf8");
      } catch {
        staleFiles.push(relPath);
        continue;
      }
      if (existing !== content) {
        staleFiles.push(relPath);
      }
    } else {
      NodeFS.mkdirSync(NodePath.dirname(absPath), { recursive: true });
      NodeFS.writeFileSync(absPath, content, "utf8");
      log(`svg  ${relPath} (${Buffer.byteLength(content, "utf8")} B)`);
    }
  }

  if (options.check || options.svgOnly) {
    return {
      svgCount: svgs.length,
      pngCount: 0,
      icoCount: 0,
      staleFiles,
    };
  }

  const caps = detectRasterCapabilities();
  if (!caps.hasPyRsvg && !caps.hasMagick) {
    log("WARN: Neither python3 librsvg nor ImageMagick (`magick`) found; skipped PNG/ICO rasterization.");
    return { svgCount: svgs.length, pngCount: 0, icoCount: 0, staleFiles: [] };
  }

  let pngCount = 0;
  let icoCount = 0;
  const s = spec.slug;

  const bannerSrc = NodePath.resolve(root, `assets/brand/${s}-banner.svg`);
  const bannerDst = NodePath.resolve(root, options.bannerPngPath ?? `assets/${s}-banner.png`);
  rasterizePng(bannerSrc, bannerDst, 1280, 360, caps);
  log(`png  ${NodePath.relative(root, bannerDst)} (1280x360)`);
  pngCount += 1;

  const ogSrc = NodePath.resolve(root, `assets/brand/${s}-og.svg`);
  const ogDst = NodePath.resolve(root, options.ogPngPath ?? `assets/${s}-social-preview.png`);
  rasterizePng(ogSrc, ogDst, 1200, 630, caps);
  log(`png  ${NodePath.relative(root, ogDst)} (1200x630)`);
  pngCount += 1;

  if (options.appIconPngPath) {
    const iconSrc = NodePath.resolve(root, `assets/brand/${s}-icon-prod.svg`);
    const iconDst = NodePath.resolve(root, options.appIconPngPath);
    rasterizePng(iconSrc, iconDst, 1024, 1024, caps);
    log(`png  ${NodePath.relative(root, iconDst)} (1024x1024)`);
    pngCount += 1;
  }

  if (options.webPublicDir) {
    const webDir = NodePath.resolve(root, options.webPublicDir);
    const favSrc = NodePath.resolve(root, `assets/brand/${s}-favicon.svg`);
    const iconSrc = NodePath.resolve(root, `assets/brand/${s}-icon-prod.svg`);
    const tmp1024 = NodePath.resolve(root, `assets/brand/.${s}-tmp-1024.png`);
    rasterizePng(iconSrc, tmp1024, 1024, 1024, caps);

    for (const [name, px] of [
      ["icon-512x512.png", 512],
      ["icon-192x192.png", 192],
      ["apple-touch-icon.png", 180],
      ["favicon-32x32.png", 32],
      ["favicon-16x16.png", 16],
    ] as const) {
      const dst = NodePath.join(webDir, name);
      rasterizePng(favSrc, dst, px, px, caps);
      log(`png  ${NodePath.relative(root, dst)} (${px}x${px})`);
      pngCount += 1;
    }

    if (rasterizeIco(tmp1024, NodePath.join(webDir, "favicon.ico"), "48,32,16", caps)) {
      log(`ico  ${NodePath.relative(root, NodePath.join(webDir, "favicon.ico"))}`);
      icoCount += 1;
    }

    NodeFS.rmSync(tmp1024, { force: true });
    // Also provide centered macOS safe-zone preview if magick available
    if (rasterizeCenteredPng(iconSrc, NodePath.resolve(root, `assets/brand/${s}-macos-1024.png`), 824, 1024, caps)) {
      pngCount += 1;
    }
  }

  return {
    svgCount: svgs.length,
    pngCount,
    icoCount,
    staleFiles: [],
  };
}
