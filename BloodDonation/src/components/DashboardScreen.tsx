import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
  Dimensions,
  TouchableOpacity,
  SafeAreaView,
  RefreshControl,
  Image,
  Switch,
  Modal
} from 'react-native';
import {
  Bell,
  HeartPulse,
  Droplet,
  Calendar,
  MapPin,
  Clock,
  Activity,
  Award,
  Shield,
  Search,
  FileText,
  CheckCircle,
  ActivitySquare,
  History,
  ChevronRight,
  User,
  Menu,
  Quote,
  HandHeart,
  Building2,
  Users,
  ClipboardList,
  AlertTriangle,
  Siren,
} from 'lucide-react-native';
import LinearGradient from 'react-native-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PageBackground } from './PageBackground';
import { useAppTheme } from './ThemeContext';
import { fallbackImpactGallery } from './DummyGallery';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

// --- Dummy Data Fallbacks ---
const dummyUser = {
  name: 'Rahul Verma',
  bloodGroup: 'B+',
  city: 'Delhi, India',
  isActive: true,
  lastDonation: '45 days ago',
  nextEligibleDays: '15 days left',
  totalDonations: 12,
  livesSaved: 36,
  rewardsPoints: 850,
  pendingRequests: 4,
  acceptedRequests: 7,
  certificates: 5,
};

const dummyRequests = [
  {
    id: '1',
    patientName: 'Rahul Verma',
    bloodGroup: 'B+',
    hospital: 'City Hospital, Delhi',
    distance: '2.5 km away',
    requiredIn: '2 hours',
    status: 'Urgent',
  },
  {
    id: '2',
    patientName: 'Priya Sharma',
    bloodGroup: 'O-',
    hospital: 'Max Hospital, Delhi',
    distance: '3.8 km away',
    requiredIn: '5 hours',
    status: 'Pending',
  },
  {
    id: '3',
    patientName: 'Amit Kumar',
    bloodGroup: 'A+',
    hospital: 'Fortis Hospital, Delhi',
    distance: '6.2 km away',
    requiredIn: '1 day',
    status: 'Accepted',
  },
];

const quickActions = [
  { id: '1', title: 'Request Blood', icon: Droplet, routeName: 'RequestBlood' },
  { id: '2', title: 'Find Donors', icon: Users, routeName: 'FindDonors' },
  { id: '3', title: 'Nearby Blood Camps', icon: Calendar, routeName: 'Camps' },
  { id: '4', title: 'My Donations', icon: FileText, routeName: 'MyDonations' },
  { id: '5', title: 'Health Details', icon: HeartPulse, routeName: 'HealthDetails' },
  { id: '6', title: 'My Certificates', icon: Award, routeName: 'Certificates' },
  { id: '7', title: 'My Own Requests', icon: ClipboardList, routeName: 'MyOwnRequests' },
  { id: '8', title: 'Donation History', icon: History, routeName: 'History' },
];

