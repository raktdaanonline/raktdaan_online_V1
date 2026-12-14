import React from 'react';
import { View, StyleSheet, ImageBackground } from 'react-native';
import { useAppTheme } from './ThemeContext';

interface PageBackgroundProps {
  children: React.ReactNode;
  variant?: 'home' | 'donors' | 'request' | 'camps' | 'profile' | 'admin' | 'news' | 'gallery';
  style?: object;
}

/**
 * PageBackground — Wraps each screen with the custom uploaded background image.
 */
export const PageBackground: React.FC<PageBackgroundProps> = ({
  children,
  style,
}) => {
  const { isLightTheme } = useAppTheme();

  if (isLightTheme) {
    return (
      <View style={[styles.root, style, styles.lightRoot]}>
        <View style={styles.lightGlowTop} />
        <View style={styles.lightGlowBottom} />
        <View style={styles.content}>{children}</View>
      </View>
    );
  }

  return (
    <ImageBackground
      // Use the newly uploaded premium blood donation background image
      source={require('../assets/images/app_bg-blur.png')} 
      style={[styles.root, style]}
      resizeMode="cover"
    >
      {/* Dark overlay to ensure text remains readable and premium */}
      <View style={styles.overlay} />

      {/* Content */}
      <View style={styles.content}>{children}</View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#070707', // Fallback color
  },
  lightRoot: {
    backgroundColor: '#FFFFFF',
  },
  lightGlowTop: {
    position: 'absolute',
    top: -80,
    left: -60,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(229, 9, 20, 0.08)',
  },
  lightGlowBottom: {
    position: 'absolute',
    right: -80,
    bottom: -90,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(229, 9, 20, 0.06)',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(7, 7, 7, 0.75)', // 75% dark tint over the image
  },
  content: {
    flex: 1,
  },
});
