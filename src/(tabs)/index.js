import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, TextInput, Animated, KeyboardAvoidingView, Platform } from 'react-native';
import GlassCard from '../../components/GlassCard';
import CustomPressable from '../../components/CustomPressable';
import GlassBottomSheet from '../../components/GlassBottomSheet';
import AnimatedSwitch from '../../components/AnimatedSwitch';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { useFocusEffect } from 'expo-router';

// Bulletproof imports with fallbacks
let Linking = null;
let Haptics = null;
try {
  const RNLinking = require('react-native');
  Linking = RNLinking.Linking;
} catch (e) {
  console.warn('Linking not available');
}
try {
  Haptics = require('expo-haptics');
} catch (e) {
  console.warn('expo-haptics not available');
}

export default function CreatorSuiteDashboard() {
  const { theme, setTheme, themes } = useTheme();
  const { user } = useAuth();
  const { earnings, analytics, loading: dataLoading, fetchEarnings, fetchAnalytics } = useData();
  const [loading, setLoading] = useState(false);
  const [biometricLock, setBiometricLock] = useState(false);
  const [twoFactor, setTwoFactor] = useState(false);
  const [showAccountInput, setShowAccountInput] = useState(null);
  const [showAppearanceSheet, setShowAppearanceSheet] = useState(false);
  const [showSecuritySheet, setShowSecuritySheet] = useState(false);
  // Memoize account data to prevent unnecessary recalculations
  const accountData = useMemo(() => ({
    username: user?.username || '',
    displayName: user?.displayName || user?.name || '',
    bio: user?.bio || '',
    email: user?.email || '',
  }), [user?.username, user?.displayName, user?.name, user?.bio, user?.email]);
  
  // Memoize stats from analytics context
  const profileViews = useMemo(() => analytics?.pageViews || 0, [analytics?.pageViews]);
  const clickRate = useMemo(() => analytics?.ctr || 0, [analytics?.ctr]);
  const totalEarnings = useMemo(() => earnings?.total || 0, [earnings?.total]);
  const [editingValue, setEditingValue] = useState('');
  const [editingField, setEditingField] = useState('');
  const [appearanceSettings, setAppearanceSettings] = useState({
    theme: 'midnight-black',
    buttonStyle: 'rounded',
    font: 'inter',
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const glow = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    );
    glow.start();
    return () => glow.stop();
  }, []);

  // Fetch dashboard data on mount and focus
  useEffect(() => {
    console.log('📊 [Dashboard] Fetching dashboard data...');
    fetchEarnings();
    fetchAnalytics();
  }, [fetchEarnings, fetchAnalytics]);

  // Re-fetch on screen focus
  useFocusEffect(
    React.useCallback(() => {
      console.log('📊 [Dashboard] Screen focused - refreshing data...');
      fetchEarnings();
      fetchAnalytics();
    }, [fetchEarnings, fetchAnalytics])
  );

  const triggerHaptic = () => {
    try {
      if (Haptics && Haptics.impactAsync) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } catch (e) {
      // Silent fallback
    }
  };

  const handleThemeChange = (newTheme) => {
    triggerHaptic();
    setTheme(newTheme);
  };

  const handleBiometricToggle = (value) => {
    triggerHaptic();
    setBiometricLock(value);
  };

  const handleTwoFactorToggle = (value) => {
    triggerHaptic();
    setTwoFactor(value);
  };

  const handleManageAccount = () => {
    triggerHaptic();
    try {
      if (Linking && Linking.openURL) {
        Linking.openURL('https://mylinknest.com/dashboard/billing').catch(() => {});
      }
    } catch (e) {
      // Silent fallback
    }
  };

  const openAccountInput = (field, value) => {
    triggerHaptic();
    setEditingField(field);
    setEditingValue(value);
    setShowAccountInput(field);
  };

  const saveAccountInput = async () => {
    triggerHaptic();
    // TODO: Implement API call to update profile
    // For now, just close the input
    setShowAccountInput(null);
    setEditingField('');
    setEditingValue('');
    // After successful update, refresh user profile via AuthContext
  };

  const handleAppearanceChange = (setting, value) => {
    triggerHaptic();
    setAppearanceSettings({ ...appearanceSettings, [setting]: value });
  };

  const handlePasswordUpdate = () => {
    triggerHaptic();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      // In a real app, show an error message
      return;
    }
    // In a real app, call API to update password
    setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setShowSecuritySheet(false);
  };

  const handleDeleteAccount = () => {
    triggerHaptic();
    // In a real app, show confirmation dialog and call API
  };

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.6],
  });

  const currentTheme = themes[theme] || themes['nile-mint'];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Total Earnings Card - Volt Mint Currency with Glow */}
        <GlassCard style={styles.earningsCard}>
          <View style={styles.earningsHeader}>
            <Ionicons name="cash-outline" size={18} color="rgba(255, 255, 255, 0.5)" />
            <Text style={styles.earningsLabel}>Total Earnings</Text>
          </View>
          <View style={styles.earningsAmountContainer}>
            <Animated.View
              style={[
                styles.earningsGlow,
                { opacity: glowOpacity },
              ]}
            />
            <Text style={styles.earningsAmount}>₦{totalEarnings.toLocaleString()}</Text>
          </View>
          <Text style={styles.earningsSubtext}>Available for withdrawal</Text>
        </GlassCard>

        {/* Insights Section */}
        <GlassCard style={styles.insightsCard}>
          <Text style={styles.sectionTitle}>Insights</Text>
          <View style={styles.insightsGrid}>
            <View style={styles.insightItem}>
              <Ionicons name="eye-outline" size={16} color="rgba(255, 255, 255, 0.5)" />
              <Text style={styles.insightValue}>{profileViews.toLocaleString()}</Text>
              <Text style={styles.insightLabel}>Profile Views</Text>
            </View>
            <View style={styles.insightItem}>
              <Ionicons name="trending-up-outline" size={16} color="rgba(255, 255, 255, 0.5)" />
              <Text style={styles.insightValue}>{clickRate}%</Text>
              <Text style={styles.insightLabel}>Click Rate</Text>
            </View>
          </View>
        </GlassCard>

        {/* Appearance Section */}
        <GlassCard style={styles.appearanceCard}>
          <Text style={styles.sectionTitle}>Appearance</Text>
          
          <CustomPressable
            style={styles.appearanceRow}
            onPress={() => {
              triggerHaptic();
              setShowAppearanceSheet(true);
            }}
            hapticStyle="Light"
          >
            <View style={styles.appearanceRowLeft}>
              <Ionicons name="color-palette-outline" size={18} color="rgba(255, 255, 255, 0.5)" />
              <View style={styles.appearanceRowInfo}>
                <Text style={styles.appearanceRowLabel}>Theme</Text>
                <Text style={styles.appearanceRowValue}>
                  {appearanceSettings.theme === 'midnight-black' ? 'Midnight Black' : 'High-Contrast Light'}
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color="rgba(255, 255, 255, 0.5)" />
          </CustomPressable>

          <CustomPressable
            style={styles.appearanceRow}
            onPress={() => {
              triggerHaptic();
              setShowAppearanceSheet(true);
            }}
            hapticStyle="Light"
          >
            <View style={styles.appearanceRowLeft}>
              <Ionicons name="square-outline" size={18} color="rgba(255, 255, 255, 0.5)" />
              <View style={styles.appearanceRowInfo}>
                <Text style={styles.appearanceRowLabel}>Button Style</Text>
                <Text style={styles.appearanceRowValue}>
                  {appearanceSettings.buttonStyle === 'flat' ? 'Flat' : appearanceSettings.buttonStyle === 'rounded' ? 'Rounded' : 'Outline'}
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color="rgba(255, 255, 255, 0.5)" />
          </CustomPressable>

          <CustomPressable
            style={[styles.appearanceRow, styles.appearanceRowLast]}
            onPress={() => {
              triggerHaptic();
              setShowAppearanceSheet(true);
            }}
            hapticStyle="Light"
          >
            <View style={styles.appearanceRowLeft}>
              <Ionicons name="text-outline" size={18} color="rgba(255, 255, 255, 0.5)" />
              <View style={styles.appearanceRowInfo}>
                <Text style={styles.appearanceRowLabel}>Fonts</Text>
                <Text style={styles.appearanceRowValue}>
                  {appearanceSettings.font === 'inter' ? 'Inter (Modern)' : 'Playfair (Luxury)'}
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color="rgba(255, 255, 255, 0.5)" />
          </CustomPressable>
        </GlassCard>

        {/* Security Section */}
        <GlassCard style={styles.securityCard}>
          <Text style={styles.sectionTitle}>Security</Text>
          
          <View style={styles.securityRow}>
            <View style={styles.securityInfo}>
              <Text style={styles.securityLabel}>Biometric Lock</Text>
              <Text style={styles.securitySubtext}>Unlock with Face ID or Touch ID</Text>
            </View>
            <AnimatedSwitch
              value={biometricLock}
              onValueChange={handleBiometricToggle}
            />
          </View>

          <View style={styles.securityRow}>
            <View style={styles.securityInfo}>
              <Text style={styles.securityLabel}>Two-Factor Authentication</Text>
              <Text style={styles.securitySubtext}>Add an extra layer of security</Text>
            </View>
            <AnimatedSwitch
              value={twoFactor}
              onValueChange={handleTwoFactorToggle}
            />
          </View>

          <CustomPressable
            style={[styles.securityRow, styles.securityRowLast]}
            onPress={() => {
              triggerHaptic();
              setShowSecuritySheet(true);
            }}
            hapticStyle="Light"
          >
            <View style={styles.securityInfo}>
              <Text style={styles.securityLabel}>Reset Password</Text>
              <Text style={styles.securitySubtext}>Update your account password</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="rgba(255, 255, 255, 0.5)" />
          </CustomPressable>
        </GlassCard>

        {/* Account Section */}
        <GlassCard style={styles.accountCard}>
          <Text style={styles.sectionTitle}>Account</Text>
          
          {/* Username Input with @ prefix */}
          <CustomPressable
            style={styles.accountRow}
            onPress={() => openAccountInput('username', accountData.username)}
            hapticStyle="Light"
          >
            <View style={styles.accountRowLeft}>
              <Ionicons name="person-outline" size={18} color="rgba(255, 255, 255, 0.5)" />
              <View style={styles.accountRowInfo}>
                <Text style={styles.accountRowLabel}>Username</Text>
                <View style={styles.usernameContainer}>
                  <Text style={styles.usernamePrefix}>@</Text>
                  <Text style={styles.accountRowValue}>{accountData.username}</Text>
                </View>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color="rgba(255, 255, 255, 0.5)" />
          </CustomPressable>

          {/* Email Display */}
          <View style={styles.accountRow}>
            <View style={styles.accountRowLeft}>
              <Ionicons name="mail-outline" size={18} color="rgba(255, 255, 255, 0.5)" />
              <View style={styles.accountRowInfo}>
                <Text style={styles.accountRowLabel}>Email</Text>
                <Text style={styles.accountRowValue}>{accountData.email}</Text>
              </View>
            </View>
          </View>

          {/* Danger Zone */}
          <GlassCard style={styles.dangerZone}>
            <View style={styles.dangerZoneHeader}>
              <Ionicons name="warning-outline" size={18} color="rgba(255, 59, 48, 0.8)" />
              <Text style={styles.dangerZoneTitle}>Danger Zone</Text>
            </View>
            <Text style={styles.dangerZoneSubtext}>
              Permanently delete your account and all associated data
            </Text>
            <CustomPressable
              style={styles.deleteAccountButton}
              onPress={handleDeleteAccount}
              hapticStyle="Light"
            >
              <Text style={styles.deleteAccountText}>Delete Account</Text>
            </CustomPressable>
          </GlassCard>
        </GlassCard>

        {/* Manage Account Button */}
        <CustomPressable
          style={styles.manageAccountButton}
          onPress={handleManageAccount}
          hapticStyle="Light"
        >
          <Text style={styles.manageAccountText}>Manage Account</Text>
          <Ionicons name="chevron-forward" size={18} color="rgba(255, 255, 255, 0.95)" />
        </CustomPressable>
      </ScrollView>

      {/* Individual Account Input Bottom Sheet */}
      {showAccountInput !== null && (
        <GlassBottomSheet
          visible={true}
          onClose={() => {
            setShowAccountInput(null);
            setEditingField('');
            setEditingValue('');
          }}
          height={300}
        >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardAvoid}
        >
          <Text style={styles.sheetTitle}>
            Edit {editingField === 'email' ? 'Email' : editingField === 'username' ? 'Username' : 'Display Name'}
          </Text>
          
          <Text style={styles.sheetLabel}>
            {editingField === 'email' ? 'Email' : editingField === 'username' ? 'Username' : 'Display Name'}
          </Text>
          {editingField === 'username' ? (
            <View style={styles.usernameInputContainer}>
              <Text style={styles.usernameInputPrefix}>@</Text>
              <TextInput
                style={styles.usernameInput}
                placeholder="username"
                placeholderTextColor="#666"
                selectionColor="#DFFF00"
                keyboardType="default"
                autoCapitalize="none"
                value={editingValue}
                onChangeText={setEditingValue}
                autoFocus
              />
            </View>
          ) : (
            <TextInput
              style={styles.sheetInput}
              placeholder={editingField === 'email' ? 'your@email.com' : 'Display Name'}
              placeholderTextColor="#666"
              selectionColor="#DFFF00"
              keyboardType={editingField === 'email' ? 'email-address' : 'default'}
              autoCapitalize={editingField === 'email' ? 'none' : 'words'}
              value={editingValue}
              onChangeText={setEditingValue}
              autoFocus
            />
          )}

          <View style={styles.sheetButtons}>
            <CustomPressable
              style={styles.sheetCancel}
              onPress={() => {
                triggerHaptic();
                setShowAccountInput(null);
                setEditingField('');
                setEditingValue('');
              }}
              hapticStyle="Light"
            >
              <Text style={styles.sheetCancelText}>Cancel</Text>
            </CustomPressable>
            <CustomPressable
              style={styles.sheetSave}
              onPress={saveAccountInput}
              hapticStyle="Light"
            >
              <Text style={styles.sheetSaveText}>Save</Text>
            </CustomPressable>
          </View>
        </KeyboardAvoidingView>
        </GlassBottomSheet>
      )}

      {/* Appearance Settings Bottom Sheet */}
      {showAppearanceSheet && (
        <GlassBottomSheet
          visible={true}
        onClose={() => setShowAppearanceSheet(false)}
        height={500}
      >
        <Text style={styles.sheetTitle}>Appearance</Text>

        {/* Theme Selector */}
        <Text style={styles.sheetLabel}>Theme</Text>
        <View style={styles.toggleRow}>
          <CustomPressable
            style={[
              styles.toggleOption,
              appearanceSettings.theme === 'midnight-black' && styles.toggleOptionActive,
            ]}
            onPress={() => handleAppearanceChange('theme', 'midnight-black')}
            hapticStyle="Light"
          >
            <Text style={[
              styles.toggleOptionText,
              appearanceSettings.theme === 'midnight-black' && styles.toggleOptionTextActive,
            ]}>
              Midnight Black
            </Text>
          </CustomPressable>
          <CustomPressable
            style={[
              styles.toggleOption,
              appearanceSettings.theme === 'high-contrast-light' && styles.toggleOptionActive,
            ]}
            onPress={() => handleAppearanceChange('theme', 'high-contrast-light')}
            hapticStyle="Light"
          >
            <Text style={[
              styles.toggleOptionText,
              appearanceSettings.theme === 'high-contrast-light' && styles.toggleOptionTextActive,
            ]}>
              High-Contrast Light
            </Text>
          </CustomPressable>
        </View>

        {/* Button Style Selector */}
        <Text style={styles.sheetLabel}>Button Style</Text>
        <View style={styles.pillRow}>
          {['flat', 'rounded', 'outline'].map((style) => (
            <CustomPressable
              key={style}
              style={[
                styles.pillOption,
                appearanceSettings.buttonStyle === style && styles.pillOptionActive,
              ]}
              onPress={() => handleAppearanceChange('buttonStyle', style)}
              hapticStyle="Light"
            >
              <Text style={[
                styles.pillOptionText,
                appearanceSettings.buttonStyle === style && styles.pillOptionTextActive,
              ]}>
                {style.charAt(0).toUpperCase() + style.slice(1)}
              </Text>
            </CustomPressable>
          ))}
        </View>

        {/* Fonts Selector */}
        <Text style={styles.sheetLabel}>Fonts</Text>
        <View style={styles.toggleRow}>
          <CustomPressable
            style={[
              styles.toggleOption,
              appearanceSettings.font === 'inter' && styles.toggleOptionActive,
            ]}
            onPress={() => handleAppearanceChange('font', 'inter')}
            hapticStyle="Light"
          >
            <Text style={[
              styles.toggleOptionText,
              appearanceSettings.font === 'inter' && styles.toggleOptionTextActive,
            ]}>
              Inter (Modern)
            </Text>
          </CustomPressable>
          <CustomPressable
            style={[
              styles.toggleOption,
              appearanceSettings.font === 'playfair' && styles.toggleOptionActive,
            ]}
            onPress={() => handleAppearanceChange('font', 'playfair')}
            hapticStyle="Light"
          >
            <Text style={[
              styles.toggleOptionText,
              appearanceSettings.font === 'playfair' && styles.toggleOptionTextActive,
            ]}>
              Playfair (Luxury)
            </Text>
          </CustomPressable>
        </View>

        <View style={styles.sheetButtons}>
          <CustomPressable
            style={styles.sheetCancel}
            onPress={() => {
              triggerHaptic();
              setShowAppearanceSheet(false);
            }}
            hapticStyle="Light"
          >
            <Text style={styles.sheetCancelText}>Done</Text>
          </CustomPressable>
        </View>
        </GlassBottomSheet>
      )}

      {/* Security Reset Password Bottom Sheet */}
      {showSecuritySheet && (
        <GlassBottomSheet
          visible={true}
        onClose={() => {
          setShowSecuritySheet(false);
          setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        }}
        height={500}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardAvoid}
        >
          <Text style={styles.sheetTitle}>Reset Password</Text>

          <Text style={styles.sheetLabel}>Current Password</Text>
          <TextInput
            style={styles.sheetInput}
            placeholder="Enter current password"
            placeholderTextColor="#666"
            selectionColor="#DFFF00"
            secureTextEntry
            value={passwordData.currentPassword}
            onChangeText={(text) => setPasswordData({ ...passwordData, currentPassword: text })}
            autoFocus
          />

          <Text style={styles.sheetLabel}>New Password</Text>
          <TextInput
            style={styles.sheetInput}
            placeholder="Enter new password"
            placeholderTextColor="#666"
            selectionColor="#DFFF00"
            secureTextEntry
            value={passwordData.newPassword}
            onChangeText={(text) => setPasswordData({ ...passwordData, newPassword: text })}
          />

          <Text style={styles.sheetLabel}>Confirm Password</Text>
          <TextInput
            style={styles.sheetInput}
            placeholder="Confirm new password"
            placeholderTextColor="#666"
            selectionColor="#DFFF00"
            secureTextEntry
            value={passwordData.confirmPassword}
            onChangeText={(text) => setPasswordData({ ...passwordData, confirmPassword: text })}
          />

          <View style={styles.sheetButtons}>
            <CustomPressable
              style={styles.sheetCancel}
              onPress={() => {
                triggerHaptic();
                setShowSecuritySheet(false);
                setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
              }}
              hapticStyle="Light"
            >
              <Text style={styles.sheetCancelText}>Cancel</Text>
            </CustomPressable>
            <CustomPressable
              style={styles.sheetSave}
              onPress={handlePasswordUpdate}
              hapticStyle="Light"
            >
              <Text style={styles.sheetSaveText}>UPDATE PASSWORD</Text>
            </CustomPressable>
          </View>
        </KeyboardAvoidingView>
        </GlassBottomSheet>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  earningsCard: {
    padding: 16,
    marginBottom: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  earningsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  earningsLabel: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 11,
    fontWeight: '600',
    marginLeft: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  earningsAmountContainer: {
    position: 'relative',
    marginBottom: 4,
  },
  earningsGlow: {
    position: 'absolute',
    top: -10,
    left: -10,
    right: -10,
    bottom: -10,
    backgroundColor: '#DFFF00',
    borderRadius: 8,
    opacity: 0.3,
  },
  earningsAmount: {
    color: '#DFFF00',
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: -1,
  },
  earningsSubtext: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 11,
  },
  insightsCard: {
    padding: 16,
    marginBottom: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  sectionTitle: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  insightsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  insightItem: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  insightValue: {
    color: '#DFFF00',
    fontSize: 18,
    fontWeight: '700',
    marginTop: 6,
    marginBottom: 2,
  },
  insightLabel: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 10,
    fontWeight: '500',
  },
  appearanceCard: {
    padding: 16,
    marginBottom: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  themeBubbles: {
    flexDirection: 'row',
    gap: 12,
  },
  themeBubble: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  themeBubbleActive: {
    backgroundColor: 'rgba(223, 255, 0, 0.1)',
    borderColor: 'rgba(223, 255, 0, 0.3)',
  },
  themeBubbleCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginBottom: 8,
  },
  themeBubbleLabel: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  themeBubbleLabelActive: {
    color: '#DFFF00',
  },
  securityCard: {
    padding: 16,
    marginBottom: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  securityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  securityRowLast: {
    marginBottom: 0,
  },
  securityInfo: {
    flex: 1,
    marginRight: 16,
  },
  securityLabel: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  securitySubtext: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 11,
  },
  accountCard: {
    padding: 16,
    marginBottom: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  accountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: 8,
  },
  accountRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  accountRowInfo: {
    flex: 1,
  },
  accountRowLabel: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 11,
    marginBottom: 2,
  },
  accountRowValue: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 14,
    fontWeight: '600',
  },
  manageAccountButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    marginTop: 12,
  },
  manageAccountText: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 15,
    fontWeight: '600',
  },
  sheetTitle: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 24,
    letterSpacing: -0.5,
  },
  sheetLabel: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 8,
    marginTop: 12,
  },
  sheetInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 14,
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 16,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  sheetButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  sheetCancel: {
    flex: 1,
    padding: 14,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  sheetCancelText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 16,
    fontWeight: '600',
  },
  sheetSave: {
    flex: 1,
    padding: 14,
    borderRadius: 16,
    backgroundColor: 'rgba(223, 255, 0, 0.2)',
    alignItems: 'center',
    marginLeft: 12,
    borderWidth: 0.5,
    borderColor: 'rgba(223, 255, 0, 0.4)',
  },
  sheetSaveText: {
    color: '#DFFF00',
    fontSize: 16,
    fontWeight: '700',
  },
  keyboardAvoid: {
    flex: 1,
  },
  appearanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: 8,
  },
  appearanceRowLast: {
    marginBottom: 0,
  },
  appearanceRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  appearanceRowInfo: {
    flex: 1,
  },
  appearanceRowLabel: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 11,
    marginBottom: 2,
  },
  appearanceRowValue: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 14,
    fontWeight: '600',
  },
  usernameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  usernamePrefix: {
    color: '#DFFF00',
    fontSize: 14,
    fontWeight: '600',
    marginRight: 2,
  },
  usernameInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    paddingLeft: 14,
  },
  usernameInputPrefix: {
    color: '#DFFF00',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 4,
  },
  usernameInput: {
    flex: 1,
    padding: 14,
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 16,
  },
  dangerZone: {
    marginTop: 16,
    padding: 16,
    backgroundColor: 'rgba(255, 59, 48, 0.05)',
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 59, 48, 0.2)',
  },
  dangerZoneHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  dangerZoneTitle: {
    color: 'rgba(255, 59, 48, 0.9)',
    fontSize: 14,
    fontWeight: '700',
  },
  dangerZoneSubtext: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 11,
    marginBottom: 12,
  },
  deleteAccountButton: {
    padding: 14,
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 59, 48, 0.3)',
    alignItems: 'center',
  },
  deleteAccountText: {
    color: 'rgba(255, 59, 48, 0.9)',
    fontSize: 14,
    fontWeight: '700',
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  toggleOption: {
    flex: 1,
    padding: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
  },
  toggleOptionActive: {
    backgroundColor: 'rgba(223, 255, 0, 0.1)',
    borderColor: 'rgba(223, 255, 0, 0.4)',
  },
  toggleOptionText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    fontWeight: '600',
  },
  toggleOptionTextActive: {
    color: '#DFFF00',
  },
  pillRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  pillOption: {
    flex: 1,
    padding: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
  },
  pillOptionActive: {
    backgroundColor: 'rgba(223, 255, 0, 0.1)',
    borderColor: 'rgba(223, 255, 0, 0.4)',
  },
  pillOptionText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
    fontWeight: '600',
  },
  pillOptionTextActive: {
    color: '#DFFF00',
  },
});
