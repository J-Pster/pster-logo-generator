/**
 * Parametric geometric vector typography with ZERO font files so renders stay
 * 100% deterministic across Linux, macOS, Windows, librsvg, ImageMagick, and browsers.
 *
 * Extracted from Harpia Studio's iconic angular stencil wordmark (`H=110, S=22, BAR=20`)
 * and expanded to the full uppercase Latin alphabet (A-Z), digits (0-9), and symbols.
 */

import { fmt } from "./dsl.ts";

export interface VectorGlyph {
  readonly char: string;
  readonly width: number;
  readonly height: number;
  readonly paths: readonly string[];
  readonly evenOdd?: boolean;
}

/**
 * Cap height of the canonical geometric wordmark coordinate space.
 * Vertical stem width is 22 (exact 1:5 ratio), horizontal bar thickness is 20.
 */
export const WORDMARK_CAP_HEIGHT = 110;

const H = WORDMARK_CAP_HEIGHT;
const S = 22; // vertical stem width
const BAR = 20; // horizontal bar thickness

/**
 * Complete A-Z, 0-9, and symbol geometric stencil glyph table.
 * H, A, R, P, I, D, E, V preserve Harpia Studio's exact canonical coordinates.
 */
export const WORDMARK_GLYPHS: Readonly<Record<string, VectorGlyph>> = {
  A: {
    char: "A",
    width: 128,
    height: H,
    paths: [
      "M 52,0 L 76,0 L 24,110 L 0,110 Z",
      "M 52,0 L 76,0 L 128,110 L 104,110 L 93.6,88 L 48.55,88 L 58,68 L 84.15,68 L 64,25.4 Z",
    ],
  },
  B: {
    char: "B",
    width: 102,
    height: H,
    paths: [
      `M 0,0 H ${S} V ${H} H 0 Z`,
      // Upper open-counter bowl matching P/R DNA (y=0..60)
      `M ${S},0 L 66,0 A 30,30 0 0 1 66,60 L 38,60 L 30,42 L 66,42 A 12,12 0 0 0 66,18 L ${S},18 Z`,
      // Lower closed bowl (y=48..110)
      `M ${S},48 L 69,48 A 31,31 0 0 1 69,110 L ${S},110 V 90 L 69,90 A 11,11 0 0 0 69,68 L ${S},68 Z`,
    ],
  },
  C: {
    char: "C",
    width: 96,
    height: H,
    paths: [
      // Pure geometric ring arc (cx=55, cy=55, r_out=55, r_in=35) cut cleanly at +/-42 deg
      "M 95.87,18.2 A 55,55 0 1 0 95.87,91.8 L 81.01,78.42 A 35,35 0 1 1 81.01,31.58 Z",
    ],
  },
  D: {
    char: "D",
    width: 102,
    height: H,
    evenOdd: true,
    paths: [
      [
        "M 0,0 L 47,0",
        "A 55,55 0 0 1 47,110",
        "L 0,110 Z",
        "M 22,20 L 47,20",
        "A 35,35 0 0 1 47,90",
        "L 22,90 Z",
      ].join(" "),
    ],
  },
  E: {
    char: "E",
    width: 90,
    height: H,
    paths: [
      `M 0,0 H 90 V ${BAR} H ${S} V 45 H 80 V ${45 + BAR} H ${S} V ${H - BAR} H 90 V ${H} H 0 Z`,
    ],
  },
  F: {
    char: "F",
    width: 86,
    height: H,
    paths: [`M 0,0 H 86 V ${BAR} H ${S} V 45 H 76 V ${45 + BAR} H ${S} V ${H} H 0 Z`],
  },
  G: {
    char: "G",
    width: 104,
    height: H,
    paths: [
      // Outer C arc + right spur & vertical return
      "M 95.87,18.2 A 55,55 0 1 0 104,78.5 V 50 H 56 V 69 H 82.5 V 75.5 A 35,35 0 1 1 81.01,31.58 Z",
    ],
  },
  H: {
    char: "H",
    width: 105,
    height: H,
    paths: [
      `M 0,0 H ${S} V ${H} H 0 Z`,
      `M ${105 - S},0 H 105 V ${H} H ${105 - S} Z`,
      `M ${S},45 H ${105 - S} V ${45 + BAR} H ${S} Z`,
    ],
  },
  I: {
    char: "I",
    width: S,
    height: H,
    paths: [`M 0,0 H ${S} V ${H} H 0 Z`],
  },
  J: {
    char: "J",
    width: 84,
    height: H,
    paths: [
      "M 62,0 H 84 V 68 A 42,42 0 0 1 0,68 H 22 A 20,20 0 0 0 62,68 Z",
    ],
  },
  K: {
    char: "K",
    width: 104,
    height: H,
    paths: [
      `M 0,0 H ${S} V ${H} H 0 Z`,
      // Upper diagonal blade + detached lower kicker matching R's crisp geometry
      "M 76,0 H 104 L 48,56 L 22,56 Z",
      "M 45,51 L 104,110 H 76 L 31,65 Z",
    ],
  },
  L: {
    char: "L",
    width: 84,
    height: H,
    paths: [`M 0,0 H ${S} V ${H - BAR} H 84 V ${H} H 0 Z`],
  },
  M: {
    char: "M",
    width: 126,
    height: H,
    paths: [
      // Single closed outline — zero hairline anti-aliasing seams at stem joins
      `M 0,0 H ${S} L 63,56 L ${126 - S},0 H 126 V ${H} H ${126 - S} V 34 L 63,88 L ${S},34 V ${H} H 0 Z`,
    ],
  },
  N: {
    char: "N",
    width: 106,
    height: H,
    paths: [
      // Single closed outline — zero hairline anti-aliasing seams at stem joins
      `M 0,0 H ${S} L ${106 - S},78 V 0 H 106 V ${H} H ${106 - S} L ${S},32 V ${H} H 0 Z`,
    ],
  },
  O: {
    char: "O",
    width: 110,
    height: H,
    evenOdd: true,
    paths: [
      "M 55,0 A 55,55 0 1 0 55,110 A 55,55 0 1 0 55,0 Z M 55,20 A 35,35 0 1 0 55,90 A 35,35 0 1 0 55,20 Z",
    ],
  },
  P: {
    char: "P",
    width: 102,
    height: H,
    paths: [
      `M 0,0 H ${S} V ${H} H 0 Z`,
      [
        `M ${S},0`,
        "L 63,0",
        "A 39,39 0 0 1 63,78",
        "L 42,78",
        "L 33,58",
        "L 63,58",
        "A 19,19 0 0 0 63,20",
        `L ${S},20 Z`,
      ].join(" "),
    ],
  },
  Q: {
    char: "Q",
    width: 114,
    height: H,
    evenOdd: true,
    paths: [
      "M 55,0 A 55,55 0 1 0 55,110 A 55,55 0 1 0 55,0 Z M 55,20 A 35,35 0 1 0 55,90 A 35,35 0 1 0 55,20 Z",
      "M 70,72 L 90,72 L 114,110 L 92,110 Z",
    ],
  },
  R: {
    char: "R",
    width: 105,
    height: H,
    paths: [
      `M 0,0 H ${S} V ${H} H 0 Z`,
      [
        `M ${S},0`,
        "L 63,0",
        "A 39,39 0 0 1 77,75.4",
        "L 104.3,110",
        "L 77,110",
        "L 36,58",
        "L 63,58",
        "A 19,19 0 0 0 63,20",
        `L ${S},20 Z`,
      ].join(" "),
    ],
  },
  S: {
    char: "S",
    width: 96,
    height: H,
    paths: [
      // Mathematically tangent dual-stadium S (r_out=32.5, r_in=12.5, exact 20px bar thickness)
      [
        "M 92,0",
        "L 32.5,0",
        "A 32.5,32.5 0 0 0 32.5,65",
        "L 63.5,65",
        "A 12.5,12.5 0 0 1 63.5,90",
        "L 4,90",
        "L 4,110",
        "L 63.5,110",
        "A 32.5,32.5 0 0 0 63.5,45",
        "L 32.5,45",
        "A 12.5,12.5 0 0 1 32.5,20",
        "L 92,20 Z",
      ].join(" "),
    ],
  },
  T: {
    char: "T",
    width: 102,
    height: H,
    paths: [
      // Single closed outline — zero hairline seam between bar and stem
      `M 0,0 H 102 V ${BAR} H ${40 + S} V ${H} H 40 V ${BAR} H 0 Z`,
    ],
  },
  U: {
    char: "U",
    width: 104,
    height: H,
    paths: [
      "M 0,0 H 22 V 58 A 30,30 0 0 0 82,58 V 0 H 104 V 58 A 52,52 0 0 1 0,58 Z",
    ],
  },
  V: {
    char: "V",
    width: 116,
    height: H,
    paths: ["M 0,0 L 24,0 L 58,82 L 92,0 L 116,0 L 70,110 L 46,110 Z"],
  },
  W: {
    char: "W",
    width: 146,
    height: H,
    paths: [
      "M 0,0 H 23 L 40,78 L 62,22 H 84 L 106,78 L 123,0 H 146 L 118,110 H 96 L 73,52 L 50,110 H 28 Z",
    ],
  },
  X: {
    char: "X",
    width: 108,
    height: H,
    paths: [
      "M 0,0 H 26 L 108,110 H 82 Z",
      "M 82,0 H 108 L 26,110 H 0 Z",
    ],
  },
  Y: {
    char: "Y",
    width: 108,
    height: H,
    paths: [
      "M 0,0 H 26 L 54,48 L 82,0 H 108 L 65,68 V 110 H 43 V 68 Z",
    ],
  },
  Z: {
    char: "Z",
    width: 96,
    height: H,
    paths: [
      `M 0,0 H 96 V ${BAR} L 28,${H - BAR} H 96 V ${H} H 0 V ${H - BAR} L 68,${BAR} H 0 Z`,
    ],
  },
  "0": {
    char: "0",
    width: 96,
    height: H,
    evenOdd: true,
    paths: [
      "M 48,0 A 48,55 0 1 0 48,110 A 48,55 0 1 0 48,0 Z M 48,20 A 26,35 0 1 0 48,90 A 26,35 0 1 0 48,20 Z",
    ],
  },
  "1": {
    char: "1",
    width: 60,
    height: H,
    paths: ["M 26,0 H 48 V 110 H 26 V 24 L 6,34 V 14 Z"],
  },
  "2": {
    char: "2",
    width: 94,
    height: H,
    paths: [
      "M 6,34 A 41,34 0 0 1 88,34 C 88,58 64,72 34,90 H 92 V 110 H 4 V 92 C 36,68 66,54 66,34 A 19,14 0 0 0 28,34 Z",
    ],
  },
  "3": {
    char: "3",
    width: 92,
    height: H,
    paths: [
      "M 8,0 H 62 A 30,29 0 0 1 62,58 H 32 V 40 H 60 A 10,10 0 0 0 60,20 H 8 Z",
      "M 32,46 H 62 A 30,32 0 0 1 62,110 H 8 V 90 H 60 A 12,12 0 0 0 60,66 H 32 Z",
    ],
  },
  "4": {
    char: "4",
    width: 100,
    height: H,
    paths: [
      "M 62,0 H 84 V 66 H 100 V 86 H 84 V 110 H 62 V 86 H 0 V 66 L 56,0 Z M 26,66 H 62 V 26 Z",
    ],
    evenOdd: true,
  },
  "5": {
    char: "5",
    width: 92,
    height: H,
    paths: [
      "M 6,0 H 88 V 20 H 28 V 42 H 58 A 34,34 0 0 1 58,110 H 6 V 90 H 58 A 14,14 0 0 0 58,62 H 6 Z",
    ],
  },
  "6": {
    char: "6",
    width: 96,
    height: H,
    evenOdd: true,
    paths: [
      "M 50,0 H 78 L 42,42 A 42,36 0 1 1 8,74 C 8,54 20,34 50,0 Z M 50,58 A 20,16 0 1 0 50,90 A 20,16 0 1 0 50,58 Z",
    ],
  },
  "7": {
    char: "7",
    width: 92,
    height: H,
    paths: ["M 0,0 H 92 V 20 L 42,110 H 18 L 66,20 H 0 Z"],
  },
  "8": {
    char: "8",
    width: 96,
    height: H,
    evenOdd: true,
    paths: [
      "M 48,0 A 40,28 0 1 0 48,56 A 40,28 0 1 0 48,0 Z M 48,16 A 18,12 0 1 0 48,40 A 18,12 0 1 0 48,16 Z",
      "M 48,50 A 44,30 0 1 0 48,110 A 44,30 0 1 0 48,50 Z M 48,68 A 22,13 0 1 0 48,94 A 22,13 0 1 0 48,68 Z",
    ],
  },
  "9": {
    char: "9",
    width: 96,
    height: H,
    evenOdd: true,
    paths: [
      "M 46,110 H 18 L 54,68 A 42,36 0 1 1 88,36 C 88,56 76,76 46,110 Z M 46,20 A 20,16 0 1 0 46,52 A 20,16 0 1 0 46,20 Z",
    ],
  },
  "-": {
    char: "-",
    width: 52,
    height: H,
    paths: ["M 0,46 H 52 V 64 H 0 Z"],
  },
  ".": {
    char: ".",
    width: 24,
    height: H,
    paths: ["M 0,86 H 24 V 110 H 0 Z"],
  },
  "+": {
    char: "+",
    width: 72,
    height: H,
    paths: ["M 26,20 H 46 V 90 H 26 Z", "M 0,45 H 72 V 65 H 0 Z"],
  },
  "/": {
    char: "/",
    width: 64,
    height: H,
    paths: ["M 44,0 H 64 L 20,110 H 0 Z"],
  },
};

