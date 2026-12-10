/**
 * Music Box — Plucked Steel-Comb Audio Synthesizer.
 *
 * Twelve steel tines tuned to a lush D-major pentatonic / major-9th voicing
 * (D4..E6) so every pin pluck, free glissando strum, and guest 3-note chime
 * sounds warm and consonant.
 *
 * Acoustic design:
 *  - Fundamental sine + quick-decay glassy metallic overtones (2.76x & 5.4x —
 *    approximating cantilevered steel beam eigenmodes) + warm wooden-box
 *    lowpass body + soft stereo-feel delay echo.
 *  - Mechanical foley: brass clasp click, spring ratchet tick, card paper flip,
 *    and Encore warm celesta pad chord.
 *  - Respects browser gesture policies, persists mute (`vows-musicbox-muted-v1`),
 *    ducks smoothly during overlays, and optionally supports a custom couple MP3
 *    with automatic fallback to pure synthesis.
 */

const MUTE_KEY = 'vows-musicbox-muted-v1';

/** 12 graded tines (low left -> high right): D major pentatonic across 2+ octaves */
export const TINE_FREQS = [
  293.66, // 0: D4
  329.63, // 1: E4
  369.99, // 2: F#4
  440.00, // 3: A4
  493.88, // 4: B4
  587.33, // 5: D5
  659.25, // 6: E5
  739.99, // 7: F#5
  880.00, // 8: A5
  987.77, // 9: B5
  1174.66, // 10: D6
  1318.51 // 11: E6
];

export const TINE_NAMES = ['D', 'E', 'F♯', 'A', 'B', 'D′', 'E′', 'F♯′', 'A′', 'B′', 'D″', 'E″'];

/** The 5-tine composer strip maps cleanly into the warm upper-middle register */
export const COMPOSER_TINES = [5, 6, 7, 8, 9]; // D5, E5, F#5, A5, B5
export const COMPOSER_LABELS = ['D', 'E', 'F♯', 'A', 'B'];

export class BoxSynth {
  constructor(cfg = {}) {
    this.src = cfg.src || '';
    this.title = cfg.title || '';
    this.mode = cfg.mode || (this.src ? 'file' : 'synth');
    this.started = false;
    this.ducked = false;
    this.ctx = null;
    this.master = null;
    this.combBus = null;
    this.delay = null;
    this.media = null;
    this._lastRatchet = 0;

    try {
      this.muted = localStorage.getItem(MUTE_KEY) === '1';
    } catch {
      this.muted = false;
    }
  }

  get enabled() { return this.mode !== 'off'; }
  get playing() { return this.started && !this.muted; }

  level() {
    const base = 0.72;
    return this.ducked ? base * 0.36 : base;
  }

