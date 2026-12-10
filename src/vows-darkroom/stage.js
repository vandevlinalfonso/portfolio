import { buildFrameCanvas, drawDoubleExposurePhoto, buildPhotogramCanvas } from './photos.js';

const GRID_W = 84;
const GRID_H = 56;
const GRID_LEN = GRID_W * GRID_H;
const TAU = Math.PI * 2;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

/**
 * Fullscreen Interactive Analog Atelier Stage (100vw × 100dvh)
 *
 * Unifies five live physical experiences on one high-DPI canvas:
 * 1. Pendulum brass pull-chain opener (drag down or tap to switch on warm OC Amber light)
 * 2. Overhead stainless drying wire with spring-pendulum swaying botanical guest photograms
 * 3. 2D shallow-water liquid bath + spatial silver-halide chemical development field
 * 4. Five tactile physical workbench objects (Brass Desk Lamp, Wax-Sealed Invitation Card,
 *    Glassine Contact Sleeve, Handheld Brass-and-Walnut Magnifying Glass, Olive Enlarger Packet)
 * 5. Live optical magnifying glass with turned walnut handle revealing hidden handwritten notes
 */
export class DarkroomStage {
  constructor(canvas, cfg, audio, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.cfg = cfg;
    this.audio = audio;
    this.cb = callbacks;

    this.w = innerWidth;
    this.h = innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Core states
    this.lit = false;
    this.litAmt = 0; // 0 = warm twilight opener, 1 = fully lit atelier
    this.lightMix = 0; // 0 = Kodak OC warm amber safelight, 1 = sunlit morning studio light
    this.targetLightMix = 0;
    this.loupeActive = false;
    this.shiftHeld = false;
    this.loupeAnchor = null; // fallback center when loupe picked up via tap on mobile

    this.frameIndex = 0;
    this.doubleAlign = 0.22;
    this.doubleLocked = false;
    this.photogramCount = 0;

    // Pointer tracking
    this.pointer = {
      x: this.w * 0.5,
      y: this.h * 0.5,
      prevX: this.w * 0.5,
      prevY: this.h * 0.5,
      down: false,
      inside: false
    };

    // Pull-chain opener physics
    this.chainDragging = false;
    this.chainPull = 0;
    this.chainAngle = 0.04;
    this.chainAngVel = 0;

    // 2D Shallow-Water Wave buffers
    this.waveCurr = new Float32Array(GRID_LEN);
    this.wavePrev = new Float32Array(GRID_LEN);
    this.waveNext = new Float32Array(GRID_LEN);

    // Per-frame persistent chemical development fields & high-res photo plates
    this.frameCanvases = cfg.frames.map((f) => buildFrameCanvas(f, cfg, 960, 640));
    this.devFields = cfg.frames.map(() => new Float32Array(GRID_LEN));
    this.devNext = new Float32Array(GRID_LEN);
    this.fixedFrames = new Set();
    this.discoveredNotes = new Set();
    this.totalNotes = cfg.frames.reduce((acc, f) => acc + (f.loupeNotes?.length || 0), 0);
    this.autoWashTimer = 0;

    this.seedLatentGhost(0);

    // Scratch canvases for smooth spatial development mask & GPU-smoothed fluid caustics
    this.maskCanvas = document.createElement('canvas');
    this.maskCanvas.width = GRID_W;
    this.maskCanvas.height = GRID_H;
    this.maskCtx = this.maskCanvas.getContext('2d');
    this.maskImg = this.maskCtx.createImageData(GRID_W, GRID_H);

    this.causticCanvas = document.createElement('canvas');
    this.causticCanvas.width = GRID_W;
    this.causticCanvas.height = GRID_H;
    this.causticCtx = this.causticCanvas.getContext('2d');
    this.causticImg = this.causticCtx.createImageData(GRID_W, GRID_H);

    this.printComposite = document.createElement('canvas');
    this.printComposite.width = 960;
    this.printComposite.height = 640;
    this.printCtx = this.printComposite.getContext('2d');

    // Overhead drying wire guest photograms
    this.hangingPrints = [];
    this.hoveredPrint = null;

    // Tactile workbench props state (smooth hover lifts)
    this.propHover = { lamp: 0, day: 0, contact: 0, loupe: 0, rsvp: 0, rock: 0 };
    this.hoveredProp = null;

    this.layout = {};
    this.resize();
    this.bindEvents();

    this.lastTime = performance.now();
    this.running = true;
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  get currentFrame() {
    return this.cfg.frames[this.frameIndex];
  }

  seedLatentGhost(idx) {
    const field = this.devFields[idx];
    if (!field) return;
    for (let y = 0; y < GRID_H; y++) {
      for (let x = 0; x < GRID_W; x++) {
        const dx = (x / GRID_W - 0.5) * 1.9;
        const dy = (y / GRID_H - 0.5) * 1.9;
        const r = Math.hypot(dx, dy);
        field[y * GRID_W + x] = Math.max(0, (1 - r) * 0.14);
      }
    }
  }

  /* ---------- Public Controls ---------- */

  switchOnSafelight() {
    if (this.lit) return;
    this.lit = true;
    this.chainDragging = false;
    this.chainPull = 0;
    this.audio?.pullChainClick();
    this.triggerTrayRock(0.68);
    this.cb.onLit?.();
  }

  setInspectionLight(on) {
    this.targetLightMix = on ? 1 : 0;
    this.audio?.lampSwitch(on);
    this.cb.onLightChange?.(on);
  }

  toggleInspectionLight() {
    this.setInspectionLight(this.targetLightMix < 0.5);
    return this.targetLightMix > 0.5;
  }

  setLoupe(on) {
    const next = Boolean(on);
    if (next === this.loupeActive) return;
    this.loupeActive = next;
    this.audio?.loupePickup(next);
    if (next) {
      // On touch or when clicking bench coaster, give a graceful default anchor over first note if needed
      const p = this.layout.paper;
      const firstNote = this.currentFrame?.loupeNotes?.[0];
      this.loupeAnchor = firstNote
        ? { x: p.x + firstNote.x * p.w, y: p.y + firstNote.y * p.h }
        : { x: p.x + p.w * 0.5, y: p.y + p.h * 0.5 };
    } else {
      this.loupeAnchor = null;
    }
    this.cb.onLoupeChange?.(this.loupeActive);
  }

  toggleLoupe() {
    this.setLoupe(!this.loupeActive);
    return this.loupeActive;
  }

  setFrame(index) {
    const clamped = clamp(index, 0, this.cfg.frames.length - 1);
    if (clamped === this.frameIndex) return;
    this.frameIndex = clamped;
    this.autoWashTimer = 0;

    if (this.getDevProgress(clamped) < 0.01) {
      this.seedLatentGhost(clamped);
    }

    this.injectRipple(GRID_W * 0.5, GRID_H * 0.5, 1.8);
    this.audio?.liquidSwish(0.45);
    this.cb.onFrameChange?.(this.currentFrame, this.frameIndex, this.getDevProgress(clamped));
  }

  setDoubleAlign(val) {
    this.doubleAlign = clamp(val, 0, 1);
    const idx = this.cfg.frames.findIndex((f) => f.doubleExposure);
    if (idx >= 0) {
      const c = this.frameCanvases[idx];
      drawDoubleExposurePhoto(c.getContext('2d'), c.width, c.height, this.doubleAlign);
    }
    if (this.doubleAlign >= 0.94 && !this.doubleLocked) {
      this.doubleLocked = true;
      this.audio?.printFixedChime();
      this.cb.onDoubleLocked?.();
    }
  }

  triggerTrayRock(strength = 1) {
    this.autoWashTimer = Math.max(this.autoWashTimer, 2.2 * strength);
    this.audio?.liquidSwish(0.75 * strength);
    this.injectRipple(GRID_W * 0.24, GRID_H * 0.45, 2.2 * strength);
    this.injectRipple(GRID_W * 0.76, GRID_H * 0.55, 2.0 * strength);
  }

  developFullCurrent() {
    const field = this.devFields[this.frameIndex];
    for (let i = 0; i < GRID_LEN; i++) field[i] = 1;
    this.checkFrameFixed(this.frameIndex);
    this.triggerTrayRock(0.7);
  }

  setPhotograms(wishes, { animateNewest = false } = {}) {
    this.photogramCount = (wishes || []).length;
    const maxVisible = this.w < 680 ? 5 : 8;
    const list = (wishes || []).slice(0, maxVisible);
    const prevById = new Map(this.hangingPrints.map((p) => [p.wish.id, p]));

    this.hangingPrints = list.map((w, i) => {
      const existing = prevById.get(w.id);
      const canvas = existing?.canvas || buildPhotogramCanvas(w, 176, 212);
      const isBrandNew = animateNewest && i === 0 && !existing;
      return {
        wish: w,
        canvas,
        slot: i,
        angle: existing ? existing.angle : (isBrandNew ? 0.34 : (Math.sin(i * 2.1) * 0.03)),
        angVel: existing ? existing.angVel : (isBrandNew ? -0.9 : 0),
        dropOffset: isBrandNew ? -84 : 0,
        x: 0,
        y: 0,
        w: 64,
        h: 78
      };
    });
    this.layoutHangingPrints();
  }

  getDevProgress(idx = this.frameIndex) {
    const field = this.devFields[idx];
    if (!field) return 0;
    let sum = 0;
    for (let i = 0; i < GRID_LEN; i++) sum += field[i];
    return clamp(sum / GRID_LEN, 0, 1);
  }

  /** Helper for automated tests / focus ring positioning */
  getPropPos(id) {
    const prop = this.layout.props?.[id];
    if (!prop) return null;
    return { x: prop.cx, y: prop.cy };
  }

  /* ---------- Fullscreen Responsive Workbench Layout ---------- */

  resize() {
    this.w = innerWidth;
    this.h = innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    const mobile = this.w < 680;
    const shelfMode = this.w < 920; // below 920px, desk props align along a warm walnut shelf under the tray
    const topHud = mobile ? 44 : 50;
    const wireY = topHud + (mobile ? 10 : 14);
    const printH = mobile ? 54 : 78;
    const printW = Math.round(printH * 0.82);
    const wireBottom = wireY + printH + (mobile ? 12 : 16);

    // Slimmer bottom bar (35mm film strip + story caption only — zero button clutter!)
    const bottomReserve = mobile ? 108 : 134;
    const shelfReserve = shelfMode ? (mobile ? 94 : 100) : 0;
    const availH = Math.max(200, this.h - wireBottom - bottomReserve - shelfReserve);

    // On wide desktop, leave generous walnut bench wings left & right for physical tools
    const wingMin = shelfMode ? (mobile ? 12 : 28) : clamp(this.w * 0.165, 144, 240);
    const availW = Math.max(260, this.w - wingMin * 2);

    const aspect = mobile ? 1.36 : 1.46;
    const maxTrayW = shelfMode ? availW : Math.min(availW, 836);
    let trayW = Math.min(maxTrayW, availH * aspect);
    let trayH = trayW / aspect;
    if (trayH > availH) {
      trayH = availH;
      trayW = trayH * aspect;
    }

    const trayX = Math.round((this.w - trayW) * 0.5);
    const trayY = shelfMode
      ? Math.round(wireBottom + Math.max(14, (availH - trayH) * 0.45))
      : Math.round(wireBottom + (availH - trayH) * 0.46);
    const rim = mobile ? 12 : Math.round(Math.min(25, trayW * 0.032));

    const tray = { x: trayX, y: trayY, w: Math.round(trayW), h: Math.round(trayH), rim };
    const paper = {
      x: tray.x + rim,
      y: tray.y + rim,
      w: Math.round(tray.w - rim * 2),
      h: Math.round(tray.h - rim * 2)
    };

    // Position the 5 physical workbench objects organically
    const props = {};
    if (!shelfMode) {
      // Wide desktop: Left walnut wing (Lamp, Invitation Card, Contact Sleeve) & Right wing (Magnifying Glass, Olive RSVP Packet)
      const leftMargin = tray.x;
      const rightStart = tray.x + tray.w;
      const rightMargin = this.w - rightStart;
      const leftX = Math.round(clamp(tray.x - Math.min(leftMargin * 0.48, 128), 72, tray.x - 86));
      const rightX = Math.round(clamp(rightStart + Math.min(rightMargin * 0.48, 128), rightStart + 86, this.w - 72));

      const tTop = tray.y + 42;
      const tBot = tray.y + tray.h - 42;
      const tMid = (tTop + tBot) * 0.5;

      props.lamp = { id: 'lamp', cx: leftX, cy: Math.round(tTop + (tMid - tTop) * 0.16), r: 50, shelf: false };
      props.day = { id: 'day', cx: leftX, cy: Math.round(tMid + 12), r: 52, shelf: false };
      props.contact = { id: 'contact', cx: leftX, cy: Math.round(tBot - 4), r: 50, shelf: false };

      props.loupe = { id: 'loupe', cx: rightX, cy: Math.round(tray.y + tray.h * 0.34), r: 58, shelf: false };
      props.rsvp = { id: 'rsvp', cx: rightX, cy: Math.round(tray.y + tray.h * 0.75), r: 56, shelf: false };
    } else {
      // Compact / Mobile: Clean 5-object horizontal walnut bench shelf right below the developing tray
      const shelfY = Math.round(tray.y + tray.h + (mobile ? 48 : 52));
      const padX = mobile ? 36 : Math.max(60, this.w * 0.12);
      const span = this.w - padX * 2;
      const ids = ['lamp', 'day', 'contact', 'loupe', 'rsvp'];
      ids.forEach((id, i) => {
        const cx = Math.round(padX + (i / (ids.length - 1)) * span);
        props[id] = { id, cx, cy: shelfY, r: mobile ? 30 : 38, shelf: true };
      });
    }

    // Subtle brass tray rim rocker lip on bottom-right edge of tray
    props.rock = {
      id: 'rock',
      cx: tray.x + tray.w - (mobile ? 56 : 74),
      cy: tray.y + tray.h - rim * 0.48,
      r: mobile ? 26 : 36,
      w: mobile ? 66 : 86,
      h: rim + 10
    };

    this.layout = {
      mobile,
      shelfMode,
      topHud,
      wireY,
      wireSag: mobile ? 9 : 16,
      printW,
      printH,
      tray,
      paper,
      props,
      shelfY: shelfMode ? tray.y + tray.h + 10 : 0,
      chainAnchor: { x: Math.round(this.w * 0.5), y: 0 },
      chainLen: Math.round(Math.min(220, this.h * 0.3))
    };

    this.layoutHangingPrints();
  }

  layoutHangingPrints() {
    if (!this.layout.wireY || !this.hangingPrints.length) return;
    const { wireY, wireSag, printW, printH, mobile } = this.layout;
    const n = this.hangingPrints.length;
    const marginX = mobile ? 34 : Math.max(88, this.w * 0.11);
    const span = Math.max(120, this.w - marginX * 2);

    this.hangingPrints.forEach((p, i) => {
      const frac = n === 1 ? 0.5 : i / (n - 1);
      p.x = marginX + frac * span;
      const sag = 4 * frac * (1 - frac) * wireSag;
      p.y = wireY + sag;
      p.w = printW;
      p.h = printH;
    });
  }

  /* ---------- Hit Testing ---------- */

  hitTestProp(x, y) {
    const props = this.layout.props;
    if (!props) return null;
    for (const id of ['loupe', 'rsvp', 'lamp', 'day', 'contact']) {
      const p = props[id];
      if (!p) continue;
      if (Math.hypot(x - p.cx, y - p.cy) <= p.r) return id;
    }
    const rock = props.rock;
    if (rock && Math.abs(x - rock.cx) <= rock.w * 0.5 && Math.abs(y - rock.cy) <= rock.h * 0.65) {
      return 'rock';
    }
    return null;
  }

  hitTestHangingPrint(x, y) {
    for (let i = this.hangingPrints.length - 1; i >= 0; i--) {
      const p = this.hangingPrints[i];
      if (x >= p.x - p.w * 0.54 && x <= p.x + p.w * 0.54 && y >= p.y - 6 && y <= p.y + p.h + 10) {
        return p;
      }
    }
    return null;
  }

  isInsideTray(x, y) {
    const t = this.layout.tray;
    return x >= t.x && x <= t.x + t.w && y >= t.y && y <= t.y + t.h;
  }

  isInsidePaper(x, y) {
    const p = this.layout.paper;
    return x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h;
  }

  /* ---------- Pointer & Keyboard Events ---------- */

  bindEvents() {
    const getPos = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    this.canvas.addEventListener('contextmenu', (e) => {
      if (this.loupeActive) {
        e.preventDefault();
        this.setLoupe(false);
      }
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      const pos = getPos(e);
      this.pointer.x = this.pointer.prevX = pos.x;
      this.pointer.y = this.pointer.prevY = pos.y;
      this.pointer.down = true;
      this.pointer.inside = true;

      if (!this.lit) {
        const knob = this.getChainKnobPos();
        const dist = Math.hypot(pos.x - knob.x, pos.y - knob.y);
        if (dist < 110 || Math.abs(pos.x - this.layout.chainAnchor.x) < 60) {
          this.chainDragging = true;
          this.canvas.setPointerCapture?.(e.pointerId);
        } else {
          this.switchOnSafelight();
        }
        return;
      }

      // 1. Check tactile workbench props first!
      const propId = this.hitTestProp(pos.x, pos.y);
      if (propId) {
        this.handlePropClick(propId);
        return;
      }

      // 2. Check hanging botanical guest photograms on the drying wire
      const hitPrint = this.hitTestHangingPrint(pos.x, pos.y);
      if (hitPrint) {
        hitPrint.angVel += (pos.x < hitPrint.x ? 0.6 : -0.6);
        this.audio?.clothespinSnap();
        this.cb.onInspectPrint?.(hitPrint.wish);
        return;
      }

      // 3. Inside tray: either inspect with held magnifying glass or splash developer fluid
      if (this.isInsideTray(pos.x, pos.y)) {
        if (this.loupeActive || this.shiftHeld) {
          this.loupeAnchor = { x: pos.x, y: pos.y };
          this.checkLoupeDiscovery(pos.x, pos.y);
        } else {
          this.disturbAtScreen(pos.x, pos.y, 1.45);
        }
        return;
      }

      // Clicking empty walnut bench while holding the magnifying glass sets it back down
      if (this.loupeActive) {
        this.setLoupe(false);
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const pos = getPos(e);
      const dx = pos.x - this.pointer.x;
      const dy = pos.y - this.pointer.y;
      const speed = Math.hypot(dx, dy);
      this.pointer.prevX = this.pointer.x;
      this.pointer.prevY = this.pointer.y;
      this.pointer.x = pos.x;
      this.pointer.y = pos.y;
      this.pointer.inside = true;

      if (!this.lit) {
        if (this.chainDragging) {
          const pullPx = pos.y - this.layout.chainLen;
          this.chainPull = clamp(pullPx / 62, 0, 1.15);
          this.chainAngle = clamp((pos.x - this.layout.chainAnchor.x) * 0.0025, -0.35, 0.35);
          if (this.chainPull >= 0.85) this.switchOnSafelight();
        } else {
          const knob = this.getChainKnobPos();
          if (Math.hypot(pos.x - knob.x, pos.y - knob.y) < 90) {
            this.chainAngVel += clamp(dx * 0.0012, -0.06, 0.06);
          }
        }
        return;
      }

      // Hover detection for physical desk props & hanging prints
      this.hoveredProp = this.hitTestProp(pos.x, pos.y);
      const hitPrint = this.hoveredProp ? null : this.hitTestHangingPrint(pos.x, pos.y);
      this.hoveredPrint = hitPrint;

      // Brush past hanging prints -> natural spring sway
      for (const p of this.hangingPrints) {
        const dist = Math.hypot(pos.x - p.x, pos.y - (p.y + p.h * 0.5));
        if (dist < p.w * 0.95) {
          p.angVel += clamp(dx * 0.0045, -0.18, 0.18);
        }
      }

      const insideTray = this.isInsideTray(pos.x, pos.y);
      if (insideTray && speed > 1.0) {
        const loupeOn = this.loupeActive || this.shiftHeld;
        if (!loupeOn) {
          this.disturbAtScreen(pos.x, pos.y, clamp(speed * 0.055, 0.35, 1.6));
        } else {
          this.loupeAnchor = { x: pos.x, y: pos.y };
          this.checkLoupeDiscovery(pos.x, pos.y);
        }
      }

      if (this.hoveredProp || hitPrint) {
        this.canvas.style.cursor = 'pointer';
      } else if (insideTray) {
        this.canvas.style.cursor = (this.loupeActive || this.shiftHeld) ? 'none' : 'crosshair';
      } else {
        this.canvas.style.cursor = this.loupeActive ? 'grab' : 'default';
      }
    });

    const endDrag = () => {
      if (!this.lit && this.chainDragging) {
        if (this.chainPull > 0.12) {
          this.switchOnSafelight();
        } else {
          this.chainDragging = false;
          this.chainPull = 0;
        }
      }
      this.pointer.down = false;
    };

    window.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointerleave', () => {
      this.pointer.inside = false;
      this.hoveredPrint = null;
      this.hoveredProp = null;
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Shift') this.shiftHeld = true;
      if (e.key === 'Escape' && this.loupeActive && !document.querySelector('.dr-modal-backdrop')) {
        this.setLoupe(false);
      }
    });
    window.addEventListener('keyup', (e) => {
      if (e.key === 'Shift') this.shiftHeld = false;
    });

    window.addEventListener('resize', () => this.resize());
  }

