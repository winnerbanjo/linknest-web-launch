import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, Platform, Alert } from 'react-native';
import { useEffect, useRef, lazy, Suspense } from 'react';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import * as Linking from 'expo-linking';
import { ThemeProvider, useTheme } from '../contexts/ThemeContext';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { DataProvider, useData } from '../contexts/DataContext';
import GoogleAnalytics from '../components/GoogleAnalytics';
import SEOHead from '../components/SEOHead';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

function RootLayoutContent() {
  const { theme, themes } = useTheme();
  const { token, isReady: authReady } = useAuth();
  const { refreshAll } = useData();
  const currentTheme = themes[theme] || themes['nile-mint'];
  const notificationListener = useRef(null);
  const responseListener = useRef(null);
  const router = useRouter();
  const segments = useSegments();

  // Route protection - Only runs after auth is ready
  useEffect(() => {
    if (!authReady) return; // Wait for auth to initialize
    
    const inAuthGroup = segments[0] === 'auth';
    
    if (!token && !inAuthGroup) {
      router.replace('/auth/signin');
    } else if (token && inAuthGroup) {
      router.replace('/(tabs)/links');
    }
  }, [authReady, token, segments, router]);

  // Refresh data on login
  useEffect(() => {
    if (authReady && token) {
      console.log('🔄 [RootLayout] Token available - refreshing data...');
      refreshAll();
    }
  }, [authReady, token, refreshAll]);

  // QR / DEEP LINK FIX: Handle deep links and QR scans
  useEffect(() => {
    const handleDeepLink = async (url) => {
      if (!authReady) return;
      
      // QR scans must route to login if no token, route to profile if token exists
      // Never open stale session
      if (!token) {
        router.replace('/auth/signin');
      } else {
        // Token exists - route to profile/links
        router.replace('/(tabs)/links');
      }
    };

    if (!authReady) return;

    // Handle initial URL (app opened via deep link)
    Linking.getInitialURL().then((url) => {
      if (url) {
        handleDeepLink(url);
      }
    });

    // Handle deep links while app is running
    const subscription = Linking.addEventListener('url', ({ url }) => {
      handleDeepLink(url);
    });

    return () => {
      subscription?.remove();
    };
  }, [authReady, token, router]);

  // Setup push notifications
  useEffect(() => {
    // Register for push notifications (projectId is now in app.json)
    registerForPushNotificationsAsync().then(token => {
      if (token) {
        console.log('✅ Push notification token registered:', token);
        // In a real app, send token to backend
        // Example: api.registerPushToken(token);
      } else {
        console.log('ℹ️ Push notifications not available (simulator or permissions denied)');
      }
    }).catch(error => {
      console.warn('⚠️ Push notification registration error:', error.message);
    });

    // Listen for notifications received while app is foregrounded
    notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
      console.log('📬 Notification received:', notification);
      // Show Nile Glass alert style notification
      const { title, body, data } = notification.request.content;
      
      if (data?.type === 'sale' || data?.type === 'click' || !data?.type) {
        Alert.alert(
          title || 'LinkNest',
          body || 'You have a new notification',
          [{ text: 'OK', style: 'default' }],
          { 
            userInterfaceStyle: 'dark',
          }
        );
      }
    });

    // Listen for user tapping on notification
    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      const data = response.notification.request.content.data;
      console.log('👆 Notification tapped:', data);
      // Handle navigation based on notification data
      // Example: if (data?.screen) router.push(data.screen);
    });

    return () => {
      // Cleanup: Use subscription.remove() instead of removeNotificationSubscription
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, []);

  // Block UI until auth resolved - CRITICAL: No navigation until auth is ready
  if (!authReady) {
    return null;
  }

  return (
    <>
      <StatusBar style="light" />
      {/* SEO and Analytics - Only on Web */}
      {Platform.OS === 'web' && (
        <>
          <SEOHead />
          <GoogleAnalytics />
        </>
      )}
      <View style={styles.container}>
        {/* Global Aura Background - Dynamic */}
        <View style={styles.auraContainer}>
          <View 
            style={[
              styles.auraCircle, 
              styles.purpleAura,
              { backgroundColor: currentTheme.purple }
            ]} 
          />
          <View 
            style={[
              styles.auraCircle, 
              styles.blueAura,
              { backgroundColor: currentTheme.blue }
            ]} 
          />
        </View>
        
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: '#0A0A0A' }, // Liquid Glass base
          }}
        />
      </View>
    </>
  );
}

// Register for push notifications
async function registerForPushNotificationsAsync() {
  // Check for projectId (should be present now)
  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  if (!projectId) {
    console.warn('⚠️ Missing Project ID - Skipping Notifications');
    return null;
  }
  console.log('🔔 Initializing push notifications with projectId:', projectId);

  let token;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#DFFF00',
    });
  }

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      console.log('Failed to get push token for push notification!');
      return null;
    }
    
    try {
      token = (await Notifications.getExpoPushTokenAsync()).data;
    } catch (error) {
      console.warn('⚠️ Failed to get push token:', error.message);
      return null;
    }
  } else {
    console.log('Must use physical device for Push Notifications');
  }

  return token;
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <DataProvider>
          <RootLayoutContent />
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A', // Liquid Glass base background
  },
  auraContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
    zIndex: 0,
  },
  auraCircle: {
    position: 'absolute',
    width: 500,
    height: 500,
    borderRadius: 250,
  },
  purpleAura: {
    // Top-left glow corner - radial gradient effect
    backgroundColor: 'rgba(30, 58, 138, 0.1)', // #1E3A8A at 10% opacity
    top: -150,
    left: -150,
  },
  blueAura: {
    // Soft ambient fade
    backgroundColor: 'rgba(30, 58, 138, 0.1)', // Matching glow
    bottom: -150,
    right: -150,
  },
});