/** Optical pair kerning adjustments for crisp display typography. */
const KERNING_PAIRS: Readonly<Record<string, number>> = {
  HA: 13,
  AR: 13,
  RP: 18,
  PI: 18,
  IA: 13,
  DE: 16,
  EV: 10,
  PR: 16,
  RE: 16,
  EX: 12,
  XI: 14,
  IL: 16,
  LE: 12,
  ET: 12,
  TO: 10,
  OM: 14,
  ME: 16,
  PS: 12,
  ST: 10,
  TE: 12,
  ER: 16,
  FI: 14,
  IN: 16,
  NA: 10,
  AN: 10,
  NC: 14,
  CE: 14,
  LT: 6,
  LO: 10,
  GO: 14,
  TA: 6,
  AT: 6,
  AV: 4,
  VA: 4,
  TO_: 10,
};

const DEFAULT_TRACKING = 16;

export interface WordmarkSegment {
  readonly text: string;
  readonly role?: "primary" | "accent" | "accentSecondary";
  /** Explicit hex color override for this segment */
  readonly fill?: string;
}

export interface LaidOutGlyph {
  readonly char: string;
  readonly x: number;
  readonly glyph: VectorGlyph;
  readonly segmentIndex: number;
}

export interface VectorWordLayout {
  readonly text: string;
  readonly width: number;
  readonly height: number;
  readonly glyphs: readonly LaidOutGlyph[];
}

