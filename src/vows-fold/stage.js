import { drawOrigamiBoat, drawPostmarkSeal } from './stamps.js';
import {
  draw3DRectFlap,
  draw3DEnvelopeFlap,
  drawOrigamiButterfly,
  drawWaxShards,
  drawOrigamiUmbrella,
  drawOrigamiSwallow
} from './origami.js';
import { drawVeniceMeetScene, drawSeasonVignette, drawMatteoBlueprintHome } from './scenes.js';

const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const lerp = (a, b, t) => a + (b - a) * t;

/**
 * No. 05 · Fold — Fullscreen Unfolding Linen Puzzle-Letter & Living Coastal Atlas
 *
 * Six escalating stages with ZERO repeated interaction verbs:
 *  0. seal     — Crack the sculpted wax seal & slide out the folded linen square
 *  1. choice   — Peel either Matteo's (Prussian ink) or Sofia's (terracotta) corner flap
 *  2. meet     — Drag & interlock two torn Venetian paper halves across the center crease
 *  3. love     — Matteo: slide drafting tools & make room on his desk for Sofia's 3 treasures
 *                Sofia: spin the antique brass compass through all 4 watercolor seasons
 *  4. proposal — Convergence! 3D paper-cut Ravello courtyard rises off the page; strike a match
 *                and light all 5 festoon paper lanterns beneath the olive tree
 *  5. atlas    — Fullscreen living illustrated Amalfi coastal map with drifting origami paper-boat
 *                guest wishes, Villa del Vento landmark, dual-side cartouche & brass postmark RSVP
 */
export class FoldStage {
  constructor(canvas, cfg, audio, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.cfg = cfg;
    this.audio = audio;
    this.cb = callbacks;
    this.guestName = callbacks.guestName || '';

    this.w = innerWidth;
    this.h = innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Stage progression: 'seal' -> 'choice' -> 'meet' -> 'love' -> 'proposal' -> 'atlas'
    this.stage = 'seal';
    this.side = 'matteo'; // 'matteo' | 'sofia'
    this.completedSides = callbacks.completedSides || new Set();

    // Smooth unfolding transition spring (0 -> 1)
    this.transition = 1;
    this.transitionType = 'none'; // 'horizontal' | 'vertical' | 'wings' | 'flat'

    // Stage 0: Wax Seal + 3D Flap + Kinetic Wind-Up Origami Butterflies
    this.sealCracked = false;
    this.sealCrackAmt = 0;
    this.sealTimer = 0;
    this.flapAngle = 0;
    this.cardEmerge = 0;
    this.butterfliesLaunched = false;
    this.waxShards = [];
    this.butterflies = [];

    // Stage 1: Origami Blintz Corner Flaps
    this.flapHover = { matteo: 0, sofia: 0 };

    // Stage 2: Interactive 3-Step 3D Origami Fold (Venice Umbrella / Swallow)
    this.origamiStep = 0;      // 0..3
    this.origamiAnim = 0;      // 0..1 active fold snap animation
    this.origamiSnapping = false;
    this.origamiDragging = false;
    this.origamiDragStart = { x: 0, y: 0 };
    this.origamiHandles = null;
    this.meetLocked = false;
    this.meetClimax = 0;

    // Stage 3A: Matteo's Architect T-Square ("From Blueprint to Home" wipe reveal + 4 interactive revealed rooms!)
    this.rulerProg = 0.08;
    this.rulerTarget = 0.08;
    this.rulerDragging = false;
    this.rulerMilestone = 0;
    this.roomPulse = [0, 0, 0, 0];
    this.roomNoteIdx = -1;
    this.roomNoteTimer = 0;

    // Stage 3B: Sofia's Four-Season Brass Compass Dial
    this.compassAngle = -Math.PI * 0.65;
    this.compassDragging = false;
    this.seasonsLit = [false, false, false, false];
    this.seasonBloom = [0, 0, 0, 0];

    this.loveComplete = false;

    // Stage 4: Rising 3D Architectural Pop-Up Ravello Courtyard & Match/Lanterns
    this.popupRise = 0;
    this.tiltX = 0;
    this.tiltY = 0;
    this.matchLit = false;
    this.matchPos = { x: 0, y: 0 };
    this.lanterns = [false, false, false, false, false];
    this.lanternGlow = [0, 0, 0, 0, 0];
    this.sparks = [];
    this.proposalButterflies = [];
    this.proposalComplete = false;

    // Stage 5: Living Coastal Atlas & Drifting Origami Paper Boats
    this.boats = [];
    this.hoveredBoat = null;
    this.hoveredAtlasHotspot = null;
    this.atlasHotspots = {};
    this.nextTabRect = null;
    this.nextTabHover = 0;

    // Pointer state
    this.pointer = { x: this.w * 0.5, y: this.h * 0.5, down: false, inside: false };

    this.layout = {};
    this.resize();
    this.bindEvents();

    this.lastTime = performance.now();
    this.running = true;
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  /* ---------- Public API ---------- */

  setBoats(wishes = [], { animateNewest = false } = {}) {
    const prevById = new Map(this.boats.map((b) => [b.wish.id, b]));
    const count = Math.min(14, wishes.length);
    const list = wishes.slice(0, count);

    this.boats = list.map((wish, i) => {
      const prev = prevById.get(wish.id);
      if (prev) {
        prev.wish = wish;
        return prev;
      }
      const isNew = animateNewest && i === 0;
      // Distribute organically across the lower-right & central Mediterranean watercolor sea
      const frac = count > 1 ? i / (count - 1) : 0.5;
      const baseU = isNew ? 0.8 : clamp(0.18 + ((i * 0.37) % 0.68), 0.14, 0.86);
      const baseV = isNew ? 0.74 : clamp(0.46 + frac * 0.36 + Math.sin(i * 2.4) * 0.05, 0.43, 0.84);
      return {
        wish,
        u: baseU,
        v: baseV,
        driftPhase: i * 1.7 + Math.random() * 2,
        speed: 0.004 + (i % 3) * 0.0018,
        dir: i % 2 === 0 ? 1 : -1,
        splash: isNew ? 1 : 0,
        x: 0,
        y: 0
      };
    });
  }

  setCompletedSides(set) {
    this.completedSides = new Set(set);
  }

  goToStage(nextStage, { side = null, transitionType = 'none' } = {}) {
    if (side) this.side = side;
    this.stage = nextStage;
    this.transitionType = transitionType;
    this.transition = this.reduced || transitionType === 'none' ? 1 : 0.01;
    this.nextTabRect = null;
    this.canvas.style.cursor = 'default';

    // Always clear active wax/seal animation state cleanly on any transition (fixes revisiting Seal!)
    if (nextStage === 'seal') {
      this.sealCracked = false;
      this.sealCrackAmt = 0;
      this.sealTimer = 0;
      this.flapAngle = 0;
      this.cardEmerge = 0;
      this.butterfliesLaunched = false;
      this.waxShards = [];
      this.butterflies = [];
    } else if (nextStage === 'choice') {
      // Ensure both Matteo & Sofia origami butterflies sit perched on the blintz corners even if jumped via top pips
      this.ensureChoiceButterflies();
    } else if (nextStage === 'meet') {
      this.origamiStep = 0;
      this.origamiAnim = 0;
      this.origamiSnapping = false;
      this.origamiDragging = false;
      this.origamiHandles = null;
      this.meetLocked = false;
      this.meetClimax = 0;
    } else if (nextStage === 'love') {
      this.loveComplete = false;
      this.rulerProg = 0.08;
      this.rulerTarget = 0.08;
      this.rulerDragging = false;
      this.rulerMilestone = 0;
      this.roomPulse = [0, 0, 0, 0];
      this.roomNoteIdx = -1;
      this.roomNoteTimer = 0;
      this.seasonsLit = [false, false, false, false];
      this.seasonBloom = [0, 0, 0, 0];
      this.compassAngle = -Math.PI * 0.65;
    } else if (nextStage === 'proposal') {
      this.popupRise = this.reduced ? 1 : 0;
      this.matchLit = false;
      this.lanterns = [false, false, false, false, false];
      this.lanternGlow = [0, 0, 0, 0, 0];
      this.sparks = [];
      this.proposalButterflies = [];
      this.proposalComplete = false;
    }

    this.resize();
    this.cb.onStageChange?.(this.stage, this.side);
  }

  ensureChoiceButterflies() {
    const sq = this.layout.sq;
    if (!sq) return;
    if (this.butterflies.length === 2) {
      // Update resting perch targets cleanly
      this.butterflies[0].tx = sq.x + sq.w * 0.27;
      this.butterflies[0].ty = sq.y + sq.h * 0.22;
      this.butterflies[1].tx = sq.x + sq.w * 0.73;
      this.butterflies[1].ty = sq.y + sq.h * 0.62;
      return;
    }
    this.butterflies = [
      {
        palette: 'matteo',
        x: sq.x + sq.w * 0.27,
        y: sq.y + sq.h * 0.22,
        sx: sq.x + sq.w * 0.5,
        sy: sq.y + sq.h * 0.5,
        tx: sq.x + sq.w * 0.27,
        ty: sq.y + sq.h * 0.22,
        prog: 1,
        spinDir: -1,
        phase: 0,
        altitude: 4,
        rot: -0.35
      },
      {
        palette: 'sofia',
        x: sq.x + sq.w * 0.73,
        y: sq.y + sq.h * 0.62,
        sx: sq.x + sq.w * 0.5,
        sy: sq.y + sq.h * 0.5,
        tx: sq.x + sq.w * 0.73,
        ty: sq.y + sq.h * 0.62,
        prog: 1,
        spinDir: 1,
        phase: 2.1,
        altitude: 4,
        rot: 0.35
      }
    ];
  }

  /** Jump straight to the other perspective's unfolding journey from the finished atlas */
  refoldOtherSide(targetSide) {
    this.audio?.paperUnfold(1.1);
    this.goToStage('meet', { side: targetSide, transitionType: 'horizontal' });
  }

  /** Helper for automated verification & accessibility */
  getTargetPos(name) {
    const L = this.layout;
    if (name === 'seal') return { x: L.env.cx, y: L.env.sealY };
    if (name === 'flap-matteo') return { x: L.sq.x + L.sq.w * 0.28, y: L.sq.y + L.sq.h * 0.34 };
    if (name === 'flap-sofia') return { x: L.sq.x + L.sq.w * 0.72, y: L.sq.y + L.sq.h * 0.66 };
    if (name === 'origami-fold' || name === 'right-half') {
      if (this.origamiHandles?.cornerPos) return this.origamiHandles.cornerPos;
      return { x: L.spread2.x + L.spread2.w * 0.5, y: L.spread2.y + L.spread2.h * 0.45 };
    }
    if (name === 'next-tab' && this.nextTabRect) {
      return { x: this.nextTabRect.x + this.nextTabRect.w * 0.5, y: this.nextTabRect.y + this.nextTabRect.h * 0.5 };
    }
    if (name === 'matchbox') return { x: L.matchbox.cx, y: L.matchbox.cy };
    if (name.startsWith('lantern-')) {
      const idx = Number(name.split('-')[1]) || 0;
      const pt = this.getLanternPos(idx);
      return { x: pt.x, y: pt.y };
    }
    if (name === 'villa' && this.atlasHotspots.villa) return { x: this.atlasHotspots.villa.cx, y: this.atlasHotspots.villa.cy };
    if (name === 'dock' && this.atlasHotspots.dock) return { x: this.atlasHotspots.dock.cx, y: this.atlasHotspots.dock.cy };
    if (name === 'switch-side' && this.atlasHotspots.otherSide) {
      return { x: this.atlasHotspots.otherSide.cx, y: this.atlasHotspots.otherSide.cy };
    }
    if (name === 'boat-0' && this.boats[0]) return { x: this.boats[0].x, y: this.boats[0].y };
    return { x: this.w * 0.5, y: this.h * 0.5 };
  }

  /** Measure the actual DOM top edge of #story-whisper so canvas CTAs NEVER overlap it! */
  getWhisperTopY() {
    const el = document.getElementById('story-whisper');
    if (el && el.classList.contains('show')) {
      const r = el.getBoundingClientRect();
      if (r.height > 8 && r.top > 120) return r.top;
    }
    return this.h - (this.layout.mobile ? 118 : 114);
  }

  /* ---------- Responsive Fullscreen Paper Layout ---------- */

  resize() {
    this.w = innerWidth;
    this.h = innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    const mobile = this.w < 680;
    const topSafe = mobile ? 54 : 62;
    // Generous bottom clearance reserves space for BOTH the Next-Fold pill AND #story-whisper (zero overlap!)
    const botSafe = mobile ? 142 : 162;
    const availW = this.w - (mobile ? 24 : 72);
    const availH = Math.max(290, this.h - topSafe - botSafe);
    const cx = this.w * 0.5;
    const cy = topSafe + availH * 0.5;

    // Envelope (Stage 0)
    const envW = clamp(Math.min(availW * 0.84, 460), 270, 460);
    const envH = Math.round(envW * 0.66);
    const env = {
      x: Math.round(cx - envW * 0.5),
      y: Math.round(cy - envH * 0.5),
      w: Math.round(envW),
      h: Math.round(envH),
      cx: Math.round(cx),
      sealY: Math.round(cy + envH * 0.03)
    };

    // Folded Square (Stage 1)
    const sqS = clamp(Math.min(availW * 0.84, availH * 0.78, 430), 258, 430);
    const sq = {
      x: Math.round(cx - sqS * 0.5),
      y: Math.round(cy - sqS * 0.5),
      w: Math.round(sqS),
      h: Math.round(sqS)
    };

    // 2-Panel Horizontal Spread (Stage 2: Meet)
    const hW = clamp(Math.min(availW * 0.94, 860), 300, 860);
    const hH = clamp(Math.min(availH * 0.76, mobile ? hW * 0.82 : hW * 0.52), 250, 470);
    const spread2 = {
      x: Math.round(cx - hW * 0.5),
      y: Math.round(cy - hH * 0.5),
      w: Math.round(hW),
      h: Math.round(hH)
    };

    // 4-Panel Quad Spread (Stage 3: Love)
    const qW = clamp(Math.min(availW * 0.95, 900), 312, 900);
    const qH = clamp(Math.min(availH * 0.92, mobile ? 510 : 590), 340, 590);
    const spread4 = {
      x: Math.round(cx - qW * 0.5),
      y: Math.round(cy - qH * 0.5),
      w: Math.round(qW),
      h: Math.round(qH)
    };

    // Full-Width 3D Pop-Up Courtyard Sheet (Stage 4: Proposal)
    const pW = clamp(Math.min(availW * 0.98, 1080), 320, 1080);
    const pH = clamp(Math.min(availH * 0.94, mobile ? 500 : 620), 340, 620);
    const popup = {
      x: Math.round(cx - pW * 0.5),
      y: Math.round(cy - pH * 0.5),
      w: Math.round(pW),
      h: Math.round(pH)
    };

    const matchbox = {
      cx: Math.round(popup.x + popup.w - (mobile ? 56 : 92)),
      cy: Math.round(popup.y + popup.h - (mobile ? 48 : 66)),
      w: mobile ? 68 : 88,
      h: mobile ? 42 : 52
    };

    this.layout = { mobile, topSafe, botSafe, cx, cy, env, sq, spread2, spread4, popup, matchbox };
  }

  /* ---------- Geometry Helpers for Interactive Beats ---------- */

  getMeetRightCenter() {
    const s = this.layout.spread2;
    const cardW = s.w * (this.layout.mobile ? 0.39 : 0.32);
    const cardH = Math.min(s.h * 0.54, cardW * 0.72);
    const lockedLeftX = s.x + s.w * 0.5;
    const restRightX = s.x + s.w * 0.5 + (this.layout.mobile ? 38 : 96);
    const rx = lerp(lockedLeftX, restRightX, this.meetOffset);
    return { x: rx + cardW * 0.5, y: s.y + s.h * 0.5, w: cardW, h: cardH, leftEdge: rx };
  }

  getMatteoDeskRects() {
    const q = this.layout.spread4;
    const mobile = this.layout.mobile;
    const slotW = mobile ? q.w * 0.25 : q.w * 0.22;
    const slotH = mobile ? 76 : 96;
    const deskY = q.y + q.h * (mobile ? 0.34 : 0.36);
    const slots = [0, 1, 2].map((i) => {
      const frac = 0.22 + i * 0.28;
      return { cx: q.x + q.w * frac, cy: deskY, w: slotW, h: slotH };
    });

    const trayY = q.y + q.h * (mobile ? 0.74 : 0.76);
    const trays = [0, 1, 2].map((i) => {
      const frac = 0.24 + i * 0.26;
      return { cx: q.x + q.w * frac, cy: trayY, r: mobile ? 32 : 40 };
    });
    return { slots, trays };
  }

  getSofiaCompassGeom() {
    const q = this.layout.spread4;
    const r = Math.min(q.w * 0.36, q.h * 0.38, 175);
    return { cx: q.x + q.w * 0.5, cy: q.y + q.h * 0.5, r };
  }

  getLanternPos(i) {
    const p = this.layout.popup;
    const skyH = p.h * 0.68;
    const archH = Math.min(skyH * (this.layout.mobile ? 0.56 : 0.6), this.layout.mobile ? 175 : 215);
    const archSpan = Math.min(p.w * (this.layout.mobile ? 0.84 : 0.76), 700);
    const cx = p.x + p.w * 0.5;
    const leftCapX = cx - archSpan * 0.43;
    const rightCapX = cx + archSpan * 0.43;
    const frac = (i + 1) / 6;
    const x = lerp(leftCapX, rightCapX, frac) + this.tiltX * 12;
    const sag = 4 * frac * (1 - frac) * (this.layout.mobile ? 28 : 42);
    const capY = p.y + skyH - archH + 14;
    const baseY = capY + sag;
    // Rises upward physically as the 3D pop-up terrace opens!
    const y = lerp(p.y + skyH - 22, baseY, this.popupRise) + this.tiltY * 6;
    return { x, y, r: this.layout.mobile ? 19 : 25 };
  }

  /** Approximate y coordinate of the illustrated Ravello coastline at a given x (in viewport px) */
  coastYAt(x) {
    const u = clamp(x / Math.max(1, this.w), 0, 1);
    const h = this.h;
    if (u <= 0.56) {
      const t = u / 0.56;
      const omt = 1 - t;
      // Cubic Bézier y from (0, 0.50h) -> (0.22, 0.42h) -> (0.40, 0.49h) -> (0.56, 0.37h)
      return (omt ** 3 * 0.50 + 3 * omt ** 2 * t * 0.42 + 3 * omt * t ** 2 * 0.49 + t ** 3 * 0.37) * h;
    }
    const t = (u - 0.56) / 0.44;
    const omt = 1 - t;
    // Cubic Bézier y from (0.56, 0.37h) -> (0.72, 0.25h) -> (0.86, 0.33h) -> (1.0, 0.24h)
    return (omt ** 3 * 0.37 + 3 * omt ** 2 * t * 0.25 + 3 * omt * t ** 2 * 0.33 + t ** 3 * 0.24) * h;
  }

  /* ---------- Pointer & Touch Interaction ---------- */

  bindEvents() {
    const getPos = (e) => {
      const r = this.canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      const pos = getPos(e);
      this.pointer.x = pos.x;
      this.pointer.y = pos.y;
      this.pointer.down = true;
      this.pointer.inside = true;
      this.audio?.ensure();

      // Check curled "Next Fold" corner tab first if visible
      if (this.nextTabRect && this.inRect(pos.x, pos.y, this.nextTabRect, 8)) {
        this.advanceFromCurrentStage();
        return;
      }

      if (this.stage === 'seal') {
        this.triggerWaxCrack();
        return;
      }

      if (this.stage === 'choice') {
        const sq = this.layout.sq;
        if (this.inRect(pos.x, pos.y, sq, 12)) {
          // Diagonal split across square: upper-left = Matteo, lower-right = Sofia
          const u = (pos.x - sq.x) / sq.w;
          const v = (pos.y - sq.y) / sq.h;
          const chosen = (u + v) < 1.0 ? 'matteo' : 'sofia';
          this.audio?.paperUnfold(1);
          this.goToStage('meet', { side: chosen, transitionType: 'horizontal' });
        }
        return;
      }

      if (this.stage === 'meet') {
        if (this.meetLocked) {
          this.advanceFromCurrentStage();
          return;
        }
        if (this.origamiSnapping) return;
        const s = this.layout.spread2;
        if (this.inRect(pos.x, pos.y, s, 10)) {
          this.origamiDragging = true;
          this.origamiDragStart = { x: pos.x, y: pos.y };
          this.canvas.setPointerCapture?.(e.pointerId);
        }
        return;
      }

      if (this.stage === 'love') {
        this.handleLovePointerDown(pos, e.pointerId);
        return;
      }

      if (this.stage === 'proposal') {
        this.handleProposalPointerDown(pos);
        return;
      }

      if (this.stage === 'atlas') {
        this.handleAtlasClick(pos);
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const pos = getPos(e);
      this.pointer.x = pos.x;
      this.pointer.y = pos.y;
      this.pointer.inside = true;

      if (this.stage === 'choice') {
        const sq = this.layout.sq;
        if (this.inRect(pos.x, pos.y, sq, 8)) {
          const u = (pos.x - sq.x) / sq.w;
          const v = (pos.y - sq.y) / sq.h;
          this._choiceHot = (u + v) < 1.0 ? 'matteo' : 'sofia';
        } else {
          this._choiceHot = null;
        }
      }

      if (this.stage === 'meet' && this.origamiDragging && !this.meetLocked && !this.origamiSnapping) {
        const h = this.origamiHandles;
        if (h) {
          const vx = h.targetPos.x - h.cornerPos.x;
          const vy = h.targetPos.y - h.cornerPos.y;
          const len = Math.max(40, Math.hypot(vx, vy));
          const dx = pos.x - this.origamiDragStart.x;
          const dy = pos.y - this.origamiDragStart.y;
          const proj = (dx * vx + dy * vy) / (len * len);
          this.origamiAnim = clamp(Math.max(proj, Math.hypot(dx, dy) / 110), 0, 1);
          if (this.origamiAnim >= 0.58) {
            this.origamiDragging = false;
            this.commitOrigamiStep();
          }
        }
      }

      if (this.stage === 'love') {
        this.handleLovePointerMove(pos);
      }

      if (this.stage === 'proposal') {
        const nx = clamp((pos.x / this.w - 0.5) * 2, -1, 1);
        const ny = clamp((pos.y / this.h - 0.5) * 2, -1, 1);
        this.tiltX += (nx - this.tiltX) * 0.18;
        this.tiltY += (ny - this.tiltY) * 0.18;

        if (this.matchLit) {
          this.matchPos.x = pos.x;
          this.matchPos.y = pos.y;
          this.checkLanternIgnition(pos.x, pos.y);
        }
      }

      if (this.stage === 'atlas') {
        this.updateAtlasHover(pos);
      }

      this.updateCursor(pos);
    });

    const endPointer = () => {
      if (this.stage === 'meet' && this.origamiDragging) {
        this.origamiDragging = false;
        if (!this.meetLocked && !this.origamiSnapping) {
          const moved = Math.hypot(this.pointer.x - this.origamiDragStart.x, this.pointer.y - this.origamiDragStart.y);
          // Effortless tap OR drag completes the active origami crease smoothly!
          if (moved < 18 || this.origamiAnim > 0.22) {
            this.commitOrigamiStep();
          } else {
            this.origamiAnim = 0;
          }
        }
      }

      this.rulerDragging = false;
      this.compassDragging = false;
      this.pointer.down = false;
    };

    window.addEventListener('pointerup', endPointer);
    this.canvas.addEventListener('pointerleave', () => {
      this.pointer.inside = false;
      this._choiceHot = null;
      this.hoveredBoat = null;
      this.hoveredAtlasHotspot = null;
    });
    window.addEventListener('resize', () => this.resize());
  }

  inRect(x, y, r, pad = 0) {
    return r && x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad;
  }

  triggerWaxCrack() {
    if (this.sealCracked) return;
    this.sealCracked = true;
    this.sealTimer = 0;
    this.sealCrackAmt = 0;
    this.flapAngle = 0;
    this.cardEmerge = 0;
    this.butterfliesLaunched = false;
    this.audio?.waxCrack();

    // Shatter sculpted crimson wax into 16 spinning 3D wax shards bursting onto the sunlit desk!
    const e = this.layout.env;
    const shades = ['#d66f54', '#b4523a', '#8c3724', '#c96248', '#732919'];
    this.waxShards = [];
    if (!this.reduced) {
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * TAU + (Math.random() - 0.5) * 0.35;
        const spd = 75 + Math.random() * 175;
        this.waxShards.push({
          x: e.cx + Math.cos(ang) * 8,
          y: e.sealY + Math.sin(ang) * 8,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 90,
          rot: Math.random() * TAU,
          vrot: (Math.random() - 0.5) * 14,
          r: 3.2 + Math.random() * 4.8,
          shade: shades[i % shades.length],
          life: 1.0
        });
      }
    }
  }

