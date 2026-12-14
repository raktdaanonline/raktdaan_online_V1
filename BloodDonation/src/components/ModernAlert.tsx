import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  Easing,
  StatusBar,
} from 'react-native';
import {
  ShieldCheck,
  AlertCircle,
  AlertTriangle,
  LogOut,
  Info,
} from 'lucide-react-native';
import { useAppTheme } from './ThemeContext';

const { width } = Dimensions.get('window');

export type ModernAlertType = 'success' | 'error' | 'warning' | 'info' | 'logout';

export interface ModernAlertButton {
  text: string;
  style?: 'default' | 'cancel' | 'destructive';
  onPress?: () => void;
}

export interface ModernAlertConfig {
  title: string;
  message?: string;
  type?: ModernAlertType;
  buttons?: ModernAlertButton[];
  cancelable?: boolean;
}

// ── Singleton Alert Service ─────────────────────────────────
type AlertListener = (config: ModernAlertConfig | null) => void;
let activeListener: AlertListener | null = null;

export const ModernAlertService = {
  show: (config: ModernAlertConfig) => {
    if (activeListener) {
      activeListener(config);
    }
  },
  hide: () => {
    if (activeListener) {
      activeListener(null);
    }
  },
  _register: (listener: AlertListener) => {
    activeListener = listener;
    return () => {
      if (activeListener === listener) {
        activeListener = null;
      }
    };
  },
};

