import React from 'react';
import {
  ScrollView,
  View,
  Text,
  Animated,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Dimensions,
  Alert,
  Image,
  Linking,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {
  Heart,
  Droplet,
  Calendar,
  MapPin,
  Phone,
  AlertTriangle,
  ChevronRight,
  Star,
  Newspaper,
  Image as GalleryIcon,
  UserPlus,
  Bell,
  Search,
  Tent,
  Landmark,
  HandHeart,
  Users,
  Menu,
  Siren,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from './Colors';
import { PressScale } from './PressScale';
import { PageBackground } from './PageBackground';
import { QUICK_ACTIONS, BLOOD_GROUPS, BENEFITS, CAMPS, TESTIMONIALS } from './DummyData';
import { useAppTheme } from './ThemeContext';
import { fallbackImpactGallery } from './DummyGallery';

const { width } = Dimensions.get('window');

interface HomeTabProps {
  fadeAnim: Animated.Value;
  slideAnim: Animated.Value;
  token: string | null;
  user: any;
  donors: any[];
  selectedBloodGroup: string;
  setSelectedBloodGroup: (group: string) => void;
  camps: any[];
  loadingCamps: boolean;
  testimonials: any[];
  loadingTestimonials: boolean;
  news?: any[];
  gallery?: any[];
  setActiveTab: (tab: string) => void;
  handleActionPress: (action: string) => void;
  onCampRegisterPress?: (camp: any) => void;
  registeredCampIds?: string[];
  setRegBloodGroup: (bg: string) => void;
  setRegName: (name: string) => void;
  setRegMobile: (mobile: string) => void;
  onOpenEnquiry?: () => void;
  onMenuPress?: () => void;
}

export const HomeTab: React.FC<HomeTabProps> = ({
  fadeAnim,
  slideAnim,
  token,
  user,
  donors,
  selectedBloodGroup,
  setSelectedBloodGroup,
  camps,
  loadingCamps,
  testimonials,
  loadingTestimonials,
  news = [],
  gallery = [],
  setActiveTab,
  handleActionPress,
  onCampRegisterPress,
  registeredCampIds = [],
  setRegBloodGroup,
  setRegName,
  setRegMobile,
  onOpenEnquiry,
  onMenuPress,
}) => {
  const insets = useSafeAreaInsets();
  const { isLightTheme } = useAppTheme();
  const lightText = isLightTheme && styles.textDark;
  const mutedText = isLightTheme && styles.textMutedLight;
  const lightCard = isLightTheme && styles.cardLight;

  const getDonorsCountForGroup = (group: string) => {
    const fromApi = donors.filter((d) => d.bloodGroup === group).length;
    if (fromApi > 0) return fromApi.toString();
    const dummy = BLOOD_GROUPS.find((g) => g.group === group);
    return dummy ? dummy.donors : '0';
  };

  const HOME_QUICK_ACTIONS = [
    { id: '1', title: 'Find Donor', desc: 'Search nearby donors', Icon: Search, color: '#E50914' },
    { id: '2', title: 'Request Blood', desc: 'Request blood easily', Icon: Droplet, color: '#3B82F6' },
    { id: '3', title: 'Organise Camp', desc: 'Host a donation camp', Icon: Tent, color: '#10B981' },
    { id: '4', title: 'Blood Banks', desc: 'Find nearby blood banks', Icon: Landmark, color: '#8B5CF6' },
    { id: '5', title: 'Donation Camps', desc: 'View upcoming camps', Icon: Calendar, color: '#F59E0B' },
    { id: '6', title: 'My Donations', desc: 'Track your impact', Icon: HandHeart, color: '#EC4899' },
  ];

  return (
    <PageBackground variant="home" style={styles.flex1}>
      {/* ── TOP NAV HEADER ───────────────────────── */}
      <View style={[styles.topNavContainer, { paddingTop: Math.max(insets.top, 16) }]}>
        <View style={styles.topNavLeft}>
          <View style={styles.logoContainer}>
            <Image 
              source={require('../assets/app-logo.png')} 
              style={styles.logoImage} 
              resizeMode="contain" 
            />
            <View style={styles.logoActiveDot} />
          </View>
          <View>
            <Text style={styles.topNavTitle}>
              <Text style={{ color: COLORS.primary }}>Blood</Text>
              <Text style={{ color: isLightTheme ? '#111827' : '#FFF' }}>Donate</Text>
            </Text>
            <Text style={[styles.topNavSubtitle, mutedText]}>Save a Life Today</Text>
          </View>
        </View>
        <View style={styles.topNavRight}>
          <TouchableOpacity
            onPress={() => Alert.alert('Notifications', 'You have no new emergency blood alerts.')}
            style={[styles.bellIconContainer, isLightTheme && styles.bellIconContainerLight]}
            activeOpacity={0.7}
          >
            <Bell size={22} color={isLightTheme ? '#111827' : '#FFF'} />
            <View style={styles.bellBadge}>
              <Text style={styles.bellBadgeText}>3</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity onPress={onMenuPress} style={[styles.bellIconContainer, isLightTheme && styles.bellIconContainerLight]}>
            <Menu size={22} color={isLightTheme ? '#111827' : '#FFF'} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ── HERO ─────────────────────────────── */}
        <Animated.View
          style={[
            styles.heroCard,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <View style={styles.heroGlowOne} />
          <View style={styles.heroGlowTwo} />
          <View style={styles.heroGlassOverlay} />

          {/* Top Badge */}
          <View style={styles.badgeContainer}>
            <View style={styles.badgeIconDot}>
              <Heart size={10} color={COLORS.primary} fill={COLORS.primary} />
            </View>
            <Text style={styles.badgeText}>Life Saver Community</Text>
          </View>

          <View style={styles.heroContentRow}>
            {/* Left Column */}
            <View style={styles.heroLeft}>
              <Text style={styles.heroTitle}>
                Donate Blood,{'\n'}
                <Text style={styles.heroTitleAccent}>Save a Life</Text>
              </Text>

              <Text style={styles.heroSubtitle}>
                Find donors, request blood, and join a trusted life-saving community near you.
              </Text>

              <View style={styles.heroButtonContainer}>
                <PressScale
                  onPress={() => {
                    if (token) {
                      Alert.alert('Welcome!', `Registered as donor, ${user?.name || 'Saver'}`);
                    } else {
                      setActiveTab('Profile');
                    }
                  }}
                  style={styles.heroButtonPrimary}
                >
                  <Droplet size={14} color="#FFF" fill="#FFF" />
                  <Text style={styles.heroButtonTextPrimary}>
                    {token ? 'Donor ✓' : 'Become Donor'}
                  </Text>
                </PressScale>

                <PressScale
                  onPress={() => handleActionPress('Request Blood')}
                  style={styles.heroButtonSecondary}
                >
                  <Text style={styles.heroButtonTextSecondary}>Request Blood</Text>
                </PressScale>
              </View>
            </View>

            {/* Right Graphic - Image instead of droplet */}
            {/* Right Graphic - Stylish Floating Image */} <View style={styles.heroRight}> <View style={styles.heroImageGlowOne} /> <View style={styles.heroImageGlowTwo} />

  <View style={styles.heroImageOuterRing}>
    <View style={styles.heroImageMiddleRing}>
      <View style={styles.heroImageWrapper}>
        <Image
          source={require('../assets/images/app_bg.png')}
          style={styles.heroImage}
          resizeMode="cover"
        />

        {/* Dark gradient-like overlay */}
        <View style={styles.heroImageOverlay} />

        {/* Gloss shine */}
        <View style={styles.heroImageShine} />
      </View>
    </View>
  </View>

{/* Small floating badge */} <View style={styles.heroFloatingBadge}> <Droplet size={10} color="#FFF" fill="#FFF" /> <Text style={styles.heroFloatingBadgeText}>Live</Text> </View> </View>
          </View>


          {/* Bottom Stats */}
          <View style={styles.heroBottomRow}>
            <View style={styles.miniInfoPill}>
              <View style={styles.liveDot} />
              <Text style={styles.miniInfoText}>Active network</Text>
            </View>

            <View style={styles.statsBadge}>
              <View style={styles.statsIconBox}>
                <Users size={14} color="#FFF" />
              </View>
              <View>
                <Text style={styles.statsNumber}>4.8K+</Text>
                <Text style={styles.statsLabel}>Donors</Text>
              </View>
            </View>
          </View>

          {/* Floating Emergency SOS Button at Bottom-Right of Hero Card */}
          <TouchableOpacity
            onPress={() => setActiveTab('EmergencyAccident')}
            activeOpacity={0.85}
            style={styles.heroEmergencyFab}
          >
            <Siren size={16} color="#FFF" />
            <Text style={styles.heroEmergencyFabText}>Emergency</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* ── QUICK ACTIONS ─────────────────── */}
        <SectionHeader title="Quick Actions"  onAction={() => {}} />
        <View style={styles.quickActionsGrid}>
          {HOME_QUICK_ACTIONS.map((action) => {
            const IconComponent = action.Icon;
            return (
              <PressScale
                key={action.id}
                onPress={() => handleActionPress(action.title)}
                style={[styles.quickActionCard, lightCard]}
              >
                <View style={[styles.iconWrapper, { backgroundColor: action.color + '15', borderColor: action.color + '40', borderWidth: 1 }]}>
                  <IconComponent size={20} color={action.color} />
                </View>
                <View>
                  <Text style={[styles.quickActionLabel, lightText]}>{action.title}</Text>
                  <Text style={[styles.quickActionDesc, mutedText]}>{action.desc}</Text>
                </View>
              </PressScale>
            );
          })}
        </View>

        {/* ── EMERGENCY CARD ─────────────────── */}
        <PressScale
          onPress={() => handleActionPress('Emergency Request')}
          style={styles.emergencyCard}
        >
          <View style={styles.emergencyContent}>
            <View style={styles.emergencyLeft}>
              <View style={styles.emergencyWarningBadge}>
                <AlertTriangle size={12} color="#FFF" />
                <Text style={styles.emergencyWarningText}>CRITICAL NEED</Text>
              </View>
              <Text style={styles.emergencyTitle}>Need blood urgently?</Text>
              <Text style={styles.emergencySubtitle}>
                Match with nearest donors immediately via emergency request.
              </Text>
            </View>
            <View style={styles.emergencyRight}>
              <View style={styles.phoneIconCircle}>
                <Phone size={22} color={COLORS.primary} fill={COLORS.primary} />
              </View>
            </View>
          </View>
          <View style={styles.emergencyFooter}>
            <Text style={styles.emergencyButtonText}>Create Emergency Request</Text>
            <ChevronRight size={16} color="#FFF" />
          </View>
        </PressScale>

        {/* ── BLOOD GROUP AVAILABILITY ────────── */}
        <SectionHeader title="Blood Availability" subtitle="Tap group to find donors nearby" />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalPad}
        >
          {BLOOD_GROUPS.map((item) => {
            const isSelected = selectedBloodGroup === item.group;
            const count = getDonorsCountForGroup(item.group);
            return (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.85}
                onPress={() => setSelectedBloodGroup(item.group)}
                style={[styles.bloodGroupCard, lightCard, isSelected && styles.bloodGroupCardSelected]}
              >
                <View style={[styles.bloodGroupCircle, isLightTheme && styles.bloodGroupCircleLight, isSelected && styles.bloodGroupCircleSelected]}>
                  <Text style={[styles.bloodGroupText, isSelected && styles.bloodGroupTextSelected]}>
                    {item.group}
                  </Text>
                </View>
                <Text style={[styles.donorCountLabel, mutedText, isSelected && styles.donorCountLabelSelected]}>
                  {count} Donors
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* ── WHY DONATE ──────────────────────── */}
        <SectionHeader title="Why Donate Blood?" />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalPad}
        >
          {BENEFITS.map((benefit) => {
            const BenefitIcon = benefit.icon;
            return (
              <View key={benefit.id} style={[styles.benefitCard, lightCard]}>
                <View style={styles.benefitIconContainer}>
                  <BenefitIcon size={22} color={COLORS.primary} />
                </View>
                <Text style={[styles.benefitTitle, lightText]}>{benefit.title}</Text>
                <Text style={[styles.benefitDesc, mutedText]}>{benefit.desc}</Text>
              </View>
            );
          })}
        </ScrollView>

        {/* ── UPCOMING CAMPS ──────────────────── */}
        <SectionHeader
          title="Upcoming Camps"
          actionLabel="See All"
          onAction={() => setActiveTab('Camps')}
        />
        {loadingCamps ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={styles.loader} />
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalPad}
          >
            {(camps.length > 0 ? camps : CAMPS).slice(0, 5).map((camp: any) => {
              const campId = camp.campId || camp._id;
              const dateStr = new Date(camp.date).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              });
              return (
                <View key={campId} style={[styles.campCard, lightCard]}>
                  <View style={styles.campHeader}>
                    <View style={styles.campDateChip}>
                      <Calendar size={12} color={COLORS.primary} />
                      <Text style={styles.campDateText}>{dateStr}</Text>
                    </View>
                    <View style={[
                      styles.campStatusChip,
                      { backgroundColor: camp.status === 'completed' ? '#374151' : '#14532d' },
                    ]}>
                      <Text style={styles.campStatusText}>
                        {camp.status === 'completed' ? 'Done' : 'Upcoming'}
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.campTitle, lightText]} numberOfLines={1}>
                    {camp.title || camp.name}
                  </Text>
                  <View style={styles.campLocation}>
                    <MapPin size={13} color={COLORS.textMuted} />
                    <Text style={[styles.campLocationText, mutedText]} numberOfLines={1}>
                      {camp.venue || camp.location}
                    </Text>
                  </View>
                  {(() => {
                    const isRegistered = registeredCampIds.includes(camp._id) || registeredCampIds.includes(camp.campId);
                    return (
                      <PressScale
                        onPress={() => {
                          if (!isRegistered && onCampRegisterPress) {
                            onCampRegisterPress(camp);
                          }
                        }}
                        style={[styles.campJoinButton, isRegistered && (isLightTheme ? styles.campJoinButtonRegisteredLight : { backgroundColor: 'rgba(255,255,255,0.06)', borderColor: '#2D2D2D' })]}
                      >
                        <Text style={[styles.campJoinButtonText, isRegistered && { color: '#6B7280' }]}>
                          {isRegistered ? 'Already Registered' : 'Register to Join'}
                        </Text>
                      </PressScale>
                    );
                  })()}
                </View>
              );
            })}
          </ScrollView>
        )}

        {/* ── NEWS PREVIEW ─────────────────────── */}
        {news.length > 0 && (
          <>
            <SectionHeader
              title="Latest News"
              actionLabel="All News"
              onAction={() => setActiveTab('News')}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalPad}
            >
              {news.slice(0, 4).map((item: any) => (
                <View key={item._id} style={[styles.newsCard, lightCard]}>
                  <View style={styles.newsIconBox}>
                    <Newspaper size={20} color={COLORS.primary} />
                  </View>
                  <Text style={[styles.newsTitle, lightText]} numberOfLines={2}>{item.title}</Text>
                  <Text style={[styles.newsDate, mutedText]}>
                    {new Date(item.createdAt || item.date).toLocaleDateString()}
                  </Text>
                </View>
              ))}
            </ScrollView>
          </>
        )}

        {/* ── ORGANIZER ENQUIRY CTA ───────────── */}
        {onOpenEnquiry && (
          <PressScale onPress={onOpenEnquiry} style={[styles.enquiryCta, lightCard]}>
            <View style={styles.enquiryCtaLeft}>
              <UserPlus size={22} color={COLORS.primary} />
              <View style={{ marginLeft: 12 }}>
                <Text style={[styles.enquiryCtaTitle, lightText]}>Organise a Blood Camp?</Text>
                <Text style={[styles.enquiryCtaSubtitle, mutedText]}>Submit your enquiry — we'll get in touch</Text>
              </View>
            </View>
            <ChevronRight size={18} color={COLORS.primary} />
          </PressScale>
        )}

        {/* ── SUCCESS STORIES ──────────────────── */}
        <SectionHeader title="Success Stories" />
        {loadingTestimonials ? (
          <ActivityIndicator size="small" color={COLORS.primary} style={styles.loader} />
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalPad}
          >
            {(testimonials.length > 0 ? testimonials : TESTIMONIALS).map((t: any) => {
              const initial = t.initials || (t.name ? t.name[0] : 'S');
              return (
                <View key={t.id || t._id} style={[styles.testimonialCard, lightCard]}>
                  <View style={styles.testimonialHeader}>
                    <View style={styles.testimonialAvatar}>
                      <Text style={styles.avatarInitial}>{initial}</Text>
                    </View>
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={[styles.testimonialName, lightText]}>{t.name}</Text>
                      <Text style={[styles.testimonialRole, mutedText]}>{t.subtitle || t.role || 'Donor'}</Text>
                    </View>
                    <View style={styles.starsRow}>
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={11} color="#FBBF24" fill="#FBBF24" />
                      ))}
                    </View>
                  </View>
                  <Text style={[styles.testimonialText, mutedText]}>"{t.review || t.text}"</Text>
                </View>
              );
            })}
          </ScrollView>
        )}
        {/* ── IMPACT GALLERY ─────────────────────── */}
        {(() => {
          const galleryData = gallery && gallery.length > 0 ? gallery : fallbackImpactGallery;
          return (
            <>
              <SectionHeader
                title="Impact Gallery"
                subtitle="See the real impact of our donors"
                actionLabel="View Gallery"
                onAction={() => setActiveTab('Gallery')}
              />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalPad}
              >
                {galleryData.slice(0, 5).map((item: any, index: number) => {
                  const imageUri =
                    item.imageurl ||
                    item.imageUrl ||
                    item.image_url ||
                    item.image ||
                    item.url ||
                    item.secure_url ||
                    item.mediaUrl;

                  console.log('Gallery image:', imageUri);

                  return (
                    <View
                      key={item._id || item.id || `${imageUri}-${index}`}
                      style={[styles.galleryCard, lightCard]}
                    >
                      {imageUri ? (
                        <Image
                          source={{ uri: imageUri }}
                          style={styles.galleryImage}
                          resizeMode="cover"
                          onError={(e) =>
                            console.log('HomeTab gallery image load error:', imageUri, e.nativeEvent.error)
                          }
                        />
                      ) : (
                        <View style={[styles.galleryImagePlaceholder, isLightTheme && styles.galleryImagePlaceholderLight]}>
                          <Heart size={24} color={COLORS.primary} />
                        </View>
                      )}

                      {Boolean(item.title) && (
                        <Text style={[styles.galleryTitle, lightText]} numberOfLines={1}>
                          {item.title}
                        </Text>
                      )}
                    </View>
                  );
                })}
              </ScrollView>
            </>
          );
        })()}

        {/* ── WEBSITE LINK CTA ────────────────────── */}
        <PressScale 
          onPress={() => Linking.openURL('https://raktdaan.online')} 
          style={[styles.websiteCtaCard, lightCard]}
        >
          <LinearGradient
            colors={isLightTheme ? ['rgba(229, 9, 20, 0.04)', 'rgba(229, 9, 20, 0.08)'] : ['rgba(229, 9, 20, 0.12)', 'rgba(10, 0, 0, 0.85)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.websiteGradient}
          >
            <View style={styles.websiteIconWrapper}>
              <HandHeart size={20} color={COLORS.primary} fill="rgba(229,9,20,0.1)" />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={[styles.websiteTitle, lightText]}>Visit Our Official Portal</Text>
              {/* <Text style={[styles.websiteUrl, mutedText]}>https://raktdaan.online</Text> */}
            </View>
            <View style={styles.visitBadge}>
              <Text style={styles.visitBadgeText}>VISIT</Text>
              <ChevronRight size={14} color="#FFF" />
            </View>
          </LinearGradient>
        </PressScale>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </PageBackground>
  );
};

