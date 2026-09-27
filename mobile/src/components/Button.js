import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { colors } from '../theme/colors';
import { typography, radius, spacing } from '../theme/typography';

export default function Button({
  title,
  onPress,
  variant = 'primary', // primary | outline | ghost
  loading = false,
  disabled = false,
  style,
}) {
  const isOutline = variant === 'outline';
  const isGhost = variant === 'ghost';

  const isInactive = disabled || loading;

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={onPress}
      disabled={isInactive}
      style={[
        styles.base,
        isOutline && styles.outline,
        isGhost && styles.ghost,
        isInactive && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={
            isOutline || isGhost
              ? colors.primary
              : colors.white
          }
        />
      ) : (
        <Text
          style={[
            styles.text,
            isOutline && styles.outlineText,
            isGhost && styles.ghostText,
          ]}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.primary,
  },

  outline: {
    backgroundColor: colors.surface,
    borderColor: colors.primary,
  },

  ghost: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
  },

  disabled: {
    opacity: 0.45,
  },

  text: {
    ...typography.bodyBold,
    color: colors.white,
    fontSize: 14,
    letterSpacing: 0.1,
  },

  outlineText: {
    color: colors.primary,
  },

  ghostText: {
    color: colors.textPrimary,
  },
});