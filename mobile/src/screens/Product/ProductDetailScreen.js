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
        if (res.data.sizes?.length) setSelectedSize(res.data.sizes[0]);
        if (res.data.colors?.length) setSelectedColor(res.data.colors[0]);
      })
      .catch((err) => Alert.alert('Error', err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async () => {
    setAdding(true);
    try {
      await addToCart(product.id, quantity, selectedSize, selectedColor);
      Alert.alert('Added to cart', `${product.name} was added to your cart.`);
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
      <Header title="Product" onBack={() => navigation.goBack()} rightIcon="bag-outline" onRightPress={() => navigation.navigate('Cart')} />

      <ScrollView contentContainerStyle={styles.content}>
        <Image source={{ uri: product.image_url }} style={styles.image} />

        <View style={styles.info}>
          <Text style={styles.category}>{product.categories?.name}</Text>
          <Text style={typography.h2}>{product.name}</Text>

          <View style={styles.ratingRow}>
            <Ionicons name="star" size={16} color={colors.warning} />
            <Text style={styles.ratingText}>{product.rating ?? '4.5'} rating</Text>
            <Text style={styles.stockText}>• {product.stock} in stock</Text>
          </View>

          <Text style={styles.price}>${Number(product.price).toFixed(2)}</Text>

          <Text style={styles.description}>{product.description}</Text>

          {product.sizes?.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Size</Text>
              <View style={styles.optionsRow}>
                {product.sizes.map((size) => (
                  <TouchableOpacity
                    key={size}
                    style={[styles.optionChip, selectedSize === size && styles.optionChipActive]}
                    onPress={() => setSelectedSize(size)}
                  >
                    <Text style={[styles.optionText, selectedSize === size && styles.optionTextActive]}>
                      {size}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {product.colors?.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Color</Text>
              <View style={styles.optionsRow}>
                {product.colors.map((color) => (
                  <TouchableOpacity
                    key={color}
                    style={[styles.optionChip, selectedColor === color && styles.optionChipActive]}
                    onPress={() => setSelectedColor(color)}
                  >
                    <Text style={[styles.optionText, selectedColor === color && styles.optionTextActive]}>
                      {color}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quantity</Text>
            <View style={styles.qtyRow}>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                <Ionicons name="remove" size={18} color={colors.textPrimary} />
              </TouchableOpacity>
              <Text style={styles.qtyText}>{quantity}</Text>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => setQuantity((q) => Math.min(product.stock, q + 1))}
              >
                <Ionicons name="add" size={18} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title={product.stock > 0 ? `Add to Cart • $${(product.price * quantity).toFixed(2)}` : 'Out of Stock'}
          onPress={handleAddToCart}
          loading={adding}
          disabled={product.stock === 0}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: spacing.xxl },
  image: { width: '100%', height: 320, backgroundColor: colors.border },
  info: { padding: spacing.lg },
  category: { ...typography.caption, color: colors.primary, fontWeight: '700', textTransform: 'uppercase' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm, gap: 4 },
  ratingText: { ...typography.caption, color: colors.textSecondary },
  stockText: { ...typography.caption, color: colors.textMuted, marginLeft: 4 },
  price: { ...typography.h1, color: colors.primary, marginTop: spacing.sm },
  description: { ...typography.body, color: colors.textSecondary, marginTop: spacing.md, lineHeight: 22 },
  section: { marginTop: spacing.lg },
  sectionTitle: { ...typography.bodyBold, marginBottom: spacing.sm },
  optionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  optionChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  optionChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  optionText: { ...typography.bodyBold, color: colors.textPrimary },
  optionTextActive: { color: colors.white },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  qtyBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: { ...typography.h3 },
  footer: {
    padding: spacing.lg,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