// ── Section Header Helper ────────────────────────────────
const SectionHeader = ({
  title,
  subtitle,
  actionLabel,
  onAction,
}: {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}) => {
  const { isLightTheme } = useAppTheme();
  return (
  <View style={styles.sectionHeader}>
    <View>
      <Text style={[styles.sectionTitle, isLightTheme && styles.textDark]}>{title}</Text>
      {Boolean(subtitle) && <Text style={[styles.sectionSubtitle, isLightTheme && styles.textMutedLight]}>{subtitle}</Text>}
    </View>
    {Boolean(actionLabel && onAction) && (
      <TouchableOpacity onPress={onAction}>
        <Text style={styles.seeAllText}>{actionLabel} →</Text>
      </TouchableOpacity>
    )}
  </View>
  );
};

// ── Styles ───────────────────────────────────────────────
const styles = StyleSheet.create({
  flex1: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 120,
  },
  loader: { marginVertical: 24 },
  bottomSpacer: { height: 20 },

  // ── Top Nav Header
  topNavContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  topNavLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoContainer: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#000000',
    borderWidth: 1.5,
    borderColor: '#E50914',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#E50914',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 8,
    position: 'relative',
  },
  logoImage: {
    width: 42,
    height: 42,
    borderRadius: 21,
  },
  logoActiveDot: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#E50914',
    borderWidth: 2,
    borderColor: 'rgba(0,0,0,0.35)',
    shadowColor: '#E50914',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 5,
  },
  topNavTitle: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  topNavSubtitle: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: -2,
  },
  topNavRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  bellIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: '#333',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#070707',
  },
  bellBadgeText: {
    color: '#FFF',
    fontSize: 9,
    fontWeight: '900',
  },

