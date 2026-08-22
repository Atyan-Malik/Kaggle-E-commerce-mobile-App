import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl } from 'react-native';
import { OrdersAPI } from '../../services/api';
import Header from '../../components/Header';
import Loader from '../../components/Loader';
import { colors } from '../../theme/colors';
import { typography, spacing, radius } from '../../theme/typography';

const STATUS_COLORS = {
  pending: colors.warning,
  paid: colors.success,
  payment_failed: colors.danger,
  shipped: colors.primary,
  delivered: colors.success,
  cancelled: colors.danger,
};

export default function OrdersScreen({ navigation }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadOrders = useCallback(async () => {
    try {
      const res = await OrdersAPI.list();
      setOrders(res.data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  if (loading) return <Loader />;

  return (
    <View style={styles.container}>
      <Header title="My Orders" onBack={() => navigation.goBack()} />

      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadOrders();
            }}
          />
        }
        ListEmptyComponent={<Text style={styles.empty}>No orders yet.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={typography.bodyBold}>Order #{item.id.slice(0, 8).toUpperCase()}</Text>
              <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[item.status] || colors.textMuted }]}>
                <Text style={styles.statusText}>{item.status.replace('_', ' ')}</Text>
              </View>
            </View>
            <Text style={styles.date}>{new Date(item.created_at).toLocaleDateString()}</Text>
            <Text style={styles.itemsCount}>{item.order_items?.length || 0} item(s)</Text>
            <Text style={styles.total}>${Number(item.total).toFixed(2)}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.lg },
  empty: { ...typography.body, color: colors.textMuted, textAlign: 'center', marginTop: spacing.xl },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statusBadge: { paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.sm },
  statusText: { color: colors.white, fontSize: 11, fontWeight: '700', textTransform: 'capitalize' },
  date: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.xs },
  itemsCount: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
  total: { ...typography.h3, color: colors.primary, marginTop: spacing.sm },
});
