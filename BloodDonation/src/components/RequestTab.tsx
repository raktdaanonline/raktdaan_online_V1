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
} from 'react-native';
import { Droplet, Lock, MapPin, Clock, HeartPulse, HandHeart } from 'lucide-react-native';
import { COLORS } from './Colors';
import { PageBackground } from './PageBackground';
import { useAppTheme } from './ThemeContext';
import { useKeyboardBottomPadding } from '../hooks/useKeyboardBottomPadding';

const BLOOD_GROUPS = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];
const URGENCY_OPTIONS = [
  { value: 'urgent', label: '🚨 Urgent', color: '#E50914' },
  { value: 'normal', label: '📅 Normal', color: '#9CA3AF' },
];

interface RequestTabProps {
  token: string | null;
  setActiveTab: (tab: string) => void;
  patientName: string;
  setPatientName: (val: string) => void;
  reqBloodGroup: string;
  setReqBloodGroup: (val: string) => void;
  unitsNeeded: string;
  setUnitsNeeded: (val: string) => void;
  hospital: string;
  setHospital: (val: string) => void;
  city: string;
  setCity: (val: string) => void;
  urgency: string;
  setUrgency: (val: string) => void;
  additionalInfo: string;
  setAdditionalInfo: (val: string) => void;
  requestLoading: boolean;
  handleCreateRequest: () => void;
  loadingRequests: boolean;
  myRequests: any[];
  user?: any;
  // NOTE (UI): requestFor and setRequestFor lifted to App.tsx so handleCreateRequest can read them during validation.
  requestFor: 'self' | 'other';
  setRequestFor: (val: 'self' | 'other') => void;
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
  authMode: 'login' | 'register';
}

