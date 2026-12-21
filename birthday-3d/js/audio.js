// Romantic F-major / D-minor music box ballad progression (in Hz)
const MUSIC_BOX_SEQUENCE = [
  // Measure 1: Fmaj7
  { note: 698.46, bass: 174.61, pad: [261.63, 329.63, 440.0] }, // F5
  { note: 880.0, bass: 0 }, // A5
  { note: 1046.5, bass: 0 }, // C6
  { note: 659.25, bass: 0 }, // E5
  { note: 880.0, bass: 0 }, // A5
  { note: 783.99, bass: 0 }, // G5
  // Measure 2: Dm7
  { note: 587.33, bass: 146.83, pad: [220.0, 261.63, 349.23] }, // D5
  { note: 698.46, bass: 0 }, // F5
  { note: 880.0, bass: 0 }, // A5
  { note: 1046.5, bass: 0 }, // C6
  { note: 880.0, bass: 0 }, // A5
  { note: 698.46, bass: 0 }, // F5
  // Measure 3: Bbmaj7
  { note: 587.33, bass: 233.08, pad: [233.08, 293.66, 440.0] }, // D5
  { note: 783.99, bass: 0 }, // G5
  { note: 880.0, bass: 0 }, // A5
  { note: 932.33, bass: 0 }, // Bb5
  { note: 880.0, bass: 0 }, // A5
  { note: 698.46, bass: 0 }, // F5
  // Measure 4: C7sus4 -> C7
  { note: 659.25, bass: 196.0, pad: [261.63, 349.23, 392.0] }, // E5
  { note: 783.99, bass: 0 }, // G5
  { note: 1046.5, bass: 0 }, // C6
  { note: 932.33, bass: 0 }, // Bb5
  { note: 783.99, bass: 0 }, // G5
  { note: 659.25, bass: 0 }, // E5
];

