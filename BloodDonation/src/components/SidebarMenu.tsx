import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ScrollView,
  Share,
  Alert,
  Image,
} from 'react-native';
import {
  X,
  Home,
  User,
  Droplet,
  Calendar,
  Building2,
  Share2,
  Info,
  LogOut,
  Moon,
  Sun,
  Shield,
  Activity,
  Mail,
} from 'lucide-react-native';
import { useAppTheme } from './ThemeContext';
import { COLORS } from './Colors';

interface SidebarMenuProps {
  visible: boolean;
  onClose: () => void;
  user: any;
  token: string | null;
  setActiveTab: (tab: string) => void;
  handleLogout: () => Promise<void>;
}

export const SidebarMenu: React.FC<SidebarMenuProps> = ({
  visible,
  onClose,
  user,
  token,
  setActiveTab,
  handleLogout,
}) => {
  const { isLightTheme, toggleTheme } = useAppTheme();

  const handleShareApp = async () => {
    try {
      await Share.share({
        message: 'Download the Blood Donation App and start saving lives today! Join us in making a difference: https://raktdaan.online',
      });
    } catch (error) {
      console.log('Error sharing:', error);
    }
  };

  const handleMenuItemPress = (tabName: string) => {
    setActiveTab(tabName);
    onClose();
  };

  const handleLogoutPress = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            onClose();
            await handleLogout();
          },
        },
      ]
    );
  };

  const getRootTabName = () => {
    if (!token || !user) return 'Home';
    const isDonor = user.role === 'donor' || user.isDonor === true;
    const isRecipient =
      user.role === 'recipient' ||
      user.role === 'requester' ||
      user.isRecipient === true ||
      user.isRequester === true;
    if (isDonor) return 'Dashboard';
    if (isRecipient) return 'RequesterDashboard';
    return 'Home';
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        {/* Transparent touchable area to close sidebar when tapping outside */}
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={styles.outsideTouchArea} />
        </TouchableWithoutFeedback>

        {/* Sidebar Container */}
        <View style={[styles.sidebarContainer, isLightTheme ? styles.sidebarLight : styles.sidebarDark]}>
          
          {/* Header Profile Section */}
          <View style={[styles.profileSection, isLightTheme ? styles.profileSectionLight : styles.profileSectionDark]}>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <X size={24} color={isLightTheme ? '#1F2937' : '#F3F4F6'} />
            </TouchableOpacity>

            <View style={styles.profileInfoContainer}>
              <View style={[styles.avatarCircle, { borderColor: isLightTheme ? '#F3F4F6' : COLORS.primary }]}>
                {user?.profileImage || user?.avatar || user?.photo ? (
                  <Image
                    source={{ uri: user.profileImage || user.avatar || user.photo }}
                    style={styles.avatarImage}
                  />
                ) : (
                  <Text style={styles.avatarInitial}>
                    {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </Text>
                )}
              </View>

              <View style={styles.profileTextContainer}>
                <Text style={[styles.userName, isLightTheme ? styles.textDark : styles.textLight]} numberOfLines={1}>
                  {user?.name || 'Guest User'}
                </Text>
                <Text style={styles.userPhone} numberOfLines={1}>
                  {user?.mobile || 'No Phone Registered'}
                </Text>
                {Boolean(user?.role) && (
                  <View style={styles.roleTag}>
                    <Text style={styles.roleTagText}>{user.role.toUpperCase()}</Text>
                  </View>
                )}
              </View>
            </View>
          </View>

          {/* Navigation Items */}
          <ScrollView contentContainerStyle={styles.menuItemsList} showsVerticalScrollIndicator={false}>
            
            <Text style={styles.sectionHeader}>NAVIGATION</Text>
            
            <TouchableOpacity style={styles.menuItem} onPress={() => handleMenuItemPress(getRootTabName())}>
              <Home size={20} color={COLORS.primary} style={styles.menuIcon} />
              <Text style={[styles.menuItemText, isLightTheme ? styles.textDark : styles.textLight]}>
                Home Dashboard
              </Text>
            </TouchableOpacity>

            {Boolean(token) && (
              <>
                <TouchableOpacity style={styles.menuItem} onPress={() => handleMenuItemPress('Profile')}>
                  <User size={20} color={COLORS.primary} style={styles.menuIcon} />
                  <Text style={[styles.menuItemText, isLightTheme ? styles.textDark : styles.textLight]}>
                    My Profile
                  </Text>
                </TouchableOpacity>

                {(user?.role === 'donor' || user?.isDonor) && (
                  <TouchableOpacity style={styles.menuItem} onPress={() => handleMenuItemPress('HealthDetails')}>
                    <Activity size={20} color={COLORS.primary} style={styles.menuIcon} />
                    <Text style={[styles.menuItemText, isLightTheme ? styles.textDark : styles.textLight]}>
                      Health Tracker
                    </Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity style={styles.menuItem} onPress={() => handleMenuItemPress('BloodBank')}>
                  <Building2 size={20} color={COLORS.primary} style={styles.menuIcon} />
                  <Text style={[styles.menuItemText, isLightTheme ? styles.textDark : styles.textLight]}>
                    Blood Banks
                  </Text>
                </TouchableOpacity>
              </>
            )}

            <TouchableOpacity style={styles.menuItem} onPress={() => handleMenuItemPress('Camps')}>
              <Calendar size={20} color={COLORS.primary} style={styles.menuIcon} />
              <Text style={[styles.menuItemText, isLightTheme ? styles.textDark : styles.textLight]}>
                Donation Camps
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={() => handleMenuItemPress('HealthDetails')}>
              <Activity size={20} color={COLORS.primary} style={styles.menuIcon} />
              <Text style={[styles.menuItemText, isLightTheme ? styles.textDark : styles.textLight]}>
                Health Tracker & AI
              </Text>
            </TouchableOpacity>

            <View style={[styles.divider, isLightTheme ? styles.dividerLight : styles.dividerDark]} />
            
            <Text style={styles.sectionHeader}>PREFERENCES & INFO</Text>

            {/* Theme Toggle Button */}
            <TouchableOpacity style={styles.menuItem} onPress={toggleTheme}>
              {isLightTheme ? (
                <>
                  <Moon size={20} color="#6B7280" style={styles.menuIcon} />
                  <Text style={[styles.menuItemText, styles.textDark]}>Dark Mode</Text>
                </>
              ) : (
                <>
                  <Sun size={20} color="#FBBF24" style={styles.menuIcon} />
                  <Text style={[styles.menuItemText, styles.textLight]}>Light Mode</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={handleShareApp}>
              <Share2 size={20} color="#10B981" style={styles.menuIcon} />
              <Text style={[styles.menuItemText, isLightTheme ? styles.textDark : styles.textLight]}>
                Share App
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={() => handleMenuItemPress('AboutUs')}>
              <Info size={20} color="#3B82F6" style={styles.menuIcon} />
              <Text style={[styles.menuItemText, isLightTheme ? styles.textDark : styles.textLight]}>
                About Us
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={() => handleMenuItemPress('ContactUs')}>
              <Mail size={20} color="#8B5CF6" style={styles.menuIcon} />
              <Text style={[styles.menuItemText, isLightTheme ? styles.textDark : styles.textLight]}>
                Contact Us
              </Text>
            </TouchableOpacity>

            {Boolean(token) && (
              <>
                <View style={[styles.divider, isLightTheme ? styles.dividerLight : styles.dividerDark]} />
                <TouchableOpacity style={[styles.menuItem, styles.logoutItem]} onPress={handleLogoutPress}>
                  <LogOut size={20} color="#EF4444" style={styles.menuIcon} />
                  <Text style={styles.logoutText}>Sign Out</Text>
                </TouchableOpacity>
              </>
            )}
          </ScrollView>

          {/* Footer Info */}
          <View style={styles.footerSection}>
            <Text style={styles.footerText}>Raktdaan Online App</Text>
            <Text style={styles.footerSubtext}>Version 1.0.1 • Save Lives</Text>
          </View>

        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
  },
  outsideTouchArea: {
    flex: 1,
  },
  sidebarContainer: {
    width: '80%',
    height: '100%',
    shadowColor: '#000',
    shadowOffset: { width: -4, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 24,
    borderTopLeftRadius: 24,
    borderBottomLeftRadius: 24,
    overflow: 'hidden',
  },
  sidebarLight: {
    backgroundColor: '#FFFFFF',
  },
  sidebarDark: {
    backgroundColor: '#0F0304',
  },
  profileSection: {
    paddingHorizontal: 24,
    paddingTop: 48,
    paddingBottom: 24,
    borderBottomLeftRadius: 24,
  },
  profileSectionLight: {
    backgroundColor: '#F9FAFB',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  profileSectionDark: {
    backgroundColor: 'rgba(229, 9, 20, 0.08)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  closeBtn: {
    alignSelf: 'flex-end',
    padding: 4,
    marginBottom: 12,
  },
  profileInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    backgroundColor: '#E50914',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarInitial: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: '900',
  },
  profileTextContainer: {
    flex: 1,
  },
  userName: {
    fontSize: 19,
    fontWeight: '800',
    marginBottom: 2,
  },
  userPhone: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 6,
  },
  roleTag: {
    alignSelf: 'flex-start',
    backgroundColor: '#E50914',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  roleTagText: {
    color: '#FFF',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  menuItemsList: {
    padding: 24,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
    color: '#9CA3AF',
    marginBottom: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    marginBottom: 4,
    borderRadius: 12,
  },
  menuIcon: {
    marginRight: 16,
  },
  menuItemText: {
    fontSize: 15,
    fontWeight: '600',
  },
  textLight: {
    color: '#E5E7EB',
  },
  textDark: {
    color: '#1F2937',
  },
  divider: {
    height: 1,
    marginVertical: 20,
  },
  dividerLight: {
    backgroundColor: '#F3F4F6',
  },
  dividerDark: {
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  logoutItem: {
    marginTop: 8,
  },
  logoutText: {
    color: '#EF4444',
    fontSize: 15,
    fontWeight: '700',
  },
  footerSection: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.04)',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  footerText: {
    color: '#9CA3AF',
    fontSize: 11,
    fontWeight: '700',
  },
  footerSubtext: {
    color: '#6B7280',
    fontSize: 10,
    marginTop: 2,
  },
});