//hero
 heroCard: {
  backgroundColor: 'rgba(10, 0, 0, 0.82)',
  borderRadius: 24,
  padding: 18,
  marginBottom: 20,
  borderWidth: 1,
  borderColor: 'rgba(229, 9, 20, 0.28)',
  overflow: 'hidden',
  position: 'relative',
  shadowColor: '#E50914',
  shadowOffset: { width: 0, height: 12 },
  shadowOpacity: 0.20,
  shadowRadius: 22,
  elevation: 10,
},

heroGlassOverlay: {
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(255,255,255,0.03)',
  borderRadius: 24,
},

heroGlowOne: {
  position: 'absolute',
  width: 150,
  height: 150,
  borderRadius: 75,
  backgroundColor: 'rgba(229, 9, 20, 0.18)',
  top: -55,
  right: -45,
},

heroGlowTwo: {
  position: 'absolute',
  width: 130,
  height: 130,
  borderRadius: 65,
  backgroundColor: 'rgba(229, 9, 20, 0.08)',
  bottom: -65,
  left: -40,
},

heroContentRow: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  zIndex: 2,
},

heroLeft: {
  flex: 1.2,
  zIndex: 2,
  paddingRight: 8,
},

badgeContainer: {
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: 'rgba(255,255,255,0.07)',
  alignSelf: 'flex-start',
  paddingHorizontal: 10,
  paddingVertical: 5,
  borderRadius: 999,
  marginBottom: 14,
  borderWidth: 1,
  borderColor: 'rgba(229, 9, 20, 0.32)',
  gap: 7,
  zIndex: 2,
},

