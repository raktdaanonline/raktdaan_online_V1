import React from 'react';
import {
  ScrollView,
  View,
  Text,
  ActivityIndicator,
  TouchableOpacity,
  Dimensions,
  StyleSheet,
  Image,
} from 'react-native';
import { Image as ImageIcon, Heart } from 'lucide-react-native';
import { COLORS } from './Colors';
import { PageBackground } from './PageBackground';
import { useAppTheme } from './ThemeContext';
import { fallbackImpactGallery } from './DummyGallery';

const { width } = Dimensions.get('window');
const CARD_SIZE = (width - 48) / 2;

interface GalleryTabProps {
  gallery: any[];
  loadingGallery: boolean;
}

export const GalleryTab: React.FC<GalleryTabProps> = ({ gallery, loadingGallery }) => {
  const { isLightTheme } = useAppTheme();
  const lightText = isLightTheme && styles.textDark;
  const mutedText = isLightTheme && styles.textMutedLight;
  const lightCard = isLightTheme && styles.cardLight;

  return (
    <PageBackground variant="gallery">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.pageHeader}>
          <View>
            <Text style={[styles.pageTitle, lightText]}>Impact Gallery</Text>
            <Text style={[styles.pageSubtitle, mutedText]}>Real lives saved through donation</Text>
          </View>
          <View style={styles.iconBadge}>
            <Heart size={18} color={COLORS.primary} fill={COLORS.primary} />
          </View>
        </View>

        {/* Stats bar */}
        {(() => {
          const galleryData = gallery && gallery.length > 0 ? gallery : fallbackImpactGallery;
          return (
            <>
              <View style={[styles.statsBar, lightCard]}>
                <View style={styles.statItem}>
                  <Text style={styles.statNum}>{galleryData.length}</Text>
                  <Text style={[styles.statLbl, mutedText]}>Stories</Text>
                </View>
                <View style={styles.statDiv} />
                <View style={styles.statItem}>
                  <Text style={styles.statNum}>4.8k+</Text>
                  <Text style={[styles.statLbl, mutedText]}>Lives Saved</Text>
                </View>
                <View style={styles.statDiv} />
                <View style={styles.statItem}>
                  <Text style={styles.statNum}>200+</Text>
                  <Text style={[styles.statLbl, mutedText]}>Camps Done</Text>
                </View>
              </View>

              {loadingGallery ? (
                <ActivityIndicator size="large" color={COLORS.primary} style={styles.loader} />
              ) : (
                <View style={styles.grid}>
                  {galleryData.map((item: any, index: number) => {
                    const imageUri =
                      item.imageurl ||
                      item.imageUrl ||
                      item.image_url ||
                      item.image ||
                      item.url ||
                      item.secure_url ||
                      item.mediaUrl;
                    
                    console.log('Gallery item image:', imageUri);

                    return (
                      <TouchableOpacity
                        key={item._id || item.id || `${imageUri || 'gallery'}-${index}`}
                        activeOpacity={0.85}
                        style={[styles.galleryCard, lightCard]}
                      >
                        {/* Image placeholder / image url */}
                        <View style={[styles.imagePlaceholder, isLightTheme && styles.imagePlaceholderLight]}>
                          {imageUri ? (
                            <>
                              <Image
                                source={{ uri: imageUri }}
                                style={styles.galleryImage}
                                resizeMode="cover"
                                onError={(e) => console.log('GalleryTab image load error:', imageUri, e.nativeEvent.error)}
                              />
                              <View style={styles.imageDarkOverlay} />
                            </>
                          ) : (
                            <View style={styles.imageOverlay}>
                              <Heart size={24} color={COLORS.primary} fill={COLORS.primary} />
                            </View>
                          )}
                        </View>

                        {/* Caption */}
                        <View style={styles.cardCaption}>
                          {Boolean(item.title) && (
                            <Text style={[styles.cardTitle, lightText]} numberOfLines={2}>
                              {item.title}
                            </Text>
                          )}
                          {Boolean(item.description) && (
                            <Text style={[styles.cardDesc, mutedText]} numberOfLines={2}>
                              {item.description}
                            </Text>
                          )}
                          {Boolean(item.location) && (
                            <Text style={styles.cardLocation}>📍 {item.location}</Text>
                          )}
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </>
          );
        })()}

        {/* Call to action */}
        <View style={[styles.ctaCard, lightCard]}>
          <Heart size={22} color={COLORS.primary} fill={COLORS.primary} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={[styles.ctaTitle, lightText]}>Your Donation Saves Lives</Text>
            <Text style={[styles.ctaSubtitle, mutedText]}>
              Every blood donation can save up to 3 lives. Be someone's hero today.
            </Text>
          </View>
        </View>
      </ScrollView>
    </PageBackground>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    padding: 16,
    paddingBottom: 120,
  },
  pageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: -0.5,
  },
  pageSubtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  iconBadge: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(220,38,38,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  statsBar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#1D0A0A',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  statItem: { alignItems: 'center' },
  statNum: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.primary,
  },
  statLbl: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
    marginTop: 2,
  },
  statDiv: {
    width: 1,
    height: 28,
    backgroundColor: '#2D0F0F',
  },
  loader: { marginTop: 48 },

  emptyState: {
    alignItems: 'center',
    paddingTop: 60,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.white,
  },
  emptySubtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 19,
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  galleryCard: {
    width: CARD_SIZE,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#1D0A0A',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  imagePlaceholder: {
    height: CARD_SIZE,
    backgroundColor: '#1A0808',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  galleryImage: {
    width: '100%',
    height: '100%',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  imageDarkOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  imageOverlay: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  cardCaption: {
    padding: 10,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: 4,
    lineHeight: 17,
  },
  cardDesc: {
    fontSize: 11,
    color: COLORS.textMuted,
    lineHeight: 16,
    marginBottom: 4,
  },
  cardLocation: {
    fontSize: 10,
    color: COLORS.textDim,
    fontWeight: '600',
  },

  ctaCard: {
    backgroundColor: '#130505',
    borderRadius: 18,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  ctaTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: COLORS.white,
    marginBottom: 4,
  },
  ctaSubtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 17,
  },
  cardLight: {
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderColor: 'rgba(229,9,20,0.14)',
    shadowColor: '#E50914',
    shadowOpacity: 0.08,
  },
  imagePlaceholderLight: {
    backgroundColor: '#FFF1F2',
  },
  textDark: {
    color: '#111827',
  },
  textMutedLight: {
    color: '#667085',
  },
});
