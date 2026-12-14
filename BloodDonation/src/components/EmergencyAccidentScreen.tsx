import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  ActivityIndicator,
  Alert,
  Linking,
  Modal,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Geolocation from '@react-native-community/geolocation';
import { launchCamera, launchImageLibrary, Asset } from 'react-native-image-picker';
import {
  ChevronLeft,
  Camera,
  MapPin,
  Siren,
  Navigation,
  Phone,
  CheckCircle2,
  RefreshCw,
  Hospital,
  Image as ImageIcon,
  AlertTriangle,
  X,
  Clock,
} from 'lucide-react-native';
import { PageBackground } from './PageBackground';
import { COLORS } from './Colors';
import { useAppTheme } from './ThemeContext';
import { emergencyApi } from '../services/api';
import { useKeyboardBottomPadding } from '../hooks/useKeyboardBottomPadding';

const BLOOD_GROUPS = ['Any', 'O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

interface NearbyHospital {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  phone?: string;
  distanceKm: number;
  verified?: boolean;
  source?: string;
}

interface EmergencyAccidentScreenProps {
  user?: any;
  onBack: () => void;
}

export const EmergencyAccidentScreen: React.FC<EmergencyAccidentScreenProps> = ({
  user,
  onBack,
}) => {
  const insets = useSafeAreaInsets();
  const { isLightTheme } = useAppTheme();
  const keyboardPadding = useKeyboardBottomPadding();

  const lightText = isLightTheme ? styles.textDark : null;
  const mutedText = isLightTheme ? styles.textMutedLight : null;
  const lightCard = isLightTheme ? styles.cardLight : null;
  const lightInput = isLightTheme ? styles.inputLight : null;

  // Location state
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [addressLabel, setAddressLabel] = useState('');
  const [locating, setLocating] = useState(true);
  const [locationError, setLocationError] = useState<string | null>(null);

  // Photo state
  const [photoAsset, setPhotoAsset] = useState<Asset | null>(null);

  // Form state
  const [bloodGroup, setBloodGroup] = useState('Any');
  const [description, setDescription] = useState('');
  const [contact, setContact] = useState(user?.mobile || '');

  // Submission & Hospitals state
  const [submitting, setSubmitting] = useState(false);
  const [submittedAlertId, setSubmittedAlertId] = useState<string | null>(null);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [hospitals, setHospitals] = useState<NearbyHospital[]>([]);
  const [loadingHospitals, setLoadingHospitals] = useState(false);

  // Previous emergency requests list (10 per page + Load More)
  const [previousAlerts, setPreviousAlerts] = useState<any[]>([]);
  const [loadingAlerts, setLoadingAlerts] = useState(false);
  const [visibleAlertsCount, setVisibleAlertsCount] = useState(10);

  const requestLocationPermission = async (): Promise<boolean> => {
    if (Platform.OS !== 'android') return true;
    try {
      const grants = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
      ]);
      return (
        grants[PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION] === PermissionsAndroid.RESULTS.GRANTED ||
        grants[PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION] === PermissionsAndroid.RESULTS.GRANTED
      );
    } catch {
      return false;
    }
  };

  const requestCameraPermission = async (): Promise<boolean> => {
    if (Platform.OS !== 'android') return true;
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: 'Camera Permission',
          message: 'Allow camera access to click an accident photo for emergency response.',
          buttonPositive: 'Allow',
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch {
      return false;
    }
  };

  const fetchCurrentLocation = useCallback(async () => {
    setLocating(true);
    setLocationError(null);

    const hasPerm = await requestLocationPermission();
    if (!hasPerm) {
      setLocating(false);
      setLocationError('Location permission denied. Tap Retry to allow GPS.');
      return;
    }

    const onPosition = async (latitude: number, longitude: number) => {
      setCoords({ latitude, longitude });
      try {
        const geo = await emergencyApi.detectLocation(latitude, longitude);
        if (geo?.success && geo.data) {
          const shortParts = [geo.data.area, geo.data.city, geo.data.state].filter(Boolean);
          const uniqueShort = shortParts.filter((v, i, a) => a.indexOf(v) === i);
          setAddressLabel(geo.data.formattedAddress || uniqueShort.join(', '));
        }
      } catch {
        // Coordinates are still available even if reverse geocoding fails
      } finally {
        setLocating(false);
      }
    };

    Geolocation.getCurrentPosition(
      (pos) => {
        onPosition(pos.coords.latitude, pos.coords.longitude);
      },
      (firstErr) => {
        // Retry with high-accuracy GPS provider if network/coarse provider failed
        Geolocation.getCurrentPosition(
          (pos) => {
            onPosition(pos.coords.latitude, pos.coords.longitude);
          },
          (err) => {
            setLocating(false);
            const detail = err?.message || firstErr?.message || 'Unable to detect GPS location.';
            setLocationError(
              `${detail} (Please turn on Location/GPS on your phone or set a location in Emulator settings.)`
            );
          },
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
        );
      },
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 }
    );
  }, []);

  const fetchPreviousAlerts = useCallback(async () => {
    setLoadingAlerts(true);
    try {
      let storedIds: string[] = [];
      try {
        const raw = await AsyncStorage.getItem('myEmergencyAlertIds');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) storedIds = parsed;
        }
      } catch {}

      const effectiveMobile = user?.mobile || contact.trim();
      if (!user?._id && !effectiveMobile && storedIds.length === 0) {
        setPreviousAlerts([]);
        return;
      }

      try {
        const res = await emergencyApi.getMyAlerts({
          userId: user?._id,
          mobile: effectiveMobile || undefined,
          alertIds: storedIds,
        });
        if (res?.success && Array.isArray(res.data)) {
          setPreviousAlerts(res.data);
          return;
        }
      } catch {
        // Fallback if backend does not yet have /api/emergency-alerts/my-alerts
        const allRes = await emergencyApi.getAlerts();
        if (allRes?.success && Array.isArray(allRes.data)) {
          const cleanMob = String(effectiveMobile || '').replace(/\D/g, '').slice(-10);
          const filtered = allRes.data.filter((item: any) => {
            if (user?._id && item.reporterUserId === user._id) return true;
            if (cleanMob.length === 10 && String(item.contact || '').replace(/\D/g, '').endsWith(cleanMob)) return true;
            if (item.alertId && storedIds.includes(item.alertId)) return true;
            return false;
          });
          setPreviousAlerts(filtered);
        }
      }
    } catch (err) {
      console.warn('Could not fetch previous emergency alerts:', err);
    } finally {
      setLoadingAlerts(false);
    }
  }, [user?._id, user?.mobile, contact]);

  useEffect(() => {
    fetchCurrentLocation();
    fetchPreviousAlerts();
  }, [fetchCurrentLocation, fetchPreviousAlerts]);

  const handleTakePhoto = async () => {
    const hasCam = await requestCameraPermission();
    if (!hasCam) {
      Alert.alert('Camera Permission Needed', 'Please allow camera permission in settings to click an accident photo.');
      return;
    }

    const res = await launchCamera({
      mediaType: 'photo',
      quality: 0.8,
      maxWidth: 1600,
      maxHeight: 1600,
      saveToPhotos: false,
    });

    if (res.didCancel) return;
    if (res.errorCode) {
      Alert.alert('Camera Error', res.errorMessage || 'Could not open camera.');
      return;
    }
    if (res.assets && res.assets.length > 0) {
      setPhotoAsset(res.assets[0]);
    }
  };

  const handlePickFromGallery = async () => {
    const res = await launchImageLibrary({
      mediaType: 'photo',
      quality: 0.8,
      maxWidth: 1600,
      maxHeight: 1600,
    });

    if (res.didCancel) return;
    if (res.errorCode) {
      Alert.alert('Gallery Error', res.errorMessage || 'Could not open gallery.');
      return;
    }
    if (res.assets && res.assets.length > 0) {
      setPhotoAsset(res.assets[0]);
    }
  };

  const openHospitalDirections = (hospital: NearbyHospital) => {
    const dest = `${hospital.latitude},${hospital.longitude}`;
    const origin = coords ? `&origin=${coords.latitude},${coords.longitude}` : '';
    const url = `https://www.google.com/maps/dir/?api=1${origin}&destination=${dest}&travelmode=driving`;
    Linking.openURL(url).catch(() => {
      Alert.alert('Error', 'Unable to open Google Maps on this device.');
    });
  };

  const callHospital = (phone?: string) => {
    if (!phone) return;
    Linking.openURL(`tel:${phone.replace(/[^0-9+]/g, '')}`).catch(() => {
      Alert.alert('Error', 'Unable to place call.');
    });
  };

  const handleSubmitEmergency = async () => {
    if (!photoAsset?.uri) {
      Alert.alert('Photo Required', 'Please click an accident photo first so admin can verify and dispatch help.');
      return;
    }
    if (!coords) {
      Alert.alert('Location Required', 'Waiting for GPS location. Tap Refresh GPS and ensure location is turned on.');
      return;
    }

    setSubmitting(true);
    try {
      // 1. Upload clicked photo to Cloudinary via backend
      const formData = new FormData();
      formData.append('photo', {
        uri: photoAsset.uri,
        type: photoAsset.type || 'image/jpeg',
        name: photoAsset.fileName || `emergency_${Date.now()}.jpg`,
      } as any);

      const uploadRes = await emergencyApi.uploadPhoto(formData);
      if (!uploadRes?.success || !uploadRes.photoUrl) {
        throw new Error(uploadRes?.message || 'Failed to upload emergency photo.');
      }

      // 2. Submit emergency alert to Admin (send human-readable location name + exact lat/lng)
      const formattedLocation = addressLabel
        ? addressLabel
        : `Near ${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`;

      const alertRes = await emergencyApi.submitAlert({
        location: formattedLocation,
        latitude: coords.latitude,
        longitude: coords.longitude,
        address: addressLabel,
        photo: uploadRes.photoUrl,
        photoName: uploadRes.photoName || 'accident_photo.jpg',
        bloodGroup,
        description: description.trim() || 'Accident emergency reported via mobile SOS',
        reportedBy: user?.name || 'Mobile Citizen Bystander',
        contact: contact.trim() || user?.mobile || 'Mobile SOS Relay',
        reporterUserId: user?._id,
        source: 'mobile',
      });

      setSubmittedAlertId(alertRes?.data?.alertId || 'SOS-SUBMITTED');
      if (alertRes?.data?.alertId) {
        try {
          const raw = await AsyncStorage.getItem('myEmergencyAlertIds');
          const existing: string[] = raw ? JSON.parse(raw) : [];
          if (!existing.includes(alertRes.data.alertId)) {
            await AsyncStorage.setItem(
              'myEmergencyAlertIds',
              JSON.stringify([alertRes.data.alertId, ...existing])
            );
          }
        } catch {}
      }
      fetchPreviousAlerts();

      // 3. Fetch all hospitals within 5 km
      setLoadingHospitals(true);
      setShowSuccessPopup(true);
      try {
        const hospRes = await emergencyApi.getNearbyHospitals(coords.latitude, coords.longitude, 5);
        if (hospRes?.success && Array.isArray(hospRes.data)) {
          setHospitals(hospRes.data);
        }
      } catch (hospErr) {
        console.warn('Nearby hospital lookup error:', hospErr);
      } finally {
        setLoadingHospitals(false);
      }
    } catch (error: any) {
      Alert.alert('Submission Failed', error?.message || 'Could not send emergency request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageBackground variant="home" style={styles.flex1}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) }]}>
        <TouchableOpacity onPress={onBack} style={[styles.backBtn, isLightTheme && styles.backBtnLight]}>
          <ChevronLeft size={22} color={isLightTheme ? '#111827' : '#FFF'} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <View style={styles.headerBadge}>
            <Siren size={14} color="#FFF" />
            <Text style={styles.headerBadgeText}>EMERGENCY SOS</Text>
          </View>
          <Text style={[styles.headerTitle, lightText]}>Report Accident</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(insets.bottom, 16) + 120 + keyboardPadding }]}
      >
        {/* Auto Location Card */}
        <View style={[styles.card, lightCard]}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.cardTitleRow}>
              <MapPin size={18} color="#EF4444" />
              <Text style={[styles.cardTitle, lightText]}>Live Accident Location</Text>
            </View>
            <TouchableOpacity onPress={fetchCurrentLocation} style={styles.refreshBtn} disabled={locating}>
              <RefreshCw size={14} color="#EF4444" />
              <Text style={styles.refreshBtnText}>{locating ? 'Detecting...' : 'Refresh GPS'}</Text>
            </TouchableOpacity>
          </View>

          {locating ? (
            <View style={styles.locationLoading}>
              <ActivityIndicator size="small" color="#EF4444" />
              <Text style={[styles.locationSubText, mutedText]}>Fetching exact GPS coordinates automatically...</Text>
            </View>
          ) : coords ? (
            <View style={styles.locationBox}>
              <Text style={styles.coordsText}>
                {addressLabel || 'Location detected'}
              </Text>
              <Text style={styles.gpsOkText}>✓ Live location locked — will be sent to Admin</Text>
            </View>
          ) : (
            <View style={styles.locationErrorBox}>
              <AlertTriangle size={16} color="#F59E0B" />
              <Text style={styles.locationErrorText}>{locationError || 'Location unavailable'}</Text>
            </View>
          )}
        </View>

        {/* Accident Photo Capture Card */}
        <View style={[styles.card, lightCard]}>
          <View style={styles.cardTitleRow}>
            <Camera size={18} color="#EF4444" />
            <Text style={[styles.cardTitle, lightText]}>Accident Scene Photo *</Text>
          </View>
          <Text style={[styles.cardHelper, mutedText]}>
            Click a photo so Admin & emergency responders can assess the situation immediately.
          </Text>

          {photoAsset?.uri ? (
            <View style={styles.previewWrap}>
              <Image source={{ uri: photoAsset.uri }} style={styles.previewImage} resizeMode="cover" />
              <TouchableOpacity style={styles.retakeBtn} onPress={handleTakePhoto}>
                <Camera size={14} color="#FFF" />
                <Text style={styles.retakeBtnText}>Retake Photo</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.photoActionsRow}>
              <TouchableOpacity style={styles.cameraPrimaryBtn} onPress={handleTakePhoto} activeOpacity={0.85}>
                <Camera size={22} color="#FFF" />
                <Text style={styles.cameraPrimaryText}>Click Photo</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.gallerySecondaryBtn, isLightTheme && styles.gallerySecondaryBtnLight]}
                onPress={handlePickFromGallery}
                activeOpacity={0.85}
              >
                <ImageIcon size={20} color={isLightTheme ? '#374151' : '#E5E7EB'} />
                <Text style={[styles.gallerySecondaryText, lightText]}>Gallery</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Optional Emergency Details */}
        <View style={[styles.card, lightCard]}>
          <Text style={[styles.cardTitle, lightText, { marginBottom: 10 }]}>Emergency Details (Optional)</Text>

          <Text style={[styles.inputLabel, mutedText]}>Blood Group Needed (if known)</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ flexGrow: 0, marginBottom: 12 }}
            contentContainerStyle={styles.chipRow}
          >
            {BLOOD_GROUPS.map((bg) => (
              <TouchableOpacity
                key={bg}
                onPress={() => setBloodGroup(bg)}
                style={[
                  styles.chip,
                  isLightTheme && styles.chipLight,
                  bloodGroup === bg && styles.chipActive,
                ]}
              >
                <Text style={[styles.chipText, lightText, bloodGroup === bg && styles.chipTextActive]}>
                  {bg}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={[styles.inputLabel, mutedText]}>Your Contact Number</Text>
          <TextInput
            style={[styles.input, lightInput, lightText]}
            placeholder="10-digit mobile number"
            placeholderTextColor={isLightTheme ? '#9CA3AF' : '#6B7280'}
            keyboardType="phone-pad"
            value={contact}
            onChangeText={setContact}
          />

          <Text style={[styles.inputLabel, mutedText]}>Situation / Landmark Notes</Text>
          <TextInput
            style={[styles.input, styles.textArea, lightInput, lightText]}
            placeholder="e.g. Road accident near highway toll, 2 injured..."
            placeholderTextColor={isLightTheme ? '#9CA3AF' : '#6B7280'}
            multiline
            numberOfLines={3}
            value={description}
            onChangeText={setDescription}
          />
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitBtn, (submitting || !coords) && styles.submitBtnDisabled]}
          onPress={handleSubmitEmergency}
          disabled={submitting}
          activeOpacity={0.85}
        >
          {submitting ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <>
              <Siren size={20} color="#FFF" />
              <Text style={styles.submitBtnText}>Send Emergency Request to Admin</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Inline 5km Nearby Hospitals Section (after submission) */}
        {Boolean(submittedAlertId) && (
          <View style={[styles.card, lightCard, { marginTop: 18 }]}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.cardTitleRow}>
                <Hospital size={18} color="#10B981" />
                <Text style={[styles.cardTitle, lightText]}>Hospitals Within 5 km</Text>
              </View>
              <Text style={styles.countPill}>{hospitals.length} found</Text>
            </View>

            {loadingHospitals ? (
              <ActivityIndicator size="small" color="#EF4444" style={{ marginVertical: 16 }} />
            ) : hospitals.length === 0 ? (
              <Text style={[styles.cardHelper, mutedText]}>
                No hospitals found within 5 km. Tap Directions below or call 108 / 112 for ambulance.
              </Text>
            ) : (
              hospitals.map((h) => (
                <View key={h.id} style={[styles.hospitalItem, isLightTheme && styles.hospitalItemLight]}>
                  <View style={styles.hospitalTop}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.hospitalName, lightText]}>{h.name}</Text>
                      {!!h.address && (
                        <Text style={[styles.hospitalAddr, mutedText]} numberOfLines={2}>
                          {h.address}
                        </Text>
                      )}
                    </View>
                    <View style={styles.distBadge}>
                      <Text style={styles.distBadgeText}>{h.distanceKm} km</Text>
                    </View>
                  </View>

                  <View style={styles.hospitalActions}>
                    <TouchableOpacity
                      style={styles.directionsBtn}
                      onPress={() => openHospitalDirections(h)}
                      activeOpacity={0.85}
                    >
                      <Navigation size={14} color="#FFF" />
                      <Text style={styles.directionsBtnText}>Directions</Text>
                    </TouchableOpacity>

                    {!!h.phone && (
                      <TouchableOpacity
                        style={styles.callBtn}
                        onPress={() => callHospital(h.phone)}
                        activeOpacity={0.85}
                      >
                        <Phone size={14} color="#10B981" />
                        <Text style={styles.callBtnText}>Call</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              ))
            )}
          </View>
        )}
        {/* Previous Emergency Requests (10 at a time + Load More) */}
        <View style={[styles.card, lightCard, { marginTop: 18 }]}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.cardTitleRow}>
              <Clock size={18} color="#EF4444" />
              <Text style={[styles.cardTitle, lightText]}>Previous Emergency Requests</Text>
            </View>
            <TouchableOpacity onPress={fetchPreviousAlerts} disabled={loadingAlerts} style={styles.refreshBtn}>
              <RefreshCw size={13} color="#EF4444" />
              <Text style={styles.refreshBtnText}>{loadingAlerts ? 'Loading...' : 'Refresh'}</Text>
            </TouchableOpacity>
          </View>

          {loadingAlerts && previousAlerts.length === 0 ? (
            <ActivityIndicator size="small" color="#EF4444" style={{ marginVertical: 16 }} />
          ) : previousAlerts.length === 0 ? (
            <Text style={[styles.cardHelper, mutedText]}>
              No previous emergency requests found.
            </Text>
          ) : (
            <>
              {previousAlerts.slice(0, visibleAlertsCount).map((alertItem: any, idx: number) => {
                const isResolved = alertItem.status === 'resolved' || alertItem.status === 'stabilized';
                return (
                  <View
                    key={alertItem._id || alertItem.alertId || String(idx)}
                    style={[styles.hospitalItem, isLightTheme && styles.hospitalItemLight]}
                  >
                    <View style={styles.prevAlertRow}>
                      {Boolean(alertItem.photo) && (
                        <Image
                          source={{ uri: alertItem.photo }}
                          style={styles.prevAlertThumb}
                          resizeMode="cover"
                        />
                      )}
                      <View style={{ flex: 1 }}>
                        <View style={styles.prevAlertHeader}>
                          <Text style={[styles.hospitalName, lightText]} numberOfLines={1}>
                            {alertItem.alertId || 'SOS Alert'}
                          </Text>
                          <View style={[styles.statusBadge, isResolved ? styles.statusBadgeResolved : styles.statusBadgeCritical]}>
                            <Text style={[styles.statusBadgeText, isResolved ? styles.statusTextResolved : styles.statusTextCritical]}>
                              {(alertItem.status || 'critical').toUpperCase()}
                            </Text>
                          </View>
                        </View>
                        <Text style={[styles.hospitalAddr, lightText]} numberOfLines={2}>
                          {alertItem.title || alertItem.description || 'Accident Emergency'}
                        </Text>
                        <Text style={[styles.prevAlertMeta, mutedText]} numberOfLines={2}>
                          📍 {alertItem.location || 'Location recorded'}
                        </Text>
                        <Text style={[styles.prevAlertMeta, mutedText]}>
                          🩸 {alertItem.bloodGroup || 'Any'}  •  🕒 {alertItem.date || ''} {alertItem.time || ''}
                        </Text>
                      </View>
                    </View>
                  </View>
                );
              })}

              {previousAlerts.length > visibleAlertsCount && (
                <TouchableOpacity
                  style={styles.loadMoreBtn}
                  onPress={() => setVisibleAlertsCount((prev) => prev + 10)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.loadMoreText}>
                    Load More (Showing {Math.min(visibleAlertsCount, previousAlerts.length)} of {previousAlerts.length})
                  </Text>
                </TouchableOpacity>
              )}
            </>
          )}
        </View>
      </ScrollView>

      {/* Request Submitted Popup with 5km Hospital List */}
      <Modal
        visible={showSuccessPopup}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSuccessPopup(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, isLightTheme && styles.modalCardLight]}>
            <TouchableOpacity style={styles.modalClose} onPress={() => setShowSuccessPopup(false)}>
              <X size={20} color={isLightTheme ? '#374151' : '#D1D5DB'} />
            </TouchableOpacity>

            <View style={styles.successIconCircle}>
              <CheckCircle2 size={36} color="#10B981" />
            </View>
            <Text style={[styles.modalTitle, lightText]}>Request Submitted!</Text>
            <Text style={[styles.modalSub, mutedText]}>
              Emergency alert ({submittedAlertId}) with your photo and GPS location has been sent to Admin.
            </Text>

            <Text style={[styles.modalSectionTitle, lightText]}>
              Nearby Hospitals (within 5 km)
            </Text>

            {loadingHospitals ? (
              <View style={{ paddingVertical: 24, alignItems: 'center' }}>
                <ActivityIndicator size="small" color="#EF4444" />
                <Text style={[styles.cardHelper, mutedText, { marginTop: 8 }]}>
                  Finding nearest hospitals within 5 km...
                </Text>
              </View>
            ) : hospitals.length === 0 ? (
              <Text style={[styles.cardHelper, mutedText, { textAlign: 'center', marginVertical: 12 }]}>
                No hospitals returned within 5 km. Please dial 108 / 112 immediately.
              </Text>
            ) : (
              <ScrollView style={{ maxHeight: 280 }} showsVerticalScrollIndicator={false}>
                {hospitals.map((h) => (
                  <View key={h.id} style={[styles.hospitalItem, isLightTheme && styles.hospitalItemLight]}>
                    <View style={styles.hospitalTop}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.hospitalName, lightText]}>{h.name}</Text>
                        {!!h.address && (
                          <Text style={[styles.hospitalAddr, mutedText]} numberOfLines={2}>
                            {h.address}
                          </Text>
                        )}
                      </View>
                      <View style={styles.distBadge}>
                        <Text style={styles.distBadgeText}>{h.distanceKm} km</Text>
                      </View>
                    </View>
                    <View style={styles.hospitalActions}>
                      <TouchableOpacity
                        style={styles.directionsBtn}
                        onPress={() => openHospitalDirections(h)}
                      >
                        <Navigation size={14} color="#FFF" />
                        <Text style={styles.directionsBtnText}>Directions</Text>
                      </TouchableOpacity>
                      {!!h.phone && (
                        <TouchableOpacity
                          style={styles.callBtn}
                          onPress={() => callHospital(h.phone)}
                        >
                          <Phone size={14} color="#10B981" />
                          <Text style={styles.callBtnText}>Call</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                ))}
              </ScrollView>
            )}

            <TouchableOpacity
              style={styles.modalDoneBtn}
              onPress={() => setShowSuccessPopup(false)}
            >
              <Text style={styles.modalDoneText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </PageBackground>
  );
};

