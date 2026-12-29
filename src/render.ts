/**
 * Generalized Harpia-standard deterministic Brand-as-Code SVG compilers.
 *
 * Compiles any BrandSpec into marks, sculpted OS app icons, favicons,
 * frameless in-app logos, font-free pure-vector wordmarks, lockups,
 * 1280x360 README banners, and 1200x630 Open Graph social preview cards.
 */

import { fmt, polyPoints } from "./dsl.ts";
import { type BrandSpec, type MarkShape } from "./spec.ts";
import {
  ARTBOARD,
  type BrandChannel,
  type BrandTheme,
  type MarkPalette,
} from "./tokens.ts";
import { layoutVectorText, renderVectorTextGroup } from "./wordmark.ts";

export interface RenderMarkOptions {
  readonly theme?: BrandTheme;
  /** Explicit pixel width/height attributes; omit for responsive viewBox-only SVG */
  readonly size?: number;
  /** Corner radius in 1000-unit artboard space when background is painted */
  readonly cornerRadius?: number;
  /** Draw CAD construction grid, symmetry axis, wireframe, and anchor vertices */
  readonly blueprint?: boolean;
  /** Override backing silhouette visibility */
  readonly backing?: boolean;
  /** Accessible SVG `<title>` */
  readonly title?: string;
}

export interface RenderAppIconOptions {
  readonly channel?: BrandChannel;
  readonly size?: number;
  /** Plate corner radius in 1000-unit artboard space (default 192). */
  readonly cornerRadius?: number;
  /** Outer transparent safe-zone inset around the squircle plate (default 76). */
  readonly inset?: number;
}

function shapeFill(shape: MarkShape, palette: MarkPalette): { fill: string; opacity?: number } {
  if (shape.role === "secondary") {
    return { fill: palette.secondary, opacity: palette.secondaryOpacity };
  }
  if (shape.role === "accent") {
    return { fill: palette.accent };
  }
  if (shape.role === "accentSecondary") {
    return { fill: palette.accentSecondary };
  }
  return { fill: palette.primary };
}

function wordmarkSegmentFill(spec: BrandSpec, palette: MarkPalette, segmentIndex: number): string {
  const seg = spec.wordmarkSegments[segmentIndex];
  if (!seg) return palette.wordmark;
  if (seg.fill) return seg.fill;
  if (seg.role === "accent") return palette.wordmarkAccent;
  if (seg.role === "accentSecondary") return palette.accentSecondary;
  return palette.wordmark;
}

function renderBackingElements(spec: BrandSpec, color: string): string[] {
  const out: string[] = [];
  if (spec.mark.backingPolygon && spec.mark.backingPolygon.length > 0) {
    out.push(
      `  <polygon id="${spec.slug}-backing" points="${polyPoints(spec.mark.backingPolygon)}" fill="${color}"/>`,
    );
  } else if (spec.mark.backingPaths && spec.mark.backingPaths.length > 0) {
    out.push(`  <g id="${spec.slug}-backing" fill="${color}" stroke="${color}" stroke-width="${ARTBOARD.backingStrokeWidth}" stroke-linejoin="round">`);
    for (const d of spec.mark.backingPaths) {
      out.push(`    <path d="${d}"/>`);
    }
    out.push("  </g>");
  }
  return out;
}

/** Render the inner `<g>` layer of any brand mark in 1000x1000 artboard coordinates. */
export function renderMarkGroup(
  spec: BrandSpec,
  palette: MarkPalette,
  options?: { readonly includeBacking?: boolean; readonly id?: string },
): string {
  const includeBacking = options?.includeBacking ?? palette.backing !== null;
  const backingColor = palette.backing ?? spec.colors.charcoal;
  const idAttr = options?.id ? ` id="${options.id}"` : "";
  const lines: string[] = [`<g${idAttr}>`];

  if (includeBacking) {
    lines.push(...renderBackingElements(spec, backingColor));
  }

  lines.push(`  <g id="${spec.slug}-facets">`);
  for (const shape of spec.mark.shapes) {
    const { fill, opacity } = shapeFill(shape, palette);
    const opAttr = opacity !== undefined ? ` fill-opacity="${fmt(opacity)}"` : "";
    if (shape.kind === "polygon") {
      lines.push(
        `    <polygon id="${shape.id}" points="${polyPoints(shape.points)}" fill="${fill}"${opAttr}/>`,
      );
    } else {
      const rule = shape.fillRule ? ` fill-rule="${shape.fillRule}"` : "";
      lines.push(`    <path id="${shape.id}" d="${shape.d}" fill="${fill}"${rule}${opAttr}/>`);
    }
  }
  lines.push("  </g>");
  lines.push("</g>");
  return lines.join("\n");
}

