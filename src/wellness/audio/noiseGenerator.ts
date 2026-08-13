/**
 * Web Audio API based Real-Time Noise & Ambient Synthesizer for SkyMode
 * Completely offline, procedural audio synthesis with no external file assets required.
 */

class NoiseGenerator {
  private ctx: AudioContext | null = null;
  private activeNodes: Map<string, { gainNode: GainNode; stop: () => void }> = new Map();

  private getAudioContext(): AudioContext {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioContextClass();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  /**
   * Generates White Noise (equal energy across all frequencies)
   */
  public startWhiteNoise(trackId: string, initialVolume: number = 0.5): void {
    this.stopTrack(trackId);
    const ctx = this.getAudioContext();
    const bufferSize = 2 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    // Gentle low-pass filter to soften harsh high frequencies
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(8000, ctx.currentTime);

    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(initialVolume * 0.3, ctx.currentTime);

    whiteNoise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);

    whiteNoise.start();

    this.activeNodes.set(trackId, {
      gainNode,
      stop: () => {
        try {
          whiteNoise.stop();
          whiteNoise.disconnect();
          filter.disconnect();
          gainNode.disconnect();
        } catch {
          // ignore
        }
      },
    });
  }

  /**
   * Generates Pink Noise (1/f noise - deeper, pleasant natural noise)
   */
  public startPinkNoise(trackId: string, initialVolume: number = 0.5): void {
    this.stopTrack(trackId);
    const ctx = this.getAudioContext();
    const bufferSize = 2 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      output[i] *= 0.11; // scale down
      b6 = white * 0.115926;
    }

    const pinkNoise = ctx.createBufferSource();
    pinkNoise.buffer = noiseBuffer;
    pinkNoise.loop = true;

    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(initialVolume * 0.4, ctx.currentTime);

    pinkNoise.connect(gainNode);
    gainNode.connect(ctx.destination);

    pinkNoise.start();

    this.activeNodes.set(trackId, {
      gainNode,
      stop: () => {
        try {
          pinkNoise.stop();
          pinkNoise.disconnect();
          gainNode.disconnect();
        } catch {
          // ignore
        }
      },
    });
  }

  /**
   * Generates Cabin Engine Hum (Deep low-pass filtered noise + low hum oscillator)
   */
  public startCabinHum(trackId: string, initialVolume: number = 0.5): void {
    this.stopTrack(trackId);
    const ctx = this.getAudioContext();

    // Noise base
    const bufferSize = 2 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(220, ctx.currentTime);

    // Deep sub-hum
    const humOsc = ctx.createOscillator();
    humOsc.type = 'sine';
    humOsc.frequency.setValueAtTime(60, ctx.currentTime);

    const humGain = ctx.createGain();
    humGain.gain.setValueAtTime(0.2, ctx.currentTime);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(initialVolume * 0.5, ctx.currentTime);

    noiseSource.connect(filter);
    filter.connect(masterGain);

    humOsc.connect(humGain);
    humGain.connect(masterGain);

    masterGain.connect(ctx.destination);

    noiseSource.start();
    humOsc.start();

    this.activeNodes.set(trackId, {
      gainNode: masterGain,
      stop: () => {
        try {
          noiseSource.stop();
          humOsc.stop();
          noiseSource.disconnect();
          humOsc.disconnect();
          filter.disconnect();
          humGain.disconnect();
          masterGain.disconnect();
        } catch {
          // ignore
        }
      },
    });
  }

  /**
   * Generates Rain Sound (High-pass + bandpass filtered pink noise with subtle volume modulation)
   */
  public startRain(trackId: string, initialVolume: number = 0.5): void {
    this.stopTrack(trackId);
    const ctx = this.getAudioContext();

    const bufferSize = 2 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.setValueAtTime(400, ctx.currentTime);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(3200, ctx.currentTime);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(initialVolume * 0.45, ctx.currentTime);

    noiseSource.connect(highpass);
    highpass.connect(lowpass);
    lowpass.connect(masterGain);
    masterGain.connect(ctx.destination);

    noiseSource.start();

    this.activeNodes.set(trackId, {
      gainNode: masterGain,
      stop: () => {
        try {
          noiseSource.stop();
          noiseSource.disconnect();
          highpass.disconnect();
          lowpass.disconnect();
          masterGain.disconnect();
        } catch {
          // ignore
        }
      },
    });
  }

  /**
   * Generates Ocean Waves (LFO modulating lowpass filter cutoff frequency for wave ebb & flow)
   */
  public startOcean(trackId: string, initialVolume: number = 0.5): void {
    this.stopTrack(trackId);
    const ctx = this.getAudioContext();

    const bufferSize = 2 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(400, ctx.currentTime);

    // LFO to swell wave filter cutoff (0.1 Hz wave speed)
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.12, ctx.currentTime); // ~8 sec wave cycle

    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(350, ctx.currentTime); // cutoff sweep range 400 +/- 350 Hz

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(initialVolume * 0.5, ctx.currentTime);

    noiseSource.connect(filter);
    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    noiseSource.start();
    lfo.start();

    this.activeNodes.set(trackId, {
      gainNode: masterGain,
      stop: () => {
        try {
          noiseSource.stop();
          lfo.stop();
          noiseSource.disconnect();
          lfo.disconnect();
          lfoGain.disconnect();
          filter.disconnect();
          masterGain.disconnect();
        } catch {
          // ignore
        }
      },
    });
  }

  /**
   * Generates Deep Drone (Warm 432Hz sine/triangle chord cluster)
   */
  public startDrone(trackId: string, initialVolume: number = 0.5): void {
    this.stopTrack(trackId);
    const ctx = this.getAudioContext();

    const freqs = [108, 162, 216, 324]; // 432Hz harmonics
    const oscs: OscillatorNode[] = [];
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(initialVolume * 0.25, ctx.currentTime);

    (freqs || []).forEach((f) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, ctx.currentTime);

      const oscGain = ctx.createGain();
      oscGain.gain.setValueAtTime(0.2, ctx.currentTime);

      osc.connect(oscGain);
      oscGain.connect(masterGain);
      osc.start();
      oscs.push(osc);
    });

    masterGain.connect(ctx.destination);

    this.activeNodes.set(trackId, {
      gainNode: masterGain,
      stop: () => {
        try {
          (oscs || []).forEach((o) => {
            o.stop();
            o.disconnect();
          });
          masterGain.disconnect();
        } catch {
          // ignore
        }
      },
    });
  }

  public setTrackVolume(trackId: string, volume: number): void {
    const active = this.activeNodes.get(trackId);
    if (active && this.ctx) {
      active.gainNode.gain.setValueAtTime(Math.max(0, Math.min(1, volume * 0.5)), this.ctx.currentTime);
    }
  }

  public stopTrack(trackId: string): void {
    const active = this.activeNodes.get(trackId);
    if (active) {
      active.stop();
      this.activeNodes.delete(trackId);
    }
  }

  public stopAll(): void {
    this.activeNodes?.forEach((node) => {
      node.stop();
    });
    this.activeNodes.clear();
  }
}

export const noiseGenerator = new NoiseGenerator();
