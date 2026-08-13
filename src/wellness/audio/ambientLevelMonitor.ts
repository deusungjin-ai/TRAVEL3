/**
 * Ambient Noise Level (dB) Real-Time Monitor
 * Measures environmental cabin sound level via Web Audio AnalyserNode.
 * PRIVACY GUARANTEE: Audio buffer is analyzed for instantaneous RMS volume float only.
 * No audio is recorded, saved, cached, or transmitted.
 */

export class AmbientLevelMonitor {
  private audioCtx: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private analyser: AnalyserNode | null = null;
  private animFrameId: number | null = null;
  private isListening = false;
  private onLevelChange?: (db: number) => void;

  public async start(onLevelChange: (db: number) => void): Promise<boolean> {
    this.onLevelChange = onLevelChange;

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        console.warn('Microphone mediaDevices API not supported');
        return false;
      }

      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioCtx = new AudioContextClass();
      const source = this.audioCtx.createMediaStreamSource(this.mediaStream);

      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 512;
      this.analyser.smoothingTimeConstant = 0.8;

      source.connect(this.analyser);
      this.isListening = true;

      this.loop();
      return true;
    } catch (err) {
      console.error('Failed to access microphone for ambient noise measurement:', err);
      this.stop();
      return false;
    }
  }

  private loop = () => {
    if (!this.isListening || !this.analyser) return;

    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(dataArray);

    // Calculate RMS value
    let sum = 0;
    for (let i = 0; i < dataArray.length; i++) {
      const val = dataArray[i] / 255;
      sum += val * val;
    }
    const rms = Math.sqrt(sum / dataArray.length);

    // Convert RMS (0 ~ 1) to an estimated cabin dB scale (approx 30 dB to 85 dB)
    // 30 dB: quiet room, 60-75 dB: typical commercial aircraft cabin
    const estimatedDb = Math.round(30 + rms * 60);

    if (this.onLevelChange) {
      this.onLevelChange(estimatedDb);
    }

    this.animFrameId = requestAnimationFrame(this.loop);
  };

  public stop() {
    this.isListening = false;
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    if (this.mediaStream) {
      this.mediaStream.getTracks()?.forEach((track) => track.stop());
      this.mediaStream = null;
    }
    if (this.audioCtx) {
      this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
    }
    this.analyser = null;
  }

  public getIsListening(): boolean {
    return this.isListening;
  }
}

export const ambientLevelMonitor = new AmbientLevelMonitor();
