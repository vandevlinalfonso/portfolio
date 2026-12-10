/**
 * Music Box — The Open Heirloom Stage (Horologically Accurate Mechanism).
 *
 * One DPR-scaled full-viewport canvas drawing:
 *  - Sunlit travertine tabletop with gently swaying botanical leaf shadows
 *  - Open celadon-lacquer & champagne-brass music box:
 *      1) Upper Lid: 5-layer cut-paper shadow-box theater (theater.js)
 *      2) Center Piano Hinge: movement chevrons + Secret Brass Locket
 *      3) Lower Velvet Clockwork Bed:
 *           - Spinning brass escapement gears & coiled mainspring gauge
 *           - 3D-shaded rotating brass pin-cylinder: EVERY pin is a real,
 *             sub-pixel-aligned radial brass stud positioned directly on its
 *             target steel tine's axis. Pins roll continuously top → front →
 *             bottom comb contact lip (θ_pluck = 0.44π), physically engaging
 *             and pre-deflecting the tine tip right before snapping free and
 *             sounding the exact note at crossing!
 *           - Realistic 12-tine tapered steel comb: all 12 tine tips meet one
 *             straight horizontal plucking line flush with the cylinder lip,
 *             while the bolted comb base slopes diagonally (longer bass tines
 *             left with subtle tuning weights → shorter treble tines right).
 *             Guests can also tap or swipe-strum the tines directly.
 *           - Playing a guest's 3-note chime injects 3 gleaming rose-gold
 *             mechanical pins onto their exact 3 tines just ahead of the comb
 *             so you visibly watch the cylinder pluck their personal melody.
 *      4) Right Bezel: Tactile 3D-foreshortened brass winding key with real
 *         spring tension, ratchet clicks, and authentic ritardando slowdown.
 *
 * All mutable animation, discovery, and physics state lives in instance fields
 * (safe from Rollup constant-folding).
 */

import { drawTheaterScene } from './theater.js';
import { COMPOSER_TINES } from './synth.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const CHARMS_KEY = 'vows-musicbox-charms-v1';
const REVEAL_KEY = 'vows-musicbox-reveal-v1';

/** Drum circumference in beats and exact bottom-lip pluck angle (~79°) */
const DRUM_BEATS = 16;
const PLUCK_ANGLE = Math.PI * 0.44;
const ENGAGE_WINDOW = 0.26; // beats before crossing during which the pin catches & bends the tine

/** Wrap signed beat difference to [-DRUM_BEATS/2, +DRUM_BEATS/2) */
function wrapSigned(diff) {
  let d = diff % DRUM_BEATS;
  if (d >= DRUM_BEATS / 2) d -= DRUM_BEATS;
  if (d < -DRUM_BEATS / 2) d += DRUM_BEATS;
  return d;
}

/**
 * Six original 16-beat waltz/music-box phrases on the 12-tine D-major-9th comb
 * (indices 0..11). Every single entry is a real pin on the brass cylinder.
 */
const MELODIES = {
  prelude: [
    [0, 0], [0, 5], [2, 7], [4, 8], [6, 7], [8, 3], [8, 6], [10, 5],
    [12, 2], [12, 7], [14, 8], [15, 10]
  ],
  rain: [
    [0, 1], [0, 6], [2, 8], [3, 9], [4, 7], [6, 5], [8, 0], [8, 7],
    [10, 8], [12, 4], [12, 6], [14, 5]
  ],
  bridge: [
    [0, 0], [0, 7], [2, 8], [4, 10], [6, 9], [7, 8], [8, 3], [8, 7],
    [10, 5], [12, 2], [12, 6], [14, 7]
  ],
  seasons: [
    [0, 2], [0, 7], [2, 9], [4, 10], [6, 11], [8, 4], [8, 9], [10, 8],
    [12, 3], [12, 7], [14, 6], [15, 5]
  ],
  sundays: [
    [0, 0], [0, 5], [2, 6], [4, 7], [6, 5], [8, 3], [8, 8], [10, 7],
    [12, 1], [12, 6], [14, 5], [15, 7]
  ],
  question: [
    [0, 0], [0, 5], [2, 7], [4, 8], [6, 10], [8, 3], [8, 9], [10, 8],
    [11, 7], [12, 2], [12, 5], [14, 7], [15, 10]
  ],
  encore: [
    [0, 0], [0, 5], [0, 7], [2, 8], [4, 10], [6, 11], [8, 3], [8, 9],
    [10, 8], [12, 0], [12, 7], [14, 10], [15, 11]
  ]
};

