import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors } from '../theme/colors';
import { typography, radius, spacing } from '../theme/typography';

const SCREEN_WIDTH = Dimensions.get('window').width;

// Matches HomeScreen:
// paddingHorizontal: spacing.lg
// columnWrapper: justifyContent: 'space-between'
const CARD_WIDTH =
  (SCREEN_WIDTH - spacing.lg * 2 - spacing.md) / 2;

export default function ProductCard({ product, onPress }) {
  const hasDiscount =
    product.compare_at_price &&
    product.compare_at_price > product.price;

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.92}
      onPress={onPress}
    >
      {/* Product Image */}
      <View style={styles.imageWrap}>
        <Image
          source={{ uri: product.image_url }}
          style={styles.image}
          resizeMode="cover"
        />

        {hasDiscount && (
          <View style={styles.saleBadge}>
            <Text style={styles.saleText}>SALE</Text>
          </View>
        )}

        <View style={styles.favoriteButton}>
          <Ionicons
            name="heart-outline"
            size={17}
            color={colors.textPrimary}
          />
        </View>
      </View>

      {/* Product Info */}
      <View style={styles.info}>
        <Text
          style={styles.name}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {product.name}
        </Text>

        {/* Rating */}
        <View style={styles.ratingRow}>
          <Ionicons
            name="star"
            size={11}
            color={colors.warning}
          />

          <Text style={styles.ratingText}>
            {product.rating ?? '4.5'}
          </Text>
        </View>

        {/* Price */}
        <View style={styles.priceRow}>
          <Text style={styles.price}>
            ${Number(product.price).toFixed(2)}
          </Text>

          {hasDiscount && (
            <Text style={styles.compareAtPrice}>
              ${Number(product.compare_at_price).toFixed(2)}
            </Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  /* Card */
  card: {
    width: CARD_WIDTH,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    marginBottom: spacing.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },

  /* Product Image */
  imageWrap: {
    width: '100%',
    height: CARD_WIDTH * 1.12,
    backgroundColor: colors.background,
    position: 'relative',
  },

  image: {
    width: '100%',
    height: '100%',
  },

  /* Sale Badge */
  saleBadge: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: radius.sm,
    backgroundColor: colors.danger,
  },

  saleText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },

  /* Favorite Button */
  favoriteButton: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Product Info */
  info: {
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },

  name: {
    ...typography.bodyBold,
    color: colors.textPrimary,
    fontSize: 13,
  },

  /* Rating */
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },

  ratingText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textMuted,
    marginLeft: 4,
  },

  /* Price */
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 6,
  },

  price: {
    ...typography.price,
    color: colors.primary,
    fontSize: 16,
    fontWeight: '800',
  },

  compareAtPrice: {
    fontSize: 10,
    fontWeight: '500',
    color: colors.textMuted,
    textDecorationLine: 'line-through',
    marginLeft: 6,
  },
});