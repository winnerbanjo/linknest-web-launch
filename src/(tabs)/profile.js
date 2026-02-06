import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, TouchableOpacity, TextInput, Alert } from 'react-native';
import GlassCard from '../../components/GlassCard';
import { Ionicons } from '@expo/vector-icons';
import { apiRequest } from '../../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';

// Bulletproof import with fallback
let Linking = null;
try {
  const RNLinking = require('react-native');
  Linking = RNLinking.Linking;
} catch (e) {
  console.warn('Linking not available');
}

export default function ProfileScreen() {
  const [profile, setProfile] = useState({
    username: '',
    bio: '',
    email: '',
  });
  const [loading, setLoading] = useState(true);

  const fetchProfile = React.useCallback(async () => {
    const token = await AsyncStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const profileRes = await apiRequest("/users/profile");
      if (!profileRes?.__error && profileRes) {
        setProfile({
          username: profileRes.username || '',
          bio: profileRes.bio || '',
          email: profileRes.email || '',
        });
      } else {
        setProfile({ username: '', bio: '', email: '' });
      }
    } catch (e) {
      console.warn('Failed to fetch profile:', e.message);
      setProfile({ username: '', bio: '', email: '' });
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch profile from backend - SINGLE SOURCE OF TRUTH
  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  // Re-fetch on screen focus (after login/OTP/add link/delete link)
  useFocusEffect(
    React.useCallback(() => {
      fetchProfile();
    }, [fetchProfile])
  );

  const handleManageSubscription = () => {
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

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Profile</Text>
          <GlassCard style={styles.profileCard}>
            <Text style={styles.inputLabel}>Username</Text>
            <TextInput
              style={styles.input}
              placeholder="@yolo"
              placeholderTextColor="#444"
              value={profile.username}
              onChangeText={(text) => setProfile({ ...profile, username: text })}
            />
            
            <Text style={styles.inputLabel}>Bio</Text>
            <TextInput
              style={[styles.input, styles.bioInput]}
              placeholder="Tell us about yourself..."
              placeholderTextColor="#444"
              value={profile.bio}
              onChangeText={(text) => setProfile({ ...profile, bio: text })}
              multiline
            />
            
            <Text style={styles.inputLabel}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="your@email.com"
              placeholderTextColor="#444"
              value={profile.email}
              onChangeText={(text) => setProfile({ ...profile, email: text })}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </GlassCard>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Subscription</Text>
          <GlassCard style={styles.subscriptionCard}>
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
        </View>
      </ScrollView>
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
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  profileCard: {
    padding: 20,
    backgroundColor: '#111',
  },
  inputLabel: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
    marginTop: 16,
    letterSpacing: -0.5,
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
  bioInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  subscriptionCard: {
    padding: 20,
    backgroundColor: '#111',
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
    letterSpacing: -0.5,
    lineHeight: 18,
  },
});