badgeIconDot: {
  width: 20,
  height: 20,
  borderRadius: 10,
  backgroundColor: 'rgba(229, 9, 20, 0.15)',
  alignItems: 'center',
  justifyContent: 'center',
},

badgeText: {
  fontSize: 10,
  fontWeight: '900',
  color: COLORS.primary,
  letterSpacing: 0.4,
  textTransform: 'uppercase',
},

heroTitle: {
  fontSize: 25,
  fontWeight: '900',
  color: COLORS.white,
  lineHeight: 31,
  marginBottom: 8,
  letterSpacing: -0.6,
},

heroTitleAccent: {
  color: COLORS.primary,
},

heroSubtitle: {
  fontSize: 12,
  color: '#B8B8B8',
  lineHeight: 18,
  marginBottom: 16,
},

heroButtonContainer: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 10,
},

heroButtonPrimary: {
  backgroundColor: COLORS.primary,
  paddingVertical: 10,
  paddingHorizontal: 14,
  borderRadius: 14,
  flexDirection: 'row',
  alignItems: 'center',
  gap: 7,
  shadowColor: COLORS.primary,
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.34,
  shadowRadius: 12,
  elevation: 7,
},

heroButtonTextPrimary: {
  color: '#FFFFFF',
  fontWeight: '900',
  fontSize: 12,
},

