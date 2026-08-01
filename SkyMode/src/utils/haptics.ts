import { Vibration, Platform } from 'react-native';

type HapticType = 'light' | 'medium' | 'heavy' | 'success' | 'error';

export const triggerHaptic = (type: HapticType = 'light') => {
  if (Platform.OS === 'ios') {
    // In a real app we would use react-native-haptic-feedback, but using Vibration as fallback
    Vibration.vibrate(50);
  } else {
    switch (type) {
      case 'light':
        Vibration.vibrate(50);
        break;
      case 'medium':
        Vibration.vibrate(100);
        break;
      case 'heavy':
        Vibration.vibrate(200);
        break;
      case 'success':
        Vibration.vibrate([0, 50, 100, 50]);
        break;
      case 'error':
        Vibration.vibrate([0, 100, 50, 100, 50, 100]);
        break;
      default:
        Vibration.vibrate(50);
    }
  }
};
