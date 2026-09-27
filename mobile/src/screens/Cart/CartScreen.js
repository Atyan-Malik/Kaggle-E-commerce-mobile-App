import React, { useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../../context/CartContext';
import CartItem from '../../components/CartItem';
import Header from '../../components/Header';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import { colors } from '../../theme/colors';
import { typography, spacing, radius } from '../../theme/typography';

export default function CartScreen({ navigation }) {
  const {
    items,
    subtotal,
    loading,
    refreshCart,
    updateQuantity,
    removeItem,
  } = useCart();

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  if (loading && items.length === 0) {
    return <Loader />;
  }

  return (
    <View style={styles.container}>
      <Header
        title="My Cart"
        onBack={() => navigation.goBack()}
      />

      {items.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Ionicons
              name="bag-outline"
              size={28}
              color={colors.textMuted}
            />
          </View>

          <Text style={styles.emptyTitle}>
            Your cart is empty
          </Text>

          <Text style={styles.emptySubtitle}>
            Discover something you love and add it to your cart.
          </Text>

          <Button
            title="Start Shopping"
            onPress={() => navigation.navigate('Home')}
            style={styles.shopButton}
          />
        </View>
      ) : (
        <>
          <FlatList
            data={items}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <CartItem
                item={item}
                onIncrease={() =>
                  updateQuantity(
                    item.id,
                    item.quantity + 1
                  )
                }
                onDecrease={() =>
                  item.quantity > 1 &&
                  updateQuantity(
                    item.id,
                    item.quantity - 1
                  )
                }
                onRemove={() => removeItem(item.id)}
              />
            )}
          />

          {/* Checkout Summary */}
          <View style={styles.summary}>
            <View style={styles.summaryHeader}>
              <Text style={styles.summaryTitle}>
                Order Summary
              </Text>

              <Text style={styles.itemCount}>
                {items.length}{' '}
                {items.length === 1 ? 'item' : 'items'}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>
                Subtotal
              </Text>

              <Text style={styles.summaryValue}>
                ${Number(subtotal).toFixed(2)}
              </Text>
            </View>

            <View style={styles.shippingRow}>
              <Ionicons
                name="information-circle-outline"
                size={15}
                color={colors.textMuted}
              />

              <Text style={styles.shippingNote}>
                Shipping & tax calculated at checkout
              </Text>
            </View>

            <Button
              title="Proceed to Checkout"
              onPress={() =>
                navigation.navigate('Checkout')
              }
              style={styles.checkoutButton}
            />
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  list: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },

  /* Empty State */
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },

  emptyIcon: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },

  emptyTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    fontWeight: '700',
  },

  emptySubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
    marginTop: spacing.xs,
    maxWidth: 280,
  },

  shopButton: {
    marginTop: spacing.lg,
    minWidth: 180,
  },

  /* Summary */
  summary: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderColor: colors.border,
  },

  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  summaryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.2,
  },

  itemCount: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
  },

  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },

  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  summaryLabel: {
    ...typography.body,
    color: colors.textSecondary,
  },

  summaryValue: {
    ...typography.h3,
    color: colors.textPrimary,
    fontWeight: '800',
  },

  shippingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },

  shippingNote: {
    ...typography.caption,
    color: colors.textMuted,
    marginLeft: 5,
  },

  checkoutButton: {
    marginTop: spacing.xs,
  },
});