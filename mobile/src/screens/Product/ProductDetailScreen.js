import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ProductsAPI } from '../../services/api';
import { useCart } from '../../context/CartContext';
import Header from '../../components/Header';
import Loader from '../../components/Loader';
import Button from '../../components/Button';
import { colors } from '../../theme/colors';
import { typography, spacing, radius } from '../../theme/typography';

export default function ProductDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    ProductsAPI.getById(id)
      .then((res) => {
        setProduct(res.data);

        if (res.data.sizes?.length) {
          setSelectedSize(res.data.sizes[0]);
        }

        if (res.data.colors?.length) {
          setSelectedColor(res.data.colors[0]);
        }
      })
      .catch((err) => Alert.alert('Error', err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async () => {
    setAdding(true);

    try {
      await addToCart(
        product.id,
        quantity,
        selectedSize,
        selectedColor
      );

      Alert.alert(
        'Added to cart',
        `${product.name} was added to your cart.`
      );
    } catch (err) {
      Alert.alert('Could not add to cart', err.message);
    } finally {
      setAdding(false);
    }
  };

  if (loading) return <Loader />;
  if (!product) return null;

  return (
    <View style={styles.container}>
      <Header
        title="Product"
        onBack={() => navigation.goBack()}
        rightIcon="bag-outline"
        onRightPress={() => navigation.navigate('Cart')}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Product Image */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: product.image_url }}
            style={styles.image}
            resizeMode="cover"
          />

          <View style={styles.imageBadge}>
            <Ionicons
              name="sparkles-outline"
              size={13}
              color={colors.textPrimary}
            />
            <Text style={styles.imageBadgeText}>FEATURED</Text>
          </View>
        </View>

        {/* Product Information */}
        <View style={styles.info}>
          <Text style={styles.category}>
            {product.categories?.name}
          </Text>

          <Text style={styles.productName}>{product.name}</Text>

          {/* Rating */}
          <View style={styles.ratingRow}>
            <View style={styles.rating}>
              <Ionicons
                name="star"
                size={14}
                color={colors.warning}
              />

              <Text style={styles.ratingText}>
                {product.rating ?? '4.5'}
              </Text>
            </View>

            <View style={styles.dot} />

            <Text style={styles.stockText}>
              {product.stock > 0
                ? `${product.stock} available`
                : 'Out of stock'}
            </Text>
          </View>

          {/* Price */}
          <Text style={styles.price}>
            ${Number(product.price).toFixed(2)}
          </Text>

          {/* Description */}
          <View style={styles.descriptionContainer}>
            <Text style={styles.descriptionTitle}>
              About this product
            </Text>

            <Text style={styles.description}>
              {product.description}
            </Text>
          </View>

          {/* Size */}
          {product.sizes?.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Select Size</Text>

                <Text style={styles.selectedValue}>
                  {selectedSize}
                </Text>
              </View>

              <View style={styles.optionsRow}>
                {product.sizes.map((size) => {
                  const active = selectedSize === size;

                  return (
                    <TouchableOpacity
                      key={size}
                      activeOpacity={0.8}
                      style={[
                        styles.optionChip,
                        active && styles.optionChipActive,
                      ]}
                      onPress={() => setSelectedSize(size)}
                    >
                      <Text
                        style={[
                          styles.optionText,
                          active && styles.optionTextActive,
                        ]}
                      >
                        {size}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* Color */}
          {product.colors?.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Select Color</Text>

                <Text style={styles.selectedValue}>
                  {selectedColor}
                </Text>
              </View>

              <View style={styles.optionsRow}>
                {product.colors.map((color) => {
                  const active = selectedColor === color;

                  return (
                    <TouchableOpacity
                      key={color}
                      activeOpacity={0.8}
                      style={[
                        styles.optionChip,
                        active && styles.optionChipActive,
                      ]}
                      onPress={() => setSelectedColor(color)}
                    >
                      <Text
                        style={[
                          styles.optionText,
                          active && styles.optionTextActive,
                        ]}
                      >
                        {color}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* Quantity */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Quantity</Text>

              <Text style={styles.selectedValue}>
                {quantity} {quantity === 1 ? 'item' : 'items'}
              </Text>
            </View>

            <View style={styles.qtyRow}>
              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.qtyBtn}
                onPress={() =>
                  setQuantity((q) => Math.max(1, q - 1))
                }
              >
                <Ionicons
                  name="remove"
                  size={18}
                  color={colors.textPrimary}
                />
              </TouchableOpacity>

              <Text style={styles.qtyText}>{quantity}</Text>

              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.qtyBtn}
                onPress={() =>
                  setQuantity((q) =>
                    Math.min(product.stock, q + 1)
                  )
                }
              >
                <Ionicons
                  name="add"
                  size={18}
                  color={colors.textPrimary}
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom CTA */}
      <View style={styles.footer}>
        <View style={styles.footerPrice}>
          <Text style={styles.footerLabel}>TOTAL</Text>

          <Text style={styles.footerTotal}>
            ${(product.price * quantity).toFixed(2)}
          </Text>
        </View>

        <View style={styles.buttonContainer}>
          <Button
            title={
              product.stock > 0
                ? 'Add to Cart'
                : 'Out of Stock'
            }
            onPress={handleAddToCart}
            loading={adding}
            disabled={product.stock === 0}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  content: {
    paddingBottom: spacing.xl * 2,
  },

  /* Image */
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 360,
    backgroundColor: colors.surface,
  },

  image: {
    width: '100%',
    height: '100%',
  },

  imageBadge: {
    position: 'absolute',
    left: spacing.lg,
    bottom: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: 7,
    borderRadius: radius.full,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },

  imageBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.1,
    color: colors.textPrimary,
    marginLeft: 5,
  },

  /* Information */
  info: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },

  category: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: colors.primary,
    marginBottom: 6,
  },

  productName: {
    fontSize: 25,
    lineHeight: 31,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.7,
  },

  /* Rating */
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },

  rating: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  ratingText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    marginLeft: 5,
  },

  dot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.textMuted,
    marginHorizontal: spacing.sm,
  },

  stockText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textMuted,
  },

  /* Price */
  price: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: -0.7,
    marginTop: spacing.md,
  },

  /* Description */
  descriptionContainer: {
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },

  descriptionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },

  description: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 22,
  },

  /* Sections */
  section: {
    marginTop: spacing.xl,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },

  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },

  selectedValue: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
    textTransform: 'capitalize',
  },

  optionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },

  optionChip: {
    minWidth: 48,
    minHeight: 42,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },

  optionChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },

  optionText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
  },

  optionTextActive: {
    color: colors.white,
  },

  /* Quantity */
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  qtyBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  qtyText: {
    minWidth: 45,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '800',
    color: colors.textPrimary,
  },

  /* Footer */
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },

  footerPrice: {
    marginRight: spacing.md,
  },

  footerLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.1,
    color: colors.textMuted,
    marginBottom: 2,
  },

  footerTotal: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.textPrimary,
  },

  buttonContainer: {
    flex: 1,
  },
});