heroButtonSecondary: {
  backgroundColor: 'rgba(255,255,255,0.06)',
  paddingVertical: 10,
  paddingHorizontal: 14,
  borderRadius: 14,
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.16)',
},

heroButtonTextSecondary: {
  color: '#FFF',
  fontWeight: '900',
  fontSize: 12,
},

heroRight: {
flex: 0.86,
alignItems: 'center',
justifyContent: 'center',
position: 'relative',
minHeight: 135,
},

heroImageGlowOne: {
position: 'absolute',
width: 118,
height: 118,
borderRadius: 59,
backgroundColor: 'rgba(229, 9, 20, 0.28)',
shadowColor: '#E50914',
shadowOffset: { width: 0, height: 0 },
shadowOpacity: 0.85,
shadowRadius: 28,
elevation: 12,
},

heroImageGlowTwo: {
position: 'absolute',
width: 145,
height: 145,
borderRadius: 73,
borderWidth: 1,
borderColor: 'rgba(229, 9, 20, 0.22)',
backgroundColor: 'rgba(229, 9, 20, 0.04)',
},

heroImageOuterRing: {
width: 126,
height: 126,
borderRadius: 63,
padding: 5,
backgroundColor: 'rgba(255,255,255,0.055)',
borderWidth: 1,
borderColor: 'rgba(229, 9, 20, 0.32)',
shadowColor: '#E50914',
shadowOffset: { width: 0, height: 10 },
shadowOpacity: 0.28,
shadowRadius: 18,
elevation: 10,
},

