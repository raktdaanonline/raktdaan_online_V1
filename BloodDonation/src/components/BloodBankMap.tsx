import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Dimensions,
  Image,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import {
  Phone,
  Navigation,
  Clock,
  X,
  Droplet,
  MapPin,
  Building2
} from 'lucide-react-native';
import { useAppTheme } from './ThemeContext';

interface BloodBankMapProps {
  banks: any[];
  location: { lat: number; lng: number } | null;
}

export const BloodBankMap: React.FC<BloodBankMapProps> = ({ banks, location }) => {
  const { isLightTheme } = useAppTheme();
  const mapRef = useRef<MapView>(null);
  const [selectedBank, setSelectedBank] = useState<any | null>(null);

  // Initial region centered on user location or first bank
  const getInitialRegion = () => {
    if (location) {
      return {
        latitude: location.lat,
        longitude: location.lng,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      };
    }
    if (banks.length > 0 && banks[0].latitude && banks[0].longitude) {
      return {
        latitude: banks[0].latitude,
        longitude: banks[0].longitude,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      };
    }
    // Default fallback to India center if nothing else is available
    return {
      latitude: 20.5937,
      longitude: 78.9629,
      latitudeDelta: 15.0,
      longitudeDelta: 15.0,
    };
  };

  // Auto-fit to show all markers when banks load
  useEffect(() => {
    if (banks.length > 0 && mapRef.current) {
      const coords = banks
        .filter(b => typeof b.latitude === 'number' && typeof b.longitude === 'number')
        .map(b => ({
          latitude: b.latitude,
          longitude: b.longitude,
        }));
      
      if (location) {
        coords.push({ latitude: location.lat, longitude: location.lng });
      }

      if (coords.length > 1) {
        mapRef.current.fitToCoordinates(coords, {
          edgePadding: { top: 50, right: 50, bottom: 200, left: 50 },
          animated: true,
        });
      }
    }
  }, [banks, location]);

  const handleCall = (phone?: string | null) => {
    if (!phone) return;
    Linking.openURL(`tel:${phone}`);
  };

  const handleDirections = (lat?: number | null, lng?: number | null, googleMapsUrl?: string | null) => {
    if (googleMapsUrl) {
      Linking.openURL(googleMapsUrl);
      return;
    }
    if (typeof lat === 'number' && typeof lng === 'number') {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
      Linking.openURL(url);
    }
  };

  const mapStyle = isLightTheme ? [] : darkMapStyle;

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={getInitialRegion()}
        customMapStyle={mapStyle}
        showsUserLocation={true}
        showsMyLocationButton={true}
      >
        {/* Render markers for blood banks */}
        {banks.map((bank) => {
          if (typeof bank.latitude !== 'number' || typeof bank.longitude !== 'number') return null;
          return (
            <Marker
              key={bank.id}
              coordinate={{
                latitude: bank.latitude,
                longitude: bank.longitude,
              }}
              onPress={() => setSelectedBank(bank)}
            >
              <View style={styles.markerContainer}>
                <View style={styles.markerBubble}>
                  <Droplet size={14} color="#FFF" fill="#FFF" />
                </View>
                <View style={styles.markerArrow} />
              </View>
            </Marker>
          );
        })}
      </MapView>

      {/* Floating Detail Card for Selected Marker */}
      {selectedBank && (
        <View style={[styles.overlayContainer, isLightTheme && styles.overlayContainerLight]}>
          <View style={styles.cardHeader}>
            <View style={styles.titleWrapper}>
              <Text style={[styles.bankName, isLightTheme && styles.textDark]} numberOfLines={1}>
                {selectedBank.name}
              </Text>
              <Text style={[styles.bankAddress, isLightTheme && styles.textMutedLight]} numberOfLines={1}>
                {selectedBank.address}
              </Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={() => setSelectedBank(null)}>
              <X size={18} color={isLightTheme ? '#64748B' : '#9CA3AF'} />
            </TouchableOpacity>
          </View>

          {/* Badges / Info */}
          <View style={styles.infoWrapper}>
            <View style={styles.badgeRow}>
              <View style={styles.typeBadge}>
                <Text style={styles.typeBadgeText}>
                  {selectedBank.facilityType === 'hospital_blood_bank' || selectedBank.facilityType === 'hospital_blood_unit'
                    ? 'Hospital Blood Unit'
                    : 'Blood Bank'}
                </Text>
              </View>
              {Boolean(selectedBank.distanceKm) && (
                <View style={styles.distanceBadge}>
                  <Text style={styles.distanceText}>{selectedBank.distanceKm} km</Text>
                </View>
              )}
            </View>

            {Boolean(selectedBank.openingHours) && (
              <View style={styles.hoursRow}>
                <Clock size={12} color="#9CA3AF" />
                <Text style={[styles.hoursText, isLightTheme && styles.textMutedLight]}>
                  {selectedBank.openingHours}
                </Text>
              </View>
            )}
          </View>

          {/* Actions */}
          <View style={[styles.cardActions, isLightTheme && styles.cardActionsLight]}>
            <TouchableOpacity
              style={[styles.actionBtn, isLightTheme && styles.actionBtnLight, !selectedBank.phone && styles.actionBtnDisabled]}
              onPress={() => handleCall(selectedBank.phone)}
              disabled={!selectedBank.phone}
            >
              <Phone size={14} color={selectedBank.phone ? (isLightTheme ? '#0F172A' : '#FFF') : '#6B7280'} />
              <Text style={[styles.actionText, isLightTheme && styles.textDark, !selectedBank.phone && styles.actionTextDisabled]}>
                Call
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionBtnPrimary}
              onPress={() => handleDirections(selectedBank.latitude, selectedBank.longitude, selectedBank.googleMapsUrl)}
            >
              <Navigation size={14} color="#FFF" />
              <Text style={styles.actionTextPrimary}>Directions</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  map: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  markerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerBubble: {
    backgroundColor: '#E50914',
    padding: 6,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 3,
    elevation: 5,
  },
  markerArrow: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#E50914',
    alignSelf: 'center',
    marginTop: -2,
  },
  overlayContainer: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(24, 24, 27, 0.95)',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(229, 9, 20, 0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 15,
    elevation: 8,
  },
  overlayContainerLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(229, 9, 20, 0.15)',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  titleWrapper: {
    flex: 1,
    paddingRight: 8,
  },
  bankName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 4,
  },
  bankAddress: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  closeBtn: {
    padding: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  infoWrapper: {
    marginBottom: 16,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  typeBadge: {
    backgroundColor: 'rgba(229, 9, 20, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(229, 9, 20, 0.3)',
  },
  typeBadgeText: {
    color: '#E50914',
    fontSize: 10,
    fontWeight: 'bold',
  },
  distanceBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  distanceText: {
    color: '#34D399',
    fontSize: 10,
    fontWeight: 'bold',
  },
  hoursRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  hoursText: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  cardActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    paddingTop: 12,
    gap: 10,
  },
  cardActionsLight: {
    borderTopColor: 'rgba(15, 23, 42, 0.08)',
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  actionBtnLight: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  actionBtnDisabled: {
    opacity: 0.5,
  },
  actionText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  actionTextDisabled: {
    color: '#6B7280',
  },
  actionBtnPrimary: {
    flex: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E50914',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  actionTextPrimary: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  textDark: {
    color: '#0F172A',
  },
  textMutedLight: {
    color: '#64748B',
  },
});