// ── Modern Alert Modal Component ─────────────────────────────
export const ModernAlertModal: React.FC = () => {
  const { isLightTheme } = useAppTheme();
  const [currentConfig, setCurrentConfig] = useState<ModernAlertConfig | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  const backdropAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    return ModernAlertService._register((config) => {
      if (config) {
        setCurrentConfig(config);
        setIsVisible(true);

        // Backdrop fade in
        Animated.timing(backdropAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
          easing: Easing.out(Easing.ease),
        }).start();

        // Card spring scale entrance
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 65,
          friction: 8,
          useNativeDriver: true,
        }).start();

        // Subtle icon glow pulse
        Animated.loop(
          Animated.sequence([
            Animated.timing(pulseAnim, {
              toValue: 1.12,
              duration: 900,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(pulseAnim, {
              toValue: 1,
              duration: 900,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
          ])
        ).start();
      } else {
        closeModal();
      }
    });
  }, [backdropAnim, scaleAnim, pulseAnim]);

  const closeModal = (callback?: () => void) => {
    Animated.parallel([
      Animated.timing(backdropAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
        easing: Easing.in(Easing.ease),
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.88,
        duration: 200,
        useNativeDriver: true,
        easing: Easing.in(Easing.ease),
      }),
    ]).start(() => {
      setIsVisible(false);
      setCurrentConfig(null);
      if (callback) callback();
    });
  };

  if (!isVisible || !currentConfig) return null;

  const { title, message, type = 'info', buttons = [{ text: 'OK' }], cancelable = false } = currentConfig;

  // ── Color Schemes By Alert Type ────────────────────────────
  const getTypeColors = () => {
    switch (type) {
      case 'success':
        return {
          primary: '#10B981',
          bg: 'rgba(16, 185, 129, 0.12)',
          border: 'rgba(16, 185, 129, 0.3)',
          glow: 'rgba(16, 185, 129, 0.25)',
          Icon: ShieldCheck,
        };
      case 'error':
        return {
          primary: '#EF4444',
          bg: 'rgba(239, 68, 68, 0.12)',
          border: 'rgba(239, 68, 68, 0.3)',
          glow: 'rgba(239, 68, 68, 0.25)',
          Icon: AlertCircle,
        };
      case 'warning':
        return {
          primary: '#F59E0B',
          bg: 'rgba(245, 158, 11, 0.12)',
          border: 'rgba(245, 158, 11, 0.3)',
          glow: 'rgba(245, 158, 11, 0.25)',
          Icon: AlertTriangle,
        };
      case 'logout':
        return {
          primary: '#EF4444',
          bg: 'rgba(239, 68, 68, 0.14)',
          border: 'rgba(239, 68, 68, 0.35)',
          glow: 'rgba(239, 68, 68, 0.25)',
          Icon: LogOut,
        };
      case 'info':
      default:
        return {
          primary: '#3B82F6',
          bg: 'rgba(59, 130, 246, 0.12)',
          border: 'rgba(59, 130, 246, 0.3)',
          glow: 'rgba(59, 130, 246, 0.25)',
          Icon: Info,
        };
    }
  };

  const colors = getTypeColors();
  const IconComponent = colors.Icon;

  const handleButtonPress = (btn: ModernAlertButton) => {
    closeModal(btn.onPress);
  };

  const isTwoButtons = buttons.length === 2;

  return (
    <Modal
      transparent
      visible={isVisible}
      animationType="none"
      statusBarTranslucent
      onRequestClose={() => {
        if (cancelable) closeModal();
      }}
    >
      <View style={styles.overlayContainer}>
        <StatusBar backgroundColor="rgba(0,0,0,0.72)" barStyle="light-content" />

        {/* Backdrop */}
        <Animated.View style={[styles.backdrop, { opacity: backdropAnim }]}>
          <TouchableOpacity
            style={styles.backdropTouchable}
            activeOpacity={1}
            onPress={() => {
              if (cancelable) closeModal();
            }}
          />
        </Animated.View>

        {/* Modal Card */}
        <Animated.View
          style={[
            styles.card,
            isLightTheme ? styles.cardLight : styles.cardDark,
            {
              opacity: backdropAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          {/* Ambient Glow Aura */}
          <Animated.View
            style={[
              styles.iconGlow,
              {
                backgroundColor: colors.glow,
                transform: [{ scale: pulseAnim }],
              },
            ]}
          />

          {/* Status Icon Badge */}
          <View
            style={[
              styles.iconContainer,
              {
                backgroundColor: colors.bg,
                borderColor: colors.border,
              },
            ]}
          >
            <IconComponent size={34} color={colors.primary} />
          </View>

          {/* Title */}
          <Text style={[styles.title, isLightTheme ? styles.titleLight : styles.titleDark]}>
            {title}
          </Text>

          {/* Optional Message */}
          {Boolean(message) && (
            <Text style={[styles.message, isLightTheme ? styles.messageLight : styles.messageDark]}>
              {message}
            </Text>
          )}

          {/* Action Buttons */}
          <View style={[styles.buttonContainer, isTwoButtons ? styles.buttonRow : styles.buttonColumn]}>
            {buttons.map((btn, index) => {
              const isCancel = btn.style === 'cancel' || (isTwoButtons && index === 0 && btn.style !== 'destructive');
              const isDestructive = btn.style === 'destructive' || type === 'logout';

              if (isCancel) {
                return (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.btn,
                      isTwoButtons && styles.btnFlex,
                      isLightTheme ? styles.btnCancelLight : styles.btnCancelDark,
                    ]}
                    activeOpacity={0.7}
                    onPress={() => handleButtonPress(btn)}
                  >
                    <Text style={[styles.btnTextCancel, isLightTheme ? styles.btnTextCancelLight : styles.btnTextCancelDark]}>
                      {btn.text}
                    </Text>
                  </TouchableOpacity>
                );
              }

              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.btn,
                    isTwoButtons && styles.btnFlex,
                    styles.btnPrimary,
                    {
                      backgroundColor: isDestructive ? '#DC2626' : colors.primary,
                      shadowColor: isDestructive ? '#DC2626' : colors.primary,
                    },
                  ]}
                  activeOpacity={0.85}
                  onPress={() => handleButtonPress(btn)}
                >
                  <Text style={styles.btnTextPrimary}>{btn.text}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlayContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 99999,
    elevation: 99999,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
  },
  backdropTouchable: {
    flex: 1,
  },
  card: {
    width: Math.min(width - 44, 380),
    borderRadius: 24,
    paddingTop: 30,
    paddingBottom: 22,
    paddingHorizontal: 22,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 12 },
    shadowRadius: 24,
    elevation: 18,
    position: 'relative',
    overflow: 'hidden',
  },
  cardDark: {
    backgroundColor: '#131620',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    shadowColor: '#000',
    shadowOpacity: 0.6,
  },
  cardLight: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.08)',
    shadowColor: '#0F172A',
    shadowOpacity: 0.15,
  },
  iconGlow: {
    position: 'absolute',
    top: 14,
    width: 90,
    height: 90,
    borderRadius: 45,
  },
  iconContainer: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 0.3,
    marginBottom: 8,
  },
  titleDark: {
    color: '#F8FAFC',
  },
  titleLight: {
    color: '#0F172A',
  },
  message: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 6,
  },
  messageDark: {
    color: '#94A3B8',
  },
  messageLight: {
    color: '#475569',
  },
  buttonContainer: {
    width: '100%',
    marginTop: 6,
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  buttonColumn: {
    flexDirection: 'column',
    gap: 10,
  },
  btn: {
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 18,
  },
  btnFlex: {
    flex: 1,
  },
  btnPrimary: {
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 5,
  },
  btnCancelDark: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  btnCancelLight: {
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  btnTextPrimary: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  btnTextCancel: {
    fontSize: 15,
    fontWeight: '600',
  },
  btnTextCancelDark: {
    color: '#CBD5E1',
  },
  btnTextCancelLight: {
    color: '#475569',
  },
});
