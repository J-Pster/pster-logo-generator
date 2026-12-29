/**
 * Generalized Brand-as-Code palette tokens, themes, channels, and artboard specs.
 */

export interface BrandColors {
  /** Primary dark charcoal surface (default #0F1115 — Harpia standard) */
  readonly charcoal: string;
  /** Elevated charcoal surface for panels and cards */
  readonly charcoalElevated: string;
  /** Subtle grid/border tone */
  readonly charcoalBorder: string;
  /** Primary crisp white ink */
  readonly white: string;
  /** Secondary silver/cool shading facet fill */
  readonly silver: string;
  /** Muted secondary text tone (OG cards / blueprints) */
  readonly muted: string;
  /** Primary brand accent color (e.g., #D9531E, #D6A954, #D49E32) */
  readonly accent: string;
  /** Optional secondary accent color (e.g., #5DB075 verdant emerald for ExileTome) */
  readonly accentSecondary?: string;
  /** Preview channel badge fill */
  readonly previewAmber: string;
  /** Clean light paper surface */
  readonly paper: string;
  /** Blueprint construction guide cyan */
  readonly blueprintGuide: string;
}

export const DEFAULT_BASE_COLORS = {
  charcoal: "#0F1115",
  charcoalElevated: "#171A21",
  charcoalBorder: "#262B36",
  white: "#FFFFFF",
  silver: "#A2AAB6",
  muted: "#8B95A5",
  previewAmber: "#EAB308",
  paper: "#F8FAFC",
  blueprintGuide: "#38BDF8",
} as const;

export type BrandTheme = "dark" | "light" | "transparent" | "mono-light" | "mono-dark" | "accent";

export type BrandChannel = "prod" | "preview" | "dev";

export interface MarkPalette {
  /** Optional square canvas background, null for transparent */
  readonly background: string | null;
  /** Optional silhouette backing fill behind all facets (for light/transparent surfaces) */
  readonly backing: string | null;
  /** Primary facet fill */
  readonly primary: string;
  /** Secondary shading facet fill */
  readonly secondary: string;
  /** Secondary opacity override (useful for monochrome shaded variants) */
  readonly secondaryOpacity?: number;
  /** Primary signature accent fill */
  readonly accent: string;
  /** Secondary accent fill (falls back to primary accent) */
  readonly accentSecondary: string;
  /** Default wordmark ink color */
  readonly wordmark: string;
  /** Accent wordmark ink color (for two-tone wordmarks like EXILE + TOME) */
  readonly wordmarkAccent: string;
}

export function createMarkPalettes(colors: BrandColors): Readonly<Record<BrandTheme, MarkPalette>> {
  const accent2 = colors.accentSecondary ?? colors.accent;
  return {
    dark: {
      background: colors.charcoal,
      backing: null,
      primary: colors.white,
      secondary: colors.silver,
      accent: colors.accent,
      accentSecondary: accent2,
      wordmark: colors.white,
      wordmarkAccent: colors.accent,
    },
    light: {
      background: colors.paper,
      backing: colors.charcoal,
      primary: colors.white,
      secondary: colors.silver,
      accent: colors.accent,
      accentSecondary: accent2,
      wordmark: colors.charcoal,
      wordmarkAccent: colors.accent,
    },
    transparent: {
      background: null,
      backing: colors.charcoal,
      primary: colors.white,
      secondary: colors.silver,
      accent: colors.accent,
      accentSecondary: accent2,
      wordmark: colors.white,
      wordmarkAccent: colors.accent,
    },
    "mono-light": {
      background: null,
      backing: null,
      primary: colors.white,
      secondary: colors.white,
      secondaryOpacity: 0.62,
      accent: colors.white,
      accentSecondary: colors.white,
      wordmark: colors.white,
      wordmarkAccent: colors.white,
    },
    "mono-dark": {
      background: null,
      backing: null,
      primary: colors.charcoal,
      secondary: colors.charcoal,
      secondaryOpacity: 0.52,
      accent: colors.charcoal,
      accentSecondary: colors.charcoal,
      wordmark: colors.charcoal,
      wordmarkAccent: colors.charcoal,
    },
    accent: {
      background: null,
      backing: null,
      primary: colors.accent,
      secondary: colors.accent,
      secondaryOpacity: 0.58,
      accent: colors.accent,
      accentSecondary: accent2,
      wordmark: colors.accent,
      wordmarkAccent: colors.accent,
    },
  };
}

export interface ChannelBadgeSpec {
  readonly label: string;
  readonly fill: string;
  readonly ink: string;
}

export function createChannelBadges(
  colors: BrandColors,
): Readonly<Record<Exclude<BrandChannel, "prod">, ChannelBadgeSpec>> {
  return {
    preview: {
      label: "PRE",
      fill: colors.previewAmber,
      ink: colors.charcoal,
    },
    dev: {
      label: "DEV",
      fill: colors.accent,
      ink: colors.white,
    },
  };
}

export const ARTBOARD = {
  /** Canonical square mark coordinate system (0..1000) */
  size: 1000,
  /** Exact vertical bilateral symmetry axis */
  axisX: 500,
  /** Outer contour allowance for silhouette backing */
  backingStrokeWidth: 34,
} as const;