const darkMapStyle = [
  {
    "elementType": "geometry",
    "stylers": [
      {
        "color": "#212121"
      }
    ]
  },
  {
    "elementType": "labels.icon",
    "stylers": [
      {
        "visibility": "off"
      }
    ]
  },
  {
    "elementType": "labels.text.fill",
    "stylers": [
      {
        "color": "#757575"
      }
    ]
  },
  {
    "elementType": "labels.text.stroke",
    "stylers": [
      {
        "color": "#212121"
      }
    ]
  },
  {
    "featureType": "administrative",
    "elementType": "geometry",
    "stylers": [
      {
        "color": "#757575"
      }
    ]
  },
  {
    "featureType": "administrative.country",
    "elementType": "labels.text.fill",
    "stylers": [
      {
        "color": "#9e9e9e"
      }
    ]
  },
  {
    "featureType": "administrative.land_parcel",
    "stylers": [
      {
        "visibility": "off"
      }
    ]
  },
  {
    "featureType": "administrative.locality",
    "elementType": "labels.text.fill",
    "stylers": [
      {
        "color": "#bdbdbd"
      }
    ]
  },
  {
    "featureType": "poi",
    "elementType": "labels.text.fill",
    "stylers": [
      {
        "color": "#757575"
      }
    ]
  },
  {
    "featureType": "poi.park",
    "elementType": "geometry",
    "stylers": [
      {
        "color": "#181818"
      }
    ]
  },
  {
    "featureType": "poi.park",
    "elementType": "labels.text.fill",
    "stylers": [
      {
        "color": "#616161"
      }
    ]
  },
  {
    "featureType": "poi.park",
    "elementType": "labels.text.stroke",
    "stylers": [
      {
        "color": "#1b1b1b"
      }
    ]
  },
  {
    "featureType": "road",
    "elementType": "geometry.fill",
    "stylers": [
      {
        "color": "#2c2c2c"
      }
    ]
  },
  {
    "featureType": "road",
    "elementType": "labels.text.fill",
    "stylers": [
      {
        "color": "#8a8a8a"
      }
    ]
  },
  {
    "featureType": "road.arterial",
    "elementType": "geometry",
    "stylers": [
      {
        "color": "#373737"
      }
    ]
  },
  {
    "featureType": "road.highway",
    "elementType": "geometry",
    "stylers": [
      {
        "color": "#3c3c3c"
      }
    ]
  },
  {
    "featureType": "road.highway.controlled_access",
    "elementType": "geometry",
    "stylers": [
      {
        "color": "#4e4e4e"
      }
    ]
  },
  {
    "featureType": "road.local",
    "elementType": "labels.text.fill",
    "stylers": [
      {
        "color": "#616161"
      }
    ]
  },
  {
    "featureType": "transit",
    "elementType": "labels.text.fill",
    "stylers": [
      {
        "color": "#757575"
      }
    ]
  },
  {
    "featureType": "water",
    "elementType": "geometry",
    "stylers": [
      {
        "color": "#000000"
      }
    ]
  },
  {
    "featureType": "water",
    "elementType": "labels.text.fill",
    "stylers": [
      {
        "color": "#3d3d3d"
      }
    ]
  }
];
