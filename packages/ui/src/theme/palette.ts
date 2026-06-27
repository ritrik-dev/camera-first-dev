/**
 * palette.ts — STEP 1 of the one-way token chain.
 *
 *   palette → colors → tokens → ThemeProvider → components
 *
 * Raw, mode-agnostic color values only. Nothing here knows about "background"
 * or "text"; those semantic meanings are assigned in colors.ts. Changing the
 * brand identity should start (and mostly end) in this file.
 *
 * NOTE: `brand` is a placeholder blue pending Ritrik's visual direction
 * decision. When the brand color is locked, edit only these `brand` ramps and
 * the change propagates through the entire system.
 */

export const palette = {
  // Neutral ramp — warm-leaning grays.
  neutral: {
    0: '#FFFFFF',
    50: '#F7F7F8',
    100: '#EDEDF0',
    200: '#D9D9DF',
    300: '#BFBFC8',
    400: '#9A9AA6',
    500: '#74747F',
    600: '#55555E',
    700: '#3C3C44',
    800: '#26262C',
    900: '#161619',
    950: '#0C0C0E',
    1000: '#000000',
  },

  // Brand ramp — PLACEHOLDER blue. Replace when brand direction is locked.
  brand: {
    50: '#EAF1FF',
    100: '#D2E0FF',
    200: '#A6C1FF',
    300: '#7AA1FF',
    400: '#4E82FF',
    500: '#2563EB',
    600: '#1D4FD7',
    700: '#173FAC',
    800: '#122F80',
    900: '#0C2055',
  },

  // Feedback ramps.
  success: { 100: '#D8F5E3', 500: '#16A34A', 700: '#0F7A37' },
  warning: { 100: '#FFEFD0', 500: '#D97706', 700: '#9A5408' },
  danger: { 100: '#FBDDDD', 500: '#DC2626', 700: '#A21B1B' },

  // Fixed accents used in overlays / camera UI regardless of theme.
  overlay: {
    scrim: 'rgba(0,0,0,0.55)',
    onCameraText: '#FFFFFF',
  },
} as const;

export type Palette = typeof palette;
