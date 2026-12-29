/**
 * Generalized BrandSpec schema, bilateral mark builder, and geometric invariant checker.
 */

import {
  type BoundingBox,
  type Pt,
  computeBounds,
  mirrorPoly,
  symPoly,
} from "./dsl.ts";
import {
  ARTBOARD,
  type BrandColors,
  type BrandTheme,
  type ChannelBadgeSpec,
  DEFAULT_BASE_COLORS,
  type MarkPalette,
  createChannelBadges,
  createMarkPalettes,
} from "./tokens.ts";
import { type VectorWordLayout, type WordmarkSegment, layoutVectorText } from "./wordmark.ts";

export type FacetRole = "primary" | "secondary" | "accent" | "accentSecondary";

export interface MarkPolygonShape {
  readonly kind: "polygon";
  readonly id: string;
  readonly group: string;
  readonly role: FacetRole;
  readonly side: "left" | "right" | "center" | "free";
  readonly points: readonly Pt[];
}

export interface MarkPathShape {
  readonly kind: "path";
  readonly id: string;
  readonly group: string;
  readonly role: FacetRole;
  readonly side: "left" | "right" | "center" | "free";
  readonly d: string;
  readonly fillRule?: "evenodd" | "nonzero";
  /** Sampled anchor points used for bounds, blueprint vertices, and terminal rasterization. */
  readonly anchors: readonly Pt[];
}

export type MarkShape = MarkPolygonShape | MarkPathShape;

export interface PairedPolygonInput {
  readonly id: string;
  readonly group: string;
  readonly role: FacetRole;
  readonly left: readonly Pt[];
}

export interface CenterPolygonInput {
  readonly id: string;
  readonly group: string;
  readonly role: FacetRole;
  /** Left-half spine from `(axisX, yTop)` to `(axisX, yBottom)` — automatically mirrored via `symPoly`. */
  readonly leftHalf: readonly Pt[];
}

export interface BrandMarkDefinition {
  /** Whether bilateral symmetry across `ARTBOARD.axisX` should be asserted by invariant tests. */
  readonly symmetric: boolean;
  /** Shapes in z-order (back to front). */
  readonly shapes: readonly MarkShape[];
  /** Closed polygon silhouette contour used for die-cut backing on light/transparent themes and drop shadows. */
  readonly backingPolygon?: readonly Pt[];
  /** Optional SVG path silhouette backing (for curved asymmetric marks). */
  readonly backingPaths?: readonly string[];
  /** Optional construction circles rendered in `blueprint: true` mode. */
  readonly blueprintCircles?: readonly {
    readonly cx: number;
    readonly cy: number;
    readonly r: number;
    readonly dashed?: boolean;
  }[];
  /** Computed bounding box across all vertices/anchors. */
  readonly bounds: BoundingBox;
  /** Flat list of all vertices/anchors. */
  readonly vertices: readonly Pt[];
}

export interface BrandSpecInput {
  /** URL/file-safe slug (e.g. "exiletome", "pster-finance", "harpia") */
  readonly slug: string;
  /** Human display name (e.g. "ExileTome", "Pster Finance") */
  readonly displayName: string;
  /** Short uppercase tagline for OG social cards */
  readonly tagline: string;
  /** Short subtitle / URL line for OG social cards (e.g. "Rust + Tauri v2  |  github.com/J-Pster/exiletome") */
  readonly subTagline: string;
  /** Wordmark segments (e.g. [{ text: "EXILE", role: "primary" }, { text: "TOME", role: "accent" }]) */
  readonly wordmark: readonly WordmarkSegment[];
  /** Wordmark optical tracking multiplier (default 1.0) */
  readonly wordmarkTracking?: number;
  /** Color tokens (partial overrides merged on top of Harpia standard obsidian defaults) */
  readonly colors: Partial<BrandColors> & { readonly accent: string };
  /** Mark geometry definition */
  readonly mark: BrandMarkDefinition;
  /** Optional custom banner layout tuning */
  readonly banner?: {
    readonly gap?: number;
    readonly maxMarkHeight?: number;
    readonly maxTextScale?: number;
  };
}

