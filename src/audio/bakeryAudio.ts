/**
 * Procedural Web Audio Engine for Day 15 - The Little Midnight Bakery.
 * Synthesizes gentle midnight music-box / harp chords, soft hearth crackle ambience,
 * and tailored interaction SFX with independent Music ON/OFF and Sound ON/OFF toggles.
 * Never auto-plays before an explicit user interaction.
 */
class MidnightBakeryAudio {
  private ctx: AudioContext | null = null;
  private musicMaster: GainNode | null = null;
  private sfxMaster: GainNode | null = null;
  private ambienceGain: GainNode | null = null;
  private musicTimer: number | null = null;
  private crackleTimer: number | null = null;
  private noteIndex = 0;

  private initialized = false;
  private musicEnabled = true;
  private soundEnabled = true;

  // Warm Fmaj7 / Cmaj9 / Dm7 midnight lullaby notes (Hz)
  private readonly melody = [
    349.23, 440.0, 523.25, 659.25, 587.33, 523.25, 440.0, 392.0,
    349.23, 440.0, 523.25, 783.99, 698.46, 659.25, 523.25, 440.0,
  ];

  public unlock(): void {
    if (this.initialized) {
      if (this.ctx?.state === "suspended") {
        void this.ctx.resume();
      }
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();

    this.musicMaster = this.ctx.createGain();
    this.musicMaster.gain.value = this.musicEnabled ? 0.24 : 0;
    this.musicMaster.connect(this.ctx.destination);

    this.sfxMaster = this.ctx.createGain();
    this.sfxMaster.gain.value = this.soundEnabled ? 0.45 : 0;
    this.sfxMaster.connect(this.ctx.destination);

    this.ambienceGain = this.ctx.createGain();
    this.ambienceGain.gain.value = 0.22;
    this.ambienceGain.connect(this.musicMaster);

    // Cozy warm pad (F3, C4, A4)
    [174.61, 261.63, 440.0].forEach((freq, idx) => {
      if (!this.ctx || !this.ambienceGain) return;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = idx === 1 ? "triangle" : "sine";
      osc.frequency.value = freq;
      filter.type = "lowpass";
      filter.frequency.value = 460;
      g.gain.value = 0.08 / (idx + 1);
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.ambienceGain);
      osc.start();
    });

    this.initialized = true;
    this.startMusicLoop();
    this.startAmbienceCrackles();
  }

  private startMusicLoop(): void {
    if (this.musicTimer !== null) window.clearInterval(this.musicTimer);
    this.musicTimer = window.setInterval(() => {
      if (!this.ctx || !this.musicMaster || !this.musicEnabled) return;
      if (this.ctx.state !== "running") return;

      const freq = this.melody[this.noteIndex % this.melody.length];
      this.noteIndex += 1;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const overtone = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      overtone.type = "triangle";
      overtone.frequency.setValueAtTime(freq * 2, now);

      const overGain = this.ctx.createGain();
      overGain.gain.value = 0.14;

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.16, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

      osc.connect(gain);
      overtone.connect(overGain);
      overGain.connect(gain);
      gain.connect(this.musicMaster);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + 1.2);
      overtone.stop(now + 1.2);
    }, 680);
  }

  private startAmbienceCrackles(): void {
    if (this.crackleTimer !== null) window.clearInterval(this.crackleTimer);
    this.crackleTimer = window.setInterval(() => {
      if (!this.ctx || !this.sfxMaster || !this.soundEnabled) return;
      if (this.ctx.state !== "running" || Math.random() > 0.45) return;

      const now = this.ctx.currentTime;
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.04);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
      }

      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 900 + Math.random() * 1400;
      const gain = this.ctx.createGain();
      gain.gain.value = 0.04;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxMaster);
      src.start(now);
    }, 520);
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (!this.ctx || !this.musicMaster) return;
    const now = this.ctx.currentTime;
    this.musicMaster.gain.cancelScheduledValues(now);
    this.musicMaster.gain.linearRampToValueAtTime(enabled ? 0.24 : 0, now + 0.18);
  }

  public setSoundEnabled(enabled: boolean): void {
    this.soundEnabled = enabled;
    if (!this.ctx || !this.sfxMaster) return;
    const now = this.ctx.currentTime;
    this.sfxMaster.gain.cancelScheduledValues(now);
    this.sfxMaster.gain.linearRampToValueAtTime(enabled ? 0.45 : 0, now + 0.12);
  }

  private playTone(
    freq: number,
    duration = 0.35,
    type: OscillatorType = "sine",
    gainPeak = 0.2,
    delay = 0
  ): void {
    if (!this.ctx || !this.sfxMaster || !this.soundEnabled) return;
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    const start = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(this.sfxMaster);
    osc.start(start);
    osc.stop(start + duration + 0.03);
  }

  public playDoorOpen(): void {
    this.unlock();
    // Warm shopkeeper brass bell + wooden latch sweep
    this.playTone(783.99, 0.5, "triangle", 0.22, 0.05);
    this.playTone(1046.5, 0.65, "sine", 0.24, 0.14);
    this.playTone(1318.51, 0.8, "sine", 0.18, 0.24);
  }

  public playIngredientSelect(): void {
    this.unlock();
    this.playTone(587.33, 0.22, "sine", 0.18, 0);
    this.playTone(880.0, 0.28, "triangle", 0.15, 0.06);
  }

  public playIngredientAdded(stepCount: number): void {
    this.unlock();
    const scale = [523.25, 587.33, 659.25, 783.99, 1046.5];
    const base = scale[Math.min(stepCount - 1, scale.length - 1)] ?? 659.25;
    this.playTone(base, 0.36, "sine", 0.24, 0);
    this.playTone(base * 1.25, 0.45, "triangle", 0.18, 0.08);
    this.playTone(base * 1.5, 0.55, "sine", 0.15, 0.16);
  }

  public playMixStir(): void {
    this.unlock();
    if (!this.ctx || !this.sfxMaster || !this.soundEnabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.18);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.34);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
    osc.connect(gain);
    gain.connect(this.sfxMaster);
    osc.start(now);
    osc.stop(now + 0.38);

    this.playTone(880, 0.25, "sine", 0.1, 0.1);
  }

  public playOvenOpen(): void {
    this.unlock();
    this.playTone(220, 0.25, "triangle", 0.2, 0);
    this.playTone(329.63, 0.35, "sine", 0.16, 0.08);
  }

  public playOvenDing(): void {
    this.unlock();
    this.playTone(1046.5, 0.9, "sine", 0.28, 0);
    this.playTone(1567.98, 1.1, "triangle", 0.2, 0.08);
  }

  public playCelebration(): void {
    this.unlock();
    [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((freq, i) => {
      this.playTone(freq, 0.85, i % 2 === 0 ? "sine" : "triangle", 0.22, i * 0.09);
    });
  }

  public dispose(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.crackleTimer !== null) {
      window.clearInterval(this.crackleTimer);
      this.crackleTimer = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.initialized = false;
  }
}

export const bakeryAudio = new MidnightBakeryAudio();
