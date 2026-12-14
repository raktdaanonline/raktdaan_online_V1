import React, { useRef, useEffect } from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Animated,
  Image,
  Alert,
} from 'react-native';
import { authApi } from '../services/api';
import { 
  Droplet, 
  ArrowRight, 
  CheckCircle2,
  Heart,
  ShieldCheck,
  MapPin,
  CalendarDays,
  Award,
  Activity,
  User,
  HeartPulse
} from 'lucide-react-native';
import { COLORS } from './Colors';
import { PageBackground } from './PageBackground';
import { useAppTheme } from './ThemeContext';
import { useKeyboardBottomPadding } from '../hooks/useKeyboardBottomPadding';

const BLOOD_GROUPS = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

interface DonateTabProps {
  token: string | null;
  setActiveTab: (tab: string) => void;
  authName: string;
  setAuthName: (val: string) => void;
  authMobile: string;
  setAuthMobile: (val: string) => void;
  authBloodGroup: string;
  setAuthBloodGroup: (val: string) => void;
  authCity: string;
  setAuthCity: (val: string) => void;
  authLoading: boolean;
  handleAuthSubmit: () => void;
  setAuthMode: (mode: 'login' | 'register') => void;
  user?: any;
  setUser?: (user: any) => void;
}

export const DonateTab: React.FC<DonateTabProps> = ({
  token,
  setActiveTab,
  authName, setAuthName,
  authMobile, setAuthMobile,
  authBloodGroup, setAuthBloodGroup,
  authCity, setAuthCity,
  authLoading, handleAuthSubmit,
  setAuthMode,
  user,
  setUser,
}) => {
  const { isLightTheme } = useAppTheme();
  const keyboardPadding = useKeyboardBottomPadding();
  const [converting, setConverting] = React.useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Ensure we are in register mode when on this tab
    setAuthMode('register');
    
    fadeAnim.setValue(0);
    slideAnim.setValue(30);
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, friction: 8, tension: 40, useNativeDriver: true }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.05, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true })
      ])
    ).start();
  }, []);

  const handleConvertToDonor = async () => {
    if (!authCity || !authBloodGroup) {
      Alert.alert('Validation Error', 'Please fill in city and blood group to become a donor.');
      return;
    }
    setConverting(true);
    try {
      const payload = {
        city: authCity,
        bloodGroup: authBloodGroup,
      };
      const result = await authApi.convertToDonor(token!, payload);
      if (result.success) {
        Alert.alert('✅ Congratulations!', 'You are now registered as a donor!');
        if (setUser) {
          setUser(result.user || { ...user, role: 'donor', isDonor: true, bloodGroup: authBloodGroup, city: authCity });
        }
        setActiveTab('Dashboard');
        // A full refresh or context update would normally happen here, 
        // but App.tsx handles fetchUser() when activeTab changes usually, or user can pull to refresh.
      } else {
        Alert.alert('Error', result.message || 'Could not upgrade account.');
      }
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to connect.');
    } finally {
      setConverting(false);
    }
  };

  const isDonor = user?.role === 'donor' || user?.isDonor;
  const isRequester = user?.role === 'recipient' || user?.role === 'requester' || user?.isRecipient || user?.isRequester;
  const lightText = isLightTheme && styles.textDark;
  const mutedText = isLightTheme && styles.textMutedLight;
  const lightCard = isLightTheme && styles.cardLight;
  const lightInput = isLightTheme && styles.inputLight;

  if (token && isDonor) {
    const userData = {
      name: user?.name || authName || "Donor",
      bloodGroup: user?.bloodGroup || authBloodGroup || "N/A",
      city: user?.city || authCity || "Unknown",
      lastDonationDate: user?.donationHistory?.length > 0 
        ? new Date(user.donationHistory[user.donationHistory.length - 1].date).toLocaleDateString() 
        : "Never",
      nextEligibleDate: user?.nextEligibleDate 
        ? new Date(user.nextEligibleDate).toLocaleDateString() 
        : "Eligible now",
      totalDonations: user?.totalDonations || 0,
      livesSaved: (user?.totalDonations || 0) * 3,
      certificatesCount: Math.floor((user?.totalDonations || 0) / 3),
      avatar: user?.profileImage || user?.avatar || user?.photo || "https://randomuser.me/api/portraits/men/32.jpg"
    };

    return (
      <PageBackground variant="profile">
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.donorScrollContent}>
          
          {/* Top Hero Card */}
          <View style={[styles.heroCard, lightCard]}>
            <View style={styles.avatarContainer}>
              <Image source={{ uri: userData.avatar }} style={styles.avatar} />
              <View style={styles.verifiedBadge}>
                <ShieldCheck size={14} color="#FFF" fill="#34D399" />
              </View>
            </View>
            
            <Text style={[styles.heroTitle, lightText]}>You're Already a Hero!</Text>
            <Text style={[styles.heroSubtitle, mutedText]}>
              You are successfully registered as a verified blood donor.
            </Text>

            {/* Donor Identity Info */}
            <View style={styles.identityInfoRow}>
              <View style={[styles.infoPill, isLightTheme && styles.pillLight]}>
                <User size={14} color="#9CA3AF" />
                <Text style={[styles.infoPillText, lightText]}>{userData.name}</Text>
              </View>
              <View style={[styles.infoPill, isLightTheme && styles.pillLight]}>
                <Droplet size={14} color="#E50914" fill="#E50914" />
                <Text style={[styles.infoPillText, { color: '#E50914', fontWeight: 'bold' }]}>{userData.bloodGroup}</Text>
              </View>
            </View>
            <View style={styles.identityInfoRow}>
              <View style={[styles.infoPill, isLightTheme && styles.pillLight]}>
                <MapPin size={14} color="#9CA3AF" />
                <Text style={[styles.infoPillText, lightText]}>{userData.city}</Text>
              </View>
              <View style={[styles.infoPill, isLightTheme && styles.pillLight]}>
                <CalendarDays size={14} color="#9CA3AF" />
                <Text style={[styles.infoPillText, lightText]}>{userData.lastDonationDate}</Text>
              </View>
            </View>
          </View>

          {/* Impact Stats Section */}
          <View style={styles.statsContainer}>
            <View style={[styles.statCard, lightCard]}>
              <Activity size={24} color="#E50914" />
              <Text style={[styles.statNumber, lightText]}>{userData.totalDonations}</Text>
              <Text style={[styles.statLabel, mutedText]}>Donations</Text>
            </View>
            <View style={[styles.statCard, lightCard]}>
              <HeartPulse size={24} color="#E50914" />
              <Text style={[styles.statNumber, lightText]}>{userData.livesSaved}</Text>
              <Text style={[styles.statLabel, mutedText]}>Lives Saved</Text>
            </View>
            <View style={[styles.statCard, lightCard]}>
              <Award size={24} color="#E50914" />
              <Text style={[styles.statNumber, lightText]}>{userData.certificatesCount}</Text>
              <Text style={[styles.statLabel, mutedText]}>Awards</Text>
            </View>
          </View>

          {/* Optional Donation Eligibility Card */}
          <View style={[styles.eligibilityCard, lightCard]}>
            <View style={styles.eligibilityHeader}>
              <Text style={[styles.eligibilityTitle, lightText]}>Donation Eligibility</Text>
              <Text style={styles.eligibilityValue}>Next in {userData.nextEligibleDate}</Text>
            </View>
            <View style={[styles.progressBarBg, isLightTheme && styles.progressBarBgLight]}>
              <View style={[styles.progressBarFill, { width: '75%' }]} />
            </View>
            <Text style={[styles.eligibilityDesc, mutedText]}>You are recovering well. Eat healthy iron-rich foods.</Text>
          </View>

          {/* Motivational Banner */}
          <View style={styles.motivationalBanner}>
            <Heart size={20} color="#FFF" fill="rgba(255,255,255,0.3)" style={styles.bannerIcon} />
            <Text style={styles.bannerText}>
              Every drop you donate can give someone a second chance at life.
            </Text>
          </View>

          {/* Next Step Section */}
          <View style={styles.nextStepContainer}>
            <Text style={[styles.sectionTitle, lightText]}>What would you like to do next?</Text>
            
            <View style={styles.actionGrid}>
              <TouchableOpacity style={[styles.actionCard, lightCard]} onPress={() => setActiveTab('Dashboard')} activeOpacity={0.7}>
                <Activity size={20} color="#E50914" />
                <Text style={[styles.actionCardText, lightText]}>Dashboard</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionCard, lightCard]} onPress={() => { /* TODO */ }} activeOpacity={0.7}>
                <Droplet size={20} color="#E50914" />
                <Text style={[styles.actionCardText, lightText]}>My Donations</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionCard, lightCard]} onPress={() => { /* TODO */ }} activeOpacity={0.7}>
                <HeartPulse size={20} color="#E50914" />
                <Text style={[styles.actionCardText, lightText]}>Health</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionCard, lightCard]} onPress={() => { /* TODO */ }} activeOpacity={0.7}>
                <Award size={20} color="#E50914" />
                <Text style={[styles.actionCardText, lightText]}>Certificates</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Primary Button */}
          <TouchableOpacity onPress={() => setActiveTab('Dashboard')} style={styles.primaryDashboardButton} activeOpacity={0.8}>
            <Text style={styles.primaryDashboardButtonText}>Go to Dashboard</Text>
            <ArrowRight size={20} color="#FFF" />
          </TouchableOpacity>

        </ScrollView>
      </PageBackground>
    );
  }

  if (token && isRequester) {
    return (
      <PageBackground variant="profile">
        <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 120 + keyboardPadding }]}
      >
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
            <Text style={[styles.pageTitle, lightText]}>Become a Donor</Text>
            <Text style={[styles.pageSubtitle, mutedText]}>Upgrade your account to start saving lives.</Text>
          </Animated.View>

          <Animated.View style={[styles.formCard, lightCard, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <Text style={[styles.formLabel, mutedText]}>City / Location</Text>
            <TextInput
              style={[styles.input, lightInput, lightText]}
              placeholder="Mumbai, Delhi, Pune..."
              placeholderTextColor={isLightTheme ? '#8B98AA' : '#4B5563'}
              value={authCity}
              onChangeText={setAuthCity}
            />

            <Text style={[styles.formLabel, mutedText]}>Blood Group</Text>
            <View style={styles.bgGrid}>
              {BLOOD_GROUPS.map((bg) => (
                <TouchableOpacity
                  key={bg}
                  onPress={() => setAuthBloodGroup(bg)}
                  style={[styles.bgChip, isLightTheme && styles.bgChipLight, authBloodGroup === bg && styles.bgChipSelected]}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.bgChipText, mutedText, authBloodGroup === bg && styles.bgChipTextSelected]}>
                    {bg}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Animated.View style={{ transform: [{ scale: pulseAnim }], marginTop: 10 }}>
              <TouchableOpacity
                style={[styles.submitButton, converting && styles.submitButtonDisabled]}
                onPress={handleConvertToDonor}
                disabled={converting}
                activeOpacity={0.8}
              >
                {converting ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <>
                    <Droplet size={18} color="#FFF" fill="#FFF" />
                    <Text style={styles.submitButtonText}>Upgrade to Donor</Text>
                  </>
                )}
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>
        </ScrollView>
      </PageBackground>
    );
  }

  return (
    <PageBackground variant="profile">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 120 + keyboardPadding }]}
      >
        
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
          <Text style={[styles.pageTitle, lightText]}>Become a Donor</Text>
          <Text style={[styles.pageSubtitle, mutedText]}>Register today and start saving lives in your community.</Text>
        </Animated.View>

        <Animated.View style={[styles.formCard, lightCard, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <Text style={[styles.formLabel, mutedText]}>Full Name</Text>
          <TextInput
            style={[styles.input, lightInput, lightText]}
            placeholder="John Doe"
            placeholderTextColor={isLightTheme ? '#8B98AA' : '#4B5563'}
            value={authName}
            onChangeText={setAuthName}
          />

          <Text style={[styles.formLabel, mutedText]}>Mobile Number</Text>
          <TextInput
            style={[styles.input, lightInput, lightText]}
            placeholder="Enter 10-digit number"
            placeholderTextColor={isLightTheme ? '#8B98AA' : '#4B5563'}
            keyboardType="phone-pad"
            maxLength={10}
            value={authMobile}
            onChangeText={(val) => setAuthMobile(val.replace(/\D/g, '').slice(0, 10))}
          />

          <Text style={[styles.formLabel, mutedText]}>City / Location</Text>
          <TextInput
            style={[styles.input, lightInput, lightText]}
            placeholder="Mumbai, Delhi, Pune..."
            placeholderTextColor={isLightTheme ? '#8B98AA' : '#4B5563'}
            value={authCity}
            onChangeText={setAuthCity}
          />

          <Text style={[styles.formLabel, mutedText]}>Blood Group</Text>
          <View style={styles.bgGrid}>
            {BLOOD_GROUPS.map((bg) => (
              <TouchableOpacity
                key={bg}
                onPress={() => setAuthBloodGroup(bg)}
                style={[styles.bgChip, isLightTheme && styles.bgChipLight, authBloodGroup === bg && styles.bgChipSelected]}
                activeOpacity={0.7}
              >
                <Text style={[styles.bgChipText, mutedText, authBloodGroup === bg && styles.bgChipTextSelected]}>
                  {bg}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Animated.View style={{ transform: [{ scale: pulseAnim }], marginTop: 10 }}>
            <TouchableOpacity
              style={[styles.submitButton, authLoading && styles.submitButtonDisabled]}
              onPress={handleAuthSubmit}
              disabled={authLoading}
              activeOpacity={0.8}
            >
              {authLoading ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <>
                  <Droplet size={18} color="#FFF" fill="#FFF" />
                  <Text style={styles.submitButtonText}>Register to Donate</Text>
                </>
              )}
            </TouchableOpacity>
          </Animated.View>
          
          <View style={styles.footerRow}>
            <Text style={[styles.footerText, mutedText]}>Already a donor?</Text>
            <TouchableOpacity onPress={() => { setAuthMode('login'); setActiveTab('Profile'); }}>
              <Text style={styles.footerLink}> Sign In</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </ScrollView>
    </PageBackground>
  );
};

const styles = StyleSheet.create({
  donorScrollContent: {
    padding: 20,
    paddingTop: 40,
    paddingBottom: 120,
  },
  heroCard: {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#E50914',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 2,
    borderColor: '#E50914',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#34D399',
    borderRadius: 12,
    padding: 2,
    borderWidth: 2,
    borderColor: 'rgba(0,0,0,0.35)',
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  identityInfoRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 10,
    flexWrap: 'wrap',
  },
  infoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  infoPillText: {
    color: '#D1D5DB',
    fontSize: 13,
    fontWeight: '500',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFF',
    marginTop: 8,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '600',
  },
  eligibilityCard: {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    marginBottom: 20,
  },
  eligibilityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  eligibilityTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFF',
  },
  eligibilityValue: {
    fontSize: 13,
    color: '#34D399',
    fontWeight: 'bold',
  },
  progressBarBg: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 3,
    marginBottom: 10,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#E50914',
    borderRadius: 3,
  },
  eligibilityDesc: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  motivationalBanner: {
    backgroundColor: '#7A0000', // Solid red fallback if no gradient
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#E50914',
  },
  bannerIcon: {
    marginRight: 12,
  },
  bannerText: {
    flex: 1,
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  nextStepContainer: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 16,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionCard: {
    width: '48%',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  actionCardText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  primaryDashboardButton: {
    backgroundColor: '#E50914',
    height: 52,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryDashboardButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  scrollContent: {
    padding: 20,
    paddingTop: 40,
    paddingBottom: 120,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: -0.5,
  },
  pageSubtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 6,
    marginBottom: 28,
    lineHeight: 20,
  },
  formCard: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    shadowColor: '#E50914',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  formLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#9CA3AF',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#FFF',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  bgGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  bgChip: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.04)',
    minWidth: 55,
    alignItems: 'center',
    flexGrow: 1,
  },
  bgChipSelected: {
    backgroundColor: '#E50914',
    borderColor: '#E50914',
  },
  bgChipText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#9CA3AF',
  },
  bgChipTextSelected: {
    color: '#FFF',
  },
  submitButton: {
    backgroundColor: '#E50914',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  submitButtonDisabled: { opacity: 0.6 },
  submitButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  footerText: {
    color: '#9CA3AF',
    fontSize: 14,
  },
  footerLink: {
    color: '#E50914',
    fontSize: 14,
    fontWeight: 'bold',
  },
  cardLight: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderColor: 'rgba(229,9,20,0.16)',
    shadowColor: '#E50914',
    shadowOpacity: 0.08,
  },
  pillLight: {
    backgroundColor: 'rgba(229,9,20,0.05)',
    borderColor: 'rgba(229,9,20,0.12)',
  },
  inputLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
  },
  bgChipLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
  },
  progressBarBgLight: {
    backgroundColor: '#E5E7EB',
  },
  textDark: {
    color: '#111827',
  },
  textMutedLight: {
    color: '#667085',
  },
});
