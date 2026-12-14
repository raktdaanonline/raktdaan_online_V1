import React, { useRef, useEffect, useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Animated,
  Alert,
  Image,
  Modal,
  Platform,
  Switch,
  Pressable
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { pick, types, isErrorWithCode, errorCodes } from '@react-native-documents/picker';
import { authApi } from '../services/api';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  Award, Droplet, LogOut, Settings, HeartPulse, MapPin, Phone, User, Activity, 
  Mail, CalendarDays, ShieldCheck, Edit3, Save, ArrowLeft, Ruler, Weight, Home, AlertCircle, Clock, KeyRound, RefreshCw
} from 'lucide-react-native';
import { COLORS } from './Colors';
import { PageBackground } from './PageBackground';
import { useAppTheme } from './ThemeContext';
import { useKeyboardBottomPadding } from '../hooks/useKeyboardBottomPadding';

const BLOOD_GROUPS = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];
const GENDERS = ['Male', 'Female', 'Other'];

interface ProfileTabProps {
  token: string | null;
  setActiveTab?: (tab: string) => void;
  setToken: (token: string | null) => void;
  user: any;
  setUser: (user: any) => void;
  authMode: 'login' | 'register';
  setAuthMode: (mode: 'login' | 'register') => void;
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
  // ── OTP props ────────────────────────────────
  otpStep: 'pending' | null;
  otpValue: string;
  setOtpValue: (val: string) => void;
  otpLoading: boolean;
  otpError: string;
  otpTimer: number;
  onVerifyOtp: (code?: string) => void;
  onResendOtp: () => void;
  onCancelOtp: () => void;
  // ────────────────────────────────────────────
  backendUrl: string;
  setBackendUrl: (url: string) => void;
  isUrlEditing: boolean;
  setIsUrlEditing: (val: boolean) => void;
}