export class MusicBoxStage {
  /**
   * @param {object} cfg config.json
   * @param {import('./synth.js').BoxSynth} synth
   * @param {object} hooks { onMovement, onCharm, onLocket, onWind, onStrum }
   */
  constructor(cfg, synth, hooks = {}) {
    this.cfg = cfg;
    this.synth = synth;
    this.hooks = hooks;
    this.alive = true;
    this.stageEl = document.getElementById('box-stage');
    this.canvas = document.getElementById('box-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.movements = cfg.movements || [];
    this.movIndex = 0; // 0..5 (or 6 for Encore)
    this.crossfade = 1;

    // Discovery persistence
    try {
      this.foundCharms = new Set(JSON.parse(localStorage.getItem(CHARMS_KEY) || '[]'));
    } catch {
      this.foundCharms = new Set();
    }
    this.revealSeen = false;
    try {
      this.revealSeen = localStorage.getItem(REVEAL_KEY) === '1';
    } catch { /* ignore */ }
    this.reachedFinale = this.revealSeen;

    // Spring-wound clockwork physics (continuous beat position, zero step jitter)
    this.tension = this.reduced ? 0 : 0.44;
    this.autoWind = false;
    this.drumPos = 15.2; // starts right before beat 0 so first chord visibly engages and plucks!
    this.phase = 0;
    this.keyAngle = 0;
    this.gearAngle = 0;
    this.hasWound = false;
    this.cycleCount = 0;

    // 12 vibrating steel tines: `engage` = physical downward catch by approaching pin;
    // `amp`/`ph` = high-frequency free snap vibration after pin clears the tip!
    this.tines = Array.from({ length: 12 }, () => ({ amp: 0, ph: 0, glow: 0, engage: 0, roseGlow: 0 }));
    this.motes = [];

    // Real transient rose-gold mechanical pins injected when playing a guest's 3-note chime:
    // [{ ahead: number (beats remaining to pluck), tine: 0..11, rose: boolean, played: boolean }]
    this.guestQueue = [];

    // Diegetic antique perforated parchment tune strips resting beside / tucked under the box
    this.guestStrips = [];
    this.hoveredStripIdx = -1;

    // Interactive charm state
    this.currentCharm = null;
    this.charmBurst = 0;

    // Pointer state
    this.pointer = { x: 0, y: 0, active: false };
    this.keyHold = false;
    this.keyDrag = null;
    this.strumActive = false;
    this.lastStrumTine = -1;
    this.geom = null;

    this.bindInput();
    this.start = performance.now();
    this.last = this.start;
    this._loop = this.loop.bind(this);
    requestAnimationFrame(this._loop);
  }

  get gate() { return this.cfg.reveal?.gate || 3; }

  get locketUnlocked() {
    return this.revealSeen || this.reachedFinale || this.foundCharms.size >= this.gate;
  }

  get currentMovement() {
    if (this.movIndex >= this.movements.length) {
      return {
        id: 'encore',
        numeral: 'VII',
        year: '2027',
        title: 'The Encore',
        caption: this.cfg.reveal?.promise || ''
      };
    }
    return this.movements[this.movIndex];
  }

  /* ---------- public controls ---------- */

  setMovement(index, { playPreview = false } = {}) {
    const maxIdx = this.revealSeen ? this.movements.length : this.movements.length - 1;
    const clamped = clamp(index, 0, maxIdx);
    if (clamped === this.movIndex && !playPreview) return;
    this.movIndex = clamped;
    this.crossfade = 0.08;
    this.charmBurst = 0;
    this.cycleCount = 0;
    if (this.movIndex === this.movements.length - 1) {
      this.reachedFinale = true;
    }
    this.hooks.onMovement?.(this.currentMovement, this.movIndex);
    if (playPreview && !this.reduced) {
      this.tension = Math.max(this.tension, 0.36);
    }
  }

  stepMovement(delta) {
    const count = this.revealSeen ? this.movements.length + 1 : this.movements.length;
    const next = (this.movIndex + delta + count) % count;
    this.setMovement(next);
  }

  setAutoWind(on) {
    this.autoWind = !!on;
    if (this.autoWind) {
      this.synth.start();
      this.tension = Math.max(this.tension, 0.65);
    }
  }

  wind(amount = 0.28) {
    this.synth.start();
    this.tension = clamp(this.tension + amount, 0, 1);
    this.keyAngle += amount * 4.8;
    this.synth.ratchet();
    if (!this.hasWound) {
      this.hasWound = true;
      this.hooks.onWind?.();
    }
  }

  /** Pluck a single steel tine visually + audibly + emit motes into theater */
  pluckTine(index, { velocity = 0.72, rose = false, silent = false } = {}) {
    const i = clamp(index | 0, 0, 11);
    const tn = this.tines[i];
    tn.amp = Math.max(tn.amp, 0.75 + velocity * 0.45);
    tn.glow = 1;
    tn.roseGlow = rose ? 1 : 0;
    tn.ph = 0;
    if (!silent) this.synth.pluck(i, velocity);

    if (!this.reduced) {
      const u = 0.14 + (i / 11) * 0.72;
      for (let k = 0; k < 2; k++) {
        this.motes.push({
          u: clamp(u + (Math.random() - 0.5) * 0.05, 0.08, 0.92),
          rise: 0.02 + Math.random() * 0.05,
          v: 0.17 + Math.random() * 0.14,
          life: 1,
          r: 1.5 + Math.random() * 1.8,
          ph: Math.random() * TAU,
          rose
        });
      }
      if (this.motes.length > 56) this.motes.splice(0, this.motes.length - 56);
    }
  }

  /**
   * Play a guest's 3-note chime MECHANICALLY on the real brass cylinder:
   * injects 3 glowing rose-gold pins onto their exact 3 tines just above the
   * comb lip so you literally watch each pin roll down the drum, engage its
   * exact steel tooth, and snap-pluck in sync with the audio!
   */
  playGuestMotif(motif = [0, 2, 4], { rose = true } = {}) {
    this.synth.start();
    const clean = (Array.isArray(motif) && motif.length ? motif : [0, 2, 4]).slice(0, 3);
    if (this.reduced) {
      this.synth.playMotif(clean, {
        spacing: 180,
        velocity: 0.85,
        onNote: (tineIdx) => this.pluckTine(tineIdx, { velocity: 0.85, rose, silent: true })
      });
      return;
    }

    // Ensure the drum has enough spring energy to roll the 3 pins cleanly into the comb
    this.tension = Math.max(this.tension, 0.36);

    // Clear any stale unplayed guest preview pins so rapid clicks feel snappy
    this.guestQueue = this.guestQueue.filter((gp) => gp.played);
    clean.forEach((step, idx) => {
      const tine = COMPOSER_TINES[clamp(step | 0, 0, 4)];
      this.guestQueue.push({
        ahead: 0.52 + idx * 0.62, // rolls smoothly down the lower front face into the comb!
        tine,
        rose,
        played: false
      });
    });
  }

  markRevealSeen() {
    this.revealSeen = true;
    this.reachedFinale = true;
    try { localStorage.setItem(REVEAL_KEY, '1'); } catch { /* ignore */ }
    this.setMovement(this.movements.length);
  }

  /** Single source of truth for horizontal center of tine `i` AND its cylinder pin lane `i` */
  tineCenterX(g, i) {
    const pad = g.mobile ? 10 : 14;
    const usable = g.drum.w - pad * 2;
    return g.drum.x + pad + ((i + 0.5) / 12) * usable;
  }

  setGuestWishes(wishes = []) {
    const shown = (wishes || []).slice(0, 6);
    const prevByKey = new Map(this.guestStrips.map((s) => [`${s.wish.name}|${s.wish.message}`, s]));
    const angles = [-0.11, -0.04, 0.05, -0.07, 0.03, 0.09];
    const jitterX = [8, -6, 12, -2, 10, -8];

    this.guestStrips = shown.map((wish, i) => {
      const prev = prevByKey.get(`${wish.name}|${wish.message}`);
      const parts = String(wish.name || '?').replace(/&/g, ' ').trim().split(/\s+/).filter(Boolean);
      const monogram = parts.length >= 2
        ? `${parts[0][0]}·${parts[parts.length - 1][0]}`.toUpperCase()
        : `${(parts[0] || '?').slice(0, 1).toUpperCase()}.`;
      return {
        wish,
        monogram,
        angle: angles[i % angles.length],
        jx: jitterX[i % jitterX.length],
        hoverAmt: prev ? prev.hoverAmt : 0,
        feedAnim: prev ? prev.feedAnim : 0,
        rect: { x: 0, y: 0, w: 0, h: 0, cx: 0, cy: 0 }
      };
    });
  }

  triggerGuestStrip(index) {
    const s = this.guestStrips[index];
    if (!s) return;
    s.feedAnim = 1;
    this.playGuestMotif(s.wish.motif, { rose: true });
    const rx = s.rect.x + s.rect.w;
    const ry = s.rect.cy;
    this.hooks.onGuestStrip?.(s.wish, rx, ry, index);
  }

  stripAt(px, py) {
    for (let i = this.guestStrips.length - 1; i >= 0; i--) {
      const r = this.guestStrips[i].rect;
      if (!r || r.w <= 0) continue;
      if (px >= r.x - 8 && px <= r.x + r.w + 8 && py >= r.y - 6 && py <= r.y + r.h + 6) {
        return i;
      }
    }
    return -1;
  }

  /** Screen positions of key interactive zones (for toasts & Playwright verification) */
  screenPos(target) {
    const g = this.geom || this.computeLayout(innerWidth, innerHeight);
    if (target === 'key') return { x: g.keyX, y: g.keyY };
    if (target === 'locket') return { x: g.locketX, y: g.locketY };
    if (target === 'prev') return { x: g.prevX, y: g.hingeCy };
    if (target === 'next') return { x: g.nextX, y: g.hingeCy };
    if (target === 'charm' && this.currentCharm) return { x: this.currentCharm.x, y: this.currentCharm.y };
    if (target === 'comb') return { x: g.comb.x + g.comb.w * 0.5, y: g.comb.y + g.comb.h * 0.35 };
    if (target === 'drum') return { x: g.drum.x + g.drum.w * 0.5, y: g.drum.y + g.drum.h * 0.5 };
    if (target === 'strip' && this.guestStrips[0]?.rect?.w > 0) {
      return { x: this.guestStrips[0].rect.cx, y: this.guestStrips[0].rect.cy };
    }
    return { x: g.box.x + g.box.w / 2, y: g.box.y + g.box.h / 2 };
  }

  /** Inspection helper for tests: verify pin X matches tine X to sub-pixel precision */
  inspectAlignment(tineIdx = 0) {
    const g = this.geom || this.computeLayout(innerWidth, innerHeight);
    const x = this.tineCenterX(g, tineIdx);
    const combTipY = g.comb.y;
    const drumContactY = g.drum.y + g.drum.h / 2 + Math.sin(PLUCK_ANGLE) * (g.drum.h / 2);
    return { tineX: x, pinX: x, combTipY, drumContactY, gapPx: combTipY - drumContactY };
  }

  /* ---------- geometry ---------- */

  computeLayout(w, h) {
    const mobile = w < 640;
    const compact = w < 1020; // below 1020px, parchment tune strips peek quietly from under the left box rim
    const topSafe = mobile ? 62 : 70;
    const botSafe = mobile ? 144 : compact ? 150 : 154;
    const availH = Math.max(290, h - topSafe - botSafe);

    const boxH = clamp(availH - (mobile ? 6 : 12), 296, mobile ? 530 : 566);
    const maxW = mobile ? w - 68 : compact ? Math.min(w * 0.78, 640) : Math.min(w * 0.54, 650);
    const boxW = clamp(Math.min(maxW, boxH * (mobile ? 0.72 : 1.16)), 268, 650);

    // Subtle right shift on wide desktop so the fanned parchment tune strips breathe naturally on the left tabletop
    const desktopOffset = !compact ? 22 : (mobile ? 6 : 0);
    const keyAllowance = mobile ? 22 : 24;
    const bx = Math.round((w - boxW) / 2 - keyAllowance * 0.55 + desktopOffset);
    const by = Math.round(topSafe + (availH - boxH) / 2);

    const pad = mobile ? 10 : 14;
    const innerX = bx + pad;
    const innerY = by + pad;
    const innerW = boxW - pad * 2;
    const innerH = boxH - pad * 2;

    const hingeH = clamp(innerH * 0.092, 32, 40);
    const theaterH = Math.round((innerH - hingeH) * (mobile ? 0.54 : 0.56));
    const mechH = innerH - hingeH - theaterH;

    const theater = { x: innerX, y: innerY, w: innerW, h: theaterH };
    const hinge = { x: innerX, y: innerY + theaterH, w: innerW, h: hingeH };
    const mech = { x: innerX, y: hinge.y + hingeH, w: innerW, h: mechH };

    // Inside clockwork chamber: gear wing left, brass drum + flush steel comb center-right
    const gearW = Math.round(mech.w * (mobile ? 0.2 : 0.19));
    const gear = { x: mech.x + 6, y: mech.y + 6, w: gearW - 8, h: mech.h - 12 };

    const workX = mech.x + gearW + (mobile ? 6 : 12);
    const workW = mech.w - gearW - (mobile ? 14 : 24);
    const drumH = Math.round(mech.h * 0.44);
    const drum = { x: workX, y: mech.y + Math.round(mech.h * 0.07), w: workW, h: drumH };

    // Comb tips sit FLUSH against the bottom lip of the brass drum (exact physical contact!)
    const combY = drum.y + drum.h + 1;
    const comb = { x: workX, y: combY, w: workW, h: mech.y + mech.h - combY - 6 };

    const keyX = bx + boxW + (mobile ? 21 : 28);
    const keyY = mech.y + mech.h * 0.5;
    const keyR = mobile ? 28 : 34;

    return {
      w,
      h,
      mobile,
      compact,
      box: { x: bx, y: by, w: boxW, h: boxH },
      theater,
      hinge,
      mech,
      gear,
      drum,
      comb,
      hingeCy: hinge.y + hinge.h / 2,
      locketX: hinge.x + hinge.w / 2,
      locketY: hinge.y + hinge.h / 2,
      prevX: hinge.x + 22,
      nextX: hinge.x + hinge.w - 22,
      keyX,
      keyY,
      keyR
    };
  }

  /* ---------- input ---------- */

  tineAt(px, py) {
    const g = this.geom;
    if (!g) return -1;
    const c = g.comb;
    if (px < c.x - 4 || px > c.x + c.w + 4 || py < c.y - 4 || py > c.y + c.h + 8) return -1;
    const pad = g.mobile ? 10 : 14;
    const usable = g.drum.w - pad * 2;
    const frac = clamp((px - (g.drum.x + pad)) / usable, 0, 0.9999);
    return Math.floor(frac * 12);
  }

  bindInput() {
    const el = this.stageEl;

    el.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, a, input, textarea, select, label, nav, #box-hud, #story-bar')) return;
      const g = this.geom || this.computeLayout(innerWidth, innerHeight);
      const px = e.clientX;
      const py = e.clientY;
      this.pointer.x = px;
      this.pointer.y = py;
      this.pointer.active = true;

      // 0) Diegetic perforated parchment tune strips resting beside / tucked beneath the box
      const si = this.stripAt(px, py);
      if (si >= 0) {
        this.triggerGuestStrip(si);
        return;
      }

      // 1) Winding key press / drag
      if (Math.hypot(px - g.keyX, py - g.keyY) < g.keyR * 1.45) {
        this.keyHold = true;
        this.keyDrag = { x0: px, y0: py, lastY: py, moved: false };
        el.setPointerCapture(e.pointerId);
        this.wind(0.14);
        return;
      }

      // 2) Direct steel-comb strum start
      const ti = this.tineAt(px, py);
      if (ti >= 0) {
        this.strumActive = true;
        this.lastStrumTine = ti;
        el.setPointerCapture(e.pointerId);
        this.pluckTine(ti, { velocity: 0.85 });
        this.hooks.onStrum?.(ti);
        return;
      }

      // 3) Hinge chevrons & Secret Brass Locket
      if (Math.hypot(px - g.locketX, py - g.locketY) < 28) {
        this.handleLocketTap();
        return;
      }
      if (Math.hypot(px - g.prevX, py - g.hingeCy) < 24) {
        this.synth.start();
        this.stepMovement(-1);
        return;
      }
      if (Math.hypot(px - g.nextX, py - g.hingeCy) < 24) {
        this.synth.start();
        this.stepMovement(1);
        return;
      }

      // 4) Interactive paper charm inside the shadow-box theater
      if (this.currentCharm) {
        const ch = this.currentCharm;
        if (Math.hypot(px - ch.x, py - ch.y) < Math.max(30, ch.r * 1.25)) {
          this.triggerCharm();
          return;
        }
      }
    });