export const DashboardScreen = ({ user, myRequests, camps, gallery, onRefresh: parentOnRefresh, navigation, onMenuPress }: any) => {
  const { isLightTheme } = useAppTheme();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const isCompactLayout = width < 390;

  const activeUser = user || dummyUser;
  const activeRequests = myRequests && myRequests.length > 0 ? myRequests : dummyRequests;
  const upcomingCamp = camps && camps.length > 0 ? camps[0] : null;

  const [isActive, setIsActive] = useState(activeUser.isActive ?? true);
  const [dismissedBanners, setDismissedBanners] = useState<string[]>([]);
  const [myRegisteredCamps, setMyRegisteredCamps] = useState<any[]>([]);
  const [selectedRegCampDetails, setSelectedRegCampDetails] = useState<any | null>(null);
  const lightText = isLightTheme && styles.textDark;
  const mutedText = isLightTheme && styles.textMutedLight;
  const lightCard = isLightTheme && styles.cardLight;
  const urgentRequest = activeRequests.find((req: any) => {
    const status = String(req.status || '').toLowerCase();
    const urgency = String(req.urgency || req.priority || '').toLowerCase();
    return status.includes('urgent') || urgency.includes('urgent') || urgency.includes('emergency');
  }) || activeRequests[0] || null;
  const heroBloodGroup = urgentRequest?.bloodGroup || activeUser.bloodGroup || 'N/A';
  const heroHospital = urgentRequest?.hospital || urgentRequest?.hospitalName || urgentRequest?.medicalCenter || 'Nearby hospital';
  const heroCity = urgentRequest?.city || urgentRequest?.location || '';
  const heroLocation = [heroHospital, heroCity].filter(Boolean).join(', ');
  const heroDistance = urgentRequest?.distance || (urgentRequest?.distanceKm ? `${urgentRequest.distanceKm} km away` : 'Nearby');
  const heroRequiredIn = urgentRequest?.requiredIn || urgentRequest?.neededIn || urgentRequest?.requiredTime || urgentRequest?.timeLeft || 'ASAP';
  const donorLocation = activeUser.city || activeUser.location || 'Location not set';
  const lastDonationLabel = (() => {
    const d = activeUser.lastDonationDate || activeUser.lastDonation;
    if (!d) return 'Not set';
    const date = new Date(d);
    if (isNaN(date.getTime())) return String(d);
    const days = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
    return days === 0 ? 'Today' : `${days} days ago`;
  })();
  const nextEligibleLabel = (() => {
    const next = activeUser.nextEligibleDate;
    if (next) {
      const daysLeft = Math.ceil((new Date(next).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      return daysLeft <= 0 ? 'Available now' : `${daysLeft} days left`;
    }
    if (activeUser.nextEligibleDays) return String(activeUser.nextEligibleDays);
    return 'N/A';
  })();

  useEffect(() => {
    AsyncStorage.getItem('dismissedBanners').then(data => {
      if (data) setDismissedBanners(JSON.parse(data));
    });
    fetchMyRegistrations();
  }, []);

  const fetchMyRegistrations = async () => {
    try {
      const data = await AsyncStorage.getItem('myCampRegistrations');
      if (data) setMyRegisteredCamps(JSON.parse(data));
    } catch (e) {
      console.error(e);
    }
  };

  const dismissBanner = async (id: string) => {
    const updated = [...dismissedBanners, id];
    setDismissedBanners(updated);
    await AsyncStorage.setItem('dismissedBanners', JSON.stringify(updated));
  };

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideDownAnim = useRef(new Animated.Value(-50)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  // Staggered animated values
  const statsAnims = useRef([...Array(6)].map(() => new Animated.Value(0))).current;
  const quickActionsAnims = useRef([...Array(8)].map(() => new Animated.Value(0))).current;
  const requestsAnims = useRef([...Array(3)].map(() => new Animated.Value(0))).current;

  useEffect(() => {
    startEntranceAnimations();
  }, []);

  const startEntranceAnimations = () => {
    Animated.parallel([
      Animated.timing(slideDownAnim, { toValue: 0, duration: 800, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.timing(progressAnim, { toValue: 0.6, duration: 1500, delay: 500, useNativeDriver: false }),
    ]).start();

    Animated.stagger(100, statsAnims.map(anim => Animated.spring(anim, { toValue: 1, friction: 6, tension: 50, useNativeDriver: true }))).start();
    Animated.stagger(50, quickActionsAnims.map(anim => Animated.spring(anim, { toValue: 1, friction: 6, tension: 50, useNativeDriver: true }))).start();
    Animated.stagger(150, requestsAnims.map(anim => Animated.timing(anim, { toValue: 1, duration: 500, useNativeDriver: true }))).start();
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchMyRegistrations();
    if (parentOnRefresh) await parentOnRefresh();
    setTimeout(() => setRefreshing(false), 2000);
  };

  const StatCard = ({ title, value, subtitle, icon: Icon, index }: any) => (
    <Animated.View style={[styles.statCard, isLightTheme && styles.statCardLight, { opacity: statsAnims[index], transform: [{ scale: statsAnims[index] }] }]}>
      <View style={styles.statIconContainer}>
        <LinearGradient colors={['#7A0000', '#FF1E2D']} style={styles.statIconGradient}>
          <Icon color="#FFF" size={21} />
        </LinearGradient>
      </View>
      <Text style={[styles.statValue, lightText]}>{value}</Text>
      <Text style={[styles.statTitle, mutedText]} numberOfLines={2}>{title}</Text>
      <Text style={[styles.statSubtitle, mutedText]} numberOfLines={1}>{subtitle}</Text>
    </Animated.View>
  );

  const notifiedRequests = useRef<Set<string>>(new Set());

  useEffect(() => {
    AsyncStorage.getItem('alertedRequests').then(data => {
      const alerted: string[] = data ? JSON.parse(data) : [];
      let updated = false;

      activeRequests.forEach((r: any) => {
        const id = r.requestId || r._id;
        if (r.status === 'accepted' && !alerted.includes(id) && !notifiedRequests.current.has(id)) {
          notifiedRequests.current.add(id);
          alerted.push(id);
          updated = true;
        }
      });

      if (updated) {
        AsyncStorage.setItem('alertedRequests', JSON.stringify(alerted));
      }
    });
  }, [activeRequests]);

  return (
    <PageBackground style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#E50914" />}
      >
        {/* --- 1. Top Header --- */}
        <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideDownAnim }] }, { paddingTop: Math.max(insets.top, 12) }]}>
          {/* <TouchableOpacity style={styles.menuBtn}>
            <Menu color="#cab4b4ff" size={30} />
          </TouchableOpacity> */}
          <View style={[styles.avatarContainer, { justifyContent: 'center', alignItems: 'center', backgroundColor: '#E50914' }]}>
            {activeUser.profileImage || activeUser.avatar || activeUser.photo ? (
              <Image
                source={{ uri: activeUser.profileImage || activeUser.avatar || activeUser.photo }}
                style={styles.avatar}
              />
            ) : (
              <Text style={styles.avatarText}>
                {activeUser.name ? activeUser.name.charAt(0).toUpperCase() : 'U'}
              </Text>
            )}
          </View>
          <View style={styles.headerTitleContainer}>
            <Text style={[styles.greeting, lightText]}>Hello, {activeUser.name ? activeUser.name.split(' ')[0] : 'Donor'} 👋</Text>
            <Text style={[styles.subtitle, mutedText]}>Ready to save lives today?</Text>
          </View>
          <TouchableOpacity style={[styles.notificationBtn, isLightTheme && styles.notificationBtnLight]}>
            <Bell color={isLightTheme ? '#111827' : '#FFF'} size={26} />
            <View style={styles.notificationBadge}>
              <Text style={styles.badgeText}>3</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity onPress={onMenuPress} style={[styles.notificationBtn, isLightTheme && styles.notificationBtnLight, { marginLeft: 10 }]}>
            <Menu color={isLightTheme ? '#111827' : '#FFF'} size={26} />
          </TouchableOpacity>
        </Animated.View>

        {/* Accepted Banner (For Donor's Own Requests) */}
        {activeRequests.filter((r: any) => r.status === 'accepted' && !dismissedBanners.includes(r.requestId || r._id)).map((req: any) => (
          <TouchableOpacity
            key={req.requestId || req._id}
            onPress={() => {
              dismissBanner(req.requestId || req._id);
              navigation?.navigate?.('MyOwnRequests');
            }}
            style={[styles.modernBanner, isLightTheme && styles.modernBannerLight]}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={isLightTheme ? ['rgba(52, 211, 153, 0.08)', 'rgba(52, 211, 153, 0.16)'] : ['rgba(16, 185, 129, 0.12)', 'rgba(5, 150, 105, 0.22)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.modernBannerGradient}
            >
              <View style={styles.modernBannerGlow} />
              <View style={styles.modernBannerIconBox}>
                <HandHeart color="#10B981" size={24} fill="rgba(16, 185, 129, 0.15)" />
              </View>
              <View style={styles.modernBannerContent}>
                <Text style={styles.modernBannerTitle}>Donor Found!</Text>
                <Text style={[styles.modernBannerText, lightText]}>Your request for {req.patientName} was accepted. Tap to view donor details.</Text>
              </View>
              <ChevronRight color="#10B981" size={20} />
            </LinearGradient>
          </TouchableOpacity>
        ))}

        {/* --- 2. Hero Urgent Blood Card --- */}
        <Animated.View style={[styles.heroWrapper, { opacity: fadeAnim }]}>
          <LinearGradient
            colors={isLightTheme ? ['#FFFFFF', '#FFF1F2', '#FEE2E2'] : ['#190204', '#5C0508', '#140101']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.heroCard, isLightTheme && styles.heroCardLight]}
          >
            <View style={[styles.heroSpark, styles.heroSparkOne]} />
            <View style={[styles.heroSpark, styles.heroSparkTwo]} />
            <View style={[styles.heroSpark, styles.heroSparkThree]} />
            <View style={[styles.heroContent, isCompactLayout && styles.heroContentCompact]}>
              <View style={styles.heroDropletStage}>
                <View style={styles.heroDropletRingOuter} />
                <View style={styles.heroDropletRing} />
                <LinearGradient colors={['#FF4652', '#B00000']} style={styles.heroIconBox}>
                  <Droplet color="#FFF" size={52} fill="rgba(255,255,255,0.12)" />
                  <Activity color="#FFF" size={30} style={styles.heroPulseIcon} />
                </LinearGradient>
              </View>
              <View style={styles.heroTextContainer}>
                <View style={styles.heroUrgentBadge}>
                  <AlertTriangle color="#FF2A35" size={16} />
                  <Text style={styles.heroUrgentText}>URGENT NEED</Text>
                </View>
                <Text style={[styles.heroTitle, lightText]} numberOfLines={2}>{heroBloodGroup} Blood Required</Text>
                <Text style={[styles.heroSubtitle, mutedText]} numberOfLines={1}>{heroLocation}</Text>
                <View style={styles.heroMetaRow}>
                  <MapPin color={isLightTheme ? '#4B5563' : '#E5E7EB'} size={16} />
                  <Text style={[styles.heroMetaText, mutedText]}>{heroDistance}</Text>
                </View>
              </View>
              <View style={[styles.heroRightRail, isCompactLayout && styles.heroRightRailCompact]}>
                <View style={[styles.heroNeedPanel, isLightTheme && styles.heroNeedPanelLight]}>
                  <Clock color={isLightTheme ? '#E50914' : '#FFF'} size={26} />
                  <View>
                    <Text style={[styles.heroNeedLabel, mutedText]}>Needed In</Text>
                    <Text style={styles.heroNeedValue}>{heroRequiredIn}</Text>
                  </View>
                </View>
                <TouchableOpacity style={styles.heroBtnWrapper} onPress={() => navigation?.navigate?.('AllRequests')} activeOpacity={0.85}>
                  <LinearGradient
                    colors={['#FF3E4A', '#D90412']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.heroBtnGradient}
                  >
                    <Text style={styles.heroBtnText}>View Requests</Text>
                    <ChevronRight color="#FFF" size={16} />
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>

            {/* Floating Emergency SOS Button at Bottom-Right */}
            <TouchableOpacity
              onPress={() => navigation?.navigate?.('EmergencyAccident')}
              activeOpacity={0.85}
              style={styles.heroEmergencyFab}
            >
              <Siren size={16} color="#FFF" />
              <Text style={styles.heroEmergencyFabText}>Emergency</Text>
            </TouchableOpacity>
          </LinearGradient>
        </Animated.View>

        {/* --- 3. Your Status Card --- */}
        <Animated.View style={[styles.statusCard, isLightTheme && styles.statusCardLight, { opacity: fadeAnim }]}>
          <View style={[styles.statusIdentityRow, isCompactLayout && styles.statusIdentityRowCompact]}>
            <LinearGradient colors={['#FF3441', '#B00000']} style={styles.statusBloodOrb}>
              <Text style={styles.statusBloodText}>{activeUser.bloodGroup || 'N/A'}</Text>
              <Droplet color="#FFF" size={18} fill="rgba(255,255,255,0.15)" />
            </LinearGradient>
            <View style={styles.statusBody}>
              <Text style={[styles.statusName, lightText]} numberOfLines={1}>{activeUser.name || 'Donor'}</Text>
              <View style={styles.statusLocationRow}>
                <MapPin color={isLightTheme ? '#667085' : '#E5E7EB'} size={16} />
                <Text style={[styles.statusLocationText, mutedText]} numberOfLines={1}>{donorLocation}</Text>
              </View>
              <View style={[styles.activePill, !isActive && styles.inactivePill]}>
                <View style={[styles.statusDot, { backgroundColor: isActive ? '#65E35B' : '#6B7280' }]} />
                <Text style={styles.activePillText}>{isActive ? 'Active Donor' : 'Inactive Donor'}</Text>
                <Droplet color="#FFF" size={12} fill="rgba(255,255,255,0.3)" />
              </View>
            </View>
            {!isCompactLayout && <View style={[styles.statusDividerVertical, isLightTheme && styles.statusDividerVerticalLight]} />}
            <View style={[styles.statusToggleArea, isCompactLayout && styles.statusToggleAreaCompact]}>
              <Text style={[styles.statusToggleText, lightText]}>I am available to donate</Text>
              <Switch
                trackColor={{ false: '#374151', true: '#E50914' }}
                thumbColor={'#FFF'}
                ios_backgroundColor="#374151"
                onValueChange={setIsActive}
                value={isActive}
              />
            </View>
          </View>
          <View style={[styles.statusMetaStrip, isLightTheme && styles.statusMetaStripLight]}>
            <View style={styles.statusMetaItem}>
              <Calendar color="#E50914" size={18} />
              <View>
                <Text style={[styles.statusLabel, mutedText]}>Last Donation</Text>
                <Text style={[styles.statusValueText, lightText]}>{lastDonationLabel}</Text>
              </View>
            </View>
            <View style={[styles.statusMetaDivider, isLightTheme && styles.statusDividerVerticalLight]} />
            <View style={styles.statusMetaItem}>
              <Clock color="#E50914" size={18} />
              <View>
                <Text style={[styles.statusLabel, mutedText]}>Next Eligible</Text>
                <Text style={[styles.statusValueText, lightText]}>{nextEligibleLabel}</Text>
              </View>
            </View>
          </View>
        </Animated.View>

        {/* --- 4. Stats Grid --- */}
        <View style={styles.statsGrid}>
          <StatCard title="Total Donations" value={activeUser.totalDonations || 0} subtitle="+2 this month" icon={Droplet} index={0} />
          <StatCard title="Lives Saved" value={activeUser.livesSaved || ((activeUser.totalDonations || 0) * 3)} subtitle="+5 this month" icon={HandHeart} index={1} />
          <StatCard title="Pending Requests" value={activeUser.pendingRequests || 0} subtitle="+1 new" icon={FileText} index={2} />
          <StatCard title="Accepted Requests" value={activeUser.acceptedRequests || 0} subtitle="+2 this month" icon={CheckCircle} index={3} />
          <StatCard title="Certificates" value={activeUser.certificates || 0} subtitle="View all" icon={Award} index={4} />
          <StatCard title="Rewards Points" value={activeUser.rewardsPoints || 0} subtitle="+120 this month" icon={Shield} index={5} />
        </View>

        {/* --- 5. Quick Actions --- */}
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, lightText]}>Quick Actions</Text>
          <TouchableOpacity><Text style={styles.viewAllText}>View all</Text></TouchableOpacity>
        </View>
        <View style={styles.quickActionsGrid}>
          {quickActions.map((action, index) => (
            <Animated.View key={action.id} style={{ opacity: quickActionsAnims[index], transform: [{ scale: quickActionsAnims[index] }], width: '23%', marginBottom: 16 }}>
              <TouchableOpacity style={[styles.quickActionCard, lightCard]} onPress={() => navigation?.navigate?.(action.routeName)}>
                <action.icon color="#E50914" size={30} />
                <Text style={[styles.quickActionText, lightText]}>{action.title}</Text>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>

        {/* --- 6. Motivational Quote --- */}
        <Animated.View style={[styles.quoteCard, { opacity: fadeAnim }]}>
          <LinearGradient colors={isLightTheme ? ['#FFF7F7', '#FECACA'] : ['#7A0000', '#B00000']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.quoteGradient, isLightTheme && styles.quoteGradientLight]}>
            <Quote color={isLightTheme ? 'rgba(229,9,20,0.18)' : 'rgba(255,255,255,0.3)'} size={40} style={styles.quoteIcon} />
            <Text style={[styles.quoteText, lightText]}>One donation can</Text>
            <Text style={[styles.quoteText, lightText]}>save up to <Text style={styles.quoteHighlight}>3 lives.</Text></Text>
          </LinearGradient>
        </Animated.View>

        {/* --- 7. Recent Requests Section --- */}
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, lightText]}>Recent Requests</Text>
          {/* NOTE (UI): View All navigates to AllRequestsScreen */}
          <TouchableOpacity onPress={() => navigation?.navigate?.('AllRequests')}><Text style={styles.viewAllText}>View All</Text></TouchableOpacity>
        </View>

        {activeRequests.slice(0, 3).map((req: any, index: number) => {
          const isUrgent = req.status === 'Urgent' || req.urgency === 'urgent';
          const isAccepted = req.status === 'Accepted';
          const isPending = req.status === 'Pending';

          let badgeColor = '#FF9800'; // Default orange for pending
          if (isUrgent) badgeColor = '#E50914';
          if (isAccepted) badgeColor = '#65E35B';

          return (
            <Animated.View
              key={req.id || req._id}
              style={[
                styles.requestCard,
                lightCard,
                { opacity: requestsAnims[index], transform: [{ translateY: requestsAnims[index].interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) }] }
              ]}
            >
              <View style={styles.reqTop}>
                <LinearGradient colors={['#7A0000', '#FF1E2D']} style={styles.reqBloodGroupCircle}>
                  <Text style={styles.reqBloodText}>{req.bloodGroup}</Text>
                </LinearGradient>
                <View style={styles.reqInfo}>
                  <View style={styles.reqPatientRow}>
                    <Text style={[styles.reqPatient, lightText]}>{req.patientName}</Text>
                    <View style={[styles.reqBadge, { backgroundColor: `rgba(${isUrgent ? '229,9,20' : isAccepted ? '101,227,91' : '255,152,0'},0.15)` }]}>
                      <Text style={[styles.reqBadgeText, { color: badgeColor }]}>{req.status || 'Pending'}</Text>
                    </View>
                  </View>
                  <View style={styles.reqRow}>
                    <MapPin size={12} color={isLightTheme ? '#667085' : '#B8B8B8'} />
                    <Text style={styles.reqDetailText}>{req.hospital} • {req.distance || req.city || 'N/A'}</Text>
                  </View>
                  <View style={styles.reqRow}>
                    <Clock size={12} color={isLightTheme ? '#667085' : '#B8B8B8'} />
                    <Text style={[styles.reqDetailText, mutedText]}>
                      Required in: <Text style={lightText || { color: '#FFF' }}>{req.requiredIn || 'N/A'}</Text>
                    </Text>
                  </View>
                </View>
              </View>
            </Animated.View>
          )
        })}

        {/* --- 8. Donation Journey Card --- */}
        <Animated.View style={[styles.journeyCard, lightCard, { opacity: fadeAnim }]}>
          <View style={styles.journeyTop}>
            <View style={styles.journeyIconBox}>
              <Droplet color="#E50914" size={24} fill="#E50914" />
            </View>
            <View style={styles.journeyInfo}>
              <Text style={[styles.journeyTitle, lightText]}>Donation Journey</Text>
              <Text style={[styles.journeySubtitle, mutedText]}>3 of 5 donations completed this year</Text>
            </View>
            <ChevronRight color="#B8B8B8" size={20} />
          </View>
          <View style={styles.journeyBarContainer}>
            <View style={[styles.journeyBarBg, isLightTheme && styles.journeyBarBgLight]}>
              <Animated.View style={[styles.journeyBarFill, { width: progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
            </View>
            <Text style={[styles.journeyPercent, lightText]}>60%</Text>
          </View>
        </Animated.View>

        {/* --- 9. Upcoming Appointment Card --- */}
        <Text style={[styles.sectionTitle, lightText, { marginTop: 10, marginLeft: 20, marginBottom: 15 }]}>My Registered Camps</Text>
        {myRegisteredCamps.length > 0 ? (
          myRegisteredCamps.map((campReg: any, idx: number) => (
            <Animated.View key={idx} style={[styles.appointmentCard, lightCard, { opacity: fadeAnim, marginBottom: 15 }]}>
              <View style={styles.apptTop}>
                <View style={styles.apptIconBox}>
                  <Calendar color="#E50914" size={24} />
                </View>
                <View style={styles.apptInfo}>
                  <Text style={[styles.apptTitle, lightText]}>{campReg.title || 'Blood Donation Camp'}</Text>
                  <Text style={[styles.apptSubtitle, mutedText]}>
                    <MapPin size={12} color="#E50914" /> {campReg.venue || 'TBA'}
                  </Text>
                </View>
                <View style={styles.apptDateBox}>
                  <Text style={styles.apptDay}>{(new Date(campReg.date || Date.now())).getDate()}</Text>
                  <Text style={[styles.apptMonth, lightText]}>{(new Date(campReg.date || Date.now())).toLocaleString('default', { month: 'short' }).toUpperCase()}</Text>
                  <Text style={[styles.apptTime, mutedText]}>{campReg.timeSlot || '10:00 AM'}</Text>
                </View>
              </View>
              <View style={styles.apptActions}>
                <TouchableOpacity onPress={() => setSelectedRegCampDetails(campReg)} style={styles.apptBtnOutline}>
                  <Text style={[styles.apptBtnTextOutline, lightText]}>View Details</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.apptBtnOutline}>
                  <Text style={[styles.apptBtnTextOutline, lightText]}>Reschedule</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          ))
        ) : upcomingCamp ? (
          <Animated.View style={[styles.appointmentCard, lightCard, { opacity: fadeAnim }]}>
            <View style={styles.apptTop}>
              <View style={styles.apptIconBox}>
                <Calendar color="#E50914" size={24} />
              </View>
              <View style={styles.apptInfo}>
                <Text style={[styles.apptTitle, lightText]}>No registered camps yet</Text>
                <Text style={[styles.apptSubtitle, mutedText]}>
                  <MapPin size={12} color="#E50914" /> Explore upcoming camps near you
                </Text>
              </View>
            </View>
            <View style={styles.apptActions}>
              <TouchableOpacity onPress={() => navigation?.navigate?.('Camps')} style={styles.apptBtnOutline}>
                <Text style={[styles.apptBtnTextOutline, lightText]}>Browse Camps</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        ) : (
          <Animated.View style={[styles.appointmentCard, lightCard, { opacity: fadeAnim, justifyContent: 'center', alignItems: 'center', paddingVertical: 30 }]}>
            <Text style={mutedText || { color: '#B8B8B8' }}>No upcoming appointments</Text>
          </Animated.View>
        )}

        {/* ── IMPACT GALLERY ─────────────────────── */}
        {(() => {
          const galleryData = gallery && gallery.length > 0 ? gallery : fallbackImpactGallery;
          return (
            <View style={{ marginTop: 10, marginBottom: 30 }}>
              <View style={styles.sectionHeaderRow}>
                <Text style={[styles.sectionTitle, lightText]}>Impact Gallery</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Gallery')}>
                  <Text style={styles.viewAllText}>See All</Text>
                </TouchableOpacity>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.galleryScrollContent}>
                {galleryData.slice(0, 5).map((item: any, index: number) => {
                  const imageUri =
                    item.imageurl ||
                    item.imageUrl ||
                    item.image_url ||
                    item.image ||
                    item.url ||
                    item.secure_url ||
                    item.mediaUrl;

                  return (
                    <View key={item._id || item.id || `${imageUri || 'gallery'}-${index}`} style={[styles.galleryCard, lightCard]}>
                      {imageUri ? (
                        <Image
                          source={{ uri: imageUri }}
                          style={styles.galleryImage}
                          resizeMode="cover"
                          onError={(e) => console.log('Dashboard gallery image load error:', imageUri, e.nativeEvent.error)}
                        />
                      ) : (
                        <View style={[styles.galleryImagePlaceholder, isLightTheme && styles.galleryImagePlaceholderLight]}>
                          <HeartPulse size={24} color="#E50914" />
                        </View>
                      )}
                      {Boolean(item.title) && <Text style={[styles.galleryTitle, lightText]} numberOfLines={1}>{item.title}</Text>}
                    </View>
                  );
                })}
              </ScrollView>
            </View>
          );
        })()}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* --- Registered Camp Details Modal --- */}
      <Modal
        visible={!!selectedRegCampDetails}
        animationType="slide"
        transparent
        onRequestClose={() => setSelectedRegCampDetails(null)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: isLightTheme ? '#FFFFFF' : 'rgba(255,255,255,0.06)', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 24, maxHeight: '80%', borderWidth: 1, borderColor: '#E50914' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(229, 9, 20, 0.15)', alignItems: 'center', justifyContent: 'center' }}>
                  <Calendar size={20} color="#E50914" />
                </View>
                <View>
                  <Text style={{ color: isLightTheme ? '#111827' : '#FFF', fontSize: 18, fontWeight: 'bold' }}>Camp Details</Text>
                  <Text style={{ color: isLightTheme ? '#667085' : '#9CA3AF', fontSize: 12 }}>Registration Confirmed</Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => setSelectedRegCampDetails(null)} style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: isLightTheme ? '#111827' : 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: '#FFF', fontSize: 16, fontWeight: 'bold' }}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={{ backgroundColor: isLightTheme ? '#F9FAFB' : 'rgba(255,255,255,0.06)', borderRadius: 16, padding: 16, marginBottom: 16 }}>
                <Text style={{ color: isLightTheme ? '#667085' : '#9CA3AF', fontSize: 12, marginBottom: 4, textTransform: 'uppercase', fontWeight: 'bold' }}>Camp Name</Text>
                <Text style={{ color: isLightTheme ? '#111827' : '#FFF', fontSize: 16, fontWeight: 'bold', marginBottom: 16 }}>{selectedRegCampDetails?.title}</Text>

                <Text style={{ color: isLightTheme ? '#667085' : '#9CA3AF', fontSize: 12, marginBottom: 4, textTransform: 'uppercase', fontWeight: 'bold' }}>Venue / Location</Text>
                <Text style={{ color: isLightTheme ? '#111827' : '#FFF', fontSize: 14, marginBottom: 16 }}>{selectedRegCampDetails?.venue}</Text>

                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <View>
                    <Text style={{ color: isLightTheme ? '#667085' : '#9CA3AF', fontSize: 12, marginBottom: 4, textTransform: 'uppercase', fontWeight: 'bold' }}>Date</Text>
                    <Text style={{ color: isLightTheme ? '#111827' : '#FFF', fontSize: 14 }}>{new Date(selectedRegCampDetails?.date || Date.now()).toLocaleDateString()}</Text>
                  </View>
                  <View>
                    <Text style={{ color: isLightTheme ? '#667085' : '#9CA3AF', fontSize: 12, marginBottom: 4, textTransform: 'uppercase', fontWeight: 'bold' }}>Time Slot</Text>
                    <Text style={{ color: isLightTheme ? '#111827' : '#FFF', fontSize: 14 }}>{selectedRegCampDetails?.timeSlot || '10:00 AM'}</Text>
                  </View>
                </View>
              </View>

              <View style={{ backgroundColor: 'rgba(229, 9, 20, 0.1)', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: 'rgba(229, 9, 20, 0.3)', marginBottom: 20 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <CheckCircle size={16} color="#E50914" />
                  <Text style={{ color: '#E50914', fontWeight: 'bold', fontSize: 14 }}>Registration ID: {selectedRegCampDetails?.regId || 'N/A'}</Text>
                </View>
                <Text style={{ color: isLightTheme ? '#667085' : '#D1D5DB', fontSize: 13, lineHeight: 20 }}>Please show this ID or your registered mobile number at the registration desk when you arrive at the camp venue.</Text>
              </View>

              <TouchableOpacity onPress={() => setSelectedRegCampDetails(null)} style={{ backgroundColor: '#E50914', borderRadius: 12, paddingVertical: 14, alignItems: 'center' }}>
                <Text style={{ color: '#FFF', fontWeight: 'bold', fontSize: 15 }}>Close</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </PageBackground>
  );
};

