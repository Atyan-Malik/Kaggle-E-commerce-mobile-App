import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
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
      <Header
        title="My Orders"
        onBack={() => navigation.goBack()}
      />

      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadOrders();
            }}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={
          orders.length > 0 ? (
            <View style={styles.intro}>
              <Text style={styles.sectionTitle}>Order History</Text>
              <Text style={styles.sectionSubtitle}>
                Keep track of your purchases and deliveries
              </Text>
            </View>
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="bag-outline"
                size={26}
                color={colors.textMuted}
              />
            </View>

            <Text style={styles.emptyTitle}>No orders yet</Text>

            <Text style={styles.empty}>
              Your purchases will appear here once you place an order.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const statusColor =
            STATUS_COLORS[item.status] || colors.textMuted;

          return (
            <View style={styles.card}>
              {/* Card Top */}
              <View style={styles.cardHeader}>
                <View style={styles.orderInfo}>
                  <View style={styles.orderIcon}>
                    <Ionicons
                      name="receipt-outline"
                      size={18}
                      color={colors.textSecondary}
                    />
                  </View>

                  <View>
                    <Text style={styles.orderLabel}>ORDER</Text>
                    <Text style={styles.orderNumber}>
                      #{item.id.slice(0, 8).toUpperCase()}
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.statusBadge,
                    {
                      backgroundColor: `${statusColor}18`,
                      borderColor: `${statusColor}35`,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.statusDot,
                      { backgroundColor: statusColor },
                    ]}
                  />

                  <Text
                    style={[
                      styles.statusText,
                      { color: statusColor },
                    ]}
                  >
                    {item.status.replace('_', ' ')}
                  </Text>
                </View>
              </View>

              {/* Divider */}
              <View style={styles.divider} />

              {/* Details */}
              <View style={styles.details}>
                <View style={styles.detailItem}>
                  <Ionicons
                    name="calendar-outline"
                    size={16}
                    color={colors.textMuted}
                  />

                  <View>
                    <Text style={styles.detailLabel}>DATE</Text>
                    <Text style={styles.detailValue}>
                      {new Date(item.created_at).toLocaleDateString()}
                    </Text>
                  </View>
                </View>

                <View style={styles.detailItem}>
                  <Ionicons
                    name="cube-outline"
                    size={16}
                    color={colors.textMuted}
                  />

                  <View>
                    <Text style={styles.detailLabel}>ITEMS</Text>
                    <Text style={styles.detailValue}>
                      {item.order_items?.length || 0}{' '}
                      {item.order_items?.length === 1
                        ? 'item'
                        : 'items'}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Bottom */}
              <View style={styles.cardFooter}>
                <Text style={styles.totalLabel}>TOTAL</Text>

                <Text style={styles.total}>
                  ${Number(item.total).toFixed(2)}
                </Text>
              </View>
            </View>
          );
        }}
      />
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
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl * 2,
  },

  /* Intro */
  intro: {
    marginBottom: spacing.md,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },

  sectionSubtitle: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 4,
  },

  /* Card */
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  orderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },

  orderIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },

  orderLabel: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: colors.textMuted,
    marginBottom: 2,
  },

  orderNumber: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: 0.2,
  },

  /* Status */
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: 7,
    borderRadius: radius.full,
    borderWidth: 1,
  },

  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },

  statusText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'capitalize',
  },

  /* Divider */
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },

  /* Details */
  details: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },

  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },

  detailLabel: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
    color: colors.textMuted,
    marginBottom: 2,
  },

  detailValue: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },

  /* Footer */
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },

  totalLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: colors.textMuted,
  },

  total: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: -0.4,
  },

  /* Empty */
  emptyContainer: {
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl * 2,
  },

  emptyIcon: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 6,
  },

  empty: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
});