heroImageMiddleRing: {
flex: 1,
borderRadius: 58,
padding: 4,
backgroundColor: 'rgba(0,0,0,0.55)',
borderWidth: 1,
borderColor: 'rgba(255,255,255,0.10)',
},

heroImageWrapper: {
flex: 1,
borderRadius: 54,
overflow: 'hidden',
backgroundColor: 'rgba(255,255,255,0.04)',
borderWidth: 1,
borderColor: 'rgba(255,255,255,0.10)',
position: 'relative',
},

heroImage: {
width: '100%',
height: '100%',
},

heroImageOverlay: {
position: 'absolute',
left: 0,
right: 0,
bottom: 0,
height: '45%',
backgroundColor: 'rgba(0,0,0,0.30)',
},

heroImageShine: {
position: 'absolute',
top: 13,
right: 22,
width: 18,
height: 42,
borderRadius: 12,
backgroundColor: 'rgba(255,255,255,0.30)',
transform: [{ rotate: '28deg' }],
},

heroFloatingBadge: {
position: 'absolute',
right: 0,
bottom: 10,
flexDirection: 'row',
alignItems: 'center',
backgroundColor: '#E50914',
paddingHorizontal: 8,
paddingVertical: 5,
borderRadius: 999,
borderWidth: 1,
borderColor: 'rgba(255,255,255,0.25)',
shadowColor: '#E50914',
shadowOffset: { width: 0, height: 4 },
shadowOpacity: 0.45,
shadowRadius: 8,
elevation: 8,
gap: 4,
},

