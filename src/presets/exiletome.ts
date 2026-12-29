/**
 * ExileTome Brand-as-Code specification (1000 x 1000 artboard, symmetry axis x = 500).
 *
 * Sculpted Winged Arcane Grimoire + Gothic Compass Spire + Emerald Oracle Gem.
 * Built in Harpia's faceted geometric discipline: layered fanning parchment blades
 * separated by crisp negative-space channels, silver depth ribs, burnished brass
 * spine clasp, and a razor-sharp central compass spire with a framed emerald core.
 *
 * Every paired facet is authored once on the left half and mathematically mirrored
 * across `ARTBOARD.axisX` (x = 500).
 */

import { type Pt } from "../dsl.ts";
import { type BrandSpec, buildSymmetricMark, createBrandSpec } from "../spec.ts";
import { ARTBOARD } from "../tokens.ts";

const AXIS = ARTBOARD.axisX;

// Master construction grid anchors (ensures crisp 18-24u negative-space channels)
const EXILETOME_MARK = buildSymmetricMark({
  paired: [
    // Layer 3 (outermost back parchment wing — silver depth shadow)
    {
      id: "page-wing-outer",
      group: "codex",
      role: "secondary",
      left: [
        [176, 250],
        [308, 304],
        [278, 330],
        [192, 298],
        [168, 526],
        [218, 666],
        [182, 682],
        [136, 534],
        [156, 286],
      ],
    },
    // Layer 2 (mid fanned parchment blade — crisp white, separated cleanly from outer wing)
    {
      id: "page-wing-mid",
      group: "codex",
      role: "primary",
      left: [
        [222, 314],
        [434, 396],
        [448, 434],
        [252, 362],
        [226, 520],
        [268, 646],
        [232, 660],
        [190, 524],
      ],
    },
    // Layer 1 (front primary open folio — bold sculpted white plane with sweeping inner bevel)
    {
      id: "page-folio-front",
      group: "codex",
      role: "primary",
      left: [
        [272, 394],
        [454, 464],
        [462, 678],
        [306, 616],
        [258, 514],
      ],
    },
    // Silver lower folio bevel shadow tucked cleanly under the front page
    {
      id: "page-folio-shadow",
      group: "codex",
      role: "secondary",
      left: [
        [284, 632],
        [462, 702],
        [462, 754],
        [256, 672],
      ],
    },
    // Surgical brass corner clasp dart crowning the outermost folio edge (Harpia accent dart DNA)
    {
      id: "codex-brass-dart",
      group: "crest",
      role: "accent",
      left: [
        [186, 224],
        [276, 262],
        [244, 276],
        [176, 246],
      ],
    },
    // Lateral brass compass wings flanking the central spire (separated cleanly by negative space)
    {
      id: "compass-wing-flare",
      group: "compass",
      role: "accent",
      left: [
        [424, 304],
        [292, 336],
        [424, 368],
        [406, 336],
      ],
    },
  ],

  centered: [
    // Upper compass spire needle (stops cleanly above the framed emerald diamond)
    {
      id: "compass-spire-top",
      group: "compass",
      role: "accent",
      leftHalf: [
        [AXIS, 108],
        [452, 262],
        [AXIS, 232],
      ],
    },
    // Lower compass needle dagger descending smoothly along the book spine channel
    {
      id: "compass-spire-bottom",
      group: "compass",
      role: "accent",
      leftHalf: [
        [AXIS, 438],
        [456, 412],
        [478, 668],
        [AXIS, 752],
      ],
    },
    // Framed verdant emerald Oracle gem floating inside a crisp negative-space bezel
    {
      id: "oracle-emerald-gem",
      group: "compass",
      role: "accentSecondary",
      leftHalf: [
        [AXIS, 268],
        [442, 336],
        [AXIS, 404],
      ],
    },
    // Lower burnished brass spine chevron cradling the entire grimoire
    {
      id: "spine-chevron-outer",
      group: "spine",
      role: "accent",
      leftHalf: [
        [AXIS, 818],
        [232, 700],
        [192, 720],
        [334, 804],
        [AXIS, 886],
      ],
    },
    // Subtle silver inner spine keystone beneath the dagger point
    {
      id: "spine-keystone",
      group: "spine",
      role: "secondary",
      leftHalf: [
        [AXIS, 766],
        [460, 796],
        [AXIS, 816],
      ],
    },
  ],

  // Tight symmetric die-cut contour backing for light/transparent themes and icon elevation shadow
  backingLeftHalf: [
    [AXIS, 88],
    [434, 248],
    [292, 250],
    [182, 206],
    [140, 276],
    [118, 536],
    [172, 730],
    [322, 822],
    [AXIS, 906],
  ],

  blueprintCircles: [
    { cx: AXIS, cy: 336, r: 228, dashed: true },
    { cx: AXIS, cy: 336, r: 92, dashed: false },
  ],
});

export const EXILETOME_BRAND: BrandSpec = createBrandSpec({
  slug: "exiletome",
  displayName: "ExileTome",
  tagline: "LOCAL-FIRST PATH OF EXILE 2 COMPANION",
  subTagline: "Rust + Tauri v2  |  100% GGG ToS-Compliant",
  wordmark: [
    { text: "EXILE", role: "primary" },
    { text: "TOME", role: "accent" },
  ],
  wordmarkTracking: 1.0,
  colors: {
    charcoal: "#0F1115",
    accent: "#D6A954",
    accentSecondary: "#5DB075",
  },
  mark: EXILETOME_MARK,
  banner: {
    gap: 58,
    maxMarkHeight: 246,
    maxTextScale: 0.94,
  },
});
