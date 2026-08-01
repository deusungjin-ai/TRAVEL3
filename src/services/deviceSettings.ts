/**
 * Device Settings & Deep Linking Utility for SkyMode Mobile App & Desktop Browsers
 * Directs users to Device OS Bluetooth / Permission Settings.
 */

export interface DeviceInfo {
  isMobile: boolean;
  isAndroid: boolean;
  isIOS: boolean;
  isMac: boolean;
  isWindows: boolean;
  isNativeApp: boolean;
}

export function detectDevice(): DeviceInfo {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  const isAndroid = /Android/i.test(ua);
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  const isMobile = isAndroid || isIOS || /Mobi|Tablet|Touch/i.test(ua);
  const isMac = /Macintosh|Mac OS X/i.test(ua) && !isIOS;
  const isWindows = /Windows/i.test(ua);

  // Check if running inside Native Container (Capacitor / Cordova / React Native / Android WebView)
  const isNativeApp = Boolean(
    (window as any).Capacitor ||
    (window as any).Cordova ||
    (window as any).Android ||
    (window as any).webkit?.messageHandlers
  );

  return {
    isMobile,
    isAndroid,
    isIOS,
    isMac,
    isWindows,
    isNativeApp,
  };
}

/**
 * Open Native OS Bluetooth Settings or App Permission Settings directly
 */
export function openDeviceSettings(): { success: boolean; message: string; actionType: 'deeplink' | 'browser_copy' | 'native_bridge' } {
  const dev = detectDevice();

  // 1. Native App Bridge Check (Capacitor NativeSettings plugin or custom Android Interface)
  if ((window as any).Capacitor?.Plugins?.NativeSettings) {
    try {
      (window as any).Capacitor.Plugins.NativeSettings.open({
        option: 'bluetooth',
      });
      return {
        success: true,
        message: '기기 스마트폰 설정 앱의 블루투스 메뉴로 이동합니다.',
        actionType: 'native_bridge',
      };
    } catch (e) {
      // fallback to deep links
    }
  }

  if ((window as any).Android?.openBluetoothSettings) {
    try {
      (window as any).Android.openBluetoothSettings();
      return {
        success: true,
        message: '안드로이드 블루투스 설정 앱을 실행했습니다.',
        actionType: 'native_bridge',
      };
    } catch (e) {}
  }

  // 2. Mobile Android Intent Deep Link
  if (dev.isAndroid) {
    try {
      // Try Android Bluetooth Settings Intent
      window.location.href = 'intent://#Intent;action=android.settings.BLUETOOTH_SETTINGS;end';
      return {
        success: true,
        message: '안드로이드 설정 ➔ 블루투스 앱 페이지로 이동 시도 중...',
        actionType: 'deeplink',
      };
    } catch (e) {
      // Fallback to Application Details Intent
      window.location.href = 'intent://#Intent;action=android.settings.APPLICATION_DETAILS_SETTINGS;end';
      return {
        success: true,
        message: '안드로이드 앱 권한 설정으로 이동합니다.',
        actionType: 'deeplink',
      };
    }
  }

  // 3. Mobile iOS (iPhone/iPad) Deep Links
  if (dev.isIOS) {
    try {
      // iOS App-Prefs & app-settings:
      window.location.href = 'app-settings:';
      setTimeout(() => {
        // Fallback to iOS Bluetooth Preference
        window.location.href = 'App-Prefs:root=Bluetooth';
      }, 500);
      return {
        success: true,
        message: '아이폰 [설정] ➔ [블루투스/개인정보 보호] 페이지로 이동합니다.',
        actionType: 'deeplink',
      };
    } catch (e) {
      return {
        success: false,
        message: '아이폰 [설정] 앱 ➔ [개인정보 보호 및 보안] ➔ [블루투스]로 직접 이동해주세요.',
        actionType: 'deeplink',
      };
    }
  }

  // 4. Windows OS System Settings Protocol
  if (dev.isWindows) {
    try {
      window.location.href = 'ms-settings:bluetooth';
      return {
        success: true,
        message: 'Windows 시스템 설정 ➔ 블루투스 및 장치 페이지를 실행했습니다.',
        actionType: 'deeplink',
      };
    } catch (e) {
      return {
        success: false,
        message: 'Windows [시작] ➔ [설정] ➔ [블루투스 및 장치]를 열어주세요.',
        actionType: 'deeplink',
      };
    }
  }

  // 5. macOS System Preferences Protocol
  if (dev.isMac) {
    try {
      window.location.href = 'x-apple.systempreferences:com.apple.preference.bluetooth';
      return {
        success: true,
        message: 'Mac 시스템 환경설정 ➔ 블루투스 메뉴를 열었습니다.',
        actionType: 'deeplink',
      };
    } catch (e) {
      return {
        success: false,
        message: 'Mac [시스템 설정] ➔ [Bluetooth] 메뉴를 열어주세요.',
        actionType: 'deeplink',
      };
    }
  }

  return {
    success: false,
    message: '사용 중이신 기기의 [설정] 메뉴에서 블루투스를 켜주세요.',
    actionType: 'browser_copy',
  };
}