export interface BrandSpec {
  readonly slug: string;
  readonly displayName: string;
  readonly tagline: string;
  readonly subTagline: string;
  readonly wordmarkSegments: readonly WordmarkSegment[];
  readonly wordmarkLayout: VectorWordLayout;
  readonly colors: BrandColors;
  readonly palettes: Readonly<Record<BrandTheme, MarkPalette>>;
  readonly channelBadges: Readonly<Record<"preview" | "dev", ChannelBadgeSpec>>;
  readonly mark: BrandMarkDefinition;
  readonly banner: {
    readonly gap: number;
    readonly maxMarkHeight: number;
    readonly maxTextScale: number;
  };
}

/**
 * Helper to construct a mathematically symmetric bilateral BrandMarkDefinition
 * from left-half paired polygons, center symmetric spines, and optional paths.
 * Renders shapes in canonical z-order: secondary -> primary -> accent -> accentSecondary.
 */
export function buildSymmetricMark(input: {
  readonly paired?: readonly PairedPolygonInput[];
  readonly centered?: readonly CenterPolygonInput[];
  readonly paths?: readonly MarkPathShape[];
  readonly backingLeftHalf?: readonly Pt[];
  readonly blueprintCircles?: BrandMarkDefinition["blueprintCircles"];
}): BrandMarkDefinition {
  const axis = ARTBOARD.axisX;
  const secondary: MarkShape[] = [];
  const primary: MarkShape[] = [];
  const accent: MarkShape[] = [];
  const accentSecondary: MarkShape[] = [];

  const pushBucket = (shape: MarkShape): void => {
    if (shape.role === "secondary") secondary.push(shape);
    else if (shape.role === "accent") accent.push(shape);
    else if (shape.role === "accentSecondary") accentSecondary.push(shape);
    else primary.push(shape);
  };

  for (const spec of input.paired ?? []) {
    pushBucket({
      kind: "polygon",
      id: `${spec.id}-left`,
      group: spec.group,
      role: spec.role,
      side: "left",
      points: spec.left,
    });
    pushBucket({
      kind: "polygon",
      id: `${spec.id}-right`,
      group: spec.group,
      role: spec.role,
      side: "right",
      points: mirrorPoly(spec.left, axis),
    });
  }

  for (const spec of input.centered ?? []) {
    pushBucket({
      kind: "polygon",
      id: spec.id,
      group: spec.group,
      role: spec.role,
      side: "center",
      points: symPoly(spec.leftHalf, axis),
    });
  }

  for (const shape of input.paths ?? []) {
    pushBucket(shape);
  }

  const shapes = [...secondary, ...primary, ...accent, ...accentSecondary];
  const vertices = shapes.flatMap((s) => (s.kind === "polygon" ? s.points : s.anchors));
  const bounds = computeBounds(vertices);
  const backingPolygon = input.backingLeftHalf ? symPoly(input.backingLeftHalf, axis) : undefined;

  return {
    symmetric: true,
    shapes,
    backingPolygon,
    blueprintCircles: input.blueprintCircles,
    bounds,
    vertices,
  };
}

/**
 * Helper to construct a freeform (non-symmetric, e.g. monogram "P") BrandMarkDefinition.
 */
export function buildFreeformMark(input: {
  readonly shapes: readonly MarkShape[];
  readonly backingPolygon?: readonly Pt[];
  readonly backingPaths?: readonly string[];
  readonly blueprintCircles?: BrandMarkDefinition["blueprintCircles"];
}): BrandMarkDefinition {
  const vertices = input.shapes.flatMap((s) => (s.kind === "polygon" ? s.points : s.anchors));
  const bounds = computeBounds(vertices);
  return {
    symmetric: false,
    shapes: input.shapes,
    backingPolygon: input.backingPolygon,
    backingPaths: input.backingPaths,
    blueprintCircles: input.blueprintCircles,
    bounds,
    vertices,
  };
}

