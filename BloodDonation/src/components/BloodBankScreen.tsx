import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
  Linking,
  Platform,
  PermissionsAndroid,
  RefreshControl,
  TextInput
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  MapPin,
  Phone,
  Globe,
  Navigation,
  Clock,
  RefreshCw,
  Search,
  AlertCircle,
  Building2,
  Droplet
} from 'lucide-react-native';
import Geolocation from '@react-native-community/geolocation';
import { PageBackground } from './PageBackground';
import { bloodBankApi } from '../services/api';
import { BloodBankMap } from './BloodBankMap';
import { useAppTheme } from './ThemeContext';

const RADII = [10, 25, 50, 100, 200];
type ViewMode = 'list' | 'map';

type BloodFacility = {
  id: string;
  placeId: string;
  name: string;
  parentHospitalName?: string;
  facilityType: string;
  address: string;
  city?: string;
  latitude: number | null;
  longitude: number | null;
  distanceKm: string | number;
  phone?: string | null;
  website?: string | null;
  googleMapsUrl?: string | null;
  openingHours?: string;
  isOpen24x7?: boolean;
  source: string;
};

const toNumberOrNull = (value: any): number | null => {
  if (value === undefined || value === null || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

const getDistanceLabel = (value: any) => {
  if (value === undefined || value === null || value === '') return 'N/A';
  const n = Number(value);
  return Number.isFinite(n) ? n.toFixed(1) : value;
};

const getBankCoordinates = (bank: any) => {
  const latitude =
    toNumberOrNull(bank.latitude) ??
    toNumberOrNull(bank.lat) ??
    toNumberOrNull(bank.location?.latitude) ??
    toNumberOrNull(bank.location?.lat) ??
    toNumberOrNull(bank.coordinates?.latitude) ??
    toNumberOrNull(bank.coordinates?.lat) ??
    toNumberOrNull(bank.location?.coordinates?.[1]);

  const longitude =
    toNumberOrNull(bank.longitude) ??
    toNumberOrNull(bank.lng) ??
    toNumberOrNull(bank.location?.longitude) ??
    toNumberOrNull(bank.location?.lng) ??
    toNumberOrNull(bank.coordinates?.longitude) ??
    toNumberOrNull(bank.coordinates?.lng) ??
    toNumberOrNull(bank.location?.coordinates?.[0]);

  return { latitude, longitude };
};

const normalizeBloodFacilities = (items: any[] = []): BloodFacility[] => {
  return items
    .map((bank: any, index: number) => {
      const { latitude, longitude } = getBankCoordinates(bank);
      const facilityType = bank.type || bank.facilityType || bank.category || 'blood_bank';

      const name =
        facilityType === 'hospital_blood_bank' || facilityType === 'hospital_blood_unit'
          ? bank.parentHospitalName
            ? `${bank.parentHospitalName} Blood Bank`
            : bank.facilityName || bank.name || bank.title || 'Blood Facility'
          : bank.facilityName || bank.name || bank.title || 'Blood Facility';

      const address =
        bank.address ||
        bank.vicinity ||
        bank.formatted_address ||
        [bank.area, bank.city, bank.state].filter(Boolean).join(', ') ||
        'Address not available';

      const id = String(bank._id || bank.id || bank.place_id || bank.placeId || `${name}-${index}`);

      return {
        id,
        placeId: String(bank._id || bank.id || bank.place_id || bank.placeId || id),
        name,
        parentHospitalName: bank.parentHospitalName,
        facilityType,
        address,
        city: bank.city,
        latitude,
        longitude,
        distanceKm: getDistanceLabel(bank.distanceKm ?? bank.distance ?? bank.distance_km),
        phone: bank.mobile || bank.phone || bank.phoneNumber || bank.contactNumber || null,
        website: bank.website || bank.url || null,
        googleMapsUrl:
          bank.googleMapsUrl ||
          bank.mapsUrl ||
          (latitude && longitude
            ? `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`
            : null),
        openingHours: bank.available24x7
          ? '24/7'
          : bank.openingHours || [bank.openingTime, bank.closingTime].filter(Boolean).join(' - '),
        isOpen24x7: Boolean(bank.available24x7 || bank.isOpen24x7),
        source: bank.source || (bank.isVerified ? 'Verified' : 'Database'),
      };
    })
    .filter((bank) => bank.name && bank.name !== 'Blood Facility');
};

const hasValidCoordinates = (bank: BloodFacility) => {
  return (
    typeof bank.latitude === 'number' &&
    typeof bank.longitude === 'number' &&
    Number.isFinite(bank.latitude) &&
    Number.isFinite(bank.longitude) &&
    !(bank.latitude === 0 && bank.longitude === 0)
  );
};

export const BloodBankScreen = () => {
  const { isLightTheme } = useAppTheme();
  const [banks, setBanks] = useState<BloodFacility[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [locationDenied, setLocationDenied] = useState(false);
  const [radius, setRadius] = useState(200);
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('list');

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const fetchIdRef = useRef(0);

  const mapBanks = useMemo(() => banks.filter(hasValidCoordinates), [banks]);

  useEffect(() => {
    requestLocationPermission();
  }, []);

  useEffect(() => {
    fetchBanks();
  }, [location, radius]);

  const requestLocationPermission = async () => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Permission',
            message: 'We need your location to find nearby blood banks.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );

        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          getLocation();
        } else {
          setLocationDenied(true);
          fetchBanks(false);
        }
      } else {
        getLocation();
      }
    } catch (err) {
      console.warn('Location permission error:', err);
      setLocationDenied(true);
      fetchBanks(false);
    }
  };

  const getLocation = () => {
    Geolocation.getCurrentPosition(
      (position) => {
        setLocationDenied(false);
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (geoError) => {
        console.warn('Geolocation Error:', geoError.message);
        setLocationDenied(true);
        fetchBanks(false);
      },
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 }
    );
  };

  const filterBySearch = useCallback((items: BloodFacility[]) => {
    const term = search.trim().toLowerCase();
    if (!term) return items;

    return items.filter((b) =>
      b.name?.toLowerCase().includes(term) ||
      b.address?.toLowerCase().includes(term) ||
      b.city?.toLowerCase().includes(term)
    );
  }, [search]);

  const fetchBanks = async (useCurrentLocation = true) => {
    const currentFetchId = ++fetchIdRef.current;
    setLoading(true);
    setError(null);
    setWarning(null);

    try {
      let rawData: any[] = [];
      let fallbackUsed = false;

      if (useCurrentLocation && location) {
        try {
          const nearbyResponse = await bloodBankApi.fetchNearbyBloodBanks(location.lat, location.lng, radius);
          rawData = nearbyResponse?.data || [];
        } catch (nearbyError) {
          console.warn('Nearby blood bank fetch failed. Falling back to approved records:', nearbyError);
          fallbackUsed = true;
        }
      }

      if (!rawData.length) {
        try {
          const approvedResponse = await bloodBankApi.fetchApprovedBloodBanks(search);
          rawData = approvedResponse?.data || [];
        } catch (approvedError) {
          console.warn('Approved blood bank fallback failed:', approvedError);

          if (banks.length > 0) {
            setWarning('Could not refresh blood banks. Showing previously loaded records.');
            return;
          }

          throw approvedError;
        }
      }

      const normalizedData = filterBySearch(normalizeBloodFacilities(rawData));
      if (currentFetchId !== fetchIdRef.current) return;

      // Console logs to verify blood banks coordinates
      const totalLoaded = normalizedData.length;
      const validCoords = normalizedData.filter(hasValidCoordinates).length;
      const invalidCoords = totalLoaded - validCoords;
      console.log(`[BloodBankScreen] Total blood banks loaded: ${totalLoaded}`);
      console.log(`[BloodBankScreen] Banks with valid coordinates: ${validCoords}`);
      console.log(`[BloodBankScreen] Banks without coordinates: ${invalidCoords}`);

      setBanks(normalizedData);

      if (fallbackUsed) {
        setWarning('Nearby search failed, so verified database records are shown.');
      }

      fadeAnim.setValue(0);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }).start();
    } catch (err: any) {
      const message = err?.response?.data?.message || err?.message || 'Unable to fetch blood banks. Please try again.';
      setError(message);
    } finally {
      if (currentFetchId === fetchIdRef.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    if (!location && !locationDenied) {
      requestLocationPermission();
      return;
    }
    fetchBanks();
  };

  const handleCall = (phone?: string | null) => {
    if (!phone) return;
    Linking.openURL(`tel:${phone}`);
  };

  const handleWebsite = (url?: string | null) => {
    if (!url) return;
    const finalUrl = url.startsWith('http://') || url.startsWith('https://') ? url : `https://${url}`;
    Linking.openURL(finalUrl).catch(() => console.error('Could not open website'));
  };

  const handleDirections = (lat?: number | null, lng?: number | null, googleMapsUrl?: string | null) => {
    if (googleMapsUrl) {
      Linking.openURL(googleMapsUrl);
      return;
    }

    if (typeof lat === 'number' && typeof lng === 'number') {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
      Linking.openURL(url);
    }
  };

  const lightText = isLightTheme ? styles.textDark : null;
  const mutedText = isLightTheme ? styles.textMutedLight : null;
  const lightCard = isLightTheme ? styles.cardLight : null;
  const lightInput = isLightTheme ? styles.inputLight : null;

  const renderBankCard = (bank: BloodFacility, index: number) => (
    <View key={bank.id || index} style={[styles.card, lightCard]}>
      <View style={styles.cardTop}>
        <View style={styles.iconBox}>
          <Droplet size={24} color="#E50914" />
        </View>

        <View style={styles.cardInfo}>
          <Text style={[styles.bankName, lightText]}>{bank.name}</Text>

          {Boolean(bank.parentHospitalName) && (
            <Text style={[styles.hospitalNote, mutedText]}>Blood facility available inside {bank.parentHospitalName}</Text>
          )}

          {bank.facilityType === 'hospital_blood_bank' || bank.facilityType === 'hospital_blood_unit' ? (
            <View style={styles.typeBadge}><Text style={[styles.typeBadgeText, isLightTheme && styles.typeBadgeTextLight]}>Hospital Blood Unit</Text></View>
          ) : bank.facilityType === 'blood_storage_center' ? (
            <View style={styles.typeBadgeSecondary}><Text style={[styles.typeBadgeText, isLightTheme && styles.typeBadgeTextLight]}>Blood Storage Center</Text></View>
          ) : bank.facilityType === 'blood_component_center' ? (
            <View style={[styles.typeBadgeSecondary, { borderColor: 'rgba(168, 85, 247, 0.3)', backgroundColor: 'rgba(168, 85, 247, 0.15)' }]}>
              <Text style={[styles.typeBadgeText, { color: '#E9D5FF' }]}>Blood Component</Text>
            </View>
          ) : bank.facilityType === 'blood_donation_center' ? (
            <View style={[styles.typeBadge, { borderColor: 'rgba(239, 68, 68, 0.3)', backgroundColor: 'rgba(239, 68, 68, 0.15)' }]}>
              <Text style={[styles.typeBadgeText, { color: isLightTheme ? '#991B1B' : '#FEE2E2' }]}>Donation Center</Text>
            </View>
          ) : (
            <View style={[styles.typeBadge, { borderColor: 'rgba(239, 68, 68, 0.3)', backgroundColor: 'rgba(239, 68, 68, 0.15)' }]}>
              <Text style={[styles.typeBadgeText, { color: isLightTheme ? '#991B1B' : '#FEE2E2' }]}>Blood Bank</Text>
            </View>
          )}

          <Text style={[styles.bankAddress, mutedText]}>{bank.address}</Text>

          {bank.openingHours ? (
            <View style={styles.infoRow}>
              <Clock size={12} color="#B8B8B8" />
              <Text style={[styles.infoText, mutedText]}>{bank.isOpen24x7 ? 'Open 24/7' : bank.openingHours}</Text>
            </View>
          ) : null}

          <View style={[styles.sourceBadge, bank.source === 'Verified' ? styles.sourceVerified : bank.source === 'Google Places' ? styles.sourceGoogle : styles.sourceOsm]}>
            <Text style={styles.sourceText}>
              {bank.source === 'Verified' ? 'Verified Record' : bank.source === 'Google Places' ? 'Google Maps' : bank.source || 'Database'}
            </Text>
          </View>
        </View>

        <View style={[styles.distanceBadge, isLightTheme && styles.distanceBadgeLight]}>
          <Text style={styles.distanceText}>{bank.distanceKm} km</Text>
        </View>
      </View>

      <View style={[styles.cardActions, isLightTheme && styles.cardActionsLight]}>
        <TouchableOpacity style={[styles.actionBtn, isLightTheme && styles.actionBtnLight, !bank.phone && styles.actionBtnDisabled]} onPress={() => handleCall(bank.phone)} disabled={!bank.phone}>
          <Phone size={14} color={bank.phone ? (isLightTheme ? '#0F172A' : '#FFF') : '#6B7280'} />
          <Text style={[styles.actionText, isLightTheme && styles.actionTextLight, !bank.phone && styles.actionTextDisabled]}>Call</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.actionBtn, isLightTheme && styles.actionBtnLight, !bank.website && styles.actionBtnDisabled]} onPress={() => handleWebsite(bank.website)} disabled={!bank.website}>
          <Globe size={14} color={bank.website ? (isLightTheme ? '#0F172A' : '#FFF') : '#6B7280'} />
          <Text style={[styles.actionText, isLightTheme && styles.actionTextLight, !bank.website && styles.actionTextDisabled]}>Website</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.actionBtnPrimary, !hasValidCoordinates(bank) && styles.actionBtnDisabled]} onPress={() => handleDirections(bank.latitude, bank.longitude, bank.googleMapsUrl)} disabled={!hasValidCoordinates(bank) && !bank.googleMapsUrl}>
          <Navigation size={14} color="#FFF" />
          <Text style={styles.actionTextPrimary}>Directions</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderContent = () => {
    if (locationDenied && banks.length === 0 && !loading) {
      return (
        <View style={styles.centerContainer}>
          <MapPin size={48} color="#9CA3AF" />
          <Text style={[styles.emptyTitle, lightText]}>Location Access Needed</Text>
          <Text style={[styles.emptySubtitle, mutedText]}>Enable location to find nearby blood banks, or search by city.</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={requestLocationPermission}>
            <Text style={styles.retryBtnText}>Enable Location</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (loading && !refreshing) {
      return (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#E50914" />
          <Text style={[styles.loadingText, mutedText]}>Finding blood banks...</Text>
        </View>
      );
    }

    if (error && banks.length === 0) {
      return (
        <View style={styles.centerContainer}>
          <AlertCircle size={48} color="#E50914" />
          <Text style={[styles.emptyTitle, lightText]}>Unable to load blood banks</Text>
          <Text style={[styles.emptySubtitle, mutedText]}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => fetchBanks()}>
            <RefreshCw size={16} color="#FFF" />
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (banks.length === 0) {
      return (
        <View style={styles.centerContainer}>
          <Building2 size={48} color="#9CA3AF" />
          <Text style={[styles.emptyTitle, lightText]}>No Blood Banks Found</Text>
          <Text style={[styles.emptySubtitle, mutedText]}>Try increasing the search radius or search another city.</Text>
        </View>
      );
    }

    return (
      <Animated.View style={{ opacity: fadeAnim, paddingBottom: 100 }}>
        {warning ? <Text style={styles.warningText}>{warning}</Text> : null}
        <Text style={[styles.resultCountText, mutedText]}>Showing {banks.length} blood facilities{location ? ` within ${radius} km` : ''}</Text>
        {banks.map(renderBankCard)}
      </Animated.View>
    );
  };

  const handleMapToggle = () => {
    setViewMode('map');
    const lat = location?.lat;
    const lng = location?.lng;
    const url = lat && lng 
      ? `https://www.google.com/maps/search/blood+bank/@${lat},${lng},14z`
      : 'https://www.google.com/maps/search/?api=1&query=blood+bank';
    
    Linking.openURL(url).catch((err) => console.warn("Failed to open maps", err));
  };

  const renderMapContent = () => {
    const lat = location?.lat;
    const lng = location?.lng;
    const url = lat && lng 
      ? `https://www.google.com/maps/search/blood+bank/@${lat},${lng},14z`
      : 'https://www.google.com/maps/search/?api=1&query=blood+bank';

    return (
      <View style={styles.centerContainer}>
        <MapPin size={52} color="#E50914" />
        <Text style={[styles.emptyTitle, lightText]}>Google Maps Redirect</Text>
        <Text style={[styles.emptySubtitle, mutedText]}>
          Opening Google Maps search for nearby blood banks.
        </Text>
        <TouchableOpacity style={styles.retryBtn} onPress={() => Linking.openURL(url)}>
          <Navigation size={16} color="#FFF" />
          <Text style={styles.retryBtnText}>Open Google Maps</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, isLightTheme && styles.containerLight]}>
      <PageBackground style={styles.bg}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.headerTitle, lightText]}>Nearby Blood Banks</Text>
            <Text style={[styles.headerSubtitle, mutedText]}>Find trusted blood banks around you</Text>
          </View>

          <View style={[styles.viewToggle, isLightTheme && styles.viewToggleLight]}>
            <TouchableOpacity style={[styles.viewToggleBtn, viewMode === 'list' && styles.viewToggleBtnActive]} onPress={() => setViewMode('list')} activeOpacity={0.8}>
              <Text style={[styles.viewToggleBtnText, isLightTheme && styles.textMutedLight, viewMode === 'list' && styles.viewToggleBtnTextActive]}>List</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.viewToggleBtn, viewMode === 'map' && styles.viewToggleBtnActive]} onPress={handleMapToggle} activeOpacity={0.8}>
              <Text style={[styles.viewToggleBtnText, isLightTheme && styles.textMutedLight, viewMode === 'map' && styles.viewToggleBtnTextActive]}>Map</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.refreshBtn} onPress={onRefresh}>
            <RefreshCw size={20} color="#E50914" />
          </TouchableOpacity>
        </View>

        {viewMode === 'map' ? (
          <View style={{ flex: 1 }}>{renderMapContent()}</View>
        ) : (
          <>
            <Text style={[styles.infoNote, mutedText]}>Results are fetched from verified app records and nearby public records. Some facilities may be missing if coordinates are not saved.</Text>

            <View style={styles.filtersContainer}>
              <View style={[styles.searchBox, lightInput]}>
                <Search size={18} color="#9CA3AF" />
                <TextInput
                  style={[styles.searchInput, lightText]}
                  placeholder="Search blood bank, city, area..."
                  placeholderTextColor={isLightTheme ? '#94A3B8' : '#6B7280'}
                  value={search}
                  onChangeText={setSearch}
                  onSubmitEditing={() => fetchBanks()}
                  returnKeyType="search"
                />
              </View>

              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.radiusScroll}>
                {RADII.map((r) => (
                  <TouchableOpacity key={r} style={[styles.radiusChip, isLightTheme && styles.radiusChipLight, radius === r && styles.radiusChipActive]} onPress={() => setRadius(r)}>
                    <Text style={[styles.radiusText, mutedText, radius === r && styles.radiusTextActive]}>{r} km</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <ScrollView
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#E50914" />}
            >
              {renderContent()}
            </ScrollView>
          </>
        )}
      </PageBackground>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  containerLight: { backgroundColor: '#FFFFFF' },
  bg: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15 },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#FFF' },
  headerSubtitle: { fontSize: 13, color: '#9CA3AF', marginTop: 2 },
  refreshBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(229, 9, 20, 0.1)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(229, 9, 20, 0.2)' },
  viewToggle: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', marginRight: 10, overflow: 'hidden' },
  viewToggleLight: { backgroundColor: '#F8FAFC', borderColor: 'rgba(15,23,42,0.10)' },
  viewToggleBtn: { paddingHorizontal: 14, paddingVertical: 8, alignItems: 'center', justifyContent: 'center' },
  viewToggleBtnActive: { backgroundColor: '#E50914' },
  viewToggleBtnText: { fontSize: 12, fontWeight: '700', color: '#9CA3AF' },
  viewToggleBtnTextActive: { color: '#FFF' },
  filtersContainer: { paddingHorizontal: 20, marginBottom: 10 },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 12, paddingHorizontal: 14, height: 48, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', marginBottom: 12 },
  inputLight: { backgroundColor: '#FFFFFF', borderColor: 'rgba(15,23,42,0.12)' },
  searchInput: { flex: 1, marginLeft: 10, color: '#FFF', fontSize: 14 },
  radiusScroll: { gap: 8 },
  radiusChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  radiusChipLight: { backgroundColor: '#FFFFFF', borderColor: 'rgba(15,23,42,0.10)' },
  radiusChipActive: { backgroundColor: 'rgba(229, 9, 20, 0.15)', borderColor: '#E50914' },
  radiusText: { color: '#B8B8B8', fontSize: 12, fontWeight: '600' },
  radiusTextActive: { color: '#E50914', fontWeight: 'bold' },
  scrollContent: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 10 },
  centerContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, paddingBottom: 100 },
  emptyTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold', marginTop: 16 },
  emptySubtitle: { color: '#9CA3AF', fontSize: 14, textAlign: 'center', marginTop: 8, maxWidth: '90%', lineHeight: 20 },
  loadingText: { color: '#9CA3AF', fontSize: 14, marginTop: 16 },
  retryBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#E50914', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12, marginTop: 20, gap: 8 },
  retryBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
  mapWrapper: { flex: 1 },
  mapWarningText: { color: '#FBBF24', fontSize: 11, textAlign: 'center', paddingHorizontal: 20, paddingVertical: 8, backgroundColor: 'rgba(251, 191, 36, 0.1)' },
  warningText: { color: '#FBBF24', fontSize: 12, textAlign: 'center', marginBottom: 10, lineHeight: 17 },
  card: { backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(229, 9, 20, 0.2)' },
  cardLight: { backgroundColor: '#FFFFFF', borderColor: 'rgba(15,23,42,0.10)', shadowColor: '#94A3B8', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.16, shadowRadius: 18, elevation: 4 },
  cardTop: { flexDirection: 'row', marginBottom: 16 },
  iconBox: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(229, 9, 20, 0.1)', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  cardInfo: { flex: 1 },
  bankName: { color: '#FFF', fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  bankAddress: { color: '#B8B8B8', fontSize: 12, marginBottom: 6, lineHeight: 16 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  infoText: { color: '#B8B8B8', fontSize: 11 },
  distanceBadge: { backgroundColor: 'rgba(255,255,255,0.06)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', alignSelf: 'flex-start' },
  distanceBadgeLight: { backgroundColor: '#F8FAFC', borderColor: 'rgba(15,23,42,0.10)' },
  distanceText: { color: '#34D399', fontSize: 11, fontWeight: 'bold' },
  cardActions: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.08)', paddingTop: 16, gap: 10 },
  cardActionsLight: { borderTopColor: 'rgba(15,23,42,0.08)' },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.05)', paddingVertical: 10, borderRadius: 10, gap: 6 },
  actionBtnLight: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: 'rgba(15,23,42,0.08)' },
  actionBtnDisabled: { opacity: 0.5 },
  actionText: { color: '#FFF', fontSize: 12, fontWeight: '600' },
  actionTextLight: { color: '#0F172A' },
  actionTextDisabled: { color: '#6B7280' },
  actionBtnPrimary: { flex: 1.5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#E50914', paddingVertical: 10, borderRadius: 10, gap: 6 },
  actionTextPrimary: { color: '#FFF', fontSize: 12, fontWeight: 'bold' },
  hospitalNote: { color: '#9CA3AF', fontSize: 11, fontStyle: 'italic', marginBottom: 6 },
  typeBadge: { backgroundColor: 'rgba(234, 179, 8, 0.15)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, alignSelf: 'flex-start', marginBottom: 8, borderWidth: 1, borderColor: 'rgba(234, 179, 8, 0.3)' },
  typeBadgeSecondary: { backgroundColor: 'rgba(59, 130, 246, 0.15)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, alignSelf: 'flex-start', marginBottom: 8, borderWidth: 1, borderColor: 'rgba(59, 130, 246, 0.3)' },
  typeBadgeText: { color: '#E5E7EB', fontSize: 10, fontWeight: 'bold' },
  typeBadgeTextLight: { color: '#92400E' },
  sourceBadge: { alignSelf: 'flex-start', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, marginTop: 8 },
  sourceVerified: { backgroundColor: 'rgba(52, 211, 153, 0.2)' },
  sourceGoogle: { backgroundColor: 'rgba(96, 165, 250, 0.2)' },
  sourceOsm: { backgroundColor: 'rgba(156, 163, 175, 0.2)' },
  sourceText: { fontSize: 9, color: '#D1D5DB', fontWeight: 'bold' },
  infoNote: { color: '#9CA3AF', fontSize: 11, paddingHorizontal: 20, marginBottom: 10, fontStyle: 'italic', lineHeight: 16 },
  resultCountText: { color: '#34D399', fontSize: 12, fontWeight: 'bold', marginBottom: 12, textAlign: 'center' },
  textDark: { color: '#0F172A' },
  textMutedLight: { color: '#64748B' },
});
