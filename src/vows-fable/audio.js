/**
 * Cinematic Storybook Celesta, Harp & Pop-Up Paper Foley Engine for No. 07 · Fable
 * Includes a gentle generative waltz/lullaby film score that shifts organically
 * from enchanted moonlit Lydian celesta (fairy-tale chapters) into warm candlelit
 * major-9th harp/music-box chords the moment real life enters the diorama!
 */
export class FableAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.noiseBuf = null;
    this.muted = false;
    this.scoreTimer = null;
    this.scoreStep = 0;
    this.scoreWarmth = 0;
    this.scoreRunning = false;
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
        b0 = 0.98 * b0 + w * 0.06;
        b1 = 0.9 * b1 + w * 0.14;
        d[i] = (b0 + b1 + w * 0.22) * 0.52;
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
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.72, this.ctx.currentTime, 0.05);
    }
    return this.muted;
  }

  setScoreWarmth(w) {
    this.scoreWarmth = Math.max(0, Math.min(1, w));
  }

  /** Start a whisper-soft generative storybook celesta waltz while watching the fable */
  startScore() {
    if (this.scoreRunning) return;
    if (!this.ensure()) return;
    this.scoreRunning = true;

    // Enchanted fairy-tale motif (D Lydian / dreamy)
    const coolMotif = [293.66, 440.0, 554.37, 659.25, 587.33, 440.0, 369.99, 554.37, 739.99, 659.25, 493.88, 369.99];
    // Warm real-life Lake Geneva lullaby (F Maj9 / C Maj9 cozy acoustic harp)
    const warmMotif = [261.63, 392.0, 493.88, 587.33, 523.25, 392.0, 329.63, 493.88, 659.25, 587.33, 440.0, 329.63];

    const tick = () => {
      if (!this.scoreRunning) return;
      if (!this.muted && this.ctx && this.ctx.state === 'running') {
        const motif = this.scoreWarmth > 0.45 ? warmMotif : coolMotif;
        const idx = this.scoreStep % motif.length;
        const freq = motif[idx];
        const accent = idx % 3 === 0 ? 0.022 : 0.013;
        this.celesta(freq, 0, accent, 2.8);
        // Soft warm pedal bass every 6 steps
        if (idx % 6 === 0) {
          this.warmPad(freq * 0.5, 0.016, 3.6);
        }
        this.scoreStep += 1;
      }
      this.scoreTimer = setTimeout(tick, 640);
    };
    tick();
  }

  stopScore() {
    this.scoreRunning = false;
    clearTimeout(this.scoreTimer);
    this.scoreTimer = null;
  }

  /** Soft warm string/pad swell for film-prologue depth */
  warmPad(freq, peak = 0.018, dur = 3.4) {
    if (this.muted || !this.ensure()) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 620;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(peak, t0 + 0.65);
    env.gain.exponentialRampToValueAtTime(0.0002, t0 + dur);

    osc.connect(lp);
    lp.connect(env);
    env.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  /** Crystalline storybook celesta / harp pluck */
  celesta(freq, delay = 0, peak = 0.044, decay = 2.4) {
    if (this.muted || !this.ensure()) return;
    const t0 = this.ctx.currentTime + delay;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;

    const over = this.ctx.createOscillator();
    over.type = 'triangle';
    over.frequency.value = freq * 3;
    const og = this.ctx.createGain();
    og.gain.value = 0.09;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(4400, freq * 4.6), t0);
    lp.frequency.exponentialRampToValueAtTime(Math.max(460, freq * 1.4), t0 + decay * 0.78);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(peak, t0 + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0003, t0 + decay);

    osc.connect(lp);
    over.connect(og);
    og.connect(lp);
    lp.connect(env);
    env.connect(this.master);

    osc.start(t0);
    over.start(t0);
    osc.stop(t0 + decay + 0.06);
    over.stop(t0 + decay + 0.06);
  }

  /** Layered papercut card fold / slide rustle */
  paperSlide() {
    if (this.muted || !this.ensure() || !this.noiseBuf) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(800, now);
    bp.frequency.exponentialRampToValueAtTime(1850, now + 0.16);
    bp.Q.value = 1.25;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.065, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.master);
    src.start(now, Math.random() * 0.8, 0.34);
  }

  /** Chapter I: Fairy-tale harp glissando as the 3D pop-up castle rises */
  castleRise() {
    this.paperSlide();
    [293.66, 369.99, 440.0, 554.37, 659.25, 880.0].forEach((f, i) => {
      this.celesta(f, i * 0.08, 0.036, 2.9);
    });
  }

  /** Chapter II: Playful hollow cardboard-prop collapse + warm cozy acoustic chord for Arthur! */
  knightCollapse() {
    if (this.muted || !this.ensure()) return;
    this.paperSlide();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.15);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.095, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.2);

    // Warm, unpretentious honey-major reveal chord
    [261.63, 329.63, 392.0, 493.88, 587.33].forEach((f, i) => {
      this.celesta(f, 0.16 + i * 0.075, 0.042, 2.8);
    });
  }

  /** Chapter III: Parting the thorny papercut forest -> warm stairwell lantern glow */
  forestPart() {
    this.paperSlide();
    [329.63, 392.0, 493.88, 659.25, 783.99].forEach((f, i) => {
      this.celesta(f, 0.06 + i * 0.085, 0.038, 3.0);
    });
  }

  /** Chapter IV: Storybook crown unfolding into their Lake Geneva lakeside arches */
  crownUnfold() {
    this.paperSlide();
    [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 987.77].forEach((f, i) => {
      this.celesta(f, i * 0.085, 0.04, 3.5);
    });
  }

  /** Chapter V / VI: Delicate suspended papercut charm bell */
  charmBell(idx = 0) {
    const scale = [392.0, 440.0, 493.88, 587.33, 659.25, 783.99];
    this.celesta(scale[idx % scale.length], 0, 0.04, 2.2);
  }
}
