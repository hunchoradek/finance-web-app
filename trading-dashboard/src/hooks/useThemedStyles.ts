import type { CSSProperties } from 'react';
import { useTheme } from '../contexts/ThemeContext';

export const useThemedStyles = () => {
  const { colors } = useTheme();

  return {
    // Card/Surface styles
    card: {
      backgroundColor: colors.surface,
      color: colors.text,
    } as CSSProperties,

    // Text styles
    text: {
      color: colors.text,
    } as CSSProperties,

    textSecondary: {
      color: colors.textSecondary,
    } as CSSProperties,

    textMuted: {
      color: colors.textMuted,
    } as CSSProperties,

    // Button styles
    buttonPrimary: {
      backgroundColor: colors.accent,
      color: '#FFFFFF',
    } as CSSProperties,

    buttonSecondary: {
      backgroundColor: colors.surfaceLight,
      color: colors.text,
    } as CSSProperties,

    // Input styles
    input: {
      backgroundColor: colors.background,
      color: colors.text,
      borderColor: colors.border,
    } as CSSProperties,

    // Border
    border: {
      borderColor: colors.border,
    } as CSSProperties,

    // Hover
    hover: {
      backgroundColor: colors.hover,
    } as CSSProperties,

    // Success/Error
    success: {
      color: colors.success,
    } as CSSProperties,

    error: {
      color: colors.error,
    } as CSSProperties,

    // Table row hover
    tableRow: {
      borderColor: colors.border,
    } as CSSProperties,

    // Direct colors access
    colors,
  };
};