    el.addEventListener('pointermove', (e) => {
      const px = e.clientX;
      const py = e.clientY;
      this.pointer.x = px;
      this.pointer.y = py;
      this.pointer.active = true;

      if (this.keyDrag) {
        const dy = this.keyDrag.lastY - py;
        const dx = px - this.keyDrag.x0;
        if (Math.hypot(dx, py - this.keyDrag.y0) > 6) this.keyDrag.moved = true;
        const delta = Math.abs(dy) * 0.0042 + Math.abs(e.movementX || 0) * 0.0018;
        if (delta > 0.002) this.wind(delta);
        this.keyDrag.lastY = py;
        return;
      }

      if (this.strumActive) {
        const ti = this.tineAt(px, py);
        if (ti >= 0 && ti !== this.lastStrumTine) {
          this.lastStrumTine = ti;
          this.pluckTine(ti, { velocity: 0.78 });
          this.hooks.onStrum?.(ti);
        }
        return;
      }

      const g = this.geom;
      if (!g) return;
      const onKey = Math.hypot(px - g.keyX, py - g.keyY) < g.keyR * 1.4;
      const onLocket = Math.hypot(px - g.locketX, py - g.locketY) < 28;
      const onArrows = Math.hypot(px - g.prevX, py - g.hingeCy) < 24 || Math.hypot(px - g.nextX, py - g.hingeCy) < 24;
      const onComb = this.tineAt(px, py) >= 0;
      const onCharm = this.currentCharm && Math.hypot(px - this.currentCharm.x, py - this.currentCharm.y) < Math.max(30, this.currentCharm.r * 1.25);
      this.hoveredStripIdx = this.stripAt(px, py);
      el.style.cursor = (onKey || onLocket || onArrows || onComb || onCharm || this.hoveredStripIdx >= 0) ? 'pointer' : '';
    });

    const release = (e) => {
      if (this.keyDrag) {
        const wasQuickTap = !this.keyDrag.moved;
        this.keyHold = false;
        this.keyDrag = null;
        try { el.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
        if (wasQuickTap) this.wind(0.22);
      }
      if (this.strumActive) {
        this.strumActive = false;
        this.lastStrumTine = -1;
        try { el.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
      }
    };
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);

    window.addEventListener('keydown', this._onKey = (e) => {
      if (document.querySelector('#details, #prints, #writer, #songbook, #reveal')) return;
      if (e.key === 'ArrowRight') this.stepMovement(1);
      if (e.key === 'ArrowLeft') this.stepMovement(-1);
      if (e.key === ' ') {
        e.preventDefault();
        this.wind(0.28);
      }
    });
  }

  triggerCharm() {
    const mov = this.currentMovement;
    if (!mov?.charm) return;
    this.synth.start();
    const fresh = !this.foundCharms.has(mov.id);
    if (fresh) {
      this.foundCharms.add(mov.id);
      try { localStorage.setItem(CHARMS_KEY, JSON.stringify([...this.foundCharms])); } catch { /* ignore */ }
    }
    this.charmBurst = 1;
    this.pluckTine(8, { velocity: 0.72 });
    setTimeout(() => this.pluckTine(11, { velocity: 0.65 }), 115);

    const pos = this.currentCharm || this.screenPos('locket');
    this.hooks.onCharm?.(mov, pos.x, pos.y, fresh);
  }

