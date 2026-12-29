/**
 * Pure computational point-in-polygon rasterizer that compiles ANY BrandSpec's
 * exact mathematical geometry into ANSI 24-bit Truecolor half-block (`▀`)
 * terminal art for CLI banners and developer terminals.
 */

import { type Pt } from "./dsl.ts";
import { type BrandSpec, type FacetRole } from "./spec.ts";

type PixelRole = "bg" | FacetRole;

function pointInPolygon(px: number, py: number, poly: readonly Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
    const pi = poly[i];
    const pj = poly[j];
    if (!pi || !pj) continue;
    const [xi, yi] = pi;
    const [xj, yj] = pj;
    const intersects =
      yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + Number.EPSILON) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

function hexToRgb(hex: string): readonly [number, number, number] {
  const clean = hex.replace(/^#/, "");
  const full =
    clean.length === 3
      ? `${clean[0]}${clean[0]}${clean[1]}${clean[1]}${clean[2]}${clean[2]}`
      : clean;
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num)) return [255, 255, 255];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function ansiFg(hex: string): string {
  const [r, g, b] = hexToRgb(hex);
  return `\x1b[38;2;${r};${g};${b}m`;
}

function ansiBg(hex: string): string {
  const [r, g, b] = hexToRgb(hex);
  return `\x1b[48;2;${r};${g};${b}m`;
}

function sampleMark(spec: BrandSpec, x: number, y: number): PixelRole {
  let hit: PixelRole = "bg";
  for (const shape of spec.mark.shapes) {
    const poly = shape.kind === "polygon" ? shape.points : shape.anchors;
    if (poly.length >= 3 && pointInPolygon(x, y, poly)) {
      hit = shape.role;
    }
  }
  return hit;
}

const RESET = "\x1b[0m";

/**
 * Render any BrandSpec's mark as crisp Unicode half-block terminal art (either
 * ANSI 24-bit Truecolor or plain Unicode monochrome).
 */
export function renderTerminalMark(
  spec: BrandSpec,
  options: { readonly width?: number; readonly color?: boolean } = {},
): string {
  const cols = options.width ?? 36;
  const color = options.color ?? true;
  const b = spec.mark.bounds;
  const pad = 24;
  const xMin = b.minX - pad;
  const xMax = b.maxX + pad;
  const yMin = b.minY - pad;
  const yMax = b.maxY + pad;
  const aspect = (yMax - yMin) / Math.max(xMax - xMin, 1);
  const rows = Math.max(8, Math.round(cols * aspect * 0.52));

  const palette = spec.palettes.dark;
  const roleHex: Readonly<Record<PixelRole, string>> = {
    bg: spec.colors.charcoal,
    primary: palette.primary,
    secondary: palette.secondary,
    accent: palette.accent,
    accentSecondary: palette.accentSecondary,
  };

  const lines: string[] = [];
  for (let r = 0; r < rows; r += 1) {
    let line = "";
    const yTop = yMin + ((r * 2 + 0.5) / (rows * 2)) * (yMax - yMin);
    const yBot = yMin + ((r * 2 + 1.5) / (rows * 2)) * (yMax - yMin);

    for (let c = 0; c < cols; c += 1) {
      const x = xMin + ((c + 0.5) / cols) * (xMax - xMin);
      const top = sampleMark(spec, x, yTop);
      const bot = sampleMark(spec, x, yBot);

      if (color) {
        if (top === "bg" && bot === "bg") {
          line += " ";
        } else if (top === bot) {
          line += `${ansiFg(roleHex[top])}█${RESET}`;
        } else if (top === "bg") {
          line += `${ansiFg(roleHex[bot])}▄${RESET}`;
        } else if (bot === "bg") {
          line += `${ansiFg(roleHex[top])}▀${RESET}`;
        } else {
          line += `${ansiFg(roleHex[top])}${ansiBg(roleHex[bot])}▀${RESET}`;
        }
      } else {
        const topOn = top !== "bg";
        const botOn = bot !== "bg";
        line += topOn && botOn ? "█" : topOn ? "▀" : botOn ? "▄" : " ";
      }
    }
    lines.push(line.replace(/\s+$/, ""));
  }

  return lines.join("\n");
}
