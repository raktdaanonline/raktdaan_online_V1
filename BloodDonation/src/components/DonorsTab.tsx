import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StyleSheet,
  Animated,
} from 'react-native';
import { Users, Search, Phone, Lock } from 'lucide-react-native';
import { COLORS } from './Colors';
import { PageBackground } from './PageBackground';
import { useAppTheme } from './ThemeContext';

interface DonorsTabProps {
  token: string | null;
  setActiveTab: (tab: string) => void;
  donors: any[];
  donorSearchQuery: string;
  setDonorSearchQuery: (query: string) => void;
  loadingDonors: boolean;
}

export const DonorsTab: React.FC<DonorsTabProps> = ({
  token,
  setActiveTab,
  donors,
  donorSearchQuery,
  setDonorSearchQuery,
  loadingDonors,
}) => {
  const { isLightTheme } = useAppTheme();
  const lightText = isLightTheme ? styles.textDark : null;
  const mutedText = isLightTheme ? styles.textMutedLight : null;
  const lightCard = isLightTheme ? styles.cardLight : null;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const listAnims = useRef([...Array(20)].map(() => new Animated.Value(0))).current;

  useEffect(() => {
    fadeAnim.setValue(0);
    slideAnim.setValue(30);
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, friction: 8, tension: 40, useNativeDriver: true }),
    ]).start();
  }, []);

  const filteredDonors = donors.filter((donor) => {
    const q = donorSearchQuery.toLowerCase();
    return (
      donor.name?.toLowerCase().includes(q) ||
      donor.city?.toLowerCase().includes(q) ||
      donor.bloodGroup?.toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    if (!loadingDonors && filteredDonors.length > 0) {
      Animated.stagger(100, 
        listAnims.slice(0, filteredDonors.length).map(anim => 
          Animated.spring(anim, {
            toValue: 1,
            friction: 7,
            tension: 50,
            useNativeDriver: true,
          })
        )
      ).start();
    }
  }, [loadingDonors, donorSearchQuery]);

  if (!token) {
    return (
      <PageBackground variant="donors">
        <View style={styles.lockedContainer}>
          <View style={styles.lockIconCircle}>
            <Lock size={32} color="#E50914" />
          </View>
          <Text style={[styles.lockedTitle, lightText]}>Secure Donor Database</Text>
          <Text style={[styles.lockedSubtitle, mutedText]}>
            Sign in or register to browse the donor database and find matching blood groups.
          </Text>
          <TouchableOpacity onPress={() => setActiveTab('Profile')} style={styles.signInButton} activeOpacity={0.8}>
            <Text style={styles.signInButtonText}>Sign In / Register →</Text>
          </TouchableOpacity>
        </View>
      </PageBackground>
    );
  }

  return (
    <PageBackground variant="donors">
      <View style={styles.container}>
        {/* Header row */}
        <Animated.View style={[styles.pageHeader, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <View>
            <Text style={[styles.pageTitle, lightText]}>Available Donors</Text>
            <Text style={[styles.pageSubtitle, mutedText]}>
              {donors.length} registered donors found
            </Text>
          </View>
          <View style={styles.countBadge}>
            <Users size={14} color="#E50914" />
            <Text style={styles.countBadgeText}>{donors.length}</Text>
          </View>
        </Animated.View>

        {/* Search bar */}
        <Animated.View style={[styles.searchBar, isLightTheme && styles.inputLight, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <Search size={18} color="#9CA3AF" />
          <TextInput
            style={[styles.searchInput, lightText]}
            placeholder="Name, city, blood group…"
            placeholderTextColor={isLightTheme ? '#94A3B8' : '#4B5563'}
            value={donorSearchQuery}
            onChangeText={setDonorSearchQuery}
          />
          {donorSearchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setDonorSearchQuery('')}>
              <Text style={styles.clearSearch}>✕</Text>
            </TouchableOpacity>
          )}
        </Animated.View>

        {/* Donor list */}
        {loadingDonors ? (
          <ActivityIndicator size="large" color="#E50914" style={styles.loader} />
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          >
            {filteredDonors.length === 0 ? (
              <View style={styles.emptyState}>
                <Users size={48} color="#27272A" />
                <Text style={[styles.emptyText, mutedText]}>No donors match your search.</Text>
              </View>
            ) : (
              filteredDonors.map((donor, index) => {
                const animIndex = index < 20 ? index : 19; // Cap animations at 20
                return (
                  <Animated.View 
                    key={donor._id} 
                    style={[
                      styles.donorCard,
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
                    {/* Blood group circle */}
                    <View style={styles.bloodCircle}>
                      <Text style={styles.bloodCircleText}>{donor.bloodGroup}</Text>
                    </View>

                    {/* Info */}
                    <View style={styles.donorInfo}>
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={[styles.donorName, lightText]}>{donor.name}</Text>
                        {/* Active Indicator */}
                        <View style={styles.activeDot} />
                      </View>
                      <Text style={[styles.donorCity, mutedText]}>{donor.city || 'City not set'}</Text>
                      {donor.totalDonations !== undefined && (
                        <Text style={styles.donorBadge}>
                          ⭐ {donor.badge || 'Donor'} · {donor.totalDonations} donations
                        </Text>
                      )}
                    </View>

                    {/* Call button */}
                    <TouchableOpacity
                      style={styles.callButton}
                      onPress={() =>
                        Alert.alert(
                          'Contact Donor',
                          `Initiate contact with ${donor.name} (${donor.mobile})?`,
                          [
                            { text: 'Cancel', style: 'cancel' },
                            { text: 'Confirm', onPress: () => {} },
                          ]
                        )
                      }
                      activeOpacity={0.8}
                    >
                      <Phone size={16} color="#FFFFFF" />
                    </TouchableOpacity>
                  </Animated.View>
                );
              })
            )}
          </ScrollView>
        )}
      </View>
    </PageBackground>
  );
};

const styles = StyleSheet.create({
  // ── Locked state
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

  // ── Main
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 40,
  },
  pageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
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
  countBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(229, 9, 20, 0.15)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(229, 9, 20, 0.3)',
  },
  countBadgeText: {
    color: '#E50914',
    fontWeight: 'bold',
    fontSize: 15,
  },

  // ── Search
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  searchInput: {
    flex: 1,
    height: 40,
    fontSize: 15,
    color: '#FFF',
    marginLeft: 10,
  },
  clearSearch: {
    color: '#9CA3AF',
    fontSize: 16,
    fontWeight: 'bold',
    padding: 4,
  },

  loader: { marginTop: 48 },

  listContent: { paddingBottom: 120 },

  emptyState: {
    alignItems: 'center',
    marginTop: 60,
    gap: 16,
  },
  emptyText: {
    color: '#9CA3AF',
    fontSize: 14,
    fontWeight: '600',
  },

  // ── Donor card
  donorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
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
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(15,23,42,0.10)',
  },
  textDark: {
    color: '#0F172A',
  },
  textMutedLight: {
    color: '#64748B',
  },
  bloodCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(229, 9, 20, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(229, 9, 20, 0.3)',
  },
  bloodCircleText: {
    color: '#E50914',
    fontWeight: '900',
    fontSize: 18,
  },
  donorInfo: {
    flex: 1,
    marginLeft: 16,
  },
  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#34D399',
    marginLeft: 8,
  },
  donorName: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#FFF',
  },
  donorCity: {
    fontSize: 13,
    color: '#9CA3AF',
    marginTop: 4,
  },
  donorBadge: {
    fontSize: 11,
    color: '#34D399',
    fontWeight: 'bold',
    marginTop: 6,
  },
  callButton: {
    backgroundColor: 'rgba(229, 9, 20, 0.15)',
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(229, 9, 20, 0.3)',
  },
});
