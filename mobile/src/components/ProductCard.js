import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { typography, radius, spacing } from '../theme/typography';

const CARD_WIDTH = (Dimensions.get('window').width - spacing.md * 3) / 2;

export default function ProductCard({ product, onPress }) {
  const hasDiscount = product.compare_at_price && product.compare_at_price > product.price;

  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.9} onPress={onPress}>
      <View style={styles.imageWrap}>
        <Image source={{ uri: product.image_url }} style={styles.image} />
        {hasDiscount && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>SALE</Text>
          </View>
        )}
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {product.name}
        </Text>

        <View style={styles.ratingRow}>
          <Ionicons name="star" size={12} color={colors.warning} />
          <Text style={styles.ratingText}>{product.rating ?? '4.5'}</Text>
        </View>

        <View style={styles.priceRow}>
          <Text style={styles.price}>${Number(product.price).toFixed(2)}</Text>
          {hasDiscount && (
            <Text style={styles.compareAtPrice}>${Number(product.compare_at_price).toFixed(2)}</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    marginBottom: spacing.md,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  imageWrap: { width: '100%', height: CARD_WIDTH, backgroundColor: colors.border },
  image: { width: '100%', height: '100%' },
  badge: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    backgroundColor: colors.danger,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  badgeText: { color: colors.white, fontSize: 10, fontWeight: '700' },
  info: { padding: spacing.sm },
  name: { ...typography.bodyBold, color: colors.textPrimary },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 4 },
  ratingText: { ...typography.caption, color: colors.textSecondary },
  priceRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 6 },
  price: { ...typography.price, color: colors.primary },
  compareAtPrice: {
    ...typography.caption,
    color: colors.textMuted,
    textDecorationLine: 'line-through',
  },
});