function renderBlueprintOverlay(spec: BrandSpec): string {
  const g = spec.colors.blueprintGuide;
  const a = spec.colors.accent;
  const b = spec.mark.bounds;
  const lines: string[] = [`<g id="${spec.slug}-blueprint-guides" pointer-events="none">`];

  // 50-unit construction grid
  lines.push(`  <g stroke="${g}" stroke-opacity="0.14" stroke-width="1">`);
  for (let p = 50; p < ARTBOARD.size; p += 50) {
    lines.push(`    <line x1="${p}" y1="0" x2="${p}" y2="${ARTBOARD.size}"/>`);
    lines.push(`    <line x1="0" y1="${p}" x2="${ARTBOARD.size}" y2="${p}"/>`);
  }
  lines.push("  </g>");

  // Exact bounding box frame
  lines.push(
    `  <rect x="${fmt(b.minX)}" y="${fmt(b.minY)}" width="${fmt(b.width)}" height="${fmt(b.height)}" fill="none" stroke="${g}" stroke-opacity="0.55" stroke-width="2" stroke-dasharray="10 8"/>`,
  );

  // Symmetry / optical center axis
  lines.push(
    `  <line x1="${ARTBOARD.axisX}" y1="30" x2="${ARTBOARD.axisX}" y2="970" stroke="${a}" stroke-opacity="0.85" stroke-width="2.5" stroke-dasharray="14 8"/>`,
  );

  // Optional construction circles
  for (const c of spec.mark.blueprintCircles ?? []) {
    const dash = c.dashed ? ' stroke-dasharray="5 4"' : "";
    lines.push(
      `  <circle cx="${fmt(c.cx)}" cy="${fmt(c.cy)}" r="${fmt(c.r)}" fill="none" stroke="${g}" stroke-opacity="0.65" stroke-width="1.5"${dash}/>`,
    );
  }

  // Wireframe edges over every facet
  lines.push(`  <g fill="none" stroke="${g}" stroke-opacity="0.45" stroke-width="1.4">`);
  for (const shape of spec.mark.shapes) {
    if (shape.kind === "polygon") {
      lines.push(`    <polygon points="${polyPoints(shape.points)}"/>`);
    } else {
      lines.push(`    <path d="${shape.d}"/>`);
    }
  }
  lines.push("  </g>");

  // Deduplicated anchor nodes
  const seen = new Set<string>();
  lines.push(`  <g fill="${a}" stroke="${spec.colors.charcoal}" stroke-width="1.5">`);
  for (const [x, y] of spec.mark.vertices) {
    const key = `${fmt(x)},${fmt(y)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    lines.push(`    <circle cx="${fmt(x)}" cy="${fmt(y)}" r="3.6"/>`);
  }
  lines.push("  </g>");

  lines.push("</g>");
  return lines.join("\n");
}

/** Render the standalone brand mark SVG. */
export function renderMarkSvg(spec: BrandSpec, options: RenderMarkOptions = {}): string {
  const theme = options.theme ?? "dark";
  const palette = spec.palettes[theme];
  const sizeAttr =
    options.size !== undefined ? ` width="${options.size}" height="${options.size}"` : "";
  const rxAttr =
    options.cornerRadius && options.cornerRadius > 0
      ? ` rx="${fmt(options.cornerRadius)}" ry="${fmt(options.cornerRadius)}"`
      : "";

  const effectivePalette: MarkPalette = options.blueprint
    ? {
        ...spec.palettes.dark,
        background: spec.colors.charcoal,
      }
    : palette;

  const lines: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ARTBOARD.size} ${ARTBOARD.size}"${sizeAttr} fill="none">`,
  ];
  if (options.title) {
    lines.push(`  <title>${escapeXml(options.title)}</title>`);
  }
  if (effectivePalette.background) {
    lines.push(
      `  <rect width="${ARTBOARD.size}" height="${ARTBOARD.size}"${rxAttr} fill="${effectivePalette.background}"/>`,
    );
  }

  if (options.blueprint) {
    lines.push('  <g opacity="0.24">');
    lines.push(indent(renderMarkGroup(spec, effectivePalette, { includeBacking: false }), 4));
    lines.push("  </g>");
    lines.push(indent(renderBlueprintOverlay(spec), 2));
  } else {
    lines.push(
      indent(
        renderMarkGroup(spec, effectivePalette, {
          includeBacking: options.backing ?? effectivePalette.backing !== null,
          id: `${spec.slug}-mark`,
        }),
        2,
      ),
    );
  }

  lines.push("</svg>");
  return `${lines.join("\n")}\n`;
}