  handlePropClick(id) {
    if (id === 'loupe') {
      this.toggleLoupe();
    } else if (id === 'lamp') {
      this.toggleInspectionLight();
    } else if (id === 'day') {
      this.audio?.paperRustle();
      this.cb.onOpenDay?.();
    } else if (id === 'contact') {
      this.audio?.paperRustle();
      this.cb.onOpenContact?.();
    } else if (id === 'rsvp') {
      this.audio?.paperRustle();
      this.cb.onOpenRsvp?.();
    } else if (id === 'rock') {
      this.triggerTrayRock(1.25);
    }
  }

  getChainKnobPos() {
    const len = this.layout.chainLen + this.chainPull * 56;
    return {
      x: this.layout.chainAnchor.x + Math.sin(this.chainAngle) * len,
      y: this.layout.chainAnchor.y + Math.cos(this.chainAngle) * len
    };
  }

  /* ---------- Wave & Chemical Physics ---------- */

  injectRipple(gx, gy, strength = 1.0) {
    const cx = Math.round(clamp(gx, 2, GRID_W - 3));
    const cy = Math.round(clamp(gy, 2, GRID_H - 3));
    const rad = 3;
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rad) continue;
        const falloff = Math.cos((d / rad) * Math.PI * 0.5);
        this.waveCurr[(cy + dy) * GRID_W + (cx + dx)] += strength * falloff * 0.9;
      }
    }
  }

  saturateDeveloper(gx, gy, radius = 9, amount = 0.24) {
    const field = this.devFields[this.frameIndex];
    if (!field) return;
    const x0 = Math.max(0, Math.floor(gx - radius));
    const x1 = Math.min(GRID_W - 1, Math.ceil(gx + radius));
    const y0 = Math.max(0, Math.floor(gy - radius));
    const y1 = Math.min(GRID_H - 1, Math.ceil(gy + radius));

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = Math.hypot(x - gx, y - gy);
        if (d >= radius) continue;
        const f = Math.pow(1 - d / radius, 1.45);
        const idx = y * GRID_W + x;
        field[idx] = Math.min(1, field[idx] + amount * f);
      }
    }
  }

  disturbAtScreen(sx, sy, strength) {
    const p = this.layout.paper;
    const u = clamp((sx - p.x) / p.w, 0, 1);
    const v = clamp((sy - p.y) / p.h, 0, 1);
    const gx = u * (GRID_W - 1);
    const gy = v * (GRID_H - 1);

    this.injectRipple(gx, gy, strength);
    this.saturateDeveloper(gx, gy, 11.5, 0.14 * strength);
    this.audio?.liquidSwish(clamp(strength * 0.55, 0.2, 0.95));

    if (this.currentFrame?.doubleExposure && this.doubleAlign < 0.98) {
      this.setDoubleAlign(this.doubleAlign + 0.008 * strength);
      this.cb.onDoubleAlignChange?.(this.doubleAlign);
    }
  }

  checkLoupeDiscovery(sx, sy) {
    const p = this.layout.paper;
    const u = (sx - p.x) / p.w;
    const v = (sy - p.y) / p.h;
    const frame = this.currentFrame;
    if (!frame?.loupeNotes) return;

    frame.loupeNotes.forEach((note, i) => {
      const key = `${frame.id}:${i}`;
      if (this.discoveredNotes.has(key)) return;
      if (Math.hypot(u - note.x, v - note.y) < 0.13) {
        this.discoveredNotes.add(key);
        this.audio?.noteDiscovered();
        this.cb.onNoteFound?.(note, this.discoveredNotes.size);
      }
    });
  }

  checkFrameFixed(idx) {
    const progress = this.getDevProgress(idx);
    if (progress >= 0.88 && !this.fixedFrames.has(idx)) {
      this.fixedFrames.add(idx);
      const field = this.devFields[idx];
      for (let i = 0; i < GRID_LEN; i++) field[i] = Math.min(1, field[i] + 0.18);
      this.audio?.printFixedChime();
      this.cb.onFrameFixed?.(this.cfg.frames[idx], idx);
    }
  }

  stepPhysics(dt) {
    const targetLit = this.lit ? 1 : 0;
    this.litAmt += (targetLit - this.litAmt) * Math.min(1, dt * 4.2);
    this.lightMix += (this.targetLightMix - this.lightMix) * Math.min(1, dt * 4.2);

    // Smooth hover lift springs for all workbench props
    for (const id of Object.keys(this.propHover)) {
      const target = this.hoveredProp === id ? 1 : 0;
      this.propHover[id] += (target - this.propHover[id]) * Math.min(1, dt * 11);
    }

    // Pull-chain pendulum when unlit
    if (!this.lit && !this.chainDragging) {
      const k = -11.5 * this.chainAngle;
      this.chainAngVel = (this.chainAngVel + k * dt) * Math.pow(0.28, dt);
      this.chainAngle += this.chainAngVel * dt;
    }

    // Overhead drying wire spring-pendulum hanging prints
    for (const p of this.hangingPrints) {
      const breeze = Math.sin(performance.now() * 0.0012 + p.slot * 1.4) * 0.006;
      const accel = -14 * (p.angle - breeze);
      p.angVel = (p.angVel + accel * dt) * Math.pow(0.18, dt);
      p.angle = clamp(p.angle + p.angVel * dt, -0.5, 0.5);
      if (p.dropOffset < 0) {
        p.dropOffset += (0 - p.dropOffset) * Math.min(1, dt * 8.5);
        if (Math.abs(p.dropOffset) < 0.4) p.dropOffset = 0;
      }
    }

    if (!this.lit) return;

    if (this.autoWashTimer > 0) {
      this.autoWashTimer = Math.max(0, this.autoWashTimer - dt);
      const t = performance.now() * 0.0038;
      const wx = (0.5 + Math.cos(t) * 0.36) * (GRID_W - 1);
      const wy = (0.5 + Math.sin(t * 1.35) * 0.34) * (GRID_H - 1);
      this.injectRipple(wx, wy, 0.72);
      this.saturateDeveloper(wx, wy, 17, 0.085);
      if (this.currentFrame?.doubleExposure && this.doubleAlign < 1) {
        this.setDoubleAlign(this.doubleAlign + dt * 0.38);
        this.cb.onDoubleAlignChange?.(this.doubleAlign);
      }
    }

    // 2D Shallow-Water Wave Equation step
    const curr = this.waveCurr;
    const prev = this.wavePrev;
    const next = this.waveNext;
    const damping = 0.955;

    for (let y = 1; y < GRID_H - 1; y++) {
      const row = y * GRID_W;
      for (let x = 1; x < GRID_W - 1; x++) {
        const i = row + x;
        const avg = (curr[i - 1] + curr[i + 1] + curr[i - GRID_W] + curr[i + GRID_W]) * 0.5;
        next[i] = clamp((avg - prev[i]) * damping, -2.5, 2.5);
      }
    }
    this.wavePrev = curr;
    this.waveCurr = next;
    this.waveNext = prev;

    // 2D Chemical Developer Diffusion
    const field = this.devFields[this.frameIndex];
    const out = this.devNext;
    let totalDev = 0;

    for (let y = 0; y < GRID_H; y++) {
      const row = y * GRID_W;
      const ym = Math.max(0, y - 1) * GRID_W;
      const yp = Math.min(GRID_H - 1, y + 1) * GRID_W;
      for (let x = 0; x < GRID_W; x++) {
        const i = row + x;
        const xm = Math.max(0, x - 1);
        const xp = Math.min(GRID_W - 1, x + 1);
        const c = field[i];
        const nb = (field[row + xm] + field[row + xp] + field[ym + x] + field[yp + x]) * 0.25;
        const agitation = Math.min(1, Math.abs(this.waveCurr[i]) * 1.4);
        const reaction = c > 0.15 ? (0.045 + agitation * 0.28) * (1 - c) * dt : agitation * 0.22 * dt;
        const v = clamp(c + (nb - c) * Math.min(0.42, dt * 4.6) + reaction, 0, 1);
        out[i] = v;
        totalDev += v;
      }
    }
    field.set(out);

    const progress = clamp(totalDev / GRID_LEN, 0, 1);
    this.checkFrameFixed(this.frameIndex);
    this.cb.onProgressTick?.(progress, this.fixedFrames.has(this.frameIndex));
  }

  /* ---------- Fullscreen Warm Atelier Rendering ---------- */

  loop(now) {
    if (!this.running) return;
    const dt = Math.min(0.05, Math.max(0.004, (now - this.lastTime) * 0.001));
    this.lastTime = now;

    this.stepPhysics(dt);
    this.draw(now * 0.001);
    requestAnimationFrame(this.loop);
  }

  draw(timeSec) {
    const ctx = this.ctx;
    const w = this.w;
    const h = this.h;
    const lm = this.lightMix; // 0 = warm honeyed OC amber safelight, 1 = sunlit morning studio light

    // 1. Warm walnut-espresso workbench backdrop (romantic candlelight amber <-> morning conservatory light)
    const centerR = Math.round(24 + this.litAmt * (48 + lm * 32));
    const centerG = Math.round(18 + this.litAmt * (31 + lm * 36));
    const centerB = Math.round(14 + this.litAmt * (17 + lm * 34));

    const midR = Math.round(16 + this.litAmt * (22 + lm * 22));
    const midG = Math.round(12 + this.litAmt * (14 + lm * 22));
    const midB = Math.round(10 + this.litAmt * (9 + lm * 20));

    const edgeR = Math.round(11 + this.litAmt * (7 + lm * 14));
    const edgeG = Math.round(9 + this.litAmt * (5 + lm * 13));
    const edgeB = Math.round(8 + this.litAmt * (4 + lm * 12));

    const bg = ctx.createRadialGradient(w * 0.5, h * 0.36, 28, w * 0.5, h * 0.48, Math.max(w, h) * 0.8);
    bg.addColorStop(0, `rgb(${centerR}, ${centerG}, ${centerB})`);
    bg.addColorStop(0.55, `rgb(${midR}, ${midG}, ${midB})`);
    bg.addColorStop(1, `rgb(${edgeR}, ${edgeG}, ${edgeB})`);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle warm walnut workbench surface plank sheen & soft top-left studio light pool
    if (this.litAmt > 0.02) {
      ctx.save();
      ctx.globalAlpha = this.litAmt;
      const benchY = this.layout.tray.y - 20;
      const sheen = ctx.createLinearGradient(0, benchY, 0, h);
      sheen.addColorStop(0, lm > 0.5 ? 'rgba(255, 244, 224, 0.16)' : 'rgba(245, 186, 114, 0.14)');
      sheen.addColorStop(0.06, 'rgba(0,0,0,0)');
      sheen.addColorStop(1, 'rgba(8, 5, 3, 0.36)');
      ctx.fillStyle = sheen;
      ctx.fillRect(0, benchY, w, h - benchY);

      // Gentle walnut horizontal woodgrain whisper lines
      ctx.strokeStyle = lm > 0.5 ? 'rgba(255, 240, 216, 0.032)' : 'rgba(235, 178, 108, 0.028)';
      ctx.lineWidth = 1;
      for (let gy = benchY + 18; gy < h - 80; gy += 28) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(w * 0.33, gy + Math.sin(gy) * 3, w * 0.66, gy - Math.cos(gy) * 3, w, gy);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 2. Tactile hanging brass pull-chain opener when unlit
    if (this.litAmt < 0.99) {
      this.drawPullChainOpener(ctx, 1 - this.litAmt);
    }

    if (this.litAmt <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = this.litAmt;

    // 3. Overhead taut stainless drying wire & swaying botanical guest photograms
    this.drawDryingWire(ctx, lm);

    // 4. Center fullscreen enamel developing tray + submerged photograph + silky liquid waves
    this.drawDeveloperTray(ctx, lm);

    // 5. Five Tactile Physical Workbench Objects (Lamp, Invitation, Contact Sleeve, Magnifying Glass, Olive RSVP)
    this.drawWorkbenchProps(ctx, lm, timeSec);

    // 6. Live Handheld Brass & Walnut Optical Magnifying Glass (when lifted from its leather coaster or Shift held)
    const loupeOn = this.loupeActive || this.shiftHeld;
    if (loupeOn) {
      const targetPos = (this.pointer.inside && this.isInsideTray(this.pointer.x, this.pointer.y))
        ? { x: this.pointer.x, y: this.pointer.y }
        : (this.loupeActive && this.loupeAnchor ? this.loupeAnchor : null);
      if (targetPos && this.isInsideTray(targetPos.x, targetPos.y)) {
        this.drawOpticalLoupe(ctx, targetPos.x, targetPos.y, lm);
      }
    }

    ctx.restore();
  }

  drawPullChainOpener(ctx, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    const anchor = this.layout.chainAnchor;
    const knob = this.getChainKnobPos();

    // Soft warm amber candlelight pilot halo at top of studio lamp socket (zero horror red!)
    const led = ctx.createRadialGradient(anchor.x, 12, 1, anchor.x, 14, 150);
    led.addColorStop(0, 'rgba(248, 198, 122, 0.44)');
    led.addColorStop(0.45, 'rgba(206, 142, 68, 0.14)');
    led.addColorStop(1, 'rgba(206, 142, 68, 0)');
    ctx.fillStyle = led;
    ctx.beginPath();
    ctx.arc(anchor.x, 14, 150, 0, TAU);
    ctx.fill();

    // Brass bead links along chain vector
    const links = 14;
    for (let i = 1; i <= links; i++) {
      const f = i / links;
      const bx = anchor.x + (knob.x - anchor.x) * f;
      const by = anchor.y + (knob.y - anchor.y) * f;
      ctx.fillStyle = i % 2 === 0 ? '#e4c486' : '#a47e44';
      ctx.beginPath();
      ctx.arc(bx, by, 2.7, 0, TAU);
      ctx.fill();
    }

    // Turned brass acorn pull-weight
    ctx.save();
    ctx.translate(knob.x, knob.y);
    ctx.rotate(-this.chainAngle);

    const halo = ctx.createRadialGradient(0, 14, 2, 0, 14, 48);
    halo.addColorStop(0, 'rgba(248, 202, 130, 0.42)');
    halo.addColorStop(1, 'rgba(248, 202, 130, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 14, 48, 0, TAU);
    ctx.fill();

    const brass = ctx.createLinearGradient(-10, 0, 10, 28);
    brass.addColorStop(0, '#f4dca6');
    brass.addColorStop(0.45, '#cfa866');
    brass.addColorStop(1, '#7a592b');
    ctx.fillStyle = brass;

    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, TAU);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-7, 5);
    ctx.quadraticCurveTo(-10, 18, 0, 29);
    ctx.quadraticCurveTo(10, 18, 7, 5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#5e421d';
    ctx.fillRect(-7.5, 4, 15, 3.5);
    ctx.restore();

    ctx.fillStyle = 'rgba(245, 232, 208, 0.64)';
    ctx.font = '500 10.5px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PULL TO LIGHT THE STUDIO', knob.x, knob.y + 46);
    ctx.restore();
  }

  drawDryingWire(ctx, lm) {
    const { wireY, wireSag } = this.layout;
    const w = this.w;

    ctx.save();
    ctx.strokeStyle = lm > 0.5 ? 'rgba(240, 228, 210, 0.45)' : 'rgba(246, 198, 136, 0.42)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(0, wireY);
    ctx.quadraticCurveTo(w * 0.5, wireY + wireSag * 2, w, wireY);
    ctx.stroke();

    for (const p of this.hangingPrints) {
      const hovered = this.hoveredPrint === p;
      ctx.save();
      ctx.translate(p.x, p.y + p.dropOffset);
      ctx.rotate(p.angle);

      ctx.shadowColor = 'rgba(8, 5, 3, 0.52)';
      ctx.shadowBlur = hovered ? 22 : 13;
      ctx.shadowOffsetY = hovered ? 10 : 6;

      ctx.drawImage(p.canvas, -p.w * 0.5, 4, p.w, p.h);

      // Gentle warm OC amber bath glaze on hanging prints when amber lamp is on
      if (lm < 0.98) {
        ctx.save();
        ctx.shadowColor = 'transparent';
        ctx.globalCompositeOperation = 'multiply';
        const r = 255;
        const g = Math.round(206 + lm * 49);
        const b = Math.round(154 + lm * 101);
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.fillRect(-p.w * 0.5, 4, p.w, p.h);
        ctx.restore();
      }

      if (hovered) {
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = '#f2d9a0';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(-p.w * 0.5 - 1, 3, p.w + 2, p.h + 2);
      }

      // Wooden clothespin clipping the print onto the taut steel wire
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = hovered ? '#e6c288' : '#b88e58';
      ctx.fillRect(-3.8, -8, 7.6, 16);
      ctx.fillStyle = '#684a26';
      ctx.fillRect(-3.8, -1, 7.6, 2.2);
      ctx.restore();
    }
    ctx.restore();
  }

  drawDeveloperTray(ctx, lm) {
    const t = this.layout.tray;
    const p = this.layout.paper;

    // 1. Matte dark espresso-slate enamel developing tray with soft ambient drop shadow
    ctx.save();
    ctx.shadowColor = 'rgba(6, 4, 2, 0.68)';
    ctx.shadowBlur = 34;
    ctx.shadowOffsetY = 14;

    const trayGrad = ctx.createLinearGradient(t.x, t.y, t.x + t.w, t.y + t.h);
    trayGrad.addColorStop(0, lm > 0.5 ? '#352e2a' : '#261d18');
    trayGrad.addColorStop(0.5, lm > 0.5 ? '#231e1b' : '#18120f');
    trayGrad.addColorStop(1, '#120e0c');
    ctx.fillStyle = trayGrad;
    ctx.beginPath();
    ctx.roundRect(t.x, t.y, t.w, t.h, 11);
    ctx.fill();
    ctx.restore();

    // Inner recessed lip highlight
    ctx.strokeStyle = lm > 0.5 ? 'rgba(250, 238, 218, 0.24)' : 'rgba(242, 188, 120, 0.22)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.roundRect(t.x + 1, t.y + 1, t.w - 2, t.h - 2, 10);
    ctx.stroke();

    // Authentic molded ribs on floor of developing tray
    ctx.strokeStyle = 'rgba(255, 240, 215, 0.045)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 5; i++) {
      const rx = t.x + (t.w * i) / 6;
      ctx.beginPath();
      ctx.moveTo(rx, t.y + 12);
      ctx.lineTo(rx, t.y + t.h - 12);
      ctx.stroke();
    }

    // 2. Build spatial chemical development alpha mask from current devField
    const field = this.devFields[this.frameIndex];
    const data = this.maskImg.data;
    for (let i = 0; i < GRID_LEN; i++) {
      const v = field[i];
      const curved = v * v * (3 - 2 * v);
      const a = Math.round(clamp(curved, 0, 1) * 255);
      const idx = i * 4;
      data[idx] = 255;
      data[idx + 1] = 255;
      data[idx + 2] = 255;
      data[idx + 3] = a;
    }
    this.maskCtx.putImageData(this.maskImg, 0, 0);

    // Composite submerged silver-gelatin photograph using smooth spatial development mask
    const srcCanvas = this.frameCanvases[this.frameIndex];
    const pc = this.printCtx;
    pc.clearRect(0, 0, 960, 640);
    pc.save();
    pc.globalCompositeOperation = 'source-over';
    pc.imageSmoothingEnabled = true;
    pc.drawImage(this.maskCanvas, 0, 0, 960, 640);
    pc.globalCompositeOperation = 'source-in';
    pc.drawImage(srcCanvas, 0, 0, 960, 640);
    pc.restore();

    // 3. Draw submerged deckled cream-ivory photographic paper inside liquid bath
    ctx.save();
    ctx.beginPath();
    ctx.rect(p.x, p.y, p.w, p.h);
    ctx.clip();

    ctx.fillStyle = '#ece3d4';
    ctx.fillRect(p.x, p.y, p.w, p.h);

    const strips = 32;
    const stripH = p.h / strips;
    const srcStripH = 640 / strips;
    for (let s = 0; s < strips; s++) {
      const gy = Math.min(GRID_H - 1, Math.floor(((s + 0.5) / strips) * GRID_H));
      const waveVal = this.waveCurr[gy * GRID_W + Math.floor(GRID_W * 0.5)];
      const refractX = clamp(waveVal * 2.1, -3.2, 3.2);
      ctx.drawImage(
        this.printComposite,
        0, s * srcStripH, 960, srcStripH + 0.5,
        p.x + refractX - 4, p.y + s * stripH, p.w + 8, stripH + 0.6
      );
    }

    // 4. Kodak OC Warm Amber Safelight <-> Sunlit Morning Light grading (romantic candlelight gold, NEVER horror red!)
    if (lm < 0.99) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      const cr = 255;
      const cg = Math.round(202 + lm * 53);
      const cb = Math.round(142 + lm * 113);
      ctx.fillStyle = `rgb(${cr}, ${cg}, ${cb})`;
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.restore();
    }

    // 5. Silky GPU-smoothed 2D shallow-water specular caustics across the bath
    const wave = this.waveCurr;
    const cData = this.causticImg.data;
    const hiR = 255;
    const hiG = lm > 0.5 ? 250 : 232;
    const hiB = lm > 0.5 ? 240 : 196;

    for (let i = 0; i < GRID_LEN * 4; i += 4) cData[i + 3] = 0;
    for (let y = 1; y < GRID_H - 1; y++) {
      const row = y * GRID_W;
      for (let x = 1; x < GRID_W - 1; x++) {
        const i = row + x;
        const dx = wave[i + 1] - wave[i - 1];
        const dy = wave[i + GRID_W] - wave[i - GRID_W];
        const slope = dx + dy * 0.85;
        if (Math.abs(slope) < 0.022) continue;

        const outIdx = i * 4;
        if (slope > 0) {
          cData[outIdx] = hiR;
          cData[outIdx + 1] = hiG;
          cData[outIdx + 2] = hiB;
          cData[outIdx + 3] = Math.round(clamp(slope * 0.28, 0, 0.32) * 255);
        } else {
          cData[outIdx] = 14;
          cData[outIdx + 1] = 9;
          cData[outIdx + 2] = 6;
          cData[outIdx + 3] = Math.round(clamp(-slope * 0.19, 0, 0.22) * 255);
        }
      }
    }
    this.causticCtx.putImageData(this.causticImg, 0, 0);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(this.causticCanvas, p.x, p.y, p.w, p.h);
    ctx.restore();

    // Subtle warm studio lamp sheen across liquid bath
    const wetSheen = ctx.createLinearGradient(p.x, p.y, p.x + p.w * 0.45, p.y + p.h * 0.65);
    wetSheen.addColorStop(0, lm > 0.5 ? 'rgba(255, 252, 244, 0.15)' : 'rgba(255, 214, 162, 0.14)');
    wetSheen.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
    wetSheen.addColorStop(1, 'rgba(10, 6, 4, 0.1)');
    ctx.fillStyle = wetSheen;
    ctx.fillRect(p.x, p.y, p.w, p.h);

    // Subtle warm grease-pencil note cues on developed prints
    const devProg = this.getDevProgress();
    if (devProg > 0.55 && this.currentFrame?.loupeNotes) {
      const cueAlpha = clamp((devProg - 0.55) / 0.45, 0, 1) * (this.loupeActive ? 0.58 : 0.26);
      for (const note of this.currentFrame.loupeNotes) {
        const nx = p.x + note.x * p.w;
        const ny = p.y + note.y * p.h;
        ctx.strokeStyle = lm > 0.5
          ? `rgba(188, 92, 62, ${cueAlpha.toFixed(2)})`
          : `rgba(246, 206, 138, ${cueAlpha.toFixed(2)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(nx, ny, 7.5, 0, TAU);
        ctx.stroke();
      }
    }

    ctx.restore();

    // Fine submerged paper edge
    ctx.strokeStyle = lm > 0.5 ? 'rgba(250, 242, 228, 0.48)' : 'rgba(248, 204, 146, 0.36)';
    ctx.lineWidth = 1;
    ctx.strokeRect(p.x + 0.5, p.y + 0.5, p.w - 1, p.h - 1);

    // Quiet etched frame rebate metadata + subtle clickable tray-rock lip on bottom bezel
    const frame = this.currentFrame;
    const pct = Math.round(this.getDevProgress() * 100);
    const fixed = this.fixedFrames.has(this.frameIndex) || pct >= 92;
    const rockLift = this.propHover.rock;

    ctx.save();
    ctx.font = `500 ${this.layout.mobile ? 9.5 : 10.5}px "Space Grotesk", sans-serif`;
    ctx.textBaseline = 'middle';
    const labelY = t.y + t.h - t.rim * 0.48;
    ctx.fillStyle = lm > 0.5 ? 'rgba(242, 232, 214, 0.65)' : 'rgba(246, 202, 148, 0.64)';
    ctx.textAlign = 'left';
    ctx.fillText(`${frame.code}  ·  ${frame.meta}`, p.x, labelY);

    ctx.textAlign = 'right';
    ctx.fillStyle = rockLift > 0.1
      ? '#f7dfaa'
      : fixed
        ? '#cfe2b8'
        : (lm > 0.5 ? '#eed199' : '#f2bb7a');
    ctx.fillText(
      rockLift > 0.1 ? '↻ ROCK TRAY' : (fixed ? 'FIXED · 100%' : `DEVELOPING · ${pct}%`),
      p.x + p.w,
      labelY
    );
    ctx.restore();
  }

  /* ---------- Five Tactile Physical Workbench Objects ---------- */

  drawWorkbenchProps(ctx, lm, timeSec) {
    const props = this.layout.props;
    if (!props) return;

    // On compact/mobile, draw a subtle warm walnut shelf divider below the tray
    if (this.layout.shelfMode) {
      const sy = this.layout.shelfY;
      ctx.save();
      ctx.strokeStyle = lm > 0.5 ? 'rgba(246, 234, 214, 0.12)' : 'rgba(240, 192, 128, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(16, sy);
      ctx.lineTo(this.w - 16, sy);
      ctx.stroke();
      ctx.restore();
    }

    const scale = this.layout.shelfMode ? (this.layout.mobile ? 0.56 : 0.7) : 1.0;

    this.drawLampProp(ctx, props.lamp, scale, lm);
    this.drawInvitationProp(ctx, props.day, scale, lm);
    this.drawContactSleeveProp(ctx, props.contact, scale, lm);
    this.drawMagnifyingGlassProp(ctx, props.loupe, scale, lm, timeSec);
    this.drawOlivePacketProp(ctx, props.rsvp, scale, lm);
  }

  /** Helper: whisper-quiet etched workbench label beneath a tactile prop */
  drawPropLabel(ctx, cx, y, text, hoverAmt, lm, alwaysShow = false) {
    const alpha = alwaysShow
      ? (0.64 + hoverAmt * 0.34)
      : (0.48 + hoverAmt * 0.5);
    ctx.save();
    ctx.font = `500 ${this.layout.mobile ? 9.5 : 10.5}px "Space Grotesk", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = hoverAmt > 0.15
      ? `rgba(248, 224, 174, ${alpha.toFixed(2)})`
      : (lm > 0.5 ? `rgba(236, 226, 212, ${alpha.toFixed(2)})` : `rgba(236, 206, 168, ${alpha.toFixed(2)})`);
    ctx.fillText(text, cx, y);
    ctx.restore();
  }

  /** 1. Antique Brass Atelier Desk Lamp (Amber Safelight <-> Morning Studio Light) */
  drawLampProp(ctx, prop, scale, lm) {
    if (!prop) return;
    const lift = this.propHover.lamp;
    const isDay = this.targetLightMix > 0.5;
    ctx.save();
    ctx.translate(prop.cx, prop.cy - lift * 3);
    ctx.scale(scale, scale);

    // Warm light pool cast on the walnut bench
    const pool = ctx.createRadialGradient(0, 6, 4, 0, 10, 62 + lift * 10);
    if (isDay) {
      pool.addColorStop(0, `rgba(255, 246, 222, ${(0.34 + lift * 0.16).toFixed(2)})`);
      pool.addColorStop(1, 'rgba(255, 246, 222, 0)');
    } else {
      pool.addColorStop(0, `rgba(246, 178, 92, ${(0.34 + lift * 0.18).toFixed(2)})`);
      pool.addColorStop(1, 'rgba(246, 178, 92, 0)');
    }
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.arc(0, 8, 78, 0, TAU);
    ctx.fill();

    // Weighted brass circular lamp base
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
    const baseG = ctx.createLinearGradient(-22, 16, 22, 30);
    baseG.addColorStop(0, '#c89f5c');
    baseG.addColorStop(0.5, '#8f6b34');
    baseG.addColorStop(1, '#4a3519');
    ctx.fillStyle = baseG;
    ctx.beginPath();
    ctx.ellipse(0, 24, 24, 9, 0, 0, TAU);
    ctx.fill();
    ctx.restore();

    // Brass gooseneck stem
    ctx.strokeStyle = '#caa362';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 21);
    ctx.quadraticCurveTo(-18, -4, -4, -20);
    ctx.stroke();

    // Domed antique brass lamp shade
    const shadeG = ctx.createLinearGradient(-24, -26, 24, 2);
    shadeG.addColorStop(0, '#f0d49a');
    shadeG.addColorStop(0.5, '#ba914d');
    shadeG.addColorStop(1, '#684c20');
    ctx.fillStyle = shadeG;
    ctx.beginPath();
    ctx.moveTo(-24, -2);
    ctx.quadraticCurveTo(-16, -26, 2, -24);
    ctx.quadraticCurveTo(20, -22, 24, -2);
    ctx.closePath();
    ctx.fill();

    // Glowing inner diffuser bulb rim
    ctx.fillStyle = isDay ? '#fff8e2' : '#f7ba68';
    ctx.beginPath();
    ctx.ellipse(0, -1, 21, 5.5, 0, 0, TAU);
    ctx.fill();

    // Tiny Bakelite toggle dot on base
    ctx.fillStyle = isDay ? '#fff3cf' : '#e69b4a';
    ctx.beginPath();
    ctx.arc(8, 24, 3, 0, TAU);
    ctx.fill();

    ctx.restore();
    this.drawPropLabel(
      ctx,
      prop.cx,
      prop.cy + (prop.shelf ? 30 : 40),
      prop.shelf ? (isDay ? 'Daylight' : 'Amber') : (isDay ? 'Morning Light' : 'Amber Lamp'),
      lift,
      lm
    );
  }

  /** 2. Folded Wax-Sealed Letterpress Invitation Card (The Day) */
  drawInvitationProp(ctx, prop, scale, lm) {
    if (!prop) return;
    const lift = this.propHover.day;
    ctx.save();
    ctx.translate(prop.cx, prop.cy - lift * 4);
    ctx.scale(scale, scale);
    ctx.rotate(-0.07 + lift * 0.04);

    // Cream cotton-rag folded card shadow & body
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.56)';
    ctx.shadowBlur = 12 + lift * 6;
    ctx.shadowOffsetY = 5 + lift * 3;
    const cardG = ctx.createLinearGradient(-34, -42, 34, 42);
    cardG.addColorStop(0, '#f5eee0');
    cardG.addColorStop(1, '#e1d4be');
    ctx.fillStyle = cardG;
    ctx.beginPath();
    ctx.roundRect(-34, -42, 68, 84, 3);
    ctx.fill();
    ctx.restore();

    // Subtle letterpress double border
    ctx.strokeStyle = 'rgba(138, 108, 68, 0.42)';
    ctx.lineWidth = 0.9;
    ctx.strokeRect(-27, -35, 54, 70);

    // Elegant debossed monogram
    ctx.fillStyle = '#332820';
    ctx.font = 'italic 500 18px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('R & C', 0, -10);

    ctx.fillStyle = 'rgba(84, 68, 52, 0.72)';
    ctx.font = '500 8px "Space Grotesk", sans-serif';
    ctx.fillText('NOV 13 · 2027', 0, 6);

    // Sculpted terracotta wax seal at bottom fold
    const sealG = ctx.createRadialGradient(-3, 21, 1, 0, 24, 11);
    sealG.addColorStop(0, '#d87a5e');
    sealG.addColorStop(0.6, '#aa4e3a');
    sealG.addColorStop(1, '#6f2e22');
    ctx.fillStyle = sealG;
    ctx.beginPath();
    ctx.arc(0, 24, 10.5, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(250, 212, 186, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 24, 7.2, 0, TAU);
    ctx.stroke();

    // Subtle amber safelight warm glaze when amber lamp is active
    if (lm < 0.95) {
      ctx.fillStyle = `rgba(232, 152, 68, ${((1 - lm) * 0.14).toFixed(2)})`;
      ctx.fillRect(-34, -42, 68, 84);
    }

    ctx.restore();
    this.drawPropLabel(ctx, prop.cx, prop.cy + (prop.shelf ? 30 : 50), 'The Day', lift, lm);
  }

  /** 3. Archival Glassine Contact-Sheet Sleeve (Contact Sheet) */
  drawContactSleeveProp(ctx, prop, scale, lm) {
    if (!prop) return;
    const lift = this.propHover.contact;
    ctx.save();
    ctx.translate(prop.cx, prop.cy - lift * 4);
    ctx.scale(scale, scale);
    ctx.rotate(0.05 - lift * 0.03);

    // Contact sheet paper peeking slightly upward on hover
    ctx.save();
    ctx.translate(0, -lift * 5);
    ctx.fillStyle = '#221c19';
    ctx.beginPath();
    ctx.roundRect(-30, -34, 60, 68, 2);
    ctx.fill();
    // 2×2 tiny contact proof squares
    const tones = ['#3e4a5e', '#4d3b2c', '#2a333c', '#523e30'];
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        ctx.fillStyle = '#e8dfd0';
        ctx.fillRect(-24 + c * 26, -27 + r * 28, 22, 24);
        ctx.fillStyle = tones[r * 2 + c];
        ctx.fillRect(-22 + c * 26, -25 + r * 28, 18, 18);
      }
    }
    ctx.restore();

    // Translucent frosted glassine protective sleeve over lower 80%
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = 'rgba(244, 236, 224, 0.24)';
    ctx.strokeStyle = 'rgba(244, 234, 218, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-34, -22, 68, 60, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Tiny brass binder clip at top with live guest print count
    ctx.fillStyle = '#d4af6e';
    ctx.beginPath();
    ctx.roundRect(-13, -39, 26, 14, 3);
    ctx.fill();
    ctx.fillStyle = '#22170e';
    ctx.font = '600 9.5px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(this.photogramCount), 0, -32);

    ctx.restore();
    this.drawPropLabel(
      ctx,
      prop.cx,
      prop.cy + (prop.shelf ? 30 : 46),
      prop.shelf ? `Prints (${this.photogramCount})` : `Contact Sheet · ${this.photogramCount}`,
      lift,
      lm
    );
  }

  /**
   * 4. HERO OBJECT — Handheld Brass-and-Walnut Magnifying Glass on Stitched Leather Coaster!
   * Immediately recognizable at a glance; glints gently once a print finishes developing so
   * guests intuitively want to pick it up and scan the wet photograph for hidden notes!
   */
  drawMagnifyingGlassProp(ctx, prop, scale, lm, timeSec) {
    if (!prop) return;
    const lift = this.propHover.loupe;
    const held = this.loupeActive;
    const frameReady = this.fixedFrames.has(this.frameIndex) || this.getDevProgress() > 0.72;
    const curiosityPulse = !held && frameReady ? (0.5 + 0.5 * Math.sin(timeSec * 2.6)) : 0;

    ctx.save();
    ctx.translate(prop.cx, prop.cy);
    ctx.scale(scale, scale);

    // Stitched dark espresso leather desk coaster underneath
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.52)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    const leatherG = ctx.createRadialGradient(-10, -10, 4, 0, 0, 48);
    leatherG.addColorStop(0, '#36271d');
    leatherG.addColorStop(1, '#1d140e');
    ctx.fillStyle = leatherG;
    ctx.beginPath();
    ctx.arc(0, 0, 46, 0, TAU);
    ctx.fill();
    ctx.restore();

    // Saddle-stitched gold thread ring around leather coaster
    ctx.save();
    ctx.strokeStyle = held
      ? 'rgba(242, 206, 138, 0.72)'
      : `rgba(218, 178, 112, ${(0.34 + lift * 0.35 + curiosityPulse * 0.22).toFixed(2)})`;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 3.5]);
    ctx.beginPath();
    ctx.arc(0, 0, 40, 0, TAU);
    ctx.stroke();
    ctx.restore();

    // Subtle recessed circle + "Set down" when visitor is actively holding the magnifying glass
    if (held) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, TAU);
      ctx.fill();

      ctx.fillStyle = '#f0d49e';
      ctx.font = '500 9.5px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('SET DOWN', 0, -3);
      ctx.fillStyle = 'rgba(240, 212, 158, 0.65)';
      ctx.font = '500 8.5px "Space Grotesk", sans-serif';
      ctx.fillText(`${this.discoveredNotes.size}/${this.totalNotes}`, 0, 10);
    } else {
      // Soft golden invitation halo when print is ready to be inspected!
      if (curiosityPulse > 0.02 || lift > 0.05) {
        const glow = ctx.createRadialGradient(-6, -8, 6, -4, -6, 56);
        glow.addColorStop(0, `rgba(250, 212, 136, ${(curiosityPulse * 0.24 + lift * 0.28).toFixed(2)})`);
        glow.addColorStop(1, 'rgba(250, 212, 136, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(-4, -6, 56, 0, TAU);
        ctx.fill();
      }

      // Resting Handheld Brass-and-Walnut Magnifying Glass (unmistakable iconic silhouette!)
      ctx.save();
      ctx.translate(-5, -7 - lift * 6);
      ctx.rotate(-0.18 + lift * 0.1);

      // Soft physical drop shadow on leather coaster
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
      ctx.shadowBlur = 10 + lift * 10;
      ctx.shadowOffsetX = 3 + lift * 2;
      ctx.shadowOffsetY = 5 + lift * 5;

      // Turned walnut wood handle extending down-right at +45°
      ctx.save();
      ctx.rotate(Math.PI * 0.26);

      // Brass ferrule collar joining bezel to handle
      const ferG = ctx.createLinearGradient(25, -5, 36, 5);
      ferG.addColorStop(0, '#f4dda8');
      ferG.addColorStop(0.5, '#c89d54');
      ferG.addColorStop(1, '#785722');
      ctx.fillStyle = ferG;
      ctx.beginPath();
      ctx.roundRect(24, -4.5, 11, 9, 2);
      ctx.fill();

      // Ergonomic sculpted walnut wood handle
      const hanG = ctx.createLinearGradient(34, -7, 34, 7);
      hanG.addColorStop(0, '#8d5d38');
      hanG.addColorStop(0.38, '#5f3a20');
      hanG.addColorStop(1, '#2b190d');
      ctx.fillStyle = hanG;
      ctx.beginPath();
      ctx.moveTo(34, -4.2);
      ctx.quadraticCurveTo(56, -6.8, 72, -5.2);
      ctx.arc(72, 0, 5.2, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.quadraticCurveTo(56, 6.8, 34, 4.2);
      ctx.closePath();
      ctx.fill();

      // Brass end-cap bead on handle pommel
      ctx.fillStyle = '#d9b570';
      ctx.beginPath();
      ctx.arc(75.5, 0, 3.2, 0, TAU);
      ctx.fill();
      ctx.restore();

      // Thick antique brass circular lens bezel
      const rimG = ctx.createLinearGradient(-28, -28, 28, 28);
      rimG.addColorStop(0, '#fae5b4');
      rimG.addColorStop(0.45, '#cfa65c');
      rimG.addColorStop(1, '#7c5c26');
      ctx.fillStyle = rimG;
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, TAU);
      ctx.fill();
      ctx.restore();

      // Curved optical glass lens interior
      const lensG = ctx.createRadialGradient(-8, -8, 2, 0, 0, 23);
      lensG.addColorStop(0, 'rgba(255, 250, 238, 0.48)');
      lensG.addColorStop(0.55, 'rgba(218, 232, 238, 0.18)');
      lensG.addColorStop(1, 'rgba(28, 24, 22, 0.42)');
      ctx.fillStyle = lensG;
      ctx.beginPath();
      ctx.arc(0, 0, 22.5, 0, TAU);
      ctx.fill();

      // Curved glossy glass specular crescent (sweeps gently when print is ready!)
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, 21.5, 0, TAU);
      ctx.clip();
      ctx.strokeStyle = `rgba(255, 252, 244, ${(0.58 + curiosityPulse * 0.34).toFixed(2)})`;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, 15.5, -Math.PI * 0.85, -Math.PI * 0.36);
      ctx.stroke();

      // Animated diagonal glass glint sweep when print is ready to inspect
      if (curiosityPulse > 0.05) {
        const sweep = ((timeSec * 0.55) % 2.4) - 1.2;
        ctx.strokeStyle = 'rgba(255, 248, 226, 0.35)';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(sweep * 34 - 16, -24);
        ctx.lineTo(sweep * 34 + 16, 24);
        ctx.stroke();
      }
      ctx.restore();

      // Inner metallic bezel lip
      ctx.strokeStyle = '#5c4118';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, 22.5, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
    const labelText = prop.shelf
      ? (held ? 'Set down' : 'Magnifier')
      : (held
          ? 'Click coaster to set down'
          : (this.discoveredNotes.size > 0
              ? `Magnifying Glass · ${this.discoveredNotes.size}/${this.totalNotes}`
              : 'Magnifying Glass'));
    this.drawPropLabel(ctx, prop.cx, prop.cy + (prop.shelf ? 30 : 54), labelText, lift, lm, true);
  }

  /** 5. Pressed-Olive Enlarger Paper Packet (Expose Photogram & RSVP) */
  drawOlivePacketProp(ctx, prop, scale, lm) {
    if (!prop) return;
    const lift = this.propHover.rsvp;
    ctx.save();
    ctx.translate(prop.cx, prop.cy - lift * 4);
    ctx.scale(scale, scale);
    ctx.rotate(0.06 - lift * 0.03);

    // Pressed botanical olive sprig peeking organically out of the open packet top!
    ctx.save();
    ctx.translate(4, -34 - lift * 6);
    ctx.rotate(0.22);
    ctx.strokeStyle = '#c8c09c';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.quadraticCurveTo(3, 0, -2, -20);
    ctx.stroke();
    const leaves = [
      [-1, -18, -0.3], [-6, -10, -0.8], [5, -11, 0.7],
      [-7, -2, -0.85], [6, -3, 0.75], [-6, 6, -0.8], [6, 5, 0.75]
    ];
    ctx.fillStyle = '#b4b898';
    for (const [lx, ly, la] of leaves) {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(la);
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.3, 8.2, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Warm cream archival enlarger photo packet body
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.56)';
    ctx.shadowBlur = 12 + lift * 6;
    ctx.shadowOffsetY = 5 + lift * 3;
    const envG = ctx.createLinearGradient(-36, -32, 36, 40);
    envG.addColorStop(0, '#efe5d2');
    envG.addColorStop(1, '#d8c7ab');
    ctx.fillStyle = envG;
    ctx.beginPath();
    ctx.roundRect(-36, -30, 72, 70, 4);
    ctx.fill();
    ctx.restore();

    // Open V-flap shadow line
    ctx.strokeStyle = 'rgba(110, 84, 52, 0.34)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-36, -28);
    ctx.lineTo(0, -10);
    ctx.lineTo(36, -28);
    ctx.stroke();

    // Brass string-tie button clasp in center
    ctx.fillStyle = '#c8a05a';
    ctx.beginPath();
    ctx.arc(0, 4, 6.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#684c20';
    ctx.beginPath();
    ctx.arc(0, 4, 2.2, 0, TAU);
    ctx.fill();

    // Stamped RSVP typography
    ctx.fillStyle = '#3a2c20';
    ctx.font = 'italic 500 13.5px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Leave a Print', 0, 24);

    if (lm < 0.95) {
      ctx.fillStyle = `rgba(232, 152, 68, ${((1 - lm) * 0.14).toFixed(2)})`;
      ctx.fillRect(-36, -30, 72, 70);
    }

    ctx.restore();
    this.drawPropLabel(ctx, prop.cx, prop.cy + (prop.shelf ? 30 : 48), prop.shelf ? 'RSVP' : 'Expose · RSVP', lift, lm, true);
  }

  /**
   * Live Handheld Brass & Walnut Optical Magnifying Glass:
   * Renders true 1.85× optical zoom + chord-safe handwritten margin note cards +
   * turned walnut handle extending naturally down-right from the gleaming brass rim!
   */
  drawOpticalLoupe(ctx, mx, my, lm) {
    const p = this.layout.paper;
    const R = this.layout.mobile ? 76 : 100;
    const zoom = 1.85;

    // 1. Turned walnut wood handle extending down-right from the brass bezel (so it unmistakably feels like holding a magnifying glass!)
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(Math.PI * 0.25);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;

    // Brass ferrule collar
    const ferG = ctx.createLinearGradient(R - 2, -9, R + 16, 9);
    ferG.addColorStop(0, '#f6dfa8');
    ferG.addColorStop(0.5, '#c69a50');
    ferG.addColorStop(1, '#72511e');
    ctx.fillStyle = ferG;
    ctx.beginPath();
    ctx.roundRect(R - 2, -7.5, 18, 15, 3);
    ctx.fill();

    // Sculpted walnut handle
    const handleLen = this.layout.mobile ? 64 : 88;
    const hanG = ctx.createLinearGradient(R + 14, -10, R + 14, 10);
    hanG.addColorStop(0, '#93623c');
    hanG.addColorStop(0.4, '#603b21');
    hanG.addColorStop(1, '#2a180c');
    ctx.fillStyle = hanG;
    ctx.beginPath();
    ctx.moveTo(R + 14, -7);
    ctx.quadraticCurveTo(R + 14 + handleLen * 0.55, -11, R + 14 + handleLen, -8.5);
    ctx.arc(R + 14 + handleLen, 0, 8.5, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.quadraticCurveTo(R + 14 + handleLen * 0.55, 11, R + 14, 7);
    ctx.closePath();
    ctx.fill();

    // Brass pommel cap
    ctx.fillStyle = '#dcb976';
    ctx.beginPath();
    ctx.arc(R + 18 + handleLen, 0, 5.2, 0, TAU);
    ctx.fill();
    ctx.restore();

    // 2. Circular brass bezel cast shadow
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    ctx.beginPath();
    ctx.arc(mx, my, R, 0, TAU);
    ctx.fillStyle = '#14100d';
    ctx.fill();
    ctx.restore();

    // 3. Magnified silver-gelatin photograph & chord-safe hidden handwritten margin notes
    ctx.save();
    ctx.beginPath();
    ctx.arc(mx, my, R - 3, 0, TAU);
    ctx.clip();

    const u = (mx - p.x) / p.w;
    const v = (my - p.y) / p.h;
    const drawW = p.w * zoom;
    const drawH = p.h * zoom;
    const ox = mx - u * drawW;
    const oy = my - v * drawH;

    ctx.fillStyle = '#eee6d8';
    ctx.fillRect(mx - R, my - R, R * 2, R * 2);
    ctx.drawImage(this.printComposite, ox, oy, drawW, drawH);

    // Warm crisp inspection glow inside the lens even under amber safelight
    if (lm < 0.75) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      const mix = 0.72 + lm * 0.28;
      ctx.fillStyle = `rgb(255, ${Math.round(226 + mix * 29)}, ${Math.round(196 + mix * 59)})`;
      ctx.fillRect(mx - R, my - R, R * 2, R * 2);
      ctx.restore();
    }

    const notes = this.currentFrame?.loupeNotes || [];
    const activeCallouts = [];
    for (const note of notes) {
      const nx = ox + note.x * drawW;
      const ny = oy + note.y * drawH;
      if (Math.hypot(nx - mx, ny - my) > R + 52) continue;

      ctx.strokeStyle = 'rgba(198, 92, 62, 0.92)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(nx, ny, 11, 0, TAU);
      ctx.stroke();

      activeCallouts.push({ note, nx, ny });
    }

    // Chord-safe darkroom margin note callouts (zero clipping against circular brass rim)
    const innerR = R - 7;
    for (const { note, nx, ny } of activeCallouts) {
      ctx.save();
      const words = note.text.split(' ');
      let line1 = '';
      let line2 = '';
      let onSecond = false;
      const maxChars = this.layout.mobile ? 23 : 25;
      for (const word of words) {
        const cand = line1 ? `${line1} ${word}` : word;
        if (!onSecond && cand.length <= maxChars) {
          line1 = cand;
        } else {
          onSecond = true;
          line2 = line2 ? `${line2} ${word}` : word;
        }
      }

      const boxW = this.layout.mobile ? 132 : 150;
      const boxH = line2 ? 44 : 32;
      const maxSafeDy = Math.sqrt(Math.max(100, innerR * innerR - (boxW * 0.5 + 3) ** 2));
      const preferBelow = ny <= my + 4;
      const rawBy = preferBelow ? ny + 15 : ny - boxH - 15;
      const by = clamp(rawBy, my - maxSafeDy, my + maxSafeDy - boxH);
      const worstDy = Math.max(Math.abs(by - my), Math.abs(by + boxH - my));
      const halfChord = Math.sqrt(Math.max(0, innerR * innerR - worstDy * worstDy)) - 3;
      const minBx = mx - halfChord;
      const maxBx = mx + halfChord - boxW;
      const bx = minBx <= maxBx ? clamp(nx - boxW * 0.5, minBx, maxBx) : mx - boxW * 0.5;

      ctx.fillStyle = 'rgba(20, 15, 12, 0.93)';
      ctx.strokeStyle = 'rgba(232, 196, 134, 0.65)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(bx, by, boxW, boxH, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e8b674';
      ctx.font = '500 8px "Space Grotesk", sans-serif';
      ctx.fillText(note.tag, bx + 8, by + 12);

      ctx.fillStyle = '#f8f1e4';
      ctx.font = `italic 500 ${this.layout.mobile ? 10.5 : 11.5}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText(line1, bx + 8, by + 25);
      if (line2) ctx.fillText(line2, bx + 8, by + 37);
      ctx.restore();
    }

    // Optical glass curved reflection + faint warm glass rim sheen
    const glass = ctx.createRadialGradient(mx - R * 0.28, my - R * 0.32, R * 0.08, mx, my, R);
    glass.addColorStop(0, 'rgba(255, 252, 244, 0.18)');
    glass.addColorStop(0.58, 'rgba(255, 255, 255, 0)');
    glass.addColorStop(0.92, 'rgba(220, 236, 248, 0.12)');
    glass.addColorStop(1, 'rgba(238, 188, 120, 0.24)');
    ctx.fillStyle = glass;
    ctx.fillRect(mx - R, my - R, R * 2, R * 2);

    ctx.restore();

    // 4. Antique brushed gold-brass housing ring bezel
    ctx.save();
    const bezelG = ctx.createLinearGradient(mx - R, my - R, mx + R, my + R);
    bezelG.addColorStop(0, '#f8e4b4');
    bezelG.addColorStop(0.45, '#c89e56');
    bezelG.addColorStop(1, '#6f5120');
    ctx.strokeStyle = bezelG;
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.arc(mx, my, R, 0, TAU);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 246, 224, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(mx, my, R + 3.8, 0, TAU);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(64, 44, 16, 0.85)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(mx, my, R - 3.6, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }

  dispose() {
    this.running = false;
  }
}
