import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Dimensions,
  SafeAreaView,
  Alert
} from 'react-native';
import {
  HeartPulse,
  Activity,
  FileText,
  Brain,
  ChevronLeft,
  Save,
  UploadCloud,
  File as FileIcon,
  X,
  Info,
  Calendar,
  Zap,
  Coffee,
  Smile,
  AlertTriangle
} from 'lucide-react-native';
import { PageBackground } from './PageBackground';
import { healthApi } from '../services/api';
import { generateClientHealthSuggestion } from '../services/healthEngine';
import * as DocumentPicker from '@react-native-documents/picker';
import { useAppTheme } from './ThemeContext';
import { useKeyboardBottomPadding } from '../hooks/useKeyboardBottomPadding';

const { width } = Dimensions.get('window');

// Define the dummy data structure matching the user request
const initialHealthForm = {
  fullName: "Rahul Sharma",
  age: "28",
  gender: "Male",
  bloodGroup: "B+",
  weight: "75",
  height: "175",
  bmi: "24.5",
  mobileNumber: "+91 9876543210",
  emergencyContactName: "Anjali Sharma",
  emergencyContactNumber: "+91 9876543211",
  city: "Mumbai",
  lastDonationDate: "2023-11-15",
  hemoglobin: "14.5",
  systolicBP: "120",
  diastolicBP: "80",
  pulseRate: "72",
  temperature: "98.6",
  sugarLevel: "95",
  oxygenLevel: "99",
  plateletCount: "250000",
  ironLevel: "100",
  medicalHistory: {
    diabetes: false,
    bloodPressure: false,
    lowBloodPressure: false,
    heartDisease: false,
    asthma: false,
    thyroid: false,
    recentSurgery: false,
    recentFever: false,
    medication: false,
    allergy: false,
    smoking: false,
    alcohol: false,
    pregnancy: false,
    tattoo: false,
    majorDisease: false,
    bloodTransfusion: false,
  },
  lifestyle: {
    sleepHours: "7",
    waterIntake: "3",
    exerciseFrequency: "3 times/week",
    foodHabit: "Non-Veg",
    stressLevel: "Low",
    dailyActivityLevel: "Active",
    dietQualityScore: "8/10",
  },
  latestReport: {
    fileName: "",
    fileType: "",
    fileUri: "",
    uploadedAt: ""
  }
};

