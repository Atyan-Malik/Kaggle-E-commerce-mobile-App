import React, { useEffect, useState, useCallback } from 'react';

import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../../context/CartContext';
import { ProductsAPI } from '../../services/api';
import ProductCard from '../../components/ProductCard';
import Loader from '../../components/Loader';

import { colors } from '../../theme/colors';
import { typography, spacing, radius } from '../../theme/typography';

export default function HomeScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
const { items } = useCart();

const cartCount = items.reduce(
  (total, item) => total + Number(item.quantity || 0),
  0
);
  const loadData = useCallback(async () => {
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        ProductsAPI.list(
          activeCategory ? `?category=${activeCategory}` : ''
        ),
        ProductsAPI.categories(),
      ]);

      setProducts(productsRes.data);
      setCategories(categoriesRes.data);
    } catch (err) {
      console.warn('Failed to load home data', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeCategory]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSearch = async (text) => {
    setSearch(text);

    if (text.length < 2) {
      loadData();
      return;
    }

    const res = await ProductsAPI.search(text);
    setProducts(res.data);
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  if (loading) return <Loader />;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.greeting}>WELCOME BACK</Text>

          <Text style={styles.title}>Discover</Text>

          <Text style={styles.subtitle}>
            Curated pieces made for your style
          </Text>
        </View>

        <TouchableOpacity
  style={styles.cartButton}
  activeOpacity={0.75}
  onPress={() => navigation.navigate('Cart')}
>
  <Ionicons
    name="bag-outline"
    size={22}
    color={colors.textPrimary}
  />

  {cartCount > 0 && (
    <View style={styles.cartBadge}>
      <Text style={styles.cartBadgeText}>
        {cartCount > 99 ? '99+' : cartCount}
      </Text>
    </View>
  )}
</TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchBar}>
        <View style={styles.searchIcon}>
          <Ionicons
            name="search-outline"
            size={19}
            color={colors.textSecondary}
          />
        </View>

        <TextInput
          style={styles.searchInput}
          placeholder="Search products"
          placeholderTextColor={colors.textMuted}
          value={search}
          onChangeText={handleSearch}
          returnKeyType="search"
        />

        {search.length > 0 && (
          <TouchableOpacity
            onPress={() => {
              setSearch('');
              loadData();
            }}
            style={styles.clearButton}
          >
            <Ionicons
              name="close-circle"
              size={18}
              color={colors.textMuted}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Categories */}
      <View style={styles.categoryHeader}>
        <Text style={styles.sectionTitle}>Categories</Text>
      </View>

      {/* Fixed-height wrapper prevents Explore from overlapping categories */}
      <View style={styles.categoryListContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={[{ id: null, name: 'All' }, ...categories]}
          keyExtractor={(item) => item.id ?? 'all'}
          contentContainerStyle={styles.categoryList}
          renderItem={({ item }) => {
            const isActive = activeCategory === item.id;

            return (
              <TouchableOpacity
                activeOpacity={0.8}
                style={[
                  styles.chip,
                  isActive && styles.chipActive,
                ]}
                onPress={() => setActiveCategory(item.id)}
              >
                {item.icon && (
                  <Text
                    style={[
                      styles.chipIcon,
                      isActive && styles.chipIconActive,
                    ]}
                  >
                    {item.icon}
                  </Text>
                )}

                <Text
                  style={[
                    styles.chipText,
                    isActive && styles.chipTextActive,
                  ]}
                >
                  {item.name}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {/* Products */}
      <View style={styles.productsHeader}>
        <Text style={styles.sectionTitle}>Explore</Text>

        <Text style={styles.productCount}>
          {products.length}{' '}
          {products.length === 1 ? 'item' : 'items'}
        </Text>
      </View>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            onPress={() =>
              navigation.navigate('ProductDetail', {
                id: item.id,
              })
            }
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="search-outline"
                size={25}
                color={colors.textMuted}
              />
            </View>

            <Text style={styles.emptyTitle}>Nothing found</Text>

            <Text style={styles.empty}>
              Try another search or explore a different category.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  /* Header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.sm,
  },

  headerText: {
    flex: 1,
  },

  greeting: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: colors.textMuted,
    marginBottom: 4,
  },

  title: {
    ...typography.h1,
    color: colors.textPrimary,
    fontWeight: '700',
    letterSpacing: -0.8,
  },

  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 3,
  },

  cartButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.md,
  },
cartBadge: {
  position: 'absolute',
  top: -4,
  right: -4,
  minWidth: 19,
  height: 19,
  paddingHorizontal: 4,
  borderRadius: 10,
  backgroundColor: colors.primary,
  alignItems: 'center',
  justifyContent: 'center',
  borderWidth: 2,
  borderColor: colors.background,
},

cartBadgeText: {
  color: colors.white,
  fontSize: 9,
  fontWeight: '800',
  textAlign: 'center',
},
  /* Search */
  searchBar: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
  },

  searchIcon: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 19,
  },

  searchInput: {
    flex: 1,
    height: '100%',
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 2,
    paddingVertical: 0,
  },

  clearButton: {
    padding: spacing.sm,
  },

  /* Section headers */
  categoryHeader: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.lg,
  },

  productsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.2,
  },

  productCount: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
  },

  /* Categories */
  categoryListContainer: {
    height: 64,
  },

  categoryList: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },

  chip: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.sm,
  },

  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },

  chipIcon: {
    fontSize: 14,
    marginRight: 5,
  },

  chipIconActive: {
    color: colors.white,
  },

  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },

  chipTextActive: {
    color: colors.white,
  },

  /* Product grid */
  grid: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl * 2,
  },

  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },

  /* Empty state */
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl * 2,
  },

  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 5,
  },

  empty: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
});