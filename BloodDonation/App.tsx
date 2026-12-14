import React, { useEffect, useRef, useState } from 'react';
import {
  StatusBar,
  StyleSheet,
  View,
  Alert,
  Animated,
  BackHandler,
} from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

// ── Components ───────────────────────────────────────────
import { COLORS } from './src/components/Colors';
import { Header } from './src/components/Header';
import { BottomNavigation } from './src/components/BottomNavigation';
import { SidebarMenu } from './src/components/SidebarMenu';
import { CampRegisterModal } from './src/components/CampRegisterModal';
import { OrganizerEnquiryModal } from './src/components/OrganizerEnquiryModal';
import { HomeTab } from './src/components/HomeTab';
import { DonorsTab } from './src/components/DonorsTab';
import { RequestTab } from './src/components/RequestTab';
import { CampsTab } from './src/components/CampsTab';
import { ProfileTab } from './src/components/ProfileTab';
import { NewsTab } from './src/components/NewsTab';
import { GalleryTab } from './src/components/GalleryTab';
import { SplashScreen } from './src/components/SplashScreen';
import { DashboardScreen } from './src/components/DashboardScreen';
import { RequesterDashboardScreen } from './src/components/RequesterDashboardScreen';
import { DonateTab } from './src/components/DonateTab';
import { HealthDetailsScreen } from './src/components/HealthDetailsScreen';
import { BloodBankScreen } from './src/components/BloodBankScreen';
import { EmergencyAccidentScreen } from './src/components/EmergencyAccidentScreen';
import { AboutUsScreen } from './src/components/AboutUsScreen';
import { ContactUsScreen } from './src/components/ContactUsScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ── API ─────────────────────────────────────────────────
import { 
  authApi, donorApi, requestApi, publicApi, 
  BASE_URL, setBaseUrl, loadStoredBaseUrl, 
  PRODUCTION_BACKEND_URL, LOCAL_BACKEND_URL 
} from './src/services/api';
import { AllRequestsScreen } from './src/components/AllRequestsScreen';
import { MyOwnRequestsScreen } from './src/components/MyOwnRequestsScreen';
import { RequestDetailsModal } from './src/components/RequestDetailsModal';
import { AppThemeProvider, useAppTheme } from './src/components/ThemeContext';
import { ModernAlertModal } from './src/components/ModernAlert';
import { initAlertInterceptor } from './src/services/alertInterceptor';

// ── Global Modern Alert Interceptor ─────────────────────────
initAlertInterceptor();

export default function App() {
  return (
    <SafeAreaProvider>
      <AppThemeProvider>
        <AppContent />
      </AppThemeProvider>
    </SafeAreaProvider>
  );
}