/**
 * Render the sculpted Harpia-standard OS desktop/mobile dock app icon SVG
 * (continuous squircle silhouette, metallic bevel rim, studio obsidian dome,
 * spotlight sheen, soft elevation shadow, and optional PRE/DEV vector badge).
 */
export function renderAppIconSvg(spec: BrandSpec, options: RenderAppIconOptions = {}): string {
  const channel = options.channel ?? "prod";
  const sizeAttr =
    options.size !== undefined ? ` width="${options.size}" height="${options.size}"` : "";
  const inset = options.inset ?? 76;
  const plateSize = ARTBOARD.size - inset * 2;
  const rx = options.cornerRadius ?? 192;
  const palette = spec.palettes.dark;

  // Optically center the mark inside the squircle plate based on exact bounding box
  const b = spec.mark.bounds;
  const targetMaxDim = plateSize * 0.72;
  const markScale = targetMaxDim / Math.max(b.width, b.height);
  const centerX = b.minX + b.width / 2;
  const centerY = b.minY + b.height / 2;
  const markX = ARTBOARD.size / 2 - centerX * markScale;
  const markY = ARTBOARD.size / 2 - centerY * markScale - 4;

  const rimId = `${spec.slug}-rim-grad`;
  const plateId = `${spec.slug}-plate-bg`;
  const sheenId = `${spec.slug}-plate-sheen`;

  const lines: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ARTBOARD.size} ${ARTBOARD.size}"${sizeAttr} fill="none">`,
    `  <title>${escapeXml(spec.displayName)} (${channel})</title>`,
    "  <defs>",
    `    <linearGradient id="${rimId}" x1="0%" y1="0%" x2="0%" y2="100%">`,
    '      <stop offset="0%" stop-color="#768094"/>',
    '      <stop offset="25%" stop-color="#3E4452"/>',
    '      <stop offset="70%" stop-color="#191C22"/>',
    '      <stop offset="100%" stop-color="#050608"/>',
    "    </linearGradient>",
    `    <linearGradient id="${plateId}" x1="0%" y1="0%" x2="0%" y2="100%">`,
    '      <stop offset="0%" stop-color="#383F4C"/>',
    '      <stop offset="35%" stop-color="#1B1F27"/>',
    '      <stop offset="75%" stop-color="#0E1015"/>',
    '      <stop offset="100%" stop-color="#050608"/>',
    "    </linearGradient>",
    `    <radialGradient id="${sheenId}" cx="50%" cy="18%" r="60%">`,
    '      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.16"/>',
    '      <stop offset="55%" stop-color="#FFFFFF" stop-opacity="0.02"/>',
    '      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>',
    "    </radialGradient>",
    "  </defs>",
    // Ambient drop shadow beneath squircle
    `  <rect x="${fmt(inset)}" y="${fmt(inset + 20)}" width="${fmt(plateSize)}" height="${fmt(plateSize)}" rx="${fmt(rx)}" fill="#000000" fill-opacity="0.34"/>`,
    `  <rect x="${fmt(inset)}" y="${fmt(inset + 10)}" width="${fmt(plateSize)}" height="${fmt(plateSize)}" rx="${fmt(rx)}" fill="#000000" fill-opacity="0.26"/>`,
    // Outer metallic bevel shell
    `  <rect x="${fmt(inset)}" y="${fmt(inset)}" width="${fmt(plateSize)}" height="${fmt(plateSize)}" rx="${fmt(rx)}" fill="url(#${rimId})"/>`,
    // Inner sculpted obsidian plate
    `  <rect x="${fmt(inset + 11)}" y="${fmt(inset + 11)}" width="${fmt(plateSize - 22)}" height="${fmt(plateSize - 22)}" rx="${fmt(Math.max(0, rx - 9))}" fill="url(#${plateId})"/>`,
    `  <rect x="${fmt(inset + 11)}" y="${fmt(inset + 11)}" width="${fmt(plateSize - 22)}" height="${fmt(plateSize - 22)}" rx="${fmt(Math.max(0, rx - 9))}" fill="url(#${sheenId})"/>`,
  ];

  // Elevation shadow directly behind the mark
  const shadowEls = renderBackingElements(spec, "#000000");
  if (shadowEls.length > 0) {
    lines.push(
      `  <g transform="translate(${fmt(markX)}, ${fmt(markY + 14)}) scale(${fmt(markScale)})" opacity="0.55">`,
    );
    lines.push(...shadowEls.map((l) => `  ${l}`));
    lines.push("  </g>");
  }

  // Crisp brand mark
  lines.push(`  <g transform="translate(${fmt(markX)}, ${fmt(markY)}) scale(${fmt(markScale)})">`);
  lines.push(indent(renderMarkGroup(spec, palette, { includeBacking: false, id: `${spec.slug}-mark` }), 4));
  lines.push("  </g>");

  if (channel !== "prod") {
    const badge = spec.channelBadges[channel];
    const badgeLayout = layoutVectorText(badge.label, 1.15);
    const badgeW = 390;
    const badgeH = 188;
    const badgeX = 508;
    const badgeY = 708;
    const badgeRx = 48;
    const labelScale = Math.min(
      (badgeW - 88) / badgeLayout.width,
      (badgeH - 76) / badgeLayout.height,
    );
    const labelW = badgeLayout.width * labelScale;
    const labelH = badgeLayout.height * labelScale;
    const labelX = badgeX + (badgeW - labelW) / 2;
    const labelY = badgeY + (badgeH - labelH) / 2;

    lines.push('  <g id="channel-badge">');
    lines.push(
      `    <rect x="${badgeX - 12}" y="${badgeY - 12}" width="${badgeW + 24}" height="${badgeH + 24}" rx="${badgeRx + 10}" fill="#080A0D"/>`,
    );
    lines.push(
      `    <rect x="${badgeX}" y="${badgeY}" width="${badgeW}" height="${badgeH}" rx="${badgeRx}" fill="${badge.fill}"/>`,
    );
    lines.push(
      `    <rect x="${badgeX + 3}" y="${badgeY + 3}" width="${badgeW - 6}" height="${badgeH - 6}" rx="${badgeRx - 3}" fill="none" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="6"/>`,
    );
    lines.push(
      indent(
        renderVectorTextGroup(badgeLayout, badge.ink, {
          x: labelX,
          y: labelY,
          scale: labelScale,
          id: "channel-badge-label",
        }),
        4,
      ),
    );
    lines.push("  </g>");
  }

  lines.push("</svg>");
  return `${lines.join("\n")}\n`;
}

