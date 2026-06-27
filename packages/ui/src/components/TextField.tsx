/**
 * TextField — labeled, themeable text input with validation states.
 *
 * Supports a floating label region, helper/error text, optional leading/
 * trailing adornments (icon-agnostic nodes), and focus styling driven by the
 * field color tokens. Forwards a ref to the underlying TextInput.
 */
import React, { forwardRef, useState } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../theme/ThemeProvider.js';
import { Typography } from './Typography.js';

export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  helperText?: string;
  errorText?: string;
  leadingAdornment?: React.ReactNode;
  trailingAdornment?: React.ReactNode;
  containerStyle?: ViewStyle;
  inputStyle?: TextInputProps['style'];
}

export const TextField = forwardRef<TextInput, TextFieldProps>(function TextField(
  {
    label,
    helperText,
    errorText,
    leadingAdornment,
    trailingAdornment,
    containerStyle,
    inputStyle,
    onFocus,
    onBlur,
    editable = true,
    ...rest
  },
  ref,
) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  const hasError = Boolean(errorText);

  const borderColor = hasError
    ? theme.colors.danger
    : focused
      ? theme.colors.fieldBorderFocused
      : theme.colors.fieldBorder;

  return (
    <View style={[{ gap: theme.spacing.xs }, containerStyle]}>
      {label ? (
        <Typography variant="subhead" color="textSecondary">
          {label}
        </Typography>
      ) : null}

      <View
        style={[
          styles.fieldRow,
          {
            backgroundColor: theme.colors.fieldBackground,
            borderColor,
            borderRadius: theme.radii.md,
            borderWidth: focused || hasError ? 2 : 1,
            paddingHorizontal: theme.spacing.md,
            minHeight: theme.minTouchSize,
            opacity: editable ? 1 : 0.6,
          },
        ]}
      >
        {leadingAdornment ? <View style={styles.adornment}>{leadingAdornment}</View> : null}

        <TextInput
          ref={ref}
          editable={editable}
          placeholderTextColor={theme.colors.placeholder}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[
            styles.input,
            theme.typography.body,
            { color: theme.colors.textPrimary },
            inputStyle,
          ]}
          {...rest}
        />

        {trailingAdornment ? <View style={styles.adornment}>{trailingAdornment}</View> : null}
      </View>

      {hasError ? (
        <Typography variant="caption" color="danger">
          {errorText}
        </Typography>
      ) : helperText ? (
        <Typography variant="caption" color="textTertiary">
          {helperText}
        </Typography>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    paddingVertical: 10,
  },
  adornment: {
    marginHorizontal: 4,
  },
});