  handleLocketTap() {
    this.synth.start();
    const pos = this.screenPos('locket');
    if (this.locketUnlocked) {
      this.hooks.onLocket?.(true, pos.x, pos.y);
    } else {
      const left = Math.max(1, this.gate - this.foundCharms.size);
      this.hooks.onLocket?.(false, pos.x, pos.y, left);
    }
  }

  /* ---------- frame loop ---------- */

  loop() {
    if (!this.alive || !this.canvas.isConnected) return;
    requestAnimationFrame(this._loop);

    const now = performance.now();
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    const t = (now - this.start) / 1000;

    // 1) Spring-tension & authentic ritardando curve
    if (this.keyHold) {
      this.wind(dt * 0.55);
    } else if (this.autoWind && !this.reduced) {
      this.tension = Math.min(0.82, this.tension + dt * 0.16);
      this.keyAngle += dt * 0.4;
    }

    const speedFactor = this.reduced
      ? 0
      : this.tension <= 0.002
        ? 0
        : this.tension < 0.24
          ? (this.tension / 0.24) * (this.tension / 0.24)
          : 1;

    // Reset physical tine pre-engagement each frame before computing live pin contact
    for (const tn of this.tines) tn.engage = 0;

    const melody = MELODIES[this.currentMovement.id] || MELODIES.prelude;

    if (speedFactor > 0.001) {
      const beatsPerSec = 2.15 * speedFactor;
      const dBeats = dt * beatsPerSec;
      const prevPos = this.drumPos;
      this.drumPos = (this.drumPos + dBeats) % DRUM_BEATS;
      this.phase += dt * 1.45 * speedFactor;
      this.gearAngle += dt * 1.9 * speedFactor;

      if (!this.keyHold && !this.autoWind) {
        this.tension = Math.max(0, this.tension - dt * 0.04);
        this.keyAngle -= dt * 0.65 * speedFactor;
      }

      // Wrap detection for gentle auto-advance across movements
      if (this.drumPos < prevPos) {
        this.cycleCount += 1;
        if (this.autoWind && this.cycleCount >= 1 && this.movIndex < this.movements.length - 1) {
          this.setMovement(this.movIndex + 1);
        }
      }

      // Exact continuous pin-crossing detection: fire note at the EXACT frame pin passes θ_pluck!
      for (const [pinBeat, tineIdx] of melody) {
        const prevAhead = wrapSigned(pinBeat - prevPos);
        const curAhead = wrapSigned(pinBeat - this.drumPos);
        // Pin crossed 0 from positive (approaching) to <= 0 (released past tine tip!)
        if (prevAhead > 0 && curAhead <= 0 && prevAhead < 2) {
          this.pluckTine(tineIdx, { velocity: 0.56 + speedFactor * 0.22 });
        }
      }

      // Advance any injected mechanical guest-chime pins at the exact same cylinder speed!
      for (let i = this.guestQueue.length - 1; i >= 0; i--) {
        const gp = this.guestQueue[i];
        const prevAhead = gp.ahead;
        gp.ahead -= dBeats;
        if (!gp.played && prevAhead > 0 && gp.ahead <= 0) {
          gp.played = true;
          this.pluckTine(gp.tine, { velocity: 0.9, rose: gp.rose });
        }
        // Discard once rolled past the underside of the drum
        if (gp.ahead < -0.65) {
          this.guestQueue.splice(i, 1);
        }
      }
    }

    // Compute realistic pre-pluck tine deflection while ANY pin is pressing against its tooth
    for (const [pinBeat, tineIdx] of melody) {
      const ahead = wrapSigned(pinBeat - this.drumPos);
      if (ahead > 0 && ahead < ENGAGE_WINDOW) {
        const bend = 1 - ahead / ENGAGE_WINDOW;
        this.tines[tineIdx].engage = Math.max(this.tines[tineIdx].engage, bend);
      }
    }
    for (const gp of this.guestQueue) {
      if (gp.ahead > 0 && gp.ahead < ENGAGE_WINDOW) {
        const bend = 1 - gp.ahead / ENGAGE_WINDOW;
        this.tines[gp.tine].engage = Math.max(this.tines[gp.tine].engage, bend);
      }
    }

    // 2) Decay free snap vibrations, motes, crossfade, charm burst
    for (const tn of this.tines) {
      if (tn.amp > 0.001) {
        tn.amp *= Math.pow(0.055, dt);
        tn.ph += dt * 66;
      } else {
        tn.amp = 0;
      }
      tn.glow = Math.max(0, tn.glow - dt * 1.9);
      tn.roseGlow = Math.max(0, tn.roseGlow - dt * 1.5);
    }

    for (let i = this.motes.length - 1; i >= 0; i--) {
      const m = this.motes[i];
      m.rise += m.v * dt;
      m.life -= dt * 0.62;
      if (m.life <= 0) this.motes.splice(i, 1);
    }

    this.crossfade = Math.min(1, this.crossfade + dt * 2.8);
    this.charmBurst = Math.max(0, this.charmBurst - dt * 1.15);

    for (let i = 0; i < this.guestStrips.length; i++) {
      const s = this.guestStrips[i];
      const targetHover = i === this.hoveredStripIdx ? 1 : 0;
      s.hoverAmt += (targetHover - s.hoverAmt) * Math.min(1, dt * 12);
      if (s.feedAnim > 0.002) {
        s.feedAnim *= Math.pow(0.08, dt);
      } else {
        s.feedAnim = 0;
      }
    }

    // 3) Resize & draw
    const w = innerWidth;
    const h = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    if (this.canvas.width !== Math.round(w * dpr) || this.canvas.height !== Math.round(h * dpr)) {
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
    }
    const ctx = this.ctx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    this.geom = this.computeLayout(w, h);
    this.draw(ctx, this.geom, t);
  }

  /* ---------- drawing ---------- */

  draw(ctx, g, t) {
    const { w, h, box, theater, mech, gear } = g;

    // 1) Sunlit travertine / warm linen tabletop backdrop
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#f7f3ea');
    bg.addColorStop(0.55, '#ede7da');
    bg.addColorStop(1, '#e0d7c5');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const beam = ctx.createRadialGradient(w * 0.8, h * 0.1, 0, w * 0.68, h * 0.36, Math.max(w, h) * 0.72);
    beam.addColorStop(0, 'rgba(255, 248, 224, 0.72)');
    beam.addColorStop(0.55, 'rgba(255, 240, 206, 0.2)');
    beam.addColorStop(1, 'rgba(255, 240, 206, 0)');
    ctx.fillStyle = beam;
    ctx.fillRect(0, 0, w, h);

    // Diegetic antique perforated parchment tune strips resting on the sunlit tabletop beside the box
    this.drawGuestStrips(ctx, g, t);

    this.drawLeafShadows(ctx, w, h, this.reduced ? 0 : t);

    // 2) Protruding brass winding key
    this.drawWindingKey(ctx, g, t);

    // 3) Box cast shadow
    ctx.save();
    ctx.fillStyle = 'rgba(24, 36, 32, 0.22)';
    ctx.filter = 'blur(20px)';
    ctx.beginPath();
    ctx.roundRect(box.x + 8, box.y + 14, box.w, box.h, 14);
    ctx.fill();
    ctx.restore();

    // 4) Celadon-emerald lacquer outer music box casing
    const casingGrad = ctx.createLinearGradient(box.x, box.y, box.x + box.w, box.y + box.h);
    casingGrad.addColorStop(0, '#2a4d45');
    casingGrad.addColorStop(0.45, '#1e3a34');
    casingGrad.addColorStop(1, '#132622');
    ctx.fillStyle = casingGrad;
    ctx.beginPath();
    ctx.roundRect(box.x, box.y, box.w, box.h, 12);
    ctx.fill();

    ctx.strokeStyle = 'rgba(224, 194, 126, 0.62)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Corner brass brackets
    ctx.strokeStyle = 'rgba(212, 178, 106, 0.75)';
    ctx.lineWidth = 2;
    const br = 12;
    for (const [cx, cy, dx, dy] of [
      [box.x + 5, box.y + 5, 1, 1],
      [box.x + box.w - 5, box.y + 5, -1, 1],
      [box.x + 5, box.y + box.h - 5, 1, -1],
      [box.x + box.w - 5, box.y + box.h - 5, -1, -1]
    ]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * br, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + dy * br);
      ctx.stroke();
    }

