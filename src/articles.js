import React, { useState, useEffect, useMemo } from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, TouchableOpacity, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import GlassCard from '../components/GlassCard';
import SEOHead from '../components/SEOHead';
import { apiRequest } from '../services/api';
import { Ionicons } from '@expo/vector-icons';

export default function ArticlesScreen() {
  const router = useRouter();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch articles from backend API
      const res = await apiRequest('/articles');
      
      if (res?.__error) {
        console.error('❌ Articles fetch error:', res.message);
        setError(res.message || 'Failed to load articles');
        setArticles([]);
        return;
      }

      // Handle different response formats
      let articlesArray = [];
      if (Array.isArray(res)) {
        articlesArray = res;
      } else if (res?.articles && Array.isArray(res.articles)) {
        articlesArray = res.articles;
      } else if (res?.data && Array.isArray(res.data)) {
        articlesArray = res.data;
      }

      console.log(`✅ Loaded ${articlesArray.length} articles`);
      setArticles(articlesArray);
    } catch (e) {
      console.error('❌ Articles fetch exception:', e.message);
      setError('Failed to load articles');
      setArticles([]);
    } finally {
      setLoading(false);
    }
  };

  // Memoize formatted date to prevent recalculation
  const formatDate = useMemo(() => {
    return (dateString) => {
      if (!dateString) return '';
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    };
  }, []);

  return (
    <>
      <SEOHead
        title="Articles - LinkNest Blog"
        description="Learn about link in bio best practices, social media tips, and more."
        url="https://linknest.xyz/articles"
      />
      <SafeAreaView style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-back" size={24} color="rgba(255, 255, 255, 0.9)" />
            </TouchableOpacity>
            <Text style={styles.title}>Articles</Text>
          </View>

          {loading && (
            <GlassCard style={styles.emptyCard}>
              <Text style={styles.emptyText}>Loading articles...</Text>
            </GlassCard>
          )}

          {error && (
            <GlassCard style={styles.errorCard}>
              <Text style={styles.errorText}>{error}</Text>
            </GlassCard>
          )}

          {!loading && !error && articles.length === 0 && (
            <GlassCard style={styles.emptyCard}>
              <Ionicons name="document-text-outline" size={48} color="rgba(255, 255, 255, 0.3)" />
              <Text style={styles.emptyText}>No articles yet</Text>
              <Text style={styles.emptySubtext}>Check back soon for updates</Text>
            </GlassCard>
          )}

          {articles.map((article) => (
            <GlassCard key={article._id || article.id} style={styles.articleCard}>
              <Text style={styles.articleTitle}>{article.title}</Text>
              {article.excerpt && (
                <Text style={styles.articleExcerpt}>{article.excerpt}</Text>
              )}
              <View style={styles.articleFooter}>
                <Text style={styles.articleDate}>
                  {formatDate(article.publishedAt || article.createdAt)}
                </Text>
                {article.readMoreUrl && (
                  <TouchableOpacity
                    onPress={() => {
                      if (Linking.canOpenURL(article.readMoreUrl)) {
                        Linking.openURL(article.readMoreUrl);
                      }
                    }}
                  >
                    <Text style={styles.readMore}>Read More →</Text>
                  </TouchableOpacity>
                )}
              </View>
            </GlassCard>
          ))}
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  backButton: {
    marginRight: 16,
    padding: 8,
  },
  title: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 32,
    fontWeight: '600',
    letterSpacing: -0.5,
  },
  articleCard: {
    padding: 20,
    marginBottom: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  articleTitle: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  articleExcerpt: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 16,
  },
  articleFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  articleDate: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 14,
  },
  readMore: {
    color: '#DFFF00',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyCard: {
    padding: 40,
    alignItems: 'center',
    marginBottom: 24,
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
  errorCard: {
    padding: 16,
    marginBottom: 24,
  },
  errorText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    textAlign: 'center',
  },
});
