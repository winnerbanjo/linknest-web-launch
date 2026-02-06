import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, TouchableOpacity, TextInput, Modal, Alert } from 'react-native';
import GlassCard from '../../components/GlassCard';
import { Ionicons } from '@expo/vector-icons';
import { useData } from '../../contexts/DataContext';
import { useFocusEffect } from 'expo-router';

// Bulletproof import with fallback
let Linking = null;
try {
  const RNLinking = require('react-native');
  Linking = RNLinking.Linking;
} catch (e) {
  console.warn('Linking not available');
}

export default function EarnScreen() {
  const { earnings, loading: dataLoading, fetchEarnings } = useData();
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [bankSettings, setBankSettings] = useState({
    bankName: '',
    accountNumber: '',
    accountName: '',
  });

  // Derive total earnings from context
  const totalEarnings = earnings?.total || 0;
  const loading = dataLoading.earnings;

  // Fetch earnings on mount and focus
  useEffect(() => {
    console.log('💰 [Earn] Fetching earnings...');
    fetchEarnings();
  }, [fetchEarnings]);

  // Re-fetch on screen focus
  useFocusEffect(
    React.useCallback(() => {
      console.log('💰 [Earn] Screen focused - refreshing earnings...');
      fetchEarnings();
    }, [fetchEarnings])
  );

  const saveBankSettings = () => {
    if (!bankSettings.bankName || !bankSettings.accountNumber || !bankSettings.accountName) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    Alert.alert('Success', 'Bank settings saved!');
    setShowPayoutModal(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Balance Card */}
        <GlassCard style={styles.balanceCard}>
          <View style={styles.balanceHeader}>
            <Ionicons name="cash-outline" size={24} color="rgba(255, 255, 255, 0.6)" />
            <Text style={styles.balanceLabel}>Total Earnings</Text>
          </View>
          {loading ? (
            <Text style={[styles.balanceAmount, { color: '#DFFF00' }]}>Loading...</Text>
          ) : (
            <>
              <Text style={[styles.balanceAmount, { color: '#DFFF00' }]}>₦{totalEarnings.toLocaleString()}</Text>
              <Text style={styles.balanceSubtext}>Available for withdrawal</Text>
            </>
          )}
        </GlassCard>

        {/* Bank Details */}
        <GlassCard style={styles.bankCard}>
          <View style={styles.bankHeader}>
            <Text style={styles.sectionTitle}>Bank Details</Text>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => setShowPayoutModal(true)}
            >
              <Ionicons name="create-outline" size={18} color="rgba(255, 255, 255, 0.95)" />
            </TouchableOpacity>
          </View>
          {bankSettings.bankName ? (
            <View style={styles.bankInfo}>
              <View style={styles.bankRow}>
                <Text style={styles.bankLabel}>Bank Name</Text>
                <Text style={styles.bankValue}>{bankSettings.bankName}</Text>
              </View>
              <View style={styles.bankRow}>
                <Text style={styles.bankLabel}>Account Number</Text>
                <Text style={styles.bankValue}>{bankSettings.accountNumber}</Text>
              </View>
              <View style={styles.bankRow}>
                <Text style={styles.bankLabel}>Account Name</Text>
                <Text style={styles.bankValue}>{bankSettings.accountName}</Text>
              </View>
            </View>
          ) : (
            <Text style={styles.emptyBankText}>No bank details configured</Text>
          )}
        </GlassCard>

        {/* Recent Payouts */}
        <GlassCard style={styles.payoutsCard}>
          <Text style={styles.sectionTitle}>Recent Payouts</Text>
          <View style={styles.emptyState}>
            <Ionicons name="receipt-outline" size={48} color="rgba(255, 255, 255, 0.3)" />
            <Text style={styles.emptyText}>No payouts yet</Text>
            <Text style={styles.emptySubtext}>Set up your bank account to start receiving payouts</Text>
          </View>
        </GlassCard>
      </ScrollView>

      {/* Bank Settings Modal */}
      <Modal
        visible={showPayoutModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPayoutModal(false)}
      >
        <View style={styles.modalOverlay}>
          <GlassCard style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Bank Details</Text>
              <TouchableOpacity onPress={() => setShowPayoutModal(false)}>
                <Ionicons name="close" size={24} color="rgba(255, 255, 255, 0.6)" />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.label}>Bank Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter bank name"
              placeholderTextColor="#666"
              value={bankSettings.bankName}
              onChangeText={(text) => setBankSettings({ ...bankSettings, bankName: text })}
            />

            <Text style={styles.label}>Account Number</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter account number"
              placeholderTextColor="#666"
              keyboardType="numeric"
              value={bankSettings.accountNumber}
              onChangeText={(text) => setBankSettings({ ...bankSettings, accountNumber: text })}
            />

            <Text style={styles.label}>Account Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter account name"
              placeholderTextColor="#666"
              value={bankSettings.accountName}
              onChangeText={(text) => setBankSettings({ ...bankSettings, accountName: text })}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancel}
                onPress={() => setShowPayoutModal(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalConfirm}
                onPress={saveBankSettings}
              >
                <Text style={styles.modalConfirmText}>Save</Text>
              </TouchableOpacity>
            </View>
          </GlassCard>
        </View>
      </Modal>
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
  balanceCard: {
    padding: 28,
    marginBottom: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  balanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  balanceLabel: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  balanceAmount: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 48,
    fontWeight: '900',
    letterSpacing: -1,
    marginBottom: 8,
  },
  balanceSubtext: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
  },
  bankCard: {
    padding: 20,
    marginBottom: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  bankHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  editButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 10,
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  bankInfo: {
    gap: 16,
  },
  bankRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  bankLabel: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
  },
  bankValue: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyBankText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: 20,
  },
  payoutsCard: {
    padding: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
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
    marginBottom: 8,
  },
  emptySubtext: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 400,
    padding: 24,
    backgroundColor: 'rgba(17, 17, 17, 0.95)',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  label: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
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
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  modalCancel: {
    flex: 1,
    padding: 14,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  modalCancelText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 16,
    fontWeight: '600',
  },
  modalConfirm: {
    flex: 1,
    padding: 14,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    alignItems: 'center',
    marginLeft: 12,
  },
  modalConfirmText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '700',
  },
});