/** Render a frameless transparent die-cut SVG logo for in-app embedding. */
export function renderInAppLogoSvg(spec: BrandSpec, channel: BrandChannel = "prod"): string {
  const palette = spec.palettes.transparent;
  const b = spec.mark.bounds;
  const pad = 42;
  const side = Math.max(b.width, b.height) + pad * 2;
  const vbX = b.minX + b.width / 2 - side / 2;
  const vbY = b.minY + b.height / 2 - side / 2;

  const lines: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${fmt(vbX)} ${fmt(vbY)} ${fmt(side)} ${fmt(side)}" fill="none">`,
    `  <title>${escapeXml(spec.displayName)} (${channel})</title>`,
    indent(renderMarkGroup(spec, palette, { includeBacking: true, id: `${spec.slug}-mark` }), 2),
    "</svg>",
  ];
  return `${lines.join("\n")}\n`;
}

/** Render a crisp browser tab favicon SVG for any release channel. */
export function renderFaviconSvg(spec: BrandSpec, channel: BrandChannel = "prod"): string {
  return renderAppIconSvg(spec, {
    channel,
    inset: 36,
    cornerRadius: 210,
  });
}

/** Render the standalone pure-vector font-free wordmark SVG. */
export function renderWordmarkSvg(
  spec: BrandSpec,
  options: { readonly theme?: "dark" | "light"; readonly padding?: number } = {},
): string {
  const theme = options.theme ?? "dark";
  const pad = options.padding ?? 24;
  const palette = spec.palettes[theme];
  const layout = spec.wordmarkLayout;
  const width = Math.ceil(layout.width + pad * 2);
  const height = Math.ceil(layout.height + pad * 2);

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" fill="none">`,
    `  <title>${escapeXml(spec.displayName)}</title>`,
    indent(
      renderVectorTextGroup(
        layout,
        (segIdx) => wordmarkSegmentFill(spec, palette, segIdx),
        { x: pad, y: pad, id: `${spec.slug}-wordmark` },
      ),
      2,
    ),
    "</svg>",
    "",
  ].join("\n");
}