const styles = StyleSheet.create({
  flex1: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backBtnLight: {
    backgroundColor: 'rgba(17,24,39,0.06)',
  },
  headerCenter: { alignItems: 'center' },
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DC2626',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    marginBottom: 4,
  },
  headerBadgeText: { color: '#FFF', fontSize: 10, fontWeight: '800', letterSpacing: 0.6 },
  headerTitle: { color: '#FFF', fontSize: 18, fontWeight: '800' },
  scrollContent: { padding: 16, paddingBottom: 40 },
  card: {
    backgroundColor: 'rgba(20, 24, 34, 0.85)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  cardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  cardHelper: { color: '#9CA3AF', fontSize: 12, marginTop: 4, marginBottom: 12 },
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: 'rgba(239,68,68,0.12)',
  },
  refreshBtnText: { color: '#EF4444', fontSize: 12, fontWeight: '700' },
  locationLoading: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  locationSubText: { color: '#9CA3AF', fontSize: 13 },
  locationBox: {
    backgroundColor: 'rgba(16,185,129,0.08)',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(16,185,129,0.25)',
  },
  coordsText: { color: '#10B981', fontSize: 13, fontWeight: '800' },
  addressText: { color: '#E5E7EB', fontSize: 13, marginTop: 4, fontWeight: '600' },
  gpsOkText: { color: '#10B981', fontSize: 11, marginTop: 6, fontWeight: '600' },
  locationErrorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(245,158,11,0.12)',
    padding: 12,
    borderRadius: 10,
  },
  locationErrorText: { color: '#F59E0B', fontSize: 12, flex: 1 },
  photoActionsRow: { flexDirection: 'row', gap: 10 },
  cameraPrimaryBtn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#DC2626',
    paddingVertical: 14,
    borderRadius: 12,
  },
  cameraPrimaryText: { color: '#FFF', fontSize: 14, fontWeight: '800' },
  gallerySecondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  gallerySecondaryBtnLight: {
    backgroundColor: '#F3F4F6',
    borderColor: '#D1D5DB',
  },
  gallerySecondaryText: { color: '#E5E7EB', fontSize: 13, fontWeight: '700' },
  previewWrap: { position: 'relative', borderRadius: 12, overflow: 'hidden' },
  previewImage: { width: '100%', height: 200, borderRadius: 12 },
  retakeBtn: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.75)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  retakeBtnText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  inputLabel: { color: '#9CA3AF', fontSize: 12, fontWeight: '600', marginBottom: 6 },
  chipRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 2 },
  chip: {
    alignSelf: 'flex-start',
    height: 32,
    paddingHorizontal: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  chipLight: { backgroundColor: '#F3F4F6', borderColor: '#D1D5DB' },
  chipActive: { backgroundColor: '#DC2626', borderColor: '#DC2626' },
  chipText: { color: '#E5E7EB', fontSize: 12, fontWeight: '700' },
  chipTextActive: { color: '#FFF' },
  input: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#FFF',
    fontSize: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    marginBottom: 12,
  },
  inputLight: {
    backgroundColor: '#F9FAFB',
    borderColor: '#D1D5DB',
    color: '#111827',
  },
  textArea: { minHeight: 74, textAlignVertical: 'top', marginBottom: 0 },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: COLORS.primary || '#E50914',
    paddingVertical: 16,
    borderRadius: 14,
    shadowColor: '#E50914',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { color: '#FFF', fontSize: 15, fontWeight: '800' },
  countPill: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '700',
    backgroundColor: 'rgba(16,185,129,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  hospitalItem: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 12,
    padding: 12,
    marginTop: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  hospitalItemLight: {
    backgroundColor: '#F9FAFB',
    borderColor: '#E5E7EB',
  },
  hospitalTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  hospitalName: { color: '#FFF', fontSize: 14, fontWeight: '700' },
  hospitalAddr: { color: '#9CA3AF', fontSize: 12, marginTop: 2 },
  distBadge: {
    backgroundColor: 'rgba(239,68,68,0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  distBadgeText: { color: '#EF4444', fontSize: 11, fontWeight: '800' },
  hospitalActions: { flexDirection: 'row', gap: 10, marginTop: 10 },
  directionsBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#2563EB',
    paddingVertical: 9,
    borderRadius: 9,
  },
  directionsBtnText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(16,185,129,0.12)',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: 'rgba(16,185,129,0.3)',
  },
  callBtnText: { color: '#10B981', fontSize: 12, fontWeight: '700' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    padding: 18,
  },
  modalCard: {
    backgroundColor: '#141822',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  modalCardLight: { backgroundColor: '#FFFFFF', borderColor: '#E5E7EB' },
  modalClose: { alignSelf: 'flex-end', padding: 4 },
  successIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(16,185,129,0.14)',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 10,
  },
  modalTitle: { color: '#FFF', fontSize: 19, fontWeight: '800', textAlign: 'center' },
  modalSub: { color: '#9CA3AF', fontSize: 12, textAlign: 'center', marginTop: 6, marginBottom: 14 },
  modalSectionTitle: { color: '#FFF', fontSize: 14, fontWeight: '800', marginBottom: 4 },
  modalDoneBtn: {
    marginTop: 14,
    backgroundColor: '#10B981',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalDoneText: { color: '#FFF', fontSize: 14, fontWeight: '800' },
  textDark: { color: '#111827' },
  textMutedLight: { color: '#6B7280' },
  prevAlertRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  prevAlertThumb: { width: 60, height: 60, borderRadius: 10, backgroundColor: '#1F2937' },
  prevAlertHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  statusBadgeCritical: { backgroundColor: 'rgba(239,68,68,0.16)' },
  statusBadgeResolved: { backgroundColor: 'rgba(16,185,129,0.16)' },
  statusBadgeText: { fontSize: 10, fontWeight: '800' },
  statusTextCritical: { color: '#EF4444' },
  statusTextResolved: { color: '#10B981' },
  prevAlertMeta: { color: '#9CA3AF', fontSize: 11, marginTop: 3 },
  loadMoreBtn: {
    marginTop: 12,
    paddingVertical: 11,
    borderRadius: 10,
    backgroundColor: 'rgba(239,68,68,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.35)',
    alignItems: 'center',
  },
  loadMoreText: { color: '#EF4444', fontSize: 13, fontWeight: '800' },
});

