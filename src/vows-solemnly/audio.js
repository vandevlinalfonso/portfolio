/**
 * Procedural Wizarding Celesta, Deluminator Clink, Ink Scratch, Pensieve Swirl & Patronus Audio Engine
 * Zero external MP3s — 100% live Web Audio synthesis tailored to No. 08 · Solemnly.
 */
export class SolemnlyAudio {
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
        b0 = 0.97 * b0 + w * 0.08;
        b1 = 0.88 * b1 + w * 0.16;
        d[i] = (b0 + b1 + w * 0.25) * 0.5;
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

  /** Eerie-warm wizarding celesta chime (classic bell-like fifth + harmonic shimmer) */
  celesta(freq, delay = 0, peak = 0.044, decay = 2.6) {
    if (this.muted || !this.ensure()) return;
    const t0 = this.ctx.currentTime + delay;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;

    const bell = this.ctx.createOscillator();
    bell.type = 'triangle';
    bell.frequency.value = freq * 2.0;
    const bg = this.ctx.createGain();
    bg.gain.value = 0.14;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(5200, freq * 5.2), t0);
    lp.frequency.exponentialRampToValueAtTime(Math.max(480, freq * 1.5), t0 + decay * 0.7);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(peak, t0 + 0.014);
    env.gain.exponentialRampToValueAtTime(0.0003, t0 + decay);

    osc.connect(lp);
    bell.connect(bg);
    bg.connect(lp);
    lp.connect(env);
    env.connect(this.master);

    osc.start(t0);
    bell.start(t0);
    osc.stop(t0 + decay + 0.06);
    bell.stop(t0 + decay + 0.06);
  }

  /** Parchment unfold / quill ink-bleed rustle */
  parchmentRustle() {
    if (this.muted || !this.ensure() || !this.noiseBuf) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(920, now);
    bp.frequency.exponentialRampToValueAtTime(2100, now + 0.18);
    bp.Q.value = 1.4;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.075, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.master);
    src.start(now, Math.random() * 0.8, 0.36);
  }

  /** Chapter I: Wand tap + Marauder's Map awakening motif (mysterious minor-major arpeggio) */
  mapAwaken() {
    this.parchmentRustle();
    [246.94, 329.63, 392.0, 369.99, 329.63, 493.88, 440.0].forEach((f, i) => {
      this.celesta(f, i * 0.11, 0.042, 2.8);
    });
  }

  /** Mischief Managed: Reverse descending fade-out spell */
  mischiefManaged() {
    this.parchmentRustle();
    [493.88, 392.0, 329.63, 246.94].forEach((f, i) => {
      this.celesta(f, i * 0.08, 0.036, 1.8);
    });
  }

  /** Chapter II: Crisp silver Deluminator flip-cap *clink* + vacuum light-whoosh! */
  deluminatorClick(step = 0) {
    if (this.muted || !this.ensure()) return;
    const now = this.ctx.currentTime;

    // Metallic lighter cap snap
    const snap = this.ctx.createOscillator();
    snap.type = 'triangle';
    snap.frequency.setValueAtTime(2400, now);
    snap.frequency.exponentialRampToValueAtTime(680, now + 0.045);
    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(0.085, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    snap.connect(sg);
    sg.connect(this.master);
    snap.start(now);
    snap.stop(now + 0.06);

    // Rising glass-chime siphon tone as flame pulls into cylinder
    const tones = [329.63, 369.99, 415.3, 493.88, 587.33];
    this.celesta(tones[step % tones.length], 0.05, 0.04, 1.9);
  }

  /** Deluminator releasing the glowing guiding heart-orb */
  deluminatorRelease() {
    [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.celesta(f, i * 0.085, 0.044, 3.4);
    });
  }

  /** Chapter III: Ethereal silvery Pensieve water-chime ripple */
  pensieveDip(idx = 0) {
    const scale = [392.0, 440.0, 523.25, 587.33, 659.25, 783.99];
    const base = scale[idx % scale.length];
    this.celesta(base, 0, 0.038, 3.0);
    this.celesta(base * 1.5, 0.09, 0.025, 2.8);
  }

  /** Chapter IV: Sorting Hat dramatic proclamation chord */
  sortingFanfare(houseId = 'gryffindor') {
    const chords = {
      gryffindor: [293.66, 369.99, 440.0, 587.33, 739.99],
      ravenclaw:  [261.63, 329.63, 392.0, 493.88, 659.25],
      hufflepuff: [261.63, 329.63, 392.0, 440.0, 523.25],
      slytherin:  [246.94, 293.66, 369.99, 493.88, 587.33]
    };
    const notes = chords[houseId] || chords.gryffindor;
    notes.forEach((f, i) => this.celesta(f, i * 0.08, 0.046, 3.2));
  }

  /** Hidden Horcrux discovered — dramatic resonant dark-to-gold chime */
  horcruxFound() {
    [220.0, 329.63, 440.0, 659.25, 880.0].forEach((f, i) => {
      this.celesta(f, i * 0.06, 0.045, 2.8);
    });
  }

  /** Golden Snitch caught! */
  snitchCatch() {
    [587.33, 739.99, 880.0, 1174.66].forEach((f, i) => {
      this.celesta(f, i * 0.055, 0.042, 2.2);
    });
  }

  /** All 7 Horcruxes found — radiant Expecto Patronum silver wave chord! */
  patronusBurst() {
    [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      this.celesta(f, i * 0.075, 0.048, 4.2);
    });
  }

  /** Subtle footstep tap / Invisibility Cloak shimmer */
  softSpell(idx = 0) {
    const scale = [392.0, 493.88, 587.33, 659.25];
    this.celesta(scale[idx % scale.length], 0, 0.028, 1.5);
  }

  /** Bubbling Polyjuice Potion transformation chime + frothy cauldron pops! */
  potionBubble(toSide = 'bea') {
    if (this.muted || !this.ensure()) return;
    const now = this.ctx.currentTime;
    // Playful rising cauldron bubble pops
    const pops = toSide === 'theo' ? [260, 320, 410, 520, 660] : [310, 390, 480, 600, 760];
    pops.forEach((base, i) => {
      const t0 = now + i * 0.055;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base, t0);
      osc.frequency.exponentialRampToValueAtTime(base * 1.9, t0 + 0.065);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0005, t0);
      g.gain.linearRampToValueAtTime(0.055, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0004, t0 + 0.08);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t0);
      osc.stop(t0 + 0.09);
    });
    // Shimmering metamorphosis chord
    const chord = toSide === 'theo' ? [293.66, 369.99, 587.33] : [329.63, 440.0, 659.25];
    chord.forEach((f, i) => this.celesta(f, 0.14 + i * 0.06, 0.036, 2.2));
  }

  /** Room of Requirement stone-wall grinding open & reshaping into a new room! */
  roomShift() {
    this.parchmentRustle();
    [220.0, 293.66, 369.99, 440.0, 554.37].forEach((f, i) => {
      this.celesta(f, i * 0.07, 0.034, 2.4);
    });
  }
}