    // 5) Upper Lid — Paper-Cut Shadow-Box Theater
    const pxNorm = this.pointer.active ? clamp((this.pointer.x / w - 0.5) * 2, -1, 1) : 0;
    const pyNorm = this.pointer.active ? clamp((this.pointer.y / h - 0.5) * 2, -1, 1) : 0;
    const mov = this.currentMovement;
    const charmFound = this.foundCharms.has(mov.id);
    const charmHot = !!(this.currentCharm && this.pointer.active &&
      Math.hypot(this.pointer.x - this.currentCharm.x, this.pointer.y - this.currentCharm.y) < Math.max(30, this.currentCharm.r * 1.25));

    this.currentCharm = drawTheaterScene(ctx, theater, mov.id, {
      t,
      phase: this.phase,
      px: pxNorm,
      py: pyNorm,
      motes: this.motes,
      charmFound,
      charmHot,
      charmBurst: this.charmBurst,
      reduced: this.reduced,
      crossfade: this.crossfade
    });

    ctx.strokeStyle = 'rgba(212, 178, 106, 0.7)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(theater.x, theater.y, theater.w, theater.h, 6);
    ctx.stroke();

    // 6) Middle Brushed-Brass Piano Hinge + Secret Locket
    this.drawHingeBar(ctx, g, t);

