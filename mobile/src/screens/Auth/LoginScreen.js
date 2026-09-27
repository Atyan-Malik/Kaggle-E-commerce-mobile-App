
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TouchableOpacity,
} from 'react-native';

import { useAuth } from '../../context/AuthContext';
import Button from '../../components/Button';
import { colors } from '../../theme/colors';
import { typography, spacing, radius } from '../../theme/typography';

export default function LoginScreen({ navigation }) {
  const { signIn } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert(
        'Missing info',
        'Please enter your email and password.'
      );
      return;
    }

    setLoading(true);

    try {
      await signIn(email.trim(), password);

      // Do not navigate manually.
      // AuthContext updates the session and the root
      // navigator automatically opens the main app.
    } catch (err) {
      Alert.alert(
        'Login failed',
        err?.message || 'Invalid email or password.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.brand}>
        <Text style={styles.logo}>Kaggle</Text>

        <Text style={styles.tagline}>
          Shop the look. Live the style.
        </Text>
      </View>

      <View style={styles.form}>
        <Text style={typography.h2}>Welcome back</Text>

        <Text style={styles.subtitle}>
          Sign in to continue shopping
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor={colors.textMuted}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <Button
          title="Log In"
          onPress={handleLogin}
          loading={loading}
          style={{ marginTop: spacing.md }}
        />

        <TouchableOpacity
          onPress={() => navigation.navigate('Signup')}
          style={styles.footer}
        >
          <Text style={styles.footerText}>
            Don't have an account?{' '}
            <Text style={styles.footerLink}>Sign up</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
  },

  brand: {
    flex: 0.4,
    alignItems: 'center',
    justifyContent: 'center',
  },

  logo: {
    fontSize: 40,
    fontWeight: '900',
    color: colors.white,
    letterSpacing: 1,
  },

  tagline: {
    color: colors.primaryLight,
    marginTop: spacing.xs,
    fontSize: 14,
  },

  form: {
    flex: 0.6,
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.lg,
  },

  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },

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

  footer: {
    marginTop: spacing.lg,
    alignItems: 'center',
  },

  footerText: {
    ...typography.body,
    color: colors.textSecondary,
  },

  footerLink: {
    color: colors.primary,
    fontWeight: '700',
  },
});
