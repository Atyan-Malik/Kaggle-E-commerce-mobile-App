import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert, ScrollView } from 'react-native';
import { useStripe } from '@stripe/stripe-react-native';
import { PaymentsAPI } from '../../services/api';
import { useCart } from '../../context/CartContext';
import Header from '../../components/Header';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import { colors } from '../../theme/colors';
import { typography, spacing, radius } from '../../theme/typography';

export default function CheckoutScreen({ navigation }) {
  const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const { clearCart } = useCart();

  const [summary, setSummary] = useState(null);
  const [paymentIntentId, setPaymentIntentId] = useState(null);
  const [loadingIntent, setLoadingIntent] = useState(true);
  const [paying, setPaying] = useState(false);

  const [address, setAddress] = useState({ line1: '', city: '', state: '', zip: '', country: 'US' });

  useEffect(() => {
    setupPaymentSheet();
  }, []);

  const setupPaymentSheet = async () => {
    try {
      const res = await PaymentsAPI.createPaymentIntent();
      const { clientSecret, paymentIntentId: intentId, subtotal, shipping, tax, total } = res.data;

      setSummary({ subtotal, shipping, tax, total });
      setPaymentIntentId(intentId);

      const { error } = await initPaymentSheet({
        merchantDisplayName: 'Kaggle',
        paymentIntentClientSecret: clientSecret,
        allowsDelayedPaymentMethods: false,
        style: 'automatic',
      });

      if (error) throw new Error(error.message);
    } catch (err) {
      Alert.alert('Checkout error', err.message);
      navigation.goBack();
    } finally {
      setLoadingIntent(false);
    }
  };

  const handlePay = async () => {
    if (!address.line1 || !address.city) {
      Alert.alert('Shipping address required', 'Please fill in at least the address and city.');
      return;
    }

    setPaying(true);
    try {
      const { error } = await presentPaymentSheet();

      if (error) {
        if (error.code !== 'Canceled') Alert.alert('Payment failed', error.message);
        return;
      }

      // Payment succeeded on Stripe's side — record the order in Supabase.
      await PaymentsAPI.confirmOrder(paymentIntentId, address);
      await clearCart();

      Alert.alert('Order placed! 🎉', 'Thank you for shopping with Kaggle.', [
        { text: 'View Orders', onPress: () => navigation.replace('Orders') },
      ]);
    } catch (err) {
      Alert.alert('Something went wrong', err.message);
    } finally {
      setPaying(false);
    }
  };

  if (loadingIntent || !summary) return <Loader />;

  return (
    <View style={styles.container}>
      <Header title="Checkout" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionTitle}>Shipping Address</Text>
        <TextInput
          style={styles.input}
          placeholder="Street address"
          placeholderTextColor={colors.textMuted}
          value={address.line1}
          onChangeText={(v) => setAddress({ ...address, line1: v })}
        />
        <View style={styles.row}>
          <TextInput
            style={[styles.input, styles.flex1, { marginRight: spacing.sm }]}
            placeholder="City"
            placeholderTextColor={colors.textMuted}
            value={address.city}
            onChangeText={(v) => setAddress({ ...address, city: v })}
          />
          <TextInput
            style={[styles.input, styles.flex1]}
            placeholder="State"
            placeholderTextColor={colors.textMuted}
            value={address.state}
            onChangeText={(v) => setAddress({ ...address, state: v })}
          />
        </View>
        <TextInput
          style={styles.input}
          placeholder="ZIP / Postal code"
          placeholderTextColor={colors.textMuted}
          keyboardType="number-pad"
          value={address.zip}
          onChangeText={(v) => setAddress({ ...address, zip: v })}
        />

        <Text style={styles.sectionTitle}>Order Summary</Text>
        <View style={styles.summaryCard}>
          <SummaryRow label="Subtotal" value={summary.subtotal} />
          <SummaryRow label="Shipping" value={summary.shipping} />
          <SummaryRow label="Tax" value={summary.tax} />
          <View style={styles.divider} />
          <SummaryRow label="Total" value={summary.total} bold />
        </View>

        <Text style={styles.securityNote}>
          🔒 Payments are securely processed by Stripe. Kaggle never stores your card details.
        </Text>
      </ScrollView>

      <View style={styles.footer}>
        <Button title={`Pay $${summary.total.toFixed(2)}`} onPress={handlePay} loading={paying} />
      </View>
    </View>
  );
}

function SummaryRow({ label, value, bold }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={bold ? typography.bodyBold : typography.body}>{label}</Text>
      <Text style={bold ? typography.h3 : typography.body}>${Number(value).toFixed(2)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  sectionTitle: { ...typography.h3, marginTop: spacing.md, marginBottom: spacing.sm },
  input: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.textPrimary,
  },
  row: { flexDirection: 'row' },
  flex1: { flex: 1 },
  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 4 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.sm },
  securityNote: { ...typography.caption, color: colors.textMuted, marginTop: spacing.lg, textAlign: 'center' },
  footer: {
    padding: spacing.lg,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