/** Compute optically centered horizontal lockup layout (mark + font-free wordmark). */
function computeHorizontalLockup(
  spec: BrandSpec,
  canvasWidth: number,
  canvasHeight: number,
  options: {
    readonly padX: number;
    readonly maxMarkHeight: number;
    readonly maxTextScale: number;
    readonly gap: number;
  },
) {
  const b = spec.mark.bounds;
  const markScale = options.maxMarkHeight / Math.max(b.height, 1);
  let markVisualW = b.width * markScale;
  let markVisualH = b.height * markScale;

  const availableW = canvasWidth - options.padX * 2;
  let textScale = Math.min(
    options.maxTextScale,
    (availableW - markVisualW - options.gap) / Math.max(spec.wordmarkLayout.width, 1),
  );

  // If wordmark is very long and shrinks below 0.72, gently harmonize mark scale too
  let effectiveMarkScale = markScale;
  if (textScale < 0.72) {
    const ratio = textScale / 0.78;
    effectiveMarkScale = markScale * Math.max(0.82, ratio);
    markVisualW = b.width * effectiveMarkScale;
    markVisualH = b.height * effectiveMarkScale;
    textScale = Math.min(
      options.maxTextScale,
      (availableW - markVisualW - options.gap) / Math.max(spec.wordmarkLayout.width, 1),
    );
  }

  const textW = spec.wordmarkLayout.width * textScale;
  const textH = spec.wordmarkLayout.height * textScale;
  const totalW = markVisualW + options.gap + textW;

  const startX = (canvasWidth - totalW) / 2;
  const markX = startX - b.minX * effectiveMarkScale;
  const markY = (canvasHeight - markVisualH) / 2 - b.minY * effectiveMarkScale;
  const textX = startX + markVisualW + options.gap;
  const textY = (canvasHeight - textH) / 2;

  return {
    markScale: effectiveMarkScale,
    markX,
    markY,
    textScale,
    textX,
    textY,
  };
}

/** Render the horizontal lockup (mark + font-free pure-vector wordmark). */
export function renderLockupSvg(
  spec: BrandSpec,
  options: { readonly theme?: "dark" | "light"; readonly background?: boolean } = {},
): string {
  const theme = options.theme ?? "dark";
  const includeBg = options.background ?? false;
  const palette = spec.palettes[theme];
  const width = 1120;
  const height = 280;

  const pos = computeHorizontalLockup(spec, width, height, {
    padX: 44,
    maxMarkHeight: 210,
    maxTextScale: 1.0,
    gap: 54,
  });

  const lines: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" fill="none">`,
    `  <title>${escapeXml(spec.displayName)}</title>`,
  ];
  if (includeBg && palette.background) {
    lines.push(`  <rect width="${width}" height="${height}" fill="${palette.background}"/>`);
  }
  lines.push(
    `  <g transform="translate(${fmt(pos.markX)}, ${fmt(pos.markY)}) scale(${fmt(pos.markScale)})">`,
  );
  lines.push(
    indent(
      renderMarkGroup(spec, palette, {
        includeBacking: theme === "light",
        id: `${spec.slug}-mark`,
      }),
      4,
    ),
  );
  lines.push("  </g>");
  lines.push(
    indent(
      renderVectorTextGroup(
        spec.wordmarkLayout,
        (segIdx) => wordmarkSegmentFill(spec, palette, segIdx),
        {
          x: pos.textX,
          y: pos.textY,
          scale: pos.textScale,
          id: `${spec.slug}-wordmark`,
        },
      ),
      2,
    ),
  );
  lines.push("</svg>");
  return `${lines.join("\n")}\n`;
}

/**
 * Render the canonical Harpia-standard GitHub README hero banner (1280 x 360):
 * Flat solid canvas (#0F1115 dark / #F8FAFC light), zero boxes, zero borders,
 * optically centered floating geometric mark + pure-vector font-free wordmark.
 */
