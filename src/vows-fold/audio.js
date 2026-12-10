/**
 * Tactile Paper, Wax & Warm Mediterranean Acoustic Engine (Web Audio API)
 * Zero external files, zero electrical hums:
 * - Brittle crimson wax crack + gentle chord opening
 * - Crisp dry cotton-linen paper fold & crease rustles
 * - Torn deckled edge lock snap + blooming nylon-guitar chord
 * - Wooden desk-slide tap & porcelain teacup clink (Matteo's desk)
 * - Antique brass compass ratchet ticks & seasonal harp glissando (Sofia's dial)
 * - Matchbox striker *fshh* ignition + ascending warm lantern bells
 * - Brass postmark stamp *thunk* + gentle harbor water plop
 */
export class FoldAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.noiseBuf = null;
    this.muted = false;
    this.lastTick = 0;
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
      this.master.gain.value = this.muted ? 0 : 0.7;
      this.master.connect(this.ctx.destination);

      // Reusable 2s warm white/pink noise for paper folds, match strikes & water splashes
      const len = this.ctx.sampleRate * 2;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      let b0 = 0, b1 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.992 * b0 + w * 0.04;
        b1 = 0.96 * b1 + w * 0.08;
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
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.7, this.ctx.currentTime, 0.04);
    }
    return this.muted;
  }

  /** Warm nylon-guitar / harp plucked harmonic tone */
  pluck(freq, delay = 0, peak = 0.05, decay = 2.0) {
    if (this.muted || !this.ensure()) return;
    const t0 = this.ctx.currentTime + delay;

    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = freq;

    const sub = this.ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.value = freq;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(3400, freq * 4.5), t0);
    filter.frequency.exponentialRampToValueAtTime(Math.max(360, freq * 1.2), t0 + decay * 0.75);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(peak, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0004, t0 + decay);

    const tg = this.ctx.createGain();
    tg.gain.value = 0.42;

    osc.connect(tg);
    tg.connect(filter);
    sub.connect(filter);
    filter.connect(g);
    g.connect(this.master);

    osc.start(t0);
    sub.start(t0);
    osc.stop(t0 + decay + 0.05);
    sub.stop(t0 + decay + 0.05);
  }

  /** Brittle sculpted wax seal crack + flying shard clicks */
  waxCrack() {
    if (this.muted || !this.ensure() || !this.noiseBuf) return;
    const now = this.ctx.currentTime;

    // Three crisp brittle fracture snaps + tiny clinking shards hitting the linen desk
    for (const [off, f, gain] of [[0, 1950, 0.28], [0.04, 2750, 0.22], [0.11, 3400, 0.12], [0.18, 2900, 0.08]]) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = f;
      bp.Q.value = 3.2;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(gain, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.05);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.master);
      src.start(now + off, Math.random() * 0.8, 0.055);
    }

    // Tender G-major-9th acoustic welcome
    [196.0, 293.66, 369.99, 440.0, 493.88].forEach((f, i) => {
      this.pluck(f, 0.14 + i * 0.075, 0.036, 2.5);
    });
  }

  /** Kinetic wind-up origami paper butterfly launch — rapid fluttering paper wings + sparkling harp! */
  butterflyFlutter() {
    if (this.muted || !this.ensure() || !this.noiseBuf) return;
    const now = this.ctx.currentTime;

    // 10 rapid decelerating soft paper wingbeats mimicking a wound rubber-band paper butterfly!
    for (let i = 0; i < 10; i++) {
      const off = i * (0.044 + i * 0.0055);
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1280 + (i % 2) * 320;
      bp.Q.value = 1.6;
      const peak = 0.085 * Math.pow(0.87, i);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(peak, now + off + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.048);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.master);
      src.start(now + off, Math.random() * 1.1, 0.055);
    }

    // Joyful ascending celesta/harp shimmer as the origami butterflies spiral up
    [392.0, 493.88, 587.33, 739.99, 880.0].forEach((f, i) => {
      this.pluck(f, 0.03 + i * 0.065, 0.034, 1.9);
    });
  }

  /** Crisp origami paper crease fold & fingernail bone-folder snap (steps 0..2) */
  origamiCrease(step = 0) {
    if (this.muted || !this.ensure() || !this.noiseBuf) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.9;
    bp.frequency.setValueAtTime(1150 + step * 260, now);
    bp.frequency.exponentialRampToValueAtTime(2450 + step * 300, now + 0.13);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.master);
    src.start(now, Math.random() * 1.0, 0.22);

    const scale = [329.63, 440.0, 587.33];
    this.pluck(scale[step % scale.length], 0.03, 0.044, 1.8);
  }

  /** Authentic dry cotton-linen paper unfold rustle */
  paperUnfold(intensity = 1) {
    if (this.muted || !this.ensure() || !this.noiseBuf) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.2;
    filter.frequency.setValueAtTime(920, now);
    filter.frequency.exponentialRampToValueAtTime(2150, now + 0.14);
    filter.frequency.exponentialRampToValueAtTime(760, now + 0.34);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.095 * intensity, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(now, Math.random() * 1.0, 0.38);
  }

  /** Torn paper edges interlocking + lush watercolor bloom chord */
  ticketSnap(side = 'matteo') {
    if (this.muted || !this.ensure()) return;
    this.paperUnfold(0.85);
    const notes = side === 'sofia'
      ? [293.66, 369.99, 440.0, 587.33, 659.25] // Dmaj9 warm terracotta
      : [261.63, 329.63, 392.0, 493.88, 587.33]; // Cmaj9 Prussian acoustic
    notes.forEach((f, i) => this.pluck(f, 0.05 + i * 0.07, 0.044, 2.4));
  }

  /** Soft wooden desk slide or ceramic treasure placement */
  deskPlace(step = 0) {
    if (this.muted || !this.ensure()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420 + step * 80, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.04);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.06);

    const scale = [329.63, 392.0, 493.88, 587.33];
    this.pluck(scale[step % scale.length], 0.02, 0.048, 1.9);
  }

  /** Subtle brass compass tick as Sofia's 4-season dial rotates */
  compassTick(seasonIdx = -1) {
    if (this.muted || !this.ensure()) return;
    const nowMs = performance.now();
    if (seasonIdx < 0 && nowMs - this.lastTick < 75) return;
    this.lastTick = nowMs;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1520, now);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.018);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.06, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.022);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.025);

    if (seasonIdx >= 0) {
      const seasonNotes = [
        [293.66, 440.0], // Autumn
        [329.63, 493.88], // Winter
        [369.99, 554.37], // Spring
        [392.0, 587.33] // Summer
      ];
      const pair = seasonNotes[seasonIdx % 4];
      this.pluck(pair[0], 0.02, 0.042, 2.0);
      this.pluck(pair[1], 0.1, 0.036, 2.2);
    }
  }

  /** Matchbox friction strike *fshhh!* */
  matchStrike() {
    if (this.muted || !this.ensure() || !this.noiseBuf) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(2600, now);
    hp.frequency.exponentialRampToValueAtTime(1100, now + 0.24);
    hp.Q.value = 1.4;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.035);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    src.connect(hp);
    hp.connect(g);
    g.connect(this.master);
    src.start(now, 0.2, 0.3);
  }

  /** Warm ascending candlelit lantern note (1..5) + grand proposal chord on 5th lantern */
  lanternLight(index) {
    if (this.muted || !this.ensure()) return;
    const notes = [329.63, 369.99, 440.0, 493.88, 587.33]; // E4 F#4 A4 B4 D5
    const f = notes[Math.min(4, Math.max(0, index))];
    this.pluck(f, 0, 0.055, 2.4);
    this.pluck(f * 1.5, 0.06, 0.026, 2.0);

    if (index >= 4) {
      // Grand sunlit proposal cadence
      [196.0, 293.66, 369.99, 493.88, 659.25].forEach((cf, i) => {
        this.pluck(cf, 0.2 + i * 0.08, 0.048, 3.2);
      });
    }
  }

  /** Antique brass postmark stamp *thunk!* + water splash for newly launched paper boat */
  postmarkStamp() {
    if (this.muted || !this.ensure()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(175, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.09);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.13);

    [392.0, 493.88, 587.33].forEach((f, i) => this.pluck(f, 0.08 + i * 0.08, 0.042, 2.0));
  }

  /** Gentle harbor ripple chime when tapping a drifting paper boat */
  waterTap() {
    if (this.muted || !this.ensure()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.06);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.055, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.09);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.1);

    this.pluck(587.33, 0.03, 0.03, 1.4);
  }
}
