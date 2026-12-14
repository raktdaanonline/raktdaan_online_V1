import React from 'react';
import { View, Text, TouchableOpacity, Alert, StyleSheet, Image } from 'react-native';
import { Bell, Menu } from 'lucide-react-native';
import { COLORS } from './Colors';
import { useAppTheme } from './ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const APP_LOGO = require('../assets/app-logo.png');

interface HeaderProps {
  token: string | null;
  setActiveTab: (tab: string) => void;
  onMenuPress: () => void;
}

export const Header: React.FC<HeaderProps> = ({ token, setActiveTab, onMenuPress }) => {
  const { isLightTheme } = useAppTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, isLightTheme && styles.headerLight, { paddingTop: Math.max(insets.top, 10), paddingBottom: 10 }]}>
      {/* Logo + Title */}
      <TouchableOpacity style={styles.headerLeft} onPress={() => setActiveTab('Home')} activeOpacity={0.8}>
        <View style={[styles.appIconCircle, isLightTheme && styles.appIconCircleLight]}>
          <Image
            source={APP_LOGO}
            style={styles.logoImage}
            resizeMode="contain"
          />
        </View>
        <View style={styles.titleBlock}>
          <Text style={styles.headerTitle}>
            <Text style={styles.titleRed}>Blood</Text>
            <Text style={[styles.titleWhite, isLightTheme && styles.titleDark]}>Donate</Text>
          </Text>
          <Text style={[styles.headerSubtitle, isLightTheme && styles.headerSubtitleLight]}>Save a Life Today</Text>
        </View>
      </TouchableOpacity>

      {/* Right Actions */}
      <View style={styles.headerRight}>
        {/* Notifications bell */}
        <TouchableOpacity
          onPress={() => Alert.alert('Notifications', 'No new alerts.')}
          style={[styles.headerIconButton, isLightTheme && styles.headerIconButtonLight]}
        >
          <Bell size={19} color={isLightTheme ? '#475569' : COLORS.textMuted} />
          {Boolean(token) && <View style={[styles.notificationBadge, isLightTheme && styles.notificationBadgeLight]} />}
        </TouchableOpacity>

        {/* Hamburger Menu */}
        <TouchableOpacity
          onPress={onMenuPress}
          style={[styles.headerIconButton, isLightTheme && styles.headerIconButtonLight]}
        >
          <Menu size={19} color={isLightTheme ? '#475569' : COLORS.textMuted} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerLight: {
    backgroundColor: '#FFFFFF',
    borderBottomColor: 'rgba(15,23,42,0.10)',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  // ── Blood Drop App Icon ──────────────────────────────
  appIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 6,
    overflow: 'hidden',
  },
  appIconCircleLight: {
    backgroundColor: '#FFFFFF',
  },
  logoImage: {
    width: 42,
    height: 42,
  },
  titleBlock: {
    flexDirection: 'column',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  titleRed: {
    color: COLORS.primary,
  },
  titleWhite: {
    color: COLORS.white,
  },
  titleDark: {
    color: '#0F172A',
  },
  headerSubtitle: {
    fontSize: 10,
    fontWeight: '500',
    color: COLORS.textMuted,
    marginTop: 1,
  },
  headerSubtitleLight: {
    color: '#64748B',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerIconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#2D2D2D',
    position: 'relative',
  },
  headerIconButtonLight: {
    backgroundColor: '#F8FAFC',
    borderColor: 'rgba(15,23,42,0.10)',
  },
  notificationBadge: {
    position: 'absolute',
    top: 9,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
    borderWidth: 1.5,
    borderColor: 'rgba(0,0,0,0.35)',
  },
  notificationBadgeLight: {
    borderColor: '#FFFFFF',
  },
});
