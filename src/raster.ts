/**
 * Zero-dependency SVG -> PNG / ICO rasterizer bridge extracted from Harpia's
 * `scripts/generate-brand.mjs`. Prefers librsvg (python3 gi Rsvg+cairo) for
 * pixel-exact vector antialiasing and falls back to ImageMagick (`magick`).
 */

import * as NodeChildProcess from "node:child_process";
import * as NodeFS from "node:fs";
import * as NodePath from "node:path";

const PY_RSVG_SCRIPT = `
import sys, gi, cairo
gi.require_version('Rsvg', '2.0')
from gi.repository import Rsvg

src, dst, w, h = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
handle = Rsvg.Handle.new_from_file(src)
surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, w, h)
ctx = cairo.Context(surface)
viewport = Rsvg.Rectangle()
viewport.x = 0.0
viewport.y = 0.0
viewport.width = float(w)
viewport.height = float(h)
handle.render_document(ctx, viewport)
surface.write_to_png(dst)
`;

export interface RasterCapabilities {
  readonly hasPyRsvg: boolean;
  readonly hasMagick: boolean;
}

export function detectRasterCapabilities(): RasterCapabilities {
  const pyRes = NodeChildProcess.spawnSync(
    "python3",
    [
      "-c",
      "import gi; gi.require_version('Rsvg','2.0'); from gi.repository import Rsvg; import cairo",
    ],
    { stdio: "ignore" },
  );
  const magickRes = NodeChildProcess.spawnSync("magick", ["-version"], { stdio: "ignore" });
  return {
    hasPyRsvg: pyRes.status === 0,
    hasMagick: magickRes.status === 0,
  };
}

export function rasterizePng(
  svgPath: string,
  outPath: string,
  width: number,
  height: number = width,
  caps: RasterCapabilities = detectRasterCapabilities(),
): void {
  NodeFS.mkdirSync(NodePath.dirname(outPath), { recursive: true });
  if (caps.hasPyRsvg) {
    NodeChildProcess.execFileSync("python3", [
      "-c",
      PY_RSVG_SCRIPT,
      svgPath,
      outPath,
      String(width),
      String(height),
    ]);
    return;
  }
  if (caps.hasMagick) {
    NodeChildProcess.execFileSync("magick", [
      "-background",
      "none",
      "-density",
      "288",
      svgPath,
      "-resize",
      `${width}x${height}!`,
      "-strip",
      `PNG32:${outPath}`,
    ]);
    return;
  }
  throw new Error(
    "No SVG rasterizer available. Install librsvg (python3-gi + gir1.2-rsvg-2.0) or ImageMagick (`magick`).",
  );
}

export function rasterizeCenteredPng(
  svgPath: string,
  outPath: string,
  innerSize: number,
  canvasSize: number,
  caps: RasterCapabilities = detectRasterCapabilities(),
): boolean {
  if (!caps.hasMagick) return false;
  NodeFS.mkdirSync(NodePath.dirname(outPath), { recursive: true });
  NodeChildProcess.execFileSync("magick", [
    "-background",
    "none",
    "-density",
    "384",
    svgPath,
    "-resize",
    `${innerSize}x${innerSize}`,
    "-gravity",
    "center",
    "-extent",
    `${canvasSize}x${canvasSize}`,
    "-strip",
    `PNG32:${outPath}`,
  ]);
  return true;
}

export function rasterizeIco(
  pngPath: string,
  outPath: string,
  sizes = "256,128,64,48,32,24,16",
  caps: RasterCapabilities = detectRasterCapabilities(),
): boolean {
  if (!caps.hasMagick) return false;
  NodeFS.mkdirSync(NodePath.dirname(outPath), { recursive: true });
  NodeChildProcess.execFileSync("magick", [
    pngPath,
    "-define",
    `icon:auto-resize=${sizes}`,
    outPath,
  ]);
  return true;
}
