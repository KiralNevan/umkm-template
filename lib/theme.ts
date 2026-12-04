import type { CSSProperties } from "react";

import type { Theme } from "@/config/types";

function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace("#", "");
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
  ];
}

function rgbToHex(rgb: [number, number, number]): string {
  return `#${rgb
    .map((channel) => Math.round(channel).toString(16).padStart(2, "0"))
    .join("")}`;
}

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(foreground: string, background: string): number {
  const a = luminance(foreground);
  const b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export function compositeColors(
  foreground: string,
  background: string,
  alpha: number,
): string {
  const clamped = Math.min(1, Math.max(0, alpha));
  const fg = hexToRgb(foreground);
  const bg = hexToRgb(background);

  return rgbToHex(
    fg.map((channel, index) =>
      Math.round(channel * clamped + bg[index] * (1 - clamped)),
    ) as [number, number, number],
  );
}

export function themeContrastPairs(theme: Theme) {
  return [
    {
      foreground: theme.colors.foreground,
      background: theme.colors.background,
      minimum: 4.5,
    },
    {
      foreground: theme.colors.foreground,
      background: theme.colors.surface,
      minimum: 4.5,
    },
    {
      foreground: theme.colors.mutedForeground,
      background: theme.colors.background,
      minimum: 4.5,
    },
    {
      foreground: theme.colors.accent,
      background: theme.colors.background,
      minimum: 4.5,
    },
    {
      foreground: theme.colors.link,
      background: theme.colors.background,
      minimum: 4.5,
    },
    {
      foreground: theme.colors.primaryForeground,
      background: theme.colors.primary,
      minimum: 4.5,
    },
    {
      foreground: theme.colors.accentForeground,
      background: theme.colors.accent,
      minimum: 4.5,
    },
    {
      foreground: theme.colors.background,
      background: theme.colors.ink,
      minimum: 4.5,
    },
    {
      foreground: theme.colors.gold,
      background: theme.colors.ink,
      minimum: 4.5,
    },
    {
      foreground: theme.colors.controlBorder,
      background: theme.colors.background,
      minimum: 3,
    },
    {
      foreground: theme.colors.controlBorder,
      background: theme.colors.surface,
      minimum: 3,
    },
    {
      foreground: theme.colors.focus,
      background: theme.colors.background,
      minimum: 3,
    },
    {
      foreground: theme.colors.cream,
      background: theme.colors.red,
      minimum: 4.5,
    },
    {
      // Worst case: caption overlay on the lightest possible hero image.
      foreground: theme.colors.cream,
      background: compositeColors(theme.colors.ink, "#FFFFFF", 0.8),
      minimum: 4.5,
    },
  ];
}

export type ThemeCssVars = CSSProperties & Record<`--${string}`, string>;

export function themeToCssVars(theme: Theme): ThemeCssVars {
  const font = (role: "serif" | "sans") =>
    role === "serif" ? "var(--font-source-serif)" : "var(--font-jost)";

  return {
    "--color-ink": theme.colors.ink,
    "--color-cocoa": theme.colors.cocoa,
    "--color-clay": theme.colors.clay,
    "--color-cream": theme.colors.cream,
    "--color-sand": theme.colors.sand,
    "--color-linen": theme.colors.linen,
    "--color-gold": theme.colors.gold,
    "--color-gold-deep": theme.colors.goldDeep,
    "--color-green": theme.colors.green,
    "--color-red": theme.colors.red,
    "--color-background": theme.colors.background,
    "--color-surface": theme.colors.surface,
    "--color-surface-muted": theme.colors.surfaceMuted,
    "--color-foreground": theme.colors.foreground,
    "--color-muted-foreground": theme.colors.mutedForeground,
    "--color-border": theme.colors.border,
    "--color-control-border": theme.colors.controlBorder,
    "--color-primary": theme.colors.primary,
    "--color-primary-foreground": theme.colors.primaryForeground,
    "--color-accent": theme.colors.accent,
    "--color-accent-foreground": theme.colors.accentForeground,
    "--color-link": theme.colors.link,
    "--color-focus": theme.colors.focus,
    "--color-success": theme.colors.success,
    "--color-danger": theme.colors.danger,
    "--color-wa": theme.colors.wa,
    "--font-body": font(theme.fonts.body),
    "--font-display": font(theme.fonts.display),
  } as ThemeCssVars;
}