export class AudioController {
  constructor(src = './assets/hbd.mp3', initialMode = 'musicbox') {
    this.audio = new Audio(src);
    this.audio.loop = true;
    this.audio.preload = 'auto';
    this.audio.volume = 0;

    this.voiceAudio = new Audio();
    this.voiceAudio.preload = 'auto';
    this.voiceSource = '';
    this.voicePlaying = false;
    this.onVoiceStateChange = null;

    this.voiceAudio.addEventListener('ended', () => {
      this.voicePlaying = false;
      this._restoreFromDuck();
      this.onVoiceStateChange?.(false);
    });
    this.voiceAudio.addEventListener('pause', () => {
      if (this.voicePlaying) {
        this.voicePlaying = false;
        this._restoreFromDuck();
        this.onVoiceStateChange?.(false);
      }
    });

    this.mode = initialMode === 'mp3' ? 'mp3' : 'musicbox';
    this.muted = false;
    this.musicStarted = false;
    this.softened = false;
    this.ducked = false;
    this.ctx = null;
    this.fadeRaf = null;
    this.targetVolume = 0.62;

    this.boxTimer = null;
    this.boxStep = 0;
    this.boxGain = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.boxGain = this.ctx.createGain();
        this.boxGain.gain.value = 0.0;
        this.boxGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  getMode() {
    return this.mode;
  }

  setMode(mode) {
    const next = mode === 'mp3' ? 'mp3' : 'musicbox';
    if (next === this.mode) return this.mode;
    this.mode = next;

    if (this.musicStarted && !this.muted) {
      if (next === 'musicbox') {
        this.fadeTo(0, 380, () => this.audio.pause());
        this._startMusicBox();
      } else {
        this._stopMusicBox();
        this.audio.play().catch(() => {});
        this.fadeTo(this._effectiveMp3Volume(), 700);
      }
    }
    return this.mode;
  }

  toggleMode() {
    return this.setMode(this.mode === 'musicbox' ? 'mp3' : 'musicbox');
  }

  _effectiveMp3Volume() {
    if (this.muted) return 0;
    if (this.ducked) return this.targetVolume * 0.16;
    if (this.softened) return this.targetVolume * 0.58;
    return this.targetVolume;
  }

  _effectiveBoxGain() {
    if (this.muted) return 0;
    if (this.ducked) return 0.16;
    if (this.softened) return 0.65;
    return 0.92;
  }

  setSoftened(soft) {
    this.softened = Boolean(soft);
    if (!this.musicStarted || this.muted) return;
    if (this.mode === 'mp3') {
      this.fadeTo(this._effectiveMp3Volume(), 700);
    } else if (this.boxGain && this.ctx) {
      this.boxGain.gain.setTargetAtTime(this._effectiveBoxGain(), this.ctx.currentTime, 0.25);
    }
  }

  async playMusic() {
    this.ensureContext();
    this.musicStarted = true;
    if (this.muted) return;

    if (this.mode === 'musicbox') {
      this._startMusicBox();
    } else {
      this._stopMusicBox();
      try {
        await this.audio.play();
        this.fadeTo(this._effectiveMp3Volume(), 1200);
      } catch {
        // Fallback gently to music box if MP3 cannot autoplay
        this._startMusicBox();
      }
    }
  }

  pauseMusic() {
    this.musicStarted = false;
    this._stopMusicBox();
    this.fadeTo(0, 420, () => {
      this.audio.pause();
    });
  }

  _startMusicBox() {
    const ctx = this.ensureContext();
    if (!ctx || !this.boxGain) return;

    if (this.boxTimer) {
      clearInterval(this.boxTimer);
      this.boxTimer = null;
    }

    this.boxGain.gain.cancelScheduledValues(ctx.currentTime);
    this.boxGain.gain.setTargetAtTime(this._effectiveBoxGain(), ctx.currentTime, 0.35);

    const playStep = () => {
      if (!this.ctx || !this.boxGain || this.muted || this.mode !== 'musicbox') return;
      const item = MUSIC_BOX_SEQUENCE[this.boxStep % MUSIC_BOX_SEQUENCE.length];
      const now = this.ctx.currentTime;

      // Delicate music-box bell note
      const osc = this.ctx.createOscillator();
      const harmonic = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(item.note, now);
      harmonic.type = 'triangle';
      harmonic.frequency.setValueAtTime(item.note * 2, now);

      const hGain = this.ctx.createGain();
      hGain.gain.setValueAtTime(0.14, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.095, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

      osc.connect(gain);
      harmonic.connect(hGain);
      hGain.connect(gain);
      gain.connect(this.boxGain);

      osc.start(now);
      harmonic.start(now);
      osc.stop(now + 1.5);
      harmonic.stop(now + 1.5);

      // Soft warm bass note
      if (item.bass) {
        const bOsc = this.ctx.createOscillator();
        const bGain = this.ctx.createGain();
        bOsc.type = 'sine';
        bOsc.frequency.setValueAtTime(item.bass, now);
        bGain.gain.setValueAtTime(0.0001, now);
        bGain.gain.exponentialRampToValueAtTime(0.075, now + 0.08);
        bGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
        bOsc.connect(bGain);
        bGain.connect(this.boxGain);
        bOsc.start(now);
        bOsc.stop(now + 2.5);
      }

      // Lush dreamy chord pad on measure downbeat
      if (item.pad) {
        item.pad.forEach((pFreq) => {
          const pOsc = this.ctx.createOscillator();
          const pGain = this.ctx.createGain();
          pOsc.type = 'sine';
          pOsc.frequency.setValueAtTime(pFreq, now);
          pGain.gain.setValueAtTime(0.0001, now);
          pGain.gain.linearRampToValueAtTime(0.022, now + 0.45);
          pGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.75);
          pOsc.connect(pGain);
          pGain.connect(this.boxGain);
          pOsc.start(now);
          pOsc.stop(now + 2.85);
        });
      }

      this.boxStep++;
    };

    playStep();
    this.boxTimer = setInterval(playStep, 430);
  }

  _stopMusicBox() {
    if (this.boxTimer) {
      clearInterval(this.boxTimer);
      this.boxTimer = null;
    }
    if (this.boxGain && this.ctx) {
      this.boxGain.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.16);
    }
  }

