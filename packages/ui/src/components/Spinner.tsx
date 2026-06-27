/**
 * Spinner — themed loading indicator wrapping ActivityIndicator.
 *
 * Defaults to the brand color; `tone` selects a semantic color token for
 * placement on different surfaces (e.g. 'onBrand' over a filled button).
 */
import { ActivityIndicator, type ActivityIndicatorProps } from 'react-native';
import { useTheme } from '../theme/ThemeProvider.js';
import type { SemanticColors } from '../theme/colors.js';

type SpinnerTone = Extract<
  keyof SemanticColors,
  'brand' | 'textPrimary' | 'textSecondary' | 'textOnBrand' | 'danger'
>;

export interface SpinnerProps extends Omit<ActivityIndicatorProps, 'color'> {
  tone?: SpinnerTone;
  size?: 'small' | 'large';
}

export function Spinner({ tone = 'brand', size = 'small', ...rest }: SpinnerProps) {
  const theme = useTheme();
  return <ActivityIndicator color={theme.colors[tone]} size={size} {...rest} />;
}