export const ProfileTab: React.FC<ProfileTabProps> = ({
  token, setActiveTab, setToken, user, setUser,
  authMode, setAuthMode,
  authName, setAuthName,
  authMobile, setAuthMobile,
  authBloodGroup, setAuthBloodGroup,
  authCity, setAuthCity,
  authLoading, handleAuthSubmit,
  otpStep, otpValue, setOtpValue, otpLoading, otpError, otpTimer,
  onVerifyOtp, onResendOtp, onCancelOtp,
  backendUrl, setBackendUrl,
  isUrlEditing, setIsUrlEditing,
}) => {
  const { themeMode, isLightTheme, toggleTheme } = useAppTheme();
  const lightText = isLightTheme ? styles.textDark : null;
  const lightMutedText = isLightTheme ? styles.textMutedLight : null;
  const lightCard = isLightTheme ? styles.cardLight : null;
  const lightInput = isLightTheme ? styles.inputLight : null;

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // OTP Input Ref & Auto-Focus for SMS Auto-Fill
  const otpInputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (otpStep === 'pending') {
      const timer = setTimeout(() => {
        otpInputRef.current?.focus();
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [otpStep]);

  // Edit Mode State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editForm, setEditForm] = useState<any>({});
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const keyboardPadding = useKeyboardBottomPadding();
  
  const [showLastDonationDatePicker, setShowLastDonationDatePicker] = useState(false);

  const formatDateForInput = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getLastDonationDateValue = () => {
    if (editForm.lastDonationDate) {
      const parsed = new Date(editForm.lastDonationDate);
      if (!isNaN(parsed.getTime())) return parsed;
    }
    return new Date();
  };

  const handleLastDonationDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowLastDonationDatePicker(false);
    }

    if (selectedDate) {
      setEditForm({ ...editForm, lastDonationDate: formatDateForInput(selectedDate) });
    }
  };
  const [showDobDatePicker, setShowDobDatePicker] = useState(false);

  const getDobDateValue = () => {
    if (editForm.dob) {
      // dob is stored like "15 Jun 1990", which JS Date can parse
      const parsed = new Date(editForm.dob);
      if (!isNaN(parsed.getTime())) return parsed;
    }
    return new Date();
  };

  const handleDobDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDobDatePicker(false);
    }

    if (selectedDate) {
      const dobString = selectedDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
      const today = new Date();
      let calculatedAge = today.getFullYear() - selectedDate.getFullYear();
      const m = today.getMonth() - selectedDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < selectedDate.getDate())) {
        calculatedAge--;
      }
      setEditForm({ ...editForm, dob: dobString, age: String(calculatedAge) });
    }
  };

  const handleAvatarUpload = async () => {
    if (!token) return;
    try {
      const result = await pick({
        type: [types.images],
        allowMultiSelection: false,
      });

      if (result && result.length > 0) {
        setIsUploadingAvatar(true);
        const file = result[0];
        
        const formData = new FormData();
        formData.append('avatar', {
          uri: file.uri,
          type: file.type || 'image/jpeg',
          name: file.name || 'avatar.jpg',
        } as any);

        const response = await authApi.uploadAvatar(token, formData);
        
        if (response.success) {
          Alert.alert("Success", "Profile picture updated!");
          setUser(response.user); // update the local user object with the new avatar
        } else {
          Alert.alert("Error", response.message || "Failed to upload");
        }
      }
    } catch (err: any) {
      if (isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED) {
        // user cancelled, do nothing
      } else {
        Alert.alert("Upload Error", err.message || "Something went wrong.");
      }
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  useEffect(() => {
    // Reset and start entrance animation
    fadeAnim.setValue(0);
    slideAnim.setValue(30);
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    // Pulse animation for buttons
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.05, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true })
      ])
    ).start();
  }, [authMode, token, isEditingProfile]); // Re-run when mode changes or auth state changes

  useEffect(() => {
    if (isEditingProfile && user) {
      setEditForm({
        name: user.name || '',
        email: user.email || '',
        mobile: user.mobile || '',
        bloodGroup: user.bloodGroup || '',
        city: user.city || '',
        state: user.state || '',
        pincode: user.pincode || '',
        dob: user.dob || '',
        gender: user.gender || '',
        address: user.address || '',
        age: user.age ? String(user.age) : '',
        weight: user.weight ? String(user.weight) : '',
        height: user.height ? String(user.height) : '',
        emergencyContactName: user.emergencyContactName || '',
        emergencyContactNumber: user.emergencyContactNumber || '',
        about: user.about || '',
        lastDonationDate: user.lastDonationDate || '',
        totalDonations: user.totalDonations ? String(user.totalDonations) : '0',
        availableForEmergency: user.availableForEmergency ?? true,
        canTravelDistance: user.canTravelDistance ? String(user.canTravelDistance) : '10',
        preferredContactMethod: user.preferredContactMethod || 'Call',
      });
    }
  }, [isEditingProfile, user]);

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      const data = await authApi.updateProfile(token!, editForm);
      setUser(data.user);
      Alert.alert('Success', 'Profile updated successfully!');
      setIsEditingProfile(false);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Could not update profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Logout", 
          style: "destructive",
          onPress: () => {
            setToken(null);
            setUser(null);
          }
        }
      ]
    );
  };

  // ── NOT LOGGED IN ──────────────────────────────────────
  if (!token) {
    // ── OTP STEP: User has entered mobile, now enters the code ───────────
    if (otpStep === 'pending') {
      return (
        <PageBackground variant="profile">
          <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: 120 + keyboardPadding }]}
        >
            {/* OTP Header */}
            <Animated.View style={[styles.headerContainer, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
              <View style={[styles.iconCircle, { backgroundColor: 'rgba(229,9,20,0.1)', borderWidth: 2, borderColor: '#E50914' }]}>
                <KeyRound size={32} color="#E50914" />
              </View>
              <Text style={[styles.pageTitle, lightText]}>Verify Your Number</Text>
              <Text style={[styles.pageSubtitle, lightMutedText]}>
                Enter the 6-digit OTP sent to{"\n"}
                <Text style={{ color: '#E50914', fontWeight: '700' }}>+91 {authMobile}</Text>
              </Text>
            </Animated.View>

            {/* OTP Input Card */}
            <Animated.View style={[styles.formCard, lightCard, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
              
              {/* 6-box OTP digit display + hidden input wrapper */}
              <View style={{ position: 'relative', alignItems: 'center' }}>
                <Pressable
                  onPress={() => otpInputRef.current?.focus()}
                  style={otpStyles.boxRow}
                  accessible={false}
                >
                  {[0,1,2,3,4,5].map(i => {
                    const isFilled = !!otpValue[i];
                    const isCurrent = otpValue.length === i || (i === 5 && otpValue.length === 6);
                    return (
                      <View
                        key={i}
                        style={[
                          otpStyles.digitBox,
                          isLightTheme && otpStyles.digitBoxLight,
                          isFilled ? otpStyles.digitBoxFilled : null,
                          isCurrent ? otpStyles.digitBoxActive : null,
                          otpError ? otpStyles.digitBoxError : null,
                        ]}
                      >
                        <Text style={[otpStyles.digitText, isLightTheme && { color: '#0F172A' }]}>
                          {otpValue[i] || ''}
                        </Text>
                      </View>
                    );
                  })}
                </Pressable>

                {/* Real input layered over boxes for native SMS OTP auto-fill & keyboard capture */}
                <TextInput
                  ref={otpInputRef}
                  style={otpStyles.hiddenInput}
                  value={otpValue}
                  onChangeText={(v) => {
                    // Extract 6 consecutive digits if available (handles full SMS string or raw digits)
                    const match = v.match(/\b\d{6}\b/);
                    const cleaned = match ? match[0] : v.replace(/\D/g, '').slice(0, 6);
                    setOtpValue(cleaned);
                    if (cleaned.length === 6) {
                      setTimeout(() => {
                        onVerifyOtp(cleaned);
                      }, 120);
                    }
                  }}
                  keyboardType="number-pad"
                  inputMode="numeric"
                  maxLength={60}
                  autoFocus
                  autoComplete="sms-otp"
                  textContentType="oneTimeCode"
                  importantForAutofill="yes"
                  caretHidden
                  selectionColor="transparent"
                />
              </View>

              {/* Error */}
              {otpError ? (
                <View style={otpStyles.errorRow}>
                  <AlertCircle size={14} color="#EF4444" />
                  <Text style={otpStyles.errorText}>{otpError}</Text>
                </View>
              ) : null}

              {/* Timer + Resend */}
              <View style={otpStyles.timerRow}>
                <Clock size={14} color={isLightTheme ? '#64748B' : '#6B7280'} />
                {otpTimer > 0 ? (
                  <Text style={[otpStyles.timerText, isLightTheme && { color: '#64748B' }]}>
                    Resend in <Text style={{ color: '#E50914', fontWeight: '700' }}>{otpTimer}s</Text>
                  </Text>
                ) : (
                  <TouchableOpacity onPress={onResendOtp} disabled={otpLoading} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <RefreshCw size={14} color="#E50914" />
                    <Text style={otpStyles.resendText}>Resend OTP</Text>
                  </TouchableOpacity>
                )}
              </View>

              {__DEV__ && (
                <Text style={{ color: '#9CA3AF', fontSize: 11, textAlign: 'center', marginTop: 4 }}>
                  (Dev Mode: Check Metro/Backend terminal for generated OTP or use 123456)
                </Text>
              )}

              {/* Verify Button */}
              <Animated.View style={{ transform: [{ scale: pulseAnim }], marginTop: 8 }}>
                <TouchableOpacity
                  onPress={() => onVerifyOtp()}
                  style={[styles.submitButton, (otpLoading || otpValue.length < 6) && { opacity: 0.6 }]}
                  disabled={otpLoading || otpValue.length < 6}
                  activeOpacity={0.8}
                >
                  {otpLoading ? (
                    <ActivityIndicator size="small" color="#FFF" />
                  ) : (
                    <>
                      <ShieldCheck size={18} color="#FFF" />
                      <Text style={styles.submitButtonText}>Verify & Continue</Text>
                    </>
                  )}
                </TouchableOpacity>
              </Animated.View>

              {/* Cancel / Edit Number */}
              <TouchableOpacity onPress={onCancelOtp} style={otpStyles.cancelBtn}>
                <ArrowLeft size={14} color={isLightTheme ? '#64748B' : '#9CA3AF'} />
                <Text style={[otpStyles.cancelText, isLightTheme && { color: '#64748B' }]}>Change Number</Text>
              </TouchableOpacity>
            </Animated.View>
          </ScrollView>
        </PageBackground>
      );
    }

    // ── DEFAULT: Mobile + registration form ───────────────────
    return (
      <PageBackground variant="profile">
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: 120 + keyboardPadding }]}
        >
          
          {/* Header */}
          <Animated.View style={[styles.headerContainer, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <View style={styles.iconCircle}>
              <HeartPulse size={32} color="#E50914" />
            </View>
            <Text style={[styles.pageTitle, lightText]}>Join the Lifesavers</Text>
            <Text style={[styles.pageSubtitle, lightMutedText]}>Sign in or register to request blood and save lives today.</Text>
          </Animated.View>

          {/* Toggle */}
          <Animated.View style={[styles.toggleContainer, isLightTheme && styles.toggleContainerLight, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            {(['register', 'login'] as const).map((mode) => (
              <TouchableOpacity
                key={mode}
                onPress={() => setAuthMode(mode)}
                style={[styles.toggleBtn, authMode === mode && (isLightTheme ? styles.toggleBtnActiveLight : styles.toggleBtnActive)]}
                activeOpacity={0.8}
              >
                <Text style={[styles.toggleText, lightMutedText, authMode === mode && styles.toggleTextActive]}>
                  {mode === 'register' ? 'Register' : 'Login'}
                </Text>
              </TouchableOpacity>
            ))}
          </Animated.View>

          {/* Form */}
          <Animated.View style={[styles.formCard, lightCard, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            {authMode === 'register' && (
              <>
                <FormLabel>Full Name</FormLabel>
                <View style={[styles.inputContainer, lightInput]}>
                  <User size={18} color="#9CA3AF" style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, lightText]}
                    placeholder="Arjun Mehta"
                    placeholderTextColor={isLightTheme ? '#94A3B8' : '#4B5563'}
                    value={authName}
                    onChangeText={setAuthName}
                  />
                </View>

                <FormLabel>Blood Group</FormLabel>
                <View style={styles.bgGrid}>
                  {BLOOD_GROUPS.map((bg) => (
                    <TouchableOpacity
                      key={bg}
                      onPress={() => setAuthBloodGroup(bg)}
                      style={[styles.bgChip, isLightTheme && styles.bgChipLight, authBloodGroup === bg && styles.bgChipSelected]}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.bgChipText, isLightTheme && styles.textMutedLight, authBloodGroup === bg && styles.bgChipTextSel]}>
                        {bg}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <FormLabel>City</FormLabel>
                <View style={[styles.inputContainer, lightInput]}>
                  <MapPin size={18} color="#9CA3AF" style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, lightText]}
                    placeholder="Delhi, Mumbai"
                    placeholderTextColor={isLightTheme ? '#94A3B8' : '#4B5563'}
                    value={authCity}
                    onChangeText={setAuthCity}
                  />
                </View>
              </>
            )}

            <FormLabel>Mobile Number</FormLabel>
            <View style={[styles.inputContainer, lightInput]}>
              <Phone size={18} color="#9CA3AF" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, lightText]}
                placeholder="9876543210"
                placeholderTextColor={isLightTheme ? '#94A3B8' : '#4B5563'}
                keyboardType="phone-pad"
                maxLength={10}
                value={authMobile}
                onChangeText={(val) => setAuthMobile(val.replace(/\D/g, '').slice(0, 10))}
              />
            </View>

            <Animated.View style={{ transform: [{ scale: pulseAnim }], marginTop: 10 }}>
              <TouchableOpacity
                onPress={handleAuthSubmit}
                style={[styles.submitButton, authLoading && { opacity: 0.7 }]}
                disabled={authLoading}
                activeOpacity={0.8}
              >
                {authLoading ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <>
                    <Droplet size={18} color="#FFF" fill="#FFF" />
                    <Text style={styles.submitButtonText}>
                      {authMode === 'register' ? 'Send OTP' : 'Send OTP'}
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>

        </ScrollView>
      </PageBackground>
    );
  }

  // ── LOGGED IN: EDIT MODE ────────────────────────────────
  if (isEditingProfile) {
    return (
      <SafeAreaView style={[styles.container, isLightTheme && styles.containerLight]}>
        <View style={[styles.customHeader, isLightTheme && styles.customHeaderLight]}>
          <TouchableOpacity style={styles.headerIcon} onPress={() => setIsEditingProfile(false)}>
            <ArrowLeft size={24} color={isLightTheme ? '#0F172A' : '#FFF'} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, lightText]}>Edit Profile</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scrollContentProfile, { paddingBottom: 120 + keyboardPadding }]}
        >
          <Animated.View style={[{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            
            <EditableInput label="Full Name" icon={User} value={editForm.name} onChange={(t: string) => setEditForm({...editForm, name: t})} />
            <EditableInput label="Email" icon={Mail} value={editForm.email} onChange={(t: string) => setEditForm({...editForm, email: t})} />
            <EditableInput label="Mobile Number" icon={Phone} value={editForm.mobile} onChange={(t: string) => setEditForm({...editForm, mobile: t})} keyboardType="phone-pad" />
            
            <Text style={styles.editLabel}>Blood Group</Text>
            <View style={styles.bgGrid}>
              {BLOOD_GROUPS.map((bg) => (
                <TouchableOpacity
                  key={bg}
                  onPress={() => setEditForm({...editForm, bloodGroup: bg})}
                  style={[styles.bgChip, editForm.bloodGroup === bg && styles.bgChipSelected]}
                >
                  <Text style={[styles.bgChipText, editForm.bloodGroup === bg && styles.bgChipTextSel]}>{bg}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <EditableInput label="City" icon={MapPin} value={editForm.city} onChange={(t: string) => setEditForm({...editForm, city: t})} />
            <EditableInput label="State" icon={MapPin} value={editForm.state} onChange={(t: string) => setEditForm({...editForm, state: t})} />
            <EditableInput label="Pincode" icon={MapPin} value={editForm.pincode} onChange={(t: string) => setEditForm({...editForm, pincode: t})} keyboardType="numeric" />
            
            <Text style={styles.editLabel}>Gender</Text>
            <View style={[styles.bgGrid, { marginBottom: 16 }]}>
              {GENDERS.map((g) => (
                <TouchableOpacity
                  key={g}
                  onPress={() => setEditForm({...editForm, gender: g})}
                  style={[styles.bgChip, editForm.gender === g && styles.bgChipSelected, { minWidth: 80 }]}
                >
                  <Text style={[styles.bgChipText, editForm.gender === g && styles.bgChipTextSel]}>{g}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <EditableInput label="Date of Birth" icon={CalendarDays} value={editForm.dob} onPress={() => setShowDobDatePicker(true)} placeholder="Select Date" />
            <EditableInput label="Address" icon={Home} value={editForm.address} onChange={(t: string) => setEditForm({...editForm, address: t})} />
            <EditableInput label="Age" icon={User} value={editForm.age} onChange={(t: string) => setEditForm({...editForm, age: t})} keyboardType="numeric" />
            <EditableInput label="Weight (kg)" icon={Weight} value={editForm.weight} onChange={(t: string) => setEditForm({...editForm, weight: t})} keyboardType="numeric" />
            <EditableInput label="Height (cm)" icon={Ruler} value={editForm.height} onChange={(t: string) => setEditForm({...editForm, height: t})} keyboardType="numeric" />
            <EditableInput label="Emergency Contact Name" icon={User} value={editForm.emergencyContactName} onChange={(t: string) => setEditForm({...editForm, emergencyContactName: t})} />
            <EditableInput label="Emergency Contact Number" icon={Phone} value={editForm.emergencyContactNumber} onChange={(t: string) => setEditForm({...editForm, emergencyContactNumber: t})} keyboardType="phone-pad" />
            
            <Text style={styles.editLabel}>Preferred Contact Method</Text>
            <View style={[styles.bgGrid, { marginBottom: 16 }]}>
              {['Call', 'WhatsApp', 'SMS'].map((m) => (
                <TouchableOpacity
                  key={m}
                  onPress={() => setEditForm({...editForm, preferredContactMethod: m})}
                  style={[styles.bgChip, editForm.preferredContactMethod === m && styles.bgChipSelected, { minWidth: 90 }]}
                >
                  <Text style={[styles.bgChipText, editForm.preferredContactMethod === m && styles.bgChipTextSel]}>{m}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.editLabel}>Travel Distance (km)</Text>
            <View style={[styles.bgGrid, { marginBottom: 16 }]}>
              {['5', '10', '20'].map((d) => (
                <TouchableOpacity
                  key={d}
                  onPress={() => setEditForm({...editForm, canTravelDistance: d})}
                  style={[styles.bgChip, editForm.canTravelDistance === d && styles.bgChipSelected, { minWidth: 60 }]}
                >
                  <Text style={[styles.bgChipText, editForm.canTravelDistance === d && styles.bgChipTextSel]}>{d} km</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={[styles.themeSettingRow, { marginBottom: 16, borderBottomWidth: 0 }]}>
              <View style={styles.themeSettingCopy}>
                <Text style={[styles.themeSettingTitle, lightText]}>Available for Emergency</Text>
                <Text style={[styles.themeSettingSubtitle, lightMutedText]}>Toggle if you can be contacted for emergency requests</Text>
              </View>
              <Switch
                value={editForm.availableForEmergency}
                onValueChange={(val) => setEditForm({...editForm, availableForEmergency: val})}
                trackColor={{ false: '#27272A', true: '#FECACA' }}
                thumbColor={editForm.availableForEmergency ? '#E50914' : '#FFFFFF'}
              />
            </View>

            <EditableInput label="Total Donations" icon={Activity} value={editForm.totalDonations} onChange={(t: string) => setEditForm({...editForm, totalDonations: t})} keyboardType="numeric" />
            <EditableInput
              label="Last Donation Date"
              icon={CalendarDays}
              value={editForm.lastDonationDate}
              onPress={parseInt(editForm.totalDonations || '0') >= 1 ? () => setShowLastDonationDatePicker(true) : undefined}
              placeholder={parseInt(editForm.totalDonations || '0') >= 1 ? 'Select date (YYYY-MM-DD)' : 'Increase total donations first'}
              disabled={parseInt(editForm.totalDonations || '0') < 1}
            />
            <EditableInput label="About Me" icon={Edit3} value={editForm.about} onChange={(t: string) => setEditForm({...editForm, about: t})} multiline />

            <View style={styles.editActionRow}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setIsEditingProfile(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.saveProfileButton, isSaving && { opacity: 0.7 }]} 
                onPress={handleSaveProfile}
                disabled={isSaving}
              >
                {isSaving ? <ActivityIndicator color="#FFF" /> : (
                  <>
                    <Save size={18} color="#FFF" />
                    <Text style={styles.saveProfileButtonText}>Save Changes</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>

          </Animated.View>
        </ScrollView>

        {showDobDatePicker && (
          <DateTimePicker
            value={getDobDateValue()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            maximumDate={new Date()}
            onChange={handleDobDateChange}
          />
        )}

        {showLastDonationDatePicker && (
          <DateTimePicker
            value={getLastDonationDateValue()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            maximumDate={new Date()}
            onChange={handleLastDonationDateChange}
          />
        )}

      </SafeAreaView>
    );
  }

  // ── LOGGED IN: VIEW MODE ────────────────────────────────
  const activeProfile = user || {};

  return (
      <SafeAreaView style={[styles.container, isLightTheme && styles.containerLight]}>
      <View style={[styles.customHeader, isLightTheme && styles.customHeaderLight]}>
        <View style={{ width: 40 }} />
        <Text style={[styles.headerTitle, lightText]}>My Profile</Text>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <TouchableOpacity style={[styles.headerIcon, isLightTheme && styles.headerIconLight]} onPress={() => setIsEditingProfile(true)}>
            <Edit3 size={22} color={isLightTheme ? '#0F172A' : '#FFF'} />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.headerIcon, isLightTheme && styles.headerIconLight]} onPress={handleLogout}>
            <LogOut size={22} color="#E50914" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContentProfile}>
        <Animated.View style={[{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          
          {/* Hero Card */}
          <View style={[styles.profileHeroCard, lightCard]}>
            <View style={{ marginBottom: 16 }}>
              <TouchableOpacity 
                style={[styles.avatarLargeContainer, { marginBottom: 0 }]} 
                activeOpacity={0.8} 
                onPress={handleAvatarUpload}
                disabled={isUploadingAvatar}
              >
                {activeProfile.profileImage || activeProfile.avatar || activeProfile.photo ? (
                   <View style={styles.avatarLarge}>
                     <Image 
                       source={{ uri: activeProfile.profileImage || activeProfile.avatar || activeProfile.photo }} 
                       style={{ width: '100%', height: '100%', borderRadius: 45 }} 
                     />
                   </View>
                ) : (
                  <View style={styles.avatarLarge}>
                    <Text style={styles.avatarLargeText}>{activeProfile.name ? activeProfile.name[0].toUpperCase() : 'U'}</Text>
                  </View>
                )}

                {isUploadingAvatar && (
                  <View style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }, { backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 45, justifyContent: 'center', alignItems: 'center' }]}>
                    <ActivityIndicator color="#FFF" />
                  </View>
                )}
              </TouchableOpacity>

              {/* Edit Icon Overlay */}
              <View style={styles.editAvatarBadge}>
                <Edit3 size={14} color="#FFF" />
              </View>
            </View>
            <Text style={[styles.profileNameRef, lightText]}>{activeProfile.name || 'Not added yet'}</Text>
            
            <View style={styles.heroBadgesRow}>
              <View style={styles.verifiedBadge}>
                <ShieldCheck size={14} color="#65E35B" />
                <Text style={styles.verifiedText}>{activeProfile.role === 'donor' || activeProfile.isDonor ? 'Verified Donor' : 'Verified User'}</Text>
              </View>
              <View style={styles.bloodBadge}>
                <Droplet size={14} color="#FFF" fill="#FFF" />
                <Text style={styles.bloodBadgeText}>{activeProfile.bloodGroup || '--'}</Text>
              </View>
            </View>
            <View style={styles.locationRow}>
              <MapPin size={14} color={isLightTheme ? '#64748B' : '#B8B8B8'} />
              <Text style={[styles.profileLocation, lightMutedText]}>{activeProfile.city || 'Not added yet'}</Text>
            </View>

            <View style={styles.heroStatsGrid}>
              <View style={styles.heroStatItem}>
                <Text style={[styles.heroStatValue, lightText]}>{activeProfile.totalDonations || '0'}</Text>
                <Text style={[styles.heroStatLabel, lightMutedText]}>Donations</Text>
              </View>
              <View style={styles.heroStatDivider} />
              <View style={styles.heroStatItem}>
                <Text style={[styles.heroStatValue, lightText]}>{activeProfile.lastDonationDate || 'Not added yet'}</Text>
                <Text style={[styles.heroStatLabel, lightMutedText]}>Last Donation</Text>
              </View>
              <View style={styles.heroStatDivider} />
              <View style={styles.heroStatItem}>
                <Text style={[styles.heroStatValue, { color: '#65E35B' }]}>Active</Text>
                <Text style={[styles.heroStatLabel, lightMutedText]}>Status</Text>
              </View>
            </View>
          </View>

          {/* --- My Latest Request Card --- */}
          {/* NOTE (UI - ProfileTab): Shows the user's most recent self-submitted blood request.
               Reads from user.latestRequest subdocument saved by the backend on /api/request/create.
               Only rendered when latestRequest data exists. */}
          {Boolean(user?.latestRequest?.bloodGroup) && (
            <View style={[styles.latestRequestCard, lightCard]}>
              <View style={styles.latestReqHeader}>
                <View style={styles.latestReqIconBox}>
                  <Droplet size={18} color="#E50914" fill="#E50914" />
                </View>
                <Text style={[styles.latestReqTitle, lightText]}>My Latest Request</Text>
                <View style={styles.latestReqBadge}>
                  <Text style={styles.latestReqBadgeText}>
                    {user.latestRequest.urgency === 'urgent' ? '🚨 URGENT' : '📅 NORMAL'}
                  </Text>
                </View>
              </View>

              <View style={styles.latestReqDivider} />

              {/* Blood group + units row */}
              <View style={styles.latestReqTopRow}>
                <View style={styles.latestBloodBubble}>
                  <Text style={styles.latestBloodText}>{user.latestRequest.bloodGroup}</Text>
                </View>
                <View style={styles.latestReqMeta}>
                  <Text style={[styles.latestReqPatient, lightText]}>{user.latestRequest.patientName || user.name}</Text>
                  <Text style={[styles.latestReqUnits, lightMutedText]}>
                    {user.latestRequest.units} Unit{user.latestRequest.units !== 1 ? 's' : ''} needed
                  </Text>
                </View>
              </View>

              {/* Hospital + City */}
              <View style={styles.latestDetailRow}>
                <MapPin size={14} color="#9CA3AF" />
                <Text style={[styles.latestDetailText, lightMutedText]}>
                  {user.latestRequest.hospital}  •  {user.latestRequest.city}
                </Text>
              </View>

              {/* Date */}
              {Boolean(user.latestRequest.createdAt) && (
                <View style={styles.latestDetailRow}>
                  <Clock size={14} color="#9CA3AF" />
                  <Text style={[styles.latestDetailText, lightMutedText]}>
                    Submitted on{' '}
                    {new Date(user.latestRequest.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'short', year: 'numeric',
                    })}
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* Sections */}
          <ProfileSection title="Basic Information" icon={User}>
            <ProfileInfoRow icon={User} label="Full Name" value={activeProfile.name} />
            <ProfileInfoRow icon={CalendarDays} label="Date of Birth" value={activeProfile.dob} />
            <ProfileInfoRow icon={User} label="Gender" value={activeProfile.gender} />
            <ProfileInfoRow icon={User} label="Age" value={activeProfile.age ? `${activeProfile.age} yrs` : null} />
          </ProfileSection>

          <ProfileSection title="Contact Details" icon={Phone}>
            <ProfileInfoRow icon={Phone} label="Mobile Number" value={activeProfile.mobile} />
            <ProfileInfoRow icon={Mail} label="Email Address" value={activeProfile.email} />
            <ProfileInfoRow icon={Home} label="Address" value={activeProfile.address} />
            <ProfileInfoRow icon={MapPin} label="State" value={activeProfile.state} />
            <ProfileInfoRow icon={MapPin} label="Pincode" value={activeProfile.pincode} />
          </ProfileSection>

          <ProfileSection title="Donor Information & Preferences" icon={Droplet}>
            <ProfileInfoRow icon={Droplet} label="Blood Group" value={activeProfile.bloodGroup} />
            <ProfileInfoRow icon={MapPin} label="City" value={activeProfile.city} />
            <ProfileInfoRow icon={Activity} label="Total Donations" value={activeProfile.totalDonations} />
            <ProfileInfoRow icon={CalendarDays} label="Last Donation Date" value={activeProfile.lastDonationDate} />
            <ProfileInfoRow icon={ShieldCheck} label="Available for Emergency" value={activeProfile.availableForEmergency ? 'Yes' : 'No'} />
            <ProfileInfoRow icon={MapPin} label="Can Travel Distance" value={activeProfile.canTravelDistance ? `${activeProfile.canTravelDistance} km` : null} />
            <ProfileInfoRow icon={Phone} label="Preferred Contact Method" value={activeProfile.preferredContactMethod} />
          </ProfileSection>

          <ProfileSection title="Health Snapshot" icon={HeartPulse}>
            <ProfileInfoRow icon={Weight} label="Weight" value={activeProfile.weight ? `${activeProfile.weight} kg` : null} />
            <ProfileInfoRow icon={Ruler} label="Height" value={activeProfile.height ? `${activeProfile.height} cm` : null} />
          </ProfileSection>

          <ProfileSection title="Emergency Contact" icon={AlertCircle}>
            <ProfileInfoRow icon={User} label="Contact Name" value={activeProfile.emergencyContactName} />
            <ProfileInfoRow icon={Phone} label="Contact Number" value={activeProfile.emergencyContactNumber} />
          </ProfileSection>

          <ProfileSection title="About Me" icon={Edit3}>
            <Text style={[styles.aboutText, lightMutedText]}>{activeProfile.about || 'Not added yet'}</Text>
          </ProfileSection>

          <ProfileSection title="Settings" icon={Settings}>
            <View style={styles.themeSettingRow}>
              <View style={styles.themeSettingIcon}>
                <Settings size={16} color="#E50914" />
              </View>
              <View style={styles.themeSettingCopy}>
                <Text style={[styles.themeSettingTitle, lightText]}>App Theme</Text>
                <Text style={[styles.themeSettingSubtitle, lightMutedText]}>
                  {isLightTheme ? 'Light mode uses a white app background' : 'Dark mode keeps the original black theme'}
                </Text>
              </View>
              <View style={styles.themeSwitchBlock}>
                <Text style={styles.themeModeText}>{themeMode === 'light' ? 'Light' : 'Dark'}</Text>
                <Switch
                  value={isLightTheme}
                  onValueChange={toggleTheme}
                  trackColor={{ false: '#27272A', true: '#FECACA' }}
                  thumbColor={isLightTheme ? '#E50914' : '#FFFFFF'}
                  ios_backgroundColor="#27272A"
                />
              </View>
            </View>
          </ProfileSection>

          {/* Logout Card */}
          <TouchableOpacity style={[styles.logoutCard, lightCard]} onPress={handleLogout} activeOpacity={0.8}>
            <View style={styles.logoutIconBox}>
              <LogOut size={20} color="#E50914" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.logoutTitle, lightText]}>Logout</Text>
              <Text style={[styles.logoutSubtitle, lightMutedText]}>Sign out from your account safely</Text>
            </View>
          </TouchableOpacity>

        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
};

// ── Helper components ────────────────────────────────────

const FormLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isLightTheme } = useAppTheme();
  return <Text style={[styles.formLabel, isLightTheme && styles.textMutedLight]}>{children}</Text>;
};

const ProfileSection = ({ title, icon: Icon, children }: any) => {
  const { isLightTheme } = useAppTheme();
  return (
  <View style={[styles.profileSectionCard, isLightTheme && styles.cardLight]}>
    <View style={styles.sectionHeader}>
      <Icon size={18} color="#E50914" />
      <Text style={[styles.sectionTitle, isLightTheme && styles.textDark]}>{title}</Text>
    </View>
    {children}
  </View>
  );
};

const ProfileInfoRow = ({ icon: Icon, label, value }: any) => {
  const { isLightTheme } = useAppTheme();
  return (
  <View style={styles.infoRow}>
    <View style={[styles.infoIconBox, isLightTheme && styles.infoIconBoxLight]}>
      <Icon size={16} color="#9CA3AF" />
    </View>
    <View style={styles.infoTextContainer}>
      <Text style={[styles.infoLabel, isLightTheme && styles.textMutedLight]}>{label}</Text>
      <Text style={[styles.infoValue, isLightTheme && styles.textDark, !value && { color: '#6B7280' }]}>
        {value ? String(value) : 'Not added yet'}
      </Text>
    </View>
  </View>
  );
};

const EditableInput = ({ label, icon: Icon, value, onChange, keyboardType = "default", multiline = false, placeholder = "Not added yet", onPress, disabled = false }: any) => {
  const { isLightTheme } = useAppTheme();
  const disabledStyle = disabled && (isLightTheme
    ? { borderColor: '#E5E7EB', backgroundColor: '#F8FAFC' }
    : { borderColor: 'rgba(255,255,255,0.05)', backgroundColor: 'rgba(255,255,255,0.02)' });

  return (
    <View style={{ marginBottom: 16, opacity: disabled ? 0.45 : 1 }}>
      <Text style={[styles.editLabel, isLightTheme && styles.textMutedLight]}>{label}</Text>
      {onPress ? (
        <TouchableOpacity
          activeOpacity={disabled ? 1 : 0.7}
          style={[styles.editInputContainer, isLightTheme && styles.inputLight, multiline && { alignItems: 'flex-start', paddingTop: 12 }, disabledStyle]}
          onPress={disabled ? undefined : onPress}
        >
          <Icon size={18} color={disabled ? '#64748B' : '#9CA3AF'} style={[styles.inputIcon, multiline && { marginTop: 2 }]} />
          <Text style={[styles.input, isLightTheme && styles.textDark, !value && { color: isLightTheme ? '#94A3B8' : '#4B5563' }, multiline && { minHeight: 80, textAlignVertical: 'top' }, { paddingVertical: 14 }, disabled && { color: '#64748B' }]}>
            {value || placeholder}
          </Text>
        </TouchableOpacity>
      ) : (
        <View style={[styles.editInputContainer, isLightTheme && styles.inputLight, multiline && { alignItems: 'flex-start', paddingTop: 12 }]}>
          <Icon size={18} color="#9CA3AF" style={[styles.inputIcon, multiline && { marginTop: 2 }]} />
          <TextInput
            style={[styles.input, isLightTheme && styles.textDark, multiline && { minHeight: 80, textAlignVertical: 'top' }]}
            placeholder={placeholder}
            placeholderTextColor={isLightTheme ? '#94A3B8' : '#4B5563'}
            value={value}
            onChangeText={onChange}
            keyboardType={keyboardType}
            multiline={multiline}
            editable={!disabled}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  customHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    marginHorizontal: 14,
    marginTop: 6,
    marginBottom: 6,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.055)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    shadowColor: '#E50914',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.10,
    shadowRadius: 18,
    elevation: 6,
  },
  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
  },
  headerIconLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  scrollContent: {
    padding: 20,
    paddingTop: 40,
    paddingBottom: 120,
  },
  scrollContentProfile: {
    padding: 20,
    paddingBottom: 120,
  },

  // --- Profile View Mode ---
  profileHeroCard: {
    backgroundColor: 'rgba(255,255,255,0.075)',
    borderRadius: 30,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    shadowColor: '#E50914',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.22,
    shadowRadius: 26,
    elevation: 10,
    overflow: 'hidden',
  },
  avatarLargeContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2,
    borderColor: 'rgba(229,9,20,0.65)',
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#E50914',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.42,
    shadowRadius: 18,
    elevation: 10,
  },
  avatarLarge: {
    flex: 1,
    backgroundColor: 'rgba(229, 9, 20, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  editAvatarBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#E50914',
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#1e1e1e', // Matches the dark mode background loosely
  },
  avatarLargeText: {
    color: '#E50914',
    fontSize: 36,
    fontWeight: 'bold',
  },
  profileNameRef: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  heroBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(52, 211, 153, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.3)',
  },
  verifiedText: {
    color: '#34D399',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  bloodBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E50914',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  bloodBadgeText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  profileLocation: {
    color: '#B8B8B8',
    fontSize: 14,
    marginLeft: 6,
  },
  heroStatsGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    paddingTop: 16,
    marginTop: 6,
    borderTopWidth: 1,
    borderTopColor: 'rgba(180, 172, 172, 0.08)',
    backgroundColor: 'rgba(160, 150, 150, 0.18)',
    borderRadius: 18,
    paddingBottom: 14,
    paddingHorizontal: 4,
  },
  heroStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  heroStatValue: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  heroStatLabel: {
    color: '#9CA3AF',
    fontSize: 11,
  },
  heroStatDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },

  profileSectionCard: {
    backgroundColor: 'rgba(255,255,255,0.065)',
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.11)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 5,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  infoIconBox: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(229,9,20,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(229,9,20,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  infoTextContainer: {
    flex: 1,
  },
  infoLabel: {
    color: '#9CA3AF',
    fontSize: 12,
    marginBottom: 2,
  },
  infoValue: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '500',
  },
  aboutText: {
    color: '#B8B8B8',
    fontSize: 14,
    lineHeight: 22,
  },

  logoutCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(229, 9, 20, 0.08)',
    borderRadius: 24,
    padding: 20,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: 'rgba(229, 9, 20, 0.32)',
    shadowColor: '#E50914',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 16,
    elevation: 5,
  },
  logoutIconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(229, 9, 20, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  logoutTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  logoutSubtitle: {
    color: '#9CA3AF',
    fontSize: 12,
  },

  // --- Edit View Mode ---
  editLabel: {
    color: '#9CA3AF',
    fontSize: 12,
    marginBottom: 8,
    marginLeft: 4,
  },
  editInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.065)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 14,
  },
  editActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    marginBottom: 30,
  },
  cancelButton: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    marginRight: 10,
  },
  cancelButtonText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  saveProfileButton: {
    flex: 2,
    flexDirection: 'row',
    height: 52,
    borderRadius: 14,
    backgroundColor: '#E50914',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  saveProfileButtonText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: 'bold',
  },

  // Logged-out overrides
  headerContainer: { alignItems: 'center', marginBottom: 24 },
  iconCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(229, 9, 20, 0.1)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(229, 9, 20, 0.3)', marginBottom: 16 },
  pageTitle: { fontSize: 26, fontWeight: '900', color: '#FFF', letterSpacing: -0.5 },
  pageSubtitle: { fontSize: 13, color: '#9CA3AF', marginTop: 6, textAlign: 'center', paddingHorizontal: 20 },
  toggleContainer: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 18, padding: 4, marginBottom: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)' },
  toggleBtn: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 12 },
  toggleBtnActive: { backgroundColor: '#27272A' },
  toggleText: { fontSize: 13, fontWeight: '700', color: '#9CA3AF' },
  toggleTextActive: { color: '#FFF', fontWeight: 'bold' },
  formCard: { backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 26, padding: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', marginBottom: 20, shadowColor: '#E50914', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.12, shadowRadius: 20, elevation: 6 },
  formLabel: { fontSize: 11, fontWeight: '800', color: '#9CA3AF', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.8 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.35)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', marginBottom: 16, paddingHorizontal: 14 },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, paddingVertical: 14, fontSize: 15, color: '#FFF' },
  bgGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  bgChip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(0,0,0,0.32)', minWidth: 55, alignItems: 'center' },
  bgChipSelected: { backgroundColor: '#E50914', borderColor: '#E50914' },
  bgChipText: { fontSize: 13, fontWeight: 'bold', color: '#9CA3AF' },
  bgChipTextSel: { color: '#FFF' },
  submitButton: { backgroundColor: '#E50914', borderRadius: 14, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, shadowColor: '#E50914', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 15, elevation: 8 },
  submitButtonText: { color: '#FFF', fontSize: 15, fontWeight: 'bold' },
  devCard: { backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', marginBottom: 16 },
  devHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  devTitle: { fontSize: 11, fontWeight: 'bold', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: 0.5 },
  urlRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  urlEditRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  urlInput: { flex: 1, marginBottom: 0, paddingVertical: 10 },
  urlText: { fontSize: 12, fontFamily: 'monospace', color: '#E50914', flex: 1 },
  changeUrlText: { color: '#E50914', fontWeight: 'bold', fontSize: 12 },
  saveUrlButton: { backgroundColor: '#E50914', paddingHorizontal: 14, paddingVertical: 12, borderRadius: 10 },
  saveUrlText: { color: '#FFF', fontWeight: 'bold', fontSize: 12 },

  // NOTE (UI - ProfileTab): Styles for the "My Latest Request" glassmorphism card
  // shown on the profile page when user.latestRequest subdocument exists.
  latestRequestCard: {
    backgroundColor: 'rgba(229, 9, 20, 0.075)',
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(229, 9, 20, 0.28)',
    shadowColor: '#E50914',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 18,
    elevation: 7,
  },
  latestReqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  latestReqIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(229, 9, 20, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  latestReqTitle: {
    flex: 1,
    color: '#FFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  latestReqBadge: {
    backgroundColor: 'rgba(229, 9, 20, 0.15)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(229, 9, 20, 0.3)',
  },
  latestReqBadgeText: {
    color: '#E50914',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  latestReqDivider: {
    height: 1,
    backgroundColor: 'rgba(229, 9, 20, 0.15)',
    marginBottom: 14,
  },
  latestReqTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  latestBloodBubble: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#E50914',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    shadowColor: '#E50914',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 4,
  },
  latestBloodText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '900',
  },
  latestReqMeta: {
    flex: 1,
  },
  latestReqPatient: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  latestReqUnits: {
    color: '#9CA3AF',
    fontSize: 13,
  },
  latestDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  latestDetailText: {
    color: '#9CA3AF',
    fontSize: 13,
    flex: 1,
  },
  themeSettingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  themeSettingIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(229, 9, 20, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(229, 9, 20, 0.25)',
  },
  themeSettingCopy: {
    flex: 1,
  },
  themeSettingTitle: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 3,
  },
  themeSettingSubtitle: {
    color: '#9CA3AF',
    fontSize: 12,
    lineHeight: 17,
  },
  themeSwitchBlock: {
    alignItems: 'center',
    gap: 4,
  },
  themeModeText: {
    color: '#E50914',
    fontSize: 12,
    fontWeight: '800',
  },
  containerLight: {
    backgroundColor: '#FFFFFF',
  },
  customHeaderLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(15,23,42,0.10)',
    shadowColor: '#94A3B8',
    shadowOpacity: 0.18,
  },
  cardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(15,23,42,0.10)',
    shadowColor: '#94A3B8',
    shadowOpacity: 0.18,
  },
  inputLight: {
    backgroundColor: '#F8FAFC',
    borderColor: 'rgba(15,23,42,0.10)',
  },
  toggleContainerLight: {
    backgroundColor: '#F8FAFC',
    borderColor: 'rgba(15,23,42,0.10)',
  },
  infoIconBoxLight: {
    backgroundColor: '#F8FAFC',
    borderColor: 'rgba(15,23,42,0.10)',
  },
  toggleBtnActiveLight: {
    backgroundColor: '#E50914',
  },
  bgChipLight: {
    backgroundColor: '#F8FAFC',
    borderColor: 'rgba(15,23,42,0.10)',
  },
  textDark: {
    color: '#0F172A',
  },
  textMutedLight: {
    color: '#64748B',
  },
});

