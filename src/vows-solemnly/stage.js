/**
 * SolemnlyStage — Fullscreen 100% Edge-to-Edge Cinema & MinaLima Interactive Wizarding Stage
 * for No. 08 · Solemnly (Theodore Alcott & Beatrice Vance).
 *
 * Five richly detailed fullscreen chapters + organic diegetic relics:
 *   0 · The Marauder's Map — Fullscreen aged folded rag parchment + MinaLima architectural etching
 *       + fractal capillary iron-gall ink bleed + Polyjuice Theo<->Bea flaps + Room of Requirement door
 *   1 · The Forbidden Forest & Deluminator — Fullscreen misty forest cinema plate + 5 interactive
 *       path lanterns + dynamic darkness veil + keyed sterling-silver Deluminator + Silver Stag Patronus
 *   2 · The Pensieve — Fullscreen Headmaster's memory cabinet + rune-carved stone basin + live
 *       46-strand swirling liquid-silver & ink-in-water vortex + 8 real 35mm pre-wedding portraits
 *   3 · The Sorting Ceremony — Fullscreen candlelit Gothic dais + keyed photorealistic Sorting Hat
 *       on oak stool + 4 towering animated woven Hogwarts House banners flanking the stone pillars
 *   4 · The Great Hall — Enchanted floating-candle vaulted ceiling over a fullscreen hand-tinted
 *       4-House architectural banquet floorplan where guest footsteps stroll inside their own House Pavilion!
 */
import {
  HOUSE_PALETTES,
  drawDeathlyHallows,
  drawHouseCrest,
  drawHorcruxRelic,
  drawGoldenSnitch,
  drawMarauderFootsteps,
  drawDeluminator,
  drawSortingHat,
  drawPolyjuiceVial,
  drawSilverStagPatronus
} from './relics.js';
import {
  buildParchmentCanvas,
  buildCastleMapLayer,
  buildGreatHallMapLayer,
  buildInkBleedPath,
  drawCapillaryInkRim,
  drawInvisibilityCloakVeil,
  drawCornerCloakHem,
  drawFoldedRibbon
} from './map-art.js';
import {
  keyBlackBackdropSprite,
  drawSwayingHouseBanner,
  PensieveInkVortex,
  drawRoomEmblem
} from './scene-fx.js';

const TAU = Math.PI * 2;

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - clamp(t, 0, 1), 3);
}

function wrapLines(ctx, text, maxW, maxLines = 4) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(next).width <= maxW) {
      cur = next;
    } else {
      if (cur) lines.push(cur);
      cur = w;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  return lines;
}

