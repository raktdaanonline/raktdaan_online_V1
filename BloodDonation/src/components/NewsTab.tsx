import React from 'react';
import {
  ScrollView,
  View,
  Text,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Newspaper, Calendar, ChevronRight } from 'lucide-react-native';
import { COLORS } from './Colors';
import { PageBackground } from './PageBackground';
import { useAppTheme } from './ThemeContext';

interface NewsTabProps {
  news: any[];
  loadingNews: boolean;
}

export const NewsTab: React.FC<NewsTabProps> = ({ news, loadingNews }) => {
  const { isLightTheme } = useAppTheme();
  const lightText = isLightTheme && styles.textDark;
  const mutedText = isLightTheme && styles.textMutedLight;
  const lightCard = isLightTheme && styles.cardLight;

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

  return (
    <PageBackground variant="news">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.pageHeader}>
          <View>
            <Text style={[styles.pageTitle, lightText]}>Latest News</Text>
            <Text style={[styles.pageSubtitle, mutedText]}>
              Updates from the blood donation community
            </Text>
          </View>
          <View style={styles.iconBadge}>
            <Newspaper size={18} color={COLORS.primary} />
          </View>
        </View>

        {loadingNews ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={styles.loader} />
        ) : news.length === 0 ? (
          <View style={styles.emptyState}>
            <Newspaper size={48} color={COLORS.border} />
            <Text style={[styles.emptyTitle, lightText]}>No News Yet</Text>
            <Text style={[styles.emptySubtitle, mutedText]}>
              News articles will appear here once published.
            </Text>
          </View>
        ) : (
          news.map((item: any, idx: number) => {
            const isFirst = idx === 0;
            return (
              <TouchableOpacity
                key={item._id}
                activeOpacity={0.85}
                style={[styles.newsCard, lightCard, isFirst && styles.featuredCard, isFirst && isLightTheme && styles.featuredCardLight]}
              >
                {/* Category label */}
                <View style={styles.categoryChip}>
                  <Text style={styles.categoryText}>
                    {item.category || 'Community'}
                  </Text>
                </View>

                {/* Title */}
                <Text style={[styles.newsTitle, lightText, isFirst && styles.featuredTitle]}>
                  {item.title}
                </Text>

                {/* Summary */}
                {Boolean(item.summary) && (
                  <Text style={[styles.newsSummary, mutedText]} numberOfLines={isFirst ? 4 : 2}>
                    {item.summary || item.content}
                  </Text>
                )}

                {/* Footer */}
                <View style={[styles.newsFooter, isLightTheme && styles.newsFooterLight]}>
                  <View style={styles.newsDateRow}>
                    <Calendar size={12} color={COLORS.textMuted} />
                    <Text style={[styles.newsDate, mutedText]}>
                      {formatDate(item.createdAt || item.date)}
                    </Text>
                    {Boolean(item.author) && (
                      <Text style={styles.newsAuthor}>· {item.author}</Text>
                    )}
                  </View>
                  <View style={styles.readMoreBtn}>
                    <Text style={styles.readMoreText}>Read</Text>
                    <ChevronRight size={12} color={COLORS.primary} />
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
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
    marginBottom: 20,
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

  newsCard: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#1D0A0A',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
  },
  featuredCard: {
    borderColor: COLORS.primary,
    borderWidth: 1.5,
    backgroundColor: '#130505',
    shadowColor: COLORS.primary,
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 5,
  },
  categoryChip: {
    backgroundColor: 'rgba(220,38,38,0.15)',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(220,38,38,0.3)',
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  newsTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.white,
    lineHeight: 22,
    marginBottom: 8,
  },
  featuredTitle: {
    fontSize: 19,
    lineHeight: 25,
  },
  newsSummary: {
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 19,
    marginBottom: 12,
  },
  newsFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#1D0A0A',
    paddingTop: 10,
    marginTop: 4,
  },
  newsDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  newsDate: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  newsAuthor: {
    fontSize: 11,
    color: COLORS.textDim,
  },
  readMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  readMoreText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary,
  },
  cardLight: {
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderColor: 'rgba(229,9,20,0.14)',
    shadowColor: '#E50914',
    shadowOpacity: 0.08,
  },
  featuredCardLight: {
    backgroundColor: '#FFF7F7',
  },
  newsFooterLight: {
    borderTopColor: '#F1D7D7',
  },
  textDark: {
    color: '#111827',
  },
  textMutedLight: {
    color: '#667085',
  },
});
