import React, { useEffect } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useCart } from '../../context/CartContext';
import CartItem from '../../components/CartItem';
import Header from '../../components/Header';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import { colors } from '../../theme/colors';
import { typography, spacing, radius } from '../../theme/typography';

export default function CartScreen({ navigation }) {
  const { items, subtotal, loading, refreshCart, updateQuantity, removeItem } = useCart();

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  if (loading && items.length === 0) return <Loader />;

  return (
    <View style={styles.container}>
      <Header title="My Cart" onBack={() => navigation.goBack()} />

      {items.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>🛒</Text>
          <Text style={typography.h3}>Your cart is empty</Text>
          <Text style={styles.emptySubtitle}>Add items to get started</Text>
          <Button title="Start Shopping" onPress={() => navigation.navigate('Home')} style={{ marginTop: spacing.lg, minWidth: 180 }} />
        </View>
      ) : (
        <>
          <FlatList
            data={items}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <CartItem
                item={item}
                onIncrease={() => updateQuantity(item.id, item.quantity + 1)}
                onDecrease={() => item.quantity > 1 && updateQuantity(item.id, item.quantity - 1)}
                onRemove={() => removeItem(item.id)}
              />
            )}
          />

          <View style={styles.summary}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>${subtotal.toFixed(2)}</Text>
            </View>
            <Text style={styles.shippingNote}>Shipping & tax calculated at checkout</Text>
            <Button title="Proceed to Checkout" onPress={() => navigation.navigate('Checkout')} />
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.lg },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  emptyEmoji: { fontSize: 56, marginBottom: spacing.md },
  emptySubtitle: { ...typography.body, color: colors.textSecondary, marginTop: spacing.xs },
  summary: {
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xs },
  summaryLabel: { ...typography.body, color: colors.textSecondary },
  summaryValue: { ...typography.h3 },
  shippingNote: { ...typography.caption, color: colors.textMuted, marginBottom: spacing.md },
});
