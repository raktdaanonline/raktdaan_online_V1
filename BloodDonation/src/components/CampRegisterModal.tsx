import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { X, Calendar, Droplet } from 'lucide-react-native';
import { COLORS } from './Colors';
import { useAppTheme } from './ThemeContext';
import { useKeyboardBottomPadding } from '../hooks/useKeyboardBottomPadding';

const BLOOD_GROUPS = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];
const TIME_SLOTS = ['9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '2:00 PM', '3:00 PM', '4:00 PM'];

interface CampRegisterModalProps {
  selectedCampForReg: any | null;
  setSelectedCampForReg: (camp: any | null) => void;
  regName: string;
  setRegName: (val: string) => void;
  regMobile: string;
  setRegMobile: (val: string) => void;
  regAge: string;
  setRegAge: (val: string) => void;
  regBloodGroup: string;
  setRegBloodGroup: (val: string) => void;
  regTimeSlot: string;
  setRegTimeSlot: (val: string) => void;
  campRegLoading: boolean;
  handleCampRegistration: () => void;
}

export const CampRegisterModal: React.FC<CampRegisterModalProps> = ({
  selectedCampForReg,
  setSelectedCampForReg,
  regName, setRegName,
  regMobile, setRegMobile,
  regAge, setRegAge,
  regBloodGroup, setRegBloodGroup,
  regTimeSlot, setRegTimeSlot,
  campRegLoading,
  handleCampRegistration,
}) => {
  const { isLightTheme } = useAppTheme();
  const keyboardPadding = useKeyboardBottomPadding();
  return (
    <Modal
      visible={!!selectedCampForReg}
      animationType="slide"
      transparent
      onRequestClose={() => setSelectedCampForReg(null)}
    >
      <View style={styles.overlay}>
        <View style={[styles.sheet, isLightTheme && styles.sheetLight]}>
          {/* Header */}
          <View style={[styles.sheetHeader, isLightTheme && styles.sheetHeaderLight]}>
            <View style={styles.sheetIconRow}>
              <View style={styles.sheetIconCircle}>
                <Calendar size={20} color={COLORS.primary} />
              </View>
              <View>
                <Text style={[styles.sheetTitle, isLightTheme && styles.textDark]}>Register for Camp</Text>
                <Text style={[styles.sheetSubtitle, isLightTheme && styles.textMutedLight]} numberOfLines={1}>
                  {selectedCampForReg?.title || selectedCampForReg?.name}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => setSelectedCampForReg(null)}
              style={[styles.closeButton, isLightTheme && styles.closeButtonLight]}
            >
              <X size={18} color={isLightTheme ? '#667085' : COLORS.textMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[styles.scrollContent, { paddingBottom: 24 + keyboardPadding }]}
          >
            {/* Name */}
            <FormLabel>Full Name *</FormLabel>
            <TextInput
              style={[styles.input, isLightTheme && styles.inputLight, isLightTheme && styles.textDark]}
              placeholder="e.g. Arjun Kumar"
              placeholderTextColor={isLightTheme ? '#94A3B8' : COLORS.textMuted}
              value={regName}
              onChangeText={setRegName}
            />

            {/* Mobile + Age */}
            <View style={styles.row}>
              <View style={styles.flex1}>
                <FormLabel>Mobile *</FormLabel>
                <TextInput
                  style={[styles.input, isLightTheme && styles.inputLight, isLightTheme && styles.textDark]}
                  placeholder="9876543210"
                  placeholderTextColor={isLightTheme ? '#94A3B8' : COLORS.textMuted}
                  keyboardType="phone-pad"
                  value={regMobile}
                  onChangeText={setRegMobile}
                />
              </View>
              <View style={styles.spacer} />
              <View style={{ width: 90 }}>
                <FormLabel>Age *</FormLabel>
                <TextInput
                  style={[styles.input, isLightTheme && styles.inputLight, isLightTheme && styles.textDark]}
                  placeholder="25"
                  placeholderTextColor={isLightTheme ? '#94A3B8' : COLORS.textMuted}
                  keyboardType="numeric"
                  value={regAge}
                  onChangeText={setRegAge}
                />
              </View>
            </View>

            {/* Blood group */}
            <FormLabel>Blood Group *</FormLabel>
            <View style={styles.bgGrid}>
              {BLOOD_GROUPS.map((bg) => (
                <TouchableOpacity
                  key={bg}
                  onPress={() => setRegBloodGroup(bg)}
                  style={[styles.bgChip, isLightTheme && styles.chipLight, regBloodGroup === bg && styles.bgChipSelected]}
                >
                  <Text style={[styles.bgChipText, isLightTheme && styles.textMutedLight, regBloodGroup === bg && styles.bgChipTextSel]}>
                    {bg}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Time slot */}
            <FormLabel>Preferred Time Slot *</FormLabel>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.slotScroll}>
              <View style={styles.slotRow}>
                {TIME_SLOTS.map((slot) => (
                  <TouchableOpacity
                    key={slot}
                    onPress={() => setRegTimeSlot(slot)}
                    style={[styles.slotChip, isLightTheme && styles.chipLight, regTimeSlot === slot && styles.slotChipSelected]}
                  >
                    <Text style={[styles.slotText, isLightTheme && styles.textMutedLight, regTimeSlot === slot && styles.slotTextSelected]}>
                      {slot}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            {/* Submit */}
            <TouchableOpacity
              style={[styles.submitButton, campRegLoading && { opacity: 0.65 }]}
              onPress={handleCampRegistration}
              disabled={campRegLoading}
            >
              {campRegLoading ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <>
                  <Droplet size={16} color="#FFF" fill="#FFF" />
                  <Text style={styles.submitButtonText}>Confirm Registration</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setSelectedCampForReg(null)}
              style={[styles.cancelButton, isLightTheme && styles.cancelButtonLight]}
            >
              <Text style={[styles.cancelButtonText, isLightTheme && styles.textMutedLight]}>Cancel</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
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
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '90%',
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
    flex: 1,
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
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.white,
  },
  sheetSubtitle: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
    maxWidth: 200,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  scrollContent: { padding: 20, paddingBottom: 40 },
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
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  flex1: { flex: 1 },
  spacer: { width: 12 },

  bgGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  bgChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#2D0F0F',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  bgChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primaryDark,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 3,
  },
  bgChipText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textMuted,
  },
  bgChipTextSel: { color: '#FFF' },

  slotScroll: { marginBottom: 16 },
  slotRow: { flexDirection: 'row', gap: 8 },
  slotChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#2D0F0F',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  slotChipSelected: {
    backgroundColor: 'rgba(220,38,38,0.18)',
    borderColor: COLORS.primary,
  },
  slotText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  slotTextSelected: {
    color: COLORS.primary,
    fontWeight: '800',
  },

  submitButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 10,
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
  cancelButton: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2D2D2D',
  },
  cancelButtonText: {
    color: COLORS.textMuted,
    fontSize: 14,
    fontWeight: '700',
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
  chipLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
  },
  cancelButtonLight: {
    backgroundColor: '#F9FAFB',
    borderColor: '#E5E7EB',
  },
  textDark: {
    color: '#111827',
  },
  textMutedLight: {
    color: '#667085',
  },
});