  /** Launch TWO kinetic wind-up origami paper butterflies right out of the opening envelope! */
  launchEnvelopeButterflies() {
    if (this.butterfliesLaunched) return;
    this.butterfliesLaunched = true;
    this.audio?.butterflyFlutter();

    const e = this.layout.env;
    const sq = this.layout.sq;
    const spawnX = e.cx;
    const spawnY = e.y + 18;
    this.spawnSparks(spawnX, spawnY, 20, '#f4d996');

    this.butterflies = [
      {
        palette: 'matteo',
        x: spawnX,
        y: spawnY,
        sx: spawnX,
        sy: spawnY,
        tx: sq.x + sq.w * 0.27,
        ty: sq.y + sq.h * 0.22,
        prog: 0,
        spinDir: -1,
        phase: 0,
        altitude: 14,
        rot: -0.6
      },
      {
        palette: 'sofia',
        x: spawnX,
        y: spawnY,
        sx: spawnX,
        sy: spawnY,
        tx: sq.x + sq.w * 0.73,
        ty: sq.y + sq.h * 0.62,
        prog: 0,
        spinDir: 1,
        phase: 1.8,
        altitude: 14,
        rot: 0.6
      }
    ];
  }

  commitOrigamiStep() {
    if (this.meetLocked || this.origamiSnapping) return;
    this.origamiSnapping = true;
    this.audio?.origamiCrease(this.origamiStep);
  }

  /* ---------- Stage 3 Interactions (Matteo T-Square Blueprint Wipe vs Sofia Seasons) ---------- */

  getMatteoRulerGeom() {
    const q = this.layout.spread4;
    return {
      x: q.x + q.w * clamp(this.rulerProg, 0.04, 0.98),
      y: q.y + q.h * 0.5,
      left: q.x,
      right: q.x + q.w,
      w: q.w
    };
  }

  updateRulerFromPointer(px) {
    if (this.loveComplete) return;
    const q = this.layout.spread4;
    const u = clamp((px - q.x) / Math.max(1, q.w), 0.05, 1.0);
    this.rulerTarget = u;
    this.rulerProg = u;
    this.checkRulerMilestones(u);
  }

  checkRulerMilestones(u) {
    const thresholds = [0.28, 0.56, 0.80];
    for (let i = 0; i < thresholds.length; i++) {
      if (u >= thresholds[i] && this.rulerMilestone <= i) {
        this.rulerMilestone = i + 1;
        this.audio?.deskPlace(i);
      }
    }
    if (u >= 0.85 && !this.loveComplete) {
      this.loveComplete = true;
      // Release immediately & glide T-square cleanly off the right edge so all 4 sunlit rooms become interactive!
      this.rulerDragging = false;
      this.rulerTarget = 1.04;
      this.updateCursor(this.pointer);
      this.audio?.ticketSnap('matteo');
      this.cb.onBeatComplete?.('love', 'matteo');
    }
  }

  handleLovePointerDown(pos, pointerId) {
    if (this.side === 'matteo') {
      const q = this.layout.spread4;
      if (!this.inRect(pos.x, pos.y, q, 24)) return;

      // Once the blueprint is fully warmed into home, tapping ANY of the 4 rooms interacts with that room!
      if (this.loveComplete) {
        const right = pos.x > q.x + q.w * 0.5;
        const bottom = pos.y > q.y + q.h * 0.5;
        const roomIdx = bottom ? (right ? 3 : 2) : (right ? 1 : 0);
        this.roomPulse[roomIdx] = 1;
        this.roomNoteIdx = roomIdx;
        this.roomNoteTimer = 3.4;
        this.audio?.deskPlace(roomIdx);
        this.spawnSparks(pos.x, pos.y, 10, roomIdx === 3 ? '#e08a6c' : '#f4d484');
        return;
      }

      this.rulerDragging = true;
      this.canvas.setPointerCapture?.(pointerId);
      // Clicking ahead on the blueprint smoothly glides the T-square right to that room!
      const u = clamp((pos.x - q.x) / Math.max(1, q.w), 0.05, 1.0);
      this.rulerTarget = u > 0.80 ? 1.04 : u;
      this.checkRulerMilestones(this.rulerTarget);
      return;
    }

    // Sofia's Side: Four-Season Brass Compass Dial
    const g = this.getSofiaCompassGeom();
    const dist = Math.hypot(pos.x - g.cx, pos.y - g.cy);
    if (dist <= g.r * 1.55) {
      this.compassDragging = true;
      this.aimCompassAt(pos.x, pos.y, g);
    }
  }

