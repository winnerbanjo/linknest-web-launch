import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, Image, TouchableOpacity } from 'react-native';
import GlassCard from '../../components/GlassCard';
import CustomPressable from '../../components/CustomPressable';
import { Ionicons } from '@expo/vector-icons';
import { apiRequest } from '../../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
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

export default function AccountScreen() {
  const [userPlan, setUserPlan] = useState('free'); // 'free' or 'pro'
  const [userProfile, setUserProfile] = useState({
    avatar: null,
    name: '',
    email: '',
    username: '',
  });
  const [billingHistory, setBillingHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAccount = React.useCallback(async () => {
    const token = await AsyncStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      // Fetch user profile and plan
      const profileRes = await apiRequest("/users/profile");
      if (!profileRes?.__error && profileRes) {
        setUserProfile({
          avatar: profileRes.avatar || null,
          name: profileRes.displayName || profileRes.name || '',
          email: profileRes.email || '',
          username: profileRes.username || '',
        });
        setUserPlan(profileRes.plan || 'free');
      } else {
        setUserProfile({ avatar: null, name: '', email: '', username: '' });
        setUserPlan('free');
      }

      // Fetch billing history
      const billingRes = await apiRequest("/billing/history");
      if (!billingRes?.__error && billingRes) {
        setBillingHistory(Array.isArray(billingRes) ? billingRes : []);
      } else {
        setBillingHistory([]);
      }
    } catch (e) {
      console.warn('Failed to fetch account:', e.message);
      setBillingHistory([]);
      setUserProfile({ avatar: null, name: '', email: '', username: '' });
      setUserPlan('free');
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch account data from backend - SINGLE SOURCE OF TRUTH
  useEffect(() => {
    fetchAccount();
  }, [fetchAccount]);

  // Re-fetch on screen focus (after login/OTP/add link/delete link)
  useFocusEffect(
    React.useCallback(() => {
      fetchAccount();
    }, [fetchAccount])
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

  const handleManageBilling = () => {
    triggerHaptic();
    try {
      if (Linking && Linking.openURL) {
        Linking.openURL('https://linknest.xyz/dashboard/billing').catch(() => {});
      }
    } catch (e) {}
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* User Profile Card */}
        <GlassCard style={styles.profileCard}>
          <Text style={styles.sectionTitle}>User Profile</Text>
          
          <View style={styles.avatarSection}>
            {userProfile.avatar ? (
              <Image source={{ uri: userProfile.avatar }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Ionicons name="person" size={40} color="rgba(255, 255, 255, 0.4)" />
              </View>
            )}
          </View>

          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{userProfile.name}</Text>
            <Text style={styles.profileEmail}>{userProfile.email}</Text>
            <Text style={styles.profileUsername}>{userProfile.username}</Text>
          </View>
        </GlassCard>

        {/* Current Plan Card */}
        <GlassCard style={styles.planCard}>
          <Text style={styles.sectionTitle}>Current Plan</Text>
          
          <View style={[
            styles.planPill,
            userPlan === 'pro' ? styles.planPillPro : styles.planPillFree,
          ]}>
            <Ionicons 
              name={userPlan === 'pro' ? 'diamond' : 'card-outline'} 
              size={20} 
              color={userPlan === 'pro' ? '#FFD700' : 'rgba(255, 255, 255, 0.6)'} 
            />
            <Text style={[
              styles.planText,
              userPlan === 'pro' ? styles.planTextPro : styles.planTextFree,
            ]}>
              {userPlan === 'pro' ? 'PRO PLAN' : 'FREE'}
            </Text>
          </View>

          {userPlan === 'free' && (
            <CustomPressable
              style={styles.upgradeButton}
              onPress={handleManageBilling}
              hapticStyle="Light"
            >
              <Text style={styles.upgradeButtonText}>Upgrade to Pro</Text>
              <Ionicons name="chevron-forward" size={18} color="#DFFF00" />
            </CustomPressable>
          )}
        </GlassCard>

        {/* Billing History Card */}
        <GlassCard style={styles.billingCard}>
          <View style={styles.billingHeader}>
            <Text style={styles.sectionTitle}>Billing History</Text>
            <CustomPressable
              onPress={handleManageBilling}
              hapticStyle="Light"
              style={styles.viewAllButton}
            >
              <Text style={styles.viewAllText}>View All</Text>
              <Ionicons name="open-outline" size={14} color="rgba(255, 255, 255, 0.6)" />
            </CustomPressable>
          </View>

          {loading ? (
            <Text style={styles.emptyText}>Loading...</Text>
          ) : billingHistory.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="receipt-outline" size={48} color="rgba(255, 255, 255, 0.3)" />
              <Text style={styles.emptyText}>No billing history</Text>
              <Text style={styles.emptySubtext}>Your transactions will appear here</Text>
            </View>
          ) : (
            billingHistory.map((transaction) => (
              <View key={transaction.id} style={styles.transactionRow}>
                <View style={styles.transactionLeft}>
                  <Ionicons name="receipt-outline" size={18} color="rgba(255, 255, 255, 0.6)" />
                  <View style={styles.transactionInfo}>
                    <Text style={styles.transactionDescription}>{transaction.description}</Text>
                    <Text style={styles.transactionDate}>{transaction.date}</Text>
                  </View>
                </View>
                <View style={styles.transactionRight}>
                  <Text style={styles.transactionAmount}>{transaction.amount}</Text>
                  <View style={[
                    styles.statusBadge,
                    transaction.status === 'completed' && styles.statusBadgeCompleted,
                  ]}>
                    <Text style={styles.statusText}>{transaction.status}</Text>
                  </View>
                </View>
              </View>
            ))
          )}
        </GlassCard>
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
  profileCard: {
    padding: 20,
    marginBottom: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
  },
  sectionTitle: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  avatarSection: {
    marginBottom: 16,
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
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  profileInfo: {
    alignItems: 'center',
  },
  profileName: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  profileEmail: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
    marginBottom: 2,
  },
  profileUsername: {
    color: '#DFFF00',
    fontSize: 14,
    fontWeight: '600',
  },
  planCard: {
    padding: 20,
    marginBottom: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  planPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 8,
    marginBottom: 12,
  },
  planPillPro: {
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    borderColor: 'rgba(255, 215, 0, 0.3)',
  },
  planPillFree: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  planText: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 1,
  },
  planTextPro: {
    color: '#FFD700',
  },
  planTextFree: {
    color: 'rgba(255, 255, 255, 0.6)',
  },
  upgradeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    backgroundColor: 'rgba(223, 255, 0, 0.1)',
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: 'rgba(223, 255, 0, 0.3)',
    gap: 8,
  },
  upgradeButtonText: {
    color: '#DFFF00',
    fontSize: 14,
    fontWeight: '700',
  },
  billingCard: {
    padding: 20,
    marginBottom: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  billingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewAllText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
    fontWeight: '600',
  },
  transactionRow: {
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
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionDescription: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  transactionDate: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 12,
  },
  transactionRight: {
    alignItems: 'flex-end',
  },
  transactionAmount: {
    color: '#DFFF00',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  statusBadgeCompleted: {
    backgroundColor: 'rgba(223, 255, 0, 0.1)',
  },
  statusText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  emptyState: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 16,
  },
  emptySubtext: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
});
