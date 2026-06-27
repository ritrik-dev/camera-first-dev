/**
 * IconButton — a square, tappable control wrapping any icon node.
 *
 * Icon-library agnostic: the caller renders the glyph (vector-icons, Skia,
 * an SVG, an emoji — anything) and passes it as children. This component owns
 * sizing, hit target, ripple, variants, and a11y.
 */
import React from 'react';
import { Pressable, StyleSheet, type ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeProvider.js';

export type IconButtonVariant = 'plain' | 'filled' | 'tonal';
export type IconButtonSize = 'sm' | 'md' | 'lg';

export interface IconButtonProps {
  children: React.ReactNode;
  onPress?: () => void;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  disabled?: boolean;
  /** Required for screen readers since there is no visible label. */
  accessibilityLabel: string;
  style?: ViewStyle;
}

const SIZE_MAP: Record<IconButtonSize, number> = { sm: 36, md: 44, lg: 52 };

export function IconButton({
  children,
  onPress,
  variant = 'plain',
  size = 'md',
  disabled = false,
  accessibilityLabel,
  style,
}: IconButtonProps) {
  const theme = useTheme();
  const dimension = SIZE_MAP[size];

  const background =
    variant === 'filled'
      ? theme.colors.brand
      : variant === 'tonal'
        ? theme.colors.brandSubtle
        : 'transparent';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={theme.hitSlop}
      android_ripple={{ color: theme.colors.ripple, borderless: variant === 'plain' }}
      style={({ pressed }) => [
        styles.base,
        {
          width: dimension,
          height: dimension,
          borderRadius: theme.radii.pill,
          backgroundColor: background,
          opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
        },
        style,
      ]}
      onPress={onPress}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
