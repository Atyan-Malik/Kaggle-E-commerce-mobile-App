import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { typography, radius, spacing } from '../theme/typography';

export default function CartItem({ item, onIncrease, onDecrease, onRemove }) {
  const { product, quantity, size, color } = item;

  return (
    <View style={styles.container}>
      <Image source={{ uri: product.image_url }} style={styles.image} />

      <View style={styles.details}>
        <Text style={styles.name} numberOfLines={1}>
          {product.name}
        </Text>
        {(size || color) && (
          <Text style={styles.variant}>
            {[size, color].filter(Boolean).join(' • ')}
          </Text>
        )}
        <Text style={styles.price}>${Number(product.price).toFixed(2)}</Text>

        <View style={styles.qtyRow}>
          <TouchableOpacity style={styles.qtyBtn} onPress={onDecrease}>
            <Ionicons name="remove" size={16} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.qtyText}>{quantity}</Text>
          <TouchableOpacity style={styles.qtyBtn} onPress={onIncrease}>
            <Ionicons name="add" size={16} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity onPress={onRemove} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
        <Ionicons name="trash-outline" size={20} color={colors.danger} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.sm,
    marginBottom: spacing.sm,
    alignItems: 'center',
  },
  image: { width: 72, height: 72, borderRadius: radius.sm, backgroundColor: colors.border },
  details: { flex: 1, marginLeft: spacing.sm },
  name: { ...typography.bodyBold, color: colors.textPrimary },
  variant: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  price: { ...typography.bodyBold, color: colors.primary, marginTop: 4 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.xs, gap: spacing.sm },
  qtyBtn: {
    width: 26,
    height: 26,
    borderRadius: radius.full,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  qtyText: { ...typography.bodyBold, minWidth: 18, textAlign: 'center' },
});