// --- Styles ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  scrollContent: {
    paddingBottom: 100,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
  },
  menuBtn: {
    marginRight: 15,
  },
  headerTitleContainer: {
    flex: 1,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFF',
  },
  subtitle: {
    fontSize: 15,
    color: '#B8B8B8',
    marginTop: 2,
  },
  notificationBtn: {
    padding: 8,
    position: 'relative',
    marginLeft: 10,
  },
  notificationBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#E50914',
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(0,0,0,0.35)',
  },
  badgeText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  avatarContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#FFF',
    overflow: 'hidden',
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  avatarText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '900',
  },

  // Hero Card
  heroWrapper: {
    paddingHorizontal: 20,
    marginBottom: 22,
  },
  heroCard: {
    borderRadius: 22,
    padding: 14,
    paddingBottom: 56,
    position: 'relative',
    borderWidth: 1,
    borderColor: 'rgba(255,42,53,0.75)',
    overflow: 'hidden',
    shadowColor: '#E50914',
    shadowOpacity: 0.38,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  heroEmergencyFab: {
    position: 'absolute',
    right: 14,
    bottom: 12,
    zIndex: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#DC2626',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.45)',
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 8,
  },
  heroEmergencyFabText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  heroSpark: {
    position: 'absolute',
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#FF2A35',
    shadowColor: '#FF2A35',
    shadowOpacity: 0.9,
    shadowRadius: 8,
  },
  heroSparkOne: {
    right: 28,
    top: 18,
  },
  heroSparkTwo: {
    right: 70,
    bottom: 34,
    width: 4,
    height: 4,
  },
  heroSparkThree: {
    left: 28,
    bottom: 30,
    width: 5,
    height: 5,
  },
  heroContent: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 162,
    zIndex: 2,
  },
  heroContentCompact: {
    minHeight: 154,
  },
  heroDropletStage: {
    width: 82,
    height: 128,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  heroDropletRingOuter: {
    position: 'absolute',
    bottom: 12,
    width: 82,
    height: 24,
    borderRadius: 52,
    borderWidth: 2,
    borderColor: 'rgba(255,42,53,0.45)',
  },
  heroDropletRing: {
    position: 'absolute',
    bottom: 19,
    width: 62,
    height: 18,
    borderRadius: 38,
    borderWidth: 2,
    borderColor: 'rgba(255,42,53,0.9)',
  },
  heroIconBox: {
    width: 68,
    height: 78,
    borderTopLeftRadius: 54,
    borderTopRightRadius: 54,
    borderBottomLeftRadius: 54,
    borderBottomRightRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    transform: [{ rotate: '45deg' }],
    shadowColor: '#FF2A35',
    shadowOpacity: 0.95,
    shadowRadius: 18,
  },
  heroPulseIcon: {
    position: 'absolute',
    transform: [{ rotate: '-45deg' }],
  },
  heroTextContainer: {
    flex: 1,
    zIndex: 2,
    minWidth: 0,
  },
  heroUrgentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 6,
  },
  heroUrgentText: {
    color: '#FF2A35',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0,
  },
  heroTitle: {
    fontSize: 21,
    fontWeight: '900',
    color: '#FFF',
    marginBottom: 7,
    lineHeight: 26,
  },
  heroSubtitle: {
    fontSize: 14,
    color: '#FFF',
    opacity: 0.9,
    marginBottom: 10,
  },
  heroMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroMetaText: {
    color: '#E5E7EB',
    fontSize: 13,
    fontWeight: '600',
  },
  heroRightRail: {
    width: 108,
    alignItems: 'stretch',
    gap: 10,
    marginLeft: 8,
  },
  heroRightRailCompact: {
    width: 102,
    marginLeft: 6,
  },
  heroNeedPanel: {
    minHeight: 62,
    borderRadius: 16,
    paddingHorizontal: 9,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(0,0,0,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(255,42,53,0.38)',
  },
  heroNeedLabel: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '700',
  },
  heroNeedValue: {
    color: '#FF2A35',
    fontSize: 16,
    fontWeight: '900',
  },
  heroBtnWrapper: {
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#FF3E4A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.38,
    shadowRadius: 10,
    elevation: 6,
  },
  heroBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    paddingHorizontal: 6,
  },
  heroBtnText: {
    color: '#FFF',
    fontWeight: '900',
    fontSize: 9.5,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginRight: 2,
  },
  heartbeatDeco: {
    position: 'absolute',
    right: -20,
    opacity: 0.5,
    zIndex: 1,
  },

  // Status Card
  statusCard: {
    marginHorizontal: 20,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 22,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    shadowColor: '#E50914',
    shadowOpacity: 0.16,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },
  statusIdentityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statusIdentityRowCompact: {
    flexWrap: 'wrap',
  },
  statusBloodOrb: {
    width: 74,
    height: 74,
    borderRadius: 37,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.25)',
    shadowColor: '#FF2A35',
    shadowOpacity: 0.85,
    shadowRadius: 14,
  },
  statusBloodText: {
    color: '#FFF',
    fontSize: 27,
    fontWeight: '900',
  },
  statusBody: {
    flex: 1,
    minWidth: 0,
  },
  statusName: {
    color: '#FFF',
    fontSize: 21,
    fontWeight: '900',
    marginBottom: 6,
  },
  statusLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 10,
  },
  statusLocationText: {
    color: '#D1D5DB',
    fontSize: 14,
  },
  activePill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(229,9,20,0.78)',
    borderRadius: 18,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  inactivePill: {
    backgroundColor: 'rgba(75,85,99,0.85)',
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  activePillText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '800',
  },
  statusDividerVertical: {
    width: 1,
    height: 78,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  statusToggleArea: {
    width: 104,
    alignItems: 'flex-end',
    gap: 10,
  },
  statusToggleAreaCompact: {
    width: '100%',
    marginTop: 4,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(229,9,20,0.14)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusToggleText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'right',
    flexShrink: 1,
  },
  statusMetaStrip: {
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.12)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusMetaStripLight: {
    borderTopColor: '#E5E7EB',
  },
  statusMetaItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    justifyContent: 'center',
    minWidth: 0,
  },
  statusMetaDivider: {
    width: 1,
    height: 34,
    backgroundColor: 'rgba(255,255,255,0.16)',
    marginHorizontal: 10,
  },
  statusLabel: {
    color: '#B8B8B8',
    fontSize: 11,
    marginBottom: 4,
    fontWeight: '600',
  },
  statusValueText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '900',
  },

  // Stats Grid
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  statCard: {
    width: '31.5%',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 12,
    minHeight: 116,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    borderTopColor: 'rgba(229,9,20,0.4)',
    borderRightColor: 'rgba(229,9,20,0.2)',
    alignItems: 'center',
    shadowColor: '#E50914',
    shadowOpacity: 0.16,
    shadowRadius: 10,
  },
  statIconContainer: {
    width: 42,
    height: 42,
    borderRadius: 21,
    overflow: 'hidden',
    marginBottom: 8,
  },
  statIconGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statTitle: {
    color: '#FFF',
    fontSize: 10.5,
    marginTop: 3,
    textAlign: 'center',
    fontWeight: '700',
  },
  statValue: {
    color: '#FFF',
    fontSize: 21,
    fontWeight: '900',
  },
  statSubtitle: {
    color: '#B8B8B8',
    fontSize: 10,
    marginTop: 3,
    textAlign: 'center',
  },

  // Section Headers
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
    marginTop: 10,
  },
  sectionTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  viewAllText: {
    color: '#E50914',
    fontSize: 14,
    fontWeight: 'bold',
  },

  // Quick Actions
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  quickActionCard: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    height: 90,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  quickActionText: {
    color: '#FFF',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '500',
  },

  // Quote Card
  quoteCard: {
    marginHorizontal: 20,
    marginBottom: 24,
    borderRadius: 18,
    overflow: 'hidden',
  },
  quoteGradient: {
    padding: 20,
    position: 'relative',
    height: 115,
    justifyContent: 'center',
  },
  quoteIcon: {
    position: 'absolute',
    top: 15,
    left: 15,
  },
  quoteText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 30,
    zIndex: 2,
  },
  quoteHighlight: {
    color: '#FFD700', // Making it bright, reference asked for red/bright
  },

  // Request Cards
  requestCard: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginHorizontal: 20,
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  reqTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reqBloodGroupCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  reqBloodText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  reqInfo: {
    flex: 1,
  },
  reqPatientRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  reqPatient: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  reqBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  reqBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  reqRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  reqDetailText: {
    color: '#B8B8B8',
    fontSize: 12,
    marginLeft: 6,
  },
  acceptBtn: {
    backgroundColor: '#E50914',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginLeft: 10,
  },
  acceptedBtn: {
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  acceptBtnText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: 'bold',
  },

  // Journey Card
  journeyCard: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginHorizontal: 20,
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  journeyTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  journeyIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(229,9,20,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  journeyInfo: {
    flex: 1,
  },
  journeyTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  journeySubtitle: {
    color: '#B8B8B8',
    fontSize: 12,
    marginTop: 2,
  },
  journeyBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  journeyBarBg: {
    flex: 1,
    height: 8,
    backgroundColor: '#2A2A2A',
    borderRadius: 4,
    overflow: 'hidden',
    marginRight: 12,
  },
  journeyBarFill: {
    height: '100%',
    backgroundColor: '#E50914',
    borderRadius: 4,
  },
  journeyPercent: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },

  // Appointment Card
  appointmentCard: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginHorizontal: 20,
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  apptTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  apptIconBox: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: 'rgba(229,9,20,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  apptInfo: {
    flex: 1,
  },
  apptTitle: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  apptSubtitle: {
    color: '#B8B8B8',
    fontSize: 12,
  },
  apptDateBox: {
    alignItems: 'flex-end',
  },
  apptDay: {
    color: '#E50914',
    fontSize: 18,
    fontWeight: 'bold',
  },
  apptMonth: {
    color: '#FFF',
    fontSize: 12,
  },
  apptTime: {
    color: '#B8B8B8',
    fontSize: 10,
    marginTop: 2,
  },
  apptActions: {
    flexDirection: 'row',
    gap: 10,
  },
  apptBtnOutline: {
    flex: 1,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  apptBtnTextOutline: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '500',
  },

  bottomSpacer: {
    height: 60,
  },

  // Gallery
  galleryScrollContent: {
    paddingLeft: 20,
    paddingRight: 8,
    gap: 12,
  },
  galleryCard: {
    width: 160,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  galleryImage: {
    width: '100%',
    height: 110,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  galleryImagePlaceholder: {
    width: '100%',
    height: 110,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  galleryTitle: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: 'bold',
    padding: 10,
  },
  cardLight: {
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderColor: 'rgba(229,9,20,0.14)',
    borderTopColor: 'rgba(229,9,20,0.22)',
    borderRightColor: 'rgba(229,9,20,0.14)',
    shadowColor: '#E50914',
    shadowOpacity: 0.08,
  },
  notificationBtnLight: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  heroCardLight: {
    borderColor: 'rgba(229,9,20,0.18)',
    shadowOpacity: 0.16,
  },
  heroNeedPanelLight: {
    backgroundColor: 'rgba(255,255,255,0.78)',
    borderColor: 'rgba(229,9,20,0.18)',
  },
  statusCardLight: {
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderColor: 'rgba(229,9,20,0.14)',
    shadowOpacity: 0.1,
  },
  statusDividerVerticalLight: {
    backgroundColor: '#E5E7EB',
  },
  statCardLight: {
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderColor: 'rgba(229,9,20,0.14)',
    borderTopColor: 'rgba(229,9,20,0.26)',
    borderRightColor: 'rgba(229,9,20,0.14)',
    shadowOpacity: 0.08,
  },
  quoteGradientLight: {
    borderWidth: 1,
    borderColor: 'rgba(229,9,20,0.14)',
  },
  dividerLight: {
    backgroundColor: '#E5E7EB',
  },
  journeyBarBgLight: {
    backgroundColor: '#E5E7EB',
  },
  galleryImagePlaceholderLight: {
    backgroundColor: '#FFF1F2',
  },
  textDark: {
    color: '#111827',
  },
  textMutedLight: {
    color: '#667085',
  },
  modernBanner: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.45)',
    overflow: 'hidden',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 4,
  },
  modernBannerLight: {
    borderColor: 'rgba(16, 185, 129, 0.22)',
    shadowOpacity: 0.08,
  },
  modernBannerGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    width: '100%',
  },
  modernBannerGlow: {
    position: 'absolute',
    right: -20,
    top: -20,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
  },
  modernBannerIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  modernBannerContent: {
    flex: 1,
    paddingRight: 6,
  },
  modernBannerTitle: {
    color: '#10B981',
    fontSize: 16,
    fontWeight: '900',
    marginBottom: 3,
  },
  modernBannerText: {
    color: '#E2E8F0',
    fontSize: 12.5,
    lineHeight: 18,
  },
});
