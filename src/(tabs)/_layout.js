import { Tabs } from 'expo-router';
import { StyleSheet, Text, View, TouchableOpacity, Modal, Animated, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useState, useRef } from 'react';
import { useRouter } from 'expo-router';
import GlassCard from '../../components/GlassCard';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';

export default function TabsLayout() {
  const router = useRouter();
  const { logout } = useAuth();
  const { clearAll } = useData();
  const [menuVisible, setMenuVisible] = useState(false);
  const slideAnim = useRef(new Animated.Value(0)).current;

  const openMenu = () => {
    setMenuVisible(true);
    Animated.spring(slideAnim, {
      toValue: 1,
      useNativeDriver: true,
      stiffness: 50,
      damping: 8,
      mass: 1,
    }).start();
  };

  const closeMenu = () => {
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => setMenuVisible(false));
  };

  const menuItems = [
    { id: 'newsletter', label: 'Newsletter', icon: 'mail-outline' },
    { id: 'settings', label: 'Settings', icon: 'settings-outline' },
    { id: 'signout', label: 'Sign Out', icon: 'log-out-outline' },
  ];

  const handleMenuAction = (itemId) => {
    closeMenu();
    if (itemId === 'newsletter') {
      router.push('/(tabs)/newsletter');
    } else if (itemId === 'settings') {
      router.push('/(tabs)/settings');
    } else if (itemId === 'signout') {
      Alert.alert('Sign Out', 'Signing out...', [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Sign Out',
          onPress: async () => {
            console.log('🔐 [TabsLayout] Logging out...');
            // Clear all data first
            clearAll();
            // Then logout (clears token and user)
            await logout();
            // NAVIGATION RESET: Replace entire stack, reset navigation to Login
            router.replace('/auth/signin');
          },
        },
      ]);
    }
  };

  const menuOpacity = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const menuScale = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.95, 1],
  });

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: true,
          headerStyle: {
            backgroundColor: '#000000',
            borderBottomWidth: 0.5,
            borderBottomColor: 'rgba(255, 255, 255, 0.1)',
          },
          headerTintColor: '#fff',
          headerLeft: () => (
            <View style={styles.headerLeft}>
              <Text style={styles.logoText}>LinkNest</Text>
            </View>
          ),
          headerRight: () => (
            <TouchableOpacity
              onPress={openMenu}
              style={styles.menuButton}
              activeOpacity={0.7}
            >
              <Ionicons name="menu" size={24} color="rgba(255, 255, 255, 0.95)" />
            </TouchableOpacity>
          ),
          headerTitle: '',
          tabBarStyle: {
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            borderTopWidth: 0.5,
            borderTopColor: 'rgba(255, 255, 255, 0.2)',
            height: 90,
            paddingBottom: 20,
            paddingTop: 10,
          },
          tabBarActiveTintColor: '#DFFF00',
          tabBarInactiveTintColor: 'rgba(255, 255, 255, 0.5)',
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600',
            letterSpacing: -0.5,
            marginTop: 4,
          },
        }}
      >
        <Tabs.Screen
          name="links"
          options={{
            title: 'Links',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="link" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="earn"
          options={{
            title: 'Earn',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="cash" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="analytics"
          options={{
            title: 'Analytics',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="stats-chart" size={size} color={color} />
            ),
          }}
        />
        {/* Hide extra tabs */}
        <Tabs.Screen
          name="index"
          options={{
            href: null,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            href: null,
          }}
        />
        <Tabs.Screen
          name="settings"
          options={{
            href: null,
          }}
        />
        <Tabs.Screen
          name="newsletter"
          options={{
            href: null,
          }}
        />
        <Tabs.Screen
          name="account"
          options={{
            href: null,
          }}
        />
        <Tabs.Screen
          name="appearance"
          options={{
            href: null,
          }}
        />
      </Tabs>

      {/* Liquid Glass Menu Modal */}
      <Modal
        visible={menuVisible}
        transparent
        animationType="none"
        onRequestClose={closeMenu}
      >
        <TouchableOpacity
          style={styles.menuOverlay}
          activeOpacity={1}
          onPress={closeMenu}
        >
          <Animated.View
            style={[
              styles.menuContainer,
              {
                opacity: menuOpacity,
                transform: [{ scale: menuScale }],
              },
            ]}
            onStartShouldSetResponder={() => true}
          >
            <GlassCard style={styles.menuCard}>
              <View style={styles.menuHeader}>
                <Text style={styles.menuTitle}>Menu</Text>
                <TouchableOpacity onPress={closeMenu} style={styles.closeButton}>
                  <Ionicons name="close" size={24} color="rgba(255, 255, 255, 0.6)" />
                </TouchableOpacity>
              </View>

              <View style={styles.menuItems}>
                {menuItems.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.menuItem}
                    onPress={() => handleMenuAction(item.id)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name={item.icon} size={22} color="rgba(255, 255, 255, 0.95)" />
                    <Text style={styles.menuItemText}>{item.label}</Text>
                    <Ionicons name="chevron-forward" size={20} color="rgba(255, 255, 255, 0.4)" />
                  </TouchableOpacity>
                ))}
              </View>
            </GlassCard>
          </Animated.View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  headerLeft: {
    marginLeft: 20,
  },
  logoText: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 18,
    fontWeight: '400',
    letterSpacing: 1,
  },
  menuButton: {
    marginRight: 20,
    padding: 8,
  },
  menuOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  menuContainer: {
    width: '100%',
    maxWidth: 400,
  },
  menuCard: {
    padding: 24,
    backgroundColor: 'rgba(17, 17, 17, 0.95)',
  },
  menuHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  menuTitle: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  closeButton: {
    padding: 4,
  },
  menuItems: {
    gap: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  menuItemText: {
    flex: 1,
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 16,
    letterSpacing: -0.5,
  },
});