  /** Unlock WebAudio on the first user gesture (clasp click, key turn, or comb tap). */
  start() {
    if (!this.enabled) return;
    this.started = true;
    if (!this.muted) this._ensureCtx();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.muted) this._ramp(this.level(), 0.35);
    if (this.media && !this.muted && this.media.paused) {
      this.media.play().catch(() => {});
    }
  }

  toggle() {
    this.setMuted(!this.muted);
  }

  setMuted(muted) {
    this.muted = muted;
    try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch { /* ignore */ }
    if (!this.enabled || !this.started) return;
    if (muted) {
      this._ramp(0, 0.25);
      if (this.media) setTimeout(() => { if (this.muted) this.media.pause(); }, 300);
    } else {
      this._ensureCtx();
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      this._ramp(this.level(), 0.35);
      if (this.media && this.media.paused) this.media.play().catch(() => {});
    }
  }

  setDucked(ducked) {
    this.ducked = ducked;
    if (this.ctx && !this.muted && this.started) {
      this._ramp(this.level(), 0.45);
    }
  }

  _ensureCtx() {
    if (this.ctx) return true;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return false;
    const ctx = new Ctx();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    this.master = master;

    // Warm wooden-box resonant body filter + delicate room reflection delay
    const body = ctx.createBiquadFilter();
    body.type = 'lowpass';
    body.frequency.value = 5200;
    body.Q.value = 0.6;
    body.connect(master);

    const delay = ctx.createDelay(1.0);
    delay.delayTime.value = 0.27;
    const fb = ctx.createGain();
    fb.gain.value = 0.24;
    const wet = ctx.createGain();
    wet.gain.value = 0.22;
    const wetFilter = ctx.createBiquadFilter();
    wetFilter.type = 'lowpass';
    wetFilter.frequency.value = 2600;
    delay.connect(wetFilter);
    wetFilter.connect(fb);
    fb.connect(delay);
    wetFilter.connect(wet);
    wet.connect(master);

    this.combBus = body;
    this.delay = delay;

    if (this.src) {
      this.media = new Audio(this.src);
      this.media.loop = true;
      this.media.preload = 'auto';
      this.media.addEventListener('error', () => {
        this.media = null;
      }, { once: true });
      const node = ctx.createMediaElementSource(this.media);
      const mg = ctx.createGain();
      mg.gain.value = 0.32;
      node.connect(mg);
      mg.connect(master);
    }
    return true;
  }

  _ramp(value, seconds) {
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime;
    const g = this.master.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(value, t + seconds);
  }

  /**
   * Pluck one of the 12 steel tines.
   * @param {number} tineIdx 0..11
   * @param {number} velocity 0.2..1.0
   */
  pluck(tineIdx, velocity = 0.72) {
    if (this.muted || !this.enabled) return;
    if (!this.started) this.start();
    if (!this._ensureCtx()) return;
    const ctx = this.ctx;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const idx = Math.max(0, Math.min(TINE_FREQS.length - 1, tineIdx | 0));
    const freq = TINE_FREQS[idx];
    const t = ctx.currentTime;
    const v = Math.max(0.15, Math.min(1, velocity));

    // 1) Pure singing fundamental (cantilever first mode)
    const fundGain = ctx.createGain();
    fundGain.gain.setValueAtTime(0.0001, t);
    fundGain.gain.linearRampToValueAtTime(0.19 * v, t + 0.004);
    fundGain.gain.exponentialRampToValueAtTime(0.0002, t + 2.35 - idx * 0.07);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, t);
    osc1.connect(fundGain);
    fundGain.connect(this.combBus);
    fundGain.connect(this.delay);
    osc1.start(t);
    osc1.stop(t + 2.5);

    // 2) Warm octave shimmer (gives antique celesta fullness)
    const octGain = ctx.createGain();
    octGain.gain.setValueAtTime(0.0001, t);
    octGain.gain.linearRampToValueAtTime(0.055 * v, t + 0.003);
    octGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2.0, t);
    osc2.connect(octGain);
    octGain.connect(this.combBus);
    osc2.start(t);
    osc2.stop(t + 0.95);

    // 3) Metallic tine ping (inharmonic cantilever transient ~2.76x, tiny decay)
    const pingGain = ctx.createGain();
    pingGain.gain.setValueAtTime(0.0001, t);
    pingGain.gain.linearRampToValueAtTime(0.06 * v, t + 0.0018);
    pingGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);

    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(Math.min(9500, freq * 2.756), t);
    osc3.connect(pingGain);
    pingGain.connect(this.combBus);
    osc3.start(t);
    osc3.stop(t + 0.11);
  }

  /** Play a 3-note guest chime motif (values 0..4 from the composer strip) */
  playMotif(motif = [0, 2, 4], { spacing = 190, velocity = 0.85, onNote } = {}) {
    const clean = (Array.isArray(motif) && motif.length ? motif : [0, 2, 4]).slice(0, 3);
    clean.forEach((step, i) => {
      const tine = COMPOSER_TINES[Math.max(0, Math.min(4, step | 0))];
      setTimeout(() => {
        this.pluck(tine, velocity);
        onNote?.(tine, i);
      }, i * spacing);
    });
  }

  /** Mechanical brass clasp click when unlatching the box lid */
  clasp() {
    if (this.muted || !this.enabled) return;
    if (!this.started) this.start();
    if (!this._ensureCtx()) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;

    // Two crisp tiny brass impulses 45ms apart: latch release + lid spring
    for (const [off, f, dur, vol] of [[0, 1850, 0.035, 0.14], [0.055, 920, 0.06, 0.09]]) {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t + off);
      g.gain.linearRampToValueAtTime(vol, t + off + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, t + off + dur);
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t + off);
      osc.frequency.exponentialRampToValueAtTime(f * 0.55, t + off + dur);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t + off);
      osc.stop(t + off + dur + 0.02);
    }
    // Welcome shimmer arpeggio as the lid lifts
    [0, 3, 5, 7, 10].forEach((ti, i) => {
      setTimeout(() => this.pluck(ti, 0.45 + i * 0.06), 190 + i * 110);
    });
  }

  /** Crisp clockwork ratchet tick while winding the brass key */
  ratchet() {
    if (this.muted || !this.enabled || !this.started) return;
    const now = performance.now();
    if (now - this._lastRatchet < 55) return;
    this._lastRatchet = now;
    if (!this._ensureCtx()) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.085, t + 0.0015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.024);

    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = 2400 + Math.random() * 400;
    filt.Q.value = 3.2;

    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1100 + Math.random() * 140, t);
    osc.frequency.exponentialRampToValueAtTime(420, t + 0.022);
    osc.connect(filt);
    filt.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.03);
  }

  /** Delicate paper flip sound for Keepsake Prints */
  paperFlip() {
    if (this.muted || !this.enabled || !this.started || !this._ensureCtx()) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.11);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.35;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(1600, t);
    filt.frequency.exponentialRampToValueAtTime(2800, t + 0.09);
    filt.Q.value = 1.2;
    const g = ctx.createGain();
    g.gain.value = 0.25;
    src.connect(filt);
    filt.connect(g);
    g.connect(this.master);
    src.start(t);
  }

  /** Enchanted bloom chord when opening the secret brass locket (Encore Reveal) */
  encoreBloom() {
    if (this.muted || !this.enabled) return;
    if (!this.started) this.start();
    if (!this._ensureCtx()) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;

    // Cascading harp-like music-box arpeggio
    [0, 2, 3, 5, 7, 8, 10, 11].forEach((ti, i) => {
      setTimeout(() => this.pluck(ti, 0.72), i * 95);
    });

    // Warm translucent celesta pad underneath (Dmaj9)
    for (const freq of [146.83, 220.0, 293.66, 369.99, 440.0]) {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.036, t + 0.9);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 4.4);
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.connect(g);
      g.connect(this.combBus);
      osc.start(t);
      osc.stop(t + 4.6);
    }
  }

  dispose() {
    this.media?.pause();
    this.ctx?.close();
  }
}
