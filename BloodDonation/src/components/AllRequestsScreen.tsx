import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  RefreshControl,
  Animated,
} from 'react-native';
import { ChevronLeft, Search, Filter, Droplet, MapPin, Clock, AlertCircle, AlertTriangle, RotateCw, HandHeart } from 'lucide-react-native';
import LinearGradient from 'react-native-linear-gradient';
import { PageBackground } from './PageBackground';
import { requestApi } from '../services/api';
import { useAppTheme } from './ThemeContext';

const BLOOD_GROUPS = ['All', 'O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];
const URGENCY_LEVELS = ['All', 'normal', 'urgent', 'emergency'];

interface AllRequestsScreenProps {
  token: string | null;
  onBack: () => void;
  onViewDetails: (request: any) => void;
}

export const AllRequestsScreen: React.FC<AllRequestsScreenProps> = ({
  token,
  onBack,
  onViewDetails,
}) => {
  const { isLightTheme } = useAppTheme();
  const lightText = isLightTheme ? styles.textDark : null;
  const mutedText = isLightTheme ? styles.textMutedLight : null;
  const lightCard = isLightTheme ? styles.cardLight : null;
  const lightInput = isLightTheme ? styles.inputLight : null;
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBloodGroup, setSelectedBloodGroup] = useState('All');
  const [selectedUrgency, setSelectedUrgency] = useState('All');
  const [cityFilter, setCityFilter] = useState('');

  const [showFilters, setShowFilters] = useState(false);

  // Animation for filter panel
  const [filterHeight] = useState(new Animated.Value(0));

  const fetchRequests = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const queryParams: Record<string, string> = {};
      
      if (searchQuery.trim()) queryParams.search = searchQuery.trim();
      if (selectedBloodGroup !== 'All') queryParams.bloodGroup = selectedBloodGroup;
      if (selectedUrgency !== 'All') queryParams.urgency = selectedUrgency;
      if (cityFilter.trim()) queryParams.city = cityFilter.trim();

      const result = await requestApi.getAllActive(token, queryParams);
      if (result?.success) {
        setRequests(result.data || []);
      } else {
        setError(result?.message || 'Unable to sync active emergency feeds.');
      }
    } catch (e: any) {
      console.error('Fetch all active requests failed:', e);
      setError(e?.message || 'A network error occurred. Please verify your connection status and try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBloodGroup, selectedUrgency]);

  useEffect(() => {
    Animated.timing(filterHeight, {
      toValue: showFilters ? 1 : 0,
      duration: 250,
      useNativeDriver: false,
    }).start();
  }, [showFilters, filterHeight]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchRequests();
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedBloodGroup('All');
    setSelectedUrgency('All');
    setCityFilter('');
    setTimeout(fetchRequests, 100);
  };

  const getTimeRemaining = (neededBy: string) => {
    if (!neededBy) return 'ASAP';
    const neededDate = new Date(neededBy);
    const now = new Date();
    const diffTime = neededDate.getTime() - now.getTime();
    if (diffTime <= 0) {
      return 'Lapsed / ASAP';
    }
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      const diffHours = Math.ceil(diffTime / (1000 * 60 * 60));
      if (diffHours <= 1) {
        return 'Needed in <1 hr';
      }
      return `Needed in ${diffHours} hrs`;
    }
    return `Needed in ${diffDays} days`;
  };

  const getUrgencyStyles = (urgency: string, status: string) => {
    if (status === 'accepted') {
      return {
        cardBorder: styles.cardAccepted,
        badgeColors: ['#065F46', '#059669'],
        text: 'Accepted',
        badgeText: styles.badgeTextAccepted,
      };
    }
    
    switch (urgency) {
      case 'emergency':
        return {
          cardBorder: styles.cardEmergency,
          badgeColors: ['#991B1B', '#DC2626'],
          text: 'Emergency',
          badgeText: styles.badgeTextEmergency,
        };
      case 'urgent':
        return {
          cardBorder: styles.cardUrgent,
          badgeColors: ['#9A3412', '#D97706'],
          text: 'Urgent',
          badgeText: styles.badgeTextUrgent,
        };
      default:
        return {
          cardBorder: styles.cardNormal,
          badgeColors: ['#374151', '#4B5563'],
          text: 'Normal',
          badgeText: styles.badgeTextNormal,
        };
    }
  };

  return (
    <PageBackground style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack} activeOpacity={0.7}>
          <ChevronLeft color={isLightTheme ? '#0F172A' : '#FFF'} size={28} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={[styles.title, lightText]}>Blood Requests</Text>
          <Text style={styles.subtitle}>Find urgent blood needs near you</Text>
        </View>
        <View style={styles.telemetryBadge}>
          <LinearGradient
            colors={['rgba(229, 9, 20, 0.2)', 'rgba(229, 9, 20, 0.05)']}
            style={styles.telemetryGrad}
          >
            <Text style={styles.telemetryText}>{requests.length} Active</Text>
          </LinearGradient>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={[styles.searchInputWrapper, lightInput]}>
          <Search color="#9CA3AF" size={20} style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, lightText]}
            placeholder="Search hospital, city, patient..."
            placeholderTextColor={isLightTheme ? '#94A3B8' : 'rgba(255, 255, 255, 0.4)'}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={fetchRequests}
            returnKeyType="search"
          />
        </View>
        <TouchableOpacity 
          style={[styles.filterBtn, isLightTheme && styles.filterBtnLight, showFilters && styles.filterBtnActive]} 
          onPress={() => setShowFilters(!showFilters)}
          activeOpacity={0.7}
        >
          <Filter color={showFilters ? "#FFF" : isLightTheme ? '#64748B' : "#9CA3AF"} size={20} />
        </TouchableOpacity>
      </View>

      {/* Collapsible Filters Panel */}
      {showFilters && (
        <Animated.View style={[styles.filtersPanel, lightCard, {
          opacity: filterHeight,
          transform: [{
            translateY: filterHeight.interpolate({
              inputRange: [0, 1],
              outputRange: [-15, 0]
            })
          }]
        }]}>
          <Text style={[styles.filterSectionTitle, mutedText]}>Blood Group Required</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsContainer}>
            {BLOOD_GROUPS.map(bg => (
              <TouchableOpacity
                key={bg}
                style={[styles.chip, isLightTheme && styles.chipLight, selectedBloodGroup === bg && styles.chipActive]}
                onPress={() => setSelectedBloodGroup(bg)}
                activeOpacity={0.7}
              >
                <Text style={[styles.chipText, mutedText, selectedBloodGroup === bg && styles.chipTextActive]}>{bg}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={[styles.filterSectionTitle, mutedText]}>Urgency Level</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsContainer}>
            {URGENCY_LEVELS.map(urg => (
              <TouchableOpacity
                key={urg}
                style={[styles.chip, isLightTheme && styles.chipLight, selectedUrgency === urg && styles.chipActive]}
                onPress={() => setSelectedUrgency(urg)}
                activeOpacity={0.7}
              >
                <Text style={[styles.chipText, mutedText, selectedUrgency === urg && styles.chipTextActive]}>
                  {urg.charAt(0).toUpperCase() + urg.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={styles.filterActions}>
            <TextInput
              style={[styles.cityInput, lightInput, lightText]}
              placeholder="City location..."
              placeholderTextColor={isLightTheme ? '#94A3B8' : 'rgba(255, 255, 255, 0.3)'}
              value={cityFilter}
              onChangeText={setCityFilter}
              onSubmitEditing={fetchRequests}
            />
            <TouchableOpacity style={styles.clearBtn} onPress={clearFilters} activeOpacity={0.7}>
              <Text style={styles.clearBtnText}>Clear</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.applyBtn} onPress={fetchRequests} activeOpacity={0.7}>
              <Text style={styles.applyBtnText}>Apply</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      )}

      {/* Main Board Content */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={handleRefresh} 
            tintColor="#E50914" 
            colors={["#E50914"]}
            progressBackgroundColor={isLightTheme ? '#FFFFFF' : 'rgba(255,255,255,0.06)'}
          />
        }
      >
        {loading && !refreshing ? (
          <View style={styles.skeletonContainer}>
            {[1, 2, 3].map((i) => (
              <View key={i} style={styles.skeletonCard}>
                <View style={styles.skeletonHeader}>
                  <View style={styles.skeletonCircle} />
                  <View style={styles.skeletonTitleGroup}>
                    <View style={styles.skeletonLineLong} />
                    <View style={styles.skeletonLineShort} />
                  </View>
                </View>
                <View style={styles.skeletonBody}>
                  <View style={styles.skeletonLineMedium} />
                  <View style={styles.skeletonLineLong} />
                </View>
              </View>
            ))}
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <AlertTriangle color="#EF4444" size={54} style={styles.errorIcon} />
            <Text style={styles.errorTitle}>Telemetry Sync Failure</Text>
            <Text style={[styles.errorSubtitle, mutedText]}>{error}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={fetchRequests} activeOpacity={0.7}>
              <RotateCw size={16} color="#FFF" style={styles.retryIcon} />
              <Text style={styles.retryBtnText}>Retry Connection</Text>
            </TouchableOpacity>
          </View>
        ) : requests.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Droplet color="rgba(255, 255, 255, 0.2)" size={54} style={{ marginBottom: 16 }} />
            <Text style={[styles.emptyTitle, lightText]}>No Emergency Feeds</Text>
            <Text style={[styles.emptySubtitle, mutedText]}>No requests found matching current filter parameters.</Text>
            <TouchableOpacity style={styles.clearBtnOutline} onPress={clearFilters} activeOpacity={0.7}>
              <Text style={styles.clearBtnOutlineText}>Reset Feeds</Text>
            </TouchableOpacity>
          </View>
        ) : (
          requests.map((req) => {
            const urgencyStyles = getUrgencyStyles(req.urgency, req.status);
            
            return (
              <TouchableOpacity
                key={req._id || req.requestId}
                style={[styles.card, lightCard, urgencyStyles.cardBorder]}
                onPress={() => onViewDetails(req)}
                activeOpacity={0.9}
              >
                <View style={styles.cardHeader}>
                  <LinearGradient 
                    colors={urgencyStyles.badgeColors} 
                    style={styles.bloodGroupBadge}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Text style={styles.bloodGroupText}>{req.bloodGroup}</Text>
                  </LinearGradient>
                  
                  <View style={styles.cardTitleSection}>
                    <Text style={[styles.patientName, lightText]} numberOfLines={1}>
                      {req.patientName}
                    </Text>
                    <Text style={[styles.hospitalText, mutedText]} numberOfLines={1}>
                      {req.hospital}
                    </Text>
                  </View>

                  <View style={[styles.urgencyPill, urgencyStyles.badgeText]}>
                    <View style={[
                      styles.urgencyDot, 
                      { backgroundColor: urgencyStyles.badgeColors[1] }
                    ]} />
                    <Text style={[styles.urgencyText, { color: '#FFF' }]}>
                      {urgencyStyles.text}
                    </Text>
                  </View>
                </View>

                <View style={styles.cardBody}>
                  <View style={styles.infoGrid}>
                    <View style={styles.infoRow}>
                      <MapPin size={15} color="rgba(255, 255, 255, 0.4)" />
                      <Text style={[styles.infoText, mutedText]} numberOfLines={1}>{req.city}</Text>
                    </View>
                    <View style={styles.infoRow}>
                      <HandHeart size={15} color="rgba(255, 255, 255, 0.4)" />
                      <Text style={[styles.infoText, mutedText]}>{req.units} Units Needed</Text>
                    </View>
                  </View>

                  <View style={styles.timelineRow}>
                    <Clock size={14} color="#EF4444" style={styles.clockIcon} />
                    <Text style={styles.timelineText}>
                      Deadline: <Text style={styles.timelineBold}>{req.neededBy ? new Date(req.neededBy).toLocaleDateString() : 'ASAP'}</Text>
                      {req.neededBy && ` (${getTimeRemaining(req.neededBy)})`}
                    </Text>
                  </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.cardFooter}>
                  <Text style={[styles.dateText, mutedText]}>
                    Posted {new Date(req.createdAt).toLocaleDateString()}
                  </Text>
                  <TouchableOpacity 
                    style={styles.detailsBtn} 
                    onPress={() => onViewDetails(req)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.detailsBtnText}>Control Room Details</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </PageBackground>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row', 
    alignItems: 'center',
    paddingHorizontal: 20, 
    paddingTop: 20, 
    paddingBottom: 16,
  },
  backBtn: { 
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerTitleContainer: { flex: 1 },
  title: { color: '#FFF', fontSize: 22, fontWeight: '800', letterSpacing: 0.5 },
  subtitle: { color: 'rgba(255, 99, 107, 0.8)', fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, marginTop: 2 },
  
  telemetryBadge: {
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(229, 9, 20, 0.3)',
  },
  telemetryGrad: {
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  telemetryText: {
    color: '#FF3B47',
    fontSize: 12,
    fontWeight: '700',
  },

  searchContainer: {
    flexDirection: 'row', 
    paddingHorizontal: 20, 
    marginBottom: 16, 
    gap: 10,
  },
  searchInputWrapper: {
    flex: 1, 
    flexDirection: 'row', 
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 14, 
    paddingHorizontal: 14, 
    height: 50,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, color: '#FFF', fontSize: 14, fontWeight: '500' },
  filterBtn: {
    width: 50, 
    height: 50, 
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center', 
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  filterBtnActive: { 
    backgroundColor: 'rgba(229,9,20,0.15)', 
    borderColor: '#E50914',
  },

  filtersPanel: {
    backgroundColor: 'rgba(20, 20, 20, 0.75)',
    marginHorizontal: 20, 
    borderRadius: 18, 
    padding: 16, 
    marginBottom: 16,
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.06)',
  },
  filterSectionTitle: { 
    color: 'rgba(255,255,255,0.6)', 
    fontSize: 12, 
    fontWeight: '700', 
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  chipsContainer: { 
    paddingBottom: 14, 
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16, 
    paddingVertical: 8,
    borderRadius: 20, 
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.05)',
    marginRight: 8,
  },
  chipActive: { 
    backgroundColor: 'rgba(229,9,20,0.2)', 
    borderColor: '#E50914',
  },
  chipText: { color: 'rgba(255,255,255,0.6)', fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: '#FFF', fontWeight: 'bold' },
  filterActions: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  cityInput: {
    flex: 1, 
    height: 42, 
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 10, 
    paddingHorizontal: 12, 
    color: '#FFF', 
    fontSize: 13,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  clearBtn: { paddingHorizontal: 12, paddingVertical: 10 },
  clearBtnText: { color: 'rgba(255,255,255,0.5)', fontSize: 13, fontWeight: '600' },
  applyBtn: { 
    backgroundColor: '#E50914', 
    paddingHorizontal: 18, 
    paddingVertical: 11, 
    borderRadius: 10,
  },
  applyBtnText: { color: '#FFF', fontSize: 13, fontWeight: 'bold' },

  scrollContent: { paddingBottom: 100, paddingHorizontal: 20 },
  loadingContainer: { padding: 60, alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: 'rgba(255,255,255,0.5)', fontSize: 14, marginTop: 12, fontWeight: '500' },
  
  skeletonContainer: { gap: 16 },
  skeletonCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  skeletonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  skeletonCircle: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  skeletonTitleGroup: {
    flex: 1,
    marginLeft: 12,
    gap: 6,
  },
  skeletonLineLong: {
    height: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 4,
    width: '75%',
  },
  skeletonLineShort: {
    height: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 4,
    width: '40%',
  },
  skeletonBody: {
    gap: 8,
    marginTop: 4,
  },
  skeletonLineMedium: {
    height: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 4,
    width: '60%',
  },

  errorContainer: { padding: 40, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 20, borderWidth: 1, borderColor: 'rgba(239, 68, 68, 0.1)', marginTop: 20 },
  errorIcon: { marginBottom: 16 },
  errorTitle: { color: '#FF3B3B', fontSize: 18, fontWeight: '800', marginBottom: 8 },
  errorSubtitle: { color: 'rgba(255,255,255,0.5)', fontSize: 13, textAlign: 'center', lineHeight: 18, marginBottom: 20 },
  retryBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#DC2626', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12 },
  retryIcon: { marginRight: 8 },
  retryBtnText: { color: '#FFF', fontSize: 14, fontWeight: '700' },

  emptyContainer: { alignItems: 'center', paddingTop: 60, paddingHorizontal: 20 },
  emptyTitle: { color: '#FFF', fontSize: 18, fontWeight: '800', marginBottom: 8 },
  emptySubtitle: { color: 'rgba(255,255,255,0.4)', fontSize: 14, textAlign: 'center', marginBottom: 24, lineHeight: 20 },
  clearBtnOutline: {
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 24, 
    paddingVertical: 12, 
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  clearBtnOutlineText: { color: '#FFF', fontWeight: '700', fontSize: 13 },

  card: {
    backgroundColor: 'rgba(25, 25, 25, 0.6)',
    borderRadius: 20, 
    padding: 16, 
    marginBottom: 16,
    borderWidth: 1.5,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  cardEmergency: {
    borderColor: 'rgba(220, 38, 38, 0.6)',
    shadowColor: '#DC2626',
    elevation: 8,
  },
  cardUrgent: {
    borderColor: 'rgba(217, 119, 6, 0.6)',
    shadowColor: '#D97706',
    elevation: 6,
  },
  cardNormal: {
    borderColor: 'rgba(255, 255, 255, 0.08)',
    shadowColor: '#000',
    elevation: 2,
  },
  cardAccepted: {
    borderColor: 'rgba(5, 150, 105, 0.6)',
    shadowColor: '#059669',
    elevation: 7,
  },

  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  bloodGroupBadge: {
    width: 48, 
    height: 48, 
    borderRadius: 14,
    justifyContent: 'center', 
    alignItems: 'center', 
    marginRight: 12,
  },
  bloodGroupText: { color: '#FFF', fontSize: 18, fontWeight: '900' },
  cardTitleSection: { flex: 1 },
  patientName: { color: '#FFF', fontSize: 16, fontWeight: '800', marginBottom: 2 },
  hospitalText: { color: 'rgba(255,255,255,0.4)', fontSize: 12, fontWeight: '500' },
  
  urgencyPill: {
    flexDirection: 'row', 
    alignItems: 'center',
    paddingHorizontal: 10, 
    paddingVertical: 5,
    borderRadius: 12, 
  },
  badgeTextEmergency: { backgroundColor: 'rgba(220, 38, 38, 0.15)' },
  badgeTextUrgent: { backgroundColor: 'rgba(217, 119, 6, 0.15)' },
  badgeTextNormal: { backgroundColor: 'rgba(255, 255, 255, 0.06)' },
  badgeTextAccepted: { backgroundColor: 'rgba(5, 150, 105, 0.15)' },

  urgencyDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  urgencyText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },

  cardBody: { marginBottom: 14 },
  infoGrid: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    gap: 12,
    marginBottom: 10,
  },
  infoRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 6,
  },
  infoText: { color: 'rgba(255, 255, 255, 0.8)', fontSize: 13, fontWeight: '500' },
  
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.06)',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  clockIcon: { marginRight: 6 },
  timelineText: { color: '#FFA3A8', fontSize: 12, fontWeight: '500' },
  timelineBold: { fontWeight: '700' },

  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.06)', marginBottom: 14 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dateText: { color: 'rgba(255,255,255,0.3)', fontSize: 11, fontWeight: '500' },
  detailsBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    paddingVertical: 8, 
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  detailsBtnText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  cardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(15,23,42,0.10)',
    shadowColor: '#94A3B8',
    shadowOpacity: 0.16,
  },
  inputLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(15,23,42,0.10)',
  },
  chipLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(15,23,42,0.10)',
  },
  filterBtnLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(15,23,42,0.10)',
  },
  textDark: {
    color: '#0F172A',
  },
  textMutedLight: {
    color: '#64748B',
  },
});
