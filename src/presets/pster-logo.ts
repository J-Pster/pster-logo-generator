/**
 * Pster Logo Generator self-hosted Brand-as-Code specification (1000 x 1000 artboard).
 *
 * Sculpted Architectural Vector Fountain-Pen Nib: crisp split nib blades separated
 * by a centered ink slit, faceted silver outer shoulder bevels, signature rust-orange
 * breather diamond & drafting collar accents — mathematically mirrored across x = 500.
 */

import { type BrandSpec, buildSymmetricMark, createBrandSpec } from "../spec.ts";
import { ARTBOARD } from "../tokens.ts";

const AXIS = ARTBOARD.axisX;

const PSTER_LOGO_MARK = buildSymmetricMark({
  paired: [
    // Faceted silver outer nib shoulder wings (separated cleanly from inner primary nib blades)
    {
      id: "nib-shoulder-wing",
      group: "nib",
      role: "secondary",
      left: [
        [334, 344],
        [218, 496],
        [314, 704],
        [342, 682],
        [268, 502],
        [362, 378],
      ],
    },
    // Primary crisp white split nib blade (carves exact central 22u ink slit & diamond breather cavity)
    {
      id: "nib-blade-main",
      group: "nib",
      role: "primary",
      left: [
        [489, 108],
        [489, 434],
        [436, 496],
        [489, 558],
        [489, 712],
        [374, 712],
        [296, 502],
        [388, 356],
      ],
    },
    // Surgical rust-orange precision shoulder darts (Harpia accent facet DNA)
    {
      id: "nib-accent-dart",
      group: "nib",
      role: "accent",
      left: [
        [318, 326],
        [366, 260],
        [372, 336],
        [334, 344],
      ],
    },
    // Sleek silver flanking ticks beside the base collar
    {
      id: "collar-side-bevel",
      group: "collar",
      role: "secondary",
      left: [
        [316, 752],
        [364, 752],
        [374, 868],
        [336, 846],
      ],
    },
  ],

  centered: [
    // Rust-orange breather diamond centered cleanly inside the nib cavity
    {
      id: "nib-breather-diamond",
      group: "core",
      role: "accent",
      leftHalf: [
        [AXIS, 444],
        [456, 496],
        [AXIS, 548],
      ],
    },
    // Sleek sculpted white ferrule collar at base (separated from nib by crisp 36u dark channel)
    {
      id: "nib-ferrule-collar",
      group: "collar",
      role: "primary",
      leftHalf: [
        [AXIS, 748],
        [384, 748],
        [394, 874],
        [AXIS, 896],
      ],
    },
  ],

  backingLeftHalf: [
    [AXIS, 86],
    [354, 244],
    [196, 496],
    [298, 730],
    [318, 864],
    [AXIS, 916],
  ],

  blueprintCircles: [
    { cx: AXIS, cy: 496, r: 248, dashed: true },
    { cx: AXIS, cy: 496, r: 84, dashed: false },
  ],
});

export const PSTER_LOGO_BRAND: BrandSpec = createBrandSpec({
  slug: "pster-logo",
  displayName: "Pster Logo Generator",
  tagline: "ZERO-DEPENDENCY BRAND-AS-CODE COMPILER",
  subTagline: "Parametric SVG + Pure-Vector Typography  |  github.com/J-Pster",
  wordmark: [
    { text: "PSTER ", role: "primary" },
    { text: "LOGO", role: "accent" },
  ],
  wordmarkTracking: 1.0,
  colors: {
    charcoal: "#0F1115",
    accent: "#D9531E",
  },
  mark: PSTER_LOGO_MARK,
  banner: {
    gap: 62,
    maxMarkHeight: 244,
    maxTextScale: 0.94,
  },
});
