import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Dimensions,
} from 'react-native';
import { ChevronLeft, Heart, Award, Shield, Users, HelpCircle } from 'lucide-react-native';
import { useAppTheme } from './ThemeContext';
import { COLORS } from './Colors';
import { PageBackground } from './PageBackground';

const { width } = Dimensions.get('window');

interface AboutUsScreenProps {
  onBack: () => void;
}

export const AboutUsScreen: React.FC<AboutUsScreenProps> = ({ onBack }) => {
  const { isLightTheme } = useAppTheme();
  const lightText = isLightTheme && styles.textDark;
  const mutedText = isLightTheme && styles.textMutedLight;
  const lightCard = isLightTheme && styles.cardLight;

  return (
    <PageBackground style={styles.container}>
      {/* Header */}
      <View style={[styles.header, isLightTheme && styles.headerLight]}>
        <TouchableOpacity onPress={onBack} style={[styles.backButton, isLightTheme && styles.backButtonLight]}>
          <ChevronLeft size={24} color={isLightTheme ? '#1F2937' : '#FFFFFF'} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, lightText]}>About Us</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Logo Block */}
        <View style={styles.logoSection}>
          <View style={[styles.logoIconCircle, isLightTheme && styles.logoIconCircleLight]}>
            <Image
              source={require('../assets/app-logo.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>
          <Text style={[styles.appName, lightText]}>Raktdaan Online</Text>
          <Text style={styles.appSubtitle}>Save a Life Today</Text>
          <Text style={styles.versionText}>Version 1.0.1</Text>
        </View>

        {/* Vision Statement */}
        <View style={[styles.glassCard, lightCard]}>
          <Heart size={28} color={COLORS.primary} fill={COLORS.primary} style={styles.cardIcon} />
          <Text style={[styles.cardTitle, lightText]}>Our Mission</Text>
          <Text style={[styles.cardDescription, mutedText]}>
            To bridge the gap between blood donors and seekers instantly. We strive to build a connected ecosystem of lifesavers where no emergency goes unanswered and blood is available within minutes of request.
          </Text>
        </View>

        {/* Impact Stats */}
        <Text style={[styles.sectionTitle, lightText]}>Our Global Impact</Text>
        <View style={styles.statsGrid}>
          <View style={[styles.statBox, lightCard]}>
            <Users size={24} color="#3B82F6" />
            <Text style={[styles.statNum, lightText]}>15K+</Text>
            <Text style={[styles.statLabel, mutedText]}>Registered Donors</Text>
          </View>
          <View style={[styles.statBox, lightCard]}>
            <Heart size={24} color="#EF4444" fill="rgba(239,68,68,0.2)" />
            <Text style={[styles.statNum, lightText]}>5K+</Text>
            <Text style={[styles.statLabel, mutedText]}>Lives Saved</Text>
          </View>
        </View>

        {/* Core Values */}
        <Text style={[styles.sectionTitle, lightText]}>Core Values</Text>
        
        <View style={[styles.valueItem, lightCard]}>
          <View style={styles.valueHeader}>
            <Shield size={20} color="#10B981" />
            <Text style={[styles.valueTitle, lightText]}>Trust & Reliability</Text>
          </View>
          <Text style={[styles.valueText, mutedText]}>
            All donor data and requests are handled securely, ensuring reliable interactions during emergency situations.
          </Text>
        </View>

        <View style={[styles.valueItem, lightCard]}>
          <View style={styles.valueHeader}>
            <Award size={20} color="#F59E0B" />
            <Text style={[styles.valueTitle, lightText]}>Community Focused</Text>
          </View>
          <Text style={[styles.valueText, mutedText]}>
            We believe blood donation is a community service. We encourage voluntary donation and recognize active community contributors.
          </Text>
        </View>

        <View style={[styles.valueItem, lightCard]}>
          <View style={styles.valueHeader}>
            <HelpCircle size={20} color="#8B5CF6" />
            <Text style={[styles.valueTitle, lightText]}>24/7 Availability</Text>
          </View>
          <Text style={[styles.valueText, mutedText]}>
            Our platform operates continuously, matching recipients with active donors near their medical facilities at any hour of the day.
          </Text>
        </View>

        <View style={{ height: 60 }} />
      </ScrollView>
    </PageBackground>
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
  logoSection: {
    alignItems: 'center',
    marginVertical: 24,
  },
  logoIconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
    overflow: 'hidden',
    marginBottom: 16,
  },
  logoIconCircleLight: {
    backgroundColor: '#FFFFFF',
  },
  logoImage: {
    width: 80,
    height: 80,
  },
  appName: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: -0.5,
  },
  appSubtitle: {
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: '700',
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  versionText: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 6,
    fontWeight: '500',
  },
  glassCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 24,
  },
  cardIcon: {
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFF',
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    color: '#D1D5DB',
    lineHeight: 22,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFF',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statBox: {
    width: '47%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  statNum: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFF',
    marginTop: 8,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  valueItem: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 12,
  },
  valueHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  valueTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFF',
  },
  valueText: {
    fontSize: 13.5,
    color: '#D1D5DB',
    lineHeight: 20,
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
