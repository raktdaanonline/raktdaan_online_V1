import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Linking,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {
  ChevronLeft,
  Phone,
  MessageCircle,
  MessageSquare,
  Mail,
  Send,
  User,
  AlertCircle,
} from 'lucide-react-native';
import { useAppTheme } from './ThemeContext';
import { COLORS } from './Colors';
import { PageBackground } from './PageBackground';
import { useKeyboardBottomPadding } from '../hooks/useKeyboardBottomPadding';

interface ContactUsScreenProps {
  onBack: () => void;
  user?: any;
}

export const ContactUsScreen: React.FC<ContactUsScreenProps> = ({ onBack, user }) => {
  const { isLightTheme } = useAppTheme();
  const keyboardPadding = useKeyboardBottomPadding();
  
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.mobile || '');
  const [message, setMessage] = useState('');

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const lightText = isLightTheme && styles.textDark;
  const mutedText = isLightTheme && styles.textMutedLight;
  const lightCard = isLightTheme && styles.cardLight;
  const inputBg = isLightTheme ? '#F9FAFB' : 'rgba(255, 255, 255, 0.05)';
  const inputBorder = isLightTheme ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';

  const SUPPORT_NUMBER = '9923400405';
  const SUPPORT_EMAIL = 'support@worknai.in';

  const handlePhoneCall = () => {
    Linking.openURL(`tel:${SUPPORT_NUMBER}`).catch(() => {
      Alert.alert('Error', 'Unable to initiate a call on this device.');
    });
  };

  const handleWhatsApp = () => {
    const text = encodeURIComponent(
      `Hello Raktdaan Online Support Team,\n\n` +
      `I need assistance with the Raktdaan Online app.\n\n` +
      `--- User Details ---\n` +
      `Name: ${name || user?.name || 'N/A'}\n` +
      `Mobile: ${phone || user?.mobile || 'N/A'}\n` +
      `Blood Group: ${user?.bloodGroup || 'N/A'}\n` +
      `City: ${user?.city || 'N/A'}\n\n` +
      `Query: ${message.trim() || 'Please assist me with my request.'}`
    );
    Linking.openURL(`https://wa.me/91${SUPPORT_NUMBER}?text=${text}`).catch(() => {
      Alert.alert('Error', 'WhatsApp is not installed on this device.');
    });
  };

  const handleSMS = () => {
    const body = encodeURIComponent(
      `Hello Raktdaan Online Support, I need assistance.\n` +
      `Name: ${name || user?.name || 'N/A'} | Mobile: ${phone || user?.mobile || 'N/A'}\n` +
      `Query: ${message.trim() || 'Please contact me.'}`
    );
    const separator = Platform.OS === 'ios' ? '&' : '?';
    Linking.openURL(`sms:${SUPPORT_NUMBER}${separator}body=${body}`).catch(() => {
      Alert.alert('Error', 'Unable to open SMS app on this device.');
    });
  };

  const validateForm = () => {
    let valid = true;
    let newErrors: { [key: string]: string } = {};

    if (!name.trim()) {
      newErrors.name = 'Name is required';
      valid = false;
    }
    if (!email.trim()) {
      newErrors.email = 'Email is required';
      valid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Invalid email address';
      valid = false;
    }
    if (!message.trim()) {
      newErrors.message = 'Message is required';
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleSubmit = () => {
    if (!validateForm()) return;

    const emailSubject = encodeURIComponent(`Support Request - Raktdaan Online (${name.trim()})`);
    const emailBody = encodeURIComponent(
      `Hello Raktdaan Online Support Team,\n\n` +
      `I would like to request support with the following details:\n\n` +
      `--- User Details ---\n` +
      `Name: ${name.trim()}\n` +
      `Phone: ${phone.trim() || 'N/A'}\n` +
      `Email: ${email.trim()}\n` +
      `Blood Group: ${user?.bloodGroup || 'N/A'}\n` +
      `City: ${user?.city || 'N/A'}\n\n` +
      `--- Support Message ---\n` +
      `${message.trim()}\n\n` +
      `Sent from Raktdaan Online Mobile App`
    );

    const mailtoUrl = `mailto:${SUPPORT_EMAIL}?subject=${emailSubject}&body=${emailBody}`;

    Linking.openURL(mailtoUrl)
      .then(() => {
        Alert.alert('Success', `Redirected to your email client to send to ${SUPPORT_EMAIL}.`);
        setMessage('');
      })
      .catch(() => {
        Alert.alert('Error', 'Unable to open email client on this device.');
      });
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1 }}
    >
      <PageBackground style={styles.container}>
        {/* Header */}
        <View style={[styles.header, isLightTheme && styles.headerLight]}>
          <TouchableOpacity onPress={onBack} style={[styles.backButton, isLightTheme && styles.backButtonLight]}>
            <ChevronLeft size={24} color={isLightTheme ? '#1F2937' : '#FFFFFF'} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, lightText]}>Contact Us</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 + keyboardPadding }]}
          showsVerticalScrollIndicator={false}
        >
          
          <Text style={[styles.sectionSubtitle, mutedText]}>
            Get in touch with us. We are here to support you 24/7.
          </Text>

          {/* Quick Support channels */}
          <View style={styles.quickChannelsRow}>
            
            <TouchableOpacity style={[styles.channelCard, lightCard]} onPress={handlePhoneCall}>
              <View style={[styles.channelIconBox, { backgroundColor: 'rgba(59,130,246,0.1)' }]}>
                <Phone size={22} color="#3B82F6" />
              </View>
              <Text style={[styles.channelLabel, lightText]}>Call Us</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.channelCard, lightCard]} onPress={handleWhatsApp}>
              <View style={[styles.channelIconBox, { backgroundColor: 'rgba(16,185,129,0.1)' }]}>
                <MessageCircle size={22} color="#10B981" />
              </View>
              <Text style={[styles.channelLabel, lightText]}>WhatsApp</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.channelCard, lightCard]} onPress={handleSMS}>
              <View style={[styles.channelIconBox, { backgroundColor: 'rgba(139,92,246,0.1)' }]}>
                <MessageSquare size={22} color="#8B5CF6" />
              </View>
              <Text style={[styles.channelLabel, lightText]}>SMS</Text>
            </TouchableOpacity>

          </View>

          {/* Contact Form */}
          <View style={[styles.formCard, lightCard]}>
            <Text style={[styles.formTitle, lightText]}>Send Message</Text>
            <Text style={[{ fontSize: 12, marginTop: -10, marginBottom: 14, color: '#9CA3AF' }, mutedText]}>
              Support Email: {SUPPORT_EMAIL}  •  Helpline: {SUPPORT_NUMBER}
            </Text>

            {/* Name Input */}
            <View style={styles.inputContainer}>
              <Text style={[styles.inputLabel, lightText]}>Full Name</Text>
              <View style={[styles.inputWrapper, { backgroundColor: inputBg, borderColor: errors.name ? '#EF4444' : inputBorder }]}>
                <User size={18} color="#9CA3AF" style={styles.inputIcon} />
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Enter your name"
                  placeholderTextColor="#6B7280"
                  style={[styles.textInput, lightText]}
                />
              </View>
              {errors.name && (
                <View style={styles.errorContainer}>
                  <AlertCircle size={12} color="#EF4444" />
                  <Text style={styles.errorText}>{errors.name}</Text>
                </View>
              )}
            </View>

            {/* Email Input */}
            <View style={styles.inputContainer}>
              <Text style={[styles.inputLabel, lightText]}>Email Address</Text>
              <View style={[styles.inputWrapper, { backgroundColor: inputBg, borderColor: errors.email ? '#EF4444' : inputBorder }]}>
                <Mail size={18} color="#9CA3AF" style={styles.inputIcon} />
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Enter your email"
                  placeholderTextColor="#6B7280"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={[styles.textInput, lightText]}
                />
              </View>
              {errors.email && (
                <View style={styles.errorContainer}>
                  <AlertCircle size={12} color="#EF4444" />
                  <Text style={styles.errorText}>{errors.email}</Text>
                </View>
              )}
            </View>

            {/* Phone Input */}
            <View style={styles.inputContainer}>
              <Text style={[styles.inputLabel, lightText]}>Mobile Number (Optional)</Text>
              <View style={[styles.inputWrapper, { backgroundColor: inputBg, borderColor: inputBorder }]}>
                <Phone size={18} color="#9CA3AF" style={styles.inputIcon} />
                <TextInput
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="Enter your mobile number"
                  placeholderTextColor="#6B7280"
                  keyboardType="phone-pad"
                  style={[styles.textInput, lightText]}
                />
              </View>
            </View>

            {/* Message Input */}
            <View style={styles.inputContainer}>
              <Text style={[styles.inputLabel, lightText]}>Message</Text>
              <View style={[styles.inputWrapper, styles.multilineInputWrapper, { backgroundColor: inputBg, borderColor: errors.message ? '#EF4444' : inputBorder }]}>
                <TextInput
                  value={message}
                  onChangeText={setMessage}
                  placeholder="Write your message here..."
                  placeholderTextColor="#6B7280"
                  multiline
                  numberOfLines={5}
                  textAlignVertical="top"
                  style={[styles.textInput, styles.multilineInput, lightText]}
                />
              </View>
              {errors.message && (
                <View style={styles.errorContainer}>
                  <AlertCircle size={12} color="#EF4444" />
                  <Text style={styles.errorText}>{errors.message}</Text>
                </View>
              )}
            </View>

            {/* Submit Button */}
            <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
              <Send size={18} color="#FFF" style={{ marginRight: 8 }} />
              <Text style={styles.submitBtnText}>Submit Details</Text>
            </TouchableOpacity>

          </View>

          <View style={{ height: 60 }} />
        </ScrollView>
      </PageBackground>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  headerLight: {
    borderBottomColor: 'rgba(15,23,42,0.08)',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonLight: {
    backgroundColor: '#F3F4F6',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFF',
  },
  scrollContent: {
    padding: 20,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 24,
    textAlign: 'center',
  },
  quickChannelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  channelCard: {
    width: '30%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  channelIconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  channelLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFF',
  },
  formCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 6,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFF',
    marginBottom: 20,
  },
  inputContainer: {
    marginBottom: 18,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#D1D5DB',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    height: 48,
  },
  multilineInputWrapper: {
    height: 120,
    alignItems: 'flex-start',
    paddingVertical: 10,
  },
  inputIcon: {
    marginRight: 10,
  },
  textInput: {
    flex: 1,
    color: '#FFF',
    fontSize: 14,
    height: '100%',
  },
  multilineInput: {
    height: '100%',
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    height: 50,
    marginTop: 10,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  submitBtnText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '800',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 11,
    fontWeight: '600',
  },
  cardLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderColor: 'rgba(229,9,20,0.12)',
    shadowColor: '#94A3B8',
    shadowOpacity: 0.1,
  },
  textDark: {
    color: '#111827',
  },
  textMutedLight: {
    color: '#667085',
  },
});
