import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, TouchableOpacity, TextInput, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import GlassCard from '../../components/GlassCard';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';

export default function SignInScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const { refreshAll } = useData();
  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignIn = async () => {
    if (!emailOrUsername || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      console.log('🔐 [SignIn] Attempting login...');
      await login(emailOrUsername, password);
      
      // Refresh all data after successful login
      console.log('🔄 [SignIn] Refreshing data after login...');
      await refreshAll();
      
      // NAVIGATION RESET: Replace entire stack, no back button
      router.replace('/(tabs)/links');
    } catch (error) {
      console.error('❌ [SignIn] Login error:', error.message);
      
      // Handle 403 + requiresVerification → redirect to OTP
      if (error.requiresVerification) {
        router.push({
          pathname: '/auth/verify-otp',
          params: { email: error.email || emailOrUsername },
        });
        return;
      }
      
      // Handle 401 - Show appropriate message
      if (error.message?.includes('401') || error.message?.includes('Unauthorized')) {
        // Check if it's session expired vs wrong password
        if (error.message?.includes('expired') || error.message?.includes('Session')) {
          Alert.alert('Session Expired', 'Please login again.', [{ 
            text: 'OK',
            onPress: () => router.replace('/auth/signin')
          }]);
        } else {
          // Wrong password
          Alert.alert('Login Failed', error.message || 'Wrong password. Please try again.', [{ text: 'OK' }]);
        }
        return;
      }
      
      Alert.alert('Login Failed', error.message || 'Login failed. Please try again.', [{ text: 'OK' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Sign in to your LinkNest account</Text>
        </View>

        <GlassCard style={styles.formCard}>
          <Text style={styles.label}>Email or Username</Text>
          <TextInput
            style={styles.input}
            placeholder="your@email.com or username"
            placeholderTextColor="#666"
            value={emailOrUsername}
            onChangeText={setEmailOrUsername}
            autoCapitalize="none"
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your password"
            placeholderTextColor="#666"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity 
            style={[styles.signInButton, loading && styles.signInButtonDisabled]} 
            onPress={handleSignIn}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.signInButtonText}>Sign In</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.signUpLink}
            onPress={() => router.push('/auth/signup')}
          >
            <Text style={styles.signUpLinkText}>
              Don't have an account? <Text style={styles.signUpLinkBold}>Sign Up</Text>
            </Text>
          </TouchableOpacity>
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
    paddingTop: 60,
    justifyContent: 'center',
    minHeight: '100%',
  },
  header: {
    marginBottom: 40,
    alignItems: 'center',
  },
  title: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 32,
    fontWeight: '400',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 16,
    fontWeight: '400',
  },
  formCard: {
    padding: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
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
    padding: 16,
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 16,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  signInButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  signInButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '700',
  },
  signInButtonDisabled: {
    opacity: 0.6,
  },
  signUpLink: {
    marginTop: 20,
    alignItems: 'center',
  },
  signUpLinkText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
  },
  signUpLinkBold: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontWeight: '600',
  },
});