function drawCoverImage(ctx, img, x, y, w, h, focusX = 0.5, focusY = 0.45) {
  if (!img || !img.complete || !img.naturalWidth) return false;
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  const ir = iw / ih;
  const tr = w / h;
  let sx = 0, sy = 0, sw = iw, sh = ih;
  if (ir > tr) {
    sw = ih * tr;
    sx = (iw - sw) * focusX;
  } else {
    sh = iw / tr;
    sy = (ih - sh) * focusY;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  return true;
}

export class SolemnlyStage {
  constructor(canvas, cfg, audio, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.cfg = cfg;
    this.audio = audio;
    this.cb = callbacks;

    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.chapter = 0;
    this.fade = 1;

    // Chapter I — Fullscreen Marauder's Map & Capillary Ink Bleed
    this.mapAwakened = false;
    this.mapReveal = 0;
    this.inkOrigin = { x: 0.5, y: 0.5 };
    this.coupleSteps = { theo: [], bea: [], tPhase: 0 };

    // Chapter II — Forbidden Forest & Keyed Photorealistic Deluminator
    this.lampsLit = [true, true, true, true, true];
    this.storedLights = 0;
    this.delumPulse = 0;
    this.lightStreams = [];
    this.orbReleased = false;
    this.orbProg = 0;
    this.courtyardWarmth = 0;

    // Chapter III — Headmaster's Memory Cabinet & Swirling Liquid-Ink Pensieve
    this.memoryIdx = 0;
    this.memoryPulse = 1;
    this.pensieveRipples = [];
    this.inkVortex = new PensieveInkVortex(48);

    // Chapter IV — Fullscreen Sorting Dais & Woven House Banners
    this.hatTalk = 0.35;
    this.sortedHouse = null;
    this.sortBurst = 0;

    // Chapter V — Enchanted Great Hall & Four Hand-Tinted House Banquet Pavilions
    this.footstepsData = [];
    this.walkers = [];
    this.pavilions = [];
    this.mischiefHidden = false;
    this.mischiefFade = 0;
    this.candles = Array.from({ length: 34 }, (_, i) => ({
      u: (i + 0.5) / 34 + ((i * 37) % 10 - 5) * 0.004,
      v: 0.045 + ((i * 53) % 100) * 0.0012,
      h: 18 + (i % 5) * 5.5,
      phase: i * 1.37
    }));

    // Subtle global diegetic relics & effects
    this.relicState = { horcruxes: [], snitch: false, hallows: false };
    this.cloakActive = false;
    this.patronusWave = 0;
    this.polyjuiceSide = 'both'; // 'both' | 'theo' | 'bea'
    this.polyjuiceWave = 0;
    this.polyjuiceColor = '#62d998';

    // Zipping Golden Snitch physics
    this.snitch = {
      x: this.w * 0.78,
      y: this.h * 0.19,
      vx: -90,
      vy: 26,
      nextDart: 3.4
    };

    // Wand-tip pointer & smooth parallax
    this.pointer = { x: this.w * 0.5, y: this.h * 0.5, active: false };
    this.parallax = { x: 0, y: 0 };
    this.sparks = [];
    this.hits = [];
    this.hoverKey = null;

    // Cached offscreen fullscreen art layers (rebuilt only on resize!)
    this.parchmentCanvas = null;
    this.castleMapCanvas = null;
    this.greatHallCanvas = null;

    // Preload 8 pre-wedding 35mm photographs + 5 cinema backdrop & hero artifact plates!
    this.photos = {};
    this.plates = {};
    this.keyedSprites = { hat: null, deluminator: null };
    this.preloadAssets();

    this.resize = this.resize.bind(this);
    this.onPointerMove = this.onPointerMove.bind(this);
    this.onPointerDown = this.onPointerDown.bind(this);
    this.onKeyDown = this.onKeyDown.bind(this);
    this.onKeyUp = this.onKeyUp.bind(this);
    this.onWheel = this.onWheel.bind(this);
    this.loop = this.loop.bind(this);

    this.wheelLock = 0;

    this.resize();
    window.addEventListener('resize', this.resize);
    window.addEventListener('pointermove', this.onPointerMove);
    canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('wheel', this.onWheel, { passive: true });

    this.lastTime = performance.now();
    this.t = 0;
    this.raf = requestAnimationFrame(this.loop);
  }

  preloadAssets() {
    for (const item of this.cfg.gallery || []) {
      const img = new Image();
      img.decoding = 'async';
      img.src = item.src;
      this.photos[item.src] = img;
    }

    const plateMap = {
      forest: './plates/forbidden-forest.jpg',
      pensieve: './plates/pensieve-cabinet.jpg',
      sorting: './plates/sorting-chamber.jpg',
      hat: './plates/sorting-hat.jpg',
      deluminator: './plates/deluminator.jpg'
    };

    for (const [key, src] of Object.entries(plateMap)) {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (key === 'hat') {
          this.keyedSprites.hat = keyBlackBackdropSprite(img, {
            maxDim: 680,
            threshold: 22,
            featherSpan: 28,
            bottomFadeFrac: 0.08
          });
        } else if (key === 'deluminator') {
          this.keyedSprites.deluminator = keyBlackBackdropSprite(img, {
            maxDim: 540,
            threshold: 24,
            featherSpan: 30,
            bottomFadeFrac: 0.14
          });
        }
      };
      img.src = src;
      this.plates[key] = img;
    }
  }

  rebuildOffscreenLayers() {
    this.parchmentCanvas = buildParchmentCanvas(this.w, this.h, this.dpr);
    this.castleMapCanvas = buildCastleMapLayer(this.w, this.h, this.dpr);
    const hallTopY = Math.round(this.h * (this.w < 780 ? 0.14 : 0.17));
    const built = buildGreatHallMapLayer(this.w, this.h, hallTopY, this.dpr);
    this.greatHallCanvas = built.canvas;
    this.pavilions = built.pavilions;
  }

  resize() {
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.canvas.style.width = `${this.w}px`;
    this.canvas.style.height = `${this.h}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.rebuildOffscreenLayers();
  }

  isLightChapter() {
    return this.chapter === 0;
  }

  setRelicState(st) {
    this.relicState = st;
  }

  setSortedHouse(houseId, celebrate = false) {
    this.sortedHouse = houseId;
    this.hatTalk = 1.0;
    if (celebrate && houseId) {
      this.sortBurst = 1.0;
      const pal = HOUSE_PALETTES[houseId] || HOUSE_PALETTES.gryffindor;
      this.spawnBurst(this.w * 0.5, this.h * 0.42, pal.accent, 34);
      this.spawnBurst(this.w * 0.5, this.h * 0.42, pal.primary, 24);
    }
  }

  pulseHatTalk() {
    this.hatTalk = 1.0;
    this.spawnBurst(this.w * 0.5, this.h * 0.42, '#f6d78c', 12);
  }

  toggleCloak() {
    this.cloakActive = !this.cloakActive;
    this.audio.softSpell(3);
    if (this.cb.onCloakChange) this.cb.onCloakChange(this.cloakActive);
    return this.cloakActive;
  }

  triggerPatronus() {
    this.patronusWave = 0.01;
    this.audio.patronusBurst();
    this.spawnBurst(this.w * 0.5, this.h * 0.5, '#d4ecff', 48);
  }

  setPolyjuiceSide(side = 'both', silent = false) {
    this.polyjuiceSide = side;
    this.polyjuiceWave = 0.01;
    this.polyjuiceColor = side === 'theo' ? '#62d998' : side === 'bea' ? '#f29852' : '#e4c26a';
    if (!silent) {
      this.audio.potionBubble(side);
      this.spawnBurst(this.w * 0.5, this.h * 0.62, this.polyjuiceColor, 26);
    }
    if (this.cb.onPolyjuiceChange) this.cb.onPolyjuiceChange(side);
  }

  cyclePolyjuiceSide() {
    const next = this.polyjuiceSide === 'theo' ? 'bea' : this.polyjuiceSide === 'bea' ? 'both' : 'theo';
    this.setPolyjuiceSide(next, false);
    return next;
  }

  setFootsteps(list) {
    this.footstepsData = Array.isArray(list) ? [...list] : [];
    this.buildHallWalkers();
  }

  addFootstep(rec) {
    this.footstepsData = [rec, ...this.footstepsData.filter((f) => f.id !== rec.id)];
    this.buildHallWalkers();
    this.mischiefHidden = false;
    this.goToChapter(4);
    this.audio.mapAwaken();
    this.spawnBurst(this.w * 0.5, this.h * 0.88, '#ffe29c', 28);
  }

  buildHallWalkers() {
    const countsByHouse = { gryffindor: 0, ravenclaw: 0, hufflepuff: 0, slytherin: 0 };
    this.walkers = this.footstepsData.slice(0, 16).map((wish, i) => {
      const hid = HOUSE_PALETTES[wish.house] ? wish.house : 'gryffindor';
      const slot = countsByHouse[hid]++;
      return {
        wish,
        house: hid,
        slot,
        phase: (i * 0.23 + slot * 0.37) % 1,
        speed: 0.036 + (i % 4) * 0.007,
        trail: [],
        foot: i % 2
      };
    });
  }

  goToChapter(idx) {
    const next = clamp(Math.round(idx), 0, (this.cfg.chapters || []).length - 1);
    if (next === this.chapter) return;
    this.chapter = next;
    this.fade = 0.14;
    this.hoverKey = null;
    this.audio.parchmentRustle();
    if (next === 2) this.inkVortex.triggerMemoryBloom();
    if (next === 3) this.hatTalk = 0.9;
    if (this.cb.onChapterChange) this.cb.onChapterChange(next, this.cfg.chapters[next]);
  }

  stepMemory(delta) {
    const total = Math.max(1, (this.cfg.gallery || []).length);
    this.memoryIdx = (this.memoryIdx + delta + total) % total;
    this.memoryPulse = 0.12;
    this.audio.pensieveDip(this.memoryIdx);
    this.pensieveRipples.push({ r: 10, alpha: 0.92 });
    this.inkVortex.triggerMemoryBloom();
  }

  jumpMemory(idx) {
    const total = Math.max(1, (this.cfg.gallery || []).length);
    this.memoryIdx = ((idx % total) + total) % total;
    this.memoryPulse = 0.12;
    this.audio.pensieveDip(this.memoryIdx);
    this.pensieveRipples.push({ r: 10, alpha: 0.92 });
    this.inkVortex.triggerMemoryBloom();
  }

  toggleMischiefManaged() {
    this.mischiefHidden = !this.mischiefHidden;
    if (this.mischiefHidden) this.audio.mischiefManaged();
    else this.audio.mapAwaken();
  }

  spawnBurst(x, y, color = '#ffe39b', count = 18) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * TAU;
      const sp = 28 + Math.random() * 115;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 0.7 + Math.random() * 0.6,
        maxLife: 1.2,
        r: 1.3 + Math.random() * 2.2,
        color
      });
    }
  }

  findHit(x, y) {
    for (let i = this.hits.length - 1; i >= 0; i--) {
      const h = this.hits[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  }

  onPointerMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const dx = x - this.pointer.x;
    const dy = y - this.pointer.y;
    this.pointer.x = x;
    this.pointer.y = y;
    this.pointer.active = true;

    if (e.pointerType !== 'touch' && Math.hypot(dx, dy) > 7 && Math.random() < 0.42) {
      this.sparks.push({
        x: x + (Math.random() - 0.5) * 6,
        y: y + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 16,
        vy: -12 - Math.random() * 18,
        life: 0.42,
        maxLife: 0.42,
        r: 1.1 + Math.random() * 1.4,
        color: this.cloakActive ? '#d8ecff' : this.isLightChapter() ? '#8c3c24' : '#ffe39c'
      });
    }

    if (document.querySelector('.hp-backdrop')) {
      this.canvas.style.cursor = 'default';
      return;
    }

    const hit = this.findHit(x, y);
    this.hoverKey = hit ? hit.key : null;
    this.canvas.style.cursor = hit ? 'pointer' : 'default';

    if (hit && hit.type === 'walker') {
      if (this.cb.onWalkerHover) this.cb.onWalkerHover(hit.wish, e.clientX, e.clientY);
    } else if (this.cb.onWalkerHover) {
      this.cb.onWalkerHover(null, 0, 0);
    }
  }

  onPointerDown(e) {
    if (document.querySelector('.hp-backdrop')) return;
    this.audio.ensure();
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    this.pointer.x = x;
    this.pointer.y = y;
    this.pointer.active = true;

    const hit = this.findHit(x, y);
    if (!hit) {
      this.spawnBurst(x, y, this.cloakActive ? '#cde6ff' : this.isLightChapter() ? '#7c2b22' : '#ffe094', 7);
      return;
    }

    if (hit.type === 'snitch') {
      this.audio.snitchCatch();
      this.spawnBurst(hit.cx, hit.cy, '#ffe794', 28);
      if (this.cb.onSnitchCatch) this.cb.onSnitchCatch();
      return;
    }
    if (hit.type === 'horcrux') {
      this.audio.horcruxFound();
      this.spawnBurst(hit.cx, hit.cy, '#9be8b8', 24);
      if (this.cb.onHorcruxFound) this.cb.onHorcruxFound(hit.id);
      return;
    }
    if (hit.type === 'hallows') {
      this.audio.deluminatorRelease();
      this.spawnBurst(hit.cx, hit.cy, '#fff1c4', 24);
      if (this.cb.onHallowsFound) this.cb.onHallowsFound();
      return;
    }

    if (hit.type === 'swear-map') {
      this.mapAwakened = true;
      this.inkOrigin = { x: x / Math.max(1, this.w), y: y / Math.max(1, this.h) };
      this.audio.mapAwaken();
      this.spawnBurst(x, y, '#6e1d26', 20);
      this.spawnBurst(x, y, '#3a2214', 18);
    } else if (hit.type === 'flap-theo') {
      this.setPolyjuiceSide(this.polyjuiceSide === 'theo' ? 'both' : 'theo', false);
    } else if (hit.type === 'flap-bea') {
      this.setPolyjuiceSide(this.polyjuiceSide === 'bea' ? 'both' : 'bea', false);
    } else if (hit.type === 'polyjuice') {
      this.cyclePolyjuiceSide();
    } else if (hit.type === 'room-door') {
      this.audio.roomShift();
      if (this.cb.onOpenRoom) this.cb.onOpenRoom();
    } else if (hit.type === 'toggle-cloak') {
      this.toggleCloak();
    } else if (hit.type === 'deluminator') {
      this.handleDeluminatorClick(hit.lampIdx);
    } else if (hit.type === 'memory-open') {
      if (this.cb.onOpenPhoto) this.cb.onOpenPhoto(this.memoryIdx);
    } else if (hit.type === 'memory-jump') {
      this.jumpMemory(hit.index);
    } else if (hit.type === 'memory-prev') {
      this.stepMemory(-1);
    } else if (hit.type === 'memory-next') {
      this.stepMemory(1);
    } else if (hit.type === 'banner-house') {
      if (this.cb.onPickHouseBanner) this.cb.onPickHouseBanner(hit.houseId);
    } else if (hit.type === 'walker') {
      this.audio.softSpell(2);
      if (this.cb.onOpenWish) this.cb.onOpenWish(hit.wish);
    } else if (hit.type === 'day') {
      if (this.cb.onOpenDay) this.cb.onOpenDay();
    } else if (hit.type === 'rsvp') {
      if (this.cb.onOpenRsvp) this.cb.onOpenRsvp();
    } else if (hit.type === 'mischief') {
      this.toggleMischiefManaged();
    } else if (hit.type === 'next-ch') {
      this.goToChapter(this.chapter + 1);
    } else if (hit.type === 'prev-ch') {
      this.goToChapter(this.chapter - 1);
    }
  }

  handleDeluminatorClick(preferredIdx = -1) {
    this.delumPulse = 1;
    const lamps = this.getForestLampCoords();
    const delPos = this.getDeluminatorPos();

    const idx = preferredIdx >= 0 && this.lampsLit[preferredIdx]
      ? preferredIdx
      : this.lampsLit.findIndex(Boolean);

    if (idx >= 0) {
      this.lampsLit[idx] = false;
      this.storedLights += 1;
      this.audio.deluminatorClick(idx);
      const lp = lamps[idx];
      this.lightStreams.push({
        sx: lp.x,
        sy: lp.y,
        tx: delPos.x,
        ty: delPos.y - delPos.h * 0.28,
        p: 0,
        curl: (idx % 2 === 0 ? 1 : -1) * (46 + idx * 12)
      });
      this.spawnBurst(lp.x, lp.y, '#ffe092', 18);
    } else if (!this.orbReleased) {
      this.orbReleased = true;
      this.orbProg = 0.01;
      this.storedLights = 0;
      this.audio.deluminatorRelease();
      this.spawnBurst(delPos.x, delPos.y - delPos.h * 0.28, '#c6e8ff', 28);
    } else {
      this.lampsLit = [true, true, true, true, true];
      this.storedLights = 0;
      this.orbReleased = false;
      this.orbProg = 0;
      this.courtyardWarmth = 0;
      this.audio.deluminatorClick(0);
    }
  }

  onKeyDown(e) {
    if (document.querySelector('.hp-backdrop')) return;
    if (e.key === 'Shift') {
      if (!this.cloakActive) this.toggleCloak();
    } else if (e.key === 'ArrowRight') {
      if (this.chapter === 2) this.stepMemory(1);
      else this.goToChapter(this.chapter + 1);
    } else if (e.key === 'ArrowLeft') {
      if (this.chapter === 2) this.stepMemory(-1);
      else this.goToChapter(this.chapter - 1);
    }
  }

  onKeyUp(e) {
    if (e.key === 'Shift' && this.cloakActive) {
      this.toggleCloak();
    }
  }

  onWheel(e) {
    if (document.querySelector('.hp-backdrop')) return;
    if (Math.abs(e.deltaY) < 36) return;
    const now = performance.now();
    if (now - this.wheelLock < 780) return;
    this.wheelLock = now;
    if (e.deltaY > 0 && this.chapter < 4) this.goToChapter(this.chapter + 1);
    else if (e.deltaY < 0 && this.chapter > 0) this.goToChapter(this.chapter - 1);
  }

  /* ========================================================================
     ANIMATION & SIMULATION LOOP
     ======================================================================== */

  loop(now) {
    const dt = Math.min(0.05, (now - this.lastTime) * 0.001);
    this.lastTime = now;
    this.t += dt;

    this.update(dt);
    this.render();
    this.raf = requestAnimationFrame(this.loop);
  }

  update(dt) {
    this.fade += (1 - this.fade) * 0.12;
    this.memoryPulse += (1 - this.memoryPulse) * 0.12;
    this.hatTalk = Math.max(0.14, this.hatTalk - dt * 0.48);
    this.sortBurst = Math.max(0, this.sortBurst - dt * 0.55);

    const targetPx = this.pointer.active ? (this.pointer.x / Math.max(1, this.w) - 0.5) * 18 : 0;
    const targetPy = this.pointer.active ? (this.pointer.y / Math.max(1, this.h) - 0.5) * 12 : 0;
    this.parallax.x += (targetPx - this.parallax.x) * 0.06;
    this.parallax.y += (targetPy - this.parallax.y) * 0.06;

    if (this.mapAwakened) {
      this.mapReveal = Math.min(1, this.mapReveal + dt * 0.52);
    }

    this.delumPulse = Math.max(0, this.delumPulse - dt * 1.4);
    for (let i = this.lightStreams.length - 1; i >= 0; i--) {
      this.lightStreams[i].p += dt * 1.32;
      if (this.lightStreams[i].p >= 1) this.lightStreams.splice(i, 1);
    }

    if (this.orbReleased) {
      this.orbProg = Math.min(1, this.orbProg + dt * 0.42);
      if (this.orbProg > 0.68) {
        this.courtyardWarmth = Math.min(1, this.courtyardWarmth + dt * 1.15);
      }
    }

    const misTarget = this.mischiefHidden ? 1 : 0;
    this.mischiefFade += (misTarget - this.mischiefFade) * 0.075;

    if (this.patronusWave > 0) {
      this.patronusWave += dt * 0.34;
      if (this.patronusWave > 1.25) this.patronusWave = 0;
    }

    if (this.polyjuiceWave > 0) {
      this.polyjuiceWave += dt * 1.15;
      if (this.polyjuiceWave > 1.05) this.polyjuiceWave = 0;
    }

    // Pensieve swirling liquid-silver ink strands & ripples
    if (this.chapter === 2) {
      this.inkVortex.update(dt);
    }
    for (let i = this.pensieveRipples.length - 1; i >= 0; i--) {
      this.pensieveRipples[i].r += dt * 95;
      this.pensieveRipples[i].alpha -= dt * 0.72;
      if (this.pensieveRipples[i].alpha <= 0) this.pensieveRipples.splice(i, 1);
    }

    if (this.chapter === 0 && this.mapReveal > 0.42) {
      this.updateCoupleFootsteps(dt);
    }
    if (this.chapter === 4 && this.mischiefFade < 0.85) {
      this.updateHallWalkers(dt);
    }

    this.updateSnitch(dt);

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.life -= dt;
      if (sp.life <= 0) this.sparks.splice(i, 1);
    }
  }

  updateSnitch(dt) {
    const s = this.snitch;
    s.nextDart -= dt;
    if (s.nextDart <= 0) {
      s.nextDart = 1.6 + Math.random() * 2.2;
      const targetX = this.w * (0.14 + Math.random() * 0.72);
      const targetY = this.h * (0.12 + Math.random() * 0.28);
      const ang = Math.atan2(targetY - s.y, targetX - s.x);
      const spd = 88 + Math.random() * 94;
      s.vx = Math.cos(ang) * spd;
      s.vy = Math.sin(ang) * spd;
    }
    const pd = Math.hypot(this.pointer.x - s.x, this.pointer.y - s.y);
    if (pd < 72 && pd > 16) {
      s.vx -= ((this.pointer.x - s.x) / pd) * dt * 105;
      s.vy -= ((this.pointer.y - s.y) / pd) * dt * 105;
    }
    s.x += s.vx * dt;
    s.y += s.vy * dt + Math.sin(this.t * 7) * 0.42;
    s.vx *= 0.992;
    s.vy *= 0.992;

    const padX = 56;
    if (s.x < padX) { s.x = padX; s.vx = Math.abs(s.vx); }
    if (s.x > this.w - padX) { s.x = this.w - padX; s.vx = -Math.abs(s.vx); }
    if (s.y < 60) { s.y = 60; s.vy = Math.abs(s.vy); }
    if (s.y > this.h * 0.48) { s.y = this.h * 0.48; s.vy = -Math.abs(s.vy); }
  }

  updateCoupleFootsteps(dt) {
    this.coupleSteps.tPhase = (this.coupleSteps.tPhase + dt * 0.13) % 1;
    const ph = this.coupleSteps.tPhase;
    const cy = this.h * 0.53;
    const tx = this.w * lerp(0.11, 0.44, Math.sin(ph * Math.PI));
    const ty = cy + Math.sin(ph * TAU) * 14;
    const bx = this.w * lerp(0.89, 0.56, Math.sin(ph * Math.PI));
    const by = cy - Math.sin(ph * TAU) * 14;

    const pushStep = (arr, x, y) => {
      const last = arr[arr.length - 1];
      if (!last || Math.hypot(x - last.x, y - last.y) > 16) {
        const angle = last ? Math.atan2(y - last.y, x - last.x) : 0;
        arr.push({ x, y, angle, foot: arr.length % 2, alpha: 1 });
        if (arr.length > 7) arr.shift();
      }
      for (const p of arr) p.alpha = Math.max(0.12, p.alpha - dt * 0.26);
    };

    pushStep(this.coupleSteps.theo, tx, ty);
    pushStep(this.coupleSteps.bea, bx, by);
  }

  updateHallWalkers(dt) {
    const compact = this.w < 780;
    const pavMap = {};
    for (const p of this.pavilions) pavMap[p.house] = p;

    for (const wk of this.walkers) {
      const isHov = this.hoverKey === `walker-${wk.wish.id}`;
      if (!isHov) wk.phase = (wk.phase + dt * wk.speed) % 1;
      const ang = wk.phase * TAU;

      let x, y;
      const pav = !compact ? pavMap[wk.house] : null;
      if (pav) {
        // Stroll organically around the perimeter of their OWN sorted House Pavilion banquet table!!
        const cx = pav.x + pav.w * 0.5;
        const cy = pav.y + pav.h * 0.56;
        const rx = Math.max(24, pav.w * 0.34 - (wk.slot % 2) * 14);
        const ry = Math.max(18, pav.h * 0.25);
        x = cx + Math.cos(ang + wk.slot * 1.4) * rx;
        y = cy + Math.sin(ang + wk.slot * 1.4) * ry;
      } else {
        // Mobile compact: gentle figure-eight stroll flanking the center High Table
        const side = wk.house === 'gryffindor' || wk.house === 'ravenclaw' ? -1 : 1;
        const cx = this.w * (side < 0 ? 0.22 : 0.78);
        const cy = this.h * (0.34 + (wk.slot % 4) * 0.14);
        x = cx + Math.cos(ang) * (this.w * 0.11);
        y = cy + Math.sin(ang * 2) * 18;
      }

      const last = wk.trail[wk.trail.length - 1];
      if (!last || Math.hypot(x - last.x, y - last.y) > 15) {
        const heading = last ? Math.atan2(y - last.y, x - last.x) : 0;
        wk.foot = 1 - wk.foot;
        wk.trail.push({ x, y, angle: heading, foot: wk.foot, alpha: 1 });
        if (wk.trail.length > 6) wk.trail.shift();
      }
      for (const pt of wk.trail) {
        if (!isHov) pt.alpha = Math.max(0.14, pt.alpha - dt * 0.26);
      }
    }
  }

  /* ========================================================================
     MAIN FULLSCREEN RENDER PIPELINE
     ======================================================================== */

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);
    this.hits = [];

    ctx.save();
    ctx.globalAlpha = this.fade;

    if (this.chapter === 0) this.renderChapter1Map(ctx);
    else if (this.chapter === 1) this.renderChapter2ForbiddenForest(ctx);
    else if (this.chapter === 2) this.renderChapter3Pensieve(ctx);
    else if (this.chapter === 3) this.renderChapter4SortingDais(ctx);
    else this.renderChapter5GreatHall(ctx);

    ctx.restore();

    // Subtle Diegetic Lower-Left Folded Silvery Invisibility Cloak Hem (replaces header HUD button!)
    const cloakX = this.w < 720 ? 12 : 20;
    const cloakY = this.h - (this.w < 720 ? 64 : 20);
    drawCornerCloakHem(ctx, cloakX, cloakY, {
      active: this.cloakActive,
      hovered: this.hoverKey === 'diegetic-cloak',
      t: this.t
    });
    this.hits.push({
      key: 'diegetic-cloak',
      type: 'toggle-cloak',
      x: cloakX - 6,
      y: cloakY - 32,
      w: 84,
      h: 48
    });

    // Subtle Diegetic Lower-Right Room of Requirement Shimmer Emblem (replaces loud "ROOM (7/7)" HUD!)
    const rorX = this.w - (this.w < 720 ? 28 : 38);
    const rorY = this.h - (this.w < 720 ? 68 : 30);
    const foundCount = (this.relicState.horcruxes || []).length;
    drawRoomEmblem(ctx, rorX, rorY, {
      foundCount,
      total: (this.cfg.horcruxes || []).length || 7,
      hovered: this.hoverKey === 'diegetic-room',
      lightParchment: this.chapter === 0 || this.chapter === 4,
      t: this.t
    });
    this.hits.push({
      key: 'diegetic-room',
      type: 'room-door',
      x: rorX - 24,
      y: rorY - 24,
      w: 48,
      h: 48
    });

    // Global Zipping Golden Snitch
    const snR = 24;
    drawGoldenSnitch(ctx, this.snitch.x, this.snitch.y, this.t, 0.9, this.relicState.snitch);
    this.hits.push({
      key: 'golden-snitch',
      type: 'snitch',
      cx: this.snitch.x,
      cy: this.snitch.y,
      x: this.snitch.x - snR,
      y: this.snitch.y - snR,
      w: snR * 2,
      h: snR * 2
    });

    // Organic Liquid-Silk Invisibility Cloak Distortion Veil (ZERO dashed circles!)
    if (this.cloakActive) {
      const lx = this.pointer.active ? this.pointer.x : this.w * 0.5 + Math.cos(this.t * 0.8) * 120;
      const ly = this.pointer.active ? this.pointer.y : this.h * 0.48 + Math.sin(this.t * 1.1) * 70;
      const rad = this.w < 720 ? 92 : 124;
      drawInvisibilityCloakVeil(ctx, lx, ly, rad, this.t, {
        revealCallback: (c) => {
          if (this.chapter === 0 && this.mapReveal > 0.7) {
            c.fillStyle = '#14335c';
            c.font = 'italic 600 16px "Cormorant Garamond", Georgia, serif';
            c.textAlign = 'center';
            c.fillText(
              'Invisible Ink: “Theo drew a secret passage from Slytherin straight to Bea’s study desk.”',
              this.w * 0.5,
              this.h * 0.78
            );
          } else if (this.chapter === 1) {
            c.fillStyle = '#d4eeff';
            c.font = 'italic 500 15px "Cormorant Garamond", Georgia, serif';
            c.textAlign = 'center';
            c.fillText(
              'Whisper in the Mist: “Even the Forbidden Forest softens for two hearts under one umbrella.”',
              this.w * 0.5,
              this.h * 0.24
            );
          }
        }
      });
    }

    if (this.patronusWave > 0) this.renderPatronusBurst(ctx);
    if (this.polyjuiceWave > 0) this.renderPolyjuiceShimmer(ctx);

    // Wand-tip Lumos sparks
    for (const sp of this.sparks) {
      ctx.save();
      ctx.globalAlpha = clamp(sp.life / sp.maxLife, 0, 1);
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  /* ========================================================================
     CHAPTER I — FULLSCREEN MINALIMA MARAUDER'S MAP & CAPILLARY INK BLEED
     ======================================================================== */

  renderChapter1Map(ctx) {
    const w = this.w;
    const h = this.h;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const compact = w < 740;

    // 100% Fullscreen edge-to-edge aged folded rag parchment!
    if (this.parchmentCanvas) {
      ctx.drawImage(this.parchmentCanvas, 0, 0, w, h);
    }

    // Sacred Deathly Hallows blind-embossed watermark (clickable Easter egg!)
    const hY = this.mapAwakened ? h * 0.21 : cy - 58;
    const hR = compact ? 22 : 28;
    drawDeathlyHallows(
      ctx,
      cx,
      hY,
      hR,
      this.relicState.hallows ? 'rgba(136, 30, 38, 0.8)' : 'rgba(84, 52, 26, 0.3)',
      this.relicState.hallows || this.hoverKey === 'hallows-0' ? 0.65 : 0
    );
    this.hits.push({
      key: 'hallows-0',
      type: 'hallows',
      cx,
      cy: hY,
      x: cx - hR - 8,
      y: hY - hR - 8,
      w: (hR + 8) * 2,
      h: (hR + 8) * 2
    });

    // BEFORE AWAKENING: Aged blank folded parchment waiting for the wand tap
    if (this.mapReveal < 0.94) {
      const a = 1 - easeOutCubic(this.mapReveal);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.fillStyle = '#5a361d';
      ctx.font = '600 9.5px "Space Grotesk", sans-serif';
      ctx.fillText('NO. 08 · MESSRS. ALCOTT & VANCE PRESENT', cx, cy + 4);

      ctx.fillStyle = '#24140b';
      ctx.font = `italic 600 ${compact ? 34 : 52}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText(`${this.cfg.couple.groom.name} & ${this.cfg.couple.bride.name}`, cx, cy + 44);

      const oath = compact ? '✦ TAP TO SOLEMNLY SWEAR' : '✦  I SOLEMNLY SWEAR THAT I AM UP TO NO GOOD  ✦';
      const rw = Math.min(w - 44, compact ? 250 : 410);
      const isH = this.hoverKey === 'swear-map';
      drawFoldedRibbon(ctx, cx, cy + 104, rw, 34, oath, {
        fill: isH ? '#741c26' : '#5e1821',
        backFill: '#3b0e14',
        stroke: '#dfb55c',
        textColor: '#fff6e0',
        font: '500 10px "Space Grotesk", sans-serif',
        curve: 7
      });

      ctx.fillStyle = 'rgba(78, 46, 24, 0.62)';
      ctx.font = 'italic 400 14px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('Tap anywhere on the parchment to let the iron-gall ink bleed across the castle', cx, cy + 148);
      ctx.restore();

      if (!this.mapAwakened) {
        this.hits.push({ key: 'swear-map', type: 'swear-map', x: 0, y: 48, w, h: h - 96 });
      }
    }

    // AWAKENED MINALIMA MARAUDER'S MAP — clipped by organic fractal capillary ink-bleed stain!
    if (this.mapReveal > 0.02) {
      const rev = easeOutCubic(this.mapReveal);
      const ox = this.inkOrigin.x * w;
      const oy = this.inkOrigin.y * h;
      const maxRad = Math.hypot(w, h) * 1.08;
      const curRad = maxRad * rev;

      ctx.save();
      buildInkBleedPath(ctx, ox, oy, curRad, 36);
      ctx.clip();

      // Ultra-dense cached MinaLima architectural floorplan!
      if (this.castleMapCanvas) {
        ctx.drawImage(this.castleMapCanvas, 0, 0, w, h);
      }

      const groom = this.cfg.couple.groom;
      const bride = this.cfg.couple.bride;
      const poly = this.polyjuiceSide;

      // Subtle Seventh-Floor Vanishing Room of Requirement Folded Door above central Restricted Section!
      const doorW = compact ? 168 : 204;
      const doorX = cx - doorW * 0.5;
      const doorY = compact ? 104 : 112;
      const doorHov = this.hoverKey === 'ror-door';
      drawFoldedRibbon(ctx, cx, doorY, doorW, 22, '◇ ROOM OF REQUIREMENT · ENTER', {
        fill: doorHov ? '#681b25' : '#ead9b5',
        backFill: '#baa074',
        stroke: doorHov ? '#e5be64' : 'rgba(92, 54, 28, 0.54)',
        textColor: doorHov ? '#fff6e0' : '#4a2816',
        font: '600 8px "Space Grotesk", sans-serif',
        curve: 4
      });
      this.hits.push({ key: 'ror-door', type: 'room-door', x: doorX, y: doorY - 14, w: doorW, h: 28 });

      // Tactile Ink-Etched Folded Parchment Story Flaps (blended directly into the map!)
      const flapW = compact ? Math.min(w - 64, 310) : Math.min(286, w * 0.25);
      if (!compact) {
        this.drawParchmentStoryFlap(ctx, 64, h * 0.26, flapW, groom, poly === 'theo', poly === 'bea', 'flap-theo');
        this.drawParchmentStoryFlap(ctx, w - flapW - 64, h * 0.26, flapW, bride, poly === 'bea', poly === 'theo', 'flap-bea');
      } else {
        const activePerson = poly === 'bea' ? bride : groom;
        this.drawParchmentStoryFlap(ctx, (w - flapW) * 0.5, h * 0.26, flapW, activePerson, true, false, poly === 'bea' ? 'flap-bea' : 'flap-theo');
      }

      // Live walking Marauder's Map footprints strolling along the paved central corridor!
      if (poly !== 'bea') {
        drawMarauderFootsteps(ctx, this.coupleSteps.theo, {
          name: 'Theodore Alcott',
          houseId: 'slytherin',
          hovered: poly === 'theo',
          mine: true
        });
      }
      if (poly !== 'theo') {
        drawMarauderFootsteps(ctx, this.coupleSteps.bea, {
          name: 'Beatrice Vance',
          houseId: 'gryffindor',
          hovered: poly === 'bea',
          mine: true
        });
      }

      // Polyjuice Potion whispered POV quote when transformed!
      const ror = this.cfg.roomOfRequirement || {};
      const polyQuote = poly === 'theo' ? ror.theoRoom?.mapQuote : poly === 'bea' ? ror.beaRoom?.mapQuote : '';
      if (polyQuote) {
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillStyle = poly === 'theo' ? '#14402c' : '#6b1520';
        ctx.font = `italic 600 ${compact ? 12.5 : 15}px "Cormorant Garamond", Georgia, serif`;
        const ql = wrapLines(ctx, polyQuote, Math.min(480, w - 64), 2);
        const qy = h * (compact ? 0.67 : 0.75);
        ql.forEach((ln, i) => ctx.fillText(ln, cx, qy + i * 18));
        ctx.restore();
      }

      // Bubbling POLYJUICE POTION Flask tucked naturally near the Slytherin Potions Cellar!
      const pvX = compact ? w * 0.25 : cx - 108;
      const pvY = h - (compact ? 112 : 96);
      const pvHov = this.hoverKey === 'poly-vial';
      drawPolyjuiceVial(ctx, pvX, pvY, { side: poly, hovered: pvHov, t: this.t, scale: compact ? 0.92 : 1.04 });
      ctx.save();
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = pvHov ? '#6e1924' : '#3a2216';
      ctx.font = '600 8.5px "Space Grotesk", sans-serif';
      const pvLabel = poly === 'theo'
        ? 'POLYJUICE: THEO’S SIDE ↻'
        : poly === 'bea'
          ? 'POLYJUICE: BEA’S SIDE ↻'
          : 'DRINK POLYJUICE · HIS / HER SIDE';
      ctx.fillText(pvLabel, pvX + 20, pvY + 1);
      ctx.restore();
      this.hits.push({ key: 'poly-vial', type: 'polyjuice', x: pvX - 18, y: pvY - 24, w: 225, h: 48 });

      // HIDDEN HORCRUX #1: Tom Riddle's Diary nestled inside the Slytherin Dungeon alcove!
      const dX = compact ? 38 : 78;
      const dY = h - (compact ? 156 : 124);
      drawHorcruxRelic(ctx, 'diary', dX, dY, {
        scale: 0.98,
        found: this.relicState.horcruxes.includes('diary'),
        hovered: this.hoverKey === 'horcrux-diary',
        t: this.t,
        revealBoost: this.cloakActive ? 0.95 : 0
      });
      this.hits.push({ key: 'horcrux-diary', type: 'horcrux', id: 'diary', cx: dX, cy: dY, x: dX - 22, y: dY - 22, w: 44, h: 44 });

      // HIDDEN HORCRUX #2: Marvolo Gaunt's Ring glinting inside the Astronomy Tower astrolabe!
      const rX = w - (compact ? 42 : 84);
      const rY = compact ? 112 : 142;
      drawHorcruxRelic(ctx, 'ring', rX, rY, {
        scale: 0.98,
        found: this.relicState.horcruxes.includes('ring'),
        hovered: this.hoverKey === 'horcrux-ring',
        t: this.t,
        revealBoost: this.cloakActive ? 0.95 : 0
      });
      this.hits.push({ key: 'horcrux-ring', type: 'horcrux', id: 'ring', cx: rX, cy: rY, x: rX - 22, y: rY - 22, w: 44, h: 44 });

      // Subtle next-chapter ink doorway ribbon at lower-right corridor
      if (this.mapReveal > 0.85) {
        const nextTxt = compact ? 'II · FORBIDDEN FOREST →' : 'CHAPTER II · FORBIDDEN FOREST →';
        const rw = compact ? 168 : 226;
        const rx = w - rw * 0.5 - (compact ? 28 : 88);
        const ry = h - (compact ? 112 : 96);
        const isH = this.hoverKey === 'ch1-next';
        drawFoldedRibbon(ctx, rx, ry, rw, 28, nextTxt, {
          fill: isH ? '#781c26' : '#5c1821',
          backFill: '#3b0e14',
          stroke: '#dfb55c',
          textColor: '#fff6df',
          font: '600 9px "Space Grotesk", sans-serif',
          curve: 5
        });
        this.hits.push({ key: 'ch1-next', type: 'next-ch', x: rx - rw * 0.5 - 10, y: ry - 18, w: rw + 20, h: 36 });
      }
      ctx.restore();

      // Organic wet capillary ink-bleed frontier veins racing outward across the paper!
      drawCapillaryInkRim(ctx, ox, oy, curRad, rev);
    }
  }

  /** Authentic Marauder's Map folded parchment story flap (blended into the antique ink sheet!) */
  drawParchmentStoryFlap(ctx, x, y, w, person, spotlight, dimmed, hitKey) {
    const pal = HOUSE_PALETTES[person.house] || HOUSE_PALETTES.gryffindor;
    const hovered = this.hoverKey === hitKey;
    const h = this.w < 740 ? 156 : 168;

    ctx.save();
    if (dimmed) ctx.globalAlpha = 0.55;

    // Soft lifted paper-flap drop shadow
    ctx.shadowColor = 'rgba(46, 26, 12, 0.26)';
    ctx.shadowBlur = hovered || spotlight ? 16 : 8;
    ctx.shadowOffsetY = hovered || spotlight ? 5 : 2;

    const fg = ctx.createLinearGradient(x, y, x + w, y + h);
    fg.addColorStop(0, spotlight || hovered ? '#f6ebd0' : '#eddcb8');
    fg.addColorStop(1, spotlight || hovered ? '#e6d3a9' : '#dbc497');
    ctx.fillStyle = fg;
    ctx.strokeStyle = spotlight || hovered ? pal.primary : 'rgba(84, 50, 26, 0.45)';
    ctx.lineWidth = spotlight || hovered ? 1.5 : 1;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.stroke();

    // Inner engraved manuscript rule
    ctx.strokeStyle = 'rgba(84, 50, 26, 0.24)';
    ctx.lineWidth = 0.75;
    ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);

    const pad = 14;
    drawHouseCrest(ctx, x + w - 24, y + 25, person.house, 0.72);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = pal.ink;
    ctx.font = '600 8.5px "Space Grotesk", sans-serif';
    ctx.fillText(`${person.houseLabel.toUpperCase()} · ${person.hometown.toUpperCase()}`, x + pad, y + 12);

    ctx.fillStyle = '#24140b';
    ctx.font = `italic 600 ${this.w < 740 ? 21 : 24}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillText(person.full, x + pad, y + 24);

    ctx.fillStyle = '#4e3522';
    ctx.font = `italic 400 ${this.w < 740 ? 12.5 : 13}px "Cormorant Garamond", Georgia, serif`;
    const pLines = wrapLines(ctx, person.parents, w - pad * 2 - 22, 2);
    pLines.forEach((ln, i) => ctx.fillText(ln, x + pad, y + 51 + i * 14));

    ctx.fillStyle = '#3b2618';
    ctx.font = '400 10.5px "Space Grotesk", sans-serif';
    const nLines = wrapLines(ctx, person.note, w - pad * 2, this.w < 740 ? 3 : 4);
    const startY = y + 55 + pLines.length * 14 + 5;
    nLines.forEach((ln, i) => ctx.fillText(ln, x + pad, startY + i * 14));

    ctx.restore();
    this.hits.push({ key: hitKey, type: hitKey, x, y, w, h });
  }

  /* ========================================================================
     CHAPTER II — FULLSCREEN FORBIDDEN FOREST & MACRO STERLING DELUMINATOR!
     ======================================================================== */

  getForestLampCoords() {
    const compact = this.w < 720;
    // Perspectively nestled along the Gothic cloister & receding Forbidden Forest cobblestone trail!
    const pts = compact
      ? [
          { u: 0.14, v: 0.44, sc: 0.92 },
          { u: 0.30, v: 0.40, sc: 0.78 },
          { u: 0.50, v: 0.36, sc: 0.65 },
          { u: 0.70, v: 0.40, sc: 0.78 },
          { u: 0.86, v: 0.44, sc: 0.92 }
        ]
      : [
          { u: 0.15, v: 0.44, sc: 1.0 },
          { u: 0.31, v: 0.41, sc: 0.82 },
          { u: 0.49, v: 0.38, sc: 0.68 },
          { u: 0.67, v: 0.41, sc: 0.82 },
          { u: 0.85, v: 0.44, sc: 1.0 }
        ];
    return pts.map((p) => ({ x: this.w * p.u, y: this.h * p.v, sc: p.sc }));
  }

  getDeluminatorPos() {
    const compact = this.w < 720;
    const dh = compact ? clamp(this.h * 0.25, 138, 195) : clamp(this.h * 0.34, 195, 290);
    const dw = dh * 0.75;
    return {
      x: this.w * (compact ? 0.76 : 0.80),
      y: this.h * (compact ? 0.66 : 0.67),
      w: dw,
      h: dh
    };
  }

  renderChapter2ForbiddenForest(ctx) {
    const w = this.w;
    const h = this.h;
    const litCount = this.lampsLit.filter(Boolean).length;
    const darkFactor = 1 - litCount / 5;
    const warm = this.courtyardWarmth;
    const compact = w < 720;

    // 1. Fullscreen Forbidden Forest cinema backdrop with subtle living parallax!
    ctx.save();
    const pad = 22;
    const drew = drawCoverImage(
      ctx,
      this.plates.forest,
      -pad - this.parallax.x * 0.8,
      -pad - this.parallax.y * 0.6,
      w + pad * 2,
      h + pad * 2,
      0.5,
      0.5
    );
    if (!drew) {
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#070a14');
      sky.addColorStop(1, '#111a2c');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
    }

    // Dynamic nocturnal darkness veil deepening naturally as lamps are siphoned into the Deluminator!
    const nightAlpha = clamp(0.18 + darkFactor * 0.44 - warm * 0.28, 0.08, 0.68);
    ctx.fillStyle = `rgba(6, 10, 20, ${nightAlpha.toFixed(2)})`;
    ctx.fillRect(0, 0, w, h);

    // Subtle drifting Forbidden Forest low-lying volumetric mist & glowing blue-white spore motes!
    const mistX = Math.sin(this.t * 0.32) * 54;
    const mistG = ctx.createLinearGradient(0, h * 0.46, 0, h * 0.78);
    mistG.addColorStop(0, 'rgba(176, 212, 244, 0)');
    mistG.addColorStop(0.55, `rgba(176, 216, 248, ${(0.09 + darkFactor * 0.1 + warm * 0.08).toFixed(2)})`);
    mistG.addColorStop(1, 'rgba(176, 212, 244, 0)');
    ctx.fillStyle = mistG;
    ctx.fillRect(mistX - 60, h * 0.46, w + 120, h * 0.32);

    for (let i = 0; i < 28; i++) {
      const mx = ((i * 97.3 + this.t * (10 + (i % 4) * 4)) % (w + 40)) - 20;
      const my = h * (0.14 + ((i * 41.7) % 100) * 0.0056) + Math.sin(this.t * 1.4 + i) * 10;
      const al = (0.16 + darkFactor * 0.35 + warm * 0.26) * (0.4 + 0.6 * Math.sin(this.t * 2.2 + i));
      ctx.fillStyle = i % 3 === 0 ? `rgba(182, 232, 255, ${al.toFixed(2)})` : `rgba(248, 224, 152, ${(al * 0.8).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(mx, my, 1.3 + (i % 3) * 0.65, 0, TAU); ctx.fill();
    }

    // Soft diagonal November forest drizzle
    ctx.strokeStyle = 'rgba(188, 214, 242, 0.15)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 46; i++) {
      const rx = ((i * 89 + this.t * 115) % (w + 120)) - 60;
      const ry = ((i * 67 + this.t * 360) % (h + 80)) - 40;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 7, ry + 24); ctx.stroke();
    }
    ctx.restore();

    // 2. Five Perspective Wrought-Iron Forest Path Lanterns (blended seamlessly with additive light pools!)
    const lamps = this.getForestLampCoords();
    lamps.forEach((lp, i) => {
      const lit = this.lampsLit[i];
      const sc = lp.sc;
      ctx.save();
      // Slender antique wrought-iron lantern post & bracket
      ctx.strokeStyle = 'rgba(22, 26, 32, 0.85)';
      ctx.lineWidth = 3.2 * sc;
      ctx.beginPath();
      ctx.moveTo(lp.x, lp.y + 14 * sc);
      ctx.lineTo(lp.x, lp.y + (compact ? 120 : 175) * sc);
      ctx.stroke();

      // Lantern wrought-iron cage
      ctx.strokeStyle = lit ? 'rgba(238, 200, 120, 0.85)' : 'rgba(66, 76, 94, 0.6)';
      ctx.lineWidth = 1.4 * sc;
      ctx.strokeRect(lp.x - 8 * sc, lp.y - 11 * sc, 16 * sc, 22 * sc);

      if (lit) {
        const fl = 0.88 + 0.12 * Math.sin(this.t * 6.5 + i * 2.1);
        ctx.globalCompositeOperation = 'screen';
        const lg = ctx.createRadialGradient(lp.x, lp.y, 2, lp.x, lp.y, 118 * sc * fl);
        lg.addColorStop(0, 'rgba(255, 248, 214, 0.92)');
        lg.addColorStop(0.28, 'rgba(255, 198, 104, 0.45)');
        lg.addColorStop(0.7, 'rgba(228, 152, 64, 0.12)');
        lg.addColorStop(1, 'rgba(228, 152, 64, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.arc(lp.x, lp.y, 118 * sc * fl, 0, TAU); ctx.fill();

        // Warm golden cobblestone shimmer directly below lantern
        const cobY = Math.min(h - 70, lp.y + (compact ? 118 : 172) * sc);
        const refG = ctx.createRadialGradient(lp.x, cobY, 4, lp.x, cobY, 64 * sc);
        refG.addColorStop(0, 'rgba(255, 204, 112, 0.28)');
        refG.addColorStop(1, 'rgba(255, 204, 112, 0)');
        ctx.fillStyle = refG;
        ctx.beginPath(); ctx.ellipse(lp.x, cobY, 64 * sc, 18 * sc, 0, 0, TAU); ctx.fill();

        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#fff9df';
        ctx.beginPath(); ctx.arc(lp.x, lp.y, 4.6 * sc, 0, TAU); ctx.fill();

        this.hits.push({
          key: `lamp-${i}`,
          type: 'deluminator',
          lampIdx: i,
          x: lp.x - 28,
          y: lp.y - 28,
          w: 56,
          h: 56
        });
      }
      ctx.restore();
    });

    // HIDDEN HORCRUX #3: Salazar Slytherin's Locket gleaming inside the mossy left cloister stone arch!
    const lx = w * 0.11;
    const ly = h * 0.66;
    drawHorcruxRelic(ctx, 'locket', lx, ly, {
      scale: 1.05,
      found: this.relicState.horcruxes.includes('locket'),
      hovered: this.hoverKey === 'horcrux-locket',
      t: this.t,
      revealBoost: Math.max(darkFactor * 0.9, this.cloakActive ? 0.98 : 0)
    });
    this.hits.push({ key: 'horcrux-locket', type: 'horcrux', id: 'locket', cx: lx, cy: ly, x: lx - 24, y: ly - 24, w: 48, h: 48 });

    // 3. ONCE GUIDING ORB LANDS: Backlit mist-feathered 35mm rainy courtyard portrait + Silver Stag Patronus!!
    const targetX = w * (compact ? 0.42 : 0.47);
    const targetY = h * (compact ? 0.46 : 0.47);

    if (warm > 0.04) {
      ctx.save();
      // Luminous Silver Stag Patronus standing watch among the misty Forbidden Forest trunks!
      drawSilverStagPatronus(ctx, w * (compact ? 0.24 : 0.27), h * 0.54, {
        scale: compact ? 0.72 : 1.08,
        alpha: warm * 0.92,
        t: this.t
      });

      // Ethereal glowing oval mist-frame revealing Theo & Bea's real 35mm rainy courtyard photograph!
      const pr = compact ? Math.min(w * 0.28, 108) : clamp(Math.min(w * 0.17, h * 0.24), 118, 178);
      ctx.globalCompositeOperation = 'screen';
      const glow = ctx.createRadialGradient(targetX, targetY, pr * 0.55, targetX, targetY, pr * 1.65);
      glow.addColorStop(0, `rgba(255, 232, 168, ${(0.56 * warm).toFixed(2)})`);
      glow.addColorStop(0.55, `rgba(176, 224, 255, ${(0.24 * warm).toFixed(2)})`);
      glow.addColorStop(1, 'rgba(176, 224, 255, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(targetX, targetY, pr * 1.65, 0, TAU); ctx.fill();

      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = easeOutCubic(warm);
      ctx.beginPath(); ctx.arc(targetX, targetY, pr, 0, TAU); ctx.clip();
      const rainPhoto = this.photos['./photos/story-courtyard.jpg'];
      drawCoverImage(ctx, rainPhoto, targetX - pr, targetY - pr, pr * 2, pr * 2, 0.5, 0.28);

      // Soft silver-gold mist rim dissolving the photo gracefully into the Forbidden Forest fog!
      const vig = ctx.createRadialGradient(targetX, targetY, pr * 0.62, targetX, targetY, pr);
      vig.addColorStop(0, 'rgba(255, 240, 198, 0)');
      vig.addColorStop(0.84, 'rgba(232, 224, 198, 0.18)');
      vig.addColorStop(1, 'rgba(255, 244, 210, 0.72)');
      ctx.fillStyle = vig;
      ctx.fillRect(targetX - pr, targetY - pr, pr * 2, pr * 2);
      ctx.restore();
    }

    // 4. Multi-Filament Twisting Golden Fire-Plasma Ribbons siphoning from lanterns into the Deluminator!
    for (const st of this.lightStreams) {
      const k = easeOutCubic(st.p);
      const midX = (st.sx + st.tx) * 0.5 + st.curl;
      const midY = Math.min(st.sy, st.ty) - 82;
      const curX = (1 - k) * (1 - k) * st.sx + 2 * (1 - k) * k * midX + k * k * st.tx;
      const curY = (1 - k) * (1 - k) * st.sy + 2 * (1 - k) * k * midY + k * k * st.ty;

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (const [wLine, col] of [[6, 'rgba(255, 196, 92, 0.35)'], [2.2, 'rgba(255, 246, 208, 0.9)']]) {
        ctx.strokeStyle = col;
        ctx.lineWidth = wLine * (1 - k * 0.45);
        ctx.beginPath();
        ctx.moveTo(st.sx, st.sy);
        ctx.quadraticCurveTo(midX, midY, curX, curY);
        ctx.stroke();
      }
      const og = ctx.createRadialGradient(curX, curY, 2, curX, curY, 28);
      og.addColorStop(0, '#ffffff');
      og.addColorStop(0.45, 'rgba(255, 214, 118, 0.78)');
      og.addColorStop(1, 'rgba(255, 214, 118, 0)');
      ctx.fillStyle = og;
      ctx.beginPath(); ctx.arc(curX, curY, 28, 0, TAU); ctx.fill();
      ctx.restore();
    }

    // 5. Released Guiding Heart-Orb arcing smoothly through the misty Forbidden Forest!
    const delPos = this.getDeluminatorPos();
    if (this.orbReleased && this.orbProg < 0.98) {
      const k = easeOutCubic(this.orbProg);
      const ox = lerp(delPos.x, targetX, k);
      const oy = lerp(delPos.y - delPos.h * 0.28, targetY, k) - Math.sin(k * Math.PI) * 95;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const og = ctx.createRadialGradient(ox, oy, 3, ox, oy, 54);
      og.addColorStop(0, '#ffffff');
      og.addColorStop(0.32, 'rgba(182, 232, 255, 0.95)');
      og.addColorStop(0.68, 'rgba(255, 218, 134, 0.45)');
      og.addColorStop(1, 'rgba(255, 218, 134, 0)');
      ctx.fillStyle = og;
      ctx.beginPath(); ctx.arc(ox, oy, 54, 0, TAU); ctx.fill();
      ctx.restore();
    }

    // 6. Photorealistic Keyed Macro Sterling-Silver Deluminator seamlessly blended in foreground!
    const isDelHov = this.hoverKey === 'deluminator-main';
    const delBob = Math.sin(this.t * 1.9) * 3.5;
    ctx.save();
    // Warm golden glow emanating from captured flames inside the filigree slits & nozzle!
    if (this.storedLights > 0 || isDelHov || this.delumPulse > 0.05) {
      ctx.globalCompositeOperation = 'screen';
      const rGlow = delPos.w * (0.65 + this.storedLights * 0.08 + this.delumPulse * 0.25);
      const dg = ctx.createRadialGradient(delPos.x, delPos.y - delPos.h * 0.16 + delBob, 6, delPos.x, delPos.y - delPos.h * 0.16 + delBob, rGlow);
      const al = clamp(0.18 + this.storedLights * 0.11 + (isDelHov ? 0.2 : 0) + this.delumPulse * 0.25, 0, 0.85);
      dg.addColorStop(0, `rgba(255, 234, 158, ${al.toFixed(2)})`);
      dg.addColorStop(0.55, `rgba(255, 192, 92, ${(al * 0.45).toFixed(2)})`);
      dg.addColorStop(1, 'rgba(255, 180, 82, 0)');
      ctx.fillStyle = dg;
      ctx.beginPath(); ctx.arc(delPos.x, delPos.y - delPos.h * 0.16 + delBob, rGlow, 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }

    if (this.keyedSprites.deluminator) {
      const sc = isDelHov ? 1.05 : 1;
      const dw = delPos.w * sc;
      const dh = delPos.h * sc;
      ctx.drawImage(this.keyedSprites.deluminator, delPos.x - dw * 0.5, delPos.y - dh * 0.5 + delBob, dw, dh);
    } else {
      drawDeluminator(ctx, delPos.x, delPos.y + delBob, {
        scale: compact ? 0.95 : 1.15,
        openAmt: this.delumPulse,
        storedLights: this.storedLights,
        hovered: isDelHov,
        t: this.t
      });
    }
    ctx.restore();

    this.hits.push({
      key: 'deluminator-main',
      type: 'deluminator',
      lampIdx: -1,
      x: delPos.x - delPos.w * 0.42,
      y: delPos.y - delPos.h * 0.44,
      w: delPos.w * 0.84,
      h: delPos.h * 0.88
    });

    // Subtle atmospheric prompt & poetic bottom subtitle (clear of bottom compass rail!)
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
    ctx.shadowBlur = 14;

    const promptTxt = litCount > 0
      ? `TAP DELUMINATOR · ${5 - litCount}/5 FLAMES CAPTURED`
      : !this.orbReleased
        ? '✦ TAP TO RELEASE THE GUIDING LIGHT'
        : 'TAP TO RE-LIGHT THE FOREST PATH';
    ctx.fillStyle = litCount === 0 && !this.orbReleased ? '#ffe59c' : 'rgba(232, 224, 206, 0.82)';
    ctx.font = '500 9px "Space Grotesk", sans-serif';
    ctx.fillText(promptTxt, delPos.x, delPos.y + delPos.h * 0.42);

    const capY = h - (compact ? 146 : 122);
    ctx.fillStyle = '#e8c26d';
    ctx.font = '500 9px "Space Grotesk", sans-serif';
    ctx.fillText('CHAPTER II · THE FORBIDDEN FOREST & DELUMINATOR', w * 0.5, capY - 20);

    ctx.fillStyle = '#fff9ee';
    ctx.font = `italic 500 ${compact ? 18 : 23}px "Cormorant Garamond", Georgia, serif`;
    const storyLine = warm > 0.5
      ? '“At the misty edge of the Forbidden Forest, one drifting orb of light—and a silver stag—guided him straight back to her.”'
      : '“Click the silver Deluminator — or any forest-edge lamp — to draw the five flames inside.”';
    const lines = wrapLines(ctx, storyLine, Math.min(680, w - 40), 2);
    lines.forEach((ln, i) => ctx.fillText(ln, w * 0.5, capY + i * 24));

    if (warm > 0.65) {
      const btnW = 200;
      const bx = w * 0.5 - btnW * 0.5;
      const by = capY + lines.length * 24 + 8;
      const isH = this.hoverKey === 'ch2-next';
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = isH ? '#e7bf68' : 'rgba(20, 16, 18, 0.65)';
      ctx.strokeStyle = '#e7bf68';
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.roundRect(bx, by, btnW, 28, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = isH ? '#141016' : '#fff8e8';
      ctx.font = '500 9px "Space Grotesk", sans-serif';
      ctx.textBaseline = 'middle';
      ctx.fillText('ENTER THE PENSIEVE · III →', w * 0.5, by + 14.5);
      this.hits.push({ key: 'ch2-next', type: 'next-ch', x: bx, y: by, w: btnW, h: 28 });
    }
    ctx.restore();
  }

  /* ========================================================================
     CHAPTER III — FULLSCREEN HEADMASTER'S MEMORY CABINET & INK-SWIRL PENSIEVE
     ======================================================================== */

  renderChapter3Pensieve(ctx) {
    const w = this.w;
    const h = this.h;
    const compact = w < 720;
    const cx = w * 0.5;
    const cy = h * (compact ? 0.41 : 0.45);
    const basinR = compact
      ? clamp(Math.min(w * 0.32, h * 0.23), 90, 148)
      : clamp(Math.min(w * 0.22, h * 0.29), 126, 212);

    // 1. Fullscreen Headmaster's Candlelit Oak Memory Cabinet backdrop!
    ctx.save();
    const pad = 20;
    const drew = drawCoverImage(
      ctx,
      this.plates.pensieve,
      -pad - this.parallax.x * 0.7,
      -pad - this.parallax.y * 0.5,
      w + pad * 2,
      h + pad * 2,
      0.5,
      0.48
    );
    if (!drew) {
      ctx.fillStyle = '#0e1018';
      ctx.fillRect(0, 0, w, h);
    }

    // Subtle dark vignette concentrating focus onto the stone Pensieve center arch
    const vigBg = ctx.createRadialGradient(cx, cy, basinR * 0.75, cx, cy, Math.max(w, h) * 0.78);
    vigBg.addColorStop(0, 'rgba(8, 12, 22, 0.25)');
    vigBg.addColorStop(0.55, 'rgba(8, 10, 16, 0.42)');
    vigBg.addColorStop(1, 'rgba(6, 6, 10, 0.76)');
    ctx.fillStyle = vigBg;
    ctx.fillRect(0, 0, w, h);

    // Flickering live warm amber wall-sconce glows + silvery memory phial glints on left & right cabinets!
    ctx.globalCompositeOperation = 'screen';
    const sconceFl = 0.86 + 0.14 * Math.sin(this.t * 6.2);
    for (const sx of [w * 0.27, w * 0.73]) {
      const sg = ctx.createRadialGradient(sx, h * 0.37, 4, sx, h * 0.37, 90 * sconceFl);
      sg.addColorStop(0, 'rgba(255, 222, 138, 0.45)');
      sg.addColorStop(1, 'rgba(255, 180, 82, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(sx, h * 0.37, 90 * sconceFl, 0, TAU); ctx.fill();
    }

    // Pearlescent liquid-silver Pensieve bloom rising from the stone basin!
    const aura = ctx.createRadialGradient(cx, cy, basinR * 0.68, cx, cy, basinR * 1.75);
    aura.addColorStop(0, 'rgba(184, 222, 255, 0.44)');
    aura.addColorStop(0.55, 'rgba(128, 174, 232, 0.16)');
    aura.addColorStop(1, 'rgba(120, 160, 210, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(cx, cy, basinR * 1.75, 0, TAU); ctx.fill();
    ctx.restore();

    // 2. Carved Ancient Stone Pensieve Basin Rim with rotating glowing runes!
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.82)';
    ctx.shadowBlur = 34;
    const rimG = ctx.createLinearGradient(cx - basinR, cy - basinR, cx + basinR, cy + basinR);
    rimG.addColorStop(0, '#505666');
    rimG.addColorStop(0.5, '#2b2f3c');
    rimG.addColorStop(1, '#151822');
    ctx.fillStyle = rimG;
    ctx.beginPath(); ctx.arc(cx, cy, basinR + 22, 0, TAU); ctx.fill();
    ctx.shadowColor = 'transparent';

    ctx.strokeStyle = 'rgba(218, 236, 255, 0.34)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, cy, basinR + 22, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, basinR + 3, 0, TAU); ctx.stroke();

    const runes = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
    ctx.fillStyle = 'rgba(210, 234, 255, 0.52)';
    ctx.font = '500 10px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < runes.length; i++) {
      const a = (i / runes.length) * TAU + this.t * 0.045;
      ctx.fillText(runes[i], cx + Math.cos(a) * (basinR + 12.5), cy + Math.sin(a) * (basinR + 12.5));
    }
    ctx.restore();

    // 3. Active 35mm Pre-Wedding Photograph + Live 48-Strand Liquid-Ink & Silver Vortex!!
    const items = this.cfg.gallery || [];
    const cur = items[this.memoryIdx] || items[0];
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, basinR, 0, TAU); ctx.clip();

    const img = cur ? this.photos[cur.src] : null;
    const sc = lerp(0.91, 1.0, easeOutCubic(this.memoryPulse));
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sc, sc);
    ctx.translate(-cx, -cy);
    drawCoverImage(ctx, img, cx - basinR, cy - basinR, basinR * 2, basinR * 2, 0.5, 0.25);
    ctx.restore();

    // LIVE LIQUID-SILVER & INDIGO-INK FLUID VORTEX (reacts to wand stirring + memory transitions!)
    this.inkVortex.render(ctx, cx, cy, basinR, this.t, this.pointer, this.cloakActive);

    // Concentric interactive memory ripples
    for (const rp of this.pensieveRipples) {
      ctx.strokeStyle = `rgba(230, 244, 255, ${clamp(rp.alpha, 0, 1).toFixed(2)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(cx, cy, rp.r, 0, TAU); ctx.stroke();
    }

    // Soft silver inner mist rim blending photo organically into the swirling basin water
    const vig = ctx.createRadialGradient(cx, cy, basinR * 0.58, cx, cy, basinR);
    vig.addColorStop(0, 'rgba(200, 228, 255, 0)');
    vig.addColorStop(0.8, 'rgba(182, 218, 252, 0.24)');
    vig.addColorStop(1, 'rgba(220, 242, 255, 0.72)');
    ctx.fillStyle = vig;
    ctx.fillRect(cx - basinR, cy - basinR, basinR * 2, basinR * 2);

    if (this.hoverKey === 'pensieve-zoom') {
      ctx.fillStyle = 'rgba(12, 16, 26, 0.8)';
      ctx.beginPath(); ctx.roundRect(cx - 68, cy + basinR - 44, 136, 24, 12); ctx.fill();
      ctx.fillStyle = '#e4f2ff';
      ctx.font = '500 8.5px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('INSPECT 35MM MEMORY ↗', cx, cy + basinR - 32);
    }
    ctx.restore();

    this.hits.push({
      key: 'pensieve-zoom',
      type: 'memory-open',
      x: cx - basinR,
      y: cy - basinR,
      w: basinR * 2,
      h: basinR * 2
    });

    // Flanking Silver Memory Navigation Arrows
    const navOffset = Math.min(w * 0.5 - 28, basinR + (compact ? 36 : 62));
    for (const [dir, key, sym] of [[-1, 'mem-prev', '‹'], [1, 'mem-next', '›']]) {
      const bx = cx + dir * navOffset;
      const isH = this.hoverKey === key;
      ctx.save();
      ctx.fillStyle = isH ? '#d8ecff' : 'rgba(16, 20, 32, 0.8)';
      ctx.strokeStyle = isH ? '#ffffff' : 'rgba(196, 224, 252, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(bx, cy, 20, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = isH ? '#101622' : '#e6f2ff';
      ctx.font = '400 24px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sym, bx, cy - 1);
      ctx.restore();
      this.hits.push({ key, type: dir < 0 ? 'memory-prev' : 'memory-next', x: bx - 26, y: cy - 26, w: 52, h: 52 });
    }

    // Memory vial dots + caption + Invisibility Cloak hidden note!
    const railY = cy + basinR + 34;
    if (items.length <= 16) {
      const gap = 20;
      const startX = cx - ((items.length - 1) * gap) * 0.5;
      for (let i = 0; i < items.length; i++) {
        const dx = startX + i * gap;
        const active = i === this.memoryIdx;
        ctx.fillStyle = active ? '#e2f2ff' : 'rgba(186, 214, 246, 0.34)';
        ctx.beginPath(); ctx.arc(dx, railY, active ? 4.8 : 2.8, 0, TAU); ctx.fill();
        this.hits.push({ key: `vial-${i}`, type: 'memory-jump', index: i, x: dx - 9, y: railY - 9, w: 18, h: 18 });
      }
    }

    if (cur) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#a8cdf2';
      ctx.font = '500 9px "Space Grotesk", sans-serif';
      ctx.fillText(
        `MEMORY ${String(this.memoryIdx + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}  ·  ${cur.location.toUpperCase()}`,
        cx,
        railY + 13
      );
      ctx.fillStyle = '#fff9ee';
      ctx.font = `italic 500 ${compact ? 21 : 25}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText(cur.title, cx, railY + 27);

      const showSecret = this.cloakActive && cur.secret;
      ctx.fillStyle = showSecret ? '#c6e6ff' : 'rgba(232, 224, 208, 0.84)';
      ctx.font = showSecret ? 'italic 500 14.5px "Cormorant Garamond", Georgia, serif' : '400 11.5px "Space Grotesk", sans-serif';
      const capLines = wrapLines(ctx, showSecret ? cur.secret : cur.note, Math.min(540, w - 36), 2);
      capLines.forEach((ln, i) => ctx.fillText(ln, cx, railY + 56 + i * 17));
      ctx.restore();
    }

    // HIDDEN HORCRUX #4: Helga Hufflepuff's Cup nestled right on the left mahogany cabinet ledge!
    const cupX = w * 0.13;
    const cupY = h * 0.56;
    drawHorcruxRelic(ctx, 'cup', cupX, cupY, {
      scale: 1.05,
      found: this.relicState.horcruxes.includes('cup'),
      hovered: this.hoverKey === 'horcrux-cup',
      t: this.t,
      revealBoost: this.cloakActive ? 0.95 : 0
    });
    this.hits.push({ key: 'horcrux-cup', type: 'horcrux', id: 'cup', cx: cupX, cy: cupY, x: cupX - 24, y: cupY - 24, w: 48, h: 48 });

    // HIDDEN HORCRUX #5: Rowena Ravenclaw's Lost Diadem glinting atop the upper-right cabinet shelf!
    const diaX = w * 0.87;
    const diaY = h * 0.23;
    drawHorcruxRelic(ctx, 'diadem', diaX, diaY, {
      scale: 1.05,
      found: this.relicState.horcruxes.includes('diadem'),
      hovered: this.hoverKey === 'horcrux-diadem',
      t: this.t,
      revealBoost: this.cloakActive ? 1.0 : 0
    });
    this.hits.push({ key: 'horcrux-diadem', type: 'horcrux', id: 'diadem', cx: diaX, cy: diaY, x: diaX - 24, y: diaY - 24, w: 48, h: 48 });
  }

  /* ========================================================================
     CHAPTER IV — FULLSCREEN THEATRICAL SORTING DAIS & WOVEN HOUSE BANNERS!
     ======================================================================== */

  renderChapter4SortingDais(ctx) {
    const w = this.w;
    const h = this.h;
    const compact = w < 780;
    const housePal = this.sortedHouse ? HOUSE_PALETTES[this.sortedHouse] : null;

    // 1. Fullscreen Candlelit Gothic Great Hall Sorting Dais backdrop!
    ctx.save();
    const pad = 20;
    const drew = drawCoverImage(
      ctx,
      this.plates.sorting,
      -pad - this.parallax.x * 0.7,
      -pad - this.parallax.y * 0.5,
      w + pad * 2,
      h + pad * 2,
      0.5,
      0.55
    );
    if (!drew) {
      ctx.fillStyle = '#120d0c';
      ctx.fillRect(0, 0, w, h);
    }

    // Subtle House-colored atmospheric torchlight bloom across the vaulted stone hall once sorted!
    if (housePal) {
      ctx.globalCompositeOperation = 'screen';
      const hg = ctx.createRadialGradient(w * 0.5, h * 0.42, 24, w * 0.5, h * 0.45, Math.max(w, h) * 0.62);
      hg.addColorStop(0, `${housePal.primary}66`);
      hg.addColorStop(0.6, `${housePal.accent}22`);
      hg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = hg;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
    }

    // Subtle lower darkness gradient so whispered calligraphic questions & scrolls read effortlessly!
    const lowVig = ctx.createLinearGradient(0, h * 0.56, 0, h);
    lowVig.addColorStop(0, 'rgba(8, 6, 7, 0)');
    lowVig.addColorStop(0.55, 'rgba(8, 6, 7, 0.55)');
    lowVig.addColorStop(1, 'rgba(6, 5, 6, 0.88)');
    ctx.fillStyle = lowVig;
    ctx.fillRect(0, h * 0.56, w, h * 0.44);
    ctx.restore();

    // 2. Enchanted Floating Golden Candles hovering near the vaulted Gothic rafters!
    this.drawFloatingCandles(ctx, 22, 0.24);

    // 3. FOUR TOWERING WOVEN HOGWARTS HOUSE TAPESTRY BANNERS flanking the limestone arches!
    const bannerSpecs = compact
      ? [
          { id: 'gryffindor', x: w * 0.12, y: 58, bw: 44, bh: 112 },
          { id: 'ravenclaw',  x: w * 0.27, y: 66, bw: 40, bh: 102 },
          { id: 'hufflepuff', x: w * 0.73, y: 66, bw: 40, bh: 102 },
          { id: 'slytherin',  x: w * 0.88, y: 58, bw: 44, bh: 112 }
        ]
      : [
          { id: 'gryffindor', x: w * 0.11, y: 74, bw: 74, bh: 210 },
          { id: 'ravenclaw',  x: w * 0.24, y: 88, bw: 66, bh: 185 },
          { id: 'hufflepuff', x: w * 0.76, y: 88, bw: 66, bh: 185 },
          { id: 'slytherin',  x: w * 0.89, y: 74, bw: 74, bh: 210 }
        ];

    for (const b of bannerSpecs) {
      const key = `banner-${b.id}`;
      const isSel = this.sortedHouse === b.id;
      const isDim = Boolean(this.sortedHouse) && !isSel;
      drawSwayingHouseBanner(ctx, b.x, b.y, b.bw, b.bh, b.id, {
        t: this.t,
        hovered: this.hoverKey === key,
        selected: isSel,
        dimmed: isDim
      });
      this.hits.push({
        key,
        type: 'banner-house',
        houseId: b.id,
        x: b.x - b.bw * 0.55,
        y: b.y,
        w: b.bw * 1.1,
        h: b.bh
      });
    }

    // 4. CENTERPIECE PHOTOREALISTIC SORTING HAT ON THREE-LEGGED OAK STOOL (grounded on the candlelit dais!)
    const hatX = w * 0.5;
    const hatY = h * (compact ? 0.34 : 0.42);
    const hatSize = compact ? clamp(Math.min(w * 0.56, h * 0.31), 170, 240) : clamp(Math.min(w * 0.3, h * 0.44), 230, 350);
    const sway = Math.sin(this.t * 1.8) * 0.028 * (0.4 + this.hatTalk);

    ctx.save();
    // Warm golden candlelight halo behind the Sorting Hat + subtle speaking pulse!
    ctx.globalCompositeOperation = 'screen';
    const spR = hatSize * (0.68 + this.hatTalk * 0.14);
    const halo = ctx.createRadialGradient(hatX, hatY - hatSize * 0.08, 12, hatX, hatY - hatSize * 0.08, spR);
    halo.addColorStop(0, housePal ? `${housePal.accent}55` : 'rgba(255, 224, 146, 0.42)');
    halo.addColorStop(0.6, housePal ? `${housePal.primary}33` : 'rgba(244, 178, 92, 0.16)');
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(hatX, hatY - hatSize * 0.08, spR, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';

    // Grounded elliptical shadow on the stone dais beneath the stool legs
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.beginPath();
    ctx.ellipse(hatX, hatY + hatSize * 0.44, hatSize * 0.34, hatSize * 0.06, 0, 0, TAU);
    ctx.fill();

    ctx.translate(hatX, hatY);
    ctx.rotate(sway);
    if (this.keyedSprites.hat) {
      ctx.drawImage(this.keyedSprites.hat, -hatSize * 0.5, -hatSize * 0.5, hatSize, hatSize);
    } else {
      drawSortingHat(ctx, 0, 12, {
        scale: compact ? 0.72 : 1.05,
        t: this.t,
        talkAmt: this.hatTalk,
        houseGlow: housePal ? housePal.primary : null
      });
    }
    ctx.restore();

    // HIDDEN HORCRUX #6: Nagini coiled quietly in the shadowed limestone arch beside the dais!
    const nagX = compact ? w * 0.15 : w * 0.33;
    const nagY = compact ? h * 0.48 : h * 0.62;
    drawHorcruxRelic(ctx, 'nagini', nagX, nagY, {
      scale: 1.06,
      found: this.relicState.horcruxes.includes('nagini'),
      hovered: this.hoverKey === 'horcrux-nagini',
      t: this.t,
      revealBoost: this.cloakActive ? 0.98 : 0
    });
    this.hits.push({ key: 'horcrux-nagini', type: 'horcrux', id: 'nagini', cx: nagX, cy: nagY, x: nagX - 24, y: nagY - 24, w: 48, h: 48 });
  }

  /* ========================================================================
     CHAPTER V — ENCHANTED FLOATING CANDLES & FOUR-HOUSE GREAT HALL MAP FINALE!
     ======================================================================== */

  renderChapter5GreatHall(ctx) {
    const w = this.w;
    const h = this.h;
    const compact = w < 780;
    const topY = Math.round(h * (compact ? 0.14 : 0.17));
    const cx = w * 0.5;

    // 1. Enchanted Starry Great Hall Vaulted Night Ceiling with Gothic Hammerbeams & 34 Floating Tapers!
    const ceil = ctx.createLinearGradient(0, 0, 0, topY + 24);
    ceil.addColorStop(0, '#070914');
    ceil.addColorStop(0.7, '#151624');
    ceil.addColorStop(1, '#1c1512');
    ctx.fillStyle = ceil;
    ctx.fillRect(0, 0, w, topY + 24);

    // Twinkling constellations in the enchanted Great Hall ceiling
    for (let i = 0; i < 40; i++) {
      const sx = ((i * 83.7) % 1) * w;
      const sy = ((i * 29.3) % 1) * topY;
      const al = 0.25 + 0.45 * Math.sin(this.t * 1.8 + i);
      ctx.fillStyle = `rgba(248, 240, 218, ${al.toFixed(2)})`;
      ctx.fillRect(sx, sy, 1.3, 1.3);
    }

    // Subtle Gothic timber hammerbeam ceiling ribs
    ctx.strokeStyle = 'rgba(218, 192, 146, 0.12)';
    ctx.lineWidth = 1.4;
    const ribs = compact ? 5 : 9;
    for (let i = 1; i < ribs; i++) {
      const rx = (i / ribs) * w;
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.quadraticCurveTo(rx + (rx < cx ? 24 : -24), topY * 0.65, rx, topY);
      ctx.stroke();
    }

    this.drawFloatingCandles(ctx, this.candles.length, (topY / h) * 0.92);

    // 2. Fullscreen Edge-to-Edge Aged Parchment Great Hall Floor below the ceiling!
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, topY, w, h - topY);
    ctx.clip();
    if (this.parchmentCanvas) {
      ctx.drawImage(this.parchmentCanvas, 0, 0, w, h);
    }

    // Soft cast shadow from the enchanted ceiling overhang onto top edge of parchment
    const drop = ctx.createLinearGradient(0, topY, 0, topY + 22);
    drop.addColorStop(0, 'rgba(14, 10, 8, 0.55)');
    drop.addColorStop(1, 'rgba(14, 10, 8, 0)');
    ctx.fillStyle = drop;
    ctx.fillRect(0, topY, w, 22);
    ctx.restore();

    // 3. Hand-Tinted Architectural Four-House Banquet Map (dissolves cleanly in reverse ink retreat when Mischief Managed!)
    const inkVis = 1 - easeOutCubic(this.mischiefFade);
    if (inkVis > 0.03) {
      ctx.save();
      if (this.mischiefFade > 0.02) {
        buildInkBleedPath(ctx, cx, topY + (h - topY) * 0.5, Math.hypot(w, h) * 0.72 * inkVis, 32);
        ctx.clip();
      }
      ctx.globalAlpha = clamp(inkVis * 1.15, 0, 1);

      // Draw cached architectural Four-House Banquet Pavilions, Colonnades, Tables & Oak Entrance Doors!
      if (this.greatHallCanvas) {
        ctx.drawImage(this.greatHallCanvas, 0, 0, w, h);
      }

      // CENTER HIGH TABLE FORMAL INVITATION BANNER seated in the checkered stone nave!
      const hallH = h - topY;
      const highW = Math.min(w - 44, compact ? 306 : 368);
      const highH = Math.min(hallH - 84, compact ? 286 : 316);
      const hx = cx - highW * 0.5;
      const hy = topY + (hallH - highH) * 0.42;

      ctx.save();
      ctx.shadowColor = 'rgba(46, 26, 12, 0.24)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = 'rgba(250, 241, 218, 0.94)';
      ctx.strokeStyle = 'rgba(104, 28, 36, 0.56)';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(hx, hy, highW, highH, 3); ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.stroke();
      ctx.strokeStyle = 'rgba(182, 138, 66, 0.4)';
      ctx.strokeRect(hx + 5, hy + 5, highW - 10, highH - 10);
      ctx.restore();

      // HIDDEN HORCRUX #7 (Love's Mark) woven into the High Table Deathly Hallows crest!
      const sY = hy + 30;
      drawDeathlyHallows(ctx, cx, sY, 16, 'rgba(116, 36, 42, 0.68)', this.hoverKey === 'horcrux-scar' ? 0.9 : 0.25);
      drawHorcruxRelic(ctx, 'scar', cx, sY + 2, {
        scale: 0.72,
        found: this.relicState.horcruxes.includes('scar'),
        hovered: this.hoverKey === 'horcrux-scar',
        t: this.t,
        revealBoost: this.cloakActive ? 1.0 : 0.2
      });
      this.hits.push({ key: 'horcrux-scar', type: 'horcrux', id: 'scar', cx, cy: sY, x: cx - 22, y: sY - 22, w: 44, h: 44 });

      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#7c242e';
      ctx.font = '600 8.5px "Space Grotesk", sans-serif';
      ctx.fillText('THE HIGH TABLE · TOGETHER WITH THEIR FAMILIES', cx, hy + 54);

      ctx.fillStyle = '#4e3522';
      ctx.font = `italic 400 ${compact ? 11.5 : 13.5}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText('Mr. Alistair Alcott & Mrs. Eleanor Alcott', cx, hy + 70);
      ctx.fillText('Mr. Malcolm Vance & Mrs. Harriet Vance', cx, hy + 87);

      ctx.fillStyle = '#20130b';
      ctx.font = `italic 600 ${compact ? 31 : 40}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText(`${this.cfg.couple.groom.name} & ${this.cfg.couple.bride.name}`, cx, hy + 108);

      ctx.fillStyle = '#6c1e26';
      ctx.font = '600 9.5px "Space Grotesk", sans-serif';
      ctx.fillText(this.cfg.dateDisplay.toUpperCase(), cx, hy + (compact ? 148 : 158));

      ctx.fillStyle = '#4a3320';
      ctx.font = `italic 400 ${compact ? 13 : 15}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText(`${this.cfg.venue.name} · ${this.cfg.venue.region}`, cx, hy + (compact ? 164 : 176));

      // Schedule & Owl Post RSVP buttons inside High Table invitation
      const bw = Math.min(234, highW - 36);
      const bx = cx - bw * 0.5;
      const byDay = hy + highH - 76;
      const dayH = this.hoverKey === 'hall-day';
      ctx.fillStyle = dayH ? '#281810' : 'rgba(38, 22, 14, 0.08)';
      ctx.strokeStyle = 'rgba(84, 52, 26, 0.55)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.roundRect(bx, byDay, bw, 28, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = dayH ? '#fff6df' : '#2c1b10';
      ctx.font = '500 9px "Space Grotesk", sans-serif';
      ctx.textBaseline = 'middle';
      ctx.fillText('OWL POST SCHEDULE & ATTIRE →', cx, byDay + 14.5);
      this.hits.push({ key: 'hall-day', type: 'day', x: bx, y: byDay, w: bw, h: 28 });

      const byRsvp = hy + highH - 40;
      const rsvpH = this.hoverKey === 'hall-rsvp';
      ctx.fillStyle = rsvpH ? '#8c1d28' : '#6a1822';
      ctx.strokeStyle = '#e5bd66';
      ctx.beginPath(); ctx.roundRect(bx, byRsvp, bw, 28, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff6df';
      ctx.fillText('SEND OWL POST · STEP ONTO MAP →', cx, byRsvp + 14.5);
      this.hits.push({ key: 'hall-rsvp', type: 'rsvp', x: bx, y: byRsvp, w: bw, h: 28 });

      // LIVE STROLLING GUEST FOOTSTEPS patrolling INSIDE their own sorted House Banquet Pavilion!!
      for (const wk of this.walkers) {
        const key = `walker-${wk.wish.id}`;
        const isH = this.hoverKey === key;
        drawMarauderFootsteps(ctx, wk.trail, {
          name: wk.wish.name.split(' ')[0],
          houseId: wk.wish.house,
          hovered: isH,
          mine: Boolean(wk.wish.mine)
        });
        const head = wk.trail[wk.trail.length - 1];
        if (head) {
          this.hits.push({
            key,
            type: 'walker',
            wish: wk.wish,
            x: head.x - 42,
            y: head.y - 36,
            w: 84,
            h: 56
          });
        }
      }
      ctx.restore();
    }

    // "MISCHIEF MANAGED" BLANK PARCHMENT STATE!
    if (this.mischiefFade > 0.35) {
      ctx.save();
      ctx.globalAlpha = easeOutCubic((this.mischiefFade - 0.35) / 0.65);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(72, 46, 26, 0.78)';
      ctx.font = 'italic 500 36px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('“Mischief Managed.”', cx, topY + (h - topY) * 0.45);
      ctx.font = '500 9.5px "Space Grotesk", sans-serif';
      ctx.fillText('TAP THE SEAL BELOW TO RE-SWEAR THE VOW', cx, topY + (h - topY) * 0.53);
      ctx.restore();
    }

    // Etched wax-ink "✦ Mischief Managed" toggle seal positioned cleanly above bottom compass rail!
    const mLabel = this.mischiefHidden ? '✦ I SOLEMNLY SWEAR…' : '✦ MISCHIEF MANAGED';
    const mw = compact ? 156 : 178;
    const mx = compact ? cx : 158;
    const my = h - (compact ? 74 : 74);
    const mH = this.hoverKey === 'mischief-btn';
    drawFoldedRibbon(ctx, mx, my, mw, 24, mLabel, {
      fill: mH ? '#6e1924' : '#e8d7b3',
      backFill: '#bca174',
      stroke: mH ? '#e6bf68' : 'rgba(92, 54, 28, 0.52)',
      textColor: mH ? '#fff6df' : '#4a2b18',
      font: '600 8.5px "Space Grotesk", sans-serif',
      curve: 4
    });
    this.hits.push({ key: 'mischief-btn', type: 'mischief', x: mx - mw * 0.5 - 8, y: my - 16, w: mw + 16, h: 32 });
  }

  drawFloatingCandles(ctx, count, maxHeightFrac) {
    for (let i = 0; i < Math.min(count, this.candles.length); i++) {
      const c = this.candles[i];
      const cx = this.w * c.u;
      const cy = this.h * (c.v * (maxHeightFrac / 0.16)) + Math.sin(this.t * 1.4 + c.phase) * 5;
      const fl = 0.85 + 0.15 * Math.sin(this.t * 7 + c.phase);

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const g = ctx.createRadialGradient(cx, cy - c.h * 0.5 - 6, 1, cx, cy - c.h * 0.5 - 6, 24 * fl);
      g.addColorStop(0, 'rgba(255, 246, 204, 0.92)');
      g.addColorStop(0.4, 'rgba(255, 198, 102, 0.36)');
      g.addColorStop(1, 'rgba(255, 198, 102, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy - c.h * 0.5 - 6, 24 * fl, 0, TAU); ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#efe5cf';
      ctx.fillRect(cx - 2.1, cy - c.h * 0.5, 4.2, c.h);

      ctx.fillStyle = '#fff9df';
      ctx.beginPath();
      ctx.ellipse(cx, cy - c.h * 0.5 - 5, 2.3, 4.8 * fl, 0, 0, TAU);
      ctx.fill();
    }
  }

  renderPatronusBurst(ctx) {
    const p = this.patronusWave;
    const alpha = Math.sin(clamp(p, 0, 1) * Math.PI) * 0.9;
    if (alpha <= 0.01) return;

    const cx = this.w * 0.5;
    const cy = this.h * 0.48;
    const maxR = Math.hypot(this.w, this.h) * 0.72;
    const rad = maxR * easeOutCubic(p);

    ctx.save();
    ctx.globalAlpha = alpha;
    const g = ctx.createRadialGradient(cx, cy, rad * 0.55, cx, cy, rad);
    g.addColorStop(0, 'rgba(216, 242, 255, 0)');
    g.addColorStop(0.75, 'rgba(186, 228, 255, 0.42)');
    g.addColorStop(0.95, 'rgba(244, 252, 255, 0.88)');
    g.addColorStop(1, 'rgba(244, 252, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, rad, 0, TAU); ctx.fill();

    drawSilverStagPatronus(ctx, cx + (p - 0.5) * 140, cy - 28, {
      scale: this.w < 720 ? 0.9 : 1.25,
      alpha,
      t: this.t
    });

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f2faff';
    ctx.font = `italic 500 ${this.w < 720 ? 24 : 34}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillText('“Expecto Patronum — All Seven Relics Found”', cx, cy + 72);
    ctx.restore();
  }

  renderPolyjuiceShimmer(ctx) {
    const p = this.polyjuiceWave;
    const alpha = Math.sin(clamp(p, 0, 1) * Math.PI) * 0.55;
    if (alpha <= 0.01) return;

    const cx = this.w * 0.5;
    const cy = this.h * 0.54;
    const maxR = Math.hypot(this.w, this.h) * 0.65;
    const rad = maxR * easeOutCubic(p);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = this.polyjuiceColor;
    ctx.lineWidth = 4.5 * (1 - p * 0.6);
    ctx.beginPath(); ctx.arc(cx, cy, rad, 0, TAU); ctx.stroke();

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + p * 1.4;
      const bx = cx + Math.cos(a) * rad * 0.92;
      const by = cy + Math.sin(a) * rad * 0.92 - p * 26;
      ctx.fillStyle = this.polyjuiceColor;
      ctx.beginPath(); ctx.arc(bx, by, 3 + (i % 3) * 1.4, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.resize);
    window.removeEventListener('pointermove', this.onPointerMove);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('wheel', this.onWheel);
  }
}
