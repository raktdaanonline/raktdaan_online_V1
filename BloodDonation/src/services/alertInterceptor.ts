import { Alert, AlertButton, AlertOptions } from 'react-native';
import {
  ModernAlertService,
  ModernAlertType,
  ModernAlertConfig,
} from '../components/ModernAlert';

let isInterceptorInitialized = false;

/**
 * Initializes the global interceptor that routes all React Native Alert.alert(...) calls
 * across the whole project directly to our custom glassmorphic ModernAlertModal.
 */
export function initAlertInterceptor() {
  if (isInterceptorInitialized) return;
  isInterceptorInitialized = true;

  Alert.alert = (
    title: string,
    message?: string,
    buttons?: AlertButton[],
    options?: AlertOptions
  ) => {
    const lowerTitle = (title || '').toLowerCase();
    const lowerMsg = (message || '').toLowerCase();
    let type: ModernAlertType = 'info';

    if (
      lowerTitle.includes('logout') ||
      lowerTitle.includes('sign out') ||
      lowerMsg.includes('logout') ||
      lowerMsg.includes('sign out')
    ) {
      type = 'logout';
    } else if (
      lowerTitle.includes('error') ||
      lowerTitle.includes('fail') ||
      lowerTitle.includes('denied') ||
      lowerTitle.includes('invalid') ||
      lowerTitle.includes('unable') ||
      lowerMsg.includes('error') ||
      lowerMsg.includes('failed')
    ) {
      type = 'error';
    } else if (
      lowerTitle.includes('success') ||
      lowerTitle.includes('congratulations') ||
      lowerTitle.includes('welcome') ||
      lowerTitle.includes('saved') ||
      lowerTitle.includes('updated') ||
      lowerTitle.includes('registered') ||
      lowerTitle.includes('accepted') ||
      (title || '').includes('✅')
    ) {
      type = 'success';
    } else if (
      lowerTitle.includes('warning') ||
      lowerTitle.includes('confirm') ||
      lowerTitle.includes('cancel') ||
      lowerTitle.includes('missing') ||
      lowerTitle.includes('required') ||
      lowerTitle.includes('needed') ||
      lowerTitle.includes('validation')
    ) {
      type = 'warning';
    }

    let formattedButtons = buttons;
    if (!formattedButtons || formattedButtons.length === 0) {
      formattedButtons = [{ text: 'OK', style: 'default' }];
    }

    ModernAlertService.show({
      title,
      message,
      type,
      buttons: formattedButtons.map((b) => ({
        text: b.text || 'OK',
        style: b.style,
        onPress: b.onPress,
      })),
      cancelable: options?.cancelable ?? false,
    });
  };
}

/**
 * Direct invocation helper for showing modern alerts with explicit configuration.
 */
export function showModernAlert(config: ModernAlertConfig) {
  ModernAlertService.show(config);
}
