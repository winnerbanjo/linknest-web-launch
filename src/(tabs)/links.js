import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, TextInput, Share, KeyboardAvoidingView, Platform, Modal, TouchableWithoutFeedback, RefreshControl, Image, Animated } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import GlassCard from '../../components/GlassCard';
import CustomPressable from '../../components/CustomPressable';
import GlassBottomSheet from '../../components/GlassBottomSheet';
import AnimatedSwitch from '../../components/AnimatedSwitch';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { apiRequest } from '../../services/api';

// Bulletproof import with fallback
let Clipboard = null;
let Haptics = null;
try {
  Clipboard = require('expo-clipboard');
} catch (e) {
  console.warn('expo-clipboard not available');
}
try {
  Haptics = require('expo-haptics');
} catch (e) {
  console.warn('expo-haptics not available');
}

export default function LinksScreen() {
  const { theme, themes } = useTheme();
  const { user, token } = useAuth();
  const { links, loading: dataLoading, fetchLinks } = useData();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [showEditSheet, setShowEditSheet] = useState(false);
  const [showAddSheet, setShowAddSheet] = useState(false);
  const [editingLink, setEditingLink] = useState(null);
  const [newLink, setNewLink] = useState({ 
    title: '', 
    url: '', 
    monetization: false,
  });
  const [copiedLinkId, setCopiedLinkId] = useState(null);
  const [profileData, setProfileData] = useState({
    displayName: '',
    bio: '',
    avatar: null,
  });
  const currentTheme = themes[theme] || themes['nile-mint'];
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Derive username and profile from auth context
  const username = user?.username || '';
  
  // Update profile data from user context
  useEffect(() => {
    if (user) {
      setProfileData({
        displayName: user.displayName || user.name || '',
        bio: user.bio || '',
        avatar: user.avatar || null,
      });
    }
  }, [user]);

  // Calculate setup progress based on links and profile completion
  // 25% if profile complete, 25% if first link created, 25% if bio exists, 25% if analytics enabled
  const calculateSetupProgress = () => {
    let progress = 0;
    
    // 25% if profile complete (has username and displayName)
    if (username && profileData.displayName) progress += 25;
    
    // 25% if first link created
    if (links.length > 0) progress += 25;
    
    // 25% if bio exists
    if (profileData.bio) progress += 25;
    
    // 25% if analytics enabled (assume enabled if we have analytics data)
    // For now, we'll give this if user has at least one link (simplified)
    if (links.length > 0) progress += 25;
    
    return Math.min(progress, 100);
  };

  const setupProgress = calculateSetupProgress();

  // Pulse animation for Add Link button when empty state
  useEffect(() => {
    if (links.length === 0 && !dataLoading.links) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    } else {
      pulseAnim.setValue(1);
    }
  }, [links.length, dataLoading.links]);

  // Fetch links on mount and when token changes
  useEffect(() => {
    if (token) {
      console.log('📊 [LinksScreen] Token available - fetching links...');
      fetchLinks();
    } else {
      console.warn('⚠️ [LinksScreen] No token - redirecting to signin');
      router.replace('/auth/signin');
    }
  }, [token, fetchLinks, router]);

  // Re-fetch on screen focus
  useFocusEffect(
    React.useCallback(() => {
      if (token) {
        console.log('📊 [LinksScreen] Screen focused - refreshing links...');
        fetchLinks();
      }
    }, [token, fetchLinks])
  );

  // Refresh handler
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchLinks();
    setRefreshing(false);
  };

  const triggerHaptic = () => {
    try {
      if (Haptics && Haptics.impactAsync) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } catch (e) {
      // Silent fallback
    }
  };

  // Add link - POST → await → GET → setLinks
  const handleAddLink = async () => {
    try {
      triggerHaptic();
      setError(null);
      
      console.log('➕ [LinksScreen] Creating link...');
      const res = await apiRequest('/links', {
        method: 'POST',
        body: JSON.stringify({
          title: newLink.title,
          url: newLink.url,
          isActive: true,
        }),
      });
      
      if (res?.__error) {
        console.error('❌ [LinksScreen] Add link failed:', res.message);
        setError(res.message || 'Failed to add link');
        return;
      }
      
      console.log('✅ [LinksScreen] Link created successfully');
      
      // Close modal immediately for instant feedback
      setShowAddSheet(false);
      setNewLink({ title: '', url: '', monetization: false });
      
      // REAL-TIME SYNC: Immediately re-fetch from backend
      await fetchLinks();
    } catch (e) {
      console.error('❌ [LinksScreen] Add link exception:', e.message);
      setError(e.message || 'Failed to add link');
    }
  };

  const handleEditLink = async () => {
    if (!editingLink) return;
    
    try {
      triggerHaptic();
      console.log('✏️ [LinksScreen] Updating link:', editingLink.id);
      
      const res = await apiRequest(`/links/${editingLink.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: editingLink.title,
          url: editingLink.url,
          isActive: editingLink.isActive !== undefined ? editingLink.isActive : true,
        }),
      });
      
      if (res?.__error) {
        console.error('❌ [LinksScreen] Update link failed:', res.message);
        setError(res.message || 'Failed to update link');
        return;
      }
      
      console.log('✅ [LinksScreen] Link updated successfully');
      setShowEditSheet(false);
      setEditingLink(null);
      
      // REAL-TIME SYNC: Re-fetch from backend
      await fetchLinks();
    } catch (e) {
      console.error('❌ [LinksScreen] Update link exception:', e.message);
      setError(e.message || 'Failed to update link');
    }
  };

  const handleDeleteLink = async (linkId) => {
    try {
      triggerHaptic();
      setError(null);
      
      console.log('🗑️ [LinksScreen] Deleting link:', linkId);
      const res = await apiRequest(`/links/${linkId}`, {
        method: 'DELETE',
      });
      
      if (res?.__error) {
        console.error('❌ [LinksScreen] Delete link failed:', res.message);
        setError(res.message || 'Failed to delete link');
        return;
      }
      
      console.log('✅ [LinksScreen] Link deleted successfully');
      
      // REAL-TIME SYNC: Re-fetch from backend
      await fetchLinks();
    } catch (e) {
      console.error('❌ [LinksScreen] Delete link exception:', e.message);
      setError(e.message || 'Failed to delete link');
    }
  };

  const copyToClipboard = async (text) => {
    try {
      if (Clipboard && Clipboard.setStringAsync) {
        await Clipboard.setStringAsync(text);
        triggerHaptic();
      }
    } catch (e) {
      console.warn('Clipboard not available');
    }
  };

  const shareLink = async (url) => {
    try {
      if (Share && Share.share) {
        await Share.share({ message: url });
      }
    } catch (e) {
      console.warn('Share not available');
    }
  };

  const profileUrl = `https://linknest.xyz/${username}`;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#DFFF00"
            colors={['#DFFF00']}
          />
        }
      >
        {/* Centered Container - Mobile Optimized */}
        <View style={styles.centeredContainer}>
          {/* Circular Avatar */}
          <View style={styles.avatarContainer}>
            {profileData.avatar ? (
              <Image source={{ uri: profileData.avatar }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Ionicons name="person" size={40} color="rgba(255, 255, 255, 0.6)" />
              </View>
            )}
          </View>

          {/* Display Name */}
          {profileData.displayName && (
            <Text style={styles.displayName}>{profileData.displayName}</Text>
          )}

          {/* Username */}
          <Text style={styles.username}>@{username}</Text>

          {/* Bio */}
          {profileData.bio && (
            <Text style={styles.bio}>{profileData.bio}</Text>
          )}

          {/* Error Message - Clean */}
          {error && (
            <GlassCard style={styles.errorCard}>
              <Text style={styles.errorText}>{error}</Text>
            </GlassCard>
          )}

          {/* Loading State */}
          {dataLoading.links && links.length === 0 && !error && (
            <Text style={styles.loadingText}>Loading...</Text>
          )}

          {/* Links List - REAL DATA ONLY */}
          {Array.isArray(links) && links.length > 0 && links.map((link, index) => (
            <CustomPressable
              key={link._id || link.id || index}
              style={styles.linkButton}
              onPress={() => {
                triggerHaptic();
                const { Linking } = require('react-native');
                if (Linking && Linking.openURL) {
                  Linking.openURL(link.url).catch(() => {});
                }
              }}
              hapticStyle="Light"
            >
              <GlassCard style={styles.linkButtonCard}>
                <Text style={styles.linkButtonText}>{link.title}</Text>
              </GlassCard>
            </CustomPressable>
          ))}

          {/* Empty State - REAL DATA ONLY */}
          {!dataLoading.links && !error && Array.isArray(links) && links.length === 0 && (
            <GlassCard style={styles.emptyCard}>
              <Ionicons name="link-outline" size={32} color="rgba(255, 255, 255, 0.3)" />
              <Text style={styles.emptyText}>No links yet</Text>
              <Text style={styles.emptySubtext}>Start by adding your first link</Text>
            </GlassCard>
          )}

          {/* Setup Progress Bar - Show only when links.length === 0 or setupProgress < 100 */}
          {(links.length === 0 || setupProgress < 100) && !dataLoading.links && (
            <GlassCard style={styles.progressCard}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressLabel}>Setup Progress</Text>
                <Text style={styles.progressPercent}>{setupProgress}%</Text>
              </View>
              <View style={styles.progressBarContainer}>
                <View style={styles.progressBarBackground}>
                  <Animated.View
                    style={[
                      styles.progressBarFill,
                      {
                        width: `${setupProgress}%`,
                      },
                    ]}
                  />
                </View>
              </View>
              <Text style={styles.progressHint}>
                {links.length === 0
                  ? 'Add your first link to complete setup'
                  : setupProgress < 100
                  ? 'Complete your profile to finish setup'
                  : ''}
              </Text>
            </GlassCard>
          )}

          {/* Add New Link Button - Always Visible, with pulse when empty */}
          <Animated.View style={{ transform: [{ scale: links.length === 0 && !dataLoading.links ? pulseAnim : 1 }] }}>
            <CustomPressable
              style={[
                styles.addButton,
                links.length === 0 && !dataLoading.links && styles.addButtonPulse,
              ]}
              onPress={() => {
                triggerHaptic();
                setShowAddSheet(true);
              }}
              hapticStyle="Medium"
            >
              <Text style={styles.addButtonText}>Add Link</Text>
            </CustomPressable>
          </Animated.View>
        </View>
      </ScrollView>

      {/* Add Link Modal */}
      <Modal
        visible={showAddSheet}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setShowAddSheet(false);
          setNewLink({ title: '', url: '', monetization: false });
        }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalKeyboardView}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
          <TouchableWithoutFeedback
            onPress={() => {
              setShowAddSheet(false);
              setNewLink({ title: '', url: '', monetization: false });
            }}
          >
            <View style={styles.modalOverlay}>
              <TouchableWithoutFeedback onPress={() => {}}>
                <GlassCard style={styles.createLinkSheet}>
                  <View style={styles.sheetHeader}>
                    <Text style={styles.sheetTitle}>Create New Link</Text>
                    <CustomPressable
                      style={styles.closeButton}
                      onPress={() => {
                        setShowAddSheet(false);
                        setNewLink({ title: '', url: '', monetization: false });
                      }}
                      hapticStyle="Light"
                    >
                      <Ionicons name="close" size={24} color="rgba(255, 255, 255, 0.9)" />
                    </CustomPressable>
                  </View>

                  <ScrollView style={styles.sheetContent} showsVerticalScrollIndicator={false}>
                    <View style={styles.inputGroup}>
                      <Text style={styles.inputLabel}>Title</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="Enter link title"
                        placeholderTextColor="rgba(255, 255, 255, 0.3)"
                        value={newLink.title}
                        onChangeText={(text) => setNewLink({ ...newLink, title: text })}
                        selectionColor="#DFFF00"
                      />
                    </View>

                    <View style={styles.inputGroup}>
                      <Text style={styles.inputLabel}>URL</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="https://example.com"
                        placeholderTextColor="rgba(255, 255, 255, 0.3)"
                        value={newLink.url}
                        onChangeText={(text) => setNewLink({ ...newLink, url: text })}
                        keyboardType="url"
                        autoCapitalize="none"
                        selectionColor="#DFFF00"
                      />
                    </View>

                    <View style={styles.toggleGroup}>
                      <View style={styles.toggleRow}>
                        <View style={styles.toggleLabelContainer}>
                          <Text style={styles.toggleLabel}>Monetization</Text>
                          <Text style={styles.toggleSubtext}>Enable tips/payments</Text>
                        </View>
                        <AnimatedSwitch
                          value={newLink.monetization}
                          onValueChange={(val) => {
                            triggerHaptic();
                            setNewLink({ ...newLink, monetization: val });
                          }}
                        />
                      </View>
                    </View>
                  </ScrollView>

                  <View style={styles.sheetFooter}>
                    <CustomPressable
                      style={styles.cancelButton}
                      onPress={() => {
                        setShowAddSheet(false);
                        setNewLink({ title: '', url: '', monetization: false });
                      }}
                      hapticStyle="Light"
                    >
                      <Text style={styles.cancelButtonText}>Cancel</Text>
                    </CustomPressable>
                    <CustomPressable
                      style={styles.createButton}
                      onPress={handleAddLink}
                      hapticStyle="Medium"
                    >
                      <Text style={styles.createButtonText}>Create</Text>
                    </CustomPressable>
                  </View>
                </GlassCard>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </Modal>

      {/* Edit Link Bottom Sheet */}
      <GlassBottomSheet
        visible={showEditSheet}
        onClose={() => {
          setShowEditSheet(false);
          setEditingLink(null);
        }}
        height={500}
      >
        {editingLink && (
          <View style={styles.editSheetContent}>
            <Text style={styles.sheetTitle}>Edit Link</Text>
            <TextInput
              style={styles.input}
              placeholder="Title"
              placeholderTextColor="rgba(255, 255, 255, 0.3)"
              value={editingLink.title}
              onChangeText={(text) => setEditingLink({ ...editingLink, title: text })}
              selectionColor="#DFFF00"
            />
            <TextInput
              style={styles.input}
              placeholder="URL"
              placeholderTextColor="rgba(255, 255, 255, 0.3)"
              value={editingLink.url}
              onChangeText={(text) => setEditingLink({ ...editingLink, url: text })}
              keyboardType="url"
              autoCapitalize="none"
              selectionColor="#DFFF00"
            />
            <CustomPressable
              style={styles.saveButton}
              onPress={handleEditLink}
              hapticStyle="Medium"
            >
              <Text style={styles.saveButtonText}>Save Changes</Text>
            </CustomPressable>
          </View>
        )}
      </GlassBottomSheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  scrollContent: {
    flexGrow: 1,
    paddingVertical: 40,
    paddingBottom: 100,
  },
  centeredContainer: {
    width: '100%',
    maxWidth: 448,
    alignSelf: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  avatarContainer: {
    marginBottom: 24,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  displayName: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 8,
    fontFamily: 'System',
  },
  username: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 16,
    marginBottom: 16,
    fontFamily: 'System',
  },
  bio: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 32,
    paddingHorizontal: 20,
    lineHeight: 20,
    fontFamily: 'System',
  },
  errorCard: {
    padding: 16,
    marginBottom: 24,
    width: '100%',
  },
  errorText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    textAlign: 'center',
    fontFamily: 'System',
  },
  loadingText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 16,
    marginBottom: 24,
    fontFamily: 'System',
  },
  linkButton: {
    width: '100%',
    marginBottom: 16,
  },
  linkButtonCard: {
    width: '100%',
    paddingVertical: 18,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkButtonText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
    fontFamily: 'System',
  },
  emptyCard: {
    padding: 40,
    alignItems: 'center',
    marginBottom: 24,
    width: '100%',
  },
  emptyText: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 16,
    marginTop: 16,
    fontFamily: 'System',
  },
  emptySubtext: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  progressCard: {
    padding: 20,
    marginBottom: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressLabel: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 16,
    fontWeight: '600',
  },
  progressPercent: {
    color: '#DFFF00',
    fontSize: 16,
    fontWeight: '700',
  },
  progressBarContainer: {
    marginBottom: 8,
  },
  progressBarBackground: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#DFFF00',
    borderRadius: 4,
  },
  progressHint: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
    marginTop: 4,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(223, 255, 0, 0.95)',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginTop: 8,
    gap: 8,
    width: '100%',
  },
  addButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'System',
  },
  addButtonPulse: {
    shadowColor: '#DFFF00',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
  },
  modalKeyboardView: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(10, 10, 10, 0.95)',
    justifyContent: 'flex-end',
  },
  createLinkSheet: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    padding: 0,
    maxHeight: '90%',
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  sheetTitle: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 22,
    fontWeight: '600',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sheetContent: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 16,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  toggleGroup: {
    marginTop: 8,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  toggleLabelContainer: {
    flex: 1,
    marginRight: 16,
  },
  toggleLabel: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  toggleSubtext: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 12,
  },
  sheetFooter: {
    flexDirection: 'row',
    gap: 12,
    padding: 20,
    borderTopWidth: 0.5,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 16,
    fontWeight: '600',
  },
  createButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: 'rgba(223, 255, 0, 0.95)',
    alignItems: 'center',
  },
  createButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '700',
  },
  editSheetContent: {
    padding: 20,
  },
  saveButton: {
    marginTop: 20,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: 'rgba(223, 255, 0, 0.95)',
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '700',
  },
});