export function renderBannerSvg(
  spec: BrandSpec,
  options: { readonly theme?: "dark" | "light" } = {},
): string {
  const theme = options.theme ?? "dark";
  const palette = spec.palettes[theme];
  const bg = theme === "dark" ? spec.colors.charcoal : spec.colors.paper;
  const width = 1280;
  const height = 360;

  const pos = computeHorizontalLockup(spec, width, height, {
    padX: 112,
    maxMarkHeight: spec.banner.maxMarkHeight,
    maxTextScale: spec.banner.maxTextScale,
    gap: spec.banner.gap,
  });

  const lines: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" fill="none">`,
    `  <title>${escapeXml(spec.displayName)}</title>`,
    `  <rect width="${width}" height="${height}" fill="${bg}"/>`,
    `  <g transform="translate(${fmt(pos.markX)}, ${fmt(pos.markY)}) scale(${fmt(pos.markScale)})">`,
    indent(
      renderMarkGroup(spec, palette, {
        includeBacking: theme === "light",
        id: `${spec.slug}-mark`,
      }),
      4,
    ),
    "  </g>",
    indent(
      renderVectorTextGroup(
        spec.wordmarkLayout,
        (segIdx) => wordmarkSegmentFill(spec, palette, segIdx),
        {
          x: pos.textX,
          y: pos.textY,
          scale: pos.textScale,
          id: `${spec.slug}-wordmark`,
        },
      ),
      2,
    ),
    "</svg>",
  ];
  return `${lines.join("\n")}\n`;
}

/**
 * Render the 1200 x 630 Harpia-standard Open Graph social preview card with
 * subtle 60px technical grid, top accent stripe, mark, pure-vector wordmark,
 * accent bar, and monospace tagline.
 */
export function renderOgCardSvg(spec: BrandSpec): string {
  const width = 1200;
  const height = 630;
  const palette = spec.palettes.dark;
  const b = spec.mark.bounds;

  const markTargetH = 264;
  const markScale = markTargetH / Math.max(b.height, 1);
  const markVisualW = b.width * markScale;
  const markLeft = 92;
  const markX = markLeft - b.minX * markScale;
  const markY = (height - markTargetH) / 2 - 20 - b.minY * markScale;

  const textX = Math.round(markLeft + markVisualW + 58);
  const maxTextW = width - textX - 84;
  const textScale = Math.min(0.92, maxTextW / Math.max(spec.wordmarkLayout.width, 1));
  const textH = spec.wordmarkLayout.height * textScale;
  const textY = 208;
  const barY = Math.round(textY + textH + 28);

  const lines: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" fill="none">`,
    `  <title>${escapeXml(spec.displayName)}: ${escapeXml(spec.tagline)}</title>`,
    `  <rect width="${width}" height="${height}" fill="${spec.colors.charcoal}"/>`,
    `  <g stroke="${spec.colors.charcoalBorder}" stroke-opacity="0.45" stroke-width="1">`,
  ];
  for (let x = 60; x < width; x += 60) {
    lines.push(`    <line x1="${x}" y1="0" x2="${x}" y2="${height}"/>`);
  }
  for (let y = 60; y < height; y += 60) {
    lines.push(`    <line x1="0" y1="${y}" x2="${width}" y2="${y}"/>`);
  }
  lines.push("  </g>");
  lines.push(`  <rect x="0" y="0" width="${width}" height="6" fill="${spec.colors.accent}"/>`);
  lines.push(
    `  <rect x="${textX}" y="${barY}" width="120" height="6" rx="3" fill="${spec.colors.accent}"/>`,
  );
  lines.push(
    `  <g transform="translate(${fmt(markX)}, ${fmt(markY)}) scale(${fmt(markScale)})">`,
  );
  lines.push(indent(renderMarkGroup(spec, palette, { includeBacking: false, id: `${spec.slug}-mark` }), 4));
  lines.push("  </g>");
  lines.push(
    indent(
      renderVectorTextGroup(
        spec.wordmarkLayout,
        (segIdx) => wordmarkSegmentFill(spec, palette, segIdx),
        {
          x: textX,
          y: textY,
          scale: textScale,
          id: `${spec.slug}-wordmark`,
        },
      ),
      2,
    ),
  );
  lines.push(
    `  <text x="${textX}" y="${barY + 52}" fill="${spec.colors.silver}" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="21" letter-spacing="1.2">${escapeXml(spec.tagline)}</text>`,
  );
  lines.push(
    `  <text x="${textX}" y="${barY + 92}" fill="${spec.colors.muted}" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="18" letter-spacing="0.8">${escapeXml(spec.subTagline)}</text>`,
  );
  lines.push("</svg>");
  return `${lines.join("\n")}\n`;
}

function indent(text: string, spaces: number): string {
  const pad = " ".repeat(spaces);
  return text
    .split("\n")
    .map((line) => (line.length > 0 ? `${pad}${line}` : line))
    .join("\n");
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
