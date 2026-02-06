import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, TouchableOpacity, TextInput } from 'react-native';
import GlassCard from '../../components/GlassCard';
import AnimatedSwitch from '../../components/AnimatedSwitch';
import { Download } from 'lucide-react-native';
import { useData } from '../../contexts/DataContext';
import { useFocusEffect } from 'expo-router';

export default function NewsletterScreen() {
  const { newsletter: newsletterData, loading: dataLoading, fetchNewsletter } = useData();
  const [signupEnabled, setSignupEnabled] = useState(true);
  
  // Derive newsletter data from context
  const subscribers = newsletterData?.subscribers || 0;
  const newsletter = {
    headline: newsletterData?.headline || '',
    description: newsletterData?.description || '',
  };
  const loading = dataLoading.newsletter;

  // Update signupEnabled from context
  useEffect(() => {
    if (newsletterData) {
      setSignupEnabled(newsletterData.signupEnabled !== false);
    }
  }, [newsletterData]);

  // Fetch newsletter on mount and focus
  useEffect(() => {
    console.log('📧 [Newsletter] Fetching newsletter...');
    fetchNewsletter();
  }, [fetchNewsletter]);

  // Re-fetch on screen focus
  useFocusEffect(
    React.useCallback(() => {
      console.log('📧 [Newsletter] Screen focused - refreshing newsletter...');
      fetchNewsletter();
    }, [fetchNewsletter])
  );

  const downloadCSV = () => {
    // Simulate CSV download
    alert('CSV download started');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Signup Control */}
        <GlassCard style={styles.controlCard}>
          <View style={styles.controlHeader}>
            <View>
              <Text style={styles.sectionTitle}>Signup On/Off</Text>
              <Text style={styles.controlSubtext}>Enable or disable newsletter signups</Text>
            </View>
            <AnimatedSwitch
              value={signupEnabled}
              onValueChange={setSignupEnabled}
            />
          </View>
        </GlassCard>

        {/* Newsletter Editor */}
        <GlassCard style={styles.editorCard}>
          <Text style={styles.sectionTitle}>Newsletter Block</Text>
          
          <Text style={styles.label}>Headline</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter headline"
            placeholderTextColor="#444"
            value={newsletter.headline}
            onChangeText={(text) => setNewsletter({ ...newsletter, headline: text })}
          />

          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.descriptionInput]}
            placeholder="Enter description"
            placeholderTextColor="#444"
            multiline
            value={newsletter.description}
            onChangeText={(text) => setNewsletter({ ...newsletter, description: text })}
          />
        </GlassCard>

        {/* Subscribers List */}
        <GlassCard style={styles.subscribersCard}>
          <View style={styles.subscribersHeader}>
            <View>
              <Text style={styles.sectionTitle}>Subscribers</Text>
              {loading ? (
                <Text style={styles.subscriberCount}>Loading...</Text>
              ) : subscribers === 0 ? (
                <>
                  <Text style={styles.subscriberCount}>0</Text>
                  <Text style={styles.emptySubtext}>No subscribers yet</Text>
                </>
              ) : (
                <Text style={styles.subscriberCount}>{subscribers.toLocaleString()}</Text>
              )}
            </View>
            {subscribers > 0 && (
              <TouchableOpacity
                style={styles.downloadButton}
                onPress={downloadCSV}
              >
                <Download size={18} color="rgba(255, 255, 255, 0.95)" strokeWidth={2} />
                <Text style={styles.downloadText}>Download CSV</Text>
              </TouchableOpacity>
            )}
          </View>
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
  controlCard: {
    padding: 20,
    marginBottom: 20,
    backgroundColor: '#111',
  },
  controlHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  controlSubtext: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
  },
  editorCard: {
    padding: 20,
    marginBottom: 20,
    backgroundColor: '#111',
  },
  label: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
    marginTop: 16,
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
  descriptionInput: {
    height: 100,
    textAlignVertical: 'top',
  },
  subscribersCard: {
    padding: 20,
    backgroundColor: '#111',
  },
  subscribersHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subscriberCount: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 32,
    fontWeight: '800',
    marginTop: 8,
    letterSpacing: -0.5,
  },
  downloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  downloadText: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  emptySubtext: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
    marginTop: 4,
  },
});
