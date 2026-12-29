import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  PRESETS,
  WORDMARK_GLYPHS,
  checkBrandInvariants,
  layoutVectorText,
  renderAppIconSvg,
  renderBannerSvg,
  renderFaviconSvg,
  renderInAppLogoSvg,
  renderLockupSvg,
  renderMarkSvg,
  renderOgCardSvg,
  renderTerminalMark,
  renderWordmarkSvg,
  type BrandChannel,
  type BrandTheme,
} from "../src/index.ts";

describe("pster-logo-generator — Harpia Brand-as-Code engine", () => {
  it("supports the entire A-Z alphabet, 0-9 digits, and symbols with pure-vector font-free paths", () => {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ 0123456789-.+/";
    const layout = layoutVectorText(alphabet);
    assert.ok(layout.width > 3000);
    assert.equal(layout.height, 110);

    for (const ch of "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-.+/") {
      const glyph = WORDMARK_GLYPHS[ch];
      assert.ok(glyph, `missing glyph for '${ch}'`);
      assert.ok(glyph.width > 0);
      assert.ok(glyph.paths.length > 0);
    }

    assert.throws(() => layoutVectorText("@"), /Unsupported vector glyph/);
  });

  it("enforces geometric invariants across all built-in presets (symmetry, finite bounds, safe margins)", () => {
    for (const [key, spec] of Object.entries(PRESETS)) {
      const errors = checkBrandInvariants(spec);
      assert.deepEqual(errors, [], `invariant errors in preset '${key}': ${errors.join("; ")}`);
    }
  });

  it("compiles deterministic, font-free SVGs across every theme, channel, banner, and lockup", () => {
    const themes: readonly BrandTheme[] = [
      "dark",
      "light",
      "transparent",
      "mono-light",
      "mono-dark",
      "accent",
    ];
    const channels: readonly BrandChannel[] = ["prod", "preview", "dev"];

    for (const spec of Object.values(PRESETS)) {
      for (const theme of themes) {
        const svg1 = renderMarkSvg(spec, { theme });
        const svg2 = renderMarkSvg(spec, { theme });
        assert.equal(svg1, svg2);
        assert.ok(svg1.startsWith("<svg "));
        assert.ok(svg1.trimEnd().endsWith("</svg>"));
        assert.ok(!svg1.includes("NaN"));
        assert.ok(!svg1.includes("Infinity"));
        assert.ok(!svg1.includes("<text"));
      }

      for (const channel of channels) {
        const icon = renderAppIconSvg(spec, { channel });
        assert.ok(!icon.includes("NaN"));
        assert.ok(!icon.includes("<text"));
        if (channel === "prod") {
          assert.ok(!icon.includes("channel-badge"));
        } else {
          assert.ok(icon.includes("channel-badge"));
        }
      }

      const blueprint = renderMarkSvg(spec, { blueprint: true });
      assert.ok(blueprint.includes(`${spec.slug}-blueprint-guides`));
      assert.ok(!blueprint.includes("NaN"));

      const favicon = renderFaviconSvg(spec);
      assert.ok(favicon.includes(`${spec.slug}-plate-bg`));

      const inApp = renderInAppLogoSvg(spec);
      assert.ok(inApp.includes(`${spec.slug}-backing`));

      const wordmark = renderWordmarkSvg(spec, { theme: "dark" });
      assert.ok(!wordmark.includes("<text"));
      assert.ok(!wordmark.includes("NaN"));

      const lockup = renderLockupSvg(spec, { theme: "light", background: true });
      assert.ok(!lockup.includes("<text"));
      assert.ok(lockup.includes(`${spec.slug}-backing`));

      const banner = renderBannerSvg(spec, { theme: "dark" });
      assert.ok(banner.includes('viewBox="0 0 1280 360"'));
      assert.ok(!banner.includes("<text"));
      assert.ok(!banner.includes("NaN"));

      const og = renderOgCardSvg(spec);
      assert.ok(og.includes('viewBox="0 0 1200 630"'));
      const escapedTagline = spec.tagline.replaceAll("&", "&amp;");
      assert.ok(og.includes(escapedTagline));

      const termColor = renderTerminalMark(spec, { width: 28, color: true });
      const termPlain = renderTerminalMark(spec, { width: 28, color: false });
      assert.ok(termColor.includes("\x1b["));
      assert.ok(!termPlain.includes("\x1b["));
      assert.ok(termPlain.split("\n").length >= 8);
    }
  });
});
