import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { typography, radius, spacing } from '../theme/typography';

export default function CartItem({
  item,
  onIncrease,
  onDecrease,
  onRemove,
}) {
  const { product, quantity, size, color } = item;

  return (
    <View style={styles.container}>
      {/* Product Image */}
      <View style={styles.imageWrap}>
        <Image
          source={{ uri: product.image_url }}
          style={styles.image}
          resizeMode="cover"
        />
      </View>

      {/* Product Details */}
      <View style={styles.details}>
        <Text
          style={styles.name}
          numberOfLines={2}
        >
          {product.name}
        </Text>

        {(size || color) && (
          <Text
            style={styles.variant}
            numberOfLines={1}
          >
            {[size, color].filter(Boolean).join(' • ')}
          </Text>
        )}

        <Text style={styles.price}>
          ${Number(product.price).toFixed(2)}
        </Text>

        {/* Quantity */}
        <View style={styles.qtyRow}>
          <TouchableOpacity
            style={styles.qtyBtn}
            activeOpacity={0.7}
            onPress={onDecrease}
            hitSlop={5}
          >
            <Ionicons
              name="remove"
              size={15}
              color={colors.textPrimary}
            />
          </TouchableOpacity>

          <Text style={styles.qtyText}>{quantity}</Text>

          <TouchableOpacity
            style={styles.qtyBtn}
            activeOpacity={0.7}
            onPress={onIncrease}
            hitSlop={5}
          >
            <Ionicons
              name="add"
              size={15}
              color={colors.textPrimary}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Remove */}
      <TouchableOpacity
        style={styles.removeButton}
        activeOpacity={0.7}
        onPress={onRemove}
        hitSlop={{
          top: 8,
          bottom: 8,
          left: 8,
          right: 8,
        }}
      >
        <Ionicons
          name="trash-outline"
          size={18}
          color={colors.danger}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.sm,
    marginBottom: spacing.sm,
  },

  /* Image */
  imageWrap: {
    width: 82,
    height: 82,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.background,
  },

  image: {
    width: '100%',
    height: '100%',
  },

  /* Details */
  details: {
    flex: 1,
    marginLeft: spacing.md,
    marginRight: spacing.sm,
    minWidth: 0,
  },

  name: {
    ...typography.bodyBold,
    color: colors.textPrimary,
    fontSize: 14,
    lineHeight: 19,
  },

  variant: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 3,
  },

  price: {
    ...typography.bodyBold,
    color: colors.primary,
    marginTop: 5,
    fontSize: 15,
  },

  /* Quantity */
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
    padding: 3,
    borderRadius: radius.full,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },

  qtyBtn: {
    width: 27,
    height: 27,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  qtyText: {
    minWidth: 28,
    textAlign: 'center',
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },

  /* Remove */
  removeButton: {
    width: 34,
    height: 34,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    alignSelf: 'flex-start',
  },
});