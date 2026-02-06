import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, TouchableOpacity, TextInput, Alert, Image, Modal, Animated, KeyboardAvoidingView, Platform } from 'react-native';
import GlassCard from '../../components/GlassCard';
import CustomPressable from '../../components/CustomPressable';
import GlassBottomSheet from '../../components/GlassBottomSheet';
import AnimatedSwitch from '../../components/AnimatedSwitch';
import { Ionicons } from '@expo/vector-icons';
import { apiRequest } from '../../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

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

export default function SettingsScreen() {
  const [userPlan] = useState('free'); // 'free' or 'pro'
  const [profile, setProfile] = useState({
    avatar: null,
    username: '',
    displayName: '',
    email: '',
    bio: '',
    profileType: '',
  });

  const [seo, setSeo] = useState({
    pageTitle: '',
    metaDescription: '',
  });

  const [socialHandles, setSocialHandles] = useState({
    instagram: '',
    tiktok: '',
    whatsapp: '',
  });

  const [contentWarning, setContentWarning] = useState(false);
  const [showOnPublicProfile, setShowOnPublicProfile] = useState(true);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [showSubMenu, setShowSubMenu] = useState(null);
  const [showPasswordSheet, setShowPasswordSheet] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState('nile-dark');
  const [showCustomThemeAlert, setShowCustomThemeAlert] = useState(false);
  const [emailSettings, setEmailSettings] = useState({
    marketing: true,
    updates: true,
    security: true,
  });
  const [connectedAccounts, setConnectedAccounts] = useState([]);
  const [activeSessions, setActiveSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [passwordData, setPasswordData] = useState({
    current: '',
    new: '',
    confirm: '',
  });

  const fetchProfile = React.useCallback(async () => {
    const token = await AsyncStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      // Fetch user profile
      const profileRes = await apiRequest("/users/profile");
      if (!profileRes?.__error && profileRes) {
        setProfile({
          avatar: profileRes.avatar || null,
          username: profileRes.username || '',
          displayName: profileRes.displayName || profileRes.name || '',
          email: profileRes.email || '',
          bio: profileRes.bio || '',
          profileType: profileRes.profileType || '',
        });
        setSeo({
          pageTitle: profileRes.pageTitle || '',
          metaDescription: profileRes.metaDescription || '',
        });
        setSocialHandles({
          instagram: profileRes.instagram || '',
          tiktok: profileRes.tiktok || '',
          whatsapp: profileRes.whatsapp || '',
        });
      } else {
        setProfile({ avatar: null, username: '', displayName: '', email: '', bio: '', profileType: '' });
        setSeo({ pageTitle: '', metaDescription: '' });
        setSocialHandles({ instagram: '', tiktok: '', whatsapp: '' });
      }
    } catch (e) {
      console.warn('Failed to fetch profile:', e.message);
      setProfile({ avatar: null, username: '', displayName: '', email: '', bio: '', profileType: '' });
      setSeo({ pageTitle: '', metaDescription: '' });
      setSocialHandles({ instagram: '', tiktok: '', whatsapp: '' });
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch profile and settings from backend - SINGLE SOURCE OF TRUTH
  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);
  const slideAnim = useRef(new Animated.Value(0)).current;

  const triggerHaptic = () => {
    try {
      if (Haptics && Haptics.impactAsync) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } catch (e) {
      // Silent fallback
    }
  };

  const handleUploadImage = () => {
    triggerHaptic();
    setAvatarLoading(true);
    // Simulate image processing
    setTimeout(() => {
      setAvatarLoading(false);
      Alert.alert('Upload Image', 'Image picker would open here');
    }, 1500);
  };

  const handleRemoveImage = () => {
    triggerHaptic();
    setProfile({ ...profile, avatar: null });
    Alert.alert('Success', 'Avatar removed');
  };

  const handleSaveChanges = () => {
    triggerHaptic();
    Alert.alert('Success', 'All changes saved!');
  };

  const handleManageSubscription = () => {
    triggerHaptic();
    try {
      if (Linking && Linking.openURL) {
        Linking.openURL('https://mylinknest.com/dashboard/billing').catch(() => {
          Alert.alert('Account Management', 'Account management is handled securely on our website.');
        });
      } else {
        Alert.alert('Account Management', 'Account management is handled securely on our website.');
      }
    } catch (e) {
      Alert.alert('Account Management', 'Account management is handled securely on our website.');
    }
  };

  const openSubMenu = (menuType) => {
    triggerHaptic();
    setShowSubMenu(menuType);
    Animated.spring(slideAnim, {
      toValue: 1,
      useNativeDriver: true,
      stiffness: 100,
      damping: 10,
      mass: 1,
    }).start();
  };

  const closeSubMenu = () => {
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setShowSubMenu(null);
    });
  };

  const handleSubMenuAction = (action) => {
    triggerHaptic();
    Alert.alert(action, `This would open ${action} settings`);
    closeSubMenu();
  };

  const handleThemeSelect = (theme) => {
    triggerHaptic();
    setSelectedTheme(theme);
  };

  const handleCustomTheme = () => {
    triggerHaptic();
    setShowCustomThemeAlert(true);
  };

  const openWebAppearance = () => {
    triggerHaptic();
    try {
      if (Linking && Linking.openURL) {
        Linking.openURL('https://linknest.xyz/dashboard/appearance').catch(() => {
          Alert.alert('Web Dashboard', 'Advanced Customization is available on the Web Dashboard.');
        });
      } else {
        Alert.alert('Web Dashboard', 'Advanced Customization is available on the Web Dashboard.');
      }
    } catch (e) {
      Alert.alert('Web Dashboard', 'Advanced Customization is available on the Web Dashboard.');
    }
    setShowCustomThemeAlert(false);
  };

  const handleSecurityAudit = () => {
    triggerHaptic();
    try {
      if (Linking && Linking.openURL) {
        Linking.openURL('https://linknest.xyz/dashboard/security').catch(() => {
          Alert.alert('Security Settings', 'Security settings are available on the Web Dashboard.');
        });
      } else {
        Alert.alert('Security Settings', 'Security settings are available on the Web Dashboard.');
      }
    } catch (e) {
      Alert.alert('Security Settings', 'Security settings are available on the Web Dashboard.');
    }
    closeSubMenu();
  };

  const handleEmergencyWeb = () => {
    triggerHaptic();
    try {
      if (Linking && Linking.openURL) {
        Linking.openURL('https://linknest.xyz/dashboard').catch(() => {
          Alert.alert('Web Dashboard', 'Opening LinkNest Web Dashboard...');
        });
      } else {
        Alert.alert('Web Dashboard', 'Opening LinkNest Web Dashboard...');
      }
    } catch (e) {
      Alert.alert('Web Dashboard', 'Opening LinkNest Web Dashboard...');
    }
  };

  const handlePasswordChange = () => {
    if (!passwordData.current || !passwordData.new || !passwordData.confirm) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }
    if (passwordData.new !== passwordData.confirm) {
      Alert.alert('Error', 'New passwords do not match');
      return;
    }
    triggerHaptic();
    // In a real app, call API to change password
    Alert.alert('Success', 'Password updated successfully');
    setPasswordData({ current: '', new: '', confirm: '' });
    setShowPasswordSheet(false);
  };

  const handleSessionRevoke = (sessionId) => {
    triggerHaptic();
    Alert.alert('Revoke Session', 'Are you sure you want to revoke this session?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Revoke',
        style: 'destructive',
        onPress: () => {
          setActiveSessions(activeSessions.filter(s => s.id !== sessionId));
        },
      },
    ]);
  };

  const menuOpacity = slideAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const menuTranslateY = slideAnim.interpolate({ inputRange: [0, 1], outputRange: [300, 0] });

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Upgrade Banner for Free Users */}
          {userPlan === 'free' && (
            <CustomPressable
              style={styles.upgradeBanner}
              onPress={() => {
                triggerHaptic();
                try {
                  if (Linking && Linking.openURL) {
                    Linking.openURL('https://linknest.xyz/dashboard/billing').catch(() => {});
                  }
                } catch (e) {}
              }}
              hapticStyle="Light"
            >
              <View style={styles.upgradeBannerContent}>
                <Ionicons name="sparkles" size={20} color="#DFFF00" />
                <View style={styles.upgradeBannerText}>
                  <Text style={styles.upgradeBannerTitle}>Upgrade to LinkNest Pro</Text>
                  <Text style={styles.upgradeBannerSubtext}>Unlock premium features</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#DFFF00" />
              </View>
            </CustomPressable>
          )}

          {/* Profile Information Section */}
          <GlassCard style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Profile Information</Text>
            
            {/* Avatar Suite */}
            <View style={styles.avatarSection}>
              <View style={styles.avatarContainer}>
                {avatarLoading ? (
                  <View style={styles.avatarSkeleton}>
                    <Animated.View style={[styles.skeletonShimmer, { opacity: slideAnim }]} />
                  </View>
                ) : profile.avatar ? (
                  <Image source={{ uri: profile.avatar }} style={styles.avatarImage} />
                ) : (
                  <View style={styles.avatarPlaceholder}>
                    <Ionicons name="person" size={40} color="rgba(255, 255, 255, 0.4)" />
                  </View>
                )}
              </View>
              <View style={styles.avatarActions}>
                <TouchableOpacity
                  style={styles.avatarButton}
                  onPress={handleUploadImage}
                  activeOpacity={0.7}
                >
                  <Ionicons name="cloud-upload-outline" size={18} color="rgba(255, 255, 255, 0.95)" />
                  <Text style={styles.avatarButtonText}>Upload Image</Text>
                </TouchableOpacity>
                {profile.avatar && (
                  <TouchableOpacity
                    style={styles.avatarButtonRemove}
                    onPress={handleRemoveImage}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="trash-outline" size={18} color="rgba(255, 255, 255, 0.95)" />
                    <Text style={styles.avatarButtonText}>Remove</Text>
                  </TouchableOpacity>
                )}
              </View>
              <Text style={styles.avatarHelper}>Upload a square image for best results.</Text>
            </View>

            {/* Username */}
            <Text style={styles.label}>Username</Text>
            <View style={styles.inputWithPrefix}>
              <Text style={styles.inputPrefix}>@</Text>
              <TextInput
                style={[styles.input, styles.inputWithPrefixField]}
                placeholder="username"
                placeholderTextColor="#666"
                value={profile.username.replace('@', '')}
                onChangeText={(text) => setProfile({ ...profile, username: `@${text}` })}
                autoCapitalize="none"
              />
            </View>

            {/* Display Name */}
            <Text style={styles.label}>Display Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Your display name"
              placeholderTextColor="#666"
              value={profile.displayName}
              onChangeText={(text) => setProfile({ ...profile, displayName: text })}
            />

            {/* Bio with Magic Button */}
            <Text style={styles.label}>Bio</Text>
            <View style={styles.bioRow}>
              <TextInput
                style={[styles.input, styles.bioInput]}
                placeholder="Tell us about yourself..."
                placeholderTextColor="#666"
                multiline
                maxLength={150}
                value={profile.bio}
                onChangeText={(text) => setProfile({ ...profile, bio: text })}
              />
              <TouchableOpacity
                style={styles.magicButton}
                onPress={triggerHaptic}
                activeOpacity={0.7}
              >
                <Ionicons name="sparkles" size={20} color="rgba(255, 255, 255, 0.95)" />
              </TouchableOpacity>
            </View>
            <Text style={styles.charCount}>{profile.bio.length}/150</Text>

            {/* Profile Type */}
            <Text style={styles.label}>Profile Type</Text>
            <View style={styles.profileTypeRow}>
              {['Male', 'Female', 'Organization'].map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.profileTypeButton,
                    profile.profileType === type && styles.profileTypeButtonActive,
                  ]}
                  onPress={() => {
                    triggerHaptic();
                    setProfile({ ...profile, profileType: type });
                  }}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.profileTypeText,
                      profile.profileType === type && styles.profileTypeTextActive,
                    ]}
                  >
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </GlassCard>

          {/* SEO Tools Section */}
          <GlassCard style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>SEO Tools</Text>
            
            <Text style={styles.label}>Page Title</Text>
            <TextInput
              style={styles.input}
              placeholder="Your page title"
              placeholderTextColor="#666"
              value={seo.pageTitle}
              onChangeText={(text) => setSeo({ ...seo, pageTitle: text })}
            />

            <Text style={styles.label}>Meta Description</Text>
            <TextInput
              style={[styles.input, styles.metaInput]}
              placeholder="Describe your page for search engines..."
              placeholderTextColor="#666"
              multiline
              maxLength={160}
              value={seo.metaDescription}
              onChangeText={(text) => setSeo({ ...seo, metaDescription: text })}
            />
            <Text style={styles.charCount}>{seo.metaDescription.length}/160</Text>
          </GlassCard>

          {/* Social Icons Grid */}
          <GlassCard style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Social Handles</Text>
            
            <View style={styles.socialRow}>
              <Ionicons name="logo-instagram" size={20} color="rgba(255, 255, 255, 0.6)" />
              <TextInput
                style={[styles.input, styles.socialInput]}
                placeholder="Instagram handle"
                placeholderTextColor="#666"
                value={socialHandles.instagram}
                onChangeText={(text) => setSocialHandles({ ...socialHandles, instagram: text })}
              />
            </View>

            <View style={styles.socialRow}>
              <Ionicons name="musical-notes-outline" size={20} color="rgba(255, 255, 255, 0.6)" />
              <TextInput
                style={[styles.input, styles.socialInput]}
                placeholder="TikTok handle"
                placeholderTextColor="#666"
                value={socialHandles.tiktok}
                onChangeText={(text) => setSocialHandles({ ...socialHandles, tiktok: text })}
              />
            </View>

            <View style={styles.socialRow}>
              <Ionicons name="logo-whatsapp" size={20} color="rgba(255, 255, 255, 0.6)" />
              <TextInput
                style={[styles.input, styles.socialInput]}
                placeholder="WhatsApp number"
                placeholderTextColor="#666"
                keyboardType="phone-pad"
                value={socialHandles.whatsapp}
                onChangeText={(text) => setSocialHandles({ ...socialHandles, whatsapp: text })}
              />
            </View>
          </GlassCard>

          {/* Email Settings */}
          <GlassCard style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Email Settings</Text>
            
            <View style={styles.toggleRow}>
              <View style={styles.toggleLabelContainer}>
                <Text style={styles.toggleLabel}>Marketing Emails</Text>
                <Text style={styles.toggleSubtext}>Receive updates about new features</Text>
              </View>
              <AnimatedSwitch
                value={emailSettings.marketing}
                onValueChange={(val) => {
                  triggerHaptic();
                  setEmailSettings({ ...emailSettings, marketing: val });
                }}
              />
            </View>

            <View style={styles.toggleRow}>
              <View style={styles.toggleLabelContainer}>
                <Text style={styles.toggleLabel}>Product Updates</Text>
                <Text style={styles.toggleSubtext}>Get notified about platform changes</Text>
              </View>
              <AnimatedSwitch
                value={emailSettings.updates}
                onValueChange={(val) => {
                  triggerHaptic();
                  setEmailSettings({ ...emailSettings, updates: val });
                }}
              />
            </View>

            <View style={[styles.toggleRow, styles.toggleRowLast]}>
              <View style={styles.toggleLabelContainer}>
                <Text style={styles.toggleLabel}>Security Alerts</Text>
                <Text style={styles.toggleSubtext}>Important security notifications</Text>
              </View>
              <AnimatedSwitch
                value={emailSettings.security}
                onValueChange={(val) => {
                  triggerHaptic();
                  setEmailSettings({ ...emailSettings, security: val });
                }}
              />
            </View>
          </GlassCard>

          {/* Connected Accounts */}
          <GlassCard style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Connected Accounts</Text>
            
            {connectedAccounts.map((account) => (
              <View key={account.id} style={styles.connectedAccountRow}>
                <View style={styles.connectedAccountLeft}>
                  <Ionicons 
                    name={account.platform === 'Instagram' ? 'logo-instagram' : account.platform === 'Twitter' ? 'logo-twitter' : 'musical-notes-outline'} 
                    size={20} 
                    color={account.connected ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 255, 255, 0.4)'} 
                  />
                  <View style={styles.connectedAccountInfo}>
                    <Text style={styles.connectedAccountPlatform}>{account.platform}</Text>
                    {account.connected ? (
                      <Text style={styles.connectedAccountUsername}>{account.username}</Text>
                    ) : (
                      <Text style={styles.connectedAccountNotConnected}>Not connected</Text>
                    )}
                  </View>
                </View>
                {account.connected ? (
                  <TouchableOpacity
                    onPress={() => {
                      triggerHaptic();
                      setConnectedAccounts(connectedAccounts.map(a => 
                        a.id === account.id ? { ...a, connected: false, username: null } : a
                      ));
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.disconnectText}>Disconnect</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    onPress={() => {
                      triggerHaptic();
                      Alert.alert('Connect Account', `Connect your ${account.platform} account`);
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.connectText}>Connect</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </GlassCard>

          {/* Safety & Account */}
          <GlassCard style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Safety & Account</Text>
            
            {/* Show on Public Profile Toggle */}
            <View style={styles.toggleRow}>
              <View style={styles.toggleLabelContainer}>
                <Text style={styles.toggleLabel}>Show on Public Profile</Text>
                <Text style={styles.toggleSubtext}>Make your profile visible to everyone</Text>
              </View>
              <AnimatedSwitch
                value={showOnPublicProfile}
                onValueChange={(val) => {
                  triggerHaptic();
                  setShowOnPublicProfile(val);
                }}
              />
            </View>

            {/* Content Warning Toggle */}
            <View style={styles.toggleRow}>
              <View style={styles.toggleLabelContainer}>
                <Text style={styles.toggleLabel}>Add 18+ Content Warning overlay</Text>
                <Text style={styles.toggleSubtext}>Show a warning before visitors access your content</Text>
              </View>
              <AnimatedSwitch
                value={contentWarning}
                onValueChange={(val) => {
                  triggerHaptic();
                  setContentWarning(val);
                }}
              />
            </View>

            {/* Account Actions */}
            <View style={styles.accountActions}>
              <CustomPressable
                style={styles.accountActionItem}
                onPress={() => {
                  triggerHaptic();
                  try {
                    if (Linking && Linking.openURL) {
                      Linking.openURL('https://linknest.xyz/dashboard/appearance').catch(() => {
                        Alert.alert('Customize Design', 'Advanced customization is available on the Web Dashboard.');
                      });
                    } else {
                      Alert.alert('Customize Design', 'Advanced customization is available on the Web Dashboard.');
                    }
                  } catch (e) {
                    Alert.alert('Customize Design', 'Advanced customization is available on the Web Dashboard.');
                  }
                }}
                hapticStyle="Light"
              >
                <View style={styles.accountActionLeft}>
                  <Ionicons name="color-palette-outline" size={20} color="rgba(255, 255, 255, 0.95)" />
                  <Text style={styles.accountActionText}>Customize Design</Text>
                </View>
                <Ionicons name="open-outline" size={20} color="rgba(255, 255, 255, 0.4)" />
              </CustomPressable>

              <TouchableOpacity
                style={styles.accountActionItem}
                onPress={() => openSubMenu('Account')}
                activeOpacity={0.7}
              >
                <View style={styles.accountActionLeft}>
                  <Ionicons name="person-outline" size={20} color="rgba(255, 255, 255, 0.95)" />
                  <Text style={styles.accountActionText}>Account</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="rgba(255, 255, 255, 0.4)" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.accountActionItem}
                onPress={() => openSubMenu('Security')}
                activeOpacity={0.7}
              >
                <View style={styles.accountActionLeft}>
                  <Ionicons name="lock-closed-outline" size={20} color="rgba(255, 255, 255, 0.95)" />
                  <Text style={styles.accountActionText}>Security</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="rgba(255, 255, 255, 0.4)" />
              </TouchableOpacity>
            </View>
          </GlassCard>

          {/* Subscription */}
          <GlassCard style={styles.sectionCard}>
            <TouchableOpacity
              style={styles.subscriptionButton}
              onPress={handleManageSubscription}
              activeOpacity={0.7}
            >
              <Text style={styles.subscriptionButtonText}>Manage Pro Subscription</Text>
              <Ionicons name="open-outline" size={18} color="rgba(255, 255, 255, 0.6)" />
            </TouchableOpacity>
            <Text style={styles.subscriptionNote}>
              Subscription management is handled securely on our website.
            </Text>
          </GlassCard>

          {/* Emergency Web Fallback */}
          <CustomPressable
            style={styles.emergencyWebLink}
            onPress={handleEmergencyWeb}
            hapticStyle="Light"
          >
            <Text style={styles.emergencyWebText}>Facing issues? Continue on Web</Text>
            <Ionicons name="open-outline" size={16} color="rgba(255, 255, 255, 0.4)" />
          </CustomPressable>

          {/* Save Changes Button */}
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSaveChanges}
            activeOpacity={0.7}
          >
            <Text style={styles.saveButtonText}>Save Changes</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Sub-Menu Bottom Sheet */}
        <Modal
          visible={showSubMenu !== null}
          transparent
          animationType="none"
          onRequestClose={closeSubMenu}
        >
          <TouchableOpacity
            style={styles.subMenuOverlay}
            activeOpacity={1}
            onPress={closeSubMenu}
          >
            <Animated.View
              style={[
                styles.subMenuContainer,
                {
                  opacity: menuOpacity,
                  transform: [{ translateY: menuTranslateY }],
                },
              ]}
              onStartShouldSetResponder={() => true}
            >
              <GlassCard style={styles.subMenuCard}>
                <View style={styles.subMenuHeader}>
                  <Text style={styles.subMenuTitle}>{showSubMenu}</Text>
                  <TouchableOpacity onPress={closeSubMenu} activeOpacity={0.7}>
                    <Ionicons name="close" size={24} color="rgba(255, 255, 255, 0.6)" />
                  </TouchableOpacity>
                </View>
                {showSubMenu === 'Appearance' && (
                  <View style={styles.subMenuContent}>
                    <Text style={styles.themeSelectorLabel}>Theme</Text>
                    <View style={styles.themeCirclesRow}>
                      <CustomPressable
                        style={styles.themeCircleContainer}
                        onPress={() => handleThemeSelect('nile-dark')}
                        hapticStyle="Light"
                      >
                        <View style={[
                          styles.themeCircle,
                          styles.themeCircleNileDark,
                          selectedTheme === 'nile-dark' && styles.themeCircleSelected,
                        ]} />
                        <Text style={[
                          styles.themeCircleLabel,
                          selectedTheme === 'nile-dark' && styles.themeCircleLabelSelected,
                        ]}>
                          Nile Dark
                        </Text>
                        {selectedTheme === 'nile-dark' && (
                          <View style={styles.themeCheckmark}>
                            <Ionicons name="checkmark-circle" size={20} color="#DFFF00" />
                          </View>
                        )}
                      </CustomPressable>

                      <CustomPressable
                        style={styles.themeCircleContainer}
                        onPress={() => handleThemeSelect('ghost-white')}
                        hapticStyle="Light"
                      >
                        <View style={[
                          styles.themeCircle,
                          styles.themeCircleGhostWhite,
                          selectedTheme === 'ghost-white' && styles.themeCircleSelected,
                        ]} />
                        <Text style={[
                          styles.themeCircleLabel,
                          selectedTheme === 'ghost-white' && styles.themeCircleLabelSelected,
                        ]}>
                          Ghost White
                        </Text>
                        {selectedTheme === 'ghost-white' && (
                          <View style={styles.themeCheckmark}>
                            <Ionicons name="checkmark-circle" size={20} color="#DFFF00" />
                          </View>
                        )}
                      </CustomPressable>

                      <CustomPressable
                        style={styles.themeCircleContainer}
                        onPress={() => handleThemeSelect('onyx')}
                        hapticStyle="Light"
                      >
                        <View style={[
                          styles.themeCircle,
                          styles.themeCircleOnyx,
                          selectedTheme === 'onyx' && styles.themeCircleSelected,
                        ]} />
                        <Text style={[
                          styles.themeCircleLabel,
                          selectedTheme === 'onyx' && styles.themeCircleLabelSelected,
                        ]}>
                          Onyx
                        </Text>
                        {selectedTheme === 'onyx' && (
                          <View style={styles.themeCheckmark}>
                            <Ionicons name="checkmark-circle" size={20} color="#DFFF00" />
                          </View>
                        )}
                      </CustomPressable>
                    </View>

                    <CustomPressable
                      style={styles.customThemeButton}
                      onPress={handleCustomTheme}
                      hapticStyle="Light"
                    >
                      <Ionicons name="color-palette-outline" size={18} color="rgba(255, 255, 255, 0.6)" />
                      <Text style={styles.customThemeText}>Custom Theme</Text>
                      <Ionicons name="open-outline" size={16} color="rgba(255, 255, 255, 0.4)" />
                    </CustomPressable>
                  </View>
                )}
                {showSubMenu === 'Account' && (
                  <View style={styles.subMenuContent}>
                    <TouchableOpacity
                      style={styles.subMenuItem}
                      onPress={() => handleSubMenuAction('Email Preferences')}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.subMenuItemText}>Email Preferences</Text>
                      <Ionicons name="chevron-forward" size={20} color="rgba(255, 255, 255, 0.4)" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.subMenuItem}
                      onPress={() => handleSubMenuAction('Delete Account')}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.subMenuItemText, styles.subMenuItemDanger]}>Delete Account</Text>
                      <Ionicons name="chevron-forward" size={20} color="rgba(255, 0, 0, 0.6)" />
                    </TouchableOpacity>
                  </View>
                )}
                {showSubMenu === 'Security' && (
                  <View style={styles.subMenuContent}>
                    <CustomPressable
                      style={styles.subMenuItem}
                      onPress={() => {
                        triggerHaptic();
                        setShowPasswordSheet(true);
                        closeSubMenu();
                      }}
                      hapticStyle="Light"
                    >
                      <Text style={styles.subMenuItemText}>Change Password</Text>
                      <Ionicons name="chevron-forward" size={20} color="rgba(255, 255, 255, 0.4)" />
                    </CustomPressable>
                    <TouchableOpacity
                      style={styles.subMenuItem}
                      onPress={() => handleSubMenuAction('Two-Factor Authentication')}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.subMenuItemText}>Two-Factor Authentication</Text>
                      <Ionicons name="chevron-forward" size={20} color="rgba(255, 255, 255, 0.4)" />
                    </TouchableOpacity>
                    <View style={styles.activeSessionsSection}>
                      <Text style={styles.activeSessionsTitle}>Active Sessions</Text>
                      {activeSessions.map((session) => (
                        <View key={session.id} style={styles.sessionRow}>
                          <View style={styles.sessionInfo}>
                            <View style={styles.sessionHeader}>
                              <Text style={styles.sessionDevice}>{session.device}</Text>
                              {session.current && (
                                <View style={styles.currentBadge}>
                                  <Text style={styles.currentBadgeText}>Current</Text>
                                </View>
                              )}
                            </View>
                            <Text style={styles.sessionLocation}>{session.location}</Text>
                            <Text style={styles.sessionLastActive}>Last active: {session.lastActive}</Text>
                          </View>
                          {!session.current && (
                            <TouchableOpacity
                              onPress={() => handleSessionRevoke(session.id)}
                              activeOpacity={0.7}
                            >
                              <Ionicons name="close-circle-outline" size={20} color="rgba(255, 0, 0, 0.6)" />
                            </TouchableOpacity>
                          )}
                        </View>
                      ))}
                    </View>
                    <CustomPressable
                      style={styles.securityAuditButton}
                      onPress={handleSecurityAudit}
                      hapticStyle="Light"
                    >
                      <Ionicons name="shield-checkmark-outline" size={18} color="#DFFF00" />
                      <Text style={styles.securityAuditText}>Security Audit</Text>
                      <Ionicons name="open-outline" size={16} color="rgba(255, 255, 255, 0.4)" />
                    </CustomPressable>
                  </View>
                )}
              </GlassCard>
            </Animated.View>
          </TouchableOpacity>
        </Modal>

        {/* Custom Theme Alert Bottom Sheet */}
        <GlassBottomSheet
          visible={showCustomThemeAlert}
          onClose={() => setShowCustomThemeAlert(false)}
          height={300}
        >
          <Text style={styles.alertTitle}>Custom Theme</Text>
          <Text style={styles.alertMessage}>
            Advanced Customization is available on the Web Dashboard.
          </Text>
          <View style={styles.alertButtons}>
            <CustomPressable
              style={styles.alertCancel}
              onPress={() => {
                triggerHaptic();
                setShowCustomThemeAlert(false);
              }}
              hapticStyle="Light"
            >
              <Text style={styles.alertCancelText}>Cancel</Text>
            </CustomPressable>
            <CustomPressable
              style={styles.alertConfirm}
              onPress={openWebAppearance}
              hapticStyle="Light"
            >
              <Text style={styles.alertConfirmText}>Open Web Dashboard</Text>
            </CustomPressable>
          </View>
        </GlassBottomSheet>

        {/* Change Password Bottom Sheet */}
        <GlassBottomSheet
          visible={showPasswordSheet}
          onClose={() => {
            setShowPasswordSheet(false);
            setPasswordData({ current: '', new: '', confirm: '' });
          }}
          height={500}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.keyboardAvoid}
          >
            <Text style={styles.alertTitle}>Change Password</Text>
            
            <Text style={styles.sheetLabel}>Current Password</Text>
            <TextInput
              style={styles.sheetInput}
              placeholder="Enter current password"
              placeholderTextColor="#666"
              selectionColor="#DFFF00"
              secureTextEntry
              value={passwordData.current}
              onChangeText={(text) => setPasswordData({ ...passwordData, current: text })}
              autoFocus
            />

            <Text style={styles.sheetLabel}>New Password</Text>
            <TextInput
              style={styles.sheetInput}
              placeholder="Enter new password"
              placeholderTextColor="#666"
              selectionColor="#DFFF00"
              secureTextEntry
              value={passwordData.new}
              onChangeText={(text) => setPasswordData({ ...passwordData, new: text })}
            />

            <Text style={styles.sheetLabel}>Confirm New Password</Text>
            <TextInput
              style={styles.sheetInput}
              placeholder="Confirm new password"
              placeholderTextColor="#666"
              selectionColor="#DFFF00"
              secureTextEntry
              value={passwordData.confirm}
              onChangeText={(text) => setPasswordData({ ...passwordData, confirm: text })}
            />

            <View style={styles.alertButtons}>
              <CustomPressable
                style={styles.alertCancel}
                onPress={() => {
                  triggerHaptic();
                  setShowPasswordSheet(false);
                  setPasswordData({ current: '', new: '', confirm: '' });
                }}
                hapticStyle="Light"
              >
                <Text style={styles.alertCancelText}>Cancel</Text>
              </CustomPressable>
              <CustomPressable
                style={styles.alertConfirm}
                onPress={handlePasswordChange}
                hapticStyle="Light"
              >
                <Text style={styles.alertConfirmText}>Update Password</Text>
              </CustomPressable>
            </View>
          </KeyboardAvoidingView>
        </GlassBottomSheet>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  sectionCard: {
    padding: 16,
    marginBottom: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  sectionTitle: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarSkeleton: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    overflow: 'hidden',
  },
  skeletonShimmer: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  avatarActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
  avatarButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    gap: 8,
  },
  avatarButtonRemove: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 0, 0, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 0, 0, 0.4)',
    gap: 8,
  },
  avatarButtonText: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 14,
    fontWeight: '600',
  },
  avatarHelper: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 12,
    textAlign: 'center',
  },
  label: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 14,
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 16,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  inputWithPrefix: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputPrefix: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 16,
    marginRight: 8,
    paddingLeft: 14,
  },
  inputWithPrefixField: {
    flex: 1,
    paddingLeft: 0,
  },
  bioRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  bioInput: {
    flex: 1,
    height: 100,
    textAlignVertical: 'top',
    marginRight: 12,
  },
  magicButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 12,
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    marginTop: 2,
  },
  charCount: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 12,
    textAlign: 'right',
    marginTop: 4,
  },
  profileTypeRow: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 8,
  },
  profileTypeButton: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  profileTypeButtonActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  profileTypeText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
    fontWeight: '600',
  },
  profileTypeTextActive: {
    color: 'rgba(255, 255, 255, 0.95)',
  },
  metaInput: {
    height: 100,
    textAlignVertical: 'top',
  },
  socialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  socialInput: {
    flex: 1,
    marginLeft: 12,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  toggleLabelContainer: {
    flex: 1,
    marginRight: 16,
  },
  toggleLabel: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  toggleSubtext: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
  },
  upgradeBanner: {
    marginBottom: 16,
    backgroundColor: 'rgba(223, 255, 0, 0.1)',
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: 'rgba(223, 255, 0, 0.3)',
    padding: 16,
  },
  upgradeBannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  upgradeBannerText: {
    flex: 1,
  },
  upgradeBannerTitle: {
    color: '#DFFF00',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  upgradeBannerSubtext: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
  },
  toggleRowLast: {
    borderBottomWidth: 0,
    marginBottom: 0,
  },
  connectedAccountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: 8,
  },
  connectedAccountLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  connectedAccountInfo: {
    flex: 1,
  },
  connectedAccountPlatform: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  connectedAccountUsername: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 12,
  },
  connectedAccountNotConnected: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 12,
    fontStyle: 'italic',
  },
  disconnectText: {
    color: 'rgba(255, 0, 0, 0.8)',
    fontSize: 14,
    fontWeight: '600',
  },
  connectText: {
    color: '#DFFF00',
    fontSize: 14,
    fontWeight: '600',
  },
  activeSessionsSection: {
    marginTop: 16,
    marginBottom: 16,
  },
  activeSessionsTitle: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  sessionRow: {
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
  sessionInfo: {
    flex: 1,
  },
  sessionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  sessionDevice: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 14,
    fontWeight: '600',
  },
  currentBadge: {
    backgroundColor: 'rgba(223, 255, 0, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 0.5,
    borderColor: 'rgba(223, 255, 0, 0.4)',
  },
  currentBadgeText: {
    color: '#DFFF00',
    fontSize: 10,
    fontWeight: '700',
  },
  sessionLocation: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
    marginBottom: 2,
  },
  sessionLastActive: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 11,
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
    marginBottom: 8,
  },
  keyboardAvoid: {
    flex: 1,
  },
  accountActions: {
    gap: 8,
  },
  accountActionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  accountActionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  accountActionText: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 16,
    fontWeight: '600',
  },
  subscriptionButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  subscriptionButtonText: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.5,
  },
  subscriptionNote: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 18,
  },
  saveButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 20,
  },
  saveButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '700',
  },
  subMenuOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  subMenuContainer: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  subMenuCard: {
    padding: 24,
    backgroundColor: 'rgba(17, 17, 17, 0.95)',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  subMenuHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  subMenuTitle: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  subMenuContent: {
    gap: 8,
  },
  subMenuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  subMenuItemText: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 16,
    fontWeight: '600',
  },
  subMenuItemDanger: {
    color: 'rgba(255, 0, 0, 0.8)',
  },
  themeSelectorLabel: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 16,
    marginTop: 8,
  },
  themeCirclesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 20,
  },
  themeCircleContainer: {
    flex: 1,
    alignItems: 'center',
    position: 'relative',
  },
  themeCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  themeCircleSelected: {
    borderColor: '#DFFF00',
    borderWidth: 3,
    shadowColor: '#DFFF00',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 4,
  },
  themeCircleNileDark: {
    backgroundColor: '#000000',
  },
  themeCircleGhostWhite: {
    backgroundColor: '#F8F8FF',
  },
  themeCircleOnyx: {
    backgroundColor: '#353839',
  },
  themeCircleLabel: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  themeCircleLabelSelected: {
    color: '#DFFF00',
  },
  themeCheckmark: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#000000',
    borderRadius: 10,
  },
  customThemeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    gap: 8,
  },
  customThemeText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  securityAuditButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    backgroundColor: 'rgba(223, 255, 0, 0.1)',
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: 'rgba(223, 255, 0, 0.3)',
    marginTop: 8,
    gap: 8,
  },
  securityAuditText: {
    color: '#DFFF00',
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
  },
  emergencyWebLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginTop: 20,
    marginBottom: 8,
    gap: 6,
  },
  emergencyWebText: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 12,
    fontWeight: '500',
  },
  alertTitle: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  alertMessage: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 24,
  },
  alertButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  alertCancel: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  alertCancelText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 14,
    fontWeight: '600',
  },
  alertConfirm: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    backgroundColor: 'rgba(223, 255, 0, 0.2)',
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: 'rgba(223, 255, 0, 0.4)',
  },
  alertConfirmText: {
    color: '#DFFF00',
    fontSize: 14,
    fontWeight: '700',
  },
});