export const HealthDetailsScreen = ({ navigation, user, token }: any) => {
  const { isLightTheme } = useAppTheme();
  const keyboardPadding = useKeyboardBottomPadding();
  const [formData, setFormData] = useState(initialHealthForm);
  const [aiSuggestion, setAiSuggestion] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  // Stagger animations for sections
  const sectionsCount = 10;
  const staggerAnims = useRef([...Array(sectionsCount)].map(() => new Animated.Value(0))).current;

  useEffect(() => {
    // Pre-populate data from registration if available
    if (user) {
      setFormData(prev => ({
        ...prev,
        fullName: user.name || prev.fullName,
        bloodGroup: user.bloodGroup || prev.bloodGroup,
        mobileNumber: user.mobile || prev.mobileNumber,
        city: user.city || prev.city,
      }));
    }

    // Fetch saved health details from backend if logged in
    if (token) {
      fetchHealthDetails();
    }

    // Initial enter animations
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, friction: 8, tension: 40, useNativeDriver: true }),
    ]).start();

    Animated.stagger(150, staggerAnims.map(anim => 
      Animated.spring(anim, {
        toValue: 1,
        friction: 8,
        tension: 50,
        useNativeDriver: true
      })
    )).start();

    // Calculate initial progress based on fields
    updateCompletionProgress();
  }, []);

  const updateCompletionProgress = () => {
    // Simple logic: count non-empty top-level string fields
    let filled = 0;
    const fieldsToCheck = ['fullName', 'age', 'weight', 'height', 'hemoglobin', 'systolicBP', 'diastolicBP'];
    fieldsToCheck.forEach(key => {
      if ((formData as any)[key] && (formData as any)[key] !== "") filled++;
    });
    const progress = filled / fieldsToCheck.length;
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 1000,
      useNativeDriver: false
    }).start();
  };

  // --- Handlers ---
  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      
      // Auto calc BMI if weight/height changes
      if (field === 'weight' || field === 'height') {
        const w = parseFloat(field === 'weight' ? value : updated.weight);
        const h = parseFloat(field === 'height' ? value : updated.height) / 100;
        if (w > 0 && h > 0) {
          updated.bmi = (w / (h * h)).toFixed(1);
        } else {
          updated.bmi = "";
        }
      }
      return updated;
    });
    updateCompletionProgress();
  };

  const toggleMedicalHistory = (key: keyof typeof formData.medicalHistory) => {
    setFormData(prev => ({
      ...prev,
      medicalHistory: {
        ...prev.medicalHistory,
        [key]: !prev.medicalHistory[key]
      }
    }));
  };

  const handleInputLifestyle = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      lifestyle: {
        ...prev.lifestyle,
        [field]: value
      }
    }));
  };

  // --- API Integration ---
  const fetchHealthDetails = async () => {
    if (!token) return;
    try {
      const response = await healthApi.getHealthDetails(token);
      if (response?.success && response.data) {
        const { health, bloodGroup, gender, lastDonationDate, healthReport } = response.data;
        setFormData(prev => ({
          ...prev,
          bloodGroup: bloodGroup || prev.bloodGroup,
          gender: gender || health?.gender || prev.gender,
          weight: health?.weight ? String(health.weight) : prev.weight,
          height: health?.height ? String(health.height) : prev.height,
          age: health?.age ? String(health.age) : prev.age,
          bmi: health?.bmi ? String(health.bmi) : prev.bmi,
          hemoglobin: health?.hemoglobinLevel ? String(health.hemoglobinLevel) : prev.hemoglobin,
          sugarLevel: health?.sugarLevel ? String(health.sugarLevel) : prev.sugarLevel,
          emergencyContactName: health?.emergencyContactName || prev.emergencyContactName,
          emergencyContactNumber: health?.emergencyContactNumber || prev.emergencyContactNumber,
          lastDonationDate: lastDonationDate
            ? new Date(lastDonationDate).toISOString().split('T')[0]
            : prev.lastDonationDate,
          latestReport: healthReport?.fileUrl
            ? {
                fileName: healthReport.reportType || 'Health Report',
                fileType: 'application/pdf',
                fileUri: healthReport.fileUrl,
                uploadedAt: healthReport.reportDate || '',
              }
            : prev.latestReport,
        }));
      }
    } catch (error) {
      console.warn('Could not fetch saved health details:', error);
    }
  };

  const saveHealthDetails = async () => {
    if (!token) {
      Alert.alert("Authentication Error", "You must be logged in to save health details.");
      return;
    }

    setIsLoading(true);
    try {
      let payload: any;
      const hasNewLocalReport =
        formData.latestReport?.fileUri && !formData.latestReport.fileUri.startsWith('http');

      if (hasNewLocalReport) {
        const fd = new FormData();
        fd.append('weight', String(formData.weight));
        fd.append('height', String(formData.height));
        fd.append('age', String(formData.age));
        fd.append('gender', formData.gender);
        fd.append('bloodGroup', formData.bloodGroup);
        fd.append('emergencyContactName', formData.emergencyContactName || '');
        fd.append('emergencyContactNumber', formData.emergencyContactNumber || '');
        if (formData.hemoglobin) fd.append('hemoglobinLevel', String(formData.hemoglobin));
        if (formData.sugarLevel) fd.append('sugarLevel', String(formData.sugarLevel));
        if (formData.lastDonationDate) fd.append('lastDonationDate', formData.lastDonationDate);
        fd.append('reportType', 'Health Checkup');
        fd.append('reportDate', new Date().toISOString());
        fd.append('healthReportFile', {
          uri: formData.latestReport.fileUri,
          type: formData.latestReport.fileType || 'application/pdf',
          name: formData.latestReport.fileName || 'health-report.pdf',
        } as any);
        payload = fd;
      } else {
        payload = {
          weight: Number(formData.weight),
          height: Number(formData.height),
          age: Number(formData.age),
          gender: formData.gender,
          bloodGroup: formData.bloodGroup,
          emergencyContactName: formData.emergencyContactName,
          emergencyContactNumber: formData.emergencyContactNumber,
          hemoglobinLevel: formData.hemoglobin ? Number(formData.hemoglobin) : undefined,
          sugarLevel: formData.sugarLevel ? Number(formData.sugarLevel) : undefined,
          lastDonationDate: formData.lastDonationDate || undefined,
        };
      }

      const response = await healthApi.saveHealthDetails(token, payload);
      if (response.success) {
        Alert.alert("Success", "Health Details Saved Successfully!");
      } else {
        Alert.alert("Error", response.message || "Failed to save details.");
      }
    } catch (error: any) {
      console.error("Save health details error:", error);
      Alert.alert("Error", error?.message || "Could not connect to the server.");
    } finally {
      setIsLoading(false);
    }
  };

  const uploadHealthReport = async () => {
    try {
      setIsUploading(true);
      const resArray = await DocumentPicker.pick({
        type: [DocumentPicker.types.pdf, DocumentPicker.types.images],
      });
      const res = resArray[0];
      
      setFormData(prev => ({
        ...prev,
        latestReport: {
          fileName: res.name || "Unknown File",
          fileType: res.type || "unknown",
          fileUri: res.uri,
          uploadedAt: new Date().toISOString()
        }
      }));
    } catch (err: any) {
      if (DocumentPicker.isErrorWithCode(err) && err.code === DocumentPicker.errorCodes.OPERATION_CANCELED) {
        // User cancelled
      } else {
        console.error("Document Picker Error:", err);
        Alert.alert("Error", "Could not pick the document.");
      }
    } finally {
      setIsUploading(false);
    }
  };

  const removeHealthReport = () => {
    setFormData(prev => ({
      ...prev,
      latestReport: { fileName: "", fileType: "", fileUri: "", uploadedAt: "" }
    }));
  };

  const lightText = isLightTheme && styles.textDark;
  const mutedText = isLightTheme && styles.textMutedLight;
  const lightCard = isLightTheme && styles.cardLight;
  const lightInput = isLightTheme && styles.inputLight;

  const generateAIHealthSuggestion = async () => {
    setIsLoading(true);
    setAiSuggestion(null); // Clear previous
    try {
      // Pass the actual token if available
      const response = await healthApi.getAiSuggestion(token || "", formData);
      if (response && response.success && response.data) {
        const d = response.data;
        setAiSuggestion({
          donationReadiness: d.suggestionLevel || 'Good',
          summary: d.healthSummary || d.bloodDonationSuggestion || '',
          suggestions: Array.isArray(d.lifestyleSuggestions) ? d.lifestyleSuggestions : [],
          concerns: Array.isArray(d.keyObservations) ? d.keyObservations : [],
          doctorAdvice: d.doctorAdvice || '',
          disclaimer: d.importantNote || '',
        });
      } else if (response && response.success && response.donationReadiness) {
        setAiSuggestion(response);
      } else {
        const fallback = generateClientHealthSuggestion(formData);
        setAiSuggestion(fallback);
      }
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 350);
    } catch (error: any) {
      console.warn("Remote AI suggestion error, providing instant clinical evaluation fallback:", error);
      // Seamlessly generate comprehensive clinical health analysis
      const fallback = generateClientHealthSuggestion(formData);
      setAiSuggestion(fallback);
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 350);
    } finally {
      setIsLoading(false);
    }
  };

  // --- Render Helpers ---
  const renderInput = (label: string, field: string, keyboardType: any = "default", placeholder = "") => (
    <View style={styles.inputGroup}>
      <Text style={[styles.inputLabel, mutedText]}>{label}</Text>
      <TextInput
        style={[styles.input, lightInput, lightText]}
        placeholder={placeholder}
        placeholderTextColor={isLightTheme ? '#8B98AA' : '#6B7280'}
        value={(formData as any)[field]}
        onChangeText={(val) => handleInputChange(field, val)}
        keyboardType={keyboardType}
      />
    </View>
  );

  const renderToggle = (label: string, key: keyof typeof formData.medicalHistory) => {
    const isSelected = formData.medicalHistory[key];
    return (
      <TouchableOpacity 
        style={[styles.toggleBtn, isLightTheme && styles.toggleBtnLight, isSelected && styles.toggleBtnActive]}
        onPress={() => toggleMedicalHistory(key)}
        activeOpacity={0.7}
      >
        <Text style={[styles.toggleText, mutedText, isSelected && styles.toggleTextActive]}>{label}</Text>
      </TouchableOpacity>
    );
  };

  const renderLifestyleInput = (label: string, field: string, keyboardType: any = "default", placeholder = "") => (
    <View style={styles.inputGroup}>
      <Text style={[styles.inputLabel, mutedText]}>{label}</Text>
      <TextInput
        style={[styles.input, lightInput, lightText]}
        placeholder={placeholder}
        placeholderTextColor={isLightTheme ? '#8B98AA' : '#6B7280'}
        value={(formData.lifestyle as any)[field]}
        onChangeText={(val) => handleInputLifestyle(field, val)}
        keyboardType={keyboardType}
      />
    </View>
  );

  return (
    <PageBackground style={styles.container}>
      <KeyboardAvoidingView style={{flex: 1}} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        
        {/* Header */}
        <Animated.View style={[styles.header, isLightTheme && styles.headerLight, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.backBtn}>
            <ChevronLeft color={isLightTheme ? '#111827' : '#FFF'} size={28} />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={[styles.headerTitle, lightText]}>Health Details</Text>
            <Text style={[styles.headerSubtitle, mutedText]}>Update your health profile for safe blood donation</Text>
          </View>
          <TouchableOpacity onPress={saveHealthDetails} style={[styles.saveBtnTop, isLightTheme && styles.saveBtnTopLight]}>
            <Save color="#E50914" size={20} />
          </TouchableOpacity>
        </Animated.View>

        <ScrollView
          ref={scrollViewRef}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 + keyboardPadding }]}
        >
          
          {/* Progress Bar */}
          <View style={styles.progressContainer}>
             <View style={styles.progressHeaderRow}>
               <Text style={[styles.progressLabel, mutedText]}>Profile Completion</Text>
               <Text style={styles.progressValue}>{(formData.fullName && formData.hemoglobin ? '80%' : '40%')}</Text>
             </View>
             <View style={[styles.progressBarBg, isLightTheme && styles.progressBarBgLight]}>
               <Animated.View style={[
                 styles.progressBarFill, 
                 { width: progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }
               ]} />
             </View>
          </View>

          {/* 2. Basic Health Information */}
          <Animated.View style={[styles.card, lightCard, { opacity: staggerAnims[0], transform: [{ scale: staggerAnims[0] }] }]}>
            <View style={styles.cardHeader}>
              <Activity color="#E50914" size={20} />
              <Text style={[styles.cardTitle, lightText]}>Basic Details</Text>
            </View>
            <View style={styles.grid2}>
              {renderInput("Full Name", "fullName")}
              {renderInput("Age", "age", "numeric")}
              {renderInput("Gender", "gender")}
              {renderInput("Blood Group", "bloodGroup")}
              {renderInput("Weight (kg)", "weight", "numeric")}
              {renderInput("Height (cm)", "height", "numeric")}
              
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, mutedText]}>BMI (Auto Calculated)</Text>
                <View style={[styles.disabledInput, isLightTheme && styles.disabledInputLight]}>
                  <Text style={[styles.disabledText, lightText]}>{formData.bmi || '--'}</Text>
                </View>
              </View>
              {renderInput("Mobile Number", "mobileNumber", "phone-pad")}
              {renderInput("City", "city")}
              {renderInput("Last Donation", "lastDonationDate")}
            </View>
          </Animated.View>

          {/* 3. Vital Health Details */}
          <Animated.View style={[styles.card, lightCard, { opacity: staggerAnims[1], transform: [{ scale: staggerAnims[1] }] }]}>
            <View style={styles.cardHeader}>
              <HeartPulse color="#E50914" size={20} />
              <Text style={[styles.cardTitle, lightText]}>Vital Health Details</Text>
            </View>
            <View style={styles.grid2}>
              {renderInput("Hemoglobin (g/dL)", "hemoglobin", "numeric")}
              {renderInput("Systolic BP", "systolicBP", "numeric")}
              {renderInput("Diastolic BP", "diastolicBP", "numeric")}
              {renderInput("Pulse Rate (bpm)", "pulseRate", "numeric")}
              {renderInput("Body Temp (°F)", "temperature", "numeric")}
              {renderInput("Sugar Level (mg/dL)", "sugarLevel", "numeric")}
              {renderInput("SpO2 (%)", "oxygenLevel", "numeric")}
              {renderInput("Platelet Count", "plateletCount", "numeric")}
            </View>
          </Animated.View>

          {/* 4. Medical History */}
          <Animated.View style={[styles.card, lightCard, { opacity: staggerAnims[2], transform: [{ scale: staggerAnims[2] }] }]}>
            <View style={styles.cardHeader}>
              <FileText color="#E50914" size={20} />
              <Text style={[styles.cardTitle, lightText]}>Medical History</Text>
            </View>
            <Text style={[styles.cardDesc, mutedText]}>Select conditions you currently have or had recently.</Text>
            
            <View style={styles.togglesContainer}>
              {renderToggle("Diabetes", "diabetes")}
              {renderToggle("High BP", "bloodPressure")}
              {renderToggle("Low BP", "lowBloodPressure")}
              {renderToggle("Heart Disease", "heartDisease")}
              {renderToggle("Asthma", "asthma")}
              {renderToggle("Thyroid", "thyroid")}
              {renderToggle("Recent Surgery", "recentSurgery")}
              {renderToggle("Recent Fever", "recentFever")}
              {renderToggle("Medications", "medication")}
              {renderToggle("Allergies", "allergy")}
              {renderToggle("Smoking", "smoking")}
              {renderToggle("Alcohol", "alcohol")}
              {renderToggle("Pregnancy", "pregnancy")}
              {renderToggle("Recent Tattoo", "tattoo")}
              {renderToggle("Blood Transfusion", "bloodTransfusion")}
            </View>
          </Animated.View>

          {/* 5. Lifestyle & Fitness */}
          <Animated.View style={[styles.card, lightCard, { opacity: staggerAnims[3], transform: [{ scale: staggerAnims[3] }] }]}>
            <View style={styles.cardHeader}>
              <Coffee color="#E50914" size={20} />
              <Text style={[styles.cardTitle, lightText]}>Lifestyle & Fitness</Text>
            </View>
            <View style={styles.grid2}>
              {renderLifestyleInput("Sleep (Hours/day)", "sleepHours", "numeric")}
              {renderLifestyleInput("Water (Liters/day)", "waterIntake", "numeric")}
              {renderLifestyleInput("Exercise Freq.", "exerciseFrequency")}
              {renderLifestyleInput("Food Habit", "foodHabit")}
              {renderLifestyleInput("Stress Level", "stressLevel")}
              {renderLifestyleInput("Activity Level", "dailyActivityLevel")}
            </View>
          </Animated.View>

          {/* 6. Upload Health Report */}
          <Animated.View style={[styles.card, lightCard, { opacity: staggerAnims[4], transform: [{ scale: staggerAnims[4] }] }]}>
            <View style={styles.cardHeader}>
              <UploadCloud color="#E50914" size={20} />
              <Text style={[styles.cardTitle, lightText]}>Latest Health Report</Text>
            </View>
            <Text style={[styles.cardDesc, mutedText]}>Upload your recent blood test or health checkup report (PDF/JPG).</Text>
            
            {formData.latestReport.fileName ? (
              <View style={[styles.uploadedFileBox, lightInput]}>
                <View style={styles.fileInfo}>
                  <FileIcon color="#E50914" size={24} />
                  <View style={{marginLeft: 12, flex: 1}}>
                    <Text style={[styles.fileName, lightText]}>{formData.latestReport.fileName}</Text>
                    <Text style={[styles.fileDate, mutedText]}>Uploaded: Just now</Text>
                  </View>
                  <TouchableOpacity onPress={removeHealthReport} style={{padding: 8}}>
                    <X color="#9CA3AF" size={20} />
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <TouchableOpacity style={[styles.uploadArea, lightInput]} onPress={uploadHealthReport} disabled={isUploading}>
                {isUploading ? (
                  <Text style={styles.uploadText}>Uploading...</Text>
                ) : (
                  <>
                    <UploadCloud color="#9CA3AF" size={32} />
                    <Text style={styles.uploadText}>Tap to select file</Text>
                    <Text style={[styles.uploadSubText, mutedText]}>Max size: 5MB</Text>
                  </>
                )}
              </TouchableOpacity>
            )}
            <View style={[styles.noteBox, isLightTheme && styles.noteBoxLight]}>
              <Info color="#9CA3AF" size={14} />
              <Text style={[styles.noteText, mutedText]}>Reports are private and used only for donor health suggestion.</Text>
            </View>
          </Animated.View>

          {/* 7. AI Health Suggestion Button */}
          <Animated.View style={{ opacity: staggerAnims[5], transform: [{ scale: staggerAnims[5] }] }}>
            <TouchableOpacity 
              style={styles.aiButton}
              onPress={generateAIHealthSuggestion}
              disabled={isLoading}
              activeOpacity={0.8}
            >
              <Brain color="#FFF" size={24} />
              <Text style={styles.aiButtonText}>{isLoading ? "Analyzing Profile..." : "Generate AI Health Suggestion"}</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* AI Result Card */}
          {Boolean(aiSuggestion) && (
            <Animated.View style={[styles.aiCard, styles.glassCard, lightCard]}>
              <View style={styles.aiCardHeader}>
                <View style={[styles.aiScoreBox, isLightTheme && styles.aiScoreBoxLight]}>
                  <Brain color="#E50914" size={28} />
                </View>
                <View style={{flex: 1, marginLeft: 16}}>
                  <Text style={[styles.aiTitle, lightText]}>Donation Readiness</Text>
                  <View style={styles.aiStatusBadge}>
                    <Text style={styles.aiStatusText}>{aiSuggestion.donationReadiness || "Analyzing..."}</Text>
                  </View>
                </View>
              </View>

              <Text style={[styles.aiSummary, mutedText]}>{aiSuggestion.summary}</Text>
              
              {Boolean(aiSuggestion.suggestions) && aiSuggestion.suggestions.map((tip: string, index: number) => (
                <View style={[styles.aiTipBox, isLightTheme && styles.noteBoxLight]} key={index}>
                  <Zap color="#E50914" size={16} />
                  <Text style={[styles.aiTipText, lightText]}>{tip}</Text>
                </View>
              ))}
              
              {Boolean(aiSuggestion.concerns && aiSuggestion.concerns.length > 0) && aiSuggestion.concerns.map((warning: string, index: number) => (
                <View style={[styles.aiTipBox, isLightTheme && styles.noteBoxLight]} key={`w-${index}`}>
                  <AlertTriangle color="#FF9800" size={16} />
                  <Text style={[styles.aiTipText, lightText]}>{warning}</Text>
                </View>
              ))}

              {Boolean(aiSuggestion.doctorAdvice) && (
                <View style={[styles.aiTipBox, isLightTheme && styles.noteBoxLight]}>
                  <Info color="#34D399" size={16} />
                  <Text style={[styles.aiTipText, lightText]}>{aiSuggestion.doctorAdvice}</Text>
                </View>
              )}

              <Text style={[styles.aiDisclaimer, mutedText]}>{aiSuggestion.disclaimer}</Text>
            </Animated.View>
          )}

          {/* 10. Pre-Donation Tips */}
          <Animated.View style={[styles.card, lightCard, { opacity: staggerAnims[6], transform: [{ scale: staggerAnims[6] }] }]}>
            <View style={styles.cardHeader}>
              <Smile color="#34D399" size={20} />
              <Text style={[styles.cardTitle, lightText]}>Pre-Donation Tips</Text>
            </View>
            <View style={styles.tipRow}><Text style={styles.bullet}>•</Text><Text style={[styles.tipText, mutedText]}>Sleep well before donation day.</Text></View>
            <View style={styles.tipRow}><Text style={styles.bullet}>•</Text><Text style={[styles.tipText, mutedText]}>Eat a healthy meal, avoid fatty foods.</Text></View>
            <View style={styles.tipRow}><Text style={styles.bullet}>•</Text><Text style={[styles.tipText, mutedText]}>Drink enough water before heading to the camp.</Text></View>
            <View style={styles.tipRow}><Text style={styles.bullet}>•</Text><Text style={[styles.tipText, mutedText]}>Do not donate if you have fever or feel weak.</Text></View>
          </Animated.View>

          {/* 12. Bottom Actions */}
          <Animated.View style={{ opacity: staggerAnims[7], transform: [{ scale: staggerAnims[7] }], marginTop: 10 }}>
            <TouchableOpacity style={styles.saveMainBtn} onPress={saveHealthDetails}>
              <Text style={styles.saveMainBtnText}>Save Health Details</Text>
            </TouchableOpacity>
          </Animated.View>

          <View style={{height: 60}} />
        </ScrollView>
      </KeyboardAvoidingView>
    </PageBackground>
  );
};

