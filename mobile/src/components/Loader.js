import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { spacing } from '../theme/typography';

export default function Loader({ fullscreen = true }) {
  return (
    <View
      style={[
        styles.container,
        fullscreen && styles.fullscreen,
      ]}
    >
      <View style={styles.loader}>
        <ActivityIndicator
          size="small"
          color={colors.primary}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },

  fullscreen: {
    flex: 1,
    backgroundColor: colors.background,
  },

  loader: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});