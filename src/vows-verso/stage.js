/**
 * Unified 100vw × 100dvh Interactive Archival Print Folio & Backlit Conservatory Stage for No. 06 · Verso
 * Zero scrolling HTML brochure, Zero developer button bar, 100% cohesive physical medium:
 *   Plates I–V (Two-Sided Translucent Rag Broadsheet Folio):
 *     0. Cover            — Victorian Palm House half-arches -> backlit fuses into complete dome
 *     1. Before They Met  — Real 35mm solo portraits + parents' lineages -> backlit side-by-side color spread
 *     2. How They Met     — Tue/Thu parallel margins + rain print -> backlit develops Oct 14 hillside reunion
 *     3. 35mm Contact     — Future-proof multi-sheet proof plate (6 frames/sheet, scales to 8, 12, 24+ photos!) -> backlit light-table + full-screen lightbox
 *     4. The Wedding Day  — Conservatory proposal photo + schedule/attire -> opens straight into the Palm House
 *   Plate VI (Conservatory Finale):
 *     5. Full-Bleed Backlit Victorian Palm House Conservatory with hanging translucent pressed-botanical wishes
 */
import {
  drawBacklitWatermarkFooter,
  drawFrontTitle,
  getBroadsheetMetrics,
  getContactSheetGrid,
  renderBacklitFusionLayer,
  renderCoverArtworkLayer,
  renderPlateSide
} from './broadsheet.js';
import { computeBloomLayout, drawConservatoryFinale } from './conservatory.js';

const TAU = Math.PI * 2;
const PLATE_NAMES = [
  'I · Cover',
  'II · Before They Met',
  'III · How They Met',
  'IV · 35mm Contact Sheet',
  'V · The Wedding Day',
  'VI · The Keepsake Light Table'
];