// ── OTP-specific styles ──────────────────────────────────────────────────────
const otpStyles = StyleSheet.create({
  boxRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginVertical: 20,
  },
  digitBox: {
    width: 46,
    height: 54,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'rgba(229,9,20,0.25)',
    backgroundColor: 'rgba(229,9,20,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  digitBoxLight: {
    backgroundColor: '#F8FAFC',
    borderColor: 'rgba(229,9,20,0.25)',
  },
  digitBoxFilled: {
    borderColor: '#E50914',
    backgroundColor: 'rgba(229,9,20,0.08)',
  },
  digitBoxActive: {
    borderColor: '#E50914',
    borderWidth: 2,
    backgroundColor: 'rgba(229,9,20,0.14)',
  },
  digitBoxError: {
    borderColor: '#EF4444',
    backgroundColor: 'rgba(239,68,68,0.07)',
  },
  digitText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
  },
  // Invisible input layered over the box row to capture keyboard and native SMS OTP autofill
  hiddenInput: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    opacity: 0.015,
    color: 'transparent',
    backgroundColor: 'transparent',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: -8,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 13,
    flex: 1,
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginVertical: 12,
  },
  timerText: {
    color: '#9CA3AF',
    fontSize: 13,
  },
  resendText: {
    color: '#E50914',
    fontSize: 13,
    fontWeight: '600',
  },
  cancelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 14,
    paddingVertical: 6,
  },
  cancelText: {
    color: '#9CA3AF',
    fontSize: 13,
  },
  devBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    backgroundColor: 'rgba(16,185,129,0.10)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(16,185,129,0.30)',
  },
  devBannerText: {
    color: '#6EE7B7',
    fontSize: 12,
  },
});
