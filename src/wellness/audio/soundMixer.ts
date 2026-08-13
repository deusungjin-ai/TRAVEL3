import { noiseGenerator } from './noiseGenerator';
import { ambientLevelMonitor } from './ambientLevelMonitor';

export interface ActiveTrack {
  id: string;
  volume: number; // 0.0 to 1.0
}

class SoundMixer {
  private activeTracks: Map<string, number> = new Map();
  private masterVolume = 0.8;
  private isAutoVolumeEnabled = false;
  private currentDb = 55;
  private sleepTimerSeconds: number | null = null;
  private sleepTimerId: ReturnType<typeof setInterval> | null = null;
  private smartAlarmEnabled = false;

  public toggleTrack(trackId: string, enabled: boolean, initialVolume: number = 0.5) {
    if (enabled) {
      this.activeTracks.set(trackId, initialVolume);
      this.startTrackNode(trackId, initialVolume);
    } else {
      this.activeTracks.delete(trackId);
      noiseGenerator.stopTrack(trackId);
    }
  }

  public setTrackVolume(trackId: string, volume: number) {
    if (this.activeTracks.has(trackId)) {
      this.activeTracks.set(trackId, volume);
      const effectiveVolume = volume * this.masterVolume * this.getAutoVolumeMultiplier();
      noiseGenerator.setTrackVolume(trackId, effectiveVolume);
    }
  }

  public setMasterVolume(vol: number) {
    this.masterVolume = vol;
    this.updateAllVolumes();
  }

  public getMasterVolume(): number {
    return this.masterVolume;
  }

  public getActiveTrackIds(): string[] {
    return Array.from(this.activeTracks.keys());
  }

  public getTrackVolume(trackId: string): number {
    return this.activeTracks.get(trackId) ?? 0.5;
  }

  public isTrackActive(trackId: string): boolean {
    return this.activeTracks.has(trackId);
  }

  private startTrackNode(trackId: string, volume: number) {
    const effectiveVolume = volume * this.masterVolume * this.getAutoVolumeMultiplier();

    switch (trackId) {
      case 'white-noise':
        noiseGenerator.startWhiteNoise(trackId, effectiveVolume);
        break;
      case 'pink-noise':
        noiseGenerator.startPinkNoise(trackId, effectiveVolume);
        break;
      case 'cabin-hum':
        noiseGenerator.startCabinHum(trackId, effectiveVolume);
        break;
      case 'rain-ambient':
        noiseGenerator.startRain(trackId, effectiveVolume);
        break;
      case 'ocean-waves':
        noiseGenerator.startOcean(trackId, effectiveVolume);
        break;
      case 'deep-drone':
        noiseGenerator.startDrone(trackId, effectiveVolume);
        break;
      default:
        noiseGenerator.startPinkNoise(trackId, effectiveVolume);
        break;
    }
  }

  private updateAllVolumes() {
    const mult = this.getAutoVolumeMultiplier();
    this.activeTracks?.forEach((vol, trackId) => {
      noiseGenerator.setTrackVolume(trackId, vol * this.masterVolume * mult);
    });
  }

  /**
   * Auto Volume multiplier based on ambient dB level
   * Higher dB (e.g. 70dB engine noise) -> slightly raises white noise volume
   */
  private getAutoVolumeMultiplier(): number {
    if (!this.isAutoVolumeEnabled) return 1.0;
    // Standard cabin ~55-60dB. If noise reaches 75dB, boost up to +30% volume
    const baseDb = 50;
    const diff = Math.max(0, this.currentDb - baseDb);
    const boost = Math.min(0.35, (diff / 30) * 0.35);
    return 1.0 + boost;
  }

  public async setAutoVolumeEnabled(enabled: boolean, onDbChange?: (db: number) => void): Promise<boolean> {
    this.isAutoVolumeEnabled = enabled;

    if (enabled) {
      const success = await ambientLevelMonitor.start((db) => {
        this.currentDb = db;
        this.updateAllVolumes();
        if (onDbChange) onDbChange(db);
      });
      if (!success) {
        this.isAutoVolumeEnabled = false;
        return false;
      }
      return true;
    } else {
      ambientLevelMonitor.stop();
      this.updateAllVolumes();
      return true;
    }
  }

  public getIsAutoVolumeEnabled(): boolean {
    return this.isAutoVolumeEnabled;
  }

  /**
   * Sleep Timer with automatic smooth fadeout in the final 30 seconds
   */
  public startSleepTimer(minutes: number | null, onTick?: (remainingSec: number) => void, onComplete?: () => void) {
    if (this.sleepTimerId) {
      clearInterval(this.sleepTimerId);
      this.sleepTimerId = null;
    }

    if (minutes === null) {
      this.sleepTimerSeconds = null;
      if (onTick) onTick(-1);
      return;
    }

    this.sleepTimerSeconds = minutes * 60;

    this.sleepTimerId = setInterval(() => {
      if (this.sleepTimerSeconds === null) return;

      this.sleepTimerSeconds -= 1;

      if (onTick) onTick(this.sleepTimerSeconds);

      // Fade out in last 30 seconds
      if (this.sleepTimerSeconds <= 30 && this.sleepTimerSeconds > 0) {
        const fadeRatio = this.sleepTimerSeconds / 30;
        this.setMasterVolume(Math.max(0.05, fadeRatio));
      }

      if (this.sleepTimerSeconds <= 0) {
        this.stopAll();
        if (this.sleepTimerId) clearInterval(this.sleepTimerId);
        this.sleepTimerId = null;
        this.sleepTimerSeconds = null;
        if (onComplete) onComplete();
      }
    }, 1000);
  }

  public getRemainingTimerSeconds(): number | null {
    return this.sleepTimerSeconds;
  }

  public setSmartAlarmEnabled(enabled: boolean) {
    this.smartAlarmEnabled = enabled;
  }

  public getSmartAlarmEnabled(): boolean {
    return this.smartAlarmEnabled;
  }

  public stopAll() {
    this.activeTracks.clear();
    noiseGenerator.stopAll();
    if (this.sleepTimerId) {
      clearInterval(this.sleepTimerId);
      this.sleepTimerId = null;
    }
    this.sleepTimerSeconds = null;
    if (this.isAutoVolumeEnabled) {
      ambientLevelMonitor.stop();
      this.isAutoVolumeEnabled = false;
    }
  }
}

export const soundMixer = new SoundMixer();
