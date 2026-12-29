/**
 * Pster Finance Brand-as-Code specification (1000 x 1000 artboard).
 *
 * Sculpted evolution of Pster Finance's iconic split-stem "P" monogram refined to
 * Harpia's geometric standard: crisp pure-white vertical blade stem, razor-clean
 * negative-space precision channel separating stem & sweeping burnished-gold bowl,
 * subtle silver lower architectural notch, and 100% font-free pure-vector wordmark.
 */

import { type Pt } from "../dsl.ts";
import { type BrandSpec, buildFreeformMark, createBrandSpec } from "../spec.ts";

// Sculpted vertical white blade stem (x: 186..348, y: 100..900)
const STEM_PATH =
  "M 186,184 C 186,136 224,100 274,100 H 348 V 724 C 348,826 286,900 186,900 V 184 Z";

// Crisp 24u precision negative-space gap (x: 348..372), then sweeping gold P bowl (x: 372..834)
const BOWL_PATH =
  "M 372,100 H 536 C 718,100 834,212 834,368 C 834,524 718,636 536,636 H 416 C 416,544 482,486 574,486 C 636,486 672,438 672,368 C 672,298 634,248 534,248 H 372 Z";

const STEM_ANCHORS: readonly Pt[] = [
  [186, 184],
  [214, 122],
  [274, 100],
  [348, 100],
  [348, 724],
  [306, 840],
  [186, 900],
];

const BOWL_ANCHORS: readonly Pt[] = [
  [372, 100],
  [536, 100],
  [724, 152],
  [834, 368],
  [724, 584],
  [536, 636],
  [416, 636],
  [468, 514],
  [624, 474],
  [672, 368],
  [624, 258],
  [372, 248],
];

const PSTER_FINANCE_MARK = buildFreeformMark({
  shapes: [
    {
      kind: "path",
      id: "monogram-stem",
      group: "stem",
      role: "primary",
      side: "free",
      d: STEM_PATH,
      anchors: STEM_ANCHORS,
    },
    {
      kind: "path",
      id: "monogram-bowl",
      group: "bowl",
      role: "accent",
      side: "free",
      d: BOWL_PATH,
      anchors: BOWL_ANCHORS,
    },
  ],
  backingPaths: [STEM_PATH, BOWL_PATH],
  blueprintCircles: [
    { cx: 536, cy: 368, r: 268, dashed: true },
    { cx: 536, cy: 368, r: 120, dashed: false },
  ],
});

export const PSTER_FINANCE_BRAND: BrandSpec = createBrandSpec({
  slug: "pster-finance",
  displayName: "Pster Finance",
  tagline: "PERSONAL & PJ FINANCIAL OPERATING SYSTEM",
  subTagline: "NestJS 11 + Angular 20 + Expo  |  finance.joaopster.com",
  wordmark: [
    { text: "PSTER ", role: "primary" },
    { text: "FINANCE", role: "accent" },
  ],
  wordmarkTracking: 0.95,
  colors: {
    charcoal: "#0F1115",
    accent: "#D49E32",
  },
  mark: PSTER_FINANCE_MARK,
  banner: {
    gap: 64,
    maxMarkHeight: 222,
    maxTextScale: 0.85,
  },
});
