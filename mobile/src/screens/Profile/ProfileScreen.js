import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../theme/colors';
import { typography, spacing, radius } from '../../theme/typography';

const MENU_ITEMS = [
  { icon: 'receipt-outline', label: 'My Orders', route: 'Orders' },
  { icon: 'location-outline', label: 'Shipping Addresses', route: null },
  { icon: 'card-outline', label: 'Payment Methods', route: null },
  { icon: 'notifications-outline', label: 'Notifications', route: null },
  { icon: 'help-circle-outline', label: 'Help & Support', route: null },
];

export default function ProfileScreen({ navigation }) {
  const { user, signOut } = useAuth();

  const handleLogout = () => {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: signOut },
    ]);
  };

  const fullName =
    user?.user_metadata?.full_name || 'Kaggle Shopper';

  const initial = (
    fullName?.[0] ||
    user?.email?.[0] ||
    'U'
  ).toUpperCase();

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarWrapper}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initial}</Text>
            </View>

            <View style={styles.onlineDot} />
          </View>

          <Text style={styles.name}>{fullName}</Text>

          <Text style={styles.email}>{user?.email}</Text>
        </View>

        {/* Account */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Account</Text>
          <Text style={styles.sectionSubtitle}>Manage your account</Text>
        </View>

        <View style={styles.menu}>
          {MENU_ITEMS.map((item, index) => (
            <TouchableOpacity
              key={item.label}
              activeOpacity={0.7}
              style={[
                styles.menuItem,
                index === MENU_ITEMS.length - 1 &&
                  styles.lastMenuItem,
              ]}
              onPress={() =>
                item.route && navigation.navigate(item.route)
              }
            >
              <View style={styles.iconContainer}>
                <Ionicons
                  name={item.icon}
                  size={20}
                  color={colors.textPrimary}
                />
              </View>

              <Text style={styles.menuLabel}>{item.label}</Text>

              <Ionicons
                name="chevron-forward"
                size={17}
                color={colors.textMuted}
              />
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout */}
        <TouchableOpacity
          activeOpacity={0.7}
          style={styles.logoutBtn}
          onPress={handleLogout}
        >
          <View style={styles.logoutIcon}>
            <Ionicons
              name="log-out-outline"
              size={19}
              color={colors.danger}
            />
          </View>

          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Kaggle Shopping • v1.0.0</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl * 2,
  },

  /* Profile */
  profileHeader: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    marginBottom: spacing.xl,
  },

  avatarWrapper: {
    position: 'relative',
    marginBottom: spacing.md,
  },

  avatar: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: colors.surface,
  },

  avatarText: {
    color: colors.white,
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -1,
  },

  onlineDot: {
    position: 'absolute',
    right: 3,
    bottom: 5,
    width: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: colors.success,
    borderWidth: 3,
    borderColor: colors.background,
  },

  name: {
    fontSize: 21,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.4,
  },

  email: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 5,
  },

  /* Section */
  sectionHeader: {
    marginBottom: spacing.sm,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
  },

  sectionSubtitle: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 3,
  },

  /* Menu */
  menu: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },

  menuItem: {
    minHeight: 65,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },

  lastMenuItem: {
    borderBottomWidth: 0,
  },

  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },

  menuLabel: {
    ...typography.bodyBold,
    flex: 1,
    color: colors.textPrimary,
  },

  /* Logout */
  logoutBtn: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },

  logoutIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },

  logoutText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.danger,
  },

  version: {
    textAlign: 'center',
    fontSize: 10,
    color: colors.textMuted,
    marginTop: spacing.lg,
    letterSpacing: 0.4,
  },
});