export const RequestTab: React.FC<RequestTabProps> = ({
  token, setActiveTab,
  patientName, setPatientName,
  reqBloodGroup, setReqBloodGroup,
  unitsNeeded, setUnitsNeeded,
  hospital, setHospital,
  city, setCity,
  urgency, setUrgency,
  additionalInfo, setAdditionalInfo,
  requestLoading, handleCreateRequest,
  loadingRequests, myRequests,
  user,
  requestFor, setRequestFor,
  authName, setAuthName,
  authMobile, setAuthMobile,
  authBloodGroup, setAuthBloodGroup,
  authCity, setAuthCity,
  authLoading, handleAuthSubmit,
  setAuthMode, authMode,
}) => {
  const { isLightTheme } = useAppTheme();
  const keyboardPadding = useKeyboardBottomPadding();
  const lightText = isLightTheme ? styles.textDark : null;
  const mutedText = isLightTheme ? styles.textMutedLight : null;
  const lightCard = isLightTheme ? styles.cardLight : null;
  const lightInput = isLightTheme ? styles.inputLight : null;

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    fadeAnim.setValue(0);
    slideAnim.setValue(30);
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, friction: 8, tension: 40, useNativeDriver: true }),
    ]).start();

    if (token) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.05, duration: 1000, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true })
        ])
      ).start();
    }
  }, [token, fadeAnim, slideAnim, pulseAnim]);

  useEffect(() => {
    if (!token) setAuthMode('register');
  }, [token, setAuthMode]);

  if (!token) {
    return (
      <PageBackground variant="request">
        <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 120 + keyboardPadding }]}
      >
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
            <Text style={[styles.pageTitle, lightText]}>{authMode === 'register' ? 'Create Account' : 'Welcome Back'}</Text>
            <Text style={[styles.pageSubtitle, mutedText]}>
              {authMode === 'register' ? 'Register to track your blood requests instantly.' : 'Sign in to manage your blood requests.'}
            </Text>
          </Animated.View>

          <Animated.View style={[styles.toggleContainer, lightInput, { opacity: fadeAnim, transform: [{ translateY: slideAnim }], marginBottom: 20 }]}>
            {(['register', 'login'] as const).map((mode) => (
              <TouchableOpacity
                key={mode}
                onPress={() => setAuthMode(mode)}
                style={[styles.toggleButton, authMode === mode && styles.toggleButtonActive]}
                activeOpacity={0.8}
              >
                <Text style={[styles.toggleButtonText, authMode === mode && { color: '#FFF' }]}>
                  {mode === 'register' ? 'Register' : 'Login'}
                </Text>
              </TouchableOpacity>
            ))}
          </Animated.View>

          <Animated.View style={[styles.formCard, lightCard, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            {authMode === 'register' && (
              <>
                <Text style={styles.formLabel}>Full Name</Text>
                <TextInput
                    style={[styles.input, lightInput, lightText]}
                  placeholder="John Doe"
                    placeholderTextColor={isLightTheme ? '#94A3B8' : '#4B5563'}
                  value={authName}
                  onChangeText={setAuthName}
                />
              </>
            )}

            <Text style={styles.formLabel}>Mobile Number</Text>
            <TextInput
              style={[styles.input, lightInput, lightText]}
              placeholder="Enter 10-digit number"
              placeholderTextColor={isLightTheme ? '#94A3B8' : '#4B5563'}
              keyboardType="phone-pad"
              maxLength={10}
              value={authMobile}
              onChangeText={(val) => setAuthMobile(val.replace(/\D/g, '').slice(0, 10))}
            />

            {authMode === 'register' && (
              <>
                <Text style={styles.formLabel}>City / Location</Text>
                <TextInput
                  style={[styles.input, lightInput, lightText]}
                  placeholder="Mumbai, Delhi, Pune..."
                  placeholderTextColor={isLightTheme ? '#94A3B8' : '#4B5563'}
                  value={authCity}
                  onChangeText={setAuthCity}
                />

                <Text style={styles.formLabel}>Your Blood Group</Text>
                <View style={styles.bgGrid}>
                  {BLOOD_GROUPS.map((bg) => (
                    <TouchableOpacity
                      key={bg}
                      onPress={() => setAuthBloodGroup(bg)}
                      style={[styles.bgChip, isLightTheme && styles.chipLight, authBloodGroup === bg && styles.bgChipSelected]}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.bgChipText, mutedText, authBloodGroup === bg && styles.bgChipTextSelected]}>
                        {bg}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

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
                    <HandHeart size={18} color="#FFF" fill="#FFF" />
                    <Text style={styles.submitButtonText}>{authMode === 'register' ? 'Register as Requester' : 'Sign In'}</Text>
                  </>
                )}
              </TouchableOpacity>
            </Animated.View>
            
            <View style={styles.footerRow}>
              <Text style={styles.footerText}>{authMode === 'register' ? 'Already registered?' : 'New here?'}</Text>
              <TouchableOpacity onPress={() => setAuthMode(authMode === 'register' ? 'login' : 'register')}>
                <Text style={styles.footerLink}>{authMode === 'register' ? ' Sign In' : ' Create Account'}</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </ScrollView>
      </PageBackground>
    );
  }

  return (
    <PageBackground variant="request">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 120 + keyboardPadding }]}
      >
        
        {/* Page title */}
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
          <Text style={[styles.pageTitle, lightText]}>Request Blood</Text>
          <Text style={[styles.pageSubtitle, mutedText]}>Fill in patient details for emergency matching</Text>
        </Animated.View>

        {/* ── Form card ─────────────────────────── */}
        <Animated.View style={[styles.formCard, lightCard, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          {/* Request For Toggle */}
          <View style={[styles.toggleContainer, lightInput]}>
            <TouchableOpacity
              style={[styles.toggleButton, requestFor === 'self' && styles.toggleButtonActive]}
              onPress={() => setRequestFor('self')}
            >
              <Text style={styles.toggleButtonText}>Self</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleButton, requestFor === 'other' && styles.toggleButtonActive]}
              onPress={() => setRequestFor('other')}
            >
              <Text style={styles.toggleButtonText}>Other</Text>
            </TouchableOpacity>
          </View>

          {requestFor === 'other' && (
            <>
              <FormLabel>Patient Name *</FormLabel>
              <TextInput
                style={[styles.input, lightInput, lightText]}
                placeholder="Rahul Sharma"
                placeholderTextColor={isLightTheme ? '#94A3B8' : '#4B5563'}
                value={patientName}
                onChangeText={setPatientName}
              />
            </>
          )}

          {/* Blood group grid */}
          <FormLabel>Blood Group *</FormLabel>
          <View style={styles.bgGrid}>
            {BLOOD_GROUPS.map((bg) => (
              <TouchableOpacity
                key={bg}
                onPress={() => setReqBloodGroup(bg)}
                style={[styles.bgChip, isLightTheme && styles.chipLight, reqBloodGroup === bg && styles.bgChipSelected]}
                activeOpacity={0.7}
              >
                <Text style={[styles.bgChipText, mutedText, reqBloodGroup === bg && styles.bgChipTextSelected]}>
                  {bg}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.row}>
            <View style={styles.flex1}>
              <FormLabel>Units Needed *</FormLabel>
              <TextInput
                style={[styles.input, lightInput, lightText]}
                placeholder="2"
                placeholderTextColor={isLightTheme ? '#94A3B8' : '#4B5563'}
                keyboardType="numeric"
                value={unitsNeeded}
                onChangeText={setUnitsNeeded}
              />
            </View>
            <View style={styles.spacer} />
            <View style={styles.flex1}>
              <FormLabel>Urgency</FormLabel>
              <View style={styles.urgencyRow}>
                {URGENCY_OPTIONS.map(({ value, label }) => (
                  <TouchableOpacity
                    key={value}
                    onPress={() => setUrgency(value)}
                    style={[
                      styles.urgencyChip,
                      isLightTheme && styles.chipLight,
                      urgency === value && styles.urgencyChipActive,
                    ]}
                    activeOpacity={0.7}
                  >
                    <Text style={[
                      styles.urgencyChipText,
                      mutedText,
                      urgency === value && styles.urgencyChipTextActive,
                    ]}>
                      {label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          <FormLabel>Hospital Name *</FormLabel>
          <TextInput
            style={[styles.input, lightInput, lightText]}
            placeholder="AIIMS, City General Hospital"
            placeholderTextColor={isLightTheme ? '#94A3B8' : '#4B5563'}
            value={hospital}
            onChangeText={setHospital}
          />

          <FormLabel>City *</FormLabel>
          <TextInput
            style={[styles.input, lightInput, lightText]}
            placeholder="Delhi"
            placeholderTextColor={isLightTheme ? '#94A3B8' : '#4B5563'}
            value={city}
            onChangeText={setCity}
          />

          <FormLabel>Remarks / Additional Info</FormLabel>
          <TextInput
            style={[styles.input, lightInput, lightText, styles.textarea]}
            placeholder="Contact Dr. Sharma, alternative number…"
            placeholderTextColor={isLightTheme ? '#94A3B8' : '#4B5563'}
            multiline
            numberOfLines={3}
            value={additionalInfo}
            onChangeText={setAdditionalInfo}
          />

          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <TouchableOpacity
              style={[styles.submitButton, requestLoading && styles.submitButtonDisabled]}
              onPress={handleCreateRequest}
              disabled={requestLoading}
              activeOpacity={0.8}
            >
              {requestLoading ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <>
                  <HeartPulse size={18} color="#FFF" />
                  <Text style={styles.submitButtonText}>Submit Emergency Request</Text>
                </>
              )}
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>

        {/* ── My Requests ───────────────────────── */}
        <Animated.View style={{ opacity: fadeAnim }}>
          <Text style={[styles.sectionTitle, lightText]}>My Requests</Text>
          {loadingRequests ? (
            <ActivityIndicator size="small" color="#E50914" style={{ marginTop: 12 }} />
          ) : myRequests.length === 0 ? (
            <View style={[styles.emptyRequests, lightCard]}>
              <Text style={[styles.emptyText, mutedText]}>No requests placed yet.</Text>
            </View>
          ) : (
            myRequests.map((req) => (
              <View key={req._id} style={[styles.requestCard, lightCard, req.status === 'active' && styles.requestUrgentBorder]}>
                <View style={styles.reqTop}>
                  <View style={styles.reqInfo}>
                    <Text style={[styles.reqPatient, lightText]}>{req.patientName}</Text>
                    <View style={styles.reqRow}>
                      <MapPin size={12} color="#9CA3AF" />
                      <Text style={styles.reqDetailText}>{req.hospital} • {req.city}</Text>
                    </View>
                    <View style={styles.reqRow}>
                      <HandHeart size={12} color="#9CA3AF" />
                      <Text style={[styles.reqDetailText, mutedText]}>{req.units} Units Needed</Text>
                    </View>
                  </View>
                  <View style={styles.reqBloodGroup}>
                    <Text style={styles.reqBloodText}>{req.bloodGroup}</Text>
                  </View>
                </View>

                <View style={styles.reqBottom}>
                  <View style={[
                    styles.reqBadge, 
                    req.status === 'active' ? styles.badgeUrgent : 
                    req.status === 'fulfilled' ? styles.badgeSuccess : styles.badgeNormal
                  ]}>
                    <Text style={[
                      styles.reqBadgeText, 
                      req.status === 'active' ? { color: '#FFF' } : { color: '#9CA3AF' }
                    ]}>
                      {req.status === 'active' ? 'URGENT' : req.status}
                    </Text>
                  </View>
                  <Text style={styles.requestId}>ID: {req.requestId}</Text>
                </View>
              </View>
            ))
          )}
        </Animated.View>
      </ScrollView>
    </PageBackground>
  );
};

const FormLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Text style={styles.formLabel}>{children}</Text>
);

const styles = StyleSheet.create({
  lockedContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  lockIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(229, 9, 20, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#E50914',
    marginBottom: 24,
  },
  lockedTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFF',
    marginBottom: 10,
    textAlign: 'center',
  },
  lockedSubtitle: {
    fontSize: 13,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  signInButton: {
    backgroundColor: '#E50914',
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 14,
    shadowColor: '#E50914',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 6,
  },
  signInButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },

  scrollContent: {
    padding: 20,
    paddingTop: 40,
    paddingBottom: 120,
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: -0.5,
  },
  pageSubtitle: {
    fontSize: 13,
    color: '#9CA3AF',
    marginTop: 4,
    marginBottom: 24,
  },

  formCard: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    marginBottom: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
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
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15,
    color: '#FFF',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  textarea: {
    height: 80,
    textAlignVertical: 'top',
  },
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  flex1: { flex: 1 },
  spacer: { width: 12 },

  // NOTE (UI - Self/Other Toggle): Added for the "Request For" toggle row
  // that lets users choose between a self request or a request for another person.
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    marginBottom: 16,
    overflow: 'hidden',
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleButtonActive: {
    backgroundColor: '#E50914',
  },
  toggleButtonText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#9CA3AF',
  },

  bgGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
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
  },
  bgChipSelected: {
    backgroundColor: '#E50914',
    borderColor: '#E50914',
  },
  bgChipText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#9CA3AF',
  },
  bgChipTextSelected: {
    color: '#FFF',
  },

  urgencyRow: { flexDirection: 'column', gap: 8, marginBottom: 16 },
  urgencyChip: {
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  urgencyChipActive: {
    backgroundColor: 'rgba(229, 9, 20, 0.1)',
    borderColor: '#E50914',
  },
  urgencyChipText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#9CA3AF',
  },
  urgencyChipTextActive: {
    color: '#E50914',
  },

  submitButton: {
    backgroundColor: '#E50914',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
    shadowColor: '#E50914',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 8,
  },
  submitButtonDisabled: { opacity: 0.6 },
  submitButtonText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: 'bold',
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFF',
    marginBottom: 16,
    letterSpacing: -0.4,
  },
  emptyRequests: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  emptyText: {
    color: '#9CA3AF',
    fontStyle: 'italic',
    fontSize: 13,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
    paddingBottom: 10,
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
  
  // Dashboard Style Request Card
  requestCard: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  requestUrgentBorder: {
    borderLeftWidth: 4,
    borderLeftColor: '#E50914',
  },
  reqTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  reqInfo: {
    flex: 1,
  },
  reqPatient: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  reqRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  reqDetailText: {
    color: '#9CA3AF',
    fontSize: 12,
    marginLeft: 6,
  },
  reqBloodGroup: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(229, 9, 20, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(229, 9, 20, 0.3)',
  },
  reqBloodText: {
    color: '#E50914',
    fontSize: 16,
    fontWeight: '900',
  },
  reqBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
  },
  reqBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#27272A',
  },
  badgeUrgent: {
    backgroundColor: '#E50914',
  },
  badgeSuccess: {
    backgroundColor: '#34D399',
  },
  badgeNormal: {
    backgroundColor: '#27272A',
  },
  reqBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  requestId: {
    fontWeight: 'bold',
    color: '#9CA3AF',
    fontSize: 11,
  },
  cardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(15,23,42,0.10)',
    shadowColor: '#94A3B8',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 18,
    elevation: 4,
  },
  inputLight: {
    backgroundColor: '#F8FAFC',
    borderColor: 'rgba(15,23,42,0.10)',
  },
  chipLight: {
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
