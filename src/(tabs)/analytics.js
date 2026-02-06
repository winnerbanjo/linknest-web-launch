import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView } from 'react-native';
import GlassCard from '../../components/GlassCard';
import { Ionicons } from '@expo/vector-icons';
import { useData } from '../../contexts/DataContext';
import { useFocusEffect } from 'expo-router';

// Bulletproof import
let Haptics = null;
try {
  Haptics = require('expo-haptics');
} catch (e) {
  console.warn('expo-haptics not available');
}

export default function AnalyticsScreen() {
  const triggerHaptic = () => {
    try {
      if (Haptics && Haptics.impactAsync) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } catch (e) {
      // Silent fallback
    }
  };

  const { analytics, loading: dataLoading, fetchAnalytics } = useData();
  
  // Derive stats from analytics context
  const stats = analytics ? {
    pageViews: analytics.pageViews || 0,
    clicks: analytics.clicks || 0,
    ctr: analytics.ctr || 0,
    totalRevenue: analytics.totalRevenue || 0,
  } : { pageViews: 0, clicks: 0, ctr: 0, totalRevenue: 0 };
  
  const trafficData = analytics?.trafficData || [];
  const activity = analytics?.activity || [];
  const loading = dataLoading.analytics;

  // Fetch analytics on mount and focus
  useEffect(() => {
    console.log('📈 [Analytics] Fetching analytics...');
    fetchAnalytics();
  }, [fetchAnalytics]);

  // Re-fetch on screen focus
  useFocusEffect(
    React.useCallback(() => {
      console.log('📈 [Analytics] Screen focused - refreshing analytics...');
      fetchAnalytics();
    }, [fetchAnalytics])
  );

  const maxTraffic = trafficData.length > 0 ? Math.max(...trafficData.map(d => d.value)) : 1;
  const weeklyViews = trafficData.reduce((sum, day) => sum + (day.value || 0), 0);
  const weeklyViewsFormatted = weeklyViews >= 1000 
    ? `${(weeklyViews / 1000).toFixed(1)}k` 
    : weeklyViews.toString();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Stats Grid */}
        {loading ? (
          <GlassCard style={styles.emptyCard}>
            <Text style={styles.emptyText}>Loading analytics...</Text>
          </GlassCard>
        ) : stats.pageViews === 0 && stats.clicks === 0 ? (
          <GlassCard style={styles.emptyCard}>
            <Ionicons name="stats-chart-outline" size={48} color="rgba(255, 255, 255, 0.3)" />
            <Text style={styles.emptyText}>No analytics data yet</Text>
            <Text style={styles.emptySubtext}>Start sharing your links to see analytics</Text>
          </GlassCard>
        ) : (
          <View style={styles.statsGrid}>
            <GlassCard style={styles.statCard}>
              <Text style={styles.statLabel}>Page Views</Text>
              <Text style={styles.statValue}>{stats.pageViews.toLocaleString()}</Text>
            </GlassCard>
            <GlassCard style={styles.statCard}>
              <Text style={styles.statLabel}>Clicks</Text>
              <Text style={styles.statValue}>{stats.clicks.toLocaleString()}</Text>
            </GlassCard>
            <GlassCard style={styles.statCard}>
              <Text style={styles.statLabel}>CTR</Text>
              <Text style={styles.statValue}>{stats.ctr.toFixed(1)}%</Text>
            </GlassCard>
            <GlassCard style={styles.statCard}>
              <Text style={styles.statLabel}>Total Revenue</Text>
              <Text style={styles.statValue}>₦{stats.totalRevenue.toLocaleString()}</Text>
            </GlassCard>
          </View>
        )}

        {/* Weekly Summary */}
        <GlassCard style={styles.summaryCard}>
          <Text style={styles.sectionTitle}>This Week</Text>
          <Text style={styles.summaryText}>
            {weeklyViewsFormatted} views this week
          </Text>
          <Text style={styles.summarySubtext}>
            Up 12% from last week
          </Text>
        </GlassCard>

        {/* Traffic Chart */}
        {trafficData.length > 0 ? (
          <GlassCard style={styles.chartCard}>
            <Text style={styles.sectionTitle}>Traffic Over 7 Days</Text>
            <View style={styles.chartContainer}>
              {trafficData.map((item, index) => (
                <View key={index} style={styles.chartBarContainer}>
                  <View style={styles.chartBarWrapper}>
                    <View
                      style={[
                        styles.chartBar,
                        {
                          height: `${(item.value / maxTraffic) * 100}%`,
                          minHeight: 20,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.chartLabel}>{item.day}</Text>
                </View>
              ))}
            </View>
          </GlassCard>
        ) : null}

        {/* Activity Feed */}
        <GlassCard style={styles.activityCard}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          {activity.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No recent activity</Text>
            </View>
          ) : (
            activity.map((item) => (
              <View key={item.id} style={styles.activityItem}>
                <View style={styles.activityContent}>
                  <Text style={styles.activityType}>{item.type}</Text>
                  <Text style={styles.activityTime}>{item.time}</Text>
                </View>
                <Text style={styles.activityAmount}>₦{item.amount.toLocaleString()}</Text>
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
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  statCard: {
    width: '48%',
    padding: 16,
    marginBottom: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  statLabel: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statValue: {
    color: '#DFFF00',
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  summaryCard: {
    padding: 16,
    marginBottom: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  sectionTitle: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  summaryText: {
    color: '#DFFF00',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  summarySubtext: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 12,
  },
  chartCard: {
    padding: 16,
    marginBottom: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 200,
  },
  chartBarContainer: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  chartBarWrapper: {
    width: '100%',
    height: 160,
    justifyContent: 'flex-end',
  },
  chartBar: {
    width: '100%',
    backgroundColor: '#DFFF00',
    borderRadius: 4,
  },
  chartLabel: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 8,
  },
  activityCard: {
    padding: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  activityItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  activityContent: {
    flex: 1,
  },
  activityType: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  activityTime: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 12,
  },
  activityAmount: {
    color: '#DFFF00',
    fontSize: 18,
    fontWeight: '700',
  },
  emptyCard: {
    padding: 40,
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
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