// --- Styles ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  backBtn: {
    padding: 8,
    marginLeft: -8,
  },
  headerTitleContainer: {
    flex: 1,
    marginLeft: 12,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFF',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  saveBtnTop: {
    padding: 8,
    backgroundColor: 'rgba(229,9,20,0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(229,9,20,0.3)',
  },
  scrollContent: {
    padding: 20,
  },
  
  // Progress Bar
  progressContainer: {
    marginBottom: 24,
  },
  progressHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    color: '#D1D5DB',
    fontSize: 13,
    fontWeight: '600',
  },
  progressValue: {
    color: '#E50914',
    fontSize: 13,
    fontWeight: 'bold',
  },
  progressBarBg: {
    height: 6,
    backgroundColor: '#1F2937',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#E50914',
    borderRadius: 3,
  },

  // Cards
  card: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    shadowColor: '#E50914',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  cardDesc: {
    color: '#9CA3AF',
    fontSize: 13,
    marginBottom: 16,
    lineHeight: 18,
  },

  // Grid
  grid2: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  
  // Inputs
  inputGroup: {
    width: '48%',
    marginBottom: 16,
  },
  inputLabel: {
    color: '#9CA3AF',
    fontSize: 12,
    marginBottom: 6,
    marginLeft: 4,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#FFF',
    fontSize: 14,
  },
  disabledInput: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  disabledText: {
    color: '#D1D5DB',
    fontSize: 14,
    fontWeight: 'bold',
  },

  // Toggles
  togglesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  toggleBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  toggleBtnActive: {
    borderColor: '#E50914',
    backgroundColor: 'rgba(229,9,20,0.1)',
  },
  toggleText: {
    color: '#9CA3AF',
    fontSize: 13,
  },
  toggleTextActive: {
    color: '#E50914',
    fontWeight: 'bold',
  },

  // Upload Area
  uploadArea: {
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.1)',
    borderStyle: 'dashed',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)',
    marginBottom: 12,
  },
  uploadText: {
    color: '#E50914',
    fontSize: 15,
    fontWeight: 'bold',
    marginTop: 12,
  },
  uploadSubText: {
    color: '#6B7280',
    fontSize: 12,
    marginTop: 4,
  },
  uploadedFileBox: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(229,9,20,0.3)',
    marginBottom: 12,
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fileName: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  fileDate: {
    color: '#6B7280',
    fontSize: 12,
    marginTop: 2,
  },
  noteBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: 10,
    borderRadius: 10,
    marginTop: 8,
  },
  noteText: {
    color: '#9CA3AF',
    fontSize: 11,
    marginLeft: 8,
    flex: 1,
  },

  // AI Button
  aiButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#8B0000',
    paddingVertical: 18,
    borderRadius: 20,
    marginBottom: 20,
    shadowColor: '#E50914',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  aiButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 12,
    letterSpacing: 0.5,
  },

  // AI Result Card
  glassCard: {
    backgroundColor: 'rgba(229, 9, 20, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(229, 9, 20, 0.3)',
  },
  aiCard: {
    borderRadius: 24,
    padding: 20,
    marginBottom: 24,
  },
  aiCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  aiScoreBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 3,
    borderColor: '#E50914',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  aiScoreValue: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: '900',
  },
  aiScoreLabel: {
    color: '#9CA3AF',
    fontSize: 10,
    marginTop: 6,
  },
  aiTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  aiStatusBadge: {
    backgroundColor: 'rgba(52, 211, 153, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.3)',
  },
  aiStatusText: {
    color: '#34D399',
    fontSize: 12,
    fontWeight: 'bold',
  },
  aiSummary: {
    color: '#D1D5DB',
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 16,
  },
  aiTipBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },
  aiTipText: {
    color: '#FFF',
    fontSize: 13,
    marginLeft: 10,
    flex: 1,
  },
  aiDisclaimer: {
    color: '#6B7280',
    fontSize: 10,
    fontStyle: 'italic',
    marginTop: 8,
    textAlign: 'center',
  },

  // Tips Row
  tipRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  bullet: {
    color: '#E50914',
    fontSize: 16,
    marginRight: 8,
    fontWeight: 'bold',
  },
  tipText: {
    color: '#D1D5DB',
    fontSize: 14,
    flex: 1,
    lineHeight: 20,
  },

  // Save Main
  saveMainBtn: {
    backgroundColor: '#E50914',
    paddingVertical: 18,
    borderRadius: 20,
    alignItems: 'center',
  },
  saveMainBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  cardLight: {
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderColor: 'rgba(229,9,20,0.14)',
    shadowColor: '#E50914',
    shadowOpacity: 0.08,
  },
  inputLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
  },
  disabledInputLight: {
    backgroundColor: '#F3F4F6',
    borderColor: '#E5E7EB',
  },
  toggleBtnLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
  },
  noteBoxLight: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  aiScoreBoxLight: {
    backgroundColor: '#FFFFFF',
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
  headerLight: {
    borderBottomColor: '#E5E7EB',
  },
  saveBtnTopLight: {
    backgroundColor: '#FFF1F2',
    borderColor: '#FECACA',
  },
});
