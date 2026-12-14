import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  ActivityIndicator,
  Alert,
  StyleSheet,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { X, UserPlus, Calendar, MapPin } from 'lucide-react-native';
import { COLORS } from './Colors';
import { publicApi } from '../services/api';
import { useAppTheme } from './ThemeContext';
import { useKeyboardBottomPadding } from '../hooks/useKeyboardBottomPadding';

interface OrganizerEnquiryModalProps {
  visible: boolean;
  onClose: () => void;
}

export const OrganizerEnquiryModal: React.FC<OrganizerEnquiryModalProps> = ({
  visible,
  onClose,
}) => {
  const { isLightTheme } = useAppTheme();
  const keyboardPadding = useKeyboardBottomPadding();
  const [form, setForm] = useState({
    organizerName: '',
    email: '',
    phone: '',
    campName: '',
    campLocation: '',
    campDate: '',
    hospitalName: '',
    message: '',
  });
  const [loading, setLoading] = useState(false);

  const [showCampDatePicker, setShowCampDatePicker] = useState(false);

  const formatDateForInput = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getCampDateValue = () => {
    if (form.campDate) {
      const parsed = new Date(form.campDate);
      if (!isNaN(parsed.getTime())) return parsed;
    }
    return new Date();
  };

  const handleCampDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowCampDatePicker(false);
    }

    if (selectedDate) {
      update('campDate')(formatDateForInput(selectedDate));
    }
  };

  const update = (field: string) => (val: string) =>
    setForm((prev) => ({ ...prev, [field]: val }));

  const handleSubmit = async () => {
    const { organizerName, email, phone, campName, campLocation, campDate } = form;
    if (!organizerName || !email || !phone || !campName || !campLocation || !campDate) {
      Alert.alert('Missing Fields', 'Please fill in all required fields marked with *');
      return;
    }
    setLoading(true);
    try {
      await publicApi.submitOrganizerEnquiry(form);
      Alert.alert(
        '✅ Enquiry Submitted!',
        'Your camp enquiry has been sent. Our team will review and get back to you within 24–48 hours.',
        [{ text: 'OK', onPress: onClose }]
      );
      setForm({
        organizerName: '',
        email: '',
        phone: '',
        campName: '',
        campLocation: '',
        campDate: '',
        hospitalName: '',
        message: '',
      });
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to submit enquiry. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={[styles.sheet, isLightTheme && styles.sheetLight]}>
          {/* Header */}
          <View style={[styles.sheetHeader, isLightTheme && styles.sheetHeaderLight]}>
            <View style={styles.sheetIconRow}>
              <View style={styles.sheetIconCircle}>
                <UserPlus size={20} color={COLORS.primary} />
              </View>
              <View>
                <Text style={[styles.sheetTitle, isLightTheme && styles.textDark]}>Organise a Blood Camp</Text>
                <Text style={[styles.sheetSubtitle, isLightTheme && styles.textMutedLight]}>Submit your enquiry — we'll reach out</Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={[styles.closeButton, isLightTheme && styles.closeButtonLight]}>
              <X size={18} color={isLightTheme ? '#667085' : COLORS.textMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[styles.scrollContent, { paddingBottom: 24 + keyboardPadding }]}
          >
            {/* Organizer info */}
            <SectionLabel>Organizer Details</SectionLabel>

            <FormLabel>Full Name *</FormLabel>
            <TextInput
              style={[styles.input, isLightTheme && styles.inputLight, isLightTheme && styles.textDark]}
              placeholder="e.g. Dr. Rahul Gupta"
              placeholderTextColor={isLightTheme ? '#94A3B8' : COLORS.textMuted}
              value={form.organizerName}
              onChangeText={update('organizerName')}
            />

            <View style={styles.row}>
              <View style={styles.flex1}>
                <FormLabel>Email *</FormLabel>
                <TextInput
                  style={[styles.input, isLightTheme && styles.inputLight, isLightTheme && styles.textDark]}
                  placeholder="your@email.com"
                  placeholderTextColor={isLightTheme ? '#94A3B8' : COLORS.textMuted}
                  value={form.email}
                  onChangeText={update('email')}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
              <View style={styles.spacer} />
              <View style={styles.flex1}>
                <FormLabel>Phone *</FormLabel>
                <TextInput
                  style={[styles.input, isLightTheme && styles.inputLight, isLightTheme && styles.textDark]}
                  placeholder="9876543210"
                  placeholderTextColor={isLightTheme ? '#94A3B8' : COLORS.textMuted}
                  value={form.phone}
                  onChangeText={update('phone')}
                  keyboardType="phone-pad"
                />
              </View>
            </View>

            {/* Camp info */}
            <SectionLabel>Camp Details</SectionLabel>

            <FormLabel>Camp Name *</FormLabel>
            <TextInput
              style={[styles.input, isLightTheme && styles.inputLight, isLightTheme && styles.textDark]}
              placeholder="e.g. Community Blood Drive 2024"
              placeholderTextColor={isLightTheme ? '#94A3B8' : COLORS.textMuted}
              value={form.campName}
              onChangeText={update('campName')}
            />

            <FormLabel>Location / Venue *</FormLabel>
            <View style={[styles.inputIconRow, isLightTheme && styles.inputLight]}>
              <MapPin size={15} color={COLORS.textMuted} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, styles.inputWithIcon, isLightTheme && styles.textDark]}
                placeholder="e.g. Community Hall, Delhi"
                placeholderTextColor={isLightTheme ? '#94A3B8' : COLORS.textMuted}
                value={form.campLocation}
                onChangeText={update('campLocation')}
              />
            </View>

            <View style={styles.row}>
              <View style={styles.flex1}>
                <FormLabel>Camp Date *</FormLabel>
                <TouchableOpacity
                  style={[styles.inputIconRow, isLightTheme && styles.inputLight]}
                  activeOpacity={0.85}
                  onPress={() => setShowCampDatePicker(true)}
                >
                  <Calendar size={15} color={COLORS.textMuted} style={styles.inputIcon} />
                  <Text
                    style={[
                      styles.input,
                      styles.inputWithIcon,
                      isLightTheme && styles.textDark,
                      !form.campDate && { color: isLightTheme ? '#94A3B8' : COLORS.textMuted }
                    ]}
                  >
                    {form.campDate || 'Select camp date'}
                  </Text>
                </TouchableOpacity>
              </View>
              <View style={styles.spacer} />
              <View style={styles.flex1}>
                <FormLabel>Hospital / Partner</FormLabel>
                <TextInput
                  style={[styles.input, isLightTheme && styles.inputLight, isLightTheme && styles.textDark]}
                  placeholder="Optional"
                  placeholderTextColor={isLightTheme ? '#94A3B8' : COLORS.textMuted}
                  value={form.hospitalName}
                  onChangeText={update('hospitalName')}
                />
              </View>
            </View>

            <FormLabel>Message / Notes</FormLabel>
            <TextInput
              style={[styles.input, styles.textarea, isLightTheme && styles.inputLight, isLightTheme && styles.textDark]}
              placeholder="Any additional details about the camp…"
              placeholderTextColor={isLightTheme ? '#94A3B8' : COLORS.textMuted}
              multiline
              numberOfLines={4}
              value={form.message}
              onChangeText={update('message')}
            />

            {/* Submit */}
            <TouchableOpacity
              style={[styles.submitButton, loading && { opacity: 0.65 }]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <>
                  <UserPlus size={16} color="#FFF" />
                  <Text style={styles.submitButtonText}>Submit Enquiry</Text>
                </>
              )}
            </TouchableOpacity>

            <Text style={[styles.noteText, isLightTheme && styles.textMutedLight]}>
              * Our team reviews all enquiries within 24–48 hours and will contact you via email/phone.
            </Text>
          </ScrollView>
        </View>
        {showCampDatePicker && (
          <DateTimePicker
            value={getCampDateValue()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            minimumDate={new Date()}
            onChange={handleCampDateChange}
          />
        )}
      </View>
    </Modal>
  );
};

const SectionLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isLightTheme } = useAppTheme();
  const keyboardPadding = useKeyboardBottomPadding();
  return (
    <View style={styles.sectionLabelRow}>
      <View style={[styles.sectionLine, isLightTheme && styles.sectionLineLight]} />
      <Text style={styles.sectionLabel}>{children}</Text>
      <View style={[styles.sectionLine, isLightTheme && styles.sectionLineLight]} />
    </View>
  );
};

const FormLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isLightTheme } = useAppTheme();
  const keyboardPadding = useKeyboardBottomPadding();
  return <Text style={[styles.formLabel, isLightTheme && styles.textMutedLight]}>{children}</Text>;
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '92%',
    borderTopWidth: 1.5,
    borderColor: COLORS.primary,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1D0A0A',
  },
  sheetIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sheetIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(220,38,38,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: COLORS.white,
  },
  sheetSubtitle: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  sectionLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
    marginTop: 6,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#2D0F0F',
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  formLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textMuted,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: COLORS.white,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  textarea: {
    height: 80,
    textAlignVertical: 'top',
  },
  row: { flexDirection: 'row' },
  flex1: { flex: 1 },
  spacer: { width: 12 },
  inputIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingLeft: 10,
    marginBottom: 14,
  },
  inputIcon: { marginRight: 4 },
  inputWithIcon: {
    flex: 1,
    marginBottom: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
    marginBottom: 12,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 8,
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '800',
  },
  noteText: {
    fontSize: 11,
    color: COLORS.textDim,
    textAlign: 'center',
    lineHeight: 16,
  },
  sheetLight: {
    backgroundColor: '#FFFFFF',
  },
  sheetHeaderLight: {
    borderBottomColor: '#E5E7EB',
  },
  closeButtonLight: {
    backgroundColor: '#F3F4F6',
  },
  inputLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
  },
  sectionLineLight: {
    backgroundColor: '#FECACA',
  },
  textDark: {
    color: '#111827',
  },
  textMutedLight: {
    color: '#667085',
  },
});