/** Compile a declarative BrandSpecInput into a validated BrandSpec ready for rendering. */
export function createBrandSpec(input: BrandSpecInput): BrandSpec {
  const colors: BrandColors = {
    ...DEFAULT_BASE_COLORS,
    ...input.colors,
  };
  const palettes = createMarkPalettes(colors);
  const channelBadges = createChannelBadges(colors);
  const wordmarkLayout = layoutVectorText(input.wordmark, input.wordmarkTracking ?? 1);

  return {
    slug: input.slug,
    displayName: input.displayName,
    tagline: input.tagline,
    subTagline: input.subTagline,
    wordmarkSegments: input.wordmark,
    wordmarkLayout,
    colors,
    palettes,
    channelBadges,
    mark: input.mark,
    banner: {
      gap: input.banner?.gap ?? 62,
      maxMarkHeight: input.banner?.maxMarkHeight ?? 242,
      maxTextScale: input.banner?.maxTextScale ?? 1.0,
    },
  };
}

/**
 * Verify mathematical invariants for any BrandSpec (safe bounds, finite vertices,
 * and exact bilateral symmetry when `spec.mark.symmetric === true`).
 * Returns an array of error messages (empty means 100% valid).
 */
export function checkBrandInvariants(spec: BrandSpec): string[] {
  const errors: string[] = [];

  for (const [x, y] of spec.mark.vertices) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      errors.push(`Non-finite vertex (${x}, ${y}) in ${spec.slug}`);
    }
    if (x < 30 || x > ARTBOARD.size - 30 || y < 30 || y > ARTBOARD.size - 30) {
      errors.push(`Vertex (${x}, ${y}) exceeds safe artboard margin in ${spec.slug}`);
    }
  }

  if (spec.mark.symmetric) {
    const byId = new Map(spec.mark.shapes.map((s) => [s.id, s]));
    for (const shape of spec.mark.shapes) {
      if (shape.side === "left") {
        const rightId = shape.id.replace(/-left$/, "-right");
        const right = byId.get(rightId);
        if (!right) {
          errors.push(`Missing mirrored counterpart '${rightId}' for '${shape.id}'`);
          continue;
        }
        if (shape.kind === "polygon" && right.kind === "polygon") {
          if (shape.points.length !== right.points.length) {
            errors.push(`Vertex count mismatch between ${shape.id} and ${rightId}`);
            continue;
          }
          const n = shape.points.length;
          for (let i = 0; i < n; i += 1) {
            const lp = shape.points[i];
            const rp = right.points[n - 1 - i];
            if (!lp || !rp) continue;
            if (
              Math.abs(lp[0] + rp[0] - 2 * ARTBOARD.axisX) > 0.05 ||
              Math.abs(lp[1] - rp[1]) > 0.05
            ) {
              errors.push(`Asymmetry in ${shape.id}[${i}]: (${lp}) vs (${rp})`);
            }
          }
        }
      } else if (shape.side === "center" && shape.kind === "polygon") {
        for (const [x, y] of shape.points) {
          const mx = 2 * ARTBOARD.axisX - x;
          const ok = shape.points.some(
            ([ox, oy]) => Math.abs(ox - mx) < 0.05 && Math.abs(oy - y) < 0.05,
          );
          if (!ok) {
            errors.push(`Centered polygon '${shape.id}' asymmetric at (${x}, ${y})`);
          }
        }
      }
    }

    const leftMargin = spec.mark.bounds.minX;
    const rightMargin = ARTBOARD.size - spec.mark.bounds.maxX;
    if (Math.abs(leftMargin - rightMargin) > 0.5) {
      errors.push(
        `Unbalanced horizontal margins in symmetric mark '${spec.slug}': left=${leftMargin}, right=${rightMargin}`,
      );
    }
  }

  return errors;
}
