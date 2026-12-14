import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { X, MapPin, Clock, Calendar, AlertCircle, Droplet, Phone, User, Info, Hospital } from 'lucide-react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useAppTheme } from './ThemeContext';

const { width } = Dimensions.get('window');

interface RequestDetailsModalProps {
  visible: boolean;
  request: any;
  onClose: () => void;
  onAccept?: () => void;
  onCancel?: () => void;
  isOwnRequest?: boolean;
}

export const RequestDetailsModal: React.FC<RequestDetailsModalProps> = ({
  visible,
  request,
  onClose,
  onAccept,
  onCancel,
  isOwnRequest = false,
}) => {
  const { isLightTheme } = useAppTheme();
  if (!request) return null;

  const getStatusColor = (status: string) => {
    if (status === 'completed' || status === 'fulfilled') return '#10B981'; // green
    if (status === 'accepted') return '#3B82F6'; // blue
    if (status === 'active' || status === 'urgent') return '#EF4444'; // red
    return '#F59E0B'; // amber
  };

  const getStatusLabel = (status: string) => {
    if (!status) return 'Active';
    return status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ');
  };

  const isUrgent = request.urgency === 'urgent' || request.urgency === 'emergency';

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.modalContent, isLightTheme && styles.modalContentLight]}>
          {/* Header Drag Handle Visual */}
          <View style={styles.dragHandle} />

          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={[styles.headerTitle, isLightTheme && styles.textDark]}>Emergency Command</Text>
              <Text style={styles.headerSubtitle}>Request Details & Routing</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={[styles.closeBtn, isLightTheme && styles.closeBtnLight]} activeOpacity={0.7}>
              <X color={isLightTheme ? '#111827' : '#FFF'} size={20} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            
            {/* Red & Black Command Card */}
            <LinearGradient
              colors={isLightTheme ? ['#FFFFFF', '#FFF1F2'] : ['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.03)']}
              style={[
                styles.topCard, 
                isUrgent ? styles.topCardUrgentBorder : styles.topCardNormalBorder
              ]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
            >
              <LinearGradient 
                colors={isUrgent ? ['#991B1B', '#EF4444'] : ['#374151', '#4B5563']} 
                style={styles.bloodGroupBadgeLarge}
              >
                <Text style={styles.bloodGroupTextLarge}>{request.bloodGroup}</Text>
                <Text style={styles.bloodGroupLabel}>Group</Text>
              </LinearGradient>
              
              <View style={styles.patientInfo}>
                <Text style={[styles.patientName, isLightTheme && styles.textDark]} numberOfLines={1}>{request.patientName}</Text>
                <Text style={[styles.requestId, isLightTheme && styles.textMutedLight]}>ID: {request.requestId || request._id}</Text>
                <View style={styles.badgeRow}>
                  <View style={[styles.statusBadge, { borderColor: getStatusColor(request.status) }]}>
                    <View style={[styles.statusDot, { backgroundColor: getStatusColor(request.status) }]} />
                    <Text style={[styles.statusText, { color: getStatusColor(request.status) }]}>
                      {getStatusLabel(request.status)}
                    </Text>
                  </View>
                  {isUrgent && (
                    <View style={styles.urgencyAlertBadge}>
                      <AlertCircle size={10} color="#FF3B47" style={{ marginRight: 4 }} />
                      <Text style={styles.urgencyAlertText}>Critical</Text>
                    </View>
                  )}
                </View>
              </View>
            </LinearGradient>

            {/* Medical Stats Section */}
            <View style={[styles.section, isLightTheme && styles.sectionLight]}>
              <View style={styles.sectionHeader}>
                <Info size={16} color="#E50914" style={{ marginRight: 6 }} />
                <Text style={[styles.sectionTitle, isLightTheme && styles.textDark]}>Medical Request Metrics</Text>
              </View>

              <View style={styles.grid}>
                <View style={[styles.gridCell, isLightTheme && styles.gridCellLight]}>
                  <Text style={[styles.cellLabel, isLightTheme && styles.textMutedLight]}>Units Requested</Text>
                  <Text style={[styles.cellValue, isLightTheme && styles.textDark]}>{request.units} Bag{request.units > 1 ? 's' : ''}</Text>
                </View>
                <View style={[styles.gridCell, isLightTheme && styles.gridCellLight]}>
                  <Text style={[styles.cellLabel, isLightTheme && styles.textMutedLight]}>Priority Status</Text>
                  <Text style={[
                    styles.cellValue, 
                    { color: isUrgent ? '#FF3B47' : isLightTheme ? '#111827' : '#FFF', textTransform: 'capitalize' }
                  ]}>
                    {request.urgency || 'Normal'}
                  </Text>
                </View>
              </View>

              {request.additionalInfo ? (
                <View style={styles.notesContainer}>
                  <Text style={styles.notesLabel}>Clinical / Additional Notes</Text>
                  <Text style={[styles.notesValue, isLightTheme && styles.textMutedLight]}>{request.additionalInfo}</Text>
                </View>
              ) : null}
            </View>

            {/* Location & Dispatch Section */}
            <View style={[styles.section, isLightTheme && styles.sectionLight]}>
              <View style={styles.sectionHeader}>
                <Hospital size={16} color="#E50914" style={{ marginRight: 6 }} />
                <Text style={[styles.sectionTitle, isLightTheme && styles.textDark]}>Facility & Dispatch Timeline</Text>
              </View>

              <View style={styles.detailRow}>
                <View style={styles.iconCircle}>
                  <MapPin size={16} color="#FFF" />
                </View>
                <View style={styles.detailTextContent}>
                  <Text style={[styles.detailLabel, isLightTheme && styles.textMutedLight]}>Destination Facility</Text>
                  <Text style={[styles.detailValue, isLightTheme && styles.textDark]}>{request.hospital}</Text>
                  <Text style={[styles.detailSubvalue, isLightTheme && styles.textMutedLight]}>{request.city}</Text>
                </View>
              </View>

              <View style={styles.detailRow}>
                <View style={styles.iconCircle}>
                  <Calendar size={16} color="#FFF" />
                </View>
                <View style={styles.detailTextContent}>
                  <Text style={[styles.detailLabel, isLightTheme && styles.textMutedLight]}>Target Delivery Date</Text>
                  <Text style={styles.detailValueHighlight}>
                    {request.neededBy ? new Date(request.neededBy).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'ASAP'}
                  </Text>
                </View>
              </View>

              <View style={styles.detailRow}>
                <View style={styles.iconCircle}>
                  <Clock size={16} color="#FFF" />
                </View>
                <View style={styles.detailTextContent}>
                  <Text style={[styles.detailLabel, isLightTheme && styles.textMutedLight]}>Registered On Board</Text>
                  <Text style={[styles.detailValue, isLightTheme && styles.textDark]}>{new Date(request.createdAt).toLocaleString()}</Text>
                </View>
              </View>
            </View>

            {/* Accepted Volunteer Credentials */}
            {isOwnRequest && request.status === 'accepted' && request.acceptedBy && (
              <View style={[styles.section, styles.donorSectionBorder, isLightTheme && styles.sectionLight]}>
                <View style={styles.sectionHeader}>
                  <User size={16} color="#10B981" style={{ marginRight: 6 }} />
                  <Text style={[styles.sectionTitle, { color: '#10B981' }]}>Assigned Response Volunteer</Text>
                </View>

                <View style={styles.detailRow}>
                  <View style={[styles.iconCircle, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
                    <User size={16} color="#10B981" />
                  </View>
                  <View style={styles.detailTextContent}>
                    <Text style={[styles.detailLabel, isLightTheme && styles.textMutedLight]}>Volunteer Name</Text>
                    <Text style={[styles.detailValue, isLightTheme && styles.textDark]}>{request.acceptedBy.name || 'Emergency Responder'}</Text>
                  </View>
                </View>

                {Boolean(request.acceptedBy.mobile) && (
                  <View style={styles.detailRow}>
                    <View style={[styles.iconCircle, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
                      <Phone size={16} color="#10B981" />
                    </View>
                    <View style={styles.detailTextContent}>
                      <Text style={[styles.detailLabel, isLightTheme && styles.textMutedLight]}>Contact Link</Text>
                      <Text style={[styles.detailValue, isLightTheme && styles.textDark]}>{request.acceptedBy.mobile}</Text>
                    </View>
                  </View>
                )}

                {Boolean(request.otp) && (
                  <View style={styles.otpBox}>
                    <View>
                      <Text style={styles.otpLabel}>Verification Security Token</Text>
                      <Text style={[styles.otpDesc, isLightTheme && styles.textMutedLight]}>Provide this to the responder upon donation</Text>
                    </View>
                    <Text style={styles.otpValue}>{request.otp}</Text>
                  </View>
                )}
              </View>
            )}
            
            <View style={{ height: 24 }} />
          </ScrollView>

          {/* Action Footer */}
          <View style={[styles.footer, isLightTheme && styles.footerLight]}>
            {!isOwnRequest && (request.status === 'pending' || request.status === 'active') && onAccept && (
              <TouchableOpacity style={styles.primaryBtn} onPress={onAccept} activeOpacity={0.8}>
                <Droplet color="#FFF" size={20} style={{ marginRight: 8 }} />
                <Text style={styles.primaryBtnText}>Accept Response Mission</Text>
              </TouchableOpacity>
            )}

            {isOwnRequest && (request.status === 'pending' || request.status === 'under_review') && onCancel && (
              <TouchableOpacity style={styles.dangerBtn} onPress={onCancel} activeOpacity={0.8}>
                <X color="#FF3B47" size={18} style={{ marginRight: 8 }} />
                <Text style={styles.dangerBtnText}>Abort Request Board Listing</Text>
              </TouchableOpacity>
            )}
          </View>
          
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#0F0C0C', // Rich black-red theme base
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '92%',
    minHeight: '65%',
    borderWidth: 1.5,
    borderColor: 'rgba(229, 9, 20, 0.15)', // Glowing red base border
    borderBottomWidth: 0,
  },
  dragHandle: {
    width: 44,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.04)',
  },
  headerTitle: { color: '#FFF', fontSize: 20, fontWeight: '800', letterSpacing: 0.5 },
  headerSubtitle: { color: '#E50914', fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, marginTop: 2 },
  closeBtn: { 
    width: 32, 
    height: 32, 
    borderRadius: 16, 
    backgroundColor: 'rgba(255, 255, 255, 0.05)', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  
  scrollContent: { padding: 20 },
  
  topCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1.5,
  },
  topCardUrgentBorder: {
    borderColor: 'rgba(239, 68, 68, 0.4)',
  },
  topCardNormalBorder: {
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  bloodGroupBadgeLarge: {
    width: 68, 
    height: 68, 
    borderRadius: 18,
    justifyContent: 'center', 
    alignItems: 'center',
    marginRight: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  bloodGroupTextLarge: { color: '#FFF', fontSize: 24, fontWeight: '900' },
  bloodGroupLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 9, fontWeight: '700', textTransform: 'uppercase', marginTop: 1 },
  
  patientInfo: { flex: 1, alignItems: 'flex-start' },
  patientName: { color: '#FFF', fontSize: 20, fontWeight: '800', marginBottom: 2 },
  requestId: { color: 'rgba(255,255,255,0.35)', fontSize: 11, fontWeight: '500', marginBottom: 8 },
  
  badgeRow: { flexDirection: 'row', gap: 8 },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10, 
    paddingVertical: 4,
    borderRadius: 12, 
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  statusText: { fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
  
  urgencyAlertBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.25)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  urgencyAlertText: { color: '#FF3B47', fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },

  section: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.04)',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: { color: '#FFF', fontSize: 14, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
  
  grid: {
    flexDirection: 'row',
    gap: 12,
  },
  gridCell: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.25)',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.02)',
  },
  cellLabel: { color: 'rgba(255,255,255,0.4)', fontSize: 11, fontWeight: '600', marginBottom: 4 },
  cellValue: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  
  notesContainer: {
    marginTop: 14,
    backgroundColor: 'rgba(229, 9, 20, 0.04)',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(229, 9, 20, 0.08)',
  },
  notesLabel: { color: '#FFA3A8', fontSize: 11, fontWeight: '700', marginBottom: 4 },
  notesValue: { color: '#E0E0E0', fontSize: 13, lineHeight: 18, fontWeight: '500' },

  detailRow: { 
    flexDirection: 'row', 
    marginBottom: 16, 
    alignItems: 'center',
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  detailTextContent: { flex: 1 },
  detailLabel: { color: 'rgba(255,255,255,0.4)', fontSize: 11, fontWeight: '600', marginBottom: 2 },
  detailValue: { color: '#FFF', fontSize: 14, fontWeight: '700' },
  detailValueHighlight: { color: '#FFA3A8', fontSize: 14, fontWeight: '700' },
  detailSubvalue: { color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 1 },

  donorSectionBorder: {
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },

  otpBox: {
    marginTop: 14, 
    padding: 14, 
    borderRadius: 14,
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    borderWidth: 1, 
    borderColor: 'rgba(16, 185, 129, 0.2)',
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center'
  },
  otpLabel: { color: '#10B981', fontSize: 13, fontWeight: '800' },
  otpDesc: { color: 'rgba(255,255,255,0.4)', fontSize: 10, fontWeight: '500', marginTop: 1 },
  otpValue: { color: '#FFF', fontSize: 20, fontWeight: '800', letterSpacing: 2 },

  footer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.04)',
    backgroundColor: '#0F0C0C',
  },
  primaryBtn: {
    flexDirection: 'row', 
    justifyContent: 'center', 
    alignItems: 'center',
    backgroundColor: '#E50914',
    paddingVertical: 16, 
    borderRadius: 14,
    shadowColor: '#E50914',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryBtnText: { color: '#FFF', fontSize: 15, fontWeight: '800', letterSpacing: 0.5 },
  
  dangerBtn: {
    flexDirection: 'row', 
    justifyContent: 'center', 
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.05)',
    borderWidth: 1.5, 
    borderColor: 'rgba(239, 68, 68, 0.3)',
    paddingVertical: 14, 
    borderRadius: 14,
  },
  dangerBtnText: { color: '#FF3B47', fontSize: 14, fontWeight: '800' },
  modalContentLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(229,9,20,0.18)',
  },
  closeBtnLight: {
    backgroundColor: '#F3F4F6',
  },
  sectionLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
  },
  gridCellLight: {
    backgroundColor: '#F9FAFB',
    borderColor: '#E5E7EB',
  },
  footerLight: {
    backgroundColor: '#FFFFFF',
    borderTopColor: '#E5E7EB',
  },
  textDark: {
    color: '#111827',
  },
  textMutedLight: {
    color: '#667085',
  },
});
