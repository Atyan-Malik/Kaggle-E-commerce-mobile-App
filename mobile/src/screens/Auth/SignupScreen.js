
import React, { useState } from 'react';
import {
  Text,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TouchableOpacity,
  ScrollView,
} from 'react-native';

import { useAuth } from '../../context/AuthContext';
import Button from '../../components/Button';
import { colors } from '../../theme/colors';
import { typography, spacing, radius } from '../../theme/typography';

export default function SignupScreen({ navigation }) {
  const { signUp } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (!fullName.trim() || !email.trim() || !password) {
      Alert.alert(
        'Missing info',
        'Please fill in all fields.'
      );
      return;
    }

    if (password.length < 6) {
      Alert.alert(
        'Weak password',
        'Password must be at least 6 characters.'
      );
      return;
    }

    setLoading(true);

    try {
      const data = await signUp(
        email.trim(),
        password,
        fullName.trim()
      );

      // Email verification is enabled.
      if (!data.session) {
        Alert.alert(
          'Check your email',
          `We sent a verification link to ${email.trim()}.\n\nPlease verify your email before logging in.`,
          [
            {
              text: 'Go to Login',
              onPress: () => navigation.navigate('Login'),
            },
          ]
        );

        return;
      }

      // This only happens if email verification
      // is disabled and Supabase returns a session.
      navigation.navigate('Login');
    } catch (error) {
      console.error('❌ SIGNUP ERROR:', error);

      Alert.alert(
        'Signup failed',
        error?.message || 'Something went wrong.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={
        Platform.OS === 'ios'
          ? 'padding'
          : undefined
      }
    >
      <ScrollView
        contentContainerStyle={styles.form}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={typography.h2}>
          Create account
        </Text>

        <Text style={styles.subtitle}>
          Join Kaggle and start shopping
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Full name"
          placeholderTextColor={colors.textMuted}
          value={fullName}
          onChangeText={setFullName}
          autoCapitalize="words"
        />

        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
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
          title="Sign Up"
          onPress={handleSignup}
          loading={loading}
          style={{ marginTop: spacing.md }}
        />

        <TouchableOpacity
          onPress={() => navigation.navigate('Login')}
          style={styles.footer}
        >
          <Text style={styles.footerText}>
            Already have an account?{' '}
            <Text style={styles.footerLink}>
              Log in
            </Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  form: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },

  subtitle: {
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
    color: colors.textMuted,
  },

  input: {
    height: 52,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
    color: colors.text,
    backgroundColor: colors.surface,
  },

  footer: {
    alignItems: 'center',
    marginTop: spacing.lg,
  },

  footerText: {
    color: colors.textMuted,
  },

  footerLink: {
    color: colors.primary,
    fontWeight: '600',
  },
});