heroFloatingBadgeText: {
color: '#FFF',
fontSize: 9,
fontWeight: '900',
letterSpacing: 0.3,
},

heroBottomRow: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'flex-end',
  marginTop: 10,
  paddingBottom: 42,
  zIndex: 3,
},
heroEmergencyFab: {
  position: 'absolute',
  right: 14,
  bottom: 12,
  zIndex: 20,
  flexDirection: 'row',
  alignItems: 'center',
  gap: 6,
  backgroundColor: '#DC2626',
  paddingHorizontal: 14,
  paddingVertical: 9,
  borderRadius: 999,
  borderWidth: 1.5,
  borderColor: 'rgba(255,255,255,0.45)',
  shadowColor: '#EF4444',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.6,
  shadowRadius: 8,
  elevation: 8,
},
heroEmergencyFabText: {
  color: '#FFFFFF',
  fontSize: 12,
  fontWeight: '800',
  letterSpacing: 0.4,
},


miniInfoPill: {
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: 'rgba(255,255,255,0.055)',
  borderRadius: 999,
  paddingHorizontal: 11,
  paddingVertical: 7,
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.08)',
},

liveDot: {
  width: 7,
  height: 7,
  borderRadius: 4,
  backgroundColor: '#65E35B',
  marginRight: 7,
},

miniInfoText: {
  color: '#B8B8B8',
  fontSize: 11,
  fontWeight: '700',
},

statsBadge: {
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: 'rgba(17,17,17,0.82)',
  paddingHorizontal: 12,
  paddingVertical: 8,
  borderRadius: 16,
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.12)',
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.28,
  shadowRadius: 12,
  elevation: 6,
},

statsIconBox: {
  width: 28,
  height: 28,
  borderRadius: 14,
  backgroundColor: 'rgba(229,9,20,0.22)',
  alignItems: 'center',
  justifyContent: 'center',
  marginRight: 8,
},

statsNumber: {
  fontSize: 14,
  fontWeight: '900',
  color: COLORS.primary,
  lineHeight: 16,
},

