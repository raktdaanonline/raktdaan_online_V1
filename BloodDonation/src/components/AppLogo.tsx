import React from 'react';
import { View, Image, StyleSheet } from 'react-native';

const APP_LOGO = require('../assets/app-logo.png');

const SIZES = {
  small: 40,
  medium: 72,
  large: 120,
};

interface AppLogoProps {
  size?: number | 'small' | 'medium' | 'large';
  glow?: boolean;
}

export const AppLogo: React.FC<AppLogoProps> = ({ size = 120, glow = true }) => {
  const resolvedSize =
    typeof size === 'string' ? SIZES[size] ?? SIZES.large : size;

  return (
    <View
      style={[
        styles.container,
        {
          width: resolvedSize,
          height: resolvedSize,
          borderRadius: resolvedSize / 2,
        },
        glow && styles.glow,
      ]}
    >
      <Image
        source={APP_LOGO}
        style={{
          width: resolvedSize,
          height: resolvedSize,
          borderRadius: resolvedSize / 2,
        }}
        resizeMode="contain"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1.5,
    borderColor: '#E50914',
    overflow: 'hidden',
  },
  glow: {
    shadowColor: '#E50914',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 8,
  },
});