/** Layout a string or multi-segment wordmark with optical kerning. */
export function layoutVectorText(
  input: string | readonly WordmarkSegment[],
  trackingScale = 1,
): VectorWordLayout {
  const segments: readonly WordmarkSegment[] =
    typeof input === "string" ? [{ text: input, role: "primary" }] : input;

  // Flatten characters while preserving segment ownership for cross-segment kerning
  const chars: Array<{ ch: string; segIdx: number }> = [];
  for (let s = 0; s < segments.length; s += 1) {
    const seg = segments[s];
    if (!seg) continue;
    const upper = seg.text.toUpperCase();
    for (let i = 0; i < upper.length; i += 1) {
      const ch = upper[i];
      if (ch) chars.push({ ch, segIdx: s });
    }
  }

  const glyphs: LaidOutGlyph[] = [];
  let cursorX = 0;

  for (let i = 0; i < chars.length; i += 1) {
    const entry = chars[i];
    if (!entry) continue;
    const { ch, segIdx } = entry;
    if (ch === " ") {
      cursorX += 46 * trackingScale;
      continue;
    }
    const glyph = WORDMARK_GLYPHS[ch];
    if (!glyph) {
      throw new Error(`Unsupported vector glyph '${ch}'`);
    }
    glyphs.push({ char: ch, x: cursorX, glyph, segmentIndex: segIdx });
    cursorX += glyph.width;

    const next = chars[i + 1];
    if (next && next.ch !== " ") {
      const pairGap = KERNING_PAIRS[`${ch}${next.ch}`] ?? DEFAULT_TRACKING;
      cursorX += pairGap * trackingScale;
    }
  }

  return {
    text: chars.map((c) => c.ch).join(""),
    width: Math.round(cursorX * 100) / 100,
    height: WORDMARK_CAP_HEIGHT,
    glyphs,
  };
}

