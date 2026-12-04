import { describe, expect, it } from "vitest";

import { themes } from "@/config/themes";
import {
  compositeColors,
  contrastRatio,
  themeContrastPairs,
  themeToCssVars,
} from "@/lib/theme";

const controlBorderByTheme = {
  artisan: "#9C7F62",
  coffee: "#8E7358",
  boutique: "#8E7358",
} as const;

describe("themes", () => {
  it("maps font roles to the loaded font variables", () => {
    const vars = themeToCssVars(themes.artisan);
    expect(vars["--font-body"]).toBe("var(--font-source-serif)");
    expect(vars["--font-display"]).toBe("var(--font-source-serif)");
    expect(themeToCssVars(themes.coffee)["--font-body"]).toBe(
      "var(--font-jost)",
    );
  });

  it("computes known contrast ratios", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
    expect(contrastRatio("#123456", "#123456")).toBeCloseTo(1, 5);
  });

  it("composites alpha colors", () => {
    expect(compositeColors("#000000", "#FFFFFF", 0.5)).toBe("#808080");
    expect(compositeColors("#000000", "#FFFFFF", 0)).toBe("#ffffff");
    expect(compositeColors("#000000", "#FFFFFF", 1)).toBe("#000000");
  });

  it.each(Object.entries(themes))(
    "%s meets contrast requirements",
    (_name, theme) => {
      const pairs = themeContrastPairs(theme);
      expect(pairs.length).toBeGreaterThan(8);
      for (const pair of pairs) {
        expect(
          contrastRatio(pair.foreground, pair.background),
        ).toBeGreaterThanOrEqual(pair.minimum);
      }
    },
  );

  it.each(Object.entries(themes))(
    "%s composited bands meet contrast",
    (_name, theme) => {
      const heroCaptionBackground = compositeColors(
        theme.colors.ink,
        "#FFFFFF",
        0.8,
      );

      expect(
        contrastRatio(theme.colors.cream, theme.colors.red),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(theme.colors.cream, heroCaptionBackground),
      ).toBeGreaterThanOrEqual(4.5);
    },
  );

  it.each(Object.entries(themes))(
    "%s emits a control border token",
    (name, theme) => {
      expect(themeToCssVars(theme)["--color-control-border"]).toBe(
        controlBorderByTheme[name as keyof typeof controlBorderByTheme],
      );
    },
  );
});