export class VersoStage {
  constructor(canvas, { cfg, audio, guestName, onStateChange, onOpenDay, onOpenBloom, onOpenRsvp, onOpenLightbox }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.cfg = cfg;
    this.audio = audio;
    this.guestName = guestName || '';
    this.onStateChange = onStateChange || (() => {});
    this.onOpenDay = onOpenDay || (() => {});
    this.onOpenBloom = onOpenBloom || (() => {});
    this.onOpenRsvp = onOpenRsvp || (() => {});
    this.onOpenLightbox = onOpenLightbox || (() => {});

    this.reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.t = 0;
    this.lastTime = performance.now();

    // Active Folio Index: 0..4 = Two-Sided Translucent Plates, 5 = Backlit Palm House Conservatory
    this.plateIdx = 0;
    this.sheetPage = 0; // Multi-sheet pagination for Plate IV (future-proof for >6 photos!)
    this.slideX = 0;

    // Physical broadsheet state
    this.flip = 0;
    this.flipTarget = 0;
    this.lift = 0;
    this.liftTarget = 0;
    this.seenFlipOnPlate = new Set();
    this.seenLiftOnPlate = new Set();

    // Living curved page-curl spring
    this.curlAmt = 0.28;
    this.curlHover = false;

    // Diegetic hit zones (ZERO boxed toolbar!)
    this.cornerZone = null;
    this.liftHaloZone = null;
    this.nextCueZone = null;
    this.prevEdgeZone = null;
    this.nextEdgeZone = null;
    this.lowerLinkZone = null;
    this.flipLinkZone = null;
    this.sheetPagerZone = null;
    this.contactZones = [];

    // Drag-to-lift interaction
    this.draggingLift = false;
    this.dragStartY = 0;
    this.dragStartLift = 0;
    this.dragMoved = false;

    this.pointer = { x: this.w * 0.5, y: this.h * 0.5, down: false, inside: false };
    this.tiltX = 0;
    this.tiltY = 0;

    // Conservatory finale state
    this.blooms = [];
    this.bloomPositions = [];
    this.hoveredBloomId = null;
    this.panX = 0;
    this.dayRect = null;
    this.consRsvpZone = null;

    // Preloaded 35mm photographic prints
    this.images = {};
    this.preloadPhotos();

    // Offscreen plate caches
    this.frontCanvas = document.createElement('canvas');
    this.backCanvas = document.createElement('canvas');
    this.frontArtCanvas = document.createElement('canvas');
    this.backArtCanvas = document.createElement('canvas');
    this.fusionCanvas = document.createElement('canvas');
    this.sheetCacheKey = '';

    this.sparks = [];

    this.resize();
    this.bindEvents();

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        this.sheetCacheKey = '';
        this.ensurePlateCache();
      });
    }

    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
    this.notifyState();
  }

  preloadPhotos() {
    const urls = new Set([
      this.cfg.couple?.groom?.photo,
      this.cfg.couple?.bride?.photo,
      ...(this.cfg.chapters || []).map((c) => c.photo),
      ...(this.cfg.gallery || []).map((g) => g.src)
    ].filter(Boolean));

    for (const url of urls) {
      const img = new Image();
      img.onload = () => {
        this.sheetCacheKey = '';
        this.ensurePlateCache();
      };
      img.src = url;
      this.images[url] = img;
    }
  }

  setBlooms(list) {
    this.blooms = Array.isArray(list) ? list : [];
    this.bloomPositions = computeBloomLayout(this.w, this.h, this.blooms);
  }

  addBloom(rec) {
    this.blooms = [rec, ...this.blooms.filter((b) => b.id !== rec.id)];
    this.bloomPositions = computeBloomLayout(this.w, this.h, this.blooms);
    const first = this.bloomPositions[0];
    if (first) this.spawnSparks(first.x, first.y, 18, '#ffe6a8');
  }

  notifyState() {
    this.onStateChange({
      plateIdx: this.plateIdx,
      plateName: PLATE_NAMES[this.plateIdx] || '',
      side: this.flipTarget >= 0.5 ? 'back' : 'front',
      lifted: this.liftTarget >= 0.5,
      inConservatory: this.plateIdx === 5
    });
  }

  goToPlate(nextIdx) {
    const clamped = Math.max(0, Math.min(5, nextIdx));
    if (clamped === this.plateIdx) return;
    const dir = clamped > this.plateIdx ? 1 : -1;
    this.plateIdx = clamped;
    this.slideX = dir * 130;
    this.flip = 0;
    this.flipTarget = 0;
    this.lift = 0;
    this.liftTarget = 0;
    this.draggingLift = false;
    this.sheetCacheKey = '';

    if (clamped === 5) {
      this.bloomPositions = computeBloomLayout(this.w, this.h, this.blooms);
      this.audio.reunionChord();
    } else {
      this.audio.flipPaper();
      this.ensurePlateCache();
    }
    this.notifyState();
    this.updateCursor(this.pointer);
  }

  toggleFlip() {
    if (this.plateIdx >= 5) return;
    this.audio.ensure();
    if (this.plateIdx > 0 && this.liftTarget >= 0.5) {
      // On Plates II–V, flipping from backlit lowers smoothly to the studio desk so Verso is clearly legible
      this.liftTarget = 0;
      this.flipTarget = 1;
      this.seenFlipOnPlate.add(this.plateIdx);
    } else {
      this.flipTarget = this.flipTarget < 0.5 ? 1 : 0;
      if (this.flipTarget === 1) this.seenFlipOnPlate.add(this.plateIdx);
    }
    this.audio.flipPaper();
    this.notifyState();
  }

  setLifted(shouldLift) {
    if (this.plateIdx >= 5) return;
    this.audio.ensure();
    const target = shouldLift ? 1 : 0;
    if (target === 1) {
      if (this.flipTarget >= 0.5) {
        this.flipTarget = 0;
        this.audio.flipPaper();
      }
      if (!this.seenLiftOnPlate.has(this.plateIdx)) {
        this.seenLiftOnPlate.add(this.plateIdx);
        setTimeout(() => {
          this.audio.reunionChord();
          const r = this.getSheetRect();
          this.spawnSparks(r.x + r.w * 0.5, r.y + r.h * 0.48, 22, '#ffe8ae');
        }, 240);
      }
    }
    this.liftTarget = target;
    this.notifyState();
  }

  cycleContactSheetPage() {
    const total = Math.max(1, Math.ceil((this.cfg.gallery || []).length / 6));
    if (total <= 1) return;
    this.sheetPage = (this.sheetPage + 1) % total;
    this.sheetCacheKey = '';
    this.audio.flipPaper();
    this.ensurePlateCache();
  }

  getSheetRect() {
    const mobile = this.w < 680;
    const topSafe = mobile ? 86 : 94;
    const botSafe = mobile ? 66 : 74;
    const availW = this.w - (mobile ? 28 : 148);
    const availH = Math.max(340, this.h - topSafe - botSafe);

    const ratio = 0.74;
    let sh = Math.min(availH, mobile ? availH : 615);
    let sw = Math.round(sh * ratio);
    if (sw > availW) {
      sw = Math.round(availW);
      sh = Math.round(sw / ratio);
    }

    const liftRise = this.lift * (mobile ? 10 : 18);
    const sx = Math.round((this.w - sw) * 0.5 + this.slideX + this.tiltX * this.lift * 14);
    const sy = Math.round(topSafe + (availH - sh) * 0.48 - liftRise + this.tiltY * this.lift * 9);
    return { x: sx, y: sy, w: sw, h: sh };
  }

  ensurePlateCache() {
    if (this.plateIdx >= 5) return;
    const r = this.getSheetRect();
    const key = `p${this.plateIdx}:s${this.sheetPage}:${r.w}x${r.h}@${this.dpr}`;
    if (this.sheetCacheKey === key) return;
    this.sheetCacheKey = key;

    renderPlateSide(this.frontCanvas, r.w, r.h, this.dpr, {
      plateIdx: this.plateIdx,
      side: 'front',
      cfg: this.cfg,
      images: this.images,
      sheetPage: this.sheetPage
    });
    renderPlateSide(this.backCanvas, r.w, r.h, this.dpr, {
      plateIdx: this.plateIdx,
      side: 'back',
      cfg: this.cfg,
      images: this.images,
      sheetPage: this.sheetPage
    });

    if (this.plateIdx === 0) {
      const m = getBroadsheetMetrics(r.w, r.h);
      renderCoverArtworkLayer(this.frontArtCanvas, m, this.dpr, { side: 'front' });
      renderCoverArtworkLayer(this.backArtCanvas, m, this.dpr, { side: 'back' });
    } else {
      renderBacklitFusionLayer(this.fusionCanvas, r.w, r.h, this.dpr, {
        plateIdx: this.plateIdx,
        cfg: this.cfg,
        images: this.images,
        sheetPage: this.sheetPage
      });
    }
  }

  spawnSparks(x, y, count = 18, color = '#ffe6a8') {
    if (this.reduced) return;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * TAU + Math.random() * 0.5;
      const spd = 20 + Math.random() * 64;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 14,
        life: 1,
        r: 1.8 + Math.random() * 2.4,
        color
      });
    }
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.canvas.style.width = `${this.w}px`;
    this.canvas.style.height = `${this.h}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    this.sheetCacheKey = '';
    this.ensurePlateCache();
    this.bloomPositions = computeBloomLayout(this.w, this.h, this.blooms);
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resize());

    const getPt = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      const pt = getPt(e);
      this.pointer.x = pt.x;
      this.pointer.y = pt.y;
      this.pointer.down = true;
      this.pointer.inside = true;
      this.audio.ensure();
      this.handlePointerDown(pt);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const pt = getPt(e);
      this.pointer.x = pt.x;
      this.pointer.y = pt.y;
      this.pointer.inside = true;
      this.handlePointerMove(pt);
    });

    const endDrag = () => {
      this.pointer.down = false;
      if (this.draggingLift) {
        this.draggingLift = false;
        if (this.dragMoved) {
          this.setLifted(this.lift >= 0.38);
        }
      }
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
  }

  hitRect(pt, rect, pad = 0) {
    if (!rect) return false;
    return (
      pt.x >= rect.x - pad &&
      pt.x <= rect.x + rect.w + pad &&
      pt.y >= rect.y - pad &&
      pt.y <= rect.y + rect.h + pad
    );
  }

  handlePointerDown(pt) {
    // Left / right delicate studio edge arrows work across all 6 acts!
    if (this.prevEdgeZone && this.hitRect(pt, this.prevEdgeZone, 10)) {
      this.goToPlate(this.plateIdx - 1);
      return;
    }
    if (this.nextEdgeZone && this.hitRect(pt, this.nextEdgeZone, 10)) {
      this.goToPlate(this.plateIdx + 1);
      return;
    }

    // ACT VI: Backlit Palm House Conservatory
    if (this.plateIdx === 5) {
      if (this.hitRect(pt, this.dayRect, 4)) {
        this.audio.glassChime(2);
        this.onOpenDay();
        return;
      }
      if (this.consRsvpZone && this.hitRect(pt, this.consRsvpZone, 6)) {
        this.audio.glassChime(5);
        this.onOpenRsvp();
        return;
      }
      for (const pos of this.bloomPositions) {
        const bx = pos.x + this.panX * 0.14;
        if (Math.abs(pt.x - bx) <= 44 * pos.scale && Math.abs(pt.y - pos.y) <= 56 * pos.scale) {
          this.audio.glassChime(4);
          this.onOpenBloom(pos.bloom);
          return;
        }
      }
      return;
    }

    // PLATES I–V: Translucent Folio
    // 1. Living curled corner -> real 3D page flip!
    if (this.lift < 0.25 && this.cornerZone && this.hitRect(pt, this.cornerZone, 14)) {
      this.toggleFlip();
      return;
    }

    // 2. Glowing morning-window lift halo above sheet -> lift up to the light!
    if (this.lift < 0.3 && this.liftHaloZone && this.hitRect(pt, this.liftHaloZone, 10)) {
      this.setLifted(true);
      return;
    }

    // 3. Contact-sheet multi-page switcher (for couples with >6 pre-wedding photos!)
    if (this.plateIdx === 3 && this.sheetPagerZone && this.hitRect(pt, this.sheetPagerZone, 8)) {
      this.cycleContactSheetPage();
      return;
    }

    // 4. Bottom quiet editorial links (Next Plate / Lower / Flip in light)
    if (this.nextCueZone && this.hitRect(pt, this.nextCueZone, 8)) {
      this.goToPlate(this.plateIdx + 1);
      return;
    }
    if (this.lift > 0.55) {
      if (this.lowerLinkZone && this.hitRect(pt, this.lowerLinkZone, 8)) {
        this.setLifted(false);
        return;
      }
      if (this.flipLinkZone && this.hitRect(pt, this.flipLinkZone, 8)) {
        this.toggleFlip();
        return;
      }
    }

    // 5. Clicking any 35mm photo frame on Plate IV (Contact Sheet) opens the Full-Screen Lightbox!
    if (this.plateIdx === 3 && (this.flip < 0.4 || this.lift > 0.55)) {
      for (const cz of this.contactZones) {
        if (this.hitRect(pt, cz, 2)) {
          this.audio.glassChime(3);
          this.onOpenLightbox(this.cfg.gallery || [], cz.globalIdx);
          return;
        }
      }
    }

    // 6. Drag upward directly on the broadsheet to lift it into the sunlit conservatory window!
    const r = this.getSheetRect();
    if (this.hitRect(pt, r, 6)) {
      this.draggingLift = true;
      this.dragStartY = pt.y;
      this.dragStartLift = this.lift;
      this.dragMoved = false;
    }
  }

  handlePointerMove(pt) {
    const nx = (pt.x / Math.max(1, this.w)) * 2 - 1;
    const ny = (pt.y / Math.max(1, this.h)) * 2 - 1;

    if (this.plateIdx === 5) {
      this.panX += (-nx * 30 - this.panX) * 0.08;
      this.updateCursor(pt);
      return;
    }

    this.tiltX += (nx - this.tiltX) * 0.1;
    this.tiltY += (ny - this.tiltY) * 0.1;

    if (this.draggingLift) {
      const dy = this.dragStartY - pt.y;
      if (Math.abs(dy) > 8) this.dragMoved = true;
      if (this.dragMoved) {
        this.lift = Math.max(0, Math.min(1, this.dragStartLift + dy / Math.max(140, this.h * 0.26)));
        this.liftTarget = this.lift;
        if (this.lift > 0.42 && this.flipTarget >= 0.5) this.flipTarget = 0;
        if (this.lift > 0.72 && !this.seenLiftOnPlate.has(this.plateIdx)) {
          this.seenLiftOnPlate.add(this.plateIdx);
          this.audio.reunionChord();
          const r = this.getSheetRect();
          this.spawnSparks(r.x + r.w * 0.5, r.y + r.h * 0.48, 22, '#ffe8ae');
          this.notifyState();
        }
      }
    }

    this.updateCursor(pt);
  }

  updateCursor(pt) {
    let cursor = 'default';

    if (
      (this.prevEdgeZone && this.hitRect(pt, this.prevEdgeZone, 10)) ||
      (this.nextEdgeZone && this.hitRect(pt, this.nextEdgeZone, 10))
    ) {
      this.canvas.style.cursor = 'pointer';
      return;
    }

    if (this.plateIdx === 5) {
      let hovId = null;
      for (const pos of this.bloomPositions) {
        const bx = pos.x + this.panX * 0.14;
        if (Math.abs(pt.x - bx) <= 44 * pos.scale && Math.abs(pt.y - pos.y) <= 56 * pos.scale) {
          hovId = pos.bloom.id;
          cursor = 'pointer';
          break;
        }
      }
      this.hoveredBloomId = hovId;
      if (this.hitRect(pt, this.dayRect, 4) || this.hitRect(pt, this.consRsvpZone, 6)) cursor = 'pointer';
      this.canvas.style.cursor = cursor;
      return;
    }

    this.curlHover = Boolean(this.lift < 0.25 && this.cornerZone && this.hitRect(pt, this.cornerZone, 18));
    if (
      this.curlHover ||
      (this.lift < 0.3 && this.liftHaloZone && this.hitRect(pt, this.liftHaloZone, 10)) ||
      (this.nextCueZone && this.hitRect(pt, this.nextCueZone, 8)) ||
      (this.lift > 0.55 && this.lowerLinkZone && this.hitRect(pt, this.lowerLinkZone, 8)) ||
      (this.lift > 0.55 && this.flipLinkZone && this.hitRect(pt, this.flipLinkZone, 8)) ||
      (this.plateIdx === 3 && this.sheetPagerZone && this.hitRect(pt, this.sheetPagerZone, 8))
    ) {
      cursor = 'pointer';
    } else if (
      this.plateIdx === 3 &&
      (this.flip < 0.4 || this.lift > 0.55) &&
      this.contactZones.some((cz) => this.hitRect(pt, cz, 2))
    ) {
      cursor = 'zoom-in';
    } else if (this.hitRect(pt, this.getSheetRect(), 6)) {
      cursor = this.draggingLift ? 'grabbing' : 'grab';
    }
    this.canvas.style.cursor = cursor;
  }

  loop(now) {
    const dt = Math.min(0.05, (now - this.lastTime) * 0.001);
    this.lastTime = now;
    this.t += dt;
    this.update(dt);
    this.draw();
    requestAnimationFrame(this.loop);
  }

  update(dt) {
    // Smooth horizontal archival folio plate slide
    if (Math.abs(this.slideX) > 0.4) {
      this.slideX *= Math.exp(-dt * 10);
    } else {
      this.slideX = 0;
    }

    const flipDiff = this.flipTarget - this.flip;
    if (Math.abs(flipDiff) > 0.001) this.flip += flipDiff * Math.min(1, dt * 8.5);
    else this.flip = this.flipTarget;

    if (!this.draggingLift) {
      const liftDiff = this.liftTarget - this.lift;
      if (Math.abs(liftDiff) > 0.001) this.lift += liftDiff * Math.min(1, dt * 5.2);
      else this.lift = this.liftTarget;
    }

    // Organic living breeze + cursor-proximity animation for the curled page corner!
    const breeze = this.reduced ? 0.34 : 0.28 + 0.17 * Math.pow(0.5 + 0.5 * Math.sin(this.t * 1.9), 2);
    let prox = 0;
    if (this.cornerZone && this.pointer.inside && this.lift < 0.25 && this.plateIdx < 5) {
      const dist = Math.hypot(
        this.pointer.x - (this.cornerZone.x + this.cornerZone.w * 0.5),
        this.pointer.y - (this.cornerZone.y + this.cornerZone.h * 0.5)
      );
      prox = Math.max(0, 1 - dist / 145) * 0.65;
    }
    const targetCurl = this.curlHover ? 1.0 : Math.min(0.94, breeze + prox);
    this.curlAmt += (targetCurl - this.curlAmt) * Math.min(1, dt * 8);

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy -= 12 * dt;
      sp.life -= dt * 0.9;
      if (sp.life <= 0) this.sparks.splice(i, 1);
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);

    this.prevEdgeZone = null;
    this.nextEdgeZone = null;
    this.consRsvpZone = null;

    if (this.plateIdx === 5) {
      const { dayRect } = drawConservatoryFinale(ctx, this.w, this.h, {
        cfg: this.cfg,
        images: this.images,
        bloomPositions: this.bloomPositions,
        hoveredId: this.hoveredBloomId,
        panX: this.panX,
        t: this.t,
        reduced: this.reduced,
        pointer: this.pointer
      });
      this.dayRect = dayRect;
      this.drawConservatoryBareControls(ctx);
    } else {
      this.drawMorningWindowBackdrop(ctx);
      this.drawActivePlate(ctx);
      this.drawFolioEdgeNav(ctx);
    }

    for (const sp of this.sparks) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, sp.life);
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r * sp.life, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  /** Studio Pine Table -> Sunlit Victorian Botanical Conservatory Window Backdrop */
  drawMorningWindowBackdrop(ctx) {
    const w = this.w, h = this.h, l = this.lift;

    const desk = ctx.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    desk.addColorStop(0, '#182422');
    desk.addColorStop(0.65, '#111a18');
    desk.addColorStop(1, '#0a100f');
    ctx.fillStyle = desk;
    ctx.fillRect(0, 0, w, h);

    // Subtle slanting shaft of warm morning window light beckoning from upper edge
    const topGlow = ctx.createRadialGradient(w * 0.5, 0, 12, w * 0.5, 0, Math.max(w * 0.52, 260));
    topGlow.addColorStop(0, `rgba(255, 232, 174, ${(0.28 + l * 0.2).toFixed(2)})`);
    topGlow.addColorStop(0.6, `rgba(232, 194, 126, ${(0.08 + l * 0.1).toFixed(2)})`);
    topGlow.addColorStop(1, 'rgba(232, 194, 126, 0)');
    ctx.fillStyle = topGlow;
    ctx.fillRect(0, 0, w, h * 0.45);

    if (l > 0.01) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, l * 1.1);

      const sunX = w * 0.5 - this.tiltX * 48;
      const sunY = h * 0.44 - this.tiltY * 26;
      const winBg = ctx.createRadialGradient(sunX, sunY, 24, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
      winBg.addColorStop(0, '#fff7dc');
      winBg.addColorStop(0.28, '#f0d396');
      winBg.addColorStop(0.62, '#698a79');
      winBg.addColorStop(1, '#1e352f');
      ctx.fillStyle = winBg;
      ctx.fillRect(0, 0, w, h);

      // Soft arched Victorian conservatory mullions behind the lifted sheet
      ctx.strokeStyle = 'rgba(24, 42, 37, 0.22)';
      ctx.lineWidth = 3;
      const panStep = Math.max(120, w / 6);
      for (let gx = panStep * 0.5; gx < w; gx += panStep) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
      }
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.24); ctx.quadraticCurveTo(w * 0.5, h * 0.12, w, h * 0.24);
      ctx.moveTo(0, h * 0.62); ctx.lineTo(w, h * 0.62);
      ctx.stroke();

      this.drawWindowFoliageShadow(ctx, -20, h * 0.88, 1, l);
      this.drawWindowFoliageShadow(ctx, w + 20, h * 0.88, -1, l);

      if (!this.reduced) {
        ctx.fillStyle = 'rgba(255, 250, 224, 0.52)';
        for (let i = 0; i < 24; i++) {
          const mx = ((i * 79.3 + this.t * (5 + (i % 4))) % w);
          const my = ((i * 47.1 - this.t * (3.5 + (i % 3)) + h * 10) % h);
          ctx.beginPath(); ctx.arc(mx, my, 1 + (i % 3) * 0.6, 0, TAU); ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  drawWindowFoliageShadow(ctx, ox, oy, dir, l) {
    ctx.save();
    ctx.translate(ox, oy + (1 - l) * 70);
    ctx.scale(dir, 1);
    ctx.fillStyle = 'rgba(18, 36, 30, 0.34)';
    [
      { ang: -1.1, len: 290 },
      { ang: -0.72, len: 330 },
      { ang: -0.35, len: 250 }
    ].forEach((f, idx) => {
      const sway = this.reduced ? 0 : Math.sin(this.t * 0.85 + idx * 1.2) * 0.03;
      ctx.save();
      ctx.rotate(f.ang + sway);
      for (let k = 2; k <= 10; k++) {
        const frac = k / 11;
        const blade = (1 - Math.abs(frac - 0.5) * 1.3) * 42;
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(f.len * frac, s * blade * 0.45, 5, Math.max(10, blade * 0.58), s * 0.45, 0, TAU);
          ctx.fill();
        }
      }
      ctx.restore();
    });
    ctx.restore();
  }

  drawActivePlate(ctx) {
    this.ensurePlateCache();
    const r = this.getSheetRect();
    const m = getBroadsheetMetrics(r.w, r.h);
    const l = this.lift;

    const angle = this.flip * Math.PI;
    const rawCos = Math.cos(angle);
    const showFront = rawCos >= 0;
    const scaleX = Math.max(0.02, Math.abs(rawCos));
    const skewLift = Math.sin(angle) * 14;

    const cx = r.x + r.w * 0.5;
    const cy = r.y + r.h * 0.5 - skewLift;

    // Subtle stacked edge of remaining archival vellum folio sheets beneath the active plate on the desk!
    if (l < 0.25) {
      ctx.save();
      ctx.globalAlpha = 1 - l * 4;
      ctx.fillStyle = '#cfc7b5';
      ctx.fillRect(r.x + 5, r.y + 5, r.w, r.h);
      ctx.fillStyle = '#ddd6c6';
      ctx.fillRect(r.x + 2.5, r.y + 2.5, r.w, r.h);
      ctx.restore();
    }

    if (l > 0.08) {
      ctx.save();
      const aura = ctx.createRadialGradient(cx, cy, r.w * 0.25, cx, cy, Math.max(r.w, r.h) * 0.8);
      aura.addColorStop(0, `rgba(255, 240, 184, ${(0.56 * l).toFixed(2)})`);
      aura.addColorStop(1, 'rgba(255, 224, 148, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(r.w, r.h) * 0.8, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scaleX, 1);

    ctx.shadowColor = l > 0.5 ? 'rgba(18, 32, 26, 0.24)' : 'rgba(2, 6, 5, 0.62)';
    ctx.shadowBlur = l > 0.5 ? 24 : 44;
    ctx.shadowOffsetY = l > 0.5 ? 10 : 18;

    const primarySheet = showFront ? this.frontCanvas : this.backCanvas;
    const reverseSheet = showFront ? this.backCanvas : this.frontCanvas;
    ctx.drawImage(primarySheet, -r.w * 0.5, -r.h * 0.5, r.w, r.h);
    ctx.shadowColor = 'transparent';

    if (this.plateIdx === 0) {
      // PLATE I: True optical mirror fusion of both Victorian Glasshouse half-arches!
      const ax = -r.w * 0.5 + m.artX;
      const ay = -r.h * 0.5 + m.artY;
      const otherArt = showFront ? this.backArtCanvas : this.frontArtCanvas;
      const selfArt = showFront ? this.frontArtCanvas : this.backArtCanvas;

      ctx.save();
      ctx.beginPath();
      ctx.rect(ax, ay, m.artW, m.artH);
      ctx.clip();

      if (l > 0.04) {
        ctx.globalAlpha = Math.min(1, l * 1.1);
        ctx.drawImage(selfArt, ax, ay, m.artW, m.artH);
      }

      const baseGhost = showFront ? 0.07 : 0.14;
      const bleedAlpha = baseGhost + l * (0.94 - baseGhost);

      ctx.save();
      ctx.translate(ax + m.artW * 0.5, ay);
      ctx.scale(-1, 1);
      ctx.globalCompositeOperation = l > 0.25 ? 'multiply' : 'source-over';
      ctx.globalAlpha = bleedAlpha * (l > 0.25 ? 0.86 : 1);
      ctx.drawImage(otherArt, -m.artW * 0.5, 0, m.artW, m.artH);

      if (l > 0.18) {
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = l * 0.62;
        ctx.drawImage(otherArt, -m.artW * 0.5, 0, m.artW, m.artH);
      }
      ctx.restore();

      if (l > 0.2) {
        const sunLocalX = ax + m.artW * (0.5 - this.tiltX * 0.14);
        const sunLocalY = ay + m.artH * (0.58 - this.tiltY * 0.1);
        const glow = ctx.createRadialGradient(sunLocalX, sunLocalY, 6, sunLocalX, sunLocalY, m.artW * 0.72);
        glow.addColorStop(0, `rgba(255, 248, 212, ${(0.4 * l).toFixed(2)})`);
        glow.addColorStop(0.5, `rgba(244, 210, 134, ${(0.2 * l).toFixed(2)})`);
        glow.addColorStop(1, 'rgba(244, 210, 134, 0)');
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = glow;
        ctx.fillRect(ax, ay, m.artW, m.artH);

        const touchX = ax + m.artW * 0.5;
        const touchY = ay + m.artH * 0.692;
        const pulse = this.reduced ? 1 : 0.88 + Math.sin(this.t * 3.1) * 0.12;
        const tg = ctx.createRadialGradient(touchX, touchY, 1, touchX, touchY, 32 * pulse * l);
        tg.addColorStop(0, `rgba(255, 254, 244, ${(0.94 * l).toFixed(2)})`);
        tg.addColorStop(0.4, `rgba(248, 220, 148, ${(0.6 * l).toFixed(2)})`);
        tg.addColorStop(1, 'rgba(248, 220, 148, 0)');
        ctx.fillStyle = tg;
        ctx.beginPath(); ctx.arc(touchX, touchY, 32 * pulse * l, 0, TAU); ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
      }

      ctx.save();
      if (showFront) {
        drawFrontTitle(ctx, { artX: ax, artY: ay, artW: m.artW, artH: m.artH }, {
          cfg: this.cfg,
          guestName: this.guestName,
          backlit: l > 0.25
        });
      } else {
        ctx.translate(ax + m.artW * 0.5, ay);
        ctx.scale(-1, 1);
        ctx.globalAlpha = 0.14 + l * 0.45;
        drawFrontTitle(ctx, { artX: -m.artW * 0.5, artY: 0, artW: m.artW, artH: m.artH }, {
          cfg: this.cfg,
          guestName: this.guestName,
          backlit: l > 0.25
        });
      }
      ctx.restore();
      ctx.restore();

      if (l > 0.45) {
        const footAlpha = Math.min(1, (l - 0.45) / 0.4);
        ctx.save();
        ctx.translate(-r.w * 0.5, -r.h * 0.5);
        drawBacklitWatermarkFooter(ctx, m, r.w, this.cfg, footAlpha);
        ctx.restore();
      }
    } else {
      // PLATES II–V: Warm backlit translucent fusion blending flat cotton rag -> full glowing Kodak Portra light-table!
      if (l > 0.04) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, Math.pow(l, 0.85));
        ctx.drawImage(this.fusionCanvas, -r.w * 0.5, -r.h * 0.5, r.w, r.h);

        // Moving golden sun-glow passing softly behind the translucent cotton sheet!
        const sg = ctx.createRadialGradient(
          -this.tiltX * r.w * 0.18,
          -this.tiltY * r.h * 0.14,
          12,
          0,
          0,
          r.w * 0.72
        );
        sg.addColorStop(0, `rgba(255, 250, 224, ${(0.22 * l).toFixed(2)})`);
        sg.addColorStop(1, 'rgba(255, 232, 168, 0)');
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = sg;
        ctx.fillRect(-r.w * 0.5, -r.h * 0.5, r.w, r.h);
        ctx.restore();
      }
    }

    // LIVING, BREATHING CURVED 3D PAGE-CURL CORNER ON EVERY PLATE!
    this.cornerZone = null;
    if (l < 0.25 && Math.abs(rawCos) > 0.88) {
      const sz = 28 + this.curlAmt * 38;
      const ex = r.w * 0.5;
      const ey = r.h * 0.5;
      this.cornerZone = { x: cx + ex - sz - 10, y: cy + ey - sz - 10, w: sz + 22, h: sz + 22 };
      this.drawAnimatedPageCurl(ctx, ex, ey, sz, r.w, r.h, reverseSheet, showFront);
    }

    if (scaleX < 0.98) {
      ctx.fillStyle = `rgba(10, 18, 16, ${((1 - scaleX) * 0.34).toFixed(2)})`;
      ctx.fillRect(-r.w * 0.5, -r.h * 0.5, r.w, r.h);
    }
    ctx.restore();

    // Register clickable 35mm lightbox zones on Plate IV (Contact Sheet)
    this.contactZones = [];
    if (this.plateIdx === 3 && Math.abs(rawCos) > 0.88) {
      const gallery = this.cfg.gallery || [];
      const sliceLen = Math.min(6, Math.max(0, gallery.length - this.sheetPage * 6));
      const grid = getContactSheetGrid(m, r.w, r.h, sliceLen);
      grid.frames.forEach((fr) => {
        this.contactZones.push({
          x: r.x + fr.x,
          y: r.y + fr.y,
          w: fr.w,
          h: fr.h,
          globalIdx: this.sheetPage * 6 + fr.localIdx
        });
      });
    }

    if (l > 0.18) this.drawHoldingHands(ctx, r, l);
    this.drawDiegeticCues(ctx, r, showFront, l);
  }

  /** Authentic animated curved 3D page-curl revealing a real clipped peek of the opposite face */
  drawAnimatedPageCurl(ctx, ex, ey, sz, w, h, reverseSheet, showFront) {
    ctx.save();
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(ex - sz, ey);
    ctx.lineTo(ex, ey);
    ctx.lineTo(ex, ey - sz);
    ctx.closePath();
    ctx.clip();

    ctx.fillStyle = '#15201e';
    ctx.fillRect(ex - sz - 2, ey - sz - 2, sz + 4, sz + 4);
    ctx.globalAlpha = 0.86;
    ctx.drawImage(reverseSheet, -w * 0.5, -h * 0.5, w, h);

    const sh = ctx.createLinearGradient(ex - sz * 0.55, ey - sz * 0.55, ex, ey);
    sh.addColorStop(0, 'rgba(10, 18, 16, 0.55)');
    sh.addColorStop(0.55, 'rgba(10, 18, 16, 0.18)');
    sh.addColorStop(1, 'rgba(10, 18, 16, 0)');
    ctx.fillStyle = sh;
    ctx.fillRect(ex - sz, ey - sz, sz, sz);
    ctx.restore();

    const tipX = ex - sz * 0.82;
    const tipY = ey - sz * 0.82;

    ctx.save();
    ctx.shadowColor = 'rgba(12, 22, 18, 0.34)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetX = -5;
    ctx.shadowOffsetY = -5;

    const flapGrad = ctx.createLinearGradient(tipX, tipY, ex - sz * 0.15, ey - sz * 0.15);
    flapGrad.addColorStop(0, showFront ? '#efe8da' : '#f4efe3');
    flapGrad.addColorStop(0.45, '#fffdf7');
    flapGrad.addColorStop(0.82, '#d5ccb8');
    flapGrad.addColorStop(1, '#b9af9b');
    ctx.fillStyle = flapGrad;

    ctx.beginPath();
    ctx.moveTo(ex - sz, ey);
    ctx.quadraticCurveTo(ex - sz * 0.94, ey - sz * 0.42, tipX, tipY);
    ctx.quadraticCurveTo(ex - sz * 0.42, ey - sz * 0.94, ex, ey - sz);
    ctx.quadraticCurveTo(ex - sz * 0.42, ey - sz * 0.42, ex - sz, ey);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = 'rgba(255, 253, 245, 0.88)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ex - sz, ey);
    ctx.quadraticCurveTo(ex - sz * 0.42, ey - sz * 0.42, ex, ey - sz);
    ctx.stroke();

    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = this.curlHover ? 'rgba(255, 244, 214, 0.96)' : 'rgba(232, 224, 200, 0.64)';
    ctx.font = 'italic 400 13.5px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(showFront ? 'turn over ↻' : 'front side ↻', ex + 2, ey + 22);
    ctx.restore();
  }

  /** Delicate edge previous/next plate chevrons flanking the sheet cleanly (never overlapping #folio-spine!) */
  drawFolioEdgeNav(ctx) {
    const mobile = this.w < 680;
    const r = this.getSheetRect();
    const cy = r.y + r.h * 0.5;
    const lx = mobile ? 12 : Math.max(76, r.x - 48);
    const rx = mobile ? this.w - 12 : Math.min(this.w - 34, r.x + r.w + 48);

    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.font = '300 30px "Cormorant Garamond", Georgia, serif';

    if (this.plateIdx > 0) {
      this.prevEdgeZone = { x: lx - 14, y: cy - 28, w: 38, h: 56 };
      const hov = this.hitRect(this.pointer, this.prevEdgeZone, 8);
      ctx.textAlign = 'center';
      ctx.fillStyle = hov ? '#fff7dc' : 'rgba(255, 248, 232, 0.58)';
      ctx.fillText('‹', lx, cy);
    }

    if (this.plateIdx < 5) {
      this.nextEdgeZone = { x: rx - 24, y: cy - 28, w: 38, h: 56 };
      const hov = this.hitRect(this.pointer, this.nextEdgeZone, 8);
      ctx.textAlign = 'center';
      ctx.fillStyle = hov ? '#fff7dc' : 'rgba(255, 248, 232, 0.66)';
      ctx.fillText('›', rx, cy);
    }
    ctx.restore();
  }

  /** Whisper-quiet bare editorial cues (NO developer button boxes!) */
  drawDiegeticCues(ctx, r, showFront, l) {
    const cx = this.w * 0.5;
    this.liftHaloZone = null;
    this.nextCueZone = null;
    this.lowerLinkZone = null;
    this.flipLinkZone = null;
    this.sheetPagerZone = null;

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (l < 0.35) {
      const hy = Math.max(66, r.y - 24);
      const compact = this.w < 560;
      const liftPrompts = [
        '↑  Hold up to the morning light to unite both arches',
        '↑  Hold up to the light to see Kenji & Freya side by side',
        '↑  Hold up to the light to develop their October 14 frame',
        '↑  Hold the contact sheet to the light for glowing 35mm color',
        '↑  Hold up to the light to illuminate the Palm House invitation'
      ];
      const text = compact ? '↑  Hold up to the morning light' : liftPrompts[this.plateIdx];

      ctx.font = `italic 400 ${compact ? 14 : 15.5}px "Cormorant Garamond", Georgia, serif`;
      const tw = ctx.measureText(text).width + 28;
      this.liftHaloZone = { x: cx - tw * 0.5, y: hy - 15, w: tw, h: 30 };
      const hov = this.hitRect(this.pointer, this.liftHaloZone, 6);

      const pulse = this.reduced ? 0.7 : 0.55 + 0.3 * Math.sin(this.t * 2.4);
      ctx.fillStyle = hov ? '#fff7dc' : `rgba(255, 236, 186, ${(0.74 + pulse * 0.22).toFixed(2)})`;
      ctx.fillText(text, cx, hy);

      ctx.strokeStyle = hov ? 'rgba(255, 240, 194, 0.85)' : `rgba(242, 200, 121, ${(0.32 + pulse * 0.26).toFixed(2)})`;
      ctx.lineWidth = 0.85;
      ctx.beginPath(); ctx.moveTo(cx - tw * 0.38, hy + 11); ctx.lineTo(cx + tw * 0.38, hy + 11); ctx.stroke();

      // Contact-sheet multi-page switcher when gallery has >6 photos!
      const sy = this.h - 24;
      const totalPages = Math.max(1, Math.ceil((this.cfg.gallery || []).length / 6));
      if (this.plateIdx === 3 && totalPages > 1) {
        const pTxt = `CONTACT SHEET ${this.sheetPage + 1} / ${totalPages}  ·  NEXT SHEET ↻`;
        ctx.font = '500 9.5px "Space Grotesk", sans-serif';
        const pw = ctx.measureText(pTxt).width + 24;
        this.sheetPagerZone = { x: cx - pw * 0.5, y: sy - 14, w: pw, h: 28 };
        ctx.fillStyle = this.hitRect(this.pointer, this.sheetPagerZone, 4) ? '#fff7dc' : 'rgba(242, 208, 134, 0.86)';
        ctx.fillText(pTxt, cx, sy);
      } else {
        const nextLabel = this.plateIdx < 4
          ? `NEXT PLATE · ${PLATE_NAMES[this.plateIdx + 1].toUpperCase()}  →`
          : 'OPEN THE BACKLIT KEEPSAKE TABLE  →';
        ctx.font = '400 9.8px "Space Grotesk", sans-serif';
        const nw = ctx.measureText(nextLabel).width + 24;
        this.nextCueZone = { x: cx - nw * 0.5, y: sy - 14, w: nw, h: 28 };
        ctx.fillStyle = this.hitRect(this.pointer, this.nextCueZone, 4) ? '#fff7dc' : 'rgba(232, 224, 202, 0.58)';
        ctx.fillText(nextLabel, cx, sy);
      }
    } else if (l > 0.55) {
      const a = Math.min(1, (l - 0.55) / 0.35);
      ctx.globalAlpha = a;
      const sy = this.h - 26;
      const edgePad = this.w < 560 ? 16 : 36;

      // Primary bare next-plate / keepsake-table progression link centered below lifted sheet
      const nextText = this.plateIdx < 4
        ? `NEXT PLATE · ${PLATE_NAMES[this.plateIdx + 1].toUpperCase()}  →`
        : 'OPEN THE BACKLIT KEEPSAKE TABLE  →';
      ctx.font = '500 10.2px "Space Grotesk", sans-serif';
      const nw = ctx.measureText(nextText).width + 28;
      this.nextCueZone = { x: cx - nw * 0.5, y: sy - 15, w: nw, h: 30 };
      const nHov = this.hitRect(this.pointer, this.nextCueZone, 6);
      ctx.fillStyle = nHov ? '#fffdf6' : '#fff4d6';
      ctx.fillText(nextText, cx, sy);
      ctx.strokeStyle = nHov ? '#fffdf6' : 'rgba(255, 244, 214, 0.55)';
      ctx.lineWidth = 0.85;
      ctx.beginPath(); ctx.moveTo(cx - nw * 0.42, sy + 10); ctx.lineTo(cx + nw * 0.42, sy + 10); ctx.stroke();

      // Quiet bare lower/pager text links at corners (zero boxes!)
      ctx.font = '400 9.8px "Space Grotesk", sans-serif';
      ctx.textAlign = 'left';
      const lowTxt = '↓ LOWER';
      const lw = ctx.measureText(lowTxt).width + 12;
      this.lowerLinkZone = { x: edgePad - 6, y: sy - 14, w: lw, h: 28 };
      ctx.fillStyle = this.hitRect(this.pointer, this.lowerLinkZone, 4) ? '#fffdf6' : 'rgba(255, 248, 232, 0.72)';
      ctx.fillText(lowTxt, edgePad, sy);

      ctx.textAlign = 'right';
      const totalPages = Math.max(1, Math.ceil((this.cfg.gallery || []).length / 6));
      if (this.plateIdx === 3 && totalPages > 1) {
        const pTxt = `SHEET ${this.sheetPage + 1}/${totalPages} ↻`;
        const pw = ctx.measureText(pTxt).width + 14;
        this.sheetPagerZone = { x: this.w - edgePad - pw + 6, y: sy - 14, w: pw, h: 28 };
        ctx.fillStyle = this.hitRect(this.pointer, this.sheetPagerZone, 4) ? '#fffdf6' : '#ffebc0';
        ctx.fillText(pTxt, this.w - edgePad, sy);
      } else {
        const flTxt = showFront ? '↻ TURN OVER' : '↻ FRONT';
        const fw = ctx.measureText(flTxt).width + 12;
        this.flipLinkZone = { x: this.w - edgePad - fw + 6, y: sy - 14, w: fw, h: 28 };
        ctx.fillStyle = this.hitRect(this.pointer, this.flipLinkZone, 4) ? '#fffdf6' : 'rgba(255, 248, 232, 0.72)';
        ctx.fillText(flTxt, this.w - edgePad, sy);
      }
    }
    ctx.restore();
  }

  /** Minimal whisper-clean bottom links on Act VI Conservatory Finale */
  drawConservatoryBareControls(ctx) {
    const sy = this.h - 26;
    const pad = this.w < 560 ? 16 : 36;
    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.font = '400 10px "Space Grotesk", sans-serif';

    ctx.textAlign = 'left';
    const backTxt = '← BACK TO FOLIO';
    const bw = ctx.measureText(backTxt).width + 14;
    this.prevEdgeZone = { x: pad - 6, y: sy - 14, w: bw, h: 28 };
    ctx.fillStyle = this.hitRect(this.pointer, this.prevEdgeZone, 4) ? '#fffdf6' : 'rgba(255, 248, 232, 0.78)';
    ctx.fillText(backTxt, pad, sy);

    ctx.textAlign = 'right';
    const rsvpTxt = 'PRESS YOUR VELLUM CARD · RSVP  →';
    ctx.font = '500 10.5px "Space Grotesk", sans-serif';
    const rw = ctx.measureText(rsvpTxt).width + 16;
    this.consRsvpZone = { x: this.w - pad - rw + 6, y: sy - 15, w: rw, h: 30 };
    const hov = this.hitRect(this.pointer, this.consRsvpZone, 6);
    ctx.fillStyle = hov ? '#fffdf6' : '#ffe6ae';
    ctx.fillText(rsvpTxt, this.w - pad, sy);
    ctx.strokeStyle = hov ? '#fffdf6' : 'rgba(242, 200, 121, 0.58)';
    ctx.lineWidth = 0.85;
    ctx.beginPath(); ctx.moveTo(this.w - pad - rw + 14, sy + 10); ctx.lineTo(this.w - pad, sy + 10); ctx.stroke();
    ctx.restore();
  }

  drawHoldingHands(ctx, r, l) {
    const a = Math.min(1, (l - 0.18) / 0.55) * 0.88;
    const gripY = r.y + r.h * 0.72;
    const riseOff = (1 - l) * 85;
    const toBottom = Math.max(240, this.h - gripY + 80);
    const mobile = this.w < 500;
    const reachIn = mobile ? 8 : 13;

    ctx.save();
    ctx.globalAlpha = a;
    for (const dir of [-1, 1]) {
      const edgeX = dir < 0 ? r.x : r.x + r.w;
      ctx.save();
      ctx.translate(edgeX, gripY + riseOff);
      ctx.scale(dir < 0 ? 1 : -1, 1);

      const g = ctx.createLinearGradient(-46, 0, reachIn, 40);
      g.addColorStop(0, '#13201c');
      g.addColorStop(0.75, '#1d2d28');
      g.addColorStop(1, '#2c3d36');
      ctx.fillStyle = g;

      ctx.beginPath();
      ctx.moveTo(-18, 22);
      ctx.quadraticCurveTo(-34, 78, -86, toBottom);
      ctx.lineTo(-34, toBottom);
      ctx.quadraticCurveTo(-6, 92, 5, 36);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-18, 24);
      ctx.quadraticCurveTo(-22, -6, -8, -22);
      ctx.quadraticCurveTo(0, -28, 7, -18);
      ctx.quadraticCurveTo(reachIn, -10, reachIn - 1, 2);
      ctx.quadraticCurveTo(reachIn - 3, 24, 4, 38);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 240, 188, 0.45)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-4, -22);
      ctx.quadraticCurveTo(7, -18, reachIn - 1, 0);
      ctx.quadraticCurveTo(reachIn - 3, 18, 5, 34);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
}
