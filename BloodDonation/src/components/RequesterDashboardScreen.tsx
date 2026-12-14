import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
  Dimensions,
  TouchableOpacity,
  ActivityIndicator,
  Image,
} from 'react-native';
import {
  Droplet,
  MapPin,
  Clock,
  ActivitySquare,
  ChevronRight,
  User,
  HeartPulse,
  PlusCircle,
  Activity,
  Heart,
  Menu,
  Siren,
} from 'lucide-react-native';
import LinearGradient from 'react-native-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PageBackground } from './PageBackground';
import { useAppTheme } from './ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

const dummyUser = {
  name: 'Requester',
};

export const RequesterDashboardScreen = ({ user, myRequests, onRefresh: parentOnRefresh, navigation, setActiveTab, onMenuPress }: any) => {
  const { isLightTheme } = useAppTheme();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  
  const activeUser = user || dummyUser;
  const activeRequests = myRequests && myRequests.length > 0 ? myRequests : [];

  const [dismissedBanners, setDismissedBanners] = useState<string[]>([]);

  useEffect(() => {
    AsyncStorage.getItem('dismissedBanners').then(data => {
      if (data) setDismissedBanners(JSON.parse(data));
    });
  }, []);

  const dismissBanner = async (id: string) => {
    const updated = [...dismissedBanners, id];
    setDismissedBanners(updated);
    await AsyncStorage.setItem('dismissedBanners', JSON.stringify(updated));
  };

  // Stats calculation
  const totalRequests = activeRequests.length;
  const pendingRequests = activeRequests.filter((r: any) => r.status?.toLowerCase() === 'pending' || r.status?.toLowerCase() === 'urgent').length;
  const acceptedRequests = activeRequests.filter((r: any) => r.status?.toLowerCase() === 'accepted').length;
  const completedRequests = activeRequests.filter((r: any) => r.status?.toLowerCase() === 'completed').length;
  const lightText = isLightTheme && styles.textDark;
  const mutedText = isLightTheme && styles.textMutedLight;
  const lightCard = isLightTheme && styles.cardLight;

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideDownAnim = useRef(new Animated.Value(-50)).current;
  
  const statsAnims = useRef([...Array(4)].map(() => new Animated.Value(0))).current;
  const requestsAnims = useRef([...Array(3)].map(() => new Animated.Value(0))).current;

  useEffect(() => {
    startEntranceAnimations();
  }, []);

  const startEntranceAnimations = () => {
    Animated.parallel([
      Animated.timing(slideDownAnim, { toValue: 0, duration: 800, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
    ]).start();

    Animated.stagger(100, statsAnims.map(anim => Animated.spring(anim, { toValue: 1, friction: 6, tension: 50, useNativeDriver: true }))).start();
    Animated.stagger(150, requestsAnims.map(anim => Animated.timing(anim, { toValue: 1, duration: 500, useNativeDriver: true }))).start();
  };

  const onRefresh = async () => {
    setRefreshing(true);
    if (parentOnRefresh) await parentOnRefresh();
    setTimeout(() => setRefreshing(false), 2000);
  };

  const StatCard = ({ title, value, icon: Icon, index }: any) => (
    <Animated.View style={[styles.statCard, lightCard, { opacity: statsAnims[index], transform: [{ scale: statsAnims[index] }] }]}>
      <View style={styles.statIconContainer}>
        <LinearGradient colors={['#7A0000', '#FF1E2D']} style={styles.statIconGradient}>
          <Icon color="#FFF" size={24} />
        </LinearGradient>
      </View>
      <View style={styles.statInfo}>
        <Text style={[styles.statTitle, mutedText]}>{title}</Text>
        <Text style={[styles.statValue, lightText]}>{value}</Text>
      </View>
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
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideDownAnim }] }, { paddingTop: Math.max(insets.top, 12) }]}>
          <View style={styles.headerTitleContainer}>
            <Text style={[styles.greeting, lightText]}>Hello, {activeUser.name?.split(' ')[0]}</Text>
            <Text style={[styles.subtitle, mutedText]}>Track your blood requests and get help faster</Text>
          </View>
          <TouchableOpacity onPress={() => setActiveTab('Profile')} style={[styles.avatarContainer, isLightTheme && styles.avatarContainerLight, { justifyContent: 'center', alignItems: 'center', backgroundColor: '#E50914' }]}>
            {activeUser.profileImage || activeUser.avatar || activeUser.photo ? (
              <Image 
                source={{ uri: activeUser.profileImage || activeUser.avatar || activeUser.photo }} 
                style={{ width: '100%', height: '100%', borderRadius: 22 }} 
              />
            ) : (
              <Text style={{ color: '#FFF', fontSize: 18, fontWeight: '900' }}>
                {activeUser.name ? activeUser.name.charAt(0).toUpperCase() : 'U'}
              </Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity onPress={onMenuPress} style={[styles.avatarContainer, isLightTheme && styles.avatarContainerLight, { marginLeft: 10, alignItems: 'center', justifyContent: 'center' }]}>
            <Menu color={isLightTheme ? '#111827' : '#FFF'} size={24} />
          </TouchableOpacity>
        </Animated.View>

        {/* Accepted Banner */}
        {activeRequests.filter((r: any) => r.status === 'accepted' && !dismissedBanners.includes(r.requestId || r._id)).map((req: any) => (
          <TouchableOpacity 
            key={req.requestId || req._id} 
            onPress={() => {
              dismissBanner(req.requestId || req._id);
              setActiveTab('MyOwnRequests');
            }}
            style={{
              backgroundColor: 'rgba(52, 211, 153, 0.15)',
              borderWidth: 1,
              borderColor: '#34D399',
              borderRadius: 12,
              padding: 16,
              marginBottom: 20,
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <Droplet color="#34D399" size={24} style={{ marginRight: 12 }} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#34D399', fontWeight: 'bold', fontSize: 16, marginBottom: 4 }}>Donor Found!</Text>
              <Text style={[{ color: '#FFF', fontSize: 13 }, lightText]}>Your request for {req.patientName} was accepted. Tap to view details.</Text>
            </View>
            <ChevronRight color="#34D399" size={20} />
          </TouchableOpacity>
        ))}

        {/* Hero Card */}
        <Animated.View style={[styles.quoteCard, { opacity: fadeAnim }]}>
          <LinearGradient colors={isLightTheme ? ['#FFF7F7', '#FECACA'] : ['#E50914', '#7A0000']} start={{x: 0, y: 0}} end={{x: 1, y: 1}} style={[styles.quoteGradient, isLightTheme && styles.quoteGradientLight]}>
            <ActivitySquare color={isLightTheme ? 'rgba(229,9,20,0.16)' : 'rgba(255,255,255,0.2)'} size={60} style={styles.quoteIcon} />
            <Text style={[styles.quoteText, lightText]}>Need Blood Support?</Text>
            <Text style={[styles.quoteSubtext, mutedText]}>Create and track blood requests in one place</Text>
            <TouchableOpacity onPress={() => setActiveTab('Request')} style={[styles.heroButton, isLightTheme && styles.heroButtonLight]}>
              <PlusCircle color={isLightTheme ? '#FFFFFF' : '#FFF'} size={16} style={{marginRight: 6}}/>
              <Text style={styles.heroButtonText}>Create Blood Request</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setActiveTab('EmergencyAccident')}
              activeOpacity={0.85}
              style={styles.heroEmergencyFab}
            >
              <Siren size={16} color="#FFF" />
              <Text style={styles.heroEmergencyFabText}>Emergency</Text>
            </TouchableOpacity>
          </LinearGradient>
        </Animated.View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <StatCard title="Total" value={totalRequests} icon={ActivitySquare} index={0} />
          <StatCard title="Pending" value={pendingRequests} icon={Clock} index={1} />
          <StatCard title="Accepted" value={acceptedRequests} icon={Droplet} index={2} />
          <StatCard title="Completed" value={completedRequests} icon={Activity} index={3} />
        </View>

        {/* Quick Actions */}
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, lightText]}>Quick Actions</Text>
        </View>
        <View style={styles.quickActionsGrid}>
          {[
            { title: 'Create Request', icon: PlusCircle, action: () => setActiveTab('Request') },
            { title: 'My Requests', icon: ActivitySquare, action: () => setActiveTab('MyOwnRequests') },
            { title: 'Blood Banks', icon: MapPin, action: () => setActiveTab('BloodBank') },
            { title: 'Complete Profile', icon: User, action: () => setActiveTab('Profile') },
          ].map((item, idx) => (
            <TouchableOpacity key={idx} style={[styles.quickActionCard, lightCard]} onPress={item.action}>
              <item.icon color="#E50914" size={24} />
              <Text style={[styles.quickActionText, lightText]}>{item.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Convert to Donor CTA */}
        <Animated.View style={[styles.ctaCard, isLightTheme && styles.ctaCardLight, { opacity: fadeAnim }]}>
          <View style={styles.ctaContent}>
            <View style={[styles.ctaIconBox, isLightTheme && styles.ctaIconBoxLight]}>
              <HeartPulse color="#E50914" size={28} />
            </View>
            <View style={styles.ctaTextContainer}>
              <Text style={[styles.ctaTitle, lightText]}>Become a Lifesaver</Text>
              <Text style={[styles.ctaSubtitle, mutedText]}>You can also register as a donor and help others in emergency.</Text>
            </View>
          </View>
          <TouchableOpacity onPress={() => setActiveTab('Donate')} style={styles.ctaButton}>
            <Text style={styles.ctaButtonText}>Become a Donor</Text>
            <ChevronRight color="#FFF" size={16} />
          </TouchableOpacity>
        </Animated.View>

        {/* Recent Requests */}
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, lightText]}>Recent Requests</Text>
          {activeRequests.length > 0 && (
            <TouchableOpacity onPress={() => setActiveTab('MyOwnRequests')}>
              <Text style={styles.viewAllText}>See All</Text>
            </TouchableOpacity>
          )}
        </View>

        {activeRequests.length === 0 ? (
          <View style={styles.emptyRequests}>
            <Droplet color={isLightTheme ? '#FCA5A5' : 'rgba(255,255,255,0.2)'} size={40} />
            <Text style={[styles.emptyRequestsText, mutedText]}>You haven't created any requests yet.</Text>
          </View>
        ) : (
          activeRequests.slice(0, 3).map((req: any, index: number) => {
            const statusColor = req.status?.toLowerCase() === 'accepted' ? '#34D399' : req.status?.toLowerCase() === 'completed' ? '#3B82F6' : '#F59E0B';
            return (
              <Animated.View key={req._id || index} style={[styles.requestCard, lightCard, { opacity: requestsAnims[index] }]}>
                <View style={styles.reqTop}>
                  <View style={styles.reqBloodGroupCircle}>
                    <Text style={styles.reqBloodGroupText}>{req.bloodGroup}</Text>
                  </View>
                  <View style={styles.reqInfo}>
                    <Text style={[styles.reqPatientName, lightText]}>{req.patientName}</Text>
                    <Text style={[styles.reqHospital, mutedText]}><MapPin size={10} color={isLightTheme ? '#667085' : '#B8B8B8'}/> {req.hospital}, {req.city}</Text>
                  </View>
                  <View style={[styles.reqStatusBadge, { backgroundColor: statusColor + '20' }]}>
                    <Text style={[styles.reqStatusText, { color: statusColor }]}>{req.status || 'Pending'}</Text>
                  </View>
                </View>
              </Animated.View>
            );
          })
        )}

        <View style={{height: 100}} />
      </ScrollView>
    </PageBackground>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  scrollContent: { paddingBottom: 100 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
  },
  headerTitleContainer: { flex: 1 },
  greeting: { fontSize: 24, fontWeight: '700', color: '#FFF' },
  subtitle: { fontSize: 13, color: '#B8B8B8', marginTop: 2 },
  avatarContainer: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center', justifyContent: 'center'
  },
  quoteCard: {
    marginHorizontal: 20, marginBottom: 24, borderRadius: 18, overflow: 'hidden'
  },
  quoteGradient: {
    padding: 20, paddingBottom: 56, position: 'relative', justifyContent: 'center', overflow: 'hidden'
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
  quoteIcon: {
    position: 'absolute', top: -10, right: -10,
  },
  quoteText: {
    color: '#FFF', fontSize: 20, fontWeight: 'bold', zIndex: 2, marginBottom: 4
  },
  quoteSubtext: {
    color: 'rgba(255,255,255,0.8)', fontSize: 12, zIndex: 2, marginBottom: 16
  },
  heroButton: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#111827',
    alignSelf: 'flex-start', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, zIndex: 2
  },
  heroButtonText: { color: '#FFF', fontSize: 13, fontWeight: 'bold' },
  statsGrid: {
    flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 10, marginBottom: 10
  },
  statCard: {
    width: '45%', backgroundColor: 'rgba(255,255,255,0.06)', margin: '2.5%', borderRadius: 16,
    padding: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)'
  },
  statIconContainer: { marginBottom: 12 },
  statIconGradient: {
    width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center'
  },
  statInfo: { flex: 1 },
  statTitle: { color: '#B8B8B8', fontSize: 12, marginBottom: 4 },
  statValue: { color: '#FFF', fontSize: 24, fontWeight: 'bold' },
  sectionHeaderRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, marginBottom: 16, marginTop: 10,
  },
  sectionTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  viewAllText: { color: '#E50914', fontSize: 14, fontWeight: 'bold' },
  quickActionsGrid: {
    flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 20
  },
  quickActionCard: {
    backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: 12,
    alignItems: 'center', justifyContent: 'center', width: '23%',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)'
  },
  quickActionText: {
    color: '#FFF', fontSize: 10, textAlign: 'center', marginTop: 8, fontWeight: '500'
  },
  ctaCard: {
    backgroundColor: 'rgba(229, 9, 20, 0.1)', marginHorizontal: 20, marginBottom: 24,
    borderRadius: 16, padding: 16, borderWidth: 1, borderColor: 'rgba(229, 9, 20, 0.3)'
  },
  ctaContent: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  ctaIconBox: {
    width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center', justifyContent: 'center', marginRight: 16, borderWidth: 1, borderColor: '#E50914'
  },
  ctaTextContainer: { flex: 1 },
  ctaTitle: { color: '#FFF', fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  ctaSubtitle: { color: '#B8B8B8', fontSize: 12, lineHeight: 18 },
  ctaButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#E50914', paddingVertical: 12, borderRadius: 12
  },
  ctaButtonText: { color: '#FFF', fontSize: 14, fontWeight: 'bold', marginRight: 6 },
  requestCard: {
    backgroundColor: 'rgba(255,255,255,0.06)', marginHorizontal: 20, borderRadius: 14, padding: 16,
    marginBottom: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)'
  },
  reqTop: { flexDirection: 'row', alignItems: 'center' },
  reqBloodGroupCircle: {
    width: 46, height: 46, borderRadius: 23, backgroundColor: 'rgba(229,9,20,0.1)',
    justifyContent: 'center', alignItems: 'center', marginRight: 14, borderWidth: 1, borderColor: 'rgba(229,9,20,0.3)'
  },
  reqBloodGroupText: { color: '#E50914', fontSize: 16, fontWeight: '900' },
  reqInfo: { flex: 1 },
  reqPatientName: { color: '#FFF', fontSize: 15, fontWeight: 'bold', marginBottom: 4 },
  reqHospital: { color: '#B8B8B8', fontSize: 12 },
  reqStatusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  reqStatusText: { fontSize: 11, fontWeight: 'bold', textTransform: 'capitalize' },
  emptyRequests: { alignItems: 'center', paddingVertical: 30 },
  emptyRequestsText: { color: 'rgba(255,255,255,0.4)', marginTop: 10, fontSize: 13 }
  ,
  cardLight: {
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderColor: 'rgba(229,9,20,0.14)',
    shadowColor: '#E50914',
    shadowOpacity: 0.08,
  },
  avatarContainerLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
  },
  quoteGradientLight: {
    borderWidth: 1,
    borderColor: 'rgba(229,9,20,0.14)',
  },
  heroButtonLight: {
    backgroundColor: '#E50914',
  },
  ctaIconBoxLight: {
    backgroundColor: '#FFFFFF',
  },
  ctaCardLight: {
    backgroundColor: '#FFF7F7',
  },
  textDark: {
    color: '#111827',
  },
  textMutedLight: {
    color: '#667085',
  }
});
