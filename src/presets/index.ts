import { type BrandSpec } from "../spec.ts";
import { EXILETOME_BRAND } from "./exiletome.ts";
import { PSTER_FINANCE_BRAND } from "./pster-finance.ts";
import { PSTER_LOGO_BRAND } from "./pster-logo.ts";

export { EXILETOME_BRAND, PSTER_FINANCE_BRAND, PSTER_LOGO_BRAND };

export const PRESETS: Readonly<Record<string, BrandSpec>> = {
  "pster-logo": PSTER_LOGO_BRAND,
  exiletome: EXILETOME_BRAND,
  "pster-finance": PSTER_FINANCE_BRAND,
};