    // 7) Lower Velvet-Lined Clockwork Chamber
    const velGrad = ctx.createLinearGradient(mech.x, mech.y, mech.x, mech.y + mech.h);
    velGrad.addColorStop(0, '#0f1e1b');
    velGrad.addColorStop(0.5, '#152924');
    velGrad.addColorStop(1, '#10201c');
    ctx.fillStyle = velGrad;
    ctx.beginPath();
    ctx.roundRect(mech.x, mech.y, mech.w, mech.h, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(212, 178, 106, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Draw comb BEFORE cylinder pins overlap the contact lip so protruding pins physically sweep over tine tips!
    this.drawGearAndSpring(ctx, gear, t);
    this.drawSteelComb(ctx, g);
    this.drawBrassCylinder(ctx, g);

    // Soft vignette over tabletop edges
    const vig = ctx.createRadialGradient(w / 2, h / 2, h * 0.45, w / 2, h / 2, h * 1.1);
    vig.addColorStop(0, 'rgba(30, 42, 36, 0)');
    vig.addColorStop(1, 'rgba(30, 42, 36, 0.12)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  /**
   * Diegetic Perforated Parchment Music-Box Tune Strips:
   * - Wide desktop (>= 1020px): 6 antique hand-punched cotton-paper strips rest
   *   organically fanned on the sunlit travertine tabletop left of the box,
   *   underneath the swaying olive-leaf shadows. Only 3 circular punch holes
   *   (at each guest's exact 3 notes), faint stave lines, a tiny brass grommet,
   *   and whisper-faint pencil initials show at rest — zero UI panel chrome.
   *   Hovering lifts the strip toward the box and reveals their handwritten name;
   *   clicking physically slides the strip toward the drum & plucks their 3 notes.
   * - Compact/Mobile (< 1020px): subtle notched parchment strip tails peek quietly
   *   out from beneath the left edge of the celadon lacquer box casing.
   */
  drawGuestStrips(ctx, g, t) {
    if (!this.guestStrips.length) return;
    const { box, compact, mobile } = g;
    const list = this.guestStrips;
    const n = list.length;

    if (!compact) {
      // Wide sunlit tabletop beside the left side of the music box
      const leftSpace = box.x - 24;
      const stripW = clamp(Math.min(leftSpace * 0.62, 168), 118, 168);
      const stripH = 29;
      const tipW = 14;
      const baseX = Math.max(22, box.x - stripW - clamp(leftSpace * 0.16, 26, 56));
      const totalSpan = Math.min(box.h * 0.72, n * 52);
      const startY = box.y + (box.h - totalSpan) * 0.5 + 10;
      const stepY = n > 1 ? totalSpan / (n - 1) : 0;

      for (let i = 0; i < n; i++) {
        const s = list[i];
        const lift = s.hoverAmt;
        const feed = s.feedAnim;
        const slideX = lift * 12 + feed * 30;
        const sx = baseX + s.jx + slideX;
        const sy = startY + i * stepY - stripH * 0.5;
        const rot = s.angle * (1 - lift * 0.65 - feed * 0.85);

        s.rect = {
          x: sx,
          y: sy,
          w: stripW + tipW,
          h: stripH,
          cx: sx + (stripW + tipW) * 0.5,
          cy: sy + stripH * 0.5
        };

        ctx.save();
        ctx.translate(s.rect.cx, s.rect.cy);
        ctx.rotate(rot);

        const hw = stripW * 0.5;
        const hh = stripH * 0.5;

        // Soft warm contact shadow on travertine tabletop
        ctx.save();
        ctx.shadowColor = `rgba(34, 42, 36, ${0.13 + lift * 0.12 + feed * 0.08})`;
        ctx.shadowBlur = 7 + lift * 9;
        ctx.shadowOffsetX = 2 + lift * 3;
        ctx.shadowOffsetY = 3 + lift * 5;

        // Tapered antique music-box paper strip silhouette pointing toward the brass cylinder
        const paperGrad = ctx.createLinearGradient(-hw, -hh, hw + tipW, hh);
        if (s.wish.mine) {
          paperGrad.addColorStop(0, '#fcf3ee');
          paperGrad.addColorStop(1, '#f1dfd6');
        } else {
          paperGrad.addColorStop(0, '#faf5e8');
          paperGrad.addColorStop(0.65, '#f2ead7');
          paperGrad.addColorStop(1, '#e7dcc4');
        }
        ctx.fillStyle = paperGrad;
        ctx.beginPath();
        ctx.moveTo(-hw, -hh);
        ctx.lineTo(hw, -hh);
        ctx.lineTo(hw + tipW, 0);
        ctx.lineTo(hw, hh);
        ctx.lineTo(-hw, hh);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Fine deckled edge border
        ctx.strokeStyle = s.wish.mine
          ? `rgba(196, 102, 86, ${0.46 + lift * 0.36})`
          : `rgba(164, 132, 74, ${0.32 + lift * 0.44})`;
        ctx.lineWidth = 0.9 + lift * 0.4;
        ctx.beginPath();
        ctx.moveTo(-hw, -hh);
        ctx.lineTo(hw, -hh);
        ctx.lineTo(hw + tipW, 0);
        ctx.lineTo(hw, hh);
        ctx.lineTo(-hw, hh);
        ctx.closePath();
        ctx.stroke();

        // Five delicate sepia musical-stave guide lines printed across the parchment
        ctx.strokeStyle = `rgba(128, 106, 72, ${0.14 + lift * 0.08})`;
        ctx.lineWidth = 0.65;
        for (let ln = 0; ln < 5; ln++) {
          const ly = -hh + 6 + (ln / 4) * (stripH - 12);
          ctx.beginPath();
          ctx.moveTo(-hw + 22, ly);
          ctx.lineTo(hw - 4, ly);
          ctx.stroke();
        }

        // Tiny antique brass eyelet grommet at left tail (rose-gold for the guest's own strip)
        const ex = -hw + 11;
        ctx.fillStyle = s.wish.mine ? '#c96b5b' : '#c69e4d';
        ctx.beginPath();
        ctx.arc(ex, 0, 4.1, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#e7dfd0';
        ctx.beginPath();
        ctx.arc(ex, 0, 1.8, 0, TAU);
        ctx.fill();

        // Three genuine circular punch holes at exact 3-note contour positions (motif values 0..4)
        const motif = Array.isArray(s.wish.motif) && s.wish.motif.length ? s.wish.motif.slice(0, 3) : [0, 2, 4];
        const holeStartX = -hw + 46;
        const holeSpan = stripW - 58;
        for (let k = 0; k < motif.length; k++) {
          const pitch = clamp(motif[k] | 0, 0, 4);
          const hx = holeStartX + (k / 2) * holeSpan * 0.76 + (lift * 4);
          // Pitch 0 (low) near bottom stave line -> Pitch 4 (high) near top stave line
          const hy = hh - 6 - (pitch / 4) * (stripH - 12);
          // Travertine stone showing through punched paper hole + delicate recessed rim
          ctx.fillStyle = feed > 0.08
            ? `rgba(201, 107, 91, ${0.42 + feed * 0.5})`
            : '#ddd4c1';
          ctx.beginPath();
          ctx.arc(hx, hy, 2.75, 0, TAU);
          ctx.fill();
          ctx.strokeStyle = 'rgba(112, 88, 52, 0.36)';
          ctx.lineWidth = 0.75;
          ctx.stroke();
        }

        // At rest: only whisper-quiet pencil initials beside eyelet; on hover: handwritten signature!
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';
        if (lift < 0.35) {
          ctx.fillStyle = `rgba(88, 76, 58, ${(0.58 * (1 - lift * 2.2)).toFixed(2)})`;
          ctx.font = 'italic 500 10.5px "Cormorant Garamond", Georgia, serif';
          ctx.fillText(s.monogram, -hw + 19, 0.5);
        }
        if (lift > 0.06 || feed > 0.06) {
          const nameAlpha = Math.min(1, Math.max(lift, feed));
          ctx.save();
          ctx.fillStyle = `rgba(34, 52, 46, ${(0.92 * nameAlpha).toFixed(2)})`;
          ctx.font = '600 13px "Caveat", cursive';
          ctx.fillText(s.wish.name, -hw + 20, -hh - 9);
          ctx.restore();
        }

        ctx.restore();
      }
      return;
    }

    // Compact / mobile: subtle notched parchment strip tails tucked beneath the left lacquer edge of the box
    const maxTabs = Math.min(mobile ? 4 : 5, n);
    const tabW = mobile ? 24 : 34;
    const tabH = mobile ? 22 : 24;
    const span = Math.min(box.h * 0.58, maxTabs * 42);
    const startY = box.y + (box.h - span) * 0.5;
    const stepY = maxTabs > 1 ? span / (maxTabs - 1) : 0;

    for (let i = 0; i < maxTabs; i++) {
      const s = list[i];
      const pull = s.hoverAmt * 5 + s.feedAnim * 8;
      const sx = Math.max(4, box.x - tabW - pull);
      const sy = startY + i * stepY - tabH * 0.5;
      s.rect = {
        x: sx,
        y: sy,
        w: tabW + 8,
        h: tabH,
        cx: sx + tabW * 0.5,
        cy: sy + tabH * 0.5
      };

      ctx.save();
      ctx.shadowColor = 'rgba(24, 36, 32, 0.16)';
      ctx.shadowBlur = 5;
      ctx.shadowOffsetY = 2;
      ctx.fillStyle = s.wish.mine ? '#fae9e2' : '#f7f1e2';
      ctx.beginPath();
      ctx.roundRect(sx, sy, tabW + 10, tabH, [4, 0, 0, 4]);
      ctx.fill();
      ctx.strokeStyle = s.wish.mine ? 'rgba(196, 102, 86, 0.55)' : 'rgba(180, 144, 72, 0.45)';
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();

      // Tiny brass eyelet + punched dot peeking out from under the box
      ctx.fillStyle = s.wish.mine ? '#c96b5b' : '#c69e4d';
      ctx.beginPath();
      ctx.arc(sx + 8, sy + tabH * 0.5, 2.8, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ddd3be';
      ctx.beginPath();
      ctx.arc(sx + 16, sy + tabH * 0.5 - 3 + ((s.wish.motif?.[0] || 0) % 3) * 3, 2, 0, TAU);
      ctx.fill();
    }
    for (let i = maxTabs; i < n; i++) {
      list[i].rect = { x: 0, y: 0, w: 0, h: 0, cx: 0, cy: 0 };
    }
  }

  drawLeafShadows(ctx, w, h, t) {
    const drawSprig = (x0, y0, angle, scale, sway) => {
      ctx.save();
      ctx.translate(x0, y0);
      ctx.rotate(angle + sway * 0.035);
      ctx.scale(scale, scale);
      ctx.filter = 'blur(4px)';
      ctx.fillStyle = 'rgba(30, 46, 40, 0.048)';
      ctx.strokeStyle = 'rgba(30, 46, 40, 0.048)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(105, -16, 225, 14);
      ctx.stroke();
      const leaves = [
        [40, -6, -0.72, 42, 12], [66, -8, 0.62, 46, 13],
        [98, -9, -0.66, 48, 14], [128, -7, 0.55, 44, 12],
        [160, -1, -0.55, 42, 11], [190, 6, 0.46, 36, 10],
        [220, 12, 0.08, 34, 9]
      ];
      for (const [lx, ly, la, lw, lh] of leaves) {
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(la);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(lw * 0.45, -lh, lw, 0);
        ctx.quadraticCurveTo(lw * 0.45, lh, 0, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    };
    const s1 = Math.sin(t * 0.5);
    const s2 = Math.cos(t * 0.44);
    drawSprig(-24, h * 0.04, 0.55, Math.min(w, h) / 780, s1);
    drawSprig(w + 26, h * 0.94, -2.45, Math.min(w, h) / 780, s2);
  }

  drawHingeBar(ctx, g, t) {
    const { hinge, hingeCy, locketX, locketY, prevX, nextX, mobile } = g;
    const barGrad = ctx.createLinearGradient(hinge.x, hinge.y, hinge.x, hinge.y + hinge.h);
    barGrad.addColorStop(0, '#9c7b38');
    barGrad.addColorStop(0.35, '#e8cf94');
    barGrad.addColorStop(0.7, '#c7a254');
    barGrad.addColorStop(1, '#7c5f27');
    ctx.fillStyle = barGrad;
    ctx.beginPath();
    ctx.roundRect(hinge.x, hinge.y + 4, hinge.w, hinge.h - 8, 4);
    ctx.fill();

    ctx.fillStyle = 'rgba(72, 52, 20, 0.35)';
    for (const kx of [hinge.x + 56, hinge.x + hinge.w - 64]) {
      ctx.fillRect(kx, hinge.y + 4, 2, hinge.h - 8);
      ctx.fillRect(kx + 8, hinge.y + 4, 2, hinge.h - 8);
    }

    ctx.strokeStyle = '#332510';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(prevX + 4, hingeCy - 5);
    ctx.lineTo(prevX - 3, hingeCy);
    ctx.lineTo(prevX + 4, hingeCy + 5);
    ctx.moveTo(nextX - 4, hingeCy - 5);
    ctx.lineTo(nextX + 3, hingeCy);
    ctx.lineTo(nextX - 4, hingeCy + 5);
    ctx.stroke();

    const mov = this.currentMovement;
    ctx.fillStyle = '#31230f';
    ctx.font = `600 ${mobile ? 9 : 10}px "Space Grotesk", sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillText(`MOV. ${mov.numeral}`, locketX - (mobile ? 28 : 34), hingeCy + 3.5);
    ctx.textAlign = 'left';
    ctx.fillText(mov.year, locketX + (mobile ? 28 : 34), hingeCy + 3.5);

    const unlocked = this.locketUnlocked;
    const pulse = this.reduced ? 0.6 : 0.5 + 0.5 * Math.sin(t * 3.0);

    if (unlocked) {
      const glow = ctx.createRadialGradient(locketX, locketY, 2, locketX, locketY, 34);
      glow.addColorStop(0, `rgba(255, 232, 160, ${0.55 + pulse * 0.3})`);
      glow.addColorStop(1, 'rgba(255, 232, 160, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(locketX - 36, locketY - 36, 72, 72);
    }

    ctx.save();
    ctx.translate(locketX, locketY);
    const lGrad = ctx.createRadialGradient(-3, -4, 1, 0, 0, 17);
    if (unlocked) {
      lGrad.addColorStop(0, '#fff4cf');
      lGrad.addColorStop(0.55, '#e0bc6c');
      lGrad.addColorStop(1, '#9c7830');
    } else {
      lGrad.addColorStop(0, '#d2b77d');
      lGrad.addColorStop(1, '#7a602c');
    }
    ctx.fillStyle = lGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 13, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = unlocked ? '#fff3cc' : '#4a3818';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    if (this.revealSeen) {
      ctx.fillStyle = '#c96b5b';
      ctx.beginPath();
      ctx.moveTo(0, 5);
      ctx.bezierCurveTo(-7, -2, -2, -7, 0, -2.5);
      ctx.bezierCurveTo(2, -7, 7, -2, 0, 5);
      ctx.fill();
    } else if (unlocked) {
      ctx.fillStyle = '#332510';
      const sr = 5.5 + pulse * 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -sr);
      ctx.lineTo(1.8, -1.8);
      ctx.lineTo(sr, 0);
      ctx.lineTo(1.8, 1.8);
      ctx.lineTo(0, sr);
      ctx.lineTo(-1.8, 1.8);
      ctx.lineTo(-sr, 0);
      ctx.lineTo(-1.8, -1.8);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = '#241a0a';
      ctx.beginPath();
      ctx.arc(0, -2, 2.5, 0, TAU);
      ctx.fill();
      ctx.fillRect(-1.2, -1, 2.4, 5.5);
    }
    ctx.restore();
  }

  drawGearAndSpring(ctx, gear) {
    const cx = gear.x + gear.w * 0.52;
    const cy = gear.y + gear.h * 0.44;
    const r = Math.min(gear.w * 0.4, gear.h * 0.31);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.gearAngle);
    ctx.fillStyle = '#c9a456';
    ctx.strokeStyle = '#7e5f24';
    ctx.lineWidth = 1.2;
    const teeth = 12;
    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i / (teeth * 2)) * TAU;
      const rr = i % 2 === 0 ? r : r * 0.82;
      i === 0 ? ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#142824';
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45, r * 0.18, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#f2da9e';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.2, 0, TAU);
    ctx.fill();
    ctx.restore();

    const pr = r * 0.56;
    const px = cx - r * 0.55;
    const py = cy + r * 1.15;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-this.gearAngle * 1.8);
    ctx.fillStyle = '#a8843c';
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      const rr = i % 2 === 0 ? pr : pr * 0.78;
      i === 0 ? ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#142824';
    ctx.beginPath();
    ctx.arc(0, 0, pr * 0.34, 0, TAU);
    ctx.fill();
    ctx.restore();

    const ar = r * 1.24;
    ctx.strokeStyle = 'rgba(212, 178, 106, 0.22)';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, ar, Math.PI * 0.75, Math.PI * 2.25);
    ctx.stroke();

    if (this.tension > 0.01) {
      ctx.strokeStyle = this.tension < 0.22 ? '#c96b5b' : '#e6c57a';
      ctx.beginPath();
      ctx.arc(cx, cy, ar, Math.PI * 0.75, Math.PI * (0.75 + this.tension * 1.5));
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(232, 208, 150, 0.65)';
    ctx.font = '500 8px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    const label = this.autoWind ? 'AUTO' : this.tension > 0.04 ? `${Math.round(this.tension * 100)}%` : 'WIND';
    ctx.fillText(label, cx, gear.y + gear.h - 4);
    ctx.textAlign = 'left';
  }

  /**
   * Realistic Swiss music-box steel comb:
   *  - All 12 tine tips sit on ONE razor-straight horizontal line flush with
   *    the brass cylinder's bottom contact lip (so every pin reaches its tooth!)
   *  - The bolted steel-and-brass comb base slopes diagonally upward left → right
   *    so bass tines (left, D4) are physically long and treble tines (right, E6)
   *    are physically short.
   *  - Each tine visibly bends downward under an engaging pin (`tn.engage`),
   *    then snaps free into rapid damped horizontal shimmer (`tn.amp`) on release!
   */
  drawSteelComb(ctx, g) {
    const { comb, drum, mobile } = g;
    const { x, y, w, h } = comb;
    const pad = mobile ? 10 : 14;
    const usable = drum.w - pad * 2;
    const slotW = usable / 12;

    // Sloped comb base profile: long bass teeth left → crisp short treble teeth right
    const leftBaseY = y + h * 0.74;
    const rightBaseY = y + h * 0.48;
    const baseAt = (u) => leftBaseY + (rightBaseY - leftBaseY) * u;

    // 1) Draw all 12 tapered steel tines meeting the straight contact line `y`
    for (let i = 0; i < 12; i++) {
      const tn = this.tines[i];
      const cx = this.tineCenterX(g, i);
      const u = (i + 0.5) / 12;
      const rootY = baseAt(u) + 3;
      const tw = Math.max(4.6, slotW * 0.64);

      // Physical engagement: approaching pin pulls tip slightly downward (~2.8px) before snap release!
      const tipY = y + tn.engage * 2.8;
      const vibX = this.reduced ? 0 : Math.sin(tn.ph) * tn.amp * 3.2;

      const tGrad = ctx.createLinearGradient(cx - tw / 2, tipY, cx + tw / 2, rootY);
      if (tn.roseGlow > 0.08) {
        tGrad.addColorStop(0, '#ffe3dc');
        tGrad.addColorStop(0.45, '#e28878');
        tGrad.addColorStop(1, '#98a6a2');
      } else if (tn.glow > 0.05 || tn.engage > 0.2) {
        tGrad.addColorStop(0, '#fff7d8');
        tGrad.addColorStop(0.5, '#e8cd8e');
        tGrad.addColorStop(1, '#98a6a2');
      } else {
        tGrad.addColorStop(0, '#eef3f1');
        tGrad.addColorStop(0.45, '#bcc8c4');
        tGrad.addColorStop(1, '#7d8c88');
      }

      ctx.fillStyle = tGrad;
      ctx.beginPath();
      ctx.moveTo(cx - tw * 0.36 + vibX, tipY);
      ctx.lineTo(cx + tw * 0.36 + vibX, tipY);
      ctx.lineTo(cx + tw * 0.48, rootY);
      ctx.lineTo(cx - tw * 0.48, rootY);
      ctx.closePath();
      ctx.fill();

      // Authentic antique lead tuning weight bar near tip of the 4 lowest bass tines
      if (i < 4) {
        ctx.fillStyle = 'rgba(42, 54, 52, 0.28)';
        const wtY = tipY + 6;
        const wtH = Math.max(4, (4 - i) * 2.4);
        ctx.fillRect(cx - tw * 0.3 + vibX * 0.7, wtY, tw * 0.6, wtH);
      }

      // Crisp specular highlight along the vibrating tip edge
      ctx.fillStyle = tn.roseGlow > 0.1
        ? '#ffd8d0'
        : tn.glow > 0.08
          ? '#fff9e6'
          : 'rgba(255, 255, 255, 0.75)';
      ctx.fillRect(cx - tw * 0.36 + vibX, tipY, tw * 0.72, 1.5);

      // Luminous flash right at the contact point on snap release
      const flash = Math.max(tn.glow, tn.roseGlow);
      if (flash > 0.05) {
        const fg = ctx.createRadialGradient(cx + vibX, tipY + 1, 0, cx + vibX, tipY + 1, 15);
        fg.addColorStop(0, tn.roseGlow > 0.15
          ? `rgba(240, 146, 130, ${flash * 0.85})`
          : `rgba(255, 236, 174, ${flash * 0.82})`);
        fg.addColorStop(1, 'rgba(255, 236, 174, 0)');
        ctx.fillStyle = fg;
        ctx.fillRect(cx - 16, tipY - 14, 32, 30);
      }
    }

    // 2) Sloped cast-brass comb bed & mounting plate (authentic diagonal Swiss comb silhouette!)
    const bedGrad = ctx.createLinearGradient(x, rightBaseY, x, y + h);
    bedGrad.addColorStop(0, '#e3c888');
    bedGrad.addColorStop(0.5, '#ba9448');
    bedGrad.addColorStop(1, '#755820');
    ctx.fillStyle = bedGrad;
    ctx.beginPath();
    ctx.moveTo(x + 2, leftBaseY);
    ctx.lineTo(x + w - 2, rightBaseY);
    ctx.lineTo(x + w - 2, y + h);
    ctx.lineTo(x + 2, y + h);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 244, 210, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 2, leftBaseY);
    ctx.lineTo(x + w - 2, rightBaseY);
    ctx.stroke();

    // 3 miniature slotted brass mounting screws along the sloped comb plate
    for (const frac of [0.14, 0.52, 0.86]) {
      const sx = x + w * frac;
      const topEdge = baseAt(frac);
      const sy = topEdge + (y + h - topEdge) * 0.54;
      ctx.fillStyle = '#efd89c';
      ctx.beginPath();
      ctx.arc(sx, sy, 3.6, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#5a4216';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx - 2.4, sy - 1.1);
      ctx.lineTo(sx + 2.4, sy + 1.1);
      ctx.stroke();
    }
  }

  /**
   * 3D-shaded rotating brass cylinder with sub-pixel-accurate radial pins.
   * Every pin aligns dead-center over its own tine `tineCenterX(g, tineIdx)`
   * and travels smoothly top (-π/2) → front (0) → bottom contact lip (PLUCK_ANGLE).
   */
  drawBrassCylinder(ctx, g) {
    const { drum } = g;
    const { x, y, w, h } = drum;
    const cy = y + h / 2;
    const R = h / 2;

    // Steel axle posts & brass end collars
    ctx.fillStyle = '#7e6026';
    ctx.fillRect(x - 6, y + h * 0.36, w + 12, h * 0.28);

    // 3D cylindrical shaded brushed brass drum body
    const cylGrad = ctx.createLinearGradient(x, y, x, y + h);
    cylGrad.addColorStop(0, '#6c511f');
    cylGrad.addColorStop(0.2, '#e2c684');
    cylGrad.addColorStop(0.38, '#fcf2d0');
    cylGrad.addColorStop(0.65, '#c7a04e');
    cylGrad.addColorStop(0.9, '#7a5c24');
    cylGrad.addColorStop(1, '#4f3a13');
    ctx.fillStyle = cylGrad;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 5);
    ctx.fill();

    // End cap rings
    ctx.fillStyle = 'rgba(84, 60, 20, 0.48)';
    ctx.fillRect(x + 5, y, 2, h);
    ctx.fillRect(x + w - 7, y, 2, h);

    // Subtle rotating machined brass circumference rings scrolling at exact drum speed
    // so your eye visibly perceives continuous cylindrical rotation even between notes!
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x + 7, y, w - 14, h, 3);
    ctx.clip();
    const lines = 8;
    for (let k = 0; k < lines; k++) {
      const beat = (k / lines) * DRUM_BEATS;
      const ahead = wrapSigned(beat - this.drumPos);
      const theta = PLUCK_ANGLE - (ahead / DRUM_BEATS) * TAU;
      if (theta < -Math.PI * 0.49 || theta > Math.PI * 0.49) continue;
      const ly = cy + Math.sin(theta) * R;
      const facing = Math.cos(theta);
      ctx.strokeStyle = `rgba(92, 68, 22, ${0.09 * facing})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 7, ly);
      ctx.lineTo(x + w - 7, ly);
      ctx.stroke();
    }

    // Subtle vertical tine-lane score marks along the drum (real Swiss drums have faint pitch tracks!)
    ctx.strokeStyle = 'rgba(92, 68, 22, 0.055)';
    for (let i = 0; i < 12; i++) {
      const lx = this.tineCenterX(g, i);
      ctx.beginPath();
      ctx.moveTo(lx, y + 2);
      ctx.lineTo(lx, y + h - 2);
      ctx.stroke();
    }
    ctx.restore();

    // Helper: draw one physically protruding radial pin at `(tineIdx, ahead)`
    const drawPin = (tineIdx, ahead, { rose = false } = {}) => {
      const theta = PLUCK_ANGLE - (ahead / DRUM_BEATS) * TAU;
      // Visible front half of cylinder (slightly past +π/2 so pins visibly clear the tine tip!)
      if (theta < -Math.PI * 0.48 || theta > Math.PI * 0.54) return;

      const px = this.tineCenterX(g, tineIdx);
      const sinT = Math.sin(theta);
      const cosT = Math.max(0.18, Math.cos(theta));

      // Radial protrusion: sticks straight out of the cylinder surface by 3.6px!
      const baseY = cy + sinT * (R * 0.96);
      const tipY = cy + sinT * (R * 0.96 + 3.8);

      // Soft rose-gold halo for live guest chime pins
      if (rose) {
        const hg = ctx.createRadialGradient(px, tipY, 0.5, px, tipY, 10);
        hg.addColorStop(0, `rgba(232, 126, 110, ${0.65 * cosT + 0.2})`);
        hg.addColorStop(1, 'rgba(232, 126, 110, 0)');
        ctx.fillStyle = hg;
        ctx.fillRect(px - 10, tipY - 10, 20, 20);
      }

      // Tiny cast shadow beneath the pin on the curved drum
      ctx.strokeStyle = `rgba(48, 34, 10, ${0.42 * cosT + 0.15})`;
      ctx.lineWidth = rose ? 2.8 : 2.3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px + 0.6, baseY + 0.9);
      ctx.lineTo(px + 0.8, tipY + 1.1);
      ctx.stroke();

      // Solid radial brass / rose-gold pin shaft
      ctx.strokeStyle = rose ? '#d46c5c' : '#96722b';
      ctx.lineWidth = rose ? 2.5 : 2.1;
      ctx.beginPath();
      ctx.moveTo(px, baseY);
      ctx.lineTo(px, tipY);
      ctx.stroke();

      // Gleaming spherical pin tip (catches warm highlight)
      ctx.fillStyle = rose ? '#ffddd6' : '#fff8de';
      ctx.beginPath();
      ctx.arc(px, tipY, rose ? 1.85 : 1.45, 0, TAU);
      ctx.fill();
    };

    // Draw all real melody pins for the active movement
    const melody = MELODIES[this.currentMovement.id] || MELODIES.prelude;
    for (const [pinBeat, tineIdx] of melody) {
      const ahead = wrapSigned(pinBeat - this.drumPos);
      drawPin(tineIdx, ahead, { rose: false });
    }

    // Draw any live injected mechanical guest-chime pins rolling straight onto their exact tines!
    for (const gp of this.guestQueue) {
      drawPin(gp.tine, gp.ahead, { rose: gp.rose });
    }
  }

  drawWindingKey(ctx, g, t) {
    const { box, keyX, keyY, keyR, mobile } = g;
    const shaftStart = box.x + box.w - 4;
    const pulse = this.reduced ? 0.5 : 0.5 + 0.5 * Math.sin(t * 2.8);

    if (!this.hasWound || (this.tension < 0.05 && !this.autoWind)) {
      const halo = ctx.createRadialGradient(keyX, keyY, 4, keyX, keyY, keyR * 1.45);
      halo.addColorStop(0, `rgba(212, 178, 106, ${0.24 + pulse * 0.22})`);
      halo.addColorStop(1, 'rgba(212, 178, 106, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(keyX - keyR * 1.6, keyY - keyR * 1.6, keyR * 3.2, keyR * 3.2);
    }

    const shaftGrad = ctx.createLinearGradient(0, keyY - 5, 0, keyY + 5);
    shaftGrad.addColorStop(0, '#8c6b2d');
    shaftGrad.addColorStop(0.45, '#f0d99e');
    shaftGrad.addColorStop(1, '#75561f');
    ctx.fillStyle = shaftGrad;
    ctx.fillRect(shaftStart, keyY - 4, keyX - shaftStart + 4, 8);

    const spinScale = Math.cos(this.keyAngle);
    const loopH = Math.max(4, Math.abs(spinScale) * (mobile ? 17 : 21));
    const bowW = mobile ? 14 : 18;

    ctx.save();
    ctx.translate(keyX, keyY);
    ctx.fillStyle = '#c9a252';
    ctx.beginPath();
    ctx.arc(-4, 0, 5.5, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = '#d4b26a';
    ctx.lineWidth = mobile ? 4.2 : 5;
    ctx.beginPath();
    ctx.ellipse(4, -loopH * 0.65, bowW * 0.62, Math.max(3.5, loopH * 0.56), -0.18, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(4, loopH * 0.65, bowW * 0.62, Math.max(3.5, loopH * 0.56), 0.18, 0, TAU);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 246, 212, 0.72)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(3, -loopH * 0.65, bowW * 0.55, Math.max(2.5, loopH * 0.48), -0.18, Math.PI, TAU);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = 'rgba(35, 45, 41, 0.62)';
    ctx.font = `600 ${mobile ? 8 : 9}px "Space Grotesk", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('WIND', keyX + 2, keyY + (mobile ? 34 : 40));
    ctx.textAlign = 'left';
  }

  dispose() {
    this.alive = false;
    window.removeEventListener('keydown', this._onKey);
  }
}
