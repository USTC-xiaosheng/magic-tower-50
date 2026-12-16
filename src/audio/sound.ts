/**
 * Zero-dependency Web Audio API retro chiptune sound & ambient dungeon BGM engine.
 * Synthesizes crisp 8-bit/16-bit RPG sound effects with soft envelopes.
 */

type WaveType = OscillatorType;

class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;
  private bgmEnabled = false;
  private bgmTimer: number | null = null;
  private bgmStep = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  isSfxEnabled(): boolean {
    return this.sfxEnabled;
  }

  isBgmEnabled(): boolean {
    return this.bgmEnabled;
  }

  toggleSfx(): boolean {
    this.sfxEnabled = !this.sfxEnabled;
    if (this.sfxEnabled) {
      this.playTone(523.25, 0.06, 'triangle', 0.08);
    }
    return this.sfxEnabled;
  }

  toggleBgm(): boolean {
    this.bgmEnabled = !this.bgmEnabled;
    if (this.bgmEnabled) {
      this.startBgm();
    } else {
      this.stopBgm();
    }
    return this.bgmEnabled;
  }

  private playTone(
    freq: number,
    duration: number,
    type: WaveType = 'square',
    volume = 0.08,
    delay = 0,
    endFreq?: number,
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playNoise(duration: number, volume = 0.06, delay = 0): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    src.start(now);
    src.stop(now + duration + 0.02);
  }

  playStep(): void {
    if (!this.sfxEnabled) return;
    this.playTone(135, 0.035, 'triangle', 0.045, 0, 95);
  }

  playBlocked(): void {
    if (!this.sfxEnabled) return;
    this.playTone(150, 0.08, 'sawtooth', 0.06, 0, 105);
    this.playTone(110, 0.09, 'sawtooth', 0.05, 0.06, 85);
  }

  playPickupKey(): void {
    if (!this.sfxEnabled) return;
    this.playTone(880, 0.07, 'triangle', 0.09, 0);
    this.playTone(1318.5, 0.11, 'triangle', 0.09, 0.055);
  }

  playPickupGem(): void {
    if (!this.sfxEnabled) return;
    this.playTone(659.25, 0.06, 'sine', 0.09, 0);
    this.playTone(987.77, 0.07, 'sine', 0.09, 0.05);
    this.playTone(1318.5, 0.14, 'triangle', 0.1, 0.1);
  }

  playPotion(): void {
    if (!this.sfxEnabled) return;
    this.playTone(440, 0.07, 'sine', 0.08, 0, 587.33);
    this.playTone(587.33, 0.12, 'sine', 0.09, 0.06, 880);
  }

  playDoor(): void {
    if (!this.sfxEnabled) return;
    this.playTone(320, 0.06, 'square', 0.06, 0, 480);
    this.playNoise(0.11, 0.05, 0.04);
    this.playTone(520, 0.09, 'triangle', 0.07, 0.08, 280);
  }

  playWallBreak(): void {
    if (!this.sfxEnabled) return;
    this.playNoise(0.22, 0.11, 0);
    this.playTone(160, 0.18, 'sawtooth', 0.08, 0, 55);
    this.playTone(440, 0.12, 'triangle', 0.06, 0.12, 660);
  }

  playCombat(heavy: boolean): void {
    if (!this.sfxEnabled) return;
    this.playNoise(0.08, heavy ? 0.11 : 0.07, 0);
    this.playTone(heavy ? 240 : 340, 0.08, 'sawtooth', 0.08, 0, 90);
    this.playTone(heavy ? 180 : 280, 0.09, 'square', 0.07, 0.065, 110);
    this.playTone(523.25, 0.09, 'triangle', 0.065, 0.13);
  }

  playStairs(): void {
    if (!this.sfxEnabled) return;
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((n, i) => {
      this.playTone(n, 0.07, 'triangle', 0.075, i * 0.045);
    });
  }

  playShopBuy(): void {
    if (!this.sfxEnabled) return;
    this.playTone(523.25, 0.07, 'square', 0.06, 0);
    this.playTone(659.25, 0.07, 'square', 0.06, 0.06);
    this.playTone(1046.5, 0.15, 'triangle', 0.09, 0.12);
  }

  playFanfare(): void {
    if (!this.sfxEnabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, i === notes.length - 1 ? 0.3 : 0.1, 'triangle', 0.1, i * 0.085);
    });
  }

  playAmbush(): void {
    if (!this.sfxEnabled) return;
    this.playTone(220, 0.16, 'sawtooth', 0.09, 0, 146.83);
    this.playTone(146.83, 0.24, 'sawtooth', 0.09, 0.15, 98);
    this.playNoise(0.2, 0.08, 0.05);
  }

  playUndo(): void {
    if (!this.sfxEnabled) return;
    this.playTone(480, 0.06, 'triangle', 0.06, 0, 320);
  }

  private startBgm(): void {
    this.stopBgm();
    // Classic mysterious minor-key dungeon arpeggio (D minor / A minor motif)
    const melody = [
      293.66, 349.23, 440.0, 523.25, 440.0, 349.23, 329.63, 293.66,
      261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 293.66, 261.63,
      220.0, 293.66, 349.23, 440.0, 392.0, 349.23, 329.63, 293.66,
      220.0, 261.63, 329.63, 392.0, 349.23, 329.63, 293.66, 0,
    ];
    const bass = [146.83, 130.81, 110.0, 110.0];

    this.bgmStep = 0;
    this.bgmTimer = window.setInterval(() => {
      if (!this.bgmEnabled) return;
      const idx = this.bgmStep % melody.length;
      const note = melody[idx];
      if (note > 0) {
        this.playTone(note, 0.22, 'triangle', 0.028, 0);
      }
      if (idx % 8 === 0) {
        const b = bass[Math.floor(idx / 8) % bass.length];
        this.playTone(b, 0.65, 'sine', 0.032, 0);
      }
      this.bgmStep += 1;
    }, 260);
  }

  private stopBgm(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}

export const sound = new SoundEngine();
