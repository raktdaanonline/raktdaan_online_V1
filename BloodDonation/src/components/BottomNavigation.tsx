import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Home, Calendar, User, Droplet, FileText, Activity, Building2, HandHeart } from 'lucide-react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useAppTheme } from './ThemeContext';

interface BottomNavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  safeAreaInsets: { bottom: number };
  isLoggedIn?: boolean;
  user?: any;
  navigation?: any;
}

const PUBLIC_TABS = [
  { key: 'Home',      label: 'Home',    Icon: Home },
  { key: 'Request',   label: 'Requests', Icon: FileText },
  { key: 'Donate',    label: 'Donate',  Icon: HandHeart },
  { key: 'Camps',     label: 'Camps',   Icon: Calendar },
  // { key: 'BloodBank', label: 'Banks',   Icon: Building2 },
  { key: 'Profile',   label: 'Profile', Icon: User },
];

const DONOR_TABS = [
  { key: 'Dashboard',     label: 'Home',    Icon: Home },
  { key: 'HealthDetails', label: 'Health',  Icon: Activity },
  { key: 'Donate',        label: 'Donate',  Icon: HandHeart },
  // { key: 'Camps',         label: 'Camps',   Icon: Calendar },
  { key: 'BloodBank',     label: 'Banks',   Icon: Building2 },
  { key: 'Profile',       label: 'Profile', Icon: User },
];

const RECIPIENT_TABS = [
  { key: 'RequesterDashboard', label: 'Home',    Icon: Home },
  { key: 'Request',            label: 'Requests', Icon: FileText },
  { key: 'Donate',             label: 'Donor',   Icon: HandHeart },
  { key: 'BloodBank',          label: 'Banks',   Icon: Building2 },
  { key: 'Profile',            label: 'Profile', Icon: User },
];

export const BottomNavigation: React.FC<BottomNavigationProps> = ({
  activeTab,
  setActiveTab,
  safeAreaInsets,
  isLoggedIn = false,
  user,
  navigation,
}) => {
  const { isLightTheme } = useAppTheme();
  let visibleTabs = PUBLIC_TABS;
  if (isLoggedIn && user) {
    const isDonor = user.role === 'donor' || user.isDonor === true;
    const isRecipient = user.role === 'recipient' || user.role === 'requester' || user.isRecipient === true || user.isRequester === true;
    if (isDonor) {
      visibleTabs = DONOR_TABS;
    } else if (isRecipient) {
      visibleTabs = RECIPIENT_TABS;
    }
  }

  return (
    <View style={styles.navContainer}>
      <View style={[styles.bottomNavigation, isLightTheme && styles.bottomNavigationLight, { height: 64 + Math.max(safeAreaInsets.bottom, 12), paddingBottom: Math.max(safeAreaInsets.bottom, 12) }]}>
        {visibleTabs.map(({ key, label, Icon }) => {
          const isActive = activeTab === key || (key === 'Home' && activeTab === 'Dashboard');
          const iconColor = isActive ? '#E50914' : isLightTheme ? '#475569' : '#B8B8B8';

          const handleTabPress = () => {
            setActiveTab(key);
            if (key === 'Donate' && navigation) {
              navigation.navigate('Donate');
            }
          };

          if (key === 'Donate') {
            return (
              <View key={key} style={styles.floatingButtonContainer}>
                <View style={[styles.floatingButtonOuter, isLightTheme && styles.floatingButtonOuterLight]}>
                  <TouchableOpacity
                    onPress={handleTabPress}
                    activeOpacity={0.85}
                    style={styles.floatingButton}
                  >
                    <LinearGradient
                      colors={['#FF4D4D', '#E50914', '#7A0000']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.floatingButtonInner}
                    >
                      <HandHeart size={28} color="#FFFFFF" fill="rgba(255,255,255,0.15)" />
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
                <Text style={[styles.navTabText, isLightTheme && styles.navTabTextLight, isActive && styles.navTabTextActive, { marginTop: 36 }]}>
                  {label}
                </Text>
              </View>
            );
          }

          return (
            <TouchableOpacity
              key={key}
              style={styles.navTab}
              onPress={handleTabPress}
              activeOpacity={0.7}
            >
              <Icon size={24} color={iconColor} />
              <Text style={[styles.navTabText, isLightTheme && styles.navTabTextLight, isActive && styles.navTabTextActive]}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  navContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'transparent',
  },
  bottomNavigation: {
    backgroundColor: 'rgba(5,5,5,0.96)',
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.8,
    shadowRadius: 16,
    elevation: 20,
  },
  bottomNavigationLight: {
    backgroundColor: '#FFFFFF',
    borderTopColor: 'rgba(15,23,42,0.10)',
    shadowColor: '#94A3B8',
    shadowOpacity: 0.28,
  },
  navTab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: 64,
    paddingBottom: 6,
  },
  floatingButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    padding: 3,
    backgroundColor: 'rgba(229, 9, 20, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    shadowColor: '#E50914',
    shadowOpacity: 0.85,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },

  floatingButtonInner: {
    flex: 1,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    overflow: 'hidden',
  },

  floatingIconRing: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },

  floatingButtonText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  floatingButtonContainer: {
    flex: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
    height: 64,
  },
  floatingButtonOuter: {
    position: 'absolute',
    top: -32,
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(5,5,5,0.98)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  floatingButtonOuterLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(15,23,42,0.08)',
  },
  navTabText: {
    fontSize: 10,
    fontWeight: '500',
    color: '#B8B8B8',
    marginTop: 6,
  },
  navTabTextLight: {
    color: '#475569',
  },
  navTabTextActive: {
    color: '#E50914',
    fontWeight: '700',
  },
});
