/**
 * Optional, user-initiated Web Audio API shortwave static & carrier tone synthesizer.
 * Never autoplays; only initializes when the user explicitly activates audio.
 */
class RadioAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseGain: GainNode | null = null;
  private carrierGain: GainNode | null = null;
  private carrierOsc: OscillatorNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private active = false;

  public start(signalStrength: number): boolean {
    if (this.active) return true;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.12, ctx.currentTime);
    masterGain.connect(ctx.destination);

    // Filtered white/pink-ish noise for shortwave static
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i += 1) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.04 * white) / 1.04;
      lastOut = data[i];
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(1150, ctx.currentTime);
    bandpass.Q.setValueAtTime(1.4, ctx.currentTime);

    const noiseGain = ctx.createGain();
    noiseSource.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(masterGain);
    noiseSource.start();

    // Subtle carrier tone when locked onto frequency
    const carrierOsc = ctx.createOscillator();
    carrierOsc.type = 'sine';
    carrierOsc.frequency.setValueAtTime(440, ctx.currentTime);

    const carrierGain = ctx.createGain();
    carrierOsc.connect(carrierGain);
    carrierGain.connect(masterGain);
    carrierOsc.start();

    this.ctx = ctx;
    this.noiseGain = noiseGain;
    this.carrierGain = carrierGain;
    this.carrierOsc = carrierOsc;
    this.noiseSource = noiseSource;
    this.active = true;

    this.updateSignal(signalStrength);
    return true;
  }

  public updateSignal(signalStrength: number): void {
    if (!this.active || !this.ctx || !this.noiseGain || !this.carrierGain || !this.carrierOsc) {
      return;
    }
    const clamped = Math.max(0, Math.min(100, signalStrength)) / 100;
    const now = this.ctx.currentTime;

    // More static when off-frequency, clearer carrier when locked
    const staticLevel = Math.max(0.06, 0.45 * (1 - clamped * 0.85));
    const toneLevel = clamped > 0.65 ? (clamped - 0.65) * 0.28 : 0.01;
    const toneFreq = 420 + clamped * 110;

    this.noiseGain.gain.setTargetAtTime(staticLevel, now, 0.08);
    this.carrierGain.gain.setTargetAtTime(toneLevel, now, 0.08);
    this.carrierOsc.frequency.setTargetAtTime(toneFreq, now, 0.08);
  }

  public stop(): void {
    if (!this.active) return;
    try {
      this.noiseSource?.stop();
      this.carrierOsc?.stop();
      void this.ctx?.close();
    } catch {
      // Ignore already-stopped nodes
    } finally {
      this.ctx = null;
      this.noiseGain = null;
      this.carrierGain = null;
      this.carrierOsc = null;
      this.noiseSource = null;
      this.active = false;
    }
  }
}

export const radioAudio = new RadioAudioEngine();
