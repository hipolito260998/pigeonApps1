/**
 * Semantic Design Tokens for Pigeon Apps ("Cuaderno del Palomar")
 * Tailored for 50+ colombófilos: high contrast (WCAG AAA target), warm glare-free paper canvas,
 * deep loft green primary, and brass ring gold accents.
 */

import { Platform } from "react-native";

export const LoftColors = {
  primary: "#166534",
  primaryDark: "#14532D",
  primarySoft: "#E8F5EC",
  primaryBorder: "#86EFAC",

  accent: "#9A6700",
  accentSoft: "#FEF3C7",
  accentBorder: "#F59E0B",

  canvas: "#F6F4EE",
  surface: "#FFFFFF",
  surfaceMuted: "#EFECE3",

  ink: "#1C1917",
  inkSecondary: "#44403C",
  placeholder: "#78716C",

  border: "#D6D1C4",
  borderSubtle: "#E7E3D8",

  maleBg: "#DBEAFE",
  maleInk: "#1E40AF",
  maleBorder: "#93C5FD",

  femaleBg: "#FCE7F3",
  femaleInk: "#9D174D",
  femaleBorder: "#F9A8D4",

  danger: "#B91C1C",
  dangerSoft: "#FEE2E2",
  dangerBorder: "#FCA5A5",

  statusActiveBg: "#DCFCE7",
  statusActiveInk: "#166534",
  statusSoldBg: "#DBEAFE",
  statusSoldInk: "#1E40AF",
  statusRetiredBg: "#FEF3C7",
  statusRetiredInk: "#92400E",
  statusDeceasedBg: "#FEE2E2",
  statusDeceasedInk: "#991B1B",
} as const;

const tintColorLight = LoftColors.primary;
const tintColorDark = "#fff";

export const Colors = {
  light: {
    text: LoftColors.ink,
    background: LoftColors.canvas,
    tint: tintColorLight,
    icon: LoftColors.inkSecondary,
    tabIconDefault: LoftColors.inkSecondary,
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: "#ECEDEE",
    background: "#151718",
    tint: tintColorDark,
    icon: "#9BA1A6",
    tabIconDefault: "#9BA1A6",
    tabIconSelected: tintColorDark,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "'Atkinson Hyperlegible', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'Atkinson Hyperlegible', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
