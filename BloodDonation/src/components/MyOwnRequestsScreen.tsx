import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { ChevronLeft, Plus, Clock, CheckCircle, Droplet, FileText, XCircle, MapPin, AlertCircle } from 'lucide-react-native';
import LinearGradient from 'react-native-linear-gradient';
import { PageBackground } from './PageBackground';
import { useAppTheme } from './ThemeContext';

interface MyOwnRequestsScreenProps {
  myRequests: any[];
  loadingRequests: boolean;
  onBack: () => void;
  onCreateNew: () => void;
  onViewDetails: (request: any) => void;
}

export const MyOwnRequestsScreen: React.FC<MyOwnRequestsScreenProps> = ({
  myRequests,
  loadingRequests,
  onBack,
  onCreateNew,
  onViewDetails,
}) => {
  const { isLightTheme } = useAppTheme();
  const lightText = isLightTheme ? styles.textDark : null;
  const mutedText = isLightTheme ? styles.textMutedLight : null;
  const lightCard = isLightTheme ? styles.cardLight : null;
  const stats = useMemo(() => {
    return {
      total: myRequests.length,
      pending: myRequests.filter(r => r.status === 'pending' || r.status === 'active' || r.status === 'under_review').length,
      accepted: myRequests.filter(r => r.status === 'accepted').length,
      completed: myRequests.filter(r => r.status === 'completed' || r.status === 'fulfilled').length,
    };
  }, [myRequests]);

  const getStatusColor = (status: string) => {
    if (status === 'completed' || status === 'fulfilled') return '#34D399'; // green
    if (status === 'accepted') return '#60A5FA'; // blue
    if (status === 'active' || status === 'urgent') return '#E50914'; // red
    return '#F59E0B'; // orange for pending
  };

  const getStatusLabel = (status: string) => {
    if (!status) return 'Pending';
    return status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ');
  };

  return (
    <PageBackground style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <ChevronLeft color={isLightTheme ? '#0F172A' : '#FFF'} size={28} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={[styles.title, lightText]}>My Requests</Text>
          <Text style={[styles.subtitle, mutedText]}>Track your blood requests</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Summary Stats */}
        <View style={styles.statsContainer}>
          <View style={[styles.statBox, lightCard]}>
            <Text style={[styles.statValue, lightText]}>{stats.total}</Text>
            <Text style={[styles.statLabel, mutedText]}>Total</Text>
          </View>
          <View style={[styles.statBox, lightCard]}>
            <Text style={[styles.statValue, { color: '#F59E0B' }]}>{stats.pending}</Text>
            <Text style={[styles.statLabel, mutedText]}>Pending</Text>
          </View>
          <View style={[styles.statBox, lightCard]}>
            <Text style={[styles.statValue, { color: '#60A5FA' }]}>{stats.accepted}</Text>
            <Text style={[styles.statLabel, mutedText]}>Accepted</Text>
          </View>
          <View style={[styles.statBox, lightCard]}>
            <Text style={[styles.statValue, { color: '#34D399' }]}>{stats.completed}</Text>
            <Text style={[styles.statLabel, mutedText]}>Completed</Text>
          </View>
        </View>

        {loadingRequests ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#E50914" />
          </View>
        ) : myRequests.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconContainer}>
              <Droplet color="#E50914" size={48} />
            </View>
            <Text style={[styles.emptyTitle, lightText]}>No Requests Yet</Text>
            <Text style={[styles.emptySubtitle, mutedText]}>You have not created any blood requests yet.</Text>
            <TouchableOpacity style={styles.createBtn} onPress={onCreateNew}>
              <Plus color="#FFF" size={20} />
              <Text style={styles.createBtnText}>Create Blood Request</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.listContainer}>
            {myRequests.map((req) => (
              <View key={req._id || req.requestId} style={[styles.card, lightCard]}>
                <View style={styles.cardHeader}>
                  <LinearGradient colors={['#7A0000', '#FF1E2D']} style={styles.bloodGroupBadge}>
                    <Text style={styles.bloodGroupText}>{req.bloodGroup}</Text>
                  </LinearGradient>
                  
                  <View style={styles.cardTitleSection}>
                    <Text style={[styles.patientName, lightText]}>{req.patientName}</Text>
                    <Text style={[styles.requestFor, mutedText]}>
                      {req.requestFor === 'self' ? 'For Myself' : 'For Someone Else'}
                    </Text>
                  </View>

                  <View style={[styles.statusBadge, { borderColor: getStatusColor(req.status) + '50', backgroundColor: getStatusColor(req.status) + '15' }]}>
                    <Text style={[styles.statusText, { color: getStatusColor(req.status) }]}>{getStatusLabel(req.status)}</Text>
                  </View>
                </View>

                <View style={styles.cardBody}>
                  <View style={styles.infoRow}>
                    <MapPin size={14} color="#B8B8B8" />
                    <Text style={[styles.infoText, mutedText]}>{req.hospital}, {req.city}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Clock size={14} color="#B8B8B8" />
                    <Text style={[styles.infoText, mutedText]}>Needed by: {req.neededBy ? new Date(req.neededBy).toLocaleDateString() : 'ASAP'}</Text>
                  </View>
                  
                  {req.status === 'accepted' && req.otp && (
                    <View style={styles.otpContainer}>
                      <AlertCircle size={14} color="#F59E0B" style={{marginRight: 6}} />
                      <Text style={styles.otpText}>Share OTP with Donor: <Text style={styles.otpValue}>{req.otp}</Text></Text>
                    </View>
                  )}
                </View>

                <View style={styles.divider} />

                <View style={styles.cardFooter}>
                  <Text style={[styles.dateText, mutedText]}>Created {new Date(req.createdAt).toLocaleDateString()}</Text>
                  <View style={styles.actionButtons}>
                    {/* Only allow cancel if pending or under review */}
                    {(req.status === 'pending' || req.status === 'under_review') && (
                      <TouchableOpacity style={styles.cancelBtn}>
                        <Text style={styles.cancelBtnText}>Cancel</Text>
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity style={styles.detailsBtn} onPress={() => onViewDetails(req)}>
                      <Text style={styles.detailsBtnText}>View Details</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </PageBackground>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  backBtn: { marginRight: 15 },
  headerTitleContainer: { flex: 1 },
  title: { color: '#FFF', fontSize: 24, fontWeight: '700' },
  subtitle: { color: '#B8B8B8', fontSize: 14, marginTop: 4 },
  
  scrollContent: { paddingBottom: 100 },
  
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  statBox: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  statValue: { color: '#FFF', fontSize: 20, fontWeight: 'bold', marginBottom: 4 },
  statLabel: { color: '#B8B8B8', fontSize: 10, fontWeight: '600', textTransform: 'uppercase' },

  loadingContainer: { padding: 40, alignItems: 'center' },
  
  emptyContainer: {
    alignItems: 'center',
    paddingHorizontal: 30,
    paddingTop: 60,
  },
  emptyIconContainer: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: 'rgba(229,9,20,0.1)',
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 20,
  },
  emptyTitle: { color: '#FFF', fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  emptySubtitle: { color: '#B8B8B8', fontSize: 14, textAlign: 'center', marginBottom: 30 },
  createBtn: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#E50914',
    paddingHorizontal: 24, paddingVertical: 14,
    borderRadius: 30,
  },
  createBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold', marginLeft: 8 },

  listContainer: { paddingHorizontal: 20 },
  card: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 14 },
  bloodGroupBadge: {
    width: 44, height: 44, borderRadius: 22,
    justifyContent: 'center', alignItems: 'center',
    marginRight: 12,
  },
  bloodGroupText: { color: '#FFF', fontSize: 16, fontWeight: '900' },
  cardTitleSection: { flex: 1 },
  patientName: { color: '#FFF', fontSize: 16, fontWeight: 'bold', marginBottom: 2 },
  requestFor: { color: '#B8B8B8', fontSize: 12 },
  statusBadge: {
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 12, borderWidth: 1,
  },
  statusText: { fontSize: 11, fontWeight: 'bold' },

  cardBody: { gap: 8, marginBottom: 14 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  infoText: { color: '#E0E0E0', fontSize: 13, flex: 1 },

  otpContainer: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    padding: 8, borderRadius: 8, marginTop: 4,
    borderWidth: 1, borderColor: 'rgba(245, 158, 11, 0.3)'
  },
  otpText: { color: '#E0E0E0', fontSize: 12 },
  otpValue: { color: '#F59E0B', fontWeight: 'bold', fontSize: 14, letterSpacing: 2 },

  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.08)', marginBottom: 14 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dateText: { color: '#9CA3AF', fontSize: 11 },
  
  actionButtons: { flexDirection: 'row', gap: 10 },
  cancelBtn: { paddingVertical: 6, paddingHorizontal: 12 },
  cancelBtnText: { color: '#F87171', fontSize: 13, fontWeight: '600' },
  detailsBtn: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingVertical: 6, paddingHorizontal: 14,
    borderRadius: 8,
  },
  detailsBtnText: { color: '#FFF', fontSize: 13, fontWeight: '600' },
  cardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(15,23,42,0.10)',
    shadowColor: '#94A3B8',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 18,
    elevation: 4,
  },
  textDark: {
    color: '#0F172A',
  },
  textMutedLight: {
    color: '#64748B',
  },
});
