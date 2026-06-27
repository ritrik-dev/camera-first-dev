/**
 * ThemeProvider — STEP 4 of the token chain.
 *
 * Merges the active color scheme with the mode-independent tokens into a single
 * `Theme` object, exposes it via context, and provides:
 *   - useTheme()        → the resolved Theme
 *   - useThemedStyles() → memoized StyleSheet factory bound to the Theme
 *
 * The provider can follow the OS color scheme or be pinned to light/dark.
 */
import React, { createContext, useContext, useMemo } from 'react';
import { StyleSheet, useColorScheme } from 'react-native';
import { colorSchemes, type ColorScheme, type SemanticColors } from './colors.js';
import {
  duration,
  radii,
  shadows,
  spacing,
  typography,
  zIndex,
  fontWeight,
  HIT_SLOP,
  MIN_TOUCH_SIZE,
} from './tokens.js';

export interface Theme {
  scheme: ColorScheme;
  colors: SemanticColors;
  spacing: typeof spacing;
  radii: typeof radii;
  typography: typeof typography;
  fontWeight: typeof fontWeight;
  shadows: typeof shadows;
  zIndex: typeof zIndex;
  duration: typeof duration;
  hitSlop: typeof HIT_SLOP;
  minTouchSize: number;
}

function buildTheme(scheme: ColorScheme): Theme {
  return {
    scheme,
    colors: colorSchemes[scheme],
    spacing,
    radii,
    typography,
    fontWeight,
    shadows,
    zIndex,
    duration,
    hitSlop: HIT_SLOP,
    minTouchSize: MIN_TOUCH_SIZE,
  };
}

const ThemeContext = createContext<Theme | null>(null);

export interface ThemeProviderProps {
  children: React.ReactNode;
  /** Pin to a specific mode. Omit to follow the OS setting. */
  forcedScheme?: ColorScheme;
}

export function ThemeProvider({ children, forcedScheme }: ThemeProviderProps) {
  const systemScheme = useColorScheme();
  const scheme: ColorScheme = forcedScheme ?? (systemScheme === 'dark' ? 'dark' : 'light');
  const theme = useMemo(() => buildTheme(scheme), [scheme]);
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

/** Access the resolved theme. Throws if used outside a ThemeProvider. */
export function useTheme(): Theme {
  const theme = useContext(ThemeContext);
  if (!theme) {
    throw new Error('useTheme must be used within a <ThemeProvider>.');
  }
  return theme;
}

/**
 * Build StyleSheet styles from a factory that receives the active theme.
 * The result is memoized per theme instance, so styles recompute only when the
 * color scheme changes.
 *
 *   const styles = useThemedStyles((t) =>
 *     StyleSheet.create({ box: { backgroundColor: t.colors.surface } }),
 *   );
 */
export function useThemedStyles<T extends StyleSheet.NamedStyles<T>>(
  factory: (theme: Theme) => T,
): T {
  const theme = useTheme();
  return useMemo(() => factory(theme), [theme, factory]);
}
