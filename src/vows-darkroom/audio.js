/**
 * Romantic Analog Atelier Sound Engine (Web Audio API — zero external assets)
 * Warm, intimate, wedding-appropriate acoustics (zero horror hum / zero electrical drone):
 * - Brass pull-chain snap + warm felt-piano / harp D-major-9th bloom
 * - Whisper-soft intermittent ambient harmonic breath (never a continuous buzz)
 * - Silky liquid developer swish with gentle warm water resonance
 * - Antique brass-and-glass magnifying glass pickup / set-down clink
 * - Delicate celesta sparkle when uncovering a hidden loupe note
 * - Soft cotton-paper rustle for desk cards & packets
 * - Warm brass desk lamp switch, enlarger leaf shutter, and wooden clothespin snap
 */
const WARM_NOTES = [293.66, 329.63, 369.99, 440.0, 493.88, 554.37, 587.33]; // D major 9th

export class DarkroomAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.noiseBuf = null;
    this.muted = false;
    this.started = false;
    this.lastSwish = 0;
    this.breathTimer = 0;
    this.breathStep = 0;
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
      this.master.gain.value = this.muted ? 0 : 0.68;
      this.master.connect(this.ctx.destination);

      // Soft pink-tinted buffer for silky water wash and cotton-paper rustle
      const len = this.ctx.sampleRate * 2;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.950 * b2 + w * 0.048;
        data[i] = (b0 + b1 + b2 + w * 0.1) * 0.55;
      }

      this.started = true;
      return true;
    } catch {
      return false;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (!this.muted) this.ensure();
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.68, this.ctx.currentTime, 0.05);
    }
    return this.muted;
  }

  /** Internal helper: plays one warm felt-piano / acoustic harp tone with soft lowpass tail */
  playFeltNote(freq, delay = 0, peak = 0.042, decay = 2.4) {
    if (this.muted || !this.ctx || !this.master) return;
    const t0 = this.ctx.currentTime + delay;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;

    const overtone = this.ctx.createOscillator();
    overtone.type = 'triangle';
    overtone.frequency.value = freq * 2;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(2800, freq * 3.4), t0);
    filter.frequency.exponentialRampToValueAtTime(Math.max(320, freq * 1.15), t0 + decay * 0.8);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(peak, t0 + 0.035);
    g.gain.exponentialRampToValueAtTime(0.0004, t0 + decay);

    const og = this.ctx.createGain();
    og.gain.value = 0.16;

    osc.connect(filter);
    overtone.connect(og);
    og.connect(filter);
    filter.connect(g);
    g.connect(this.master);

    osc.start(t0);
    overtone.start(t0);
    osc.stop(t0 + decay + 0.05);
    overtone.stop(t0 + decay + 0.05);
  }

  /** Gentle, infrequent warm acoustic breath (replaces electrical hum — zero buzzing!) */
  startRoomAmbience() {
    if (!this.ensure() || this.breathTimer) return;
    const phrases = [
      [293.66, 440.0],
      [369.99, 554.37],
      [329.63, 493.88],
      [293.66, 369.99]
    ];
    this.breathTimer = window.setInterval(() => {
      if (this.muted || document.hidden || !this.ctx || this.ctx.state !== 'running') return;
      const pair = phrases[this.breathStep % phrases.length];
      this.breathStep += 1;
      this.playFeltNote(pair[0], 0, 0.016, 3.6);
      this.playFeltNote(pair[1], 0.42, 0.013, 3.2);
    }, 9200);
  }

  /** Brass pull-chain snap + welcoming romantic felt-harp D-major-9th bloom */
  pullChainClick() {
    if (this.muted || !this.ensure()) return;
    const now = this.ctx.currentTime;

    for (const [offset, freq, dur] of [[0, 1380, 0.03], [0.05, 1860, 0.042]]) {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + offset);
      osc.frequency.exponentialRampToValueAtTime(310, now + offset + dur);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.14, now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);

      osc.connect(g);
      g.connect(this.master);
      osc.start(now + offset);
      osc.stop(now + offset + dur + 0.01);
    }

    // Warm wedding welcome arpeggio (D3 · A3 · E4 · F#4 · A4)
    const bloom = [146.83, 220.0, 329.63, 369.99, 440.0];
    bloom.forEach((f, idx) => {
      this.playFeltNote(f, 0.1 + idx * 0.085, 0.036 - idx * 0.003, 2.8);
    });
    this.startRoomAmbience();
  }

  /** Brass atelier desk lamp toggle + soft luminous harmonic shift */
  lampSwitch(bright) {
    if (this.muted || !this.ensure()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(bright ? 1120 : 760, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.026);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.12, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.04);

    if (bright) {
      this.playFeltNote(440.0, 0.03, 0.026, 1.5);
      this.playFeltNote(554.37, 0.09, 0.022, 1.6);
    } else {
      this.playFeltNote(369.99, 0.03, 0.024, 1.5);
      this.playFeltNote(293.66, 0.09, 0.022, 1.6);
    }
  }

  /** Silky warm liquid wash when agitating the developer bath */
  liquidSwish(intensity = 0.5) {
    if (this.muted || !this.ensure() || !this.noiseBuf) return;
    const nowMs = performance.now();
    if (nowMs - this.lastSwish < 145) return;
    this.lastSwish = nowMs;

    const now = this.ctx.currentTime;
    const clamped = Math.max(0.15, Math.min(1, intensity));
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.8;
    filter.frequency.setValueAtTime(480 + clamped * 420, now);
    filter.frequency.exponentialRampToValueAtTime(290 + clamped * 160, now + 0.24);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.048 * clamped, now + 0.045);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(now, Math.random() * 1.2, 0.3);

    // Occasional soft crystalline droplet harmonic so swirling feels serene and enchanted
    if (Math.random() < 0.26) {
      const f = WARM_NOTES[Math.floor(Math.random() * WARM_NOTES.length)] * 1.5;
      this.playFeltNote(f, 0.02, 0.011 * clamped, 0.9);
    }
  }

  /** Antique brass & glass magnifying glass lift / set-down clink */
  loupePickup(pickingUp = true) {
    if (this.muted || !this.ensure()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pickingUp ? 1320 : 880, now);
    osc.frequency.exponentialRampToValueAtTime(pickingUp ? 1680 : 520, now + 0.055);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.065, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.08);

    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.09);

    if (pickingUp) {
      this.playFeltNote(587.33, 0.03, 0.022, 0.9);
    }
  }

  /** Soft sparkle when the magnifying glass uncovers a hidden handwritten note */
  noteDiscovered() {
    if (this.muted || !this.ensure()) return;
    this.playFeltNote(659.25, 0, 0.03, 1.1);
    this.playFeltNote(880.0, 0.075, 0.026, 1.3);
  }

  /** Delicate dry cotton-paper rustle when lifting a desk card or envelope */
  paperRustle() {
    if (this.muted || !this.ensure() || !this.noiseBuf) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1400;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.042, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(now, Math.random() * 1.1, 0.18);
  }

  /** Gentle mechanical exposure timer tick inside the Enlarger Studio */
  timerTick(accent = false) {
    if (this.muted || !this.ensure()) return;
    this.playFeltNote(accent ? 880 : 659.25, 0, accent ? 0.045 : 0.024, 0.32);
  }

  /** Lush resolved wedding harp chord when a photograph finishes developing */
  printFixedChime() {
    if (this.muted || !this.ensure()) return;
    const chord = [293.66, 369.99, 440.0, 659.25];
    chord.forEach((f, idx) => {
      this.playFeltNote(f, idx * 0.075, 0.036, 1.9);
    });
  }

  /** Soft vintage leaf-shutter click + warm glow chord on photogram exposure */
  enlargerFlash() {
    if (this.muted || !this.ensure()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(78, now + 0.09);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.13);

    this.playFeltNote(440.0, 0.06, 0.03, 1.4);
    this.playFeltNote(554.37, 0.13, 0.026, 1.5);
  }

  /** Dry wooden clothespin snap + ascending celebratory note when clipping a guest photogram */
  clothespinSnap() {
    if (this.muted || !this.ensure()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(860, now);
    osc.frequency.exponentialRampToValueAtTime(230, now + 0.035);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.13, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.042);

    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.05);

    this.playFeltNote(440.0, 0.04, 0.028, 1.2);
    this.playFeltNote(587.33, 0.12, 0.03, 1.5);
  }
}