statsLabel: {
  fontSize: 10,
  color: '#9CA3AF',
  fontWeight: '700',
},
  // ── Section Header
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 14,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: -0.4,
  },
  sectionSubtitle: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  seeAllText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },

  // ── Quick Actions
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  quickActionCard: {
    width: (width - 44) / 2,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 16,
    padding: 14,
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    minHeight: 110,
    justifyContent: 'space-between',
  },
  iconWrapper: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  quickActionLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: 4,
  },
  quickActionDesc: {
    fontSize: 11,
    color: '#9CA3AF',
    lineHeight: 14,
  },

  // ── Emergency Card
  emergencyCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 22,
    padding: 18,
    marginBottom: 24,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: 10,
  },
  emergencyContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  emergencyLeft: { flex: 1, marginRight: 12 },
  emergencyWarningBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 8,
    gap: 4,
  },
  emergencyWarningText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  emergencyTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  emergencySubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.85)',
    lineHeight: 16,
  },
  emergencyRight: { alignItems: 'center', justifyContent: 'center' },
  phoneIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  emergencyFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(0,0,0,0.25)',
    marginHorizontal: -18,
    marginBottom: -18,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  emergencyButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },

  // ── Horizontal Scroll
  horizontalPad: {
    paddingLeft: 4,
    paddingRight: 24,
    paddingBottom: 20,
    gap: 12,
  },

  // ── Blood Group Cards
  bloodGroupCard: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 18,
    padding: 14,
    alignItems: 'center',
    width: 95,
    borderWidth: 1.5,
    borderColor: '#1D0A0A',
  },
  bloodGroupCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: '#1F0808',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
  bloodGroupCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#1A0A0A',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#3D1010',
  },
  bloodGroupCircleSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primaryDark,
  },
  bloodGroupText: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.primary,
  },
  bloodGroupTextSelected: { color: '#FFFFFF' },
  donorCountLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: '600',
    textAlign: 'center',
  },
  donorCountLabelSelected: {
    color: COLORS.primary,
    fontWeight: '800',
  },

  // ── Benefit Cards
  benefitCard: {
    width: 190,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1D0A0A',
  },
  benefitIconContainer: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: 'rgba(220,38,38,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  benefitTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: 5,
  },
  benefitDesc: {
    fontSize: 11,
    color: COLORS.textMuted,
    lineHeight: 16,
  },

  // ── Camp Cards
  campCard: {
    width: 250,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1D0A0A',
  },
  campHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  campDateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(220,38,38,0.12)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  campDateText: {
    fontSize: 10,
    color: COLORS.primary,
    fontWeight: '700',
  },
  campStatusChip: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  campStatusText: {
    fontSize: 9,
    color: '#FFF',
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  campTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: 7,
  },
  campLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 12,
  },
  campLocationText: {
    fontSize: 11,
    color: COLORS.textMuted,
    flex: 1,
  },
  campJoinButton: {
    backgroundColor: 'rgba(220,38,38,0.15)',
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  campJoinButtonText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '800',
  },

  // ── News Cards
  newsCard: {
    width: 180,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1D0A0A',
  },
  newsIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(220,38,38,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  newsTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.white,
    lineHeight: 17,
    marginBottom: 8,
  },
  newsDate: {
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: '600',
  },

  // ── Organizer Enquiry CTA
  enquiryCta: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: COLORS.primary,
    marginBottom: 24,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  enquiryCtaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  enquiryCtaTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.white,
  },
  enquiryCtaSubtitle: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },

  // ── Testimonials
  testimonialCard: {
    width: 240,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1D0A0A',
  },
  testimonialHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  testimonialAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  testimonialName: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.white,
  },
  testimonialRole: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 1,
    marginLeft: 4,
  },
  testimonialText: {
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 17,
    fontStyle: 'italic',
  },
  
  // Gallery
  galleryCard: {
    width: 160,
    marginRight: 16,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#333',
  },
  galleryImage: {
    width: '100%',
    height: 110,
    backgroundColor: '#1A0808',
  },
  galleryImagePlaceholder: {
    width: '100%',
    height: 110,
    backgroundColor: '#1A0808',
    alignItems: 'center',
    justifyContent: 'center',
  },
  galleryTitle: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: 'bold',
    padding: 10,
  },
  cardLight: {
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderColor: 'rgba(229,9,20,0.14)',
    shadowColor: '#E50914',
    shadowOpacity: 0.08,
  },
  bellIconContainerLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
  },
  bloodGroupCircleLight: {
    backgroundColor: '#FFF1F2',
    borderColor: '#FECACA',
  },
  campJoinButtonRegisteredLight: {
    backgroundColor: '#F3F4F6',
    borderColor: '#E5E7EB',
  },
  galleryImagePlaceholderLight: {
    backgroundColor: '#FFF1F2',
  },
  textDark: {
    color: '#111827',
  },
  textMutedLight: {
    color: '#667085',
  },
  websiteCtaCard: {
    marginVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(229, 9, 20, 0.35)',
    overflow: 'hidden',
    shadowColor: '#E50914',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 4,
  },
  websiteGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    width: '100%',
  },
  websiteIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(229, 9, 20, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  websiteTitle: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  websiteUrl: {
    color: COLORS.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  visitBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  visitBadgeText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '900',
  },
});
