/**
 * Button — primary interactive control.
 *
 * Variants map to semantic intent (primary/secondary/ghost/danger). Sizes
 * control height + padding + type. Icon-library agnostic: pass any node for
 * `leadingIcon` / `trailingIcon`. Honors loading and disabled states with an
 * inline Spinner and a11y props.
 */
import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type PressableProps,
  type ViewStyle,
} from 'react-native';
import { useTheme, type Theme } from '../theme/ThemeProvider.js';
import { Typography } from './Typography.js';
import type { TypographyVariant } from '../theme/tokens.js';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  style?: ViewStyle;
}

interface VariantColors {
  bg: string;
  bgPressed: string;
  text: Parameters<typeof Typography>[0]['color'];
  border?: string;
}

function resolveVariant(theme: Theme, variant: ButtonVariant): VariantColors {
  switch (variant) {
    case 'primary':
      return {
        bg: theme.colors.brand,
        bgPressed: theme.colors.brandPressed,
        text: 'textOnBrand',
      };
    case 'secondary':
      return {
        bg: theme.colors.surfaceSunken,
        bgPressed: theme.colors.border,
        text: 'textPrimary',
        border: theme.colors.border,
      };
    case 'ghost':
      return {
        bg: 'transparent',
        bgPressed: theme.colors.ripple,
        text: 'brand',
      };
    case 'danger':
      return {
        bg: theme.colors.danger,
        bgPressed: theme.colors.dangerSubtle,
        text: 'textOnBrand',
      };
  }
}

const SIZE_MAP: Record<
  ButtonSize,
  { height: number; paddingH: number; gap: number; text: TypographyVariant }
> = {
  sm: { height: 36, paddingH: 14, gap: 6, text: 'subhead' },
  md: { height: 48, paddingH: 18, gap: 8, text: 'bodyStrong' },
  lg: { height: 56, paddingH: 22, gap: 10, text: 'title3' },
};

export function Button({
  label,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  leadingIcon,
  trailingIcon,
  style,
  ...rest
}: ButtonProps) {
  const theme = useTheme();
  const v = useMemo(() => resolveVariant(theme, variant), [theme, variant]);
  const dims = SIZE_MAP[size];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        {
          height: dims.height,
          paddingHorizontal: dims.paddingH,
          borderRadius: theme.radii.md,
          backgroundColor: pressed ? v.bgPressed : v.bg,
          borderWidth: v.border ? 1 : 0,
          borderColor: v.border,
          opacity: isDisabled ? 0.5 : 1,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
        },
        style,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator
          color={
            variant === 'primary' || variant === 'danger'
              ? theme.colors.textOnBrand
              : theme.colors.brand
          }
        />
      ) : (
        <View style={[styles.content, { gap: dims.gap }]}>
          {leadingIcon}
          <Typography variant={dims.text} color={v.text}>
            {label}
          </Typography>
          {trailingIcon}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