function AppContent() {
  const safeAreaInsets = useSafeAreaInsets();
  const { isLightTheme } = useAppTheme();
  const [isSplashVisible, setIsSplashVisible] = useState(true);
  const [activeTab, setActiveTab] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [authBootstrapping, setAuthBootstrapping] = useState(true);
  const [initialRouteReady, setInitialRouteReady] = useState(false);
  const [selectedBloodGroup, setSelectedBloodGroup] = useState('O+');

  // ── Backend URL ────────────────────────────────────────
  const [backendUrl, setBackendUrlState] = useState(BASE_URL);
  const [isUrlEditing, setIsUrlEditing] = useState(false);

  const handleSetBackendUrl = async (url: string) => {
    setBackendUrlState(url);
    await setBaseUrl(url);
  };

  // ── User Auth ──────────────────────────────────────────
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<any | null>(null);

  // ── API Data ───────────────────────────────────────────
  const [camps, setCamps] = useState<any[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [donors, setDonors] = useState<any[]>([]);
  const [myRequests, setMyRequests] = useState<any[]>([]);
  const [news, setNews] = useState<any[]>([]);
  const [gallery, setGallery] = useState<any[]>([]);

  // ── Loading ────────────────────────────────────────────
  const [loadingCamps, setLoadingCamps] = useState(false);
  const [loadingTestimonials, setLoadingTestimonials] = useState(false);
  const [loadingDonors, setLoadingDonors] = useState(false);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [loadingNews, setLoadingNews] = useState(false);
  const [loadingGallery, setLoadingGallery] = useState(false);

  // ── Auth Form ──────────────────────────────────────────
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [authName, setAuthName] = useState('');
  const [authMobile, setAuthMobile] = useState('');
  const [authBloodGroup, setAuthBloodGroup] = useState('O+');
  const [authCity, setAuthCity] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // ── OTP ────────────────────────────────────────────────
  // otpStep: null = not in OTP flow, 'pending' = waiting for user to enter OTP
  const [otpStep, setOtpStep] = useState<'pending' | null>(null);
  const [otpValue, setOtpValue] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [otpTimer, setOtpTimer] = useState(0);
  const otpTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // Stores the authIntent that triggered the OTP flow so we can resume it after verification
  const pendingAuthIntentRef = useRef<'request' | 'donor' | 'profile'>('profile');

  // ── Blood Request Form ─────────────────────────────────
  const [patientName, setPatientName] = useState('');
  const [reqBloodGroup, setReqBloodGroup] = useState('O+');
  const [unitsNeeded, setUnitsNeeded] = useState('1');
  const [hospital, setHospital] = useState('');
  const [city, setCity] = useState('');
  const [urgency, setUrgency] = useState('urgent');
  const [neededBy, setNeededBy] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [requestLoading, setRequestLoading] = useState(false);
  // NOTE (UI): requestFor lifted here from RequestTab so handleCreateRequest can use it for validation.
  const [requestFor, setRequestFor] = useState<'self' | 'other'>('other');


  // ── Camp Reg ───────────────────────────────────────────
  const [selectedCampForReg, setSelectedCampForReg] = useState<any | null>(null);
  const [pendingCampForReg, setPendingCampForReg] = useState<any | null>(null);
  const [registeredCampIds, setRegisteredCampIds] = useState<string[]>([]);
  const [regName, setRegName] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regBloodGroup, setRegBloodGroup] = useState('O+');
  const [regAge, setRegAge] = useState('25');
  const [regTimeSlot, setRegTimeSlot] = useState('10:00 AM');
  const [campRegLoading, setCampRegLoading] = useState(false);

  // ── Organizer Enquiry Modal ────────────────────────────
  const [enquiryModalVisible, setEnquiryModalVisible] = useState(false);

  // ── Donor search ───────────────────────────────────────
  const [donorSearchQuery, setDonorSearchQuery] = useState('');

  // ── Modals State ───────────────────────────────────────
  const [selectedRequestForDetails, setSelectedRequestForDetails] = useState<any | null>(null);
  const routeHistoryRef = useRef<string[]>([]);
  const previousTabRef = useRef('');
  const isBackNavigationRef = useRef(false);

  // ── Hero animations ────────────────────────────────────
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    const previousTab = previousTabRef.current;

    if (activeTab && previousTab && previousTab !== activeTab && !isBackNavigationRef.current) {
      routeHistoryRef.current = [...routeHistoryRef.current, previousTab].slice(-30);
    }

    if (isBackNavigationRef.current) {
      isBackNavigationRef.current = false;
    }

    if (activeTab) {
      previousTabRef.current = activeTab;
    }
  }, [activeTab]);

  useEffect(() => {
    const getRootTab = () => {
      if (user?.role === 'donor' || user?.isDonor) return 'Dashboard';
      if (user?.role === 'recipient' || user?.role === 'requester' || user?.isRecipient || user?.isRequester) {
        return 'RequesterDashboard';
      }
      return 'Home';
    };

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (selectedRequestForDetails) {
        setSelectedRequestForDetails(null);
        return true;
      }

      if (selectedCampForReg) {
        setSelectedCampForReg(null);
        return true;
      }

      if (enquiryModalVisible) {
        setEnquiryModalVisible(false);
        return true;
      }

      const previousTab = routeHistoryRef.current.pop();
      if (previousTab) {
        isBackNavigationRef.current = true;
        setActiveTab(previousTab);
        return true;
      }

      const rootTab = getRootTab();
      if (activeTab && activeTab !== rootTab) {
        isBackNavigationRef.current = true;
        setActiveTab(rootTab);
      }

      return true;
    });

    return () => subscription.remove();
  }, [activeTab, enquiryModalVisible, selectedCampForReg, selectedRequestForDetails, user]);

  // ── Init ───────────────────────────────────────────────
  // ── Init & Token Load ──────────────────────────────────
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, friction: 6, tension: 30, useNativeDriver: true }),
    ]).start();

    let mounted = true;

    const bootstrapAuth = async () => {
      try {
        setAuthBootstrapping(true);
        const savedUrl = await loadStoredBaseUrl();
        setBackendUrlState(savedUrl);
        const storedToken = await AsyncStorage.getItem('userToken');

        if (!storedToken) {
          if (!mounted) return;
          setToken(null);
          setUser(null);
          setActiveTab('Home');
          return;
        }

        const data = await authApi.getMe(storedToken);

        if (!mounted) return;

        if (data?.success && data.user) {
          setToken(storedToken);
          setUser(data.user);

          const isDonor = data.user.role === 'donor' || data.user.isDonor === true;
          const isRecipient = data.user.role === 'recipient' || data.user.role === 'requester' || data.user.isRecipient === true || data.user.isRequester === true;

          console.log('BOOTSTRAP AUTH', {
            hasToken: !!storedToken,
            role: data.user.role,
            isDonor,
            isRecipient,
          });

          if (isDonor) {
            setActiveTab('Dashboard');
          } else if (isRecipient) {
            setActiveTab('RequesterDashboard');
          } else {
            setActiveTab('Home');
          }
        } else {
          await AsyncStorage.removeItem('userToken');
          setToken(null);
          setUser(null);
          setActiveTab('Home');
        }
      } catch (error) {
        console.log('Startup auth error:', error);
        await AsyncStorage.removeItem('userToken');
        if (!mounted) return;
        setToken(null);
        setUser(null);
        setActiveTab('Home');
      } finally {
        if (mounted) {
          setAuthBootstrapping(false);
          setInitialRouteReady(true);
        }
      }
    };

    bootstrapAuth();

    return () => {
      mounted = false;
    };
  }, []);

  // ── Fetch public data on mount / URL change ────────────
  useEffect(() => {
    fetchCamps();
    fetchSuccessStories();
    fetchNews();
    fetchGallery();
  }, [backendUrl]);

  // ── Fetch private data when token changes ─────────────
  useEffect(() => {
    if (token && user) {
      fetchDonors();
      fetchMyRequests();

      AsyncStorage.getItem('myCampRegistrations').then(data => {
        if (data) {
          const regs = JSON.parse(data);
          setRegisteredCampIds(regs.map((r: any) => r.campId));
        }
      });
    } else {
      setDonors([]);
      setMyRequests([]);
      setRegisteredCampIds([]);
    }
  }, [token, user?._id, backendUrl]);

  // ── Polling for My Requests ───────────────────────────
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (token && user) {
      interval = setInterval(() => {
        fetchMyRequests();
      }, 15000); // 15 seconds
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [token, user?._id]);

  const fetchUser = async (options = { redirectAfterFetch: false }) => {
    if (!token) return;
    try {
      const data = await authApi.getMe(token);
      if (data?.success && data.user) {
        setUser(data.user);
        if (options.redirectAfterFetch) {
          const isDonor = data.user.role === 'donor' || data.user.isDonor;
          const isRecipient = data.user.role === 'recipient' || data.user.role === 'requester' || data.user.isRecipient === true || data.user.isRequester === true;
          if (isDonor) setActiveTab('Dashboard');
          else if (isRecipient) setActiveTab('RequesterDashboard');
          else setActiveTab('Home');
        }
      }
    } catch (e) {
      console.error('User fetch error:', e);
    }
  };
  const fetchCamps = async () => {
    setLoadingCamps(true);
    try {
      const data = await publicApi.getCamps();
      setCamps(Array.isArray(data) ? data : data.data || []);
    } catch (e) {
      console.error('Camps fetch error:', e);
    } finally {
      setLoadingCamps(false);
    }
  };

  const fetchSuccessStories = async () => {
    setLoadingTestimonials(true);
    try {
      const result = await publicApi.getSuccessStories();
      if (result?.success && Array.isArray(result.data)) setTestimonials(result.data);
      else if (Array.isArray(result)) setTestimonials(result);
    } catch (e) {
      console.error('Stories fetch error:', e);
    } finally {
      setLoadingTestimonials(false);
    }
  };

  const fetchNews = async () => {
    setLoadingNews(true);
    try {
      const result = await publicApi.getNews();
      setNews(Array.isArray(result) ? result : result.data || []);
    } catch (e) {
      console.error('News fetch error:', e);
    } finally {
      setLoadingNews(false);
    }
  };

  const fetchGallery = async () => {
    setLoadingGallery(true);
    try {
      const result = await publicApi.getGallery();
      setGallery(Array.isArray(result) ? result : result.data || []);
    } catch (e) {
      console.error('Gallery fetch error:', e);
    } finally {
      setLoadingGallery(false);
    }
  };

  const fetchDonors = async () => {
    if (!token) return;
    setLoadingDonors(true);
    try {
      const data = await donorApi.getAll(token);
      setDonors(Array.isArray(data) ? data : data.data || []);
    } catch (e) {
      console.error('Donors fetch error:', e);
    } finally {
      setLoadingDonors(false);
    }
  };

  const fetchMyRequests = async () => {
    if (!token) return;
    setLoadingRequests(true);
    try {
      const result = await requestApi.getMyRequests(token);
      if (result?.success && Array.isArray(result.data)) setMyRequests(result.data);
      else if (Array.isArray(result)) setMyRequests(result);
    } catch (e) {
      console.error('My requests fetch error:', e);
    } finally {
      setLoadingRequests(false);
    }
  };

  // ── OTP Timer ────────────────────────────────────────
  const startOtpTimer = () => {
    setOtpTimer(60);
    if (otpTimerRef.current) clearInterval(otpTimerRef.current);
    otpTimerRef.current = setInterval(() => {
      setOtpTimer(prev => {
        if (prev <= 1) {
          if (otpTimerRef.current) clearInterval(otpTimerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Helper to normalize Indian mobile numbers
  const cleanIndianMobile = (raw: string) => {
    let digits = String(raw || '').replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('91')) {
      digits = digits.slice(2);
    } else if (digits.length === 11 && digits.startsWith('0')) {
      digits = digits.slice(1);
    }
    return digits;
  };

  // ── Send OTP (Step 1) ────────────────────────────────
  const handleSendOtp = async (authIntent: 'request' | 'donor' | 'profile' = 'profile') => {
    const cleanedMobile = cleanIndianMobile(authMobile);
    if (!cleanedMobile || !/^[6-9]\d{9}$/.test(cleanedMobile)) {
      Alert.alert('Invalid Mobile Number', 'Please enter a valid 10-digit Indian mobile number (e.g. 9876543210)');
      return;
    }
    setAuthMobile(cleanedMobile);

    if (authMode === 'register' && (!authName || !authCity)) {
      Alert.alert('Error', 'Please fill in name and city for registration');
      return;
    }
    pendingAuthIntentRef.current = authIntent;
    setOtpLoading(true);
    setOtpError('');
    try {
      const resp = await authApi.sendOtp(cleanedMobile);
      if (__DEV__ && resp?.devOtp) {
        console.log(`🔑 [DEV OTP] Verification OTP for ${cleanedMobile} is: ${resp.devOtp}`);
      }
      setOtpValue('');
      setOtpStep('pending');
      startOtpTimer();
      // Navigate to Profile tab so the OTP screen is visible regardless of which tab triggered auth
      setActiveTab('Profile');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to send OTP. Check your connection.');
    } finally {
      setOtpLoading(false);
    }
  };

  // ── Verify OTP + Complete Auth (Step 2) ────────────
  const handleVerifyOtp = async (overrideOtp?: string) => {
    const code = (typeof overrideOtp === 'string' && overrideOtp.length === 6 ? overrideOtp : otpValue).trim();
    const cleanedMobile = cleanIndianMobile(authMobile);
    if (!code || code.length !== 6) {
      setOtpError('Please enter the 6-digit OTP');
      return;
    }
    setOtpLoading(true);
    setOtpError('');
    try {
      await authApi.verifyOtp(cleanedMobile, code);
      
      // OTP is correct — proceed to register/login
      const authIntent = pendingAuthIntentRef.current;
      const result = await authApi.register({
        mobile: cleanedMobile,
        name: authMode === 'register' ? authName : undefined,
        bloodGroup: authMode === 'register' ? authBloodGroup : undefined,
        city: authMode === 'register' ? authCity : undefined,
        role: authIntent === 'donor' ? 'donor' : (authIntent === 'request' ? 'recipient' : undefined),
        isLogin: authMode === 'login',
      });
      if (result.success) {
        setToken(result.token);
        setUser(result.user);
        await AsyncStorage.setItem('userToken', result.token);
        await AsyncStorage.setItem('userData', JSON.stringify(result.user));
        setOtpStep(null);
        setOtpValue('');
        if (otpTimerRef.current) clearInterval(otpTimerRef.current);

        const isDonor = result.user.role === 'donor' || result.user.isDonor === true;
        const isRecipient = result.user.role === 'recipient' || result.user.role === 'requester' || result.user.isRecipient === true || result.user.isRequester === true;

        if (pendingCampForReg) {
          setSelectedCampForReg(pendingCampForReg);
          setPendingCampForReg(null);
          setActiveTab('Camps');
        } else if (isDonor) {
          setActiveTab('Dashboard');
        } else if (isRecipient) {
          setActiveTab('RequesterDashboard');
        } else {
          setActiveTab('Home');
        }
        Alert.alert('✅ Success', result.message || 'Authenticated successfully!');
      } else {
        setOtpError(result.message || 'Authentication failed');
      }
    } catch (error: any) {
      const msg = error.message || 'Invalid OTP or connection error.';
      setOtpError(msg);
    } finally {
      setOtpLoading(false);
    }
  };

  // ── Resend OTP ──────────────────────────────────────
  const handleResendOtp = async () => {
    if (otpTimer > 0) return; // still cooling down
    const cleanedMobile = cleanIndianMobile(authMobile);
    setOtpLoading(true);
    setOtpError('');
    setOtpValue('');
    try {
      const resp = await authApi.sendOtp(cleanedMobile);
      if (__DEV__ && resp?.devOtp) {
        console.log(`🔑 [DEV OTP] Resent OTP for ${cleanedMobile} is: ${resp.devOtp}`);
      }
      startOtpTimer();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to resend OTP.');
    } finally {
      setOtpLoading(false);
    }
  };

  // handleAuthSubmit is kept for backward-compat (DonateTab, RequestTab)
  // It now delegates to handleSendOtp instead of calling the backend directly
  const handleAuthSubmit = (authIntent: 'request' | 'donor' | 'profile' = 'profile') => {
    handleSendOtp(authIntent);
  };

  // ── Create Blood Request ───────────────────────────────
  // NOTE (Backend): When requestFor === 'self', we use the logged-in user's name as patientName
  // and skip the patientName field validation (it's hidden in the UI).
  // The backend will save this to user.latestRequest subdocument.
  const handleCreateRequest = async () => {
    if (!token) { Alert.alert('Sign In Needed', 'Please sign in first.'); setActiveTab('Profile'); return; }

    const effectivePatientName = requestFor === 'self' ? (user?.name || 'Self') : patientName;

    if (requestFor === 'other' && !patientName) {
      Alert.alert('Validation Error', 'Please fill in patient name, hospital, and city.');
      return;
    }
    if (!hospital || !city) {
      Alert.alert('Validation Error', 'Please fill in hospital and city.');
      return;
    }
    setRequestLoading(true);
    try {
      const result = await requestApi.create(token, {
        patientName: effectivePatientName,
        bloodGroup: reqBloodGroup,
        bloodComponent: 'Whole Blood',
        units: Number(unitsNeeded),
        hospital,
        city,
        state: (user?.state || city).trim(),
        urgency,
        requestFor,
        neededBy: neededBy || new Date().toISOString(),
        additionalInfo,
      });
      if (result.success) {
        Alert.alert(
          '✅ Success',
          requestFor === 'self'
            ? 'Your blood request has been submitted!'
            : 'Blood Request created successfully!'
        );
        setPatientName(''); setHospital(''); setCity(''); setAdditionalInfo(''); setNeededBy('');
        if (requestFor === 'other') setActiveTab('Profile');
        fetchMyRequests();
      } else {
        Alert.alert('Error', result.message || 'Could not submit request');
      }
    } catch (error) {
      Alert.alert('Connection Error', 'Failed to connect to backend.');
    } finally {
      setRequestLoading(false);
    }
  };

  const handleAcceptRequest = async (requestId: string) => {
    if (!token) {
      Alert.alert('Sign In Needed', 'Please sign in to accept requests.');
      setActiveTab('Profile');
      return;
    }
    try {
      const result = await requestApi.acceptRequest(token, requestId);
      if (result.success) {
        Alert.alert('✅ Success', 'You have successfully accepted this blood request!');
        setSelectedRequestForDetails(null);
        // Refresh own requests (which will now include this accepted request)
        fetchMyRequests();
      } else {
        Alert.alert('Error', result.message || 'Could not accept request');
      }
    } catch (error) {
      Alert.alert('Connection Error', 'Failed to connect to backend.');
    }
  };

  // ── Camp Registration ──────────────────────────────────
  const handleCampRegisterClick = (camp: any) => {
    if (!token) {
      Alert.alert('Authentication Required', 'Please register or login as a donor first to reserve a spot at this camp.');
      setPendingCampForReg(camp);
      setActiveTab('Profile');
    } else {
      setSelectedCampForReg(camp);
      setRegBloodGroup(user?.bloodGroup || 'O+');
      setRegName(user?.name || '');
      setRegMobile(user?.mobile || '');
    }
  };

  const handleCampRegistration = async () => {
    if (!selectedCampForReg) return;
    if (!regName || !regMobile || !regAge) {
      Alert.alert('Validation Error', 'Please fill in name, mobile, and age.');
      return;
    }

    setCampRegLoading(true);
    try {
      const campId = selectedCampForReg.campId || selectedCampForReg._id;
      const result = await publicApi.registerForCamp(campId, {
        name: regName,
        mobile: regMobile,
        bloodGroup: regBloodGroup,
        age: Number(regAge),
        timeSlot: regTimeSlot,
      });
      if (result.success) {
        Alert.alert(
          '🎉 Registration Successful!',
          `Registered!\nID: ${result.registration?.registrationId}\nSlot: ${result.registration?.timeSlot}`
        );
        
        try {
          const currentRegsStr = await AsyncStorage.getItem('myCampRegistrations');
          const currentRegs = currentRegsStr ? JSON.parse(currentRegsStr) : [];
          currentRegs.push({
             campId: selectedCampForReg._id || selectedCampForReg.campId,
             title: selectedCampForReg.title || selectedCampForReg.name,
             date: selectedCampForReg.date,
             venue: selectedCampForReg.venue || selectedCampForReg.location,
             regId: result.registration?.registrationId,
             timeSlot: result.registration?.timeSlot
          });
          await AsyncStorage.setItem('myCampRegistrations', JSON.stringify(currentRegs));
          setRegisteredCampIds(currentRegs.map((r: any) => r.campId));
        } catch (e) {
          console.error('Failed to save camp reg to storage', e);
        }

        setSelectedCampForReg(null);
        setRegName(''); setRegMobile('');
        fetchCamps();
        setActiveTab('Dashboard');
      } else {
        Alert.alert('Registration Failed', result.message || 'Unable to register');
      }
    } catch (error) {
      Alert.alert('Connection Error', 'Failed to connect to camp registration API.');
    } finally {
      setCampRegLoading(false);
    }
  };

  // ── Quick Action Navigation ────────────────────────────
  const handleActionPress = (actionTitle: string) => {
    if (actionTitle === 'Request Blood' || actionTitle === 'Emergency Request') {
      setActiveTab('Request');
    } else if (actionTitle === 'Find Donor') {
      setActiveTab('Donors');
    } else if (actionTitle === 'Donation Camps') {
      setActiveTab('Camps');
    } else if (actionTitle === 'Blood Banks') {
      if (!token) {
        Alert.alert('Authentication Required', 'Please register or login as a donor to view Blood Banks.');
        setActiveTab('Profile');
      } else {
        setActiveTab('BloodBank');
      }
    } else if (actionTitle === 'Organise Camp') {
      setEnquiryModalVisible(true);
    } else if (actionTitle === 'Gallery' || actionTitle === 'Impact') {
      setActiveTab('Gallery');
    } else if (actionTitle === 'News') {
      setActiveTab('News');
    } else {
      Alert.alert('Coming Soon', `"${actionTitle}" feature is coming soon!`);
    }
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('userToken');
    await AsyncStorage.removeItem('userData');
    await AsyncStorage.removeItem('myCampRegistrations');
    routeHistoryRef.current = [];
    previousTabRef.current = '';
    isBackNavigationRef.current = false;
    setToken(null);
    setUser(null);
    setDonors([]);
    setRegisteredCampIds([]);
    setMyRequests([]);
    setActiveTab('Home');
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle={isLightTheme ? 'dark-content' : 'light-content'} backgroundColor={isLightTheme ? '#FFFFFF' : '#000000'} />
      
      {isSplashVisible ? (
        <SplashScreen onFinish={() => setIsSplashVisible(false)} />
      ) : (
        <>
          {/* ── Header ─────────────────────────────────────── */}
          {activeTab !== 'Home' && activeTab !== 'Dashboard' && (
            <Header
              token={token}
              setActiveTab={setActiveTab}
              onMenuPress={() => setIsSidebarOpen(true)}
            />
          )}

      {/* ── Tab Content ────────────────────────────────── */}
      {activeTab === 'Home' && (
        <HomeTab
          fadeAnim={fadeAnim}
          slideAnim={slideAnim}
          token={token}
          user={user}
          donors={donors}
          selectedBloodGroup={selectedBloodGroup}
          setSelectedBloodGroup={setSelectedBloodGroup}
          camps={camps}
          loadingCamps={loadingCamps}
          testimonials={testimonials}
          loadingTestimonials={loadingTestimonials}
          news={news}
          gallery={gallery}
          setActiveTab={setActiveTab}
          handleActionPress={handleActionPress}
          onCampRegisterPress={handleCampRegisterClick}
          registeredCampIds={registeredCampIds}
          setRegBloodGroup={setRegBloodGroup}
          setRegName={setRegName}
          setRegMobile={setRegMobile}
          onOpenEnquiry={() => setEnquiryModalVisible(true)}
          onMenuPress={() => setIsSidebarOpen(true)}
        />
      )}      

      {activeTab === 'Dashboard' && (
        <DashboardScreen
          user={user}
          myRequests={myRequests}
          camps={camps}
          gallery={gallery}
          onRefresh={async () => {
            await Promise.all([fetchUser(), fetchMyRequests(), fetchCamps(), fetchGallery()]);
          }}
          navigation={{
            navigate: (route: string) => {
              if (route === 'RequestBlood') setActiveTab('Request');
              else if (route === 'FindDonors') setActiveTab('Donors');
              else if (route === 'NearbyBloodBanks') setActiveTab('BloodBank');
              else if (route === 'MyDonations') setActiveTab('Profile');
              else if (route === 'Certificates') setActiveTab('Profile');
              else if (route === 'HealthDetails') setActiveTab('HealthDetails');
              // NOTE (UI): AllRequests opens the full blood requests list screen
              else if (route === 'AllRequests') setActiveTab('AllRequests');
              else if (route === 'MyOwnRequests') setActiveTab('MyOwnRequests');
              else setActiveTab(route);
            }
          }}
          onMenuPress={() => setIsSidebarOpen(true)}
        />
      )}

      {activeTab === 'RequesterDashboard' && (
        <RequesterDashboardScreen
          user={user}
          myRequests={myRequests}
          onRefresh={async () => {
            await Promise.all([fetchUser(), fetchMyRequests()]);
          }}
          setActiveTab={setActiveTab}
          navigation={{
            navigate: (route: string) => {
              setActiveTab(route);
            }
          }}
          onMenuPress={() => setIsSidebarOpen(true)}
        />
      )}

      {activeTab === 'HealthDetails' && (
        <HealthDetailsScreen 
          user={user}
          token={token}
          navigation={{ goBack: () => setActiveTab(user ? 'Dashboard' : 'Home') }} 
        />
      )}

      {activeTab === 'Donors' && (
        <DonorsTab
          token={token}
          setActiveTab={setActiveTab}
          donors={donors}
          donorSearchQuery={donorSearchQuery}
          setDonorSearchQuery={setDonorSearchQuery}
          loadingDonors={loadingDonors}
        />
      )}

      {activeTab === 'Request' && (
        <RequestTab
          token={token}
          setActiveTab={setActiveTab}
          patientName={patientName}
          setPatientName={setPatientName}
          reqBloodGroup={reqBloodGroup}
          setReqBloodGroup={setReqBloodGroup}
          unitsNeeded={unitsNeeded}
          setUnitsNeeded={setUnitsNeeded}
          hospital={hospital}
          setHospital={setHospital}
          city={city}
          setCity={setCity}
          urgency={urgency}
          setUrgency={setUrgency}
          additionalInfo={additionalInfo}
          setAdditionalInfo={setAdditionalInfo}
          requestLoading={requestLoading}
          handleCreateRequest={handleCreateRequest}
          loadingRequests={loadingRequests}
          myRequests={myRequests}
          user={user}
          requestFor={requestFor}
          setRequestFor={setRequestFor}
          authName={authName}
          setAuthName={setAuthName}
          authMobile={authMobile}
          setAuthMobile={setAuthMobile}
          authBloodGroup={authBloodGroup}
          setAuthBloodGroup={setAuthBloodGroup}
          authCity={authCity}
          setAuthCity={setAuthCity}
          authLoading={authLoading}
          handleAuthSubmit={() => handleAuthSubmit('request')}
          setAuthMode={setAuthMode}
          authMode={authMode}
        />
      )}

      {/* NOTE (UI): AllRequestsScreen fetches its own data now */}
      {activeTab === 'AllRequests' && (
        <AllRequestsScreen
          token={token}
          onBack={() => setActiveTab('Dashboard')}
          onViewDetails={(req) => setSelectedRequestForDetails({ ...req, isOwn: false })}
        />
      )}

      {activeTab === 'MyOwnRequests' && (
        <MyOwnRequestsScreen
          myRequests={myRequests}
          loadingRequests={loadingRequests}
          onBack={() => setActiveTab('Dashboard')}
          onCreateNew={() => setActiveTab('Request')}
          onViewDetails={(req) => setSelectedRequestForDetails({ ...req, isOwn: true })}
        />
      )}

      {activeTab === 'Camps' && (
        <CampsTab
          camps={camps}
          loadingCamps={loadingCamps}
          token={token}
          user={user}
          onCampRegisterPress={handleCampRegisterClick}
          registeredCampIds={registeredCampIds}
          setRegBloodGroup={setRegBloodGroup}
          setRegName={setRegName}
          setRegMobile={setRegMobile}
        />
      )}

      {activeTab === 'BloodBank' && (
        <BloodBankScreen />
      )}

      {activeTab === 'EmergencyAccident' && (
        <EmergencyAccidentScreen
          user={user}
          onBack={() => setActiveTab('Home')}
        />
      )}

      {activeTab === 'Donate' && (
        <DonateTab
          token={token}
          user={user}
          setUser={setUser}
          setActiveTab={setActiveTab}
          authName={authName}
          setAuthName={setAuthName}
          authMobile={authMobile}
          setAuthMobile={setAuthMobile}
          authBloodGroup={authBloodGroup}
          setAuthBloodGroup={setAuthBloodGroup}
          authCity={authCity}
          setAuthCity={setAuthCity}
          authLoading={authLoading}
          handleAuthSubmit={() => handleAuthSubmit('donor')}
          setAuthMode={setAuthMode}
        />
      )}

      {activeTab === 'News' && (
        <NewsTab
          news={news}
          loadingNews={loadingNews}
        />
      )}

      {activeTab === 'Profile' && (
        <ProfileTab
          token={token}
          setActiveTab={setActiveTab}
          setToken={async (val) => {
            if (!val) {
              await handleLogout();
            } else {
              setToken(val);
            }
          }}
          user={user}
          setUser={setUser}
          authMode={authMode}
          setAuthMode={setAuthMode}
          authName={authName}
          setAuthName={setAuthName}
          authMobile={authMobile}
          setAuthMobile={setAuthMobile}
          authBloodGroup={authBloodGroup}
          setAuthBloodGroup={setAuthBloodGroup}
          authCity={authCity}
          setAuthCity={setAuthCity}
          authLoading={authLoading || otpLoading}
          handleAuthSubmit={() => handleSendOtp('donor')}
          otpStep={otpStep}
          otpValue={otpValue}
          setOtpValue={setOtpValue}
          otpLoading={otpLoading}
          otpError={otpError}
          otpTimer={otpTimer}
          onVerifyOtp={handleVerifyOtp}
          onResendOtp={handleResendOtp}
          onCancelOtp={() => { setOtpStep(null); setOtpValue(''); setOtpError(''); }}
          backendUrl={backendUrl}
          setBackendUrl={handleSetBackendUrl}
          isUrlEditing={isUrlEditing}
          setIsUrlEditing={setIsUrlEditing}
        />
      )}

      {activeTab === 'Gallery' && (
        <GalleryTab
          gallery={gallery}
          loadingGallery={loadingGallery}
        />
      )}

      {activeTab === 'AboutUs' && (
        <AboutUsScreen
          onBack={() => {
            const prev = routeHistoryRef.current.pop() || 'Home';
            isBackNavigationRef.current = true;
            setActiveTab(prev);
          }}
        />
      )}

      {activeTab === 'ContactUs' && (
        <ContactUsScreen
          user={user}
          onBack={() => {
            const prev = routeHistoryRef.current.pop() || 'Home';
            isBackNavigationRef.current = true;
            setActiveTab(prev);
          }}
        />
      )}

      {/* ── Modals ─────────────────────────────────────── */}
      <CampRegisterModal
        selectedCampForReg={selectedCampForReg}
        setSelectedCampForReg={setSelectedCampForReg}
        regName={regName}
        setRegName={setRegName}
        regMobile={regMobile}
        setRegMobile={setRegMobile}
        regAge={regAge}
        setRegAge={setRegAge}
        regBloodGroup={regBloodGroup}
        setRegBloodGroup={setRegBloodGroup}
        regTimeSlot={regTimeSlot}
        setRegTimeSlot={setRegTimeSlot}
        campRegLoading={campRegLoading}
        handleCampRegistration={handleCampRegistration}
      />

      <OrganizerEnquiryModal
        visible={enquiryModalVisible}
        onClose={() => setEnquiryModalVisible(false)}
      />

      <SidebarMenu
        visible={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        user={user}
        token={token}
        setActiveTab={setActiveTab}
        handleLogout={handleLogout}
      />

      <RequestDetailsModal
        visible={!!selectedRequestForDetails}
        request={selectedRequestForDetails}
        onClose={() => setSelectedRequestForDetails(null)}
        isOwnRequest={selectedRequestForDetails?.isOwn}
        onAccept={() => {
          if (selectedRequestForDetails) {
            handleAcceptRequest(selectedRequestForDetails.requestId || selectedRequestForDetails._id);
          }
        }}
        onCancel={() => {
          Alert.alert('Cancel Request', 'Are you sure you want to cancel your request?');
        }}
      />

      {/* ── Bottom Navigation ──────────────────────────── */}
      <BottomNavigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        safeAreaInsets={safeAreaInsets}
        isLoggedIn={!!token}
        user={user}
      />
        </>
      )}

      {/* ── Global Modern Alert & Popup System ───────────── */}
      <ModernAlertModal />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
});
