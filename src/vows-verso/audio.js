/**
 * Bespoke Newsprint Foley & Twilight Piano/Celesta Web Audio Engine for No. 06 · Verso
 * Zero external files, zero ominous drones:
 * - Authentic crisp archival newsprint sheet flip rustle
 * - Radiant golden-hour felt-piano & shimmer arpeggio when lifting the sheet to the sky
 * - Luminous major-9th reunion chord right as Kenji & Freya's silhouettes meet through the light
 * - Delicate crystalline glasshouse harmonic chimes for sunbeams & pressed botanicals
 */
export class VersoAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.noiseBuf = null;
    this.muted = false;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.72;
      this.master.connect(this.ctx.destination);

      const len = this.ctx.sampleRate * 2;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      let b0 = 0, b1 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.985 * b0 + w * 0.06;
        b1 = 0.92 * b1 + w * 0.14;
        d[i] = (b0 + b1 + w * 0.25) * 0.55;
      }
      return true;
    } catch {
      return false;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (!this.muted) this.ensure();
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.72, this.ctx.currentTime, 0.04);
    }
    return this.muted;
  }

  /** Warm Shinkai-inspired felt-piano / celesta bell tone */
  pianoTone(freq, delay = 0, peak = 0.048, decay = 2.6) {
    if (this.muted || !this.ensure()) return;
    const t0 = this.ctx.currentTime + delay;

    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = freq;

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = freq * 2;

    const g2 = this.ctx.createGain();
    g2.gain.value = 0.16;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(4200, freq * 5), t0);
    lp.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 1.3), t0 + decay * 0.8);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(peak, t0 + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0003, t0 + decay);

    osc1.connect(lp);
    osc2.connect(g2);
    g2.connect(lp);
    lp.connect(env);
    env.connect(this.master);

    osc1.start(t0);
    osc2.start(t0);
    osc1.stop(t0 + decay + 0.08);
    osc2.stop(t0 + decay + 0.08);
  }

  /** Crisp 3D broadsheet newsprint page flip */
  flipPaper() {
    if (this.muted || !this.ensure() || !this.noiseBuf) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(780, now);
    bp.frequency.exponentialRampToValueAtTime(2200, now + 0.16);
    bp.frequency.exponentialRampToValueAtTime(920, now + 0.34);
    bp.Q.value = 1.1;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.07);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.master);
    src.start(now, Math.random() * 0.8, 0.38);
  }

  /** Goosebump twilight reunion bloom when holding broadsheet up to the sky! */
  reunionChord() {
    if (this.muted || !this.ensure()) return;
    // Eb maj9 Shinkai-inspired luminous golden-hour arpeggio
    const notes = [233.08, 311.13, 392.0, 466.16, 587.33, 783.99];
    notes.forEach((f, i) => {
      this.pianoTone(f, i * 0.095, 0.046, 3.6);
    });
  }

  /** Sunbeam point illuminated along the backlit horizon */
  sunbeamNote(idx = 0) {
    const notes = [392.0, 466.16, 587.33];
    const f = notes[idx % notes.length];
    this.pianoTone(f, 0, 0.05, 2.5);
    this.pianoTone(f * 1.5, 0.08, 0.028, 2.2);
  }

  /** Glasshouse conservatory bloom chime */
  glassChime(idx = 0) {
    const scale = [311.13, 349.23, 392.0, 466.16, 523.25, 587.33, 698.46];
    this.pianoTone(scale[idx % scale.length], 0, 0.044, 2.4);
  }
}
