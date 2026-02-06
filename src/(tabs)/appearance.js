import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView } from 'react-native';
import GlassCard from '../../components/GlassCard';
import CustomPressable from '../../components/CustomPressable';
import { Ionicons } from '@expo/vector-icons';

// Bulletproof imports with fallbacks
let Haptics = null;
try {
  Haptics = require('expo-haptics');
} catch (e) {
  console.warn('expo-haptics not available');
}

export default function AppearanceScreen() {
  const [selectedFont, setSelectedFont] = useState('inter');
  const [selectedButtonShape, setSelectedButtonShape] = useState('rounded');
  const [selectedBackground, setSelectedBackground] = useState('solid');

  const triggerHaptic = () => {
    try {
      if (Haptics && Haptics.impactAsync) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } catch (e) {
      // Silent fallback
    }
  };

  const fonts = [
    { key: 'inter', label: 'Inter', icon: 'text-outline' },
    { key: 'playfair', label: 'Playfair', icon: 'text-outline' },
    { key: 'roboto', label: 'Roboto', icon: 'text-outline' },
  ];

  const buttonShapes = [
    { key: 'square', label: 'Square', icon: 'square-outline' },
    { key: 'rounded', label: 'Rounded', icon: 'radio-button-on-outline' },
    { key: 'pill', label: 'Pill', icon: 'ellipse-outline' },
  ];

  const backgrounds = [
    { key: 'solid', label: 'Solid', icon: 'color-fill-outline' },
    { key: 'gradient', label: 'Gradient', icon: 'layers-outline' },
    { key: 'image', label: 'Image', icon: 'image-outline' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Font Selection */}
        <GlassCard style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Font Selection</Text>
          <View style={styles.optionsGrid}>
            {fonts.map((font) => (
              <CustomPressable
                key={font.key}
                style={[
                  styles.optionButton,
                  selectedFont === font.key && styles.optionButtonActive,
                ]}
                onPress={() => {
                  triggerHaptic();
                  setSelectedFont(font.key);
                }}
                hapticStyle="Light"
              >
                <Ionicons
                  name={font.icon}
                  size={24}
                  color={selectedFont === font.key ? '#DFFF00' : 'rgba(255, 255, 255, 0.6)'}
                />
                <Text style={[
                  styles.optionLabel,
                  selectedFont === font.key && styles.optionLabelActive,
                ]}>
                  {font.label}
                </Text>
              </CustomPressable>
            ))}
          </View>
        </GlassCard>

        {/* Button Shapes */}
        <GlassCard style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Button Shapes</Text>
          <View style={styles.optionsGrid}>
            {buttonShapes.map((shape) => (
              <CustomPressable
                key={shape.key}
                style={[
                  styles.optionButton,
                  selectedButtonShape === shape.key && styles.optionButtonActive,
                ]}
                onPress={() => {
                  triggerHaptic();
                  setSelectedButtonShape(shape.key);
                }}
                hapticStyle="Light"
              >
                <Ionicons
                  name={shape.icon}
                  size={24}
                  color={selectedButtonShape === shape.key ? '#DFFF00' : 'rgba(255, 255, 255, 0.6)'}
                />
                <Text style={[
                  styles.optionLabel,
                  selectedButtonShape === shape.key && styles.optionLabelActive,
                ]}>
                  {shape.label}
                </Text>
              </CustomPressable>
            ))}
          </View>
        </GlassCard>

        {/* Background Type */}
        <GlassCard style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Background Type</Text>
          <View style={styles.optionsGrid}>
            {backgrounds.map((bg) => (
              <CustomPressable
                key={bg.key}
                style={[
                  styles.optionButton,
                  selectedBackground === bg.key && styles.optionButtonActive,
                ]}
                onPress={() => {
                  triggerHaptic();
                  setSelectedBackground(bg.key);
                }}
                hapticStyle="Light"
              >
                <Ionicons
                  name={bg.icon}
                  size={24}
                  color={selectedBackground === bg.key ? '#DFFF00' : 'rgba(255, 255, 255, 0.6)'}
                />
                <Text style={[
                  styles.optionLabel,
                  selectedBackground === bg.key && styles.optionLabelActive,
                ]}>
                  {bg.label}
                </Text>
              </CustomPressable>
            ))}
          </View>
        </GlassCard>

        {/* Liquid Glass Preview */}
        <GlassCard style={styles.previewCard}>
          <Text style={styles.sectionTitle}>Preview</Text>
          <View style={styles.previewContainer}>
            <View style={[
              styles.previewButton,
              selectedButtonShape === 'square' && styles.previewButtonSquare,
              selectedButtonShape === 'rounded' && styles.previewButtonRounded,
              selectedButtonShape === 'pill' && styles.previewButtonPill,
            ]}>
              <Text style={[
                styles.previewButtonText,
                selectedFont === 'inter' && { fontFamily: 'System' },
                selectedFont === 'playfair' && { fontFamily: 'System', fontStyle: 'italic' },
                selectedFont === 'roboto' && { fontFamily: 'System' },
              ]}>
                Sample Button
              </Text>
            </View>
            <View style={[
              styles.previewBackground,
              selectedBackground === 'solid' && styles.previewBackgroundSolid,
              selectedBackground === 'gradient' && styles.previewBackgroundGradient,
              selectedBackground === 'image' && styles.previewBackgroundImage,
            ]}>
              <Text style={styles.previewBackgroundLabel}>
                {selectedBackground === 'solid' && 'Solid'}
                {selectedBackground === 'gradient' && 'Gradient'}
                {selectedBackground === 'image' && 'Image'}
              </Text>
            </View>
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
  sectionCard: {
    padding: 20,
    marginBottom: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  sectionTitle: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  optionsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  optionButton: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  optionButtonActive: {
    backgroundColor: 'rgba(223, 255, 0, 0.1)',
    borderColor: 'rgba(223, 255, 0, 0.4)',
  },
  optionLabel: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
  },
  optionLabelActive: {
    color: '#DFFF00',
  },
  previewCard: {
    padding: 20,
    marginBottom: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  previewContainer: {
    gap: 16,
  },
  previewButton: {
    padding: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: 'rgba(223, 255, 0, 0.3)',
  },
  previewButtonSquare: {
    borderRadius: 4,
  },
  previewButtonRounded: {
    borderRadius: 12,
  },
  previewButtonPill: {
    borderRadius: 24,
  },
  previewButtonText: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 14,
    fontWeight: '600',
  },
  previewBackground: {
    height: 120,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  previewBackgroundSolid: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  previewBackgroundGradient: {
    backgroundColor: 'rgba(138, 43, 226, 0.2)',
  },
  previewBackgroundImage: {
    backgroundColor: 'rgba(192, 192, 192, 0.1)',
  },
  previewBackgroundLabel: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
    fontWeight: '600',
  },
});
