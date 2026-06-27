/**
 * Typography — themed text primitive.
 *
 * Renders any type-ramp variant with a semantic color token. All app text
 * should route through this component rather than raw <Text> so the type ramp
 * and color tokens stay the single source of truth.
 */
import React from 'react';
import { Text, type TextProps, type TextStyle } from 'react-native';
import { useTheme } from '../theme/ThemeProvider.js';
import type { TypographyVariant } from '../theme/tokens.js';
import type { SemanticColors } from '../theme/colors.js';

/** Color tokens that make sense for text. */
type TextColorToken = Extract<
  keyof SemanticColors,
  | 'textPrimary'
  | 'textSecondary'
  | 'textTertiary'
  | 'textInverse'
  | 'textOnBrand'
  | 'brand'
  | 'danger'
  | 'success'
  | 'warning'
>;

export interface TypographyProps extends TextProps {
  variant?: TypographyVariant;
  color?: TextColorToken;
  align?: TextStyle['textAlign'];
  /** Convenience truncation: clamp to N lines with an ellipsis. */
  numberOfLines?: number;
  children: React.ReactNode;
}

export function Typography({
  variant = 'body',
  color = 'textPrimary',
  align,
  style,
  children,
  ...rest
}: TypographyProps) {
  const theme = useTheme();
  return (
    <Text
      style={[
        theme.typography[variant],
        { color: theme.colors[color], textAlign: align },
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
}