  handleLovePointerMove(pos) {
    if (this.side === 'matteo' && this.rulerDragging && !this.loveComplete) {
      this.updateRulerFromPointer(pos.x);
    } else if (this.side === 'sofia' && this.compassDragging) {
      this.aimCompassAt(pos.x, pos.y, this.getSofiaCompassGeom());
    }
  }

  aimCompassAt(px, py, g) {
    const ang = Math.atan2(py - g.cy, px - g.cx);
    this.compassAngle = ang;
    // Map angle into 4 quadrants: 0=TopRight(-PI/2..0), 1=BotRight(0..PI/2), 2=BotLeft(PI/2..PI), 3=TopLeft(-PI..-PI/2)
    let q = 0;
    if (ang >= -Math.PI * 0.5 && ang < 0) q = 0;
    else if (ang >= 0 && ang < Math.PI * 0.5) q = 1;
    else if (ang >= Math.PI * 0.5) q = 2;
    else q = 3;

    if (!this.seasonsLit[q]) {
      this.seasonsLit[q] = true;
      this.audio?.compassTick(q);
      if (this.seasonsLit.every(Boolean) && !this.loveComplete) {
        this.loveComplete = true;
        this.audio?.ticketSnap('sofia');
        this.cb.onBeatComplete?.('love', 'sofia');
      }
    } else {
      this.audio?.compassTick(-1);
    }
  }

  /* ---------- Stage 4 Interactions (Match & Pop-Up Lanterns) ---------- */

  handleProposalPointerDown(pos) {
    const mb = this.layout.matchbox;
    if (!this.matchLit) {
      // Strike match when clicking matchbox OR anywhere near lower paper margin
      if (Math.hypot(pos.x - mb.cx, pos.y - mb.cy) < mb.w * 0.9 || pos.y > this.layout.popup.y + this.layout.popup.h * 0.65) {
        this.matchLit = true;
        this.matchPos.x = pos.x;
        this.matchPos.y = pos.y;
        this.audio?.matchStrike();
        this.spawnSparks(mb.cx, mb.cy, 12, '#ffcf70');
        return;
      }
      // If user taps straight on a lantern before striking match, auto-strike match for joy & zero friction!
      for (let i = 0; i < 5; i++) {
        const lp = this.getLanternPos(i);
        if (Math.hypot(pos.x - lp.x, pos.y - lp.y) < lp.r * 1.9) {
          this.matchLit = true;
          this.matchPos.x = pos.x;
          this.matchPos.y = pos.y;
          this.audio?.matchStrike();
          this.igniteLantern(i);
          return;
        }
      }
      return;
    }

    this.matchPos.x = pos.x;
    this.matchPos.y = pos.y;
    this.checkLanternIgnition(pos.x, pos.y);
  }

  checkLanternIgnition(x, y) {
    for (let i = 0; i < 5; i++) {
      if (this.lanterns[i]) continue;
      const lp = this.getLanternPos(i);
      if (Math.hypot(x - lp.x, y - lp.y) < lp.r * 1.85) {
        this.igniteLantern(i);
      }
    }
  }

  igniteLantern(i) {
    if (this.lanterns[i]) return;
    this.lanterns[i] = true;
    const lp = this.getLanternPos(i);
    const litCount = this.lanterns.filter(Boolean).length;
    this.audio?.lanternLight(litCount - 1);
    this.spawnSparks(lp.x, lp.y, 16, '#ffd984');

    if (litCount >= 5 && !this.proposalComplete) {
      this.proposalComplete = true;
      // FIX: Release the lit match immediately and restore native cursor!
      this.matchLit = false;
      this.canvas.style.cursor = 'default';
      this.updateCursor(this.pointer);

      const cx = this.layout.popup.x + this.layout.popup.w * 0.5;
      const cy = this.layout.popup.y + this.layout.popup.h * 0.52;
      this.spawnSparks(cx, cy, 34, '#f6d88b');
      this.audio?.butterflyFlutter();

      // Release a joyous kinetic burst of 5 luminous gold-and-ivory Origami Butterflies into the starry sky!
      this.proposalButterflies = [0, 1, 2, 3, 4].map((bi) => ({
        x: cx + (bi - 2) * 14,
        y: cy,
        vx: (bi - 2) * 38 + (Math.random() - 0.5) * 28,
        vy: -(52 + Math.random() * 54),
        phase: bi * 1.4,
        scale: 0.66 + (bi % 3) * 0.14,
        palette: bi === 1 ? 'matteo' : bi === 3 ? 'sofia' : 'gold',
        life: 1
      }));

      this.cb.onProposalComplete?.(this.side);
    }
  }

