import React, { useRef, useEffect } from 'react';
import {
  ScrollView,
  Text,
  View,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { Calendar, MapPin, Users, ChevronRight } from 'lucide-react-native';
import { COLORS } from './Colors';
import { CAMPS } from './DummyData';
import { PageBackground } from './PageBackground';
import { useAppTheme } from './ThemeContext';

interface CampsTabProps {
  camps: any[];
  loadingCamps: boolean;
  token: string | null;
  user: any;
  registeredCampIds?: string[];
  onCampRegisterPress: (camp: any) => void;
  setRegBloodGroup: (bg: string) => void;
  setRegName: (name: string) => void;
  setRegMobile: (mobile: string) => void;
}

export const CampsTab: React.FC<CampsTabProps> = ({
  camps,
  loadingCamps,
  token,
  user,
  registeredCampIds = [],
  onCampRegisterPress,
  setRegBloodGroup,
  setRegName,
  setRegMobile,
}) => {
  const { isLightTheme } = useAppTheme();
  const lightText = isLightTheme ? styles.textDark : null;
  const mutedText = isLightTheme ? styles.textMutedLight : null;
  const lightCard = isLightTheme ? styles.cardLight : null;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const listAnims = useRef([...Array(20)].map(() => new Animated.Value(0))).current;

  const displayCamps = camps.length > 0 ? camps : CAMPS;

  useEffect(() => {
    fadeAnim.setValue(0);
    slideAnim.setValue(30);
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, friction: 8, tension: 40, useNativeDriver: true }),
    ]).start();
  }, []);

  useEffect(() => {
    if (!loadingCamps && displayCamps.length > 0) {
      Animated.stagger(100, 
        listAnims.slice(0, displayCamps.length).map(anim => 
          Animated.spring(anim, {
            toValue: 1,
            friction: 7,
            tension: 50,
            useNativeDriver: true,
          })
        )
      ).start();
    }
  }, [loadingCamps, displayCamps.length]);

  return (
    <PageBackground variant="camps">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <Animated.View style={[styles.pageHeader, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <View>
            <Text style={[styles.pageTitle, lightText]}>Donation Camps</Text>
            <Text style={[styles.pageSubtitle, mutedText]}>
              Browse & register for camps near you
            </Text>
          </View>
          <View style={styles.campCountBadge}>
            <Calendar size={14} color="#E50914" />
            <Text style={styles.campCountText}>{displayCamps.length}</Text>
          </View>
        </Animated.View>

        {loadingCamps ? (
          <ActivityIndicator size="large" color="#E50914" style={styles.loader} />
        ) : (
          displayCamps.map((camp: any, index: number) => {
            const animIndex = index < 20 ? index : 19;
            const campId = camp.campId || camp._id || index;
            const slotsLeft = camp.slotsLeft !== undefined ? camp.slotsLeft : 100;
            const isCompleted = camp.status === 'completed';
            const isNoSlots = slotsLeft <= 0;
            const isAlreadyRegistered = registeredCampIds.includes(camp._id) || registeredCampIds.includes(camp.campId);
            const dateStr = new Date(camp.date).toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            });

            return (
              <Animated.View 
                key={campId} 
                style={[
                  styles.campCard,
                  lightCard,
                  {
                    opacity: listAnims[animIndex],
                    transform: [{
                      translateY: listAnims[animIndex].interpolate({
                        inputRange: [0, 1],
                        outputRange: [20, 0]
                      })
                    }]
                  }
                ]}
              >
                {/* Status strip */}
                <View style={[
                  styles.statusStrip,
                  { backgroundColor: isCompleted ? '#27272A' : 'rgba(229, 9, 20, 0.15)' },
                ]}>
                  <Text style={[
                    styles.statusStripText,
                    { color: isCompleted ? '#9CA3AF' : '#E50914' }
                  ]}>
                    {isCompleted ? '✓ Completed' : '● Upcoming'}
                  </Text>
                </View>

                {/* Content */}
                <View style={styles.campContent}>
                  {/* Title row */}
                  <View style={styles.titleRow}>
                    <Text style={[styles.campTitle, lightText]} numberOfLines={2}>
                      {camp.title || camp.name}
                    </Text>
                  </View>

                  {/* Info rows */}
                  <View style={styles.infoRow}>
                    <MapPin size={14} color="#9CA3AF" />
                    <Text style={[styles.infoText, mutedText]}>{camp.venue || camp.location}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Calendar size={14} color="#9CA3AF" />
                    <Text style={[styles.infoText, mutedText]}>{dateStr}</Text>
                  </View>
                  {Boolean(camp.organizerName) && (
                    <View style={styles.infoRow}>
                      <Users size={14} color="#9CA3AF" />
                      <Text style={[styles.infoTextMuted, mutedText]}>
                        {camp.organizerName}
                        {camp.organizerContact ? ` · ${camp.organizerContact}` : ''}
                      </Text>
                    </View>
                  )}

                  {/* Footer */}
                  <View style={styles.campFooter}>
                    <View style={styles.slotsContainer}>
                      <View style={[
                        styles.slotsDot,
                        { backgroundColor: isNoSlots || isCompleted ? '#4B5563' : '#34D399' },
                      ]} />
                      <Text style={[styles.slotsText, mutedText]}>
                        {isCompleted ? 'Camp ended' : isNoSlots ? 'Fully booked' : `${slotsLeft} slots available`}
                      </Text>
                    </View>

                    <TouchableOpacity
                      disabled={isCompleted || isNoSlots || isAlreadyRegistered}
                      style={[
                        styles.registerButton,
                        (isCompleted || isNoSlots || isAlreadyRegistered) && styles.registerButtonDisabled,
                      ]}
                      onPress={() => {
                        onCampRegisterPress(camp);
                      }}
                      activeOpacity={0.8}
                    >
                      <Text style={[
                        styles.registerButtonText,
                        (isCompleted || isNoSlots || isAlreadyRegistered) && styles.registerButtonTextDisabled,
                      ]}>
                        {isAlreadyRegistered ? 'Registered' : isCompleted ? 'Ended' : isNoSlots ? 'Full' : 'Register'}
                      </Text>
                      {!isCompleted && !isNoSlots && !isAlreadyRegistered && (
                        <ChevronRight size={14} color="#E50914" />
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              </Animated.View>
            );
          })
        )}
      </ScrollView>
    </PageBackground>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
    paddingTop: 40,
    paddingBottom: 120,
  },
  pageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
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
  },
  campCountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(229, 9, 20, 0.1)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(229, 9, 20, 0.3)',
  },
  campCountText: {
    color: '#E50914',
    fontWeight: 'bold',
    fontSize: 15,
  },
  loader: { marginTop: 48 },

  campCard: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 24,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  statusStrip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  statusStripText: {
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  campContent: {
    padding: 20,
  },
  titleRow: {
    marginBottom: 14,
  },
  campTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
    lineHeight: 24,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  infoText: {
    fontSize: 13,
    color: '#D1D5DB',
    flex: 1,
    lineHeight: 18,
  },
  infoTextMuted: {
    fontSize: 12,
    color: '#9CA3AF',
    flex: 1,
  },
  campFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
  },
  slotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  slotsDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  slotsText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#9CA3AF',
  },
  registerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(229, 9, 20, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(229, 9, 20, 0.3)',
  },
  registerButtonDisabled: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderColor: '#27272A',
  },
  registerButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#E50914',
  },
  registerButtonTextDisabled: {
    color: '#6B7280',
  },
  cardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(15,23,42,0.10)',
    shadowColor: '#94A3B8',
    shadowOpacity: 0.16,
  },
  textDark: {
    color: '#0F172A',
  },
  textMutedLight: {
    color: '#64748B',
  },
});