/** Render a laid-out vector text block inside an SVG `<g>` transform. */
export function renderVectorTextGroup(
  layout: VectorWordLayout,
  fillOrResolver: string | ((segmentIndex: number) => string),
  options?: {
    readonly x?: number;
    readonly y?: number;
    readonly scale?: number;
    readonly id?: string;
  },
): string {
  const x = options?.x ?? 0;
  const y = options?.y ?? 0;
  const scale = options?.scale ?? 1;
  const idAttr = options?.id ? ` id="${options.id}"` : "";
  const transform =
    scale === 1
      ? `translate(${fmt(x)}, ${fmt(y)})`
      : `translate(${fmt(x)}, ${fmt(y)}) scale(${fmt(scale)})`;

  const uniformFill = typeof fillOrResolver === "string" ? fillOrResolver : null;
  const groupFillAttr = uniformFill ? ` fill="${uniformFill}"` : "";
  const parts: string[] = [`<g${idAttr} transform="${transform}"${groupFillAttr}>`];

  for (const item of layout.glyphs) {
    const fillRuleAttr = item.glyph.evenOdd ? ' fill-rule="evenodd"' : "";
    const segFill =
      typeof fillOrResolver === "string" ? "" : ` fill="${fillOrResolver(item.segmentIndex)}"`;
    parts.push(`  <g transform="translate(${fmt(item.x)}, 0)"${segFill}>`);
    for (const d of item.glyph.paths) {
      parts.push(`    <path d="${d}"${fillRuleAttr}/>`);
    }
    parts.push("  </g>");
  }
  parts.push("</g>");
  return parts.join("\n");
}