  spawnSparks(x, y, n, color) {
    if (this.reduced) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU;
      const spd = 25 + Math.random() * 85;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 35,
        life: 1,
        r: 1.5 + Math.random() * 2.4,
        color
      });
    }
  }

  /* ---------- Stage 5 Interactions (Living Coastal Atlas & Boats) ---------- */

  updateAtlasHover(pos) {
    this.hoveredBoat = null;
    this.hoveredAtlasHotspot = null;

    // 1. Drifting paper boats
    for (let i = this.boats.length - 1; i >= 0; i--) {
      const b = this.boats[i];
      if (Math.hypot(pos.x - b.x, pos.y - b.y) <= (this.layout.mobile ? 28 : 34)) {
        this.hoveredBoat = b;
        return;
      }
    }

    // 2. Named map landmarks (Villa, Dock RSVP, Other Perspective Cartouche)
    for (const [key, hs] of Object.entries(this.atlasHotspots)) {
      if (!hs) continue;
      if (Math.hypot(pos.x - hs.cx, pos.y - hs.cy) <= hs.r) {
        this.hoveredAtlasHotspot = key;
        return;
      }
    }
  }

  handleAtlasClick(pos) {
    this.updateAtlasHover(pos);
    if (this.hoveredBoat) {
      this.hoveredBoat.splash = 1;
      this.audio?.waterTap();
      this.cb.onOpenBoat?.(this.hoveredBoat.wish);
      return;
    }
    if (this.hoveredAtlasHotspot === 'villa') {
      this.audio?.paperUnfold(0.6);
      this.cb.onOpenDay?.();
    } else if (this.hoveredAtlasHotspot === 'dock') {
      this.audio?.paperUnfold(0.7);
      this.cb.onOpenRsvp?.();
    } else if (this.hoveredAtlasHotspot === 'matteoSide') {
      this.refoldOtherSide('matteo');
    } else if (this.hoveredAtlasHotspot === 'sofiaSide') {
      this.refoldOtherSide('sofia');
    } else if (this.hoveredAtlasHotspot === 'otherSide') {
      const other = this.side === 'matteo' ? 'sofia' : 'matteo';
      this.refoldOtherSide(other);
    }
  }

  advanceFromCurrentStage() {
    this.audio?.paperUnfold(1);
    if (this.stage === 'meet') {
      this.goToStage('love', { transitionType: 'vertical' });
    } else if (this.stage === 'love') {
      this.goToStage('proposal', { transitionType: 'wings' });
    } else if (this.stage === 'proposal') {
      this.goToStage('atlas', { transitionType: 'flat' });
    }
  }

  updateCursor(pos) {
    let cur = 'default';
    if (this.nextTabRect && this.inRect(pos.x, pos.y, this.nextTabRect, 8)) {
      cur = 'pointer';
    } else if (this.stage === 'seal' || (this.stage === 'choice' && this._choiceHot)) {
      cur = 'pointer';
    } else if (this.stage === 'meet' && !this.meetLocked) {
      cur = this.origamiDragging ? 'grabbing' : 'grab';
    } else if (this.stage === 'love') {
      if (this.side === 'matteo') {
        cur = this.loveComplete ? 'pointer' : (this.rulerDragging ? 'grabbing' : 'ew-resize');
      } else {
        cur = this.compassDragging ? 'grabbing' : 'pointer';
      }
    } else if (this.stage === 'proposal') {
      cur = (this.matchLit && !this.proposalComplete) ? 'none' : 'pointer';
    } else if (this.stage === 'atlas') {
      cur = (this.hoveredBoat || this.hoveredAtlasHotspot) ? 'pointer' : 'default';
    }
    this.canvas.style.cursor = cur;
  }

  /* ---------- Physics & Animation Loop ---------- */

  step(dt, nowSec) {
    if (this.transition < 1) {
      this.transition = Math.min(1, this.transition + dt * 1.65);
    }

    // STAGE 0 CONTINUOUS KINETIC SEQUENCE: Wax shatter -> 3D flap open -> Kinetic Origami Butterflies -> Blintz Square!
    if (this.stage === 'seal' && this.sealCracked) {
      this.sealTimer += this.reduced ? dt * 6 : dt;
      this.sealCrackAmt = clamp(this.sealTimer / 0.24, 0, 1);

      // 3D triangular envelope flap hinges smoothly open 0 -> 170 deg
      if (this.sealTimer > 0.16) {
        const fT = clamp((this.sealTimer - 0.16) / 0.52, 0, 1);
        const fEase = 1 - Math.pow(1 - fT, 3);
        this.flapAngle = fEase * Math.PI * 0.94;
      }

      // Moment flap passes ~65 deg -> WHOOSH!! Two kinetic wind-up Origami Butterflies erupt out of the envelope!
      if (this.sealTimer > 0.34 && !this.butterfliesLaunched) {
        this.launchEnvelopeButterflies();
      }

      // Folded origami square glides smoothly out of the open envelope pocket
      if (this.sealTimer > 0.56) {
        const cT = clamp((this.sealTimer - 0.56) / 0.68, 0, 1);
        this.cardEmerge = 1 - Math.pow(1 - cT, 3);
      }

      // Seamless handoff to Stage 1 ('choice') once the butterflies swoop down & settle onto Matteo/Sofia corners!
      if (this.sealTimer >= (this.reduced ? 0.35 : 1.72)) {
        this.goToStage('choice', { transitionType: 'none' });
      }
    }

    // Update spinning 3D crimson wax shards
    for (let i = this.waxShards.length - 1; i >= 0; i--) {
      const sh = this.waxShards[i];
      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;
      sh.vy += 420 * dt;
      sh.vx *= 0.985;
      sh.rot += sh.vrot * dt;
      sh.life -= dt * 0.85;
      if (sh.life <= 0) this.waxShards.splice(i, 1);
    }

    // Update Kinetic Origami Butterflies flying spiral trajectories -> gentle resting perch on Stage 1!
    for (const bf of this.butterflies) {
      if (bf.prog < 1) {
        bf.prog = Math.min(1, bf.prog + dt * (this.reduced ? 4 : 0.82));
        const p = bf.prog;
        const ease = 1 - Math.pow(1 - p, 3);
        // Sweeping joyous figure-8 / outward kinetic loop as wind-up rubber band unwinds!
        const loopR = Math.sin(p * Math.PI) * (this.layout.mobile ? 92 : 165);
        const loopAng = p * Math.PI * 1.45 * bf.spinDir;
        const prevX = bf.x;
        const prevY = bf.y;
        bf.x = lerp(bf.sx, bf.tx, ease) + Math.sin(loopAng) * loopR;
        bf.y = lerp(bf.sy, bf.ty, ease) - Math.sin(p * Math.PI) * (this.layout.mobile ? 115 : 165) + Math.cos(loopAng) * loopR * 0.25;
        bf.altitude = 6 + Math.sin(p * Math.PI) * 58;
        bf.rot = Math.atan2(bf.y - prevY, bf.x - prevX) + Math.PI * 0.5;
      } else {
        // Resting softly on corner — gently breathes & tilts eagerly when hovered!
        const hover = bf.palette === 'matteo' ? this.flapHover.matteo : this.flapHover.sofia;
        bf.x = bf.tx + Math.sin(nowSec * 1.8 + bf.phase) * (1.2 + hover * 3.5);
        bf.y = bf.ty - hover * 10 + Math.cos(nowSec * 2.4 + bf.phase) * (1.2 + hover * 2.5);
        bf.altitude = 4 + hover * 16;
        const targetRot = bf.palette === 'matteo' ? -0.35 : 0.35;
        bf.rot += (targetRot - bf.rot) * Math.min(1, dt * 8);
      }
    }

    // Choice flap hover curls
    this.flapHover.matteo += ((this._choiceHot === 'matteo' ? 1 : 0) - this.flapHover.matteo) * Math.min(1, dt * 10);
    this.flapHover.sofia += ((this._choiceHot === 'sofia' ? 1 : 0) - this.flapHover.sofia) * Math.min(1, dt * 10);

    // Stage 2: Interactive 3-Step Origami Fold Spring + Venice Climax Bloom
    if (this.stage === 'meet') {
      if (this.origamiSnapping) {
        this.origamiAnim = Math.min(1, this.origamiAnim + dt * (this.reduced ? 8 : 3.2));
        if (this.origamiAnim >= 1) {
          this.origamiSnapping = false;
          this.origamiStep += 1;
          this.origamiAnim = 0;
          if (this.origamiStep >= 3 && !this.meetLocked) {
            this.meetLocked = true;
            this.audio?.ticketSnap(this.side);
            this.cb.onBeatComplete?.('meet', this.side);
          }
        }
      }
      if (this.meetLocked && this.meetClimax < 1) {
        this.meetClimax = Math.min(1, this.meetClimax + dt * 0.85);
      }
    }

    // Stage 3A Matteo's smooth Architect T-Square glide & revealed room pulse decay
    if (this.stage === 'love' && this.side === 'matteo') {
      if (!this.rulerDragging) {
        this.rulerProg += (this.rulerTarget - this.rulerProg) * Math.min(1, dt * 8.5);
        this.checkRulerMilestones(this.rulerProg);
      }
      for (let i = 0; i < 4; i++) {
        if (this.roomPulse[i] > 0) this.roomPulse[i] = Math.max(0, this.roomPulse[i] - dt * 0.72);
      }
      if (this.roomNoteTimer > 0) {
        this.roomNoteTimer = Math.max(0, this.roomNoteTimer - dt);
        if (this.roomNoteTimer === 0) this.roomNoteIdx = -1;
      }
    }

    // Stage 3B Sofia's seasonal blooms
    for (let i = 0; i < 4; i++) {
      if (this.seasonsLit[i]) {
        this.seasonBloom[i] = Math.min(1, this.seasonBloom[i] + dt * 1.5);
      }
    }

    // Stage 4 Pop-Up elevation, glowing lantern pools & joyful golden butterfly swarm
    if (this.stage === 'proposal') {
      // Elevate the 3D Belvedere physically once the twin gatefold wings swing past 30%!
      if (this.transition > 0.3 || this.reduced) {
        this.popupRise = Math.min(1, this.popupRise + dt * 1.45);
      }
      for (let i = 0; i < 5; i++) {
        if (this.lanterns[i]) {
          this.lanternGlow[i] = Math.min(1, this.lanternGlow[i] + dt * 3.0);
        }
      }
      for (const pb of this.proposalButterflies) {
        pb.x += (pb.vx + Math.sin(nowSec * 3.2 + pb.phase) * 24) * dt;
        pb.y += pb.vy * dt;
        pb.vy *= 0.992;
        if (pb.y < this.layout.popup.y + 40) pb.vy = Math.max(pb.vy, -8);
        pb.life = Math.max(0, pb.life - dt * 0.14);
      }
    }

    // Sparks particle update
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 65 * dt;
      sp.life -= dt * 1.1;
      if (sp.life <= 0) this.sparks.splice(i, 1);
    }

    // Stage 5 Drifting origami paper boats on the Tyrrhenian watercolor harbor
    if (this.stage === 'atlas') {
      const mobile = this.layout.mobile;
      for (const b of this.boats) {
        if (!this.reduced && this.hoveredBoat !== b) {
          b.u += b.speed * b.dir * dt;
          if (b.u > 0.88) { b.u = 0.88; b.dir = -1; }
          if (b.u < 0.14) { b.u = 0.14; b.dir = 1; }
        }
        if (b.splash > 0) b.splash = Math.max(0, b.splash - dt * 1.5);
        const bobY = this.reduced ? 0 : Math.sin(nowSec * 1.6 + b.driftPhase) * 4;
        b.x = b.u * this.w;
        const minWaterY = this.coastYAt(b.x) + (mobile ? 34 : 38);
        const maxWaterY = this.h - (mobile ? 124 : 138);
        b.y = clamp(b.v * this.h, minWaterY, maxWaterY) + bobY;
      }
    }

    // Next-fold tab hover spring
    const tabHot = Boolean(this.nextTabRect && this.pointer.inside && this.inRect(this.pointer.x, this.pointer.y, this.nextTabRect, 8));
    this.nextTabHover += ((tabHot ? 1 : 0) - this.nextTabHover) * Math.min(1, dt * 12);
  }

  loop(now) {
    if (!this.running) return;
    const dt = Math.min(0.05, Math.max(0.004, (now - this.lastTime) * 0.001));
    this.lastTime = now;
    const sec = now * 0.001;

    this.step(dt, sec);
    this.draw(sec);
    requestAnimationFrame(this.loop);
  }

  /* ---------- Master Fullscreen Renderer ---------- */

  draw(t) {
    const ctx = this.ctx;
    const w = this.w;
    const h = this.h;
    this.nextTabRect = null;

    if (this.stage === 'atlas') {
      this.drawCoastalAtlas(ctx, w, h, t);
      return;
    }

    // Sunlit Italian Travertine & Oiled Cedar Tabletop Backdrop (Stages 0..4)
    this.drawSunlitDesk(ctx, w, h, t);

    if (this.stage === 'seal') {
      this.drawSealEnvelope(ctx, t);
    } else if (this.stage === 'choice') {
      this.drawChoiceSquare(ctx, t);
    } else if (this.stage === 'meet') {
      this.drawMeetSpread(ctx, t);
    } else if (this.stage === 'love') {
      this.drawLoveQuadSpread(ctx, t);
    } else if (this.stage === 'proposal') {
      this.drawProposalPopup(ctx, t);
    }

    // Draw warm floating sparks (match ignition / 5th lantern reveal)
    for (const sp of this.sparks) {
      ctx.save();
      ctx.globalAlpha = clamp(sp.life, 0, 1);
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  drawSunlitDesk(ctx, w, h, t) {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#efe7d8');
    g.addColorStop(0.55, '#e5d9c4');
    g.addColorStop(1, '#d6c6ac');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Warm Mediterranean morning window sunbeam from top-right
    const sun = ctx.createRadialGradient(w * 0.85, h * 0.08, 12, w * 0.72, h * 0.34, Math.max(w, h) * 0.78);
    sun.addColorStop(0, 'rgba(255, 250, 232, 0.72)');
    sun.addColorStop(0.5, 'rgba(255, 242, 212, 0.18)');
    sun.addColorStop(1, 'rgba(255, 242, 212, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);

    // Soft swaying olive-branch shadows across desk corners
    const drawOliveShadow = (x0, y0, ang, sc, sway) => {
      ctx.save();
      ctx.translate(x0, y0);
      ctx.rotate(ang + sway * 0.03);
      ctx.scale(sc, sc);
      ctx.fillStyle = 'rgba(72, 58, 42, 0.045)';
      ctx.strokeStyle = 'rgba(72, 58, 42, 0.045)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(110, -14, 240, 16);
      ctx.stroke();
      for (const [lx, ly, la] of [[46, -6, -0.7], [82, -9, 0.6], [122, -7, -0.65], [158, -1, 0.55], [198, 7, -0.4]]) {
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(la);
        ctx.beginPath();
        ctx.ellipse(22, 0, 24, 7.5, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    };
    const sc = Math.min(w, h) / 760;
    drawOliveShadow(-22, h * 0.06, 0.52, sc, this.reduced ? 0 : Math.sin(t * 0.45));
    drawOliveShadow(w + 22, h * 0.9, -2.55, sc, this.reduced ? 0 : Math.cos(t * 0.4));
  }

  /** Helper: Draws textured archival cotton linen paper with realistic drop shadow & optional crease lines */
  drawLinenSheet(ctx, x, y, w, h, { vCrease = false, hCrease = false, shadow = 24 } = {}) {
    ctx.save();
    ctx.shadowColor = 'rgba(52, 38, 24, 0.2)';
    ctx.shadowBlur = shadow;
    ctx.shadowOffsetY = Math.round(shadow * 0.35);

    const pg = ctx.createLinearGradient(x, y, x + w, y + h);
    pg.addColorStop(0, '#fcf9f1');
    pg.addColorStop(0.55, '#f6efe2');
    pg.addColorStop(1, '#ede3d1');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 3);
    ctx.fill();
    ctx.restore();

    // Subtle deckled linen border
    ctx.strokeStyle = 'rgba(136, 114, 86, 0.34)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);

    // Embossed physical fold creases
    if (vCrease) {
      const mx = x + w * 0.5;
      const cg = ctx.createLinearGradient(mx - 12, y, mx + 12, y);
      cg.addColorStop(0, 'rgba(92, 74, 52, 0)');
      cg.addColorStop(0.47, 'rgba(92, 74, 52, 0.11)');
      cg.addColorStop(0.52, 'rgba(255, 252, 246, 0.55)');
      cg.addColorStop(1, 'rgba(92, 74, 52, 0)');
      ctx.fillStyle = cg;
      ctx.fillRect(mx - 12, y, 24, h);
    }
    if (hCrease) {
      const my = y + h * 0.5;
      const cg = ctx.createLinearGradient(x, my - 10, x, my + 10);
      cg.addColorStop(0, 'rgba(92, 74, 52, 0)');
      cg.addColorStop(0.47, 'rgba(92, 74, 52, 0.11)');
      cg.addColorStop(0.53, 'rgba(255, 252, 246, 0.52)');
      cg.addColorStop(1, 'rgba(92, 74, 52, 0)');
      ctx.fillStyle = cg;
      ctx.fillRect(x, my - 10, w, 20);
    }
  }

  /** Helper: Draws an irresistible curled paper ribbon CTA — mathematically clamped NEVER to overlap #story-whisper! */
  drawNextFoldTab(ctx, cx, y, label, t) {
    const padX = 20;
    ctx.save();
    ctx.font = '500 13px "Space Grotesk", sans-serif';
    const tw = ctx.measureText(label).width;
    const bw = Math.round(tw + padX * 2);
    const bh = 36;
    const bx = Math.round(cx - bw * 0.5);
    const bob = this.reduced ? 0 : Math.sin(t * 2.8) * 2.2;
    const whisperTop = this.getWhisperTopY();
    const maxBy = Math.round(whisperTop - bh - 12);
    const desiredBy = Math.round(y - bh * 0.5 + bob - this.nextTabHover * 2);
    const by = Math.min(desiredBy, maxBy);
    this.nextTabRect = { x: bx, y: by, w: bw, h: bh };

    ctx.shadowColor = 'rgba(42, 30, 18, 0.22)';
    ctx.shadowBlur = 14 + this.nextTabHover * 6;
    ctx.shadowOffsetY = 5;

    ctx.fillStyle = this.nextTabHover > 0.2 ? '#233d5c' : '#2d241c';
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 999);
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(219, 184, 120, 0.65)';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    ctx.fillStyle = '#faf4e8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, by + bh * 0.5 + 0.5);
    ctx.restore();
  }

  /* ---------- STAGE 0: Wax-Sealed Linen Envelope + Kinetic Origami Butterfly Surprise ---------- */

  drawSealEnvelope(ctx, t) {
    const e = this.layout.env;
    const sq = this.layout.sq;
    const crack = this.sealCrackAmt;
    const emerge = this.cardEmerge;
    const fadeTitle = clamp(1 - emerge * 1.4, 0, 1);

    // Subtle handcrafted calligraphy above envelope (fades cleanly as origami square slides out!)
    if (fadeTitle > 0.02) {
      ctx.save();
      ctx.globalAlpha = fadeTitle;
      ctx.textAlign = 'center';
      if (this.guestName) {
        ctx.fillStyle = '#b4563d';
        ctx.font = 'italic 500 22px "Cormorant Garamond", Georgia, serif';
        ctx.fillText(`For ${this.guestName},`, e.cx, e.y - 78);
      }
      ctx.fillStyle = 'rgba(72, 58, 44, 0.62)';
      ctx.font = '500 10.5px "Space Grotesk", sans-serif';
      ctx.fillText('AN ORIGAMI LINEN LETTER · RAVELLO, ITALY', e.cx, e.y - 52);
      ctx.fillStyle = '#251e18';
      ctx.font = `italic 500 ${this.layout.mobile ? 34 : 38}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText(`${this.cfg.couple.groom.name} & ${this.cfg.couple.bride.name}`, e.cx, e.y - 20);
      ctx.restore();
    }

    // Envelope drifts downward gently & dissolves as the emerging origami square glides to center-stage!
    const envShiftY = emerge * 115;
    const envAlpha = clamp(1 - emerge * 1.15, 0, 1);

    if (envAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = envAlpha;
      ctx.translate(0, envShiftY);

      // Envelope back pocket + open Florentine marbled throat visible once the 3D flap swings up!
      this.drawLinenSheet(ctx, e.x, e.y, e.w, e.h, { shadow: 28 });

      if (this.flapAngle > 0.08) {
        ctx.save();
        ctx.fillStyle = '#a34832';
        ctx.beginPath();
        ctx.moveTo(e.x + 2, e.y);
        ctx.lineTo(e.x + e.w - 2, e.y);
        ctx.lineTo(e.cx, e.y + e.h * 0.48);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // If the 3D flap is already past 90°, draw it BEHIND the emerging origami square!
      if (this.flapAngle > Math.PI * 0.5) {
        draw3DEnvelopeFlap(ctx, { x: e.x, y: e.y, w: e.w, tipDrop: e.sealY - e.y, angle: this.flapAngle });
      }

      // Envelope front lower pocket fold
      ctx.save();
      ctx.fillStyle = '#f7f1e3';
      ctx.strokeStyle = 'rgba(136, 114, 86, 0.34)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(e.x, e.y);
      ctx.lineTo(e.cx, e.sealY);
      ctx.lineTo(e.x + e.w, e.y);
      ctx.lineTo(e.x + e.w, e.y + e.h);
      ctx.lineTo(e.x, e.y + e.h);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Natural cotton twine uncurls and drops gently loose when wax shatters!
      const twineAlpha = clamp(1 - crack * 1.4, 0, 1);
      if (twineAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = envAlpha * twineAlpha;
        ctx.strokeStyle = 'rgba(154, 126, 90, 0.56)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(e.x, e.sealY);
        ctx.lineTo(e.x + e.w, e.sealY);
        ctx.moveTo(e.cx, e.y);
        ctx.lineTo(e.cx, e.y + e.h);
        ctx.stroke();
        ctx.restore();
      }

      // If 3D flap is still closing/rising (< 90°), draw it ON TOP of envelope pocket!
      if (this.flapAngle <= Math.PI * 0.5) {
        draw3DEnvelopeFlap(ctx, { x: e.x, y: e.y, w: e.w, tipDrop: e.sealY - e.y, angle: this.flapAngle });
      }

      // Vintage Ravello postage mark on front-right corner of envelope
      drawPostmarkSeal(ctx, e.x + e.w - 46, e.y + 38, 19, { stamp: 'olive', city: 'RAVELLO', color: 'rgba(35, 61, 92, 0.48)' });

      // Sculpted crimson wax seal (visible before full fracture burst!)
      const waxAlpha = clamp(1 - crack * 1.25, 0, 1);
      if (waxAlpha > 0.02) {
        const pulse = this.reduced || this.sealCracked ? 0 : 0.5 + 0.5 * Math.sin(t * 2.8);
        ctx.save();
        ctx.globalAlpha = envAlpha * waxAlpha;
        ctx.translate(e.cx, e.sealY);

        if (!this.sealCracked) {
          const halo = ctx.createRadialGradient(0, 0, 14, 0, 0, 46 + pulse * 9);
          halo.addColorStop(0, `rgba(180, 86, 61, ${(0.24 + pulse * 0.14).toFixed(2)})`);
          halo.addColorStop(1, 'rgba(180, 86, 61, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(0, 0, 54, 0, TAU);
          ctx.fill();
        }

        const split = crack * 14;
        for (const half of [-1, 1]) {
          ctx.save();
          ctx.translate(half * split, crack * 6);
          ctx.rotate(half * crack * 0.28);
          ctx.beginPath();
          if (half < 0) ctx.rect(-38, -38, 38, 76);
          else ctx.rect(0, -38, 38, 76);
          ctx.clip();

          const wg = ctx.createRadialGradient(-6, -8, 2, 0, 0, 28);
          wg.addColorStop(0, '#dc7b60');
          wg.addColorStop(0.55, '#b4523a');
          wg.addColorStop(1, '#712b1c');
          ctx.fillStyle = wg;
          ctx.beginPath();
          for (let i = 0; i < 24; i++) {
            const a = (i / 24) * TAU;
            const rad = 25 + Math.sin(i * 3.1) * 1.8 + Math.cos(i * 5.2) * 1.1;
            const px = Math.cos(a) * rad;
            const py = Math.sin(a) * rad;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = 'rgba(255, 224, 198, 0.42)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(0, 0, 18.5, 0, TAU);
          ctx.stroke();

          ctx.fillStyle = '#fae5cf';
          ctx.font = 'italic 600 13px "Cormorant Garamond", Georgia, serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('M · S', 0, 1);
          ctx.restore();
        }

        if (crack > 0.04) {
          ctx.strokeStyle = '#fff5e6';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(0, -25); ctx.lineTo(-4, -7); ctx.lineTo(5, 7); ctx.lineTo(-3, 25);
          ctx.moveTo(-4, -7); ctx.lineTo(-17, -14);
          ctx.moveTo(5, 7); ctx.lineTo(18, 12);
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();
    }

    // Emerging Folded Origami Blintz Square smoothly sliding up out of the open envelope into exact Stage 1 position!
    if (emerge > 0.02) {
      ctx.save();
      const sc = lerp(0.56, 1, emerge);
      const cyNow = lerp(e.y + e.h * 0.42, sq.y + sq.h * 0.5, emerge);
      ctx.globalAlpha = clamp(emerge * 1.35, 0, 1);
      ctx.translate(sq.x + sq.w * 0.5, cyNow);
      ctx.scale(sc, sc);
      ctx.translate(-(sq.x + sq.w * 0.5), -(sq.y + sq.h * 0.5));
      this.drawBlintzSquareContents(ctx, sq, t);
      ctx.restore();
    }

    // Spinning 3D Crimson Wax Shards scattering onto the sunlit desk
    drawWaxShards(ctx, this.waxShards);

    // KINETIC WIND-UP ORIGAMI BUTTERFLIES bursting skyward out of the envelope & circling to land on Matteo & Sofia's corners!
    for (const bf of this.butterflies) {
      // Rapid decelerating wind-up rubber-band wing flutter! (26 Hz at launch -> serene 3.5 Hz breathing at landing)
      const flutterFreq = lerp(26, 3.8, bf.prog);
      const flap = Math.sin(t * flutterFreq + bf.phase);
      drawOrigamiButterfly(ctx, bf.x, bf.y, {
        scale: (this.layout.mobile ? 0.78 : 0.96) * lerp(0.7, 1.0, Math.min(1, bf.prog * 2.5)),
        rotation: bf.rot,
        flap,
        altitude: bf.altitude,
        palette: bf.palette
      });
    }

    // Whisper instruction below envelope before cracking
    if (!this.sealCracked) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(64, 52, 38, 0.74)';
      ctx.font = 'italic 500 17px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('Break the crimson wax seal to release what is folded inside', e.cx, e.y + e.h + 32);
      ctx.restore();
    }
  }

  /* ---------- STAGE 1: Origami Blintz Square with Perched Kinetic Butterflies ---------- */

  drawBlintzSquareContents(ctx, sq, t) {
    // Base folded linen square
    this.drawLinenSheet(ctx, sq.x, sq.y, sq.w, sq.h, { vCrease: true, hCrease: true, shadow: 26 });

    const mLift = this.flapHover.matteo;
    const sLift = this.flapHover.sofia;

    // Upper-Left Origami Flap: Matteo's Blueprint Margin (Prussian Navy)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(sq.x, sq.y);
    ctx.lineTo(sq.x + sq.w, sq.y);
    ctx.lineTo(sq.x, sq.y + sq.h);
    ctx.closePath();
    ctx.clip();

    const mg = ctx.createLinearGradient(sq.x, sq.y, sq.x + sq.w * 0.65, sq.y + sq.h * 0.65);
    mg.addColorStop(0, mLift > 0.08 ? '#eaf1f8' : '#f7f3ea');
    mg.addColorStop(1, mLift > 0.08 ? '#d6e3f0' : '#efe8da');
    ctx.fillStyle = mg;
    ctx.fillRect(sq.x, sq.y, sq.w, sq.h);

    ctx.strokeStyle = `rgba(35, 61, 92, ${(0.12 + mLift * 0.16).toFixed(2)})`;
    ctx.lineWidth = 0.8;
    for (let g = 28; g < sq.w * 0.72; g += 28) {
      ctx.beginPath();
      ctx.moveTo(sq.x + g, sq.y);
      ctx.lineTo(sq.x + g, sq.y + sq.h - g);
      ctx.stroke();
    }

    const mcx = sq.x + sq.w * 0.29;
    const mcy = sq.y + sq.h * 0.34;
    ctx.fillStyle = '#233d5c';
    ctx.textAlign = 'center';
    ctx.font = '500 10px "Space Grotesk", sans-serif';
    ctx.fillText("MATTEO'S SIDE", mcx, mcy + 6);
    ctx.font = 'italic 500 20px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('How he remembers', mcx, mcy + 26);
    if (this.completedSides.has('matteo')) {
      ctx.fillStyle = '#5f755c';
      ctx.font = '500 10px "Space Grotesk", sans-serif';
      ctx.fillText('✓ UNFOLDED', mcx, mcy + 44);
    }
    ctx.restore();

    // Real 3D corner peel-up triangle on Matteo's corner when hovered!
    if (mLift > 0.02) {
      const curl = mLift * 36;
      ctx.save();
      ctx.fillStyle = '#233d5c';
      ctx.beginPath();
      ctx.moveTo(sq.x, sq.y);
      ctx.lineTo(sq.x + curl * 1.4, sq.y);
      ctx.lineTo(sq.x, sq.y + curl * 1.4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fcf8ef';
      ctx.strokeStyle = 'rgba(35, 61, 92, 0.38)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sq.x + curl * 1.4, sq.y);
      ctx.lineTo(sq.x, sq.y + curl * 1.4);
      ctx.lineTo(sq.x + curl * 1.15, sq.y + curl * 1.15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Lower-Right Origami Flap: Sofia's Watercolor Margin (Terracotta)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(sq.x + sq.w, sq.y);
    ctx.lineTo(sq.x + sq.w, sq.y + sq.h);
    ctx.lineTo(sq.x, sq.y + sq.h);
    ctx.closePath();
    ctx.clip();

    const sg = ctx.createLinearGradient(sq.x + sq.w * 0.35, sq.y + sq.h * 0.35, sq.x + sq.w, sq.y + sq.h);
    sg.addColorStop(0, sLift > 0.08 ? '#faf0ea' : '#f7f1e6');
    sg.addColorStop(1, sLift > 0.08 ? '#f1dad0' : '#ece2d0');
    ctx.fillStyle = sg;
    ctx.fillRect(sq.x, sq.y, sq.w, sq.h);

    const wash = ctx.createRadialGradient(sq.x + sq.w * 0.78, sq.y + sq.h * 0.78, 8, sq.x + sq.w * 0.72, sq.y + sq.h * 0.72, sq.w * 0.42);
    wash.addColorStop(0, `rgba(180, 86, 61, ${(0.12 + sLift * 0.14).toFixed(2)})`);
    wash.addColorStop(1, 'rgba(180, 86, 61, 0)');
    ctx.fillStyle = wash;
    ctx.fillRect(sq.x, sq.y, sq.w, sq.h);

    const scx = sq.x + sq.w * 0.71;
    const scy = sq.y + sq.h * 0.75;
    ctx.fillStyle = '#b4563d';
    ctx.textAlign = 'center';
    ctx.font = '500 10px "Space Grotesk", sans-serif';
    ctx.fillText("SOFIA'S SIDE", scx, scy + 2);
    ctx.font = 'italic 500 20px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('How she remembers', scx, scy + 22);
    if (this.completedSides.has('sofia')) {
      ctx.fillStyle = '#5f755c';
      ctx.font = '500 10px "Space Grotesk", sans-serif';
      ctx.fillText('✓ UNFOLDED', scx, scy + 40);
    }
    ctx.restore();

    // Real 3D corner peel-up triangle on Sofia's corner when hovered!
    if (sLift > 0.02) {
      const curl = sLift * 36;
      ctx.save();
      ctx.fillStyle = '#b4563d';
      ctx.beginPath();
      ctx.moveTo(sq.x + sq.w, sq.y + sq.h);
      ctx.lineTo(sq.x + sq.w - curl * 1.4, sq.y + sq.h);
      ctx.lineTo(sq.x + sq.w, sq.y + sq.h - curl * 1.4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fcf8ef';
      ctx.strokeStyle = 'rgba(180, 86, 61, 0.38)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sq.x + sq.w - curl * 1.4, sq.y + sq.h);
      ctx.lineTo(sq.x + sq.w, sq.y + sq.h - curl * 1.4);
      ctx.lineTo(sq.x + sq.w - curl * 1.15, sq.y + sq.h - curl * 1.15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Crisp origami diagonal blintz fold seam + brass divider medallion
    ctx.save();
    ctx.strokeStyle = 'rgba(112, 92, 66, 0.42)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(sq.x + sq.w, sq.y);
    ctx.lineTo(sq.x, sq.y + sq.h);
    ctx.stroke();

    const pulse = this.reduced ? 0 : Math.sin(t * 2.5) * 2;
    ctx.fillStyle = '#faf5ea';
    ctx.strokeStyle = '#caa25e';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(sq.x + sq.w * 0.5, sq.y + sq.h * 0.5, 16 + pulse * 0.3, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#8b6a32';
    ctx.font = 'italic 600 11px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('or', sq.x + sq.w * 0.5, sq.y + sq.h * 0.5 + 0.5);
    ctx.restore();
  }

  drawChoiceSquare(ctx, t) {
    const sq = this.layout.sq;
    this.ensureChoiceButterflies();
    this.drawBlintzSquareContents(ctx, sq, t);

    // Draw Matteo's & Sofia's perched kinetic origami butterflies gently breathing (and fluttering eagerly on hover!)
    for (const bf of this.butterflies) {
      const hover = bf.palette === 'matteo' ? this.flapHover.matteo : this.flapHover.sofia;
      const freq = 3.2 + hover * 13;
      const flap = this.reduced ? 0.3 : Math.sin(t * freq + bf.phase);
      drawOrigamiButterfly(ctx, bf.x, bf.y, {
        scale: (this.layout.mobile ? 0.78 : 0.94) + hover * 0.12,
        rotation: bf.rot,
        flap,
        altitude: bf.altitude,
        palette: bf.palette
      });
    }

    // Editorial prompt above & below folded origami square
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#251e18';
    ctx.font = 'italic 500 28px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Two origami wings, one letter.', sq.x + sq.w * 0.5, sq.y - 24);
    ctx.fillStyle = 'rgba(72, 58, 44, 0.74)';
    ctx.font = '400 13px "Space Grotesk", sans-serif';
    ctx.fillText('Unfold Matteo’s or Sofia’s butterfly corner first — both paths meet at the same Ravello terrace.', sq.x + sq.w * 0.5, sq.y + sq.h + 28);
    ctx.restore();
  }

  /* ---------- STAGE 2: True 3D Horizontal Book-Unfold + Interactive 3-Step Venice Origami ---------- */

  drawMeetSpread(ctx, t) {
    const s = this.layout.spread2;
    const persp = this.cfg.perspectives[this.side];
    const isMatteo = this.side === 'matteo';
    const accent = isMatteo ? '#233d5c' : '#b4563d';
    const ease = 1 - Math.pow(1 - this.transition, 3);
    const foldAngle = ease * Math.PI;
    const unfolding = this.transition < 0.995 && !this.reduced;

    if (unfolding) {
      // REAL 3D HORIZONTAL HINGED BOOK UNFOLD!
      // Left half sits stationary while right half swings open around the center crease (0 -> 180 deg) with perspective & cast shadow!
      const halfW = s.w * 0.5;
      this.drawLinenSheet(ctx, s.x, s.y, halfW, s.h, { shadow: 24 });
      if (foldAngle > Math.PI * 0.5) {
        // Right interior base revealed behind swinging flap once flap passes 90 deg
        this.drawLinenSheet(ctx, s.x + halfW, s.y, halfW, s.h, { shadow: 22 });
      }
      draw3DRectFlap(ctx, {
        hingeX: s.x + halfW,
        hingeY: s.y + s.h * 0.5,
        width: halfW,
        height: s.h,
        axis: 'vertical',
        side: -1,
        angle: foldAngle,
        frontFill: isMatteo ? '#e6edf4' : '#f3e2d8',
        backFill: '#f9f3e6'
      });
      return;
    }

    this.drawLinenSheet(ctx, s.x, s.y, s.w, s.h, { vCrease: true, shadow: 26 });

    ctx.save();
    ctx.beginPath();
    ctx.rect(s.x, s.y, s.w, s.h);
    ctx.clip();

    // 1. Living Venetian Rainy Canal Scene + Animated Umbrella / Swallow Climax!
    drawVeniceMeetScene(ctx, s, {
      side: this.side,
      climax: this.meetClimax,
      step: this.origamiStep,
      t,
      reduced: this.reduced
    });

    // 2. Subtle Folio Markers & 3-Step Origami Fold Progress Counter
    ctx.fillStyle = 'rgba(84, 68, 52, 0.62)';
    ctx.font = '500 9.5px "Space Grotesk", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`FOLD I · ${persp.meet.year.toUpperCase()}`, s.x + 18, s.y + 22);
    ctx.textAlign = 'right';
    ctx.fillText(`${persp.label.toUpperCase()} · ${Math.min(3, this.origamiStep)} / 3 FOLDS`, s.x + s.w - 18, s.y + 22);

    // 3. Center Interactive 3-Step 3D Origami Square (disappears smoothly into Venice climax once fold 3 completes!)
    if (this.origamiStep < 3) {
      const sqSize = Math.min(s.w * (this.layout.mobile ? 0.44 : 0.25), s.h * 0.48, 178);
      const ox = s.x + s.w * 0.5;
      const oy = s.y + s.h * 0.45;
      this.origamiHandles = isMatteo
        ? drawOrigamiUmbrella(ctx, ox, oy, sqSize, this.origamiStep, this.origamiAnim, t)
        : drawOrigamiSwallow(ctx, ox, oy, sqSize, this.origamiStep, this.origamiAnim, t);

      // Clean tactile crease guidance right above the bottom margin
      ctx.fillStyle = accent;
      ctx.font = '500 11.5px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.origamiHandles.hint.toUpperCase(), ox, s.y + s.h - 22);
    } else {
      this.origamiHandles = null;
      // Resolved poetic Venice line blooms cleanly on pure cream linen below the shimmering canal!
      const lineAlpha = clamp((this.meetClimax - 0.25) / 0.65, 0, 1);
      if (lineAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = lineAlpha;
        ctx.fillStyle = '#2d241c';
        ctx.font = `italic 500 ${this.layout.mobile ? 15 : 18}px "Cormorant Garamond", Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.fillText(persp.meet.resolvedLine, s.x + s.w * 0.5, s.y + s.h - 22);
        ctx.restore();
      }
    }

    ctx.restore();

    if (this.meetClimax > 0.55) {
      this.drawNextFoldTab(ctx, s.x + s.w * 0.5, s.y + s.h + 26, 'Unfold downward ↓', t);
    }
  }

  /* ---------- STAGE 3: 4-Panel Quad Spread (Matteo Desk vs Sofia 4-Season Dial) ---------- */

  drawLoveQuadSpread(ctx, t) {
    const q = this.layout.spread4;
    const ease = 1 - Math.pow(1 - this.transition, 3);
    const foldAngle = ease * Math.PI;
    const unfolding = this.transition < 0.995 && !this.reduced;

    if (unfolding) {
      // REAL 3D VERTICAL HINGED UNFOLD (Lower two quadrants swing open downward around horizontal center crease!)
      const halfH = q.h * 0.5;
      this.drawLinenSheet(ctx, q.x, q.y, q.w, halfH, { vCrease: true, shadow: 26 });
      if (foldAngle > Math.PI * 0.5) {
        this.drawLinenSheet(ctx, q.x, q.y + halfH, q.w, halfH, { vCrease: true, shadow: 24 });
      }
      draw3DRectFlap(ctx, {
        hingeX: q.x + q.w * 0.5,
        hingeY: q.y + halfH,
        width: q.w,
        height: halfH,
        axis: 'horizontal',
        side: -1,
        angle: foldAngle,
        frontFill: this.side === 'matteo' ? '#e6edf4' : '#f4e3d9',
        backFill: '#faf4e8'
      });
      return;
    }

    this.drawLinenSheet(ctx, q.x, q.y, q.w, q.h, { vCrease: true, hCrease: true, shadow: 28 });

    ctx.save();
    ctx.beginPath();
    ctx.rect(q.x, q.y, q.w, q.h);
    ctx.clip();

    if (this.side === 'matteo') {
      this.drawMatteoDeskScene(ctx, q, t);
    } else {
      this.drawSofiaSeasonsScene(ctx, q, t);
    }

    ctx.restore();

    if (this.loveComplete) {
      this.drawNextFoldTab(ctx, q.x + q.w * 0.5, q.y + q.h + 24, 'Swing the courtyard wings open →', t);
    }
  }

  /** Stage 3A — Matteo's "From Blueprint to Home" Walnut & Brass T-Square Reveal */
  drawMatteoDeskScene(ctx, q, t) {
    drawMatteoBlueprintHome(ctx, q, {
      rulerProg: this.rulerProg,
      t,
      reduced: this.reduced,
      dragging: this.rulerDragging,
      complete: this.loveComplete,
      mobile: this.layout.mobile,
      roomPulse: this.roomPulse,
      roomNoteIdx: this.roomNoteIdx,
      roomNoteAlpha: clamp(this.roomNoteTimer / 0.6, 0, 1)
    });

    if (this.loveComplete) {
      ctx.save();
      ctx.fillStyle = '#2d241c';
      ctx.font = `italic 500 ${this.layout.mobile ? 14 : 17.5}px "Cormorant Garamond", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.fillText(this.cfg.perspectives.matteo.love.resolvedLine, q.x + q.w * 0.5, q.y + q.h - 14, q.w - 30);
      ctx.restore();
    }
  }

  /** Stage 3B — Sofia's Four-Season Watercolor Brass Compass Dial */
  drawSofiaSeasonsScene(ctx, q, t) {
    const g = this.getSofiaCompassGeom();
    const seasons = [
      { name: 'Autumn · Florence', color: 'rgba(196, 102, 62, 0.24)', ink: '#9e4728', tx: 0.76, ty: 0.25 },
      { name: 'Winter · Train Steam', color: 'rgba(66, 98, 134, 0.22)', ink: '#2c4a6b', tx: 0.76, ty: 0.75 },
      { name: 'Spring · Lemon Grove', color: 'rgba(104, 146, 96, 0.24)', ink: '#3d5e3a', tx: 0.24, ty: 0.75 },
      { name: 'Summer · Amalfi Sea', color: 'rgba(218, 174, 82, 0.26)', ink: '#8f6920', tx: 0.24, ty: 0.25 }
    ];

    // Paint each quarter's living watercolor wash & drifting seasonal motifs as it unlocks!
    const quadRects = [
      { x: g.cx, y: q.y, w: q.w * 0.5, h: q.h * 0.5 },
      { x: g.cx, y: g.cy, w: q.w * 0.5, h: q.h * 0.5 },
      { x: q.x, y: g.cy, w: q.w * 0.5, h: q.h * 0.5 },
      { x: q.x, y: q.y, w: q.w * 0.5, h: q.h * 0.5 }
    ];

    seasons.forEach((sn, i) => {
      const b = this.seasonBloom[i];
      const qr = quadRects[i];
      // Hand-illustrated paper-cut seasonal vignette pops smoothly into living color inside each quadrant!
      drawSeasonVignette(ctx, qr, i, b, t, this.reduced);

      // Season quadrant calligraphy label positioned cleanly clear of compass, vignettes & bottom quote!
      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = b > 0.2 ? sn.ink : 'rgba(92, 76, 60, 0.48)';
      ctx.font = `italic 500 ${this.layout.mobile ? 14 : 17}px "Cormorant Garamond", Georgia, serif`;
      const labelY = (i === 0 || i === 3)
        ? qr.y + 44
        : (this.layout.mobile ? qr.y + qr.h - 44 : qr.y + 28);
      ctx.fillText(sn.name, q.x + q.w * sn.tx, labelY, qr.w - 14);
      ctx.restore();
    });

    // Folio header
    const litCount = this.seasonsLit.filter(Boolean).length;
    ctx.fillStyle = 'rgba(180, 86, 61, 0.72)';
    ctx.font = '500 10px "Space Grotesk", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('FOLD II · FOUR SEASONS TOGETHER', q.x + 20, q.y + 24);
    ctx.textAlign = 'right';
    ctx.fillText(`${litCount} / 4 SEASONS PAINTED`, q.x + q.w - 20, q.y + 24);

    // Antique Brass Astrolabe Compass Ring in center
    ctx.save();
    ctx.translate(g.cx, g.cy);

    ctx.fillStyle = 'rgba(252, 248, 240, 0.88)';
    ctx.beginPath();
    ctx.arc(0, 0, g.r * 0.56, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = '#c49b52';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, g.r * 0.56, 0, TAU);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(180, 140, 74, 0.45)';
    ctx.lineWidth = 1;
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * TAU;
      const r0 = g.r * (k % 6 === 0 ? 0.44 : 0.5);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a) * g.r * 0.55, Math.sin(a) * g.r * 0.55);
      ctx.stroke();
    }

    // Draggable Gleaming Brass Compass Needle
    ctx.rotate(this.compassAngle);
    ctx.shadowColor = 'rgba(42, 30, 18, 0.28)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;

    // Terracotta north pointer tip
    ctx.fillStyle = '#b4563d';
    ctx.beginPath();
    ctx.moveTo(g.r * 0.52, 0);
    ctx.lineTo(0, -8);
    ctx.lineTo(0, 8);
    ctx.closePath();
    ctx.fill();

    // Prussian tail
    ctx.fillStyle = '#233d5c';
    ctx.beginPath();
    ctx.moveTo(-g.r * 0.34, 0);
    ctx.lineTo(0, -7);
    ctx.lineTo(0, 7);
    ctx.closePath();
    ctx.fill();

    // Center brass jewel cap
    ctx.fillStyle = '#efd294';
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, TAU);
    ctx.fill();
    ctx.restore();

    if (this.loveComplete) {
      ctx.fillStyle = '#2d241c';
      ctx.font = `italic 500 ${this.layout.mobile ? 14.5 : 18}px "Cormorant Garamond", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.fillText(this.cfg.perspectives.sofia.love.resolvedLine, q.x + q.w * 0.5, q.y + q.h - 20, q.w - 26);
    }
  }

  /* ---------- STAGE 4: Rising 3D Architectural Pop-Up Courtyard (CONVERGENCE) ---------- */

  drawProposalPopup(ctx, t) {
    const p = this.layout.popup;
    const mobile = this.layout.mobile;
    const ease = 1 - Math.pow(1 - this.transition, 3);
    const wingAngle = ease * Math.PI;
    const unfolding = this.transition < 0.995 && !this.reduced;
    const wingW = p.w * 0.25;
    const litCount = this.lanterns.filter(Boolean).length;
    const warmth = litCount / 5;

    // While twin gatefold doors are still below 90 deg, show only the inner folded courtyard panel width;
    // once the wings pass 90 deg they swing out to reveal the full wide terrace sheet!
    const sheetX = (unfolding && wingAngle < Math.PI * 0.5) ? p.x + wingW : p.x;
    const sheetW = (unfolding && wingAngle < Math.PI * 0.5) ? p.w - wingW * 2 : p.w;

    this.drawLinenSheet(ctx, sheetX, p.y, sheetW, p.h, { vCrease: true, shadow: 30 });

    ctx.save();
    ctx.beginPath();
    ctx.rect(sheetX, p.y, sheetW, p.h);
    ctx.clip();

    // Twilight Amalfi indigo ink sky painted across upper frame — warms softly at horizon as lanterns ignite!
    const skyH = p.h * 0.68;
    const sky = ctx.createLinearGradient(p.x, p.y, p.x, p.y + skyH);
    sky.addColorStop(0, '#141f33');
    sky.addColorStop(0.55, warmth > 0.4 ? '#27314a' : '#1e2b42');
    sky.addColorStop(1, warmth > 0.4 ? '#6e5246' : '#323f54');
    ctx.fillStyle = sky;
    ctx.fillRect(p.x + 12, p.y + 12, p.w - 24, skyH);

    // Subtle moonlit horizon glow over the Tyrrhenian sea
    const groundY = p.y + skyH;
    const cx = p.x + p.w * 0.5;
    const hGlow = ctx.createRadialGradient(cx, groundY - 8, 12, cx, groundY - 8, p.w * 0.46);
    hGlow.addColorStop(0, `rgba(246, 198, 122, ${(0.12 + warmth * 0.28).toFixed(2)})`);
    hGlow.addColorStop(1, 'rgba(246, 198, 122, 0)');
    ctx.fillStyle = hGlow;
    ctx.fillRect(p.x + 12, p.y + 12, p.w - 24, skyH);

    // Delicate crescent moon in upper-right twilight sky
    ctx.save();
    const moonX = p.x + p.w - (mobile ? 46 : 74);
    const moonY = p.y + (mobile ? 42 : 52);
    ctx.fillStyle = 'rgba(252, 240, 206, 0.85)';
    ctx.beginPath();
    ctx.arc(moonX, moonY, mobile ? 8 : 10, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#172338';
    ctx.beginPath();
    ctx.arc(moonX + 4, moonY - 2, mobile ? 7.4 : 9.2, 0, TAU);
    ctx.fill();
    ctx.restore();

    // Subtle starry sky above the Tyrrhenian horizon
    ctx.fillStyle = 'rgba(255, 246, 224, 0.78)';
    for (let s = 0; s < 32; s++) {
      const sx = p.x + 28 + ((s * 97.3) % (p.w - 56));
      const sy = p.y + 24 + ((s * 43.1) % (skyH * 0.58));
      const tw = 0.4 + 0.6 * Math.sin(t * 2 + s);
      ctx.globalAlpha = tw * 0.68;
      ctx.beginPath();
      ctx.arc(sx, sy, s % 5 === 0 ? 1.5 : 1, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 3D PAPER-ENGINEERED POP-UP ARCHITECTURE (Physically rises up off the flat crease via popupRise!)
    const rise = this.popupRise;
    const archSpan = Math.min(p.w * (mobile ? 0.84 : 0.76), 700);
    const archH = Math.min(skyH * (mobile ? 0.56 : 0.6), mobile ? 175 : 215);

    // Soft cast paper shadow beneath the rising pop-up terrace on the lower linen floor
    ctx.fillStyle = `rgba(38, 28, 18, ${(0.2 * rise).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(cx + this.tiltX * 10, groundY + 13, archSpan * 0.52, 16 * rise, 0, 0, TAU);
    ctx.fill();

    // Back Layer: Sculpted Paper Cypress Trees & Coastal Cliff Silhouette
    ctx.save();
    ctx.translate(cx + this.tiltX * 5, groundY);
    ctx.scale(1, Math.max(0.02, rise));
    ctx.fillStyle = '#1d2d36';
    for (const [ox, ch] of [
      [-archSpan * 0.48, archH * 0.78],
      [-archSpan * 0.36, archH * 0.62],
      [archSpan * 0.37, archH * 0.66],
      [archSpan * 0.49, archH * 0.74]
    ]) {
      ctx.beginPath();
      ctx.moveTo(ox, 0);
      ctx.quadraticCurveTo(ox - 13, -ch * 0.45, ox, -ch);
      ctx.quadraticCurveTo(ox + 13, -ch * 0.45, ox, 0);
      ctx.fill();
    }
    ctx.restore();

    // Middle Layer: Rising 3D Cream-Paper Ravello Villa Belvedere (Twin Flanking Loggias + Open Sky Terrace!)
    ctx.save();
    ctx.translate(cx + this.tiltX * 12, groundY + this.tiltY * 5);
    ctx.scale(1, Math.max(0.02, rise));

    const masonry = ctx.createLinearGradient(0, -archH, 0, 0);
    masonry.addColorStop(0, warmth > 0.3 ? '#f7ead4' : '#e2dbce');
    masonry.addColorStop(1, warmth > 0.3 ? '#e2cca9' : '#c6beaf');

    const pavW = mobile ? 46 : 68;
    const halfSpan = archSpan * 0.5;
    const balH = mobile ? 26 : 32;

    // 1. Carved Stone Terrace Balustrade spanning between the two flanking Villa loggias
    ctx.fillStyle = masonry;
    ctx.strokeStyle = 'rgba(72, 56, 40, 0.36)';
    ctx.lineWidth = 1.1;
    // Lower stone plinth & upper parapet rail
    ctx.fillRect(-halfSpan + pavW * 0.8, -balH, archSpan - pavW * 1.6, 6);
    ctx.strokeRect(-halfSpan + pavW * 0.8, -balH, archSpan - pavW * 1.6, 6);
    ctx.fillRect(-halfSpan + pavW * 0.8, -7, archSpan - pavW * 1.6, 7);
    ctx.strokeRect(-halfSpan + pavW * 0.8, -7, archSpan - pavW * 1.6, 7);

    // Classic turned stone balusters along the open sea terrace
    const innerSpan = archSpan - pavW * 2;
    const balCount = Math.max(8, Math.floor(innerSpan / (mobile ? 18 : 22)));
    for (let bi = 0; bi <= balCount; bi++) {
      const bx = -innerSpan * 0.5 + (bi / balCount) * innerSpan;
      ctx.fillStyle = masonry;
      ctx.beginPath();
      ctx.roundRect(bx - 3, -balH + 6, 6, balH - 13, 2.5);
      ctx.fill();
      ctx.stroke();
    }

    // 2. Twin Flanking Ravello Stone Loggia Wings (Left & Right — leaving open twilight sky between them!)
    for (const dir of [-1, 1]) {
      const px = dir < 0 ? -halfSpan : halfSpan - pavW;
      ctx.save();
      ctx.fillStyle = masonry;
      ctx.strokeStyle = 'rgba(72, 56, 40, 0.38)';
      ctx.lineWidth = 1.2;

      // Pavilion stone tower wall
      ctx.beginPath();
      ctx.roundRect(px, -archH, pavW, archH, [2, 2, 0, 0]);
      ctx.fill();
      ctx.stroke();

      // Delicate arched open window cut cleanly INSIDE the pavilion width
      const winW = pavW * 0.44;
      const winH = archH * 0.48;
      const winCx = px + pavW * 0.5;
      const winTop = -archH * 0.72;
      ctx.fillStyle = warmth > 0.4 ? '#3c3648' : '#1f2b40';
      ctx.beginPath();
      ctx.arc(winCx, winTop + winW * 0.5, winW * 0.5, Math.PI, 0);
      ctx.lineTo(winCx + winW * 0.5, winTop + winH);
      ctx.lineTo(winCx - winW * 0.5, winTop + winH);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(214, 178, 118, 0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Classic Italian terracotta-tiled cornice cap perched atop each wing
      ctx.fillStyle = warmth > 0.3 ? '#b4563d' : '#854534';
      ctx.strokeStyle = 'rgba(54, 34, 24, 0.45)';
      ctx.beginPath();
      ctx.moveTo(px - 6, -archH);
      ctx.lineTo(px + pavW * 0.5, -archH - 16);
      ctx.lineTo(px + pavW + 6, -archH);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Stone cornice band & lantern mounting finial hook on inner face
      ctx.fillStyle = '#efe2c9';
      ctx.fillRect(px - 3, -archH, pavW + 6, 5);
      ctx.restore();
    }

    // 3. Central Sculpted Paper Olive Tree + Silhouettes of Matteo & Sofia standing beneath!
    ctx.fillStyle = '#332922';
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.quadraticCurveTo(-4, -52, -24, -92);
    ctx.lineTo(-16, -92);
    ctx.quadraticCurveTo(0, -54, 4, -88);
    ctx.lineTo(13, -88);
    ctx.quadraticCurveTo(6, -46, 8, 0);
    ctx.closePath();
    ctx.fill();

    // Olive canopy (glows subtly sage-gold as lanterns light up!)
    ctx.fillStyle = warmth > 0.4 ? '#4d6146' : '#2d3b32';
    for (const [bx, by, rx, ry] of [[-24, -98, 34, 18], [16, -102, 38, 20], [-4, -114, 34, 16]]) {
      ctx.beginPath();
      ctx.ellipse(bx, by, rx, ry, 0, 0, TAU);
      ctx.fill();
    }

    // Silhouettes of Matteo (left) & Sofia (right)
    ctx.fillStyle = '#1b1613';
    ctx.beginPath();
    ctx.arc(-18, -46, 7.2, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-28, 0); ctx.lineTo(-26, -36); ctx.lineTo(-10, -36); ctx.lineTo(-6, 0);
    ctx.closePath(); ctx.fill();

    ctx.beginPath();
    ctx.arc(18, -50, 7.0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(6, 0); ctx.lineTo(12, -40); ctx.lineTo(24, -40); ctx.lineTo(30, 0);
    ctx.closePath(); ctx.fill();

    // Golden proposal glint right between their hands when all 5 lanterns shine!
    if (this.proposalComplete) {
      const gp = 0.7 + 0.3 * Math.sin(t * 4);
      const rg = ctx.createRadialGradient(0, -34, 1, 0, -34, 24 * gp);
      rg.addColorStop(0, '#fff7d6');
      rg.addColorStop(0.4, 'rgba(246, 206, 120, 0.75)');
      rg.addColorStop(1, 'rgba(246, 206, 120, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(0, -34, 24 * gp, 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    // Festoon Wire & 5 Interactive Suspended Paper Lanterns draped cleanly between the two loggia wings!
    ctx.save();
    const leftAnchorX = cx - archSpan * 0.43 + this.tiltX * 12;
    const rightAnchorX = cx + archSpan * 0.43 + this.tiltX * 12;
    const anchorY = lerp(groundY - 22, groundY - archH + 10, this.popupRise) + this.tiltY * 6;
    ctx.strokeStyle = 'rgba(240, 226, 198, 0.5)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(leftAnchorX, anchorY);
    for (let i = 0; i < 5; i++) {
      const lp = this.getLanternPos(i);
      ctx.lineTo(lp.x, lp.y - lp.r * 0.68);
    }
    ctx.lineTo(rightAnchorX, anchorY);
    ctx.stroke();

    for (let i = 0; i < 5; i++) {
      const lp = this.getLanternPos(i);
      const gl = this.lanternGlow[i];

      if (gl > 0.02) {
        const halo = ctx.createRadialGradient(lp.x, lp.y, 4, lp.x, lp.y, 72 * gl);
        halo.addColorStop(0, `rgba(255, 226, 148, ${(0.76 * gl).toFixed(2)})`);
        halo.addColorStop(0.5, `rgba(242, 166, 86, ${(0.3 * gl).toFixed(2)})`);
        halo.addColorStop(1, 'rgba(242, 166, 86, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(lp.x, lp.y, 72 * gl, 0, TAU);
        ctx.fill();
      }

      // Scalloped paper lantern globe
      ctx.fillStyle = gl > 0.1 ? '#ffebae' : 'rgba(232, 224, 210, 0.32)';
      ctx.strokeStyle = gl > 0.1 ? '#e29e4a' : 'rgba(240, 232, 218, 0.68)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(lp.x, lp.y, lp.r * 0.54, lp.r * 0.66, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // Wedding Reveal Title illuminating across the open deep-indigo twilight sky once all 5 lanterns glow!
    if (this.proposalComplete) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(12, 18, 30, 0.65)';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#fae8be';
      ctx.font = `italic 500 ${mobile ? 28 : 36}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText(`${this.cfg.couple.groom.name} & ${this.cfg.couple.bride.name}`, cx, p.y + (mobile ? 56 : 62));
      ctx.shadowBlur = 6;
      ctx.fillStyle = 'rgba(248, 232, 198, 0.9)';
      ctx.font = `500 ${mobile ? 10 : 11}px "Space Grotesk", sans-serif`;
      ctx.fillText(`${this.cfg.dateDisplay.toUpperCase()}  ·  ${this.cfg.venue.name.toUpperCase()}`, cx, p.y + (mobile ? 76 : 86));
      ctx.restore();
    }

    // Lower Linen Floor: Perspective Convergence Note + Antique Ravello Matchbox (fades in smoothly once gatefold wings swing past 55%!)
    const floorAlpha = this.reduced ? 1 : clamp((this.transition - 0.55) / 0.4, 0, 1);
    if (floorAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = floorAlpha;
      ctx.fillStyle = '#2d241c';
      ctx.font = 'italic 500 18px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = 'left';
      const noteText = this.proposalComplete
        ? 'All five lanterns lit — the coastal atlas is ready to unfold.'
        : this.cfg.perspectives[this.side].popupLead;
      ctx.fillText(noteText, p.x + 26, groundY + (p.h - skyH) * 0.48);

      ctx.fillStyle = 'rgba(92, 74, 52, 0.72)';
      ctx.font = '500 10.5px "Space Grotesk", sans-serif';
      ctx.fillText(
        this.proposalComplete
          ? 'RAVELLO · SEPTEMBER 18, 2027'
          : `LANTERNS LIT: ${litCount} / 5  ·  ${this.matchLit ? 'GLIDE FLAME ACROSS LANTERNS' : 'TAP MATCHBOX TO STRIKE'}`,
        p.x + 26,
        groundY + (p.h - skyH) * 0.72
      );

      // Antique Illustrated Ravello Matchbox (bottom-right margin)
      const mb = this.layout.matchbox;
      ctx.save();
      ctx.translate(mb.cx, mb.cy);
      ctx.rotate(-0.08);
      ctx.shadowColor = 'rgba(42, 30, 18, 0.24)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = '#233d5c';
      ctx.beginPath();
      ctx.roundRect(-mb.w * 0.5, -mb.h * 0.5, mb.w, mb.h, 4);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = '#d9b574';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-mb.w * 0.42, -mb.h * 0.38, mb.w * 0.84, mb.h * 0.76);
      ctx.fillStyle = '#f5e4bc';
      ctx.font = '500 9px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('VILLA', 0, -4);
      ctx.font = 'italic 500 12px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(this.proposalComplete ? 'All Lit' : (this.matchLit ? 'Lit' : 'Strike'), 0, 10);

      // Striker strip edge
      ctx.fillStyle = '#6c3428';
      ctx.fillRect(-mb.w * 0.5, mb.h * 0.38, mb.w, 6);
      ctx.restore();
      ctx.restore();
    }

    ctx.restore();

    // REAL 3D TWIN GATEFOLD COURTYARD WINGS swinging outward symmetrically (0 -> 180 deg) on entry!
    if (unfolding) {
      draw3DRectFlap(ctx, {
        hingeX: p.x + wingW,
        hingeY: p.y + p.h * 0.5,
        width: wingW,
        height: p.h,
        axis: 'vertical',
        side: 1,
        angle: wingAngle,
        frontFill: '#efe5d2',
        backFill: '#faf4e8'
      });
      draw3DRectFlap(ctx, {
        hingeX: p.x + p.w - wingW,
        hingeY: p.y + p.h * 0.5,
        width: wingW,
        height: p.h,
        axis: 'vertical',
        side: -1,
        angle: wingAngle,
        frontFill: '#efe5d2',
        backFill: '#faf4e8'
      });
    }

    // Joyous Kinetic Golden Origami Butterfly Burst rising through the starry night sky once all 5 lanterns shine!
    for (const pb of this.proposalButterflies) {
      if (pb.life <= 0.01) continue;
      drawOrigamiButterfly(ctx, pb.x, pb.y, {
        scale: pb.scale,
        rotation: Math.sin(t * 2 + pb.phase) * 0.32,
        flap: Math.sin(t * 16 + pb.phase),
        altitude: 28,
        palette: pb.palette,
        alpha: Math.min(1, pb.life * 2.2)
      });
    }

    // Live Lit Wooden Match following cursor/finger when struck!
    if (this.matchLit && !this.proposalComplete) {
      const mx = this.matchPos.x || this.layout.matchbox.cx;
      const my = this.matchPos.y || this.layout.matchbox.cy;
      const fl = Math.sin(t * 24) * 2.5;
      ctx.save();
      ctx.translate(mx, my);

      // Wooden matchstick angled down-right
      ctx.strokeStyle = '#c89b62';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(34, 38);
      ctx.stroke();

      // Glowing candle flame aura
      const fg = ctx.createRadialGradient(0, -6, 2, 0, -6, 36);
      fg.addColorStop(0, 'rgba(255, 246, 200, 0.92)');
      fg.addColorStop(0.4, 'rgba(248, 168, 72, 0.45)');
      fg.addColorStop(1, 'rgba(248, 168, 72, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(0, -6, 36, 0, TAU);
      ctx.fill();

      // Teardrop flickering flame
      ctx.fillStyle = '#ffab42';
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.quadraticCurveTo(-8, -8, fl * 0.5, -22);
      ctx.quadraticCurveTo(8, -8, 0, 2);
      ctx.fill();
      ctx.fillStyle = '#fff9d6';
      ctx.beginPath();
      ctx.ellipse(0, -5, 3.2, 7, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    if (this.proposalComplete) {
      this.drawNextFoldTab(ctx, cx, p.y + p.h + 24, 'Lay flat the coastal atlas →', t);
    }
  }

  /* ---------- STAGE 5: Fullscreen Living Illustrated Coastal Wedding Atlas ---------- */

  drawCoastalAtlas(ctx, w, h, t) {
    const mobile = this.layout.mobile;

    // 1. Full-bleed Illuminated Cotton Linen Paper Base + Watercolor Tyrrhenian Sea
    const paper = ctx.createLinearGradient(0, 0, w, h);
    paper.addColorStop(0, '#f7f1e3');
    paper.addColorStop(1, '#ede3cf');
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, w, h);

    // Living watercolor Mediterranean Sea filling lower & right expanse
    const sea = ctx.createLinearGradient(0, h * 0.34, w, h);
    sea.addColorStop(0, '#c8dce6');
    sea.addColorStop(0.45, '#9abbd0');
    sea.addColorStop(1, '#6f9ab6');
    ctx.fillStyle = sea;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.5);
    ctx.bezierCurveTo(w * 0.22, h * 0.42, w * 0.42, h * 0.48, w * 0.58, h * 0.36);
    ctx.bezierCurveTo(w * 0.74, h * 0.25, w * 0.88, h * 0.32, w, h * 0.24);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Subtle animated hand-inked coastal bathymetry & tide wave lines
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 252, 245, 0.34)';
    ctx.lineWidth = 1.1;
    for (let row = 0; row < 10; row++) {
      const wy = h * 0.44 + row * (h * 0.056);
      const drift = this.reduced ? 0 : Math.sin(t * 0.8 + row) * 14;
      ctx.beginPath();
      for (let x = -20; x <= w + 20; x += 48) {
        const y = wy + Math.sin(x * 0.015 + row + t * 0.6) * 4;
        if (x === -20) ctx.moveTo(x + drift, y);
        else ctx.lineTo(x + drift, y);
      }
      ctx.stroke();
    }
    ctx.restore();

    // 2. Hand-Inked Ravello Terraced Headland & Olive Cliffs (Upper-Left Coast)
    ctx.save();
    ctx.fillStyle = '#e7ddc6';
    ctx.strokeStyle = 'rgba(96, 82, 62, 0.42)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w, 0);
    ctx.lineTo(w, h * 0.24);
    ctx.bezierCurveTo(w * 0.86, h * 0.33, w * 0.72, h * 0.25, w * 0.56, h * 0.37);
    ctx.bezierCurveTo(w * 0.4, h * 0.49, w * 0.22, h * 0.42, 0, h * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft sage watercolor olive-grove & lemon terrace washes along the hills
    const groves = [
      [w * 0.16, h * 0.24, w * 0.14],
      [w * 0.38, h * 0.22, w * 0.13],
      [w * 0.66, h * 0.16, w * 0.12]
    ];
    for (const [gx, gy, gr] of groves) {
      const gg = ctx.createRadialGradient(gx, gy, 4, gx, gy, gr);
      gg.addColorStop(0, 'rgba(114, 142, 104, 0.26)');
      gg.addColorStop(1, 'rgba(114, 142, 104, 0)');
      ctx.fillStyle = gg;
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, TAU);
      ctx.fill();
    }

    // Subtle double-ink coastal contour & shallow tide foam hugging the headland
    ctx.strokeStyle = 'rgba(255, 252, 244, 0.42)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.506);
    ctx.bezierCurveTo(w * 0.22, h * 0.426, w * 0.40, h * 0.496, w * 0.56, h * 0.376);
    ctx.bezierCurveTo(w * 0.72, h * 0.256, w * 0.86, h * 0.336, w, h * 0.246);
    ctx.stroke();

    // Hand-inked topographic hillside terrace curves & tiny Mediterranean cypress marks
    ctx.strokeStyle = 'rgba(116, 98, 74, 0.2)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(w * 0.04, h * 0.38);
    ctx.quadraticCurveTo(w * 0.24, h * 0.34, w * 0.44, h * 0.36);
    ctx.moveTo(w * 0.08, h * 0.17);
    ctx.quadraticCurveTo(w * 0.26, h * 0.13, w * 0.42, h * 0.20);
    ctx.stroke();

    // Tiny hand-inked cypress & olive silhouettes dotting the Ravello hills
    const cypresses = mobile
      ? [[0.11, 0.28, 12], [0.14, 0.31, 10], [0.42, 0.31, 11], [0.46, 0.33, 9]]
      : [[0.11, 0.29, 16], [0.13, 0.31, 12], [0.15, 0.26, 14], [0.35, 0.27, 15], [0.37, 0.30, 11], [0.41, 0.33, 13], [0.85, 0.20, 14], [0.87, 0.22, 11]];
    for (const [ux, uy, ch] of cypresses) {
      const tx = w * ux;
      const ty = h * uy;
      ctx.fillStyle = 'rgba(78, 98, 72, 0.52)';
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(tx - 3.6, ty - ch * 0.5, tx, ty - ch);
      ctx.quadraticCurveTo(tx + 3.6, ty - ch * 0.5, tx, ty);
      ctx.fill();
    }

    // Winding dashed cliffside footpath descending from Villa del Vento down to a miniature timber jetty
    const vxPre = mobile ? w * 0.26 : w * 0.24;
    const vyPre = mobile ? h * 0.29 : h * 0.27;
    const jettyX = mobile ? w * 0.34 : w * 0.31;
    const jettyY = this.coastYAt(jettyX);
    ctx.strokeStyle = 'rgba(136, 98, 66, 0.48)';
    ctx.lineWidth = 1.15;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(vxPre + 14, vyPre + 20);
    ctx.bezierCurveTo(vxPre + 38, vyPre + 52, jettyX - 18, jettyY - 34, jettyX, jettyY - 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // Miniature timber harbor pier jutting gently into the bay
    ctx.strokeStyle = '#6c4d35';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(jettyX, jettyY - 2);
    ctx.lineTo(jettyX + 10, jettyY + 14);
    ctx.stroke();

    // Engraved Antique 8-Point Nautical Compass Rose floating over the upper-right sea
    const crX = w - (mobile ? 44 : 88);
    const crY = mobile ? h * 0.39 : h * 0.40;
    const crR = mobile ? 20 : 30;
    ctx.save();
    ctx.translate(crX, crY);
    ctx.strokeStyle = 'rgba(35, 61, 92, 0.42)';
    ctx.fillStyle = 'rgba(35, 61, 92, 0.34)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(0, 0, crR * 0.72, 0, TAU);
    ctx.stroke();
    for (let k = 0; k < 8; k++) {
      const ang = (k / 8) * TAU - Math.PI * 0.5;
      const major = k % 2 === 0;
      const len = major ? crR : crR * 0.62;
      ctx.save();
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(len, 0);
      ctx.lineTo(0, -3.2);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(len, 0);
      ctx.lineTo(0, 3.2);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(35, 61, 92, 0.62)';
    ctx.font = '600 8.5px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('N', 0, -crR - 4);
    ctx.restore();

    // Subtle embossed original linen puzzle-fold cross creases still visible across the unfolded atlas!
    const vc = ctx.createLinearGradient(w * 0.5 - 10, 0, w * 0.5 + 10, 0);
    vc.addColorStop(0, 'rgba(84, 68, 48, 0)');
    vc.addColorStop(0.5, 'rgba(84, 68, 48, 0.08)');
    vc.addColorStop(1, 'rgba(84, 68, 48, 0)');
    ctx.fillStyle = vc;
    ctx.fillRect(w * 0.5 - 10, 0, 20, h);

    const hc = ctx.createLinearGradient(0, h * 0.5 - 10, 0, h * 0.5 + 10);
    hc.addColorStop(0, 'rgba(84, 68, 48, 0)');
    hc.addColorStop(0.5, 'rgba(84, 68, 48, 0.08)');
    hc.addColorStop(1, 'rgba(84, 68, 48, 0)');
    ctx.fillStyle = hc;
    ctx.fillRect(0, h * 0.5 - 10, w, 20);
    ctx.restore();

    // 3. Hand-Inked Coastal Title & Secret Both-Sides Vow Plaque (Upper-Center-Right Headland)
    const bothDone = this.completedSides.has('matteo') && this.completedSides.has('sofia');
    ctx.save();
    ctx.textAlign = 'center';
    const titleX = mobile ? w * 0.5 : w * 0.62;
    const titleY = mobile ? 86 : 96;
    ctx.fillStyle = 'rgba(35, 61, 92, 0.72)';
    ctx.font = '500 10.5px "Space Grotesk", sans-serif';
    ctx.fillText('TYRRHENIAN SEA · RAVELLO COASTAL ATLAS', titleX, titleY - 22);
    ctx.fillStyle = '#241d17';
    ctx.font = `italic 500 ${mobile ? 32 : 44}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillText(`${this.cfg.couple.groom.name} & ${this.cfg.couple.bride.name}`, titleX, titleY + 12);
    ctx.fillStyle = '#9c4c34';
    ctx.font = '500 11px "Space Grotesk", sans-serif';
    ctx.fillText(`${this.cfg.dateDisplay.toUpperCase()}  ·  ${this.cfg.venue.name.toUpperCase()}`, titleX, titleY + 34);

    if (bothDone) {
      const vowText = `✦ ${this.cfg.proposal.secretBothSidesVow}`;
      ctx.font = `italic 500 ${mobile ? 13 : 16}px "Cormorant Garamond", Georgia, serif`;
      if (mobile) {
        const mid = Math.floor(vowText.length * 0.52);
        const splitIdx = vowText.indexOf(' ', mid);
        const l1 = splitIdx > 0 ? vowText.slice(0, splitIdx) : vowText;
        const l2 = splitIdx > 0 ? vowText.slice(splitIdx + 1) : '';
        ctx.fillStyle = 'rgba(138, 102, 34, 0.94)';
        ctx.fillText(l1, titleX, titleY + 54);
        if (l2) ctx.fillText(l2, titleX, titleY + 70);
      } else {
        const vw = ctx.measureText(vowText).width + 32;
        ctx.fillStyle = 'rgba(252, 246, 232, 0.68)';
        ctx.strokeStyle = 'rgba(196, 155, 82, 0.52)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(titleX - vw * 0.5, titleY + 46, vw, 28, 999);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#87621f';
        ctx.fillText(vowText, titleX, titleY + 65);
      }
    }
    ctx.restore();

    // 4. INTERACTIVE LANDMARK 1 — Villa del Vento Estate (opens The Day!)
    const vx = mobile ? w * 0.26 : w * 0.24;
    const vy = mobile ? h * 0.29 : h * 0.27;
    const vHot = this.hoveredAtlasHotspot === 'villa';
    this.atlasHotspots.villa = { cx: vx, cy: vy, r: mobile ? 46 : 56 };

    ctx.save();
    ctx.translate(vx, vy);
    const vp = this.reduced ? 0.5 : 0.5 + 0.5 * Math.sin(t * 2.4);
    ctx.fillStyle = `rgba(180, 86, 61, ${(0.12 + vp * 0.1 + (vHot ? 0.14 : 0)).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(0, 0, 38 + vp * 6, 0, TAU);
    ctx.fill();

    // Miniature hand-drawn Ravello cliffside villa with terracotta roof & stone arches
    ctx.fillStyle = '#faf3e6';
    ctx.strokeStyle = '#3b2e22';
    ctx.lineWidth = 1.3;
    ctx.fillRect(-24, -8, 48, 22);
    ctx.strokeRect(-24, -8, 48, 22);
    ctx.fillStyle = '#b4563d';
    ctx.beginPath();
    ctx.moveTo(-29, -8); ctx.lineTo(0, -24); ctx.lineTo(29, -8);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Three little arched windows
    ctx.fillStyle = '#233d5c';
    for (const wx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.arc(wx, 2, 3.8, Math.PI, 0);
      ctx.lineTo(wx + 3.8, 12);
      ctx.lineTo(wx - 3.8, 12);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#241d17';
    ctx.font = '600 10.5px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('VILLA DEL VENTO', 0, 30);
    ctx.fillStyle = '#b4563d';
    ctx.font = 'italic 500 14px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('The Day & Schedule →', 0, 46);
    ctx.restore();

    // 4b. Two serene miniature Origami Paper Butterflies drifting gently over the sunlit Ravello olive headland!
    if (!this.reduced) {
      for (const [bi, pal, bx0, by0, rx, ry, spd] of [
        [0, 'matteo', vx + (mobile ? 56 : 112), vy - (mobile ? 18 : 26), 28, 12, 0.72],
        [1, 'sofia', vx - (mobile ? 48 : 88), vy + (mobile ? 28 : 20), 24, 10, 0.85]
      ]) {
        const bx = bx0 + Math.sin(t * spd + bi * 2.1) * rx;
        const by = by0 + Math.cos(t * spd * 1.4 + bi) * ry;
        const rot = Math.cos(t * spd + bi * 2.1) * 0.35;
        drawOrigamiButterfly(ctx, bx, by, {
          scale: mobile ? 0.42 : 0.52,
          rotation: rot,
          flap: Math.sin(t * 7.5 + bi * 1.7),
          altitude: 16,
          palette: pal,
          alpha: 0.88
        });
      }
    }

    // 5. DRIFTING ORIGAMI PAPER BOATS (Every Guest's Wish Sailing Across the Watercolor Sea!)
    for (const b of this.boats) {
      const hovered = this.hoveredBoat === b;
      ctx.save();
      ctx.translate(b.x, b.y);
      const tilt = this.reduced ? 0 : Math.sin(t * 2.1 + b.driftPhase) * 0.06;
      ctx.rotate(tilt);

      // Trailing water wake & splash ring
      if (b.splash > 0.02 || hovered) {
        const sr = 26 + (1 - b.splash) * 28;
        ctx.strokeStyle = `rgba(255, 252, 244, ${(hovered ? 0.65 : b.splash * 0.7).toFixed(2)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(0, 10, hovered ? 32 : sr, (hovered ? 32 : sr) * 0.26, 0, 0, TAU);
        ctx.stroke();
      }

      drawOrigamiBoat(ctx, b.wish.style, mobile ? 0.85 : 1.05, { mine: b.wish.mine, hovered });

      // Quiet monogram/name on hover or for visitor's own boat
      if (hovered || b.wish.mine) {
        ctx.rotate(-tilt);
        const label = b.wish.mine ? `${b.wish.name} (yours)` : `${b.wish.name} · ${b.wish.city || 'By Sea'}`;
        ctx.font = '500 11px "Space Grotesk", sans-serif';
        const lw = ctx.measureText(label).width + 16;
        ctx.fillStyle = 'rgba(252, 248, 240, 0.94)';
        ctx.strokeStyle = 'rgba(180, 86, 61, 0.48)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(-lw * 0.5, -44, lw, 22, 999);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#241d17';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, 0, -33);
      }
      ctx.restore();
    }

    // 6. INTERACTIVE LANDMARK 2 — Dual-Perspective Legend Cartouche (Bottom-Left: Refold the Other Side!)
    const cw = mobile ? Math.min(172, Math.floor((w - 30) / 2)) : 224;
    const ch = mobile ? 64 : 76;
    const cxL = mobile ? 11 + cw * 0.5 : 140;
    const cyL = h - (mobile ? 56 : 74);
    const otherSide = this.side === 'matteo' ? 'sofia' : 'matteo';
    const otherLabel = otherSide === 'matteo' ? "Read Matteo's Side" : "Read Sofia's Side";
    const oHot = this.hoveredAtlasHotspot === 'otherSide';
    this.atlasHotspots.otherSide = { cx: cxL, cy: cyL, r: mobile ? 76 : 102 };

    ctx.save();
    ctx.translate(cxL, cyL);
    ctx.shadowColor = 'rgba(26, 42, 58, 0.2)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = oHot ? '#fffdf8' : 'rgba(250, 245, 234, 0.94)';
    ctx.strokeStyle = oHot ? '#b4563d' : 'rgba(136, 114, 86, 0.5)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-cw * 0.5, -ch * 0.5, cw, ch, 8);
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = 'transparent';

    // Heirloom double-line inset map cartouche rule
    ctx.strokeStyle = 'rgba(180, 146, 94, 0.34)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.roundRect(-cw * 0.5 + 4, -ch * 0.5 + 4, cw - 8, ch - 8, 5);
    ctx.stroke();

    ctx.fillStyle = '#6c5a44';
    ctx.font = `500 ${mobile ? 8.5 : 9.2}px "Space Grotesk", sans-serif`;
    ctx.textAlign = 'center';
    const mMark = this.completedSides.has('matteo') ? '✓ Matteo' : '○ Matteo';
    const sMark = this.completedSides.has('sofia') ? '✓ Sofia' : '○ Sofia';
    ctx.fillText(`${mMark}   ·   ${sMark}`, 0, -12);

    ctx.fillStyle = otherSide === 'matteo' ? '#233d5c' : '#b4563d';
    ctx.font = `italic 600 ${mobile ? 15 : 18.5}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillText(`${otherLabel} ↺`, 0, 11);
    ctx.restore();

    // 7. INTERACTIVE LANDMARK 3 — Harbor Postmark Dock (Bottom-Right: Launch Your Paper Boat / RSVP!)
    const dw = mobile ? Math.min(172, Math.floor((w - 30) / 2)) : 236;
    const dh = mobile ? 64 : 76;
    const dx = w - (mobile ? 11 + dw * 0.5 : 146);
    const dy = h - (mobile ? 56 : 74);
    const dHot = this.hoveredAtlasHotspot === 'dock';
    this.atlasHotspots.dock = { cx: dx, cy: dy, r: mobile ? 76 : 104 };

    ctx.save();
    ctx.translate(dx, dy);
    ctx.shadowColor = 'rgba(26, 42, 58, 0.24)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = dHot ? '#1d324c' : '#233d5c';
    ctx.strokeStyle = 'rgba(219, 184, 120, 0.72)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(-dw * 0.5, -dh * 0.5, dw, dh, 8);
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = 'transparent';

    // Inset gilt hairline border
    ctx.strokeStyle = 'rgba(232, 207, 152, 0.28)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.roundRect(-dw * 0.5 + 4, -dh * 0.5 + 4, dw - 8, dh - 8, 5);
    ctx.stroke();

    ctx.fillStyle = '#e8cf98';
    ctx.font = `500 ${mobile ? 8.2 : 9.2}px "Space Grotesk", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(`HARBOR POSTMARK · ${this.boats.length} BOATS`, 0, -12);

    ctx.fillStyle = '#faf4e8';
    ctx.font = `italic 500 ${mobile ? 15 : 19}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillText(mobile ? 'Launch Boat · RSVP →' : 'Launch Your Boat · RSVP →', 0, 11);
    ctx.restore();
  }

  dispose() {
    this.running = false;
  }
}