  fadeTo(target, duration = 1000, onDone = null) {
    if (this.fadeRaf) {
      cancelAnimationFrame(this.fadeRaf);
      this.fadeRaf = null;
    }

    const startVol = this.audio.volume;
    const startTime = performance.now();

    const step = (now) => {
      const t = Math.min(1, (now - startTime) / Math.max(1, duration));
      const eased = 1 - Math.pow(1 - t, 3);
      this.audio.volume = Math.max(0, Math.min(1, startVol + (target - startVol) * eased));

      if (t < 1) {
        this.fadeRaf = requestAnimationFrame(step);
      } else {
        this.fadeRaf = null;
        if (onDone) onDone();
      }
    };

    this.fadeRaf = requestAnimationFrame(step);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      this.fadeTo(0, 260);
      this._stopMusicBox();
    } else if (this.musicStarted) {
      if (this.mode === 'musicbox') {
        this._startMusicBox();
      } else {
        this.audio.play().catch(() => {});
        this.fadeTo(this._effectiveMp3Volume(), 500);
      }
    }
    return this.muted;
  }

  isMuted() {
    return this.muted;
  }

  // --- Voice message recording playback ---
  setVoiceSource(src) {
    const cleaned = typeof src === 'string' ? src.trim() : '';
    if (cleaned === this.voiceSource) return;
    this.stopVoice();
    this.voiceSource = cleaned;
    if (cleaned) {
      this.voiceAudio.src = cleaned;
    } else {
      this.voiceAudio.removeAttribute('src');
    }
  }

  hasVoice() {
    return Boolean(this.voiceSource);
  }

  _duckForVoice() {
    this.ducked = true;
    if (this.mode === 'mp3') {
      this.fadeTo(this._effectiveMp3Volume(), 300);
    } else if (this.boxGain && this.ctx) {
      this.boxGain.gain.setTargetAtTime(this._effectiveBoxGain(), this.ctx.currentTime, 0.15);
    }
  }

  _restoreFromDuck() {
    this.ducked = false;
    if (!this.musicStarted || this.muted) return;
    if (this.mode === 'mp3') {
      this.fadeTo(this._effectiveMp3Volume(), 550);
    } else if (this.boxGain && this.ctx) {
      this.boxGain.gain.setTargetAtTime(this._effectiveBoxGain(), this.ctx.currentTime, 0.25);
    }
  }

  async toggleVoice() {
    if (!this.hasVoice()) return false;
    if (this.voicePlaying) {
      this.stopVoice();
      return false;
    }
    try {
      this.ensureContext();
      this._duckForVoice();
      await this.voiceAudio.play();
      this.voicePlaying = true;
      this.onVoiceStateChange?.(true);
      return true;
    } catch {
      this._restoreFromDuck();
      this.voicePlaying = false;
      this.onVoiceStateChange?.(false);
      return false;
    }
  }

  stopVoice() {
    if (!this.voiceAudio.paused) {
      this.voiceAudio.pause();
    }
    this.voiceAudio.currentTime = 0;
    if (this.voicePlaying) {
      this.voicePlaying = false;
      this._restoreFromDuck();
      this.onVoiceStateChange?.(false);
    }
  }

  // --- Micro SFX ---
  playChime(pitchMultiplier = 1.0) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq * pitchMultiplier, now + idx * 0.045);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.045);
      gain.gain.exponentialRampToValueAtTime(0.055 / (idx * 0.4 + 1), now + idx * 0.045 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.045 + 0.55);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.045);
      osc.stop(now + idx * 0.045 + 0.6);
    });
  }

  playLanternRelease() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const harp = [349.23, 440.0, 523.25, 659.25, 698.46, 880.0, 1046.5];
    harp.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.065);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.065);
      gain.gain.exponentialRampToValueAtTime(0.048, now + idx * 0.065 + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.065 + 1.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.065);
      osc.stop(now + idx * 0.065 + 1.15);
    });
  }

  playWaxSealOpen() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Soft paper crack/rustle
    const size = Math.floor(ctx.sampleRate * 0.14);
    const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < size; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / size, 2.2);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1850;
    filter.Q.value = 1.1;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.09, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    // Warm shimmer chord
    [523.25, 659.25, 783.99, 987.77].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + 0.08 + i * 0.055);
      gain.gain.setValueAtTime(0.0001, now + 0.08 + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.11 + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95 + i * 0.055);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + 0.08 + i * 0.055);
      osc.stop(now + 1.0 + i * 0.055);
    });
  }

  playFlameIgnite() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.16);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(3200, now + 0.12);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.055, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);

    const sparkle = ctx.createOscillator();
    const sGain = ctx.createGain();
    sparkle.type = 'sine';
    sparkle.frequency.setValueAtTime(880 + Math.random() * 440, now);
    sparkle.frequency.exponentialRampToValueAtTime(1760 + Math.random() * 300, now + 0.18);
    sGain.gain.setValueAtTime(0.0001, now);
    sGain.gain.exponentialRampToValueAtTime(0.03, now + 0.02);
    sGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    sparkle.connect(sGain);
    sGain.connect(ctx.destination);
    sparkle.start(now);
    sparkle.stop(now + 0.24);
  }

  playBlowOut() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = 0.65;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1800, now);
    filter.frequency.exponentialRampToValueAtTime(340, now + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  playFireworkPop() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140 + Math.random() * 50, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.22);
    oGain.gain.setValueAtTime(0.08, now);
    oGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
    osc.connect(oGain);
    oGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.28);

    const duration = 0.28;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.8);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1100;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.05, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
  }
}
