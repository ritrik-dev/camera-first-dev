/**
 * colors.ts — STEP 2 of the token chain.
 *
 * Assigns SEMANTIC meaning to raw palette values, for both light and dark
 * modes. Components must only ever reference these semantic tokens — never the
 * raw palette — so that light/dark and future re-brands resolve from one place.
 */
import { palette } from './palette.js';

/** The shape every theme mode must satisfy. */
export interface SemanticColors {
  // Surfaces
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceSunken: string;

  // Content
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  textInverse: string;
  textOnBrand: string;

  // Brand / interactive
  brand: string;
  brandHover: string;
  brandPressed: string;
  brandSubtle: string;
  onBrand: string;

  // Borders & dividers
  border: string;
  borderStrong: string;
  divider: string;

  // Feedback
  success: string;
  successSubtle: string;
  warning: string;
  warningSubtle: string;
  danger: string;
  dangerSubtle: string;

  // Field states
  fieldBackground: string;
  fieldBorder: string;
  fieldBorderFocused: string;
  placeholder: string;

  // Overlays (mode-independent but exposed via the theme for convenience)
  scrim: string;

  // Misc
  ripple: string;
  skeleton: string;
}

const light: SemanticColors = {
  background: palette.neutral[0],
  surface: palette.neutral[0],
  surfaceElevated: palette.neutral[0],
  surfaceSunken: palette.neutral[50],

  textPrimary: palette.neutral[900],
  textSecondary: palette.neutral[600],
  textTertiary: palette.neutral[400],
  textInverse: palette.neutral[0],
  textOnBrand: palette.neutral[0],

  brand: palette.brand[500],
  brandHover: palette.brand[600],
  brandPressed: palette.brand[700],
  brandSubtle: palette.brand[50],
  onBrand: palette.neutral[0],

  border: palette.neutral[200],
  borderStrong: palette.neutral[300],
  divider: palette.neutral[100],

  success: palette.success[500],
  successSubtle: palette.success[100],
  warning: palette.warning[500],
  warningSubtle: palette.warning[100],
  danger: palette.danger[500],
  dangerSubtle: palette.danger[100],

  fieldBackground: palette.neutral[50],
  fieldBorder: palette.neutral[200],
  fieldBorderFocused: palette.brand[500],
  placeholder: palette.neutral[400],

  scrim: palette.overlay.scrim,

  ripple: 'rgba(0,0,0,0.08)',
  skeleton: palette.neutral[100],
};

const dark: SemanticColors = {
  background: palette.neutral[950],
  surface: palette.neutral[900],
  surfaceElevated: palette.neutral[800],
  surfaceSunken: palette.neutral[1000],

  textPrimary: palette.neutral[50],
  textSecondary: palette.neutral[300],
  textTertiary: palette.neutral[500],
  textInverse: palette.neutral[900],
  textOnBrand: palette.neutral[0],

  brand: palette.brand[400],
  brandHover: palette.brand[300],
  brandPressed: palette.brand[200],
  brandSubtle: palette.brand[900],
  onBrand: palette.neutral[1000],

  border: palette.neutral[800],
  borderStrong: palette.neutral[700],
  divider: palette.neutral[800],

  success: palette.success[500],
  successSubtle: 'rgba(22,163,74,0.18)',
  warning: palette.warning[500],
  warningSubtle: 'rgba(217,119,6,0.18)',
  danger: palette.danger[500],
  dangerSubtle: 'rgba(220,38,38,0.18)',

  fieldBackground: palette.neutral[800],
  fieldBorder: palette.neutral[700],
  fieldBorderFocused: palette.brand[400],
  placeholder: palette.neutral[500],

  scrim: palette.overlay.scrim,

  ripple: 'rgba(255,255,255,0.10)',
  skeleton: palette.neutral[800],
};

export type ColorScheme = 'light' | 'dark';

export const colorSchemes: Record<ColorScheme, SemanticColors> = { light, dark };
