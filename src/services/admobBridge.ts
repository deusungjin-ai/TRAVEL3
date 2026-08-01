// Real Production AdMob Bridge for SkyMode
// Off-line in-flight mode toggle: Set to false to disable ad calls during flights without network
export const ENABLE_INFLIGHT_ADMOB = false;

// When AdMob App ID & Unit IDs are configured in environment variables or native SDK,
// this module seamlessly triggers real AdMob ads without showing mock overlays or unwanted UI buttons.

export interface AdMobConfig {
  bannerId?: string;
  interstitialId?: string;
  rewardedId?: string;
  enabled: boolean;
}

// Default configuration reads from Vite Environment Variables or global config
const getAdMobConfig = (): AdMobConfig => {
  const bannerId = import.meta.env.VITE_ADMOB_BANNER_ID || '';
  const interstitialId = import.meta.env.VITE_ADMOB_INTERSTITIAL_ID || '';
  const rewardedId = import.meta.env.VITE_ADMOB_REWARDED_ID || '';

  return {
    bannerId,
    interstitialId,
    rewardedId,
    // Enabled only if at least an interstitial ID or native AdMob SDK is available
    enabled: Boolean(interstitialId || bannerId || rewardedId || (window as any).Capacitor?.Plugins?.AdMob),
  };
};

class ProductionAdMobService {
  private config: AdMobConfig;
  private isLoaded: boolean = false;

  constructor() {
    this.config = getAdMobConfig();
    this.initNativeSDK();
  }

  // Initialize Native Capacitor / Cordova / Web AdMob Plugin if present
  private async initNativeSDK() {
    try {
      const nativeAdMob = (window as any).Capacitor?.Plugins?.AdMob || (window as any).AdMob;
      if (nativeAdMob) {
        await nativeAdMob.initialize();
        this.isLoaded = true;
        console.log('[AdMob] Native AdMob SDK initialized successfully');
      }
    } catch (e) {
      // Quiet fail if web environment
    }
  }

  // Check if device is offline (In-flight mode protection)
  public isOffline(): boolean {
    return !navigator.onLine;
  }

  /**
   * 1. 전면 광고 (Interstitial Ad)
   * Triggered on: Game Finish, Route Save, Sound Preset Toggle
   */
  public async showInterstitial(placement: 'game_finish' | 'route_save' | 'wellness_preset'): Promise<void> {
    // Skip if offline (In-flight safety)
    if (this.isOffline()) {
      return;
    }

    const nativeAdMob = (window as any).Capacitor?.Plugins?.AdMob || (window as any).AdMob;

    if (nativeAdMob && this.config.interstitialId) {
      try {
        await nativeAdMob.prepareInterstitial({
          adId: this.config.interstitialId,
        });
        await nativeAdMob.showInterstitial();
        console.log(`[AdMob] Real Interstitial Ad served on placement: ${placement}`);
      } catch (e) {
        console.warn(`[AdMob] Interstitial failed or skipped:`, e);
      }
    }
  }

  /**
   * 2. 보상형 광고 (Rewarded Ad)
   * Triggered on: Premium Wellness Tracks / Features
   */
  public async showRewarded(onRewardGranted: () => void): Promise<void> {
    if (this.isOffline()) {
      onRewardGranted();
      return;
    }

    const nativeAdMob = (window as any).Capacitor?.Plugins?.AdMob || (window as any).AdMob;

    if (nativeAdMob && this.config.rewardedId) {
      try {
        await nativeAdMob.prepareRewardVideoAd({
          adId: this.config.rewardedId,
        });
        const result = await nativeAdMob.showRewardVideoAd();
        if (result && result.rewarded) {
          onRewardGranted();
        }
      } catch (e) {
        console.warn(`[AdMob] Rewarded Ad failed, granting reward by fallback:`, e);
        onRewardGranted();
      }
    } else {
      // In web or unconfigured mode, silently grant
      onRewardGranted();
    }
  }

  /**
   * 3. 배너 광고 (Banner Ad)
   */
  public async showBanner(position: 'BOTTOM' | 'TOP' = 'BOTTOM'): Promise<void> {
    if (this.isOffline()) return;

    const nativeAdMob = (window as any).Capacitor?.Plugins?.AdMob || (window as any).AdMob;

    if (nativeAdMob && this.config.bannerId) {
      try {
        await nativeAdMob.showBanner({
          adId: this.config.bannerId,
          position: position,
          margin: 0,
        });
      } catch (e) {
        // Quiet fail
      }
    }
  }

  public async hideBanner(): Promise<void> {
    const nativeAdMob = (window as any).Capacitor?.Plugins?.AdMob || (window as any).AdMob;
    if (nativeAdMob) {
      try {
        await nativeAdMob.hideBanner();
      } catch (e) {
        // Quiet fail
      }
    }
  }
}

export const AdMobBridge = new ProductionAdMobService();
