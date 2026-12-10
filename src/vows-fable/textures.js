/**
 * Artisanal Handcrafted Papercut & 3D Pop-Up Texture Atelier for No. 07 · Fable
 * Every 3D plane in Three.js receives a crisp, alpha-cutout CanvasTexture with
 * authentic cotton cardstock paper grain, multi-layer embossed shading, perforated
 * starlight cutouts, and backlit laser-cut edge rims.
 */
import * as THREE from 'three';
import { drawPapercutCharm } from './charms.js';

const TAU = Math.PI * 2;

let cachedGrainPatternCanvas = null;

/** Generate subtle cotton rag paper fiber grain canvas once */
function getPaperGrainCanvas() {
  if (cachedGrainPatternCanvas) return cachedGrainPatternCanvas;
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 160;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(160, 160);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = Math.random();
    const v = n > 0.5 ? 255 : 22;
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v;
    d[i + 3] = Math.floor(Math.random() * 14);
  }
  ctx.putImageData(img, 0, 0);
  // Subtle horizontal cotton paper fibers
  ctx.strokeStyle = 'rgba(255, 250, 238, 0.06)';
  ctx.lineWidth = 0.7;
  for (let i = 0; i < 40; i++) {
    const x = Math.random() * 160;
    const y = Math.random() * 160;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 8 + Math.random() * 16, y + (Math.random() - 0.5) * 4);
    ctx.stroke();
  }
  cachedGrainPatternCanvas = c;
  return c;
}

/** Apply authentic cotton-cardstock tooth strictly inside drawn alpha pixels */
function applyPaperTooth(ctx, w, h, alpha = 0.8) {
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  ctx.globalAlpha = alpha;
  const pat = ctx.createPattern(getPaperGrainCanvas(), 'repeat');
  if (pat) {
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();
}

function makeCanvasTex(w, h, drawFn, { alphaMask = false } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (alphaMask) {
    // Downsampled 64x64 alpha hit-mask so Three.js raycasting ignores transparent glow padding!
    const mw = 64;
    const mh = 64;
    const mc = document.createElement('canvas');
    mc.width = mw;
    mc.height = mh;
    const mctx = mc.getContext('2d');
    mctx.drawImage(c, 0, 0, mw, mh);
    const data = mctx.getImageData(0, 0, mw, mh).data;
    const mask = new Uint8Array(mw * mh);
    for (let i = 0; i < mw * mh; i++) mask[i] = data[i * 4 + 3];
    tex.userData.alphaMask = { w: mw, h: mh, data: mask };
  }
  tex.needsUpdate = true;
  return tex;
}

function drawFourPointStar(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 === 0 ? r : r * 0.3;
    const a = (i / 8) * TAU;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function drawPineSilhouette(ctx, x, y, h, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(x, y - h);
  ctx.lineTo(x + h * 0.24, y - h * 0.56);
  ctx.lineTo(x + h * 0.13, y - h * 0.58);
  ctx.lineTo(x + h * 0.31, y - h * 0.24);
  ctx.lineTo(x + h * 0.18, y - h * 0.26);
  ctx.lineTo(x + h * 0.38, y + 10);
  ctx.lineTo(x - h * 0.38, y + 10);
  ctx.lineTo(x - h * 0.18, y - h * 0.26);
  ctx.lineTo(x - h * 0.31, y - h * 0.24);
  ctx.lineTo(x - h * 0.13, y - h * 0.58);
  ctx.lineTo(x - h * 0.24, y - h * 0.56);
  ctx.closePath();
  ctx.fill();
}

/* ==========================================================================
   1. CONTINUOUS FOLDED STORYBOOK PAPER FLOOR
   ========================================================================== */

export function makeStorybookFloorTex() {
  return makeCanvasTex(512, 512, (ctx, w, h) => {
    // Silky matte cotton-paper storybook spread with one soft central spine fold shadow
    const bg = ctx.createLinearGradient(0, 0, w, 0);
    bg.addColorStop(0, '#1a132c');
    bg.addColorStop(0.42, '#271e3f');
    bg.addColorStop(0.5, '#342852');
    bg.addColorStop(0.58, '#271e3f');
    bg.addColorStop(1, '#1a132c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle embossed center book-spine highlight (no jarring railroad dashed lines!)
    ctx.strokeStyle = 'rgba(240, 206, 134, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, 0);
    ctx.lineTo(w * 0.5, h);
    ctx.stroke();

    applyPaperTooth(ctx, w, h, 0.92);
  });
}

/* ==========================================================================
   2. PROLOGUE — EUROPEAN FAIRY-TALE CASTLE GATEWAY PROSCENIUM
   ========================================================================== */

export function makeProsceniumArchTex() {
  return makeCanvasTex(1600, 960, (ctx, w, h) => {
    const cx = w * 0.5;
    const archHalfW = w * 0.305; // Classic tall European castle portal proportions
    const archTopY = h * 0.14;
    const springY = h * 0.52;
    const botY = h * 0.97;

    // 1. Deep midnight-plum cotton cardstock castle wall surrounding the portal
    ctx.fillStyle = '#150f29';
    ctx.fillRect(0, 0, w, h);

    // 2. Classic European Storybook Castle Semi-Circular / Tall Romanesque Gateway Cutout!
    // (Clean vertical stone pillars + classic true semi-elliptical European castle arch — zero Eastern ogee!)
    const drawCastlePortalPath = (inset = 0) => {
      const hw = archHalfW + inset;
      const rY = (springY - archTopY) + inset * 0.85;
      ctx.beginPath();
      ctx.moveTo(cx - hw, botY);
      ctx.lineTo(cx - hw, springY);
      ctx.ellipse(cx, springY, hw, rY, 0, Math.PI, 0);
      ctx.lineTo(cx + hw, botY);
      ctx.closePath();
    };

    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    drawCastlePortalPath(0);
    ctx.fill();
    ctx.restore();

    // 3. Crisp gilded double stone-bevel arch frame + subtle radial voussoir stone ticks!
    ctx.strokeStyle = 'rgba(244, 214, 148, 0.78)';
    ctx.lineWidth = 4;
    drawCastlePortalPath(0);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(244, 214, 148, 0.28)';
    ctx.lineWidth = 2;
    drawCastlePortalPath(18);
    ctx.stroke();

    // Subtle European masonry arch keystones radiating along the upper semicircle
    const rX = archHalfW;
    const rY = springY - archTopY;
    ctx.strokeStyle = 'rgba(244, 214, 148, 0.24)';
    ctx.lineWidth = 1.6;
    for (let i = 1; i < 12; i++) {
      const a = Math.PI + (i / 12) * Math.PI;
      const x1 = cx + Math.cos(a) * rX;
      const y1 = springY + Math.sin(a) * rY;
      const x2 = cx + Math.cos(a) * (rX + 18);
      const y2 = springY + Math.sin(a) * (rY + 15);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    // 4. Sculpted Crenellated Castle Battlement Gallery & Twin Tall European Princess Turrets!
    // Drawn in slightly richer plum cardstock with luminous backlit gold outlines so the fairytale castle
    // silhouette reads unmistakably on both desktop and portrait mobile!
    for (const dir of [-1, 1]) {
      const colX = cx + dir * (archHalfW + 18);
      const turretCx = cx + dir * (archHalfW + 108);
      const turretW = 114;
      const eaveY = h * 0.34;
      const spireTipY = h * 0.05;

      // Connecting crenellated stone parapet shoulder wall
      ctx.fillStyle = '#1b1334';
      const wallLeft = dir < 0 ? turretCx : colX;
      const wallW = Math.abs(turretCx - colX);
      ctx.fillRect(wallLeft, eaveY + 62, wallW, h - (eaveY + 62));

      // Battlement merlons along parapet wall
      ctx.strokeStyle = 'rgba(244, 214, 148, 0.45)';
      ctx.lineWidth = 2;
      for (let m = 0; m < 3; m++) {
        const mx = Math.min(turretCx, colX) + 12 + m * 32;
        ctx.fillStyle = '#1d1438';
        ctx.fillRect(mx, eaveY + 42, 18, 22);
        ctx.strokeRect(mx, eaveY + 42, 18, 22);
      }

      // Tall slender European cylindrical castle turret tower
      ctx.fillStyle = '#1e153b';
      ctx.fillRect(turretCx - turretW * 0.5, eaveY, turretW, h - eaveY);
      ctx.strokeStyle = 'rgba(244, 214, 148, 0.52)';
      ctx.lineWidth = 2.2;
      ctx.strokeRect(turretCx - turretW * 0.5, eaveY, turretW, h - eaveY);

      // Corbel balcony molding right under the conical roof
      ctx.fillStyle = '#251a46';
      ctx.fillRect(turretCx - turretW * 0.5 - 10, eaveY - 12, turretW + 20, 18);
      ctx.strokeRect(turretCx - turretW * 0.5 - 10, eaveY - 12, turretW + 20, 18);

      // Steep European fairy-tale conical turret spire roof!
      const roofG = ctx.createLinearGradient(turretCx - 70, spireTipY, turretCx + 70, eaveY);
      roofG.addColorStop(0, '#362766');
      roofG.addColorStop(1, '#1b1336');
      ctx.fillStyle = roofG;
      ctx.beginPath();
      ctx.moveTo(turretCx - turretW * 0.5 - 16, eaveY - 12);
      ctx.lineTo(turretCx, spireTipY);
      ctx.lineTo(turretCx + turretW * 0.5 + 16, eaveY - 12);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(248, 224, 166, 0.72)';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Tiny gilded fairy-tale pennant fluttering from each conical spire tip!
      ctx.fillStyle = '#f2cc78';
      ctx.beginPath();
      ctx.moveTo(turretCx, spireTipY);
      ctx.lineTo(turretCx, spireTipY - 26);
      ctx.lineTo(turretCx + dir * 40, spireTipY - 17);
      ctx.lineTo(turretCx, spireTipY - 8);
      ctx.closePath();
      ctx.fill();

      // Warm backlit gothic lancet castle windows glowing right inside each turret!
      for (const wy of [eaveY + 64, eaveY + 190, eaveY + 330]) {
        const wg = ctx.createRadialGradient(turretCx, wy + 22, 4, turretCx, wy + 22, 44);
        wg.addColorStop(0, 'rgba(255, 232, 168, 0.52)');
        wg.addColorStop(1, 'rgba(255, 210, 122, 0)');
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.arc(turretCx, wy + 22, 44, 0, TAU);
        ctx.fill();

        ctx.fillStyle = '#ffe9b2';
        ctx.beginPath();
        ctx.arc(turretCx, wy + 12, 12, Math.PI, 0);
        ctx.lineTo(turretCx + 12, wy + 46);
        ctx.lineTo(turretCx - 12, wy + 46);
        ctx.closePath();
        ctx.fill();

        // Delicate stone window mullion cross
        ctx.strokeStyle = '#251a46';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(turretCx, wy);
        ctx.lineTo(turretCx, wy + 46);
        ctx.moveTo(turretCx - 12, wy + 24);
        ctx.lineTo(turretCx + 12, wy + 24);
        ctx.stroke();
      }

      // Flanking alpine castle courtyard pines at lower base corners
      drawPineSilhouette(ctx, colX - dir * 10, botY, 210, '#120c24');
    }

    // 5. Regal Fairy-Tale Princess Crown Crest crowning the top keystone of the castle gateway!
    const crownY = archTopY - 22;
    ctx.fillStyle = '#f2cc78';
    ctx.strokeStyle = '#fff8e6';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - 28, crownY + 12);
    ctx.lineTo(cx - 34, crownY - 14);
    ctx.lineTo(cx - 14, crownY - 1);
    ctx.lineTo(cx, crownY - 24);
    ctx.lineTo(cx + 14, crownY - 1);
    ctx.lineTo(cx + 34, crownY - 14);
    ctx.lineTo(cx + 28, crownY + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawFourPointStar(ctx, cx, crownY - 30, 8);

    // 6. Symmetrical hanging die-cut gold storybook stars dangling cleanly inside upper arch
    const hanging = [
      [cx - archHalfW * 0.66, archTopY + 158, 12],
      [cx - archHalfW * 0.40, archTopY + 96, 9],
      [cx + archHalfW * 0.40, archTopY + 96, 9],
      [cx + archHalfW * 0.66, archTopY + 158, 12]
    ];
    for (const [sx, sy, r] of hanging) {
      ctx.strokeStyle = 'rgba(244, 216, 152, 0.58)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(sx, archTopY + 14);
      ctx.lineTo(sx, sy - r);
      ctx.stroke();
      ctx.fillStyle = '#f8e6b8';
      drawFourPointStar(ctx, sx, sy, r);
    }

    // 7. Perforated pinhole stars sprinkled softly across the outer twilight castle walls
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 24; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const idx = Math.floor(i / 2);
      const sx = cx + side * (archHalfW + 195 + ((idx * 53) % 105));
      const sy = 90 + ((idx * 117) % (h - 210));
      ctx.beginPath();
      ctx.arc(sx, sy, 1.8 + (idx % 3) * 1.1, 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    applyPaperTooth(ctx, w, h, 0.82);
  });
}

/* ==========================================================================
   3. LAYERED ALPINE RIDGES & SCALLOPED PAPER CLOUDS (USED THROUGHOUT WORLD)
   ========================================================================== */

export function makeAlpineRidgeTex({
  baseColor = '#463775',
  highlightColor = '#66539b',
  rimColor = 'rgba(248, 240, 255, 0.72)',
  peaks = [[0, 0.45], [0.2, 0.72], [0.42, 0.38], [0.62, 0.65], [0.84, 0.76], [1, 0.48]],
  pines = true,
  valleyCenter = true
} = {}) {
  return makeCanvasTex(1400, 620, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, highlightColor);
    grad.addColorStop(0.55, baseColor);
    grad.addColorStop(1, baseColor);

    const pts = peaks.map(([u, vh]) => [u * w, h * (1 - vh)]);

    ctx.beginPath();
    ctx.moveTo(-10, h + 10);
    ctx.lineTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i];
      const [bx, by] = pts[i + 1];
      ctx.quadraticCurveTo(ax, ay, (ax + bx) * 0.5, (ay + by) * 0.5);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last[0], last[1]);
    ctx.lineTo(w + 10, h + 10);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Optional layered die-cut alpine pine clusters along shoulders
    if (pines) {
      for (let i = 0; i < 24; i++) {
        const u = (i + 0.4) / 24;
        if (valleyCenter && u > 0.3 && u < 0.7) continue;
        const idx = Math.min(pts.length - 2, Math.floor(u * (pts.length - 1)));
        const lt = u * (pts.length - 1) - idx;
        const tx = u * w;
        const ty = pts[idx][1] + (pts[idx + 1][1] - pts[idx][1]) * lt + 10;
        const th = 56 + ((i * 29) % 52);
        drawPineSilhouette(ctx, tx, ty, th, baseColor);
      }
    }

    // Delicate backlit laser-cut paper top rim
    ctx.strokeStyle = rimColor;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i];
      const [bx, by] = pts[i + 1];
      ctx.quadraticCurveTo(ax, ay, (ax + bx) * 0.5, (ay + by) * 0.5);
    }
    ctx.lineTo(last[0], last[1]);
    ctx.stroke();

    applyPaperTooth(ctx, w, h, 0.85);
  });
}

export function makeCloudTex(tint = '#ece6f8', rim = 'rgba(255, 252, 242, 0.92)') {
  return makeCanvasTex(760, 280, (ctx, w, h) => {
    const puffs = [
      [115, h - 86, 62],
      [215, h - 122, 86],
      [348, h - 146, 102],
      [485, h - 120, 84],
      [598, h - 88, 66],
      [682, h - 66, 42]
    ];

    // First paint crisp backlit outer halo silhouette (zero internal overlap seams!)
    ctx.fillStyle = rim;
    for (const [cx, cy, r] of puffs) {
      ctx.beginPath();
      ctx.arc(cx, cy - 3, r + 3, 0, TAU);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.roundRect(52, h - 110, w - 104, 72, 34);
    ctx.fill();

    // Solid sculpted cotton-paper cloud body cleanly masking internal arcs
    const g = ctx.createLinearGradient(0, h - 250, 0, h - 36);
    g.addColorStop(0, '#f8f4ff');
    g.addColorStop(0.45, tint);
    g.addColorStop(1, 'rgba(176, 162, 206, 0.92)');
    ctx.fillStyle = g;
    for (const [cx, cy, r] of puffs) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, TAU);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.roundRect(54, h - 108, w - 108, 70, 34);
    ctx.fill();

    // Trim underside cleanly into a graceful flat papercut cloud base!
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillRect(0, h - 38, w, 40);
    ctx.restore();

    applyPaperTooth(ctx, w, h, 0.65);
  });
}

/* ==========================================================================
   4. CHAPTER I — 3-PLANE 3D POP-UP CRYSTAL CASTLE + CAMILLE ON BALCONY
   ========================================================================== */

export function makeCastleLayerTex(layer = 0) {
  return makeCanvasTex(1024, 1024, (ctx, w, h) => {
    const cx = w * 0.5;
    const base = h - 24;

    if (layer === 0) {
      // REAR LAYER: Soaring ivory-silver crystal spires & glowing aura behind
      const g = ctx.createRadialGradient(cx, base - 460, 40, cx, base - 460, 430);
      g.addColorStop(0, 'rgba(255, 245, 212, 0.58)');
      g.addColorStop(1, 'rgba(255, 245, 212, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, base - 460, 430, 0, TAU);
      ctx.fill();

      ctx.fillStyle = '#ddd4f2';
      // Far tall outer spires
      for (const dir of [-1, 1]) {
        const tx = cx + dir * 250;
        ctx.fillRect(tx - 38, base - 520, 76, 520);
        ctx.beginPath();
        ctx.moveTo(tx - 50, base - 520);
        ctx.lineTo(tx, base - 730);
        ctx.lineTo(tx + 50, base - 520);
        ctx.closePath();
        ctx.fill();
      }
      // Tallest soaring fairytale cathedral spire
      ctx.fillStyle = '#f2ecfa';
      ctx.fillRect(cx - 72, base - 640, 144, 640);
      ctx.beginPath();
      ctx.moveTo(cx - 94, base - 640);
      ctx.lineTo(cx, base - 920);
      ctx.lineTo(cx + 94, base - 640);
      ctx.closePath();
      ctx.fill();

      // Delicate flying buttress arches
      ctx.strokeStyle = '#efe8f9';
      ctx.lineWidth = 14;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + dir * 70, base - 420);
        ctx.quadraticCurveTo(cx + dir * 165, base - 410, cx + dir * 215, base - 270);
        ctx.stroke();
      }

      // Glowing tall cathedral rose-arch window
      ctx.fillStyle = '#ffebb4';
      ctx.beginPath();
      ctx.arc(cx, base - 510, 32, Math.PI, 0);
      ctx.lineTo(cx + 32, base - 410);
      ctx.lineTo(cx - 32, base - 410);
      ctx.closePath();
      ctx.fill();

      // Gold finial stars at spire peaks
      ctx.fillStyle = '#f7d88c';
      drawFourPointStar(ctx, cx, base - 940, 24);
      drawFourPointStar(ctx, cx - 250, base - 746, 15);
      drawFourPointStar(ctx, cx + 250, base - 746, 15);
    } else if (layer === 1) {
      // MID LAYER: Cream storybook twin keeps, battlements & fluttering gold pennants
      ctx.fillStyle = '#faf4e8';
      ctx.fillRect(cx - 310, base - 340, 620, 340);
      ctx.fillRect(cx - 190, base - 520, 118, 520);
      ctx.fillRect(cx + 72, base - 520, 118, 520);

      // Conical storybook roofs
      for (const tx of [cx - 131, cx + 131]) {
        ctx.beginPath();
        ctx.moveTo(tx - 72, base - 520);
        ctx.lineTo(tx, base - 715);
        ctx.lineTo(tx + 72, base - 520);
        ctx.closePath();
        ctx.fill();
        // Gilded pennant
        ctx.fillStyle = '#e7c16c';
        ctx.beginPath();
        ctx.moveTo(tx, base - 715);
        ctx.lineTo(tx, base - 760);
        ctx.lineTo(tx + 62, base - 744);
        ctx.lineTo(tx, base - 728);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#faf4e8';
      }

      // Parapet crenellations
      for (let x = cx - 304; x <= cx + 276; x += 42) {
        ctx.fillRect(x, base - 368, 24, 30);
      }

      // Glowing illuminated gothic lancet windows
      ctx.fillStyle = '#ffdf92';
      for (const [wx, wy, ww, wh] of [
        [cx - 131, base - 430, 34, 72],
        [cx + 131, base - 430, 34, 72],
        [cx - 245, base - 255, 26, 56],
        [cx + 245, base - 255, 26, 56],
        [cx, base - 275, 42, 74]
      ]) {
        ctx.beginPath();
        ctx.arc(wx, wy, ww * 0.5, Math.PI, 0);
        ctx.lineTo(wx + ww * 0.5, wy + wh);
        ctx.lineTo(wx - ww * 0.5, wy + wh);
        ctx.closePath();
        ctx.fill();
      }

      // Cutout dark-violet grand vaulted castle gateway
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(cx, base - 132, 68, Math.PI, 0);
      ctx.lineTo(cx + 68, base);
      ctx.lineTo(cx - 68, base);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Gold filigree moldings
      ctx.strokeStyle = 'rgba(214, 172, 92, 0.72)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(cx - 310, base - 340); ctx.lineTo(cx + 310, base - 340);
      ctx.moveTo(cx - 190, base - 520); ctx.lineTo(cx - 72, base - 520);
      ctx.moveTo(cx + 72, base - 520); ctx.lineTo(cx + 190, base - 520);
      ctx.stroke();
    } else {
      // FRONT LAYER: Sculpted misty cloud base & curved storybook stone bridge!
      ctx.fillStyle = '#33265a';
      ctx.beginPath();
      ctx.moveTo(40, base);
      ctx.quadraticCurveTo(220, base - 150, cx, base - 120);
      ctx.quadraticCurveTo(w - 220, base - 150, w - 40, base);
      ctx.closePath();
      ctx.fill();

      // Cutout bridge arch underneath
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(cx, base + 10, 120, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = 'rgba(234, 224, 255, 0.6)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(40, base);
      ctx.quadraticCurveTo(220, base - 150, cx, base - 120);
      ctx.quadraticCurveTo(w - 220, base - 150, w - 40, base);
      ctx.stroke();
    }

    applyPaperTooth(ctx, w, h, 0.78);
  });
}

/** Foreground left backlit papercut silhouette of Camille on a lacy stone balcony reading fairy tales */
export function makeCamilleBalconyTex() {
  return makeCanvasTex(720, 820, (ctx, w, h) => {
    const base = h - 10;

    // Ornate carved storybook stone balcony & arched balustrade on left side
    ctx.fillStyle = '#1f153b';
    ctx.fillRect(0, base - 270, 440, 270);
    // Decorative stone cornice & railing posts
    ctx.fillRect(0, base - 294, 465, 28);
    ctx.fillRect(0, base - 418, 460, 16);
    for (let rx = 28; rx <= 425; rx += 54) {
      ctx.fillRect(rx, base - 406, 16, 118);
    }

    // Backlit glowing fairy-tale book silhouette & young Camille leaning on the balustrade!
    const gx = 292;
    const gy = base - 462;

    // Warm magical storybook glow blooming upward from her open fairy-tale book!
    const bg = ctx.createRadialGradient(gx + 52, gy - 12, 8, gx + 52, gy - 40, 175);
    bg.addColorStop(0, 'rgba(255, 238, 186, 0.85)');
    bg.addColorStop(0.5, 'rgba(220, 206, 255, 0.35)');
    bg.addColorStop(1, 'rgba(220, 206, 255, 0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(gx + 52, gy - 40, 175, 0, TAU);
    ctx.fill();

    // Silhouette of Camille (graceful wavy hair, flowing evening dress/cape, looking out toward castle!)
    ctx.fillStyle = '#181030';
    // Dress & torso
    ctx.beginPath();
    ctx.moveTo(gx - 58, base - 290);
    ctx.quadraticCurveTo(gx - 42, gy + 16, gx - 16, gy - 44);
    ctx.lineTo(gx + 22, gy - 40);
    ctx.quadraticCurveTo(gx + 36, gy + 24, gx + 48, base - 290);
    ctx.closePath();
    ctx.fill();

    // Head in gentle profile gazing right toward the crystal castle
    ctx.beginPath();
    ctx.arc(gx + 6, gy - 82, 30, 0, TAU);
    ctx.fill();
    // Flowing wavy hair cascading behind shoulder
    ctx.beginPath();
    ctx.moveTo(gx - 12, gy - 104);
    ctx.bezierCurveTo(gx - 54, gy - 84, gx - 64, gy - 22, gx - 34, gy + 10);
    ctx.quadraticCurveTo(gx - 12, gy - 26, gx - 6, gy - 68);
    ctx.closePath();
    ctx.fill();

    // Outstretched arms holding an open luminous storybook!
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#181030';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(gx + 10, gy - 24);
    ctx.quadraticCurveTo(gx + 46, gy - 8, gx + 66, gy - 24);
    ctx.stroke();

    // Open glowing storybook pages
    ctx.fillStyle = '#fff5dc';
    ctx.beginPath();
    ctx.moveTo(gx + 48, gy - 22);
    ctx.quadraticCurveTo(gx + 68, gy - 46, gx + 96, gy - 32);
    ctx.lineTo(gx + 86, gy - 8);
    ctx.quadraticCurveTo(gx + 66, gy - 18, gx + 48, gy - 22);
    ctx.closePath();
    ctx.fill();

    // Tiny floating paper stars rising out of the open fairy tale!
    ctx.fillStyle = '#ffeeb8';
    for (const [sx, sy, sr] of [
      [gx + 88, gy - 72, 10],
      [gx + 124, gy - 118, 14],
      [gx + 168, gy - 164, 9],
      [gx + 104, gy - 166, 7]
    ]) {
      drawFourPointStar(ctx, sx, sy, sr);
    }

    // Crisp illuminated silver-lavender paper rim along balcony & silhouette
    ctx.strokeStyle = 'rgba(240, 232, 255, 0.56)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, base - 418);
    ctx.lineTo(460, base - 418);
    ctx.stroke();

    applyPaperTooth(ctx, w, h, 0.82);
  });
}

/* ==========================================================================
   5. CHAPTER II — PLAYFUL CARDBOARD KNIGHT STANDEE + ARTHUR & SQUEAKY BICYCLE
   ========================================================================== */

export function makeCardboardKnightTex() {
  return makeCanvasTex(960, 1024, (ctx, w, h) => {
    const cx = w * 0.5;
    const base = h - 18;

    // Thick cream/kraft die-cut cardboard theater standee halo!
    ctx.fillStyle = '#f4ebd6';
    ctx.strokeStyle = '#d3a754';
    ctx.lineWidth = 7;

    ctx.beginPath();
    ctx.moveTo(cx - 310, base);
    ctx.lineTo(cx - 285, base - 92);
    // Rearing horse rump & sweeping tail
    ctx.quadraticCurveTo(cx - 355, base - 210, cx - 250, base - 360);
    // Knight flowing cape & tall dramatic plumed helm
    ctx.quadraticCurveTo(cx - 170, base - 520, cx - 80, base - 640);
    ctx.quadraticCurveTo(cx - 50, base - 790, cx + 12, base - 805);
    ctx.quadraticCurveTo(cx + 80, base - 790, cx + 88, base - 660);
    // Gleaming raised jousting lance & crimson pennant
    ctx.lineTo(cx + 245, base - 910);
    ctx.lineTo(cx + 390, base - 855);
    ctx.lineTo(cx + 350, base - 770);
    ctx.lineTo(cx + 152, base - 610);
    // Rearing stallion head & lifted hooves
    ctx.quadraticCurveTo(cx + 280, base - 560, cx + 335, base - 410);
    ctx.quadraticCurveTo(cx + 365, base - 280, cx + 288, base - 105);
    ctx.lineTo(cx + 310, base);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner storybook midnight-violet woodblock engraving of the overly-dramatic Prince!
    ctx.fillStyle = '#22173d';
    // Rearing White Stallion body silhouette
    ctx.beginPath();
    ctx.moveTo(cx - 205, base - 82);
    ctx.lineTo(cx - 176, base - 255);
    ctx.quadraticCurveTo(cx - 210, base - 385, cx - 72, base - 398);
    ctx.lineTo(cx + 88, base - 405);
    ctx.quadraticCurveTo(cx + 188, base - 505, cx + 252, base - 488);
    ctx.quadraticCurveTo(cx + 288, base - 455, cx + 250, base - 398);
    ctx.quadraticCurveTo(cx + 206, base - 360, cx + 165, base - 295);
    // Prancing front leg
    ctx.lineTo(cx + 275, base - 210);
    ctx.lineTo(cx + 248, base - 165);
    ctx.lineTo(cx + 140, base - 235);
    ctx.lineTo(cx + 158, base - 78);
    ctx.lineTo(cx + 110, base - 78);
    ctx.lineTo(cx + 76, base - 230);
    ctx.lineTo(cx - 95, base - 230);
    ctx.lineTo(cx - 156, base - 82);
    ctx.closePath();
    ctx.fill();

    // Gilded stallion mane & sweeping tail
    ctx.strokeStyle = '#e4bd68';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 196, base - 350);
    ctx.bezierCurveTo(cx - 295, base - 325, cx - 305, base - 205, cx - 255, base - 135);
    ctx.stroke();

    // Knight in Shining Armor seated atop stallion
    ctx.fillStyle = '#33235a';
    ctx.beginPath();
    ctx.roundRect(cx - 70, base - 635, 126, 240, 22);
    ctx.fill();
    // Visored helmet
    ctx.beginPath();
    ctx.arc(cx - 4, base - 692, 52, 0, TAU);
    ctx.fill();
    // Visor metallic glint
    ctx.fillStyle = '#f8e6b8';
    ctx.fillRect(cx + 12, base - 702, 34, 12);

    // Absurdly grandiose golden feathered helmet plume!
    ctx.fillStyle = '#e5be6a';
    ctx.beginPath();
    ctx.moveTo(cx - 20, base - 742);
    ctx.quadraticCurveTo(cx - 115, base - 790, cx - 132, base - 695);
    ctx.quadraticCurveTo(cx - 72, base - 720, cx - 18, base - 706);
    ctx.closePath();
    ctx.fill();

    // Lance & fluttering crimson fairy-tale flag ("PRINCE™")
    ctx.strokeStyle = '#d4a142';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(cx + 42, base - 512);
    ctx.lineTo(cx + 245, base - 878);
    ctx.stroke();

    ctx.fillStyle = '#bf4c60';
    ctx.beginPath();
    ctx.moveTo(cx + 220, base - 835);
    ctx.lineTo(cx + 358, base - 820);
    ctx.lineTo(cx + 322, base - 788);
    ctx.lineTo(cx + 352, base - 755);
    ctx.lineTo(cx + 195, base - 782);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fff6e4';
    ctx.font = '600 22px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PRINCE™', cx + 270, base - 782);

    // Visible cardboard dashed fold hinge & playful theater prop caption at foot!
    ctx.strokeStyle = 'rgba(92, 68, 44, 0.45)';
    ctx.setLineDash([14, 10]);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 290, base - 54);
    ctx.lineTo(cx + 290, base - 54);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#6b533c';
    ctx.font = '600 22px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PROP NO. 01 · FAIRY-TALE EXPECTATION', cx, base - 26);

    applyPaperTooth(ctx, w, h, 0.85);
  });
}

/** Heartwarming backlit papercut silhouette of Arthur beside his vintage slate-blue bicycle & warm brioche */
export function makeArthurBicycleTex() {
  return makeCanvasTex(1120, 820, (ctx, w, h) => {
    const cx = w * 0.5;
    const base = h - 22;

    // Warm radiant candlelit honey-apricot spotlight halo behind Arthur!
    const aura = ctx.createRadialGradient(cx, base - 320, 40, cx, base - 320, 450);
    aura.addColorStop(0, 'rgba(255, 240, 192, 0.82)');
    aura.addColorStop(0.55, 'rgba(248, 184, 118, 0.34)');
    aura.addColorStop(1, 'rgba(248, 184, 118, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, base - 320, 450, 0, TAU);
    ctx.fill();

    // Sculpted scalloped warm-cream storybook backdrop arch framing Arthur & his bicycle
    ctx.fillStyle = '#fff4df';
    ctx.strokeStyle = '#e3b868';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, base - 310, 340, Math.PI, 0);
    ctx.lineTo(cx + 340, base);
    ctx.lineTo(cx - 340, base);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner recessed warm apricot backlit window
    const winG = ctx.createRadialGradient(cx, base - 310, 30, cx, base - 310, 315);
    winG.addColorStop(0, '#fff7dc');
    winG.addColorStop(0.6, '#f6be82');
    winG.addColorStop(1, '#c97664');
    ctx.fillStyle = winG;
    ctx.beginPath();
    ctx.arc(cx, base - 310, 310, Math.PI, 0);
    ctx.lineTo(cx + 310, base - 22);
    ctx.lineTo(cx - 310, base - 22);
    ctx.closePath();
    ctx.fill();

    // Silhouette of Arthur (warm relaxed chore coat, tousled curly hair, holding a steaming coffee cup!)
    const ax = cx - 96;
    ctx.fillStyle = '#2b1b2e';
    // Legs & trousers
    ctx.fillRect(ax - 38, base - 220, 34, 198);
    ctx.fillRect(ax + 8, base - 220, 34, 198);
    // Chore jacket torso
    ctx.beginPath();
    ctx.roundRect(ax - 56, base - 424, 116, 215, 28);
    ctx.fill();
    // Head & tousled curly hair looking happily toward the right
    ctx.beginPath();
    ctx.arc(ax + 4, base - 478, 44, 0, TAU);
    ctx.fill();
    for (const [hx, hy, hr] of [
      [-26, -505, 18], [-8, -520, 20], [16, -518, 19], [34, -502, 16], [-34, -482, 16]
    ]) {
      ctx.beginPath();
      ctx.arc(ax + hx, base + hy, hr, 0, TAU);
      ctx.fill();
    }
    // Extended hand holding a steaming espresso mug
    ctx.lineWidth = 22;
    ctx.strokeStyle = '#2b1b2e';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ax + 34, base - 372);
    ctx.lineTo(ax + 98, base - 332);
    ctx.stroke();

    // Little cream espresso mug & rising golden steam swirls!
    ctx.fillStyle = '#fff8ea';
    ctx.fillRect(ax + 96, base - 356, 30, 32);
    ctx.strokeStyle = '#fff8ea';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(ax + 126, base - 340, 8, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 248, 226, 0.85)';
    ctx.lineWidth = 3;
    for (const sx of [ax + 104, ax + 116]) {
      ctx.beginPath();
      ctx.moveTo(sx, base - 366);
      ctx.bezierCurveTo(sx - 12, base - 392, sx + 14, base - 418, sx - 2, base - 446);
      ctx.stroke();
    }

    // Arthur's iconic vintage SLATE-BLUE SECONDHAND BICYCLE right beside him!
    const bx = cx + 92;
    const wy = base - 114;
    const wr = 92;

    // Two spoked wheels
    for (const wx of [bx - 128, bx + 128]) {
      ctx.strokeStyle = '#fff8ea';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(wx, wy, wr, 0, TAU);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 248, 232, 0.55)';
      ctx.lineWidth = 2.2;
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * TAU;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx + Math.cos(a) * wr, wy + Math.sin(a) * wr);
        ctx.stroke();
      }
    }

    // Vintage slate-blue steel diamond frame!
    ctx.strokeStyle = '#4e7c96';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(bx - 128, wy);
    ctx.lineTo(bx - 22, wy - 126);
    ctx.lineTo(bx + 98, wy - 126);
    ctx.lineTo(bx + 128, wy);
    ctx.moveTo(bx - 22, wy - 126);
    ctx.lineTo(bx + 10, wy);
    ctx.lineTo(bx - 128, wy);
    ctx.moveTo(bx + 10, wy);
    ctx.lineTo(bx + 98, wy - 126);
    ctx.stroke();

    // Warm leather saddle & vintage curved handlebars
    ctx.strokeStyle = '#a86938';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(bx - 48, wy - 150);
    ctx.lineTo(bx + 2, wy - 150);
    ctx.moveTo(bx + 86, wy - 156);
    ctx.lineTo(bx + 122, wy - 156);
    ctx.quadraticCurveTo(bx + 150, wy - 156, bx + 138, wy - 124);
    ctx.stroke();

    // Front wicker basket overflowing with a warm golden paper bag of brioche!
    ctx.fillStyle = '#e4be84';
    ctx.strokeStyle = '#fff7e6';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(bx + 124, wy - 154, 62, 56, 6);
    ctx.fill();
    ctx.stroke();
    // Golden brioche crown peeking out of the paper bag
    ctx.fillStyle = '#f2a656';
    ctx.beginPath();
    ctx.arc(bx + 155, wy - 160, 22, Math.PI, 0);
    ctx.fill();

    // Cute tiny musical squeak note floating above front wheel
    ctx.fillStyle = '#fff9ec';
    ctx.font = 'italic 600 32px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('♪ squeak', bx + 195, wy - 44);

    applyPaperTooth(ctx, w, h, 0.78);
  });
}

/* ==========================================================================
   6. CHAPTER III — THORNY BRIAR FOREST WINGS + 5TH-FLOOR STAIRWELL LANTERN
   ========================================================================== */

export function makeThornyWingTex(side = -1, foreground = true) {
  return makeCanvasTex(860, 960, (ctx, w, h) => {
    // side = -1 => left wing covering right half toward center; side = +1 => right wing covering left half
    const fill = foreground ? '#17102a' : '#2d204a';
    const rim = foreground ? 'rgba(246, 214, 152, 0.56)' : 'rgba(220, 206, 250, 0.42)';

    ctx.fillStyle = fill;
    ctx.beginPath();
    const outerX = side < 0 ? 0 : w;
    const innerX = side < 0 ? w - 75 : 75;
    ctx.moveTo(outerX, 0);
    ctx.lineTo(innerX, 0);

    // Sweeping jagged enchanted bramble & curling thorn edge!
    const steps = 12;
    for (let i = 1; i <= steps; i++) {
      const f = i / steps;
      const y = f * h;
      const py = ((i - 1) / steps) * h;
      const midY = (y + py) * 0.5;
      const thorn = (i % 2 === 0 ? 72 : -26) * (side < 0 ? 1 : -1);
      ctx.quadraticCurveTo(innerX + thorn, midY, innerX + Math.sin(f * Math.PI) * 18 * (side < 0 ? 1 : -1), y);
    }
    ctx.lineTo(outerX, h);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = rim;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Stylized coiled fairy-tale dragon wing silhouette carved into left foreground bramble
    if (foreground && side < 0) {
      ctx.fillStyle = 'rgba(248, 224, 174, 0.14)';
      ctx.beginPath();
      ctx.moveTo(w - 220, h * 0.36);
      ctx.quadraticCurveTo(w - 390, h * 0.22, w - 480, h * 0.34);
      ctx.quadraticCurveTo(w - 370, h * 0.38, w - 310, h * 0.48);
      ctx.quadraticCurveTo(w - 200, h * 0.44, w - 160, h * 0.34);
      ctx.closePath();
      ctx.fill();
    }

    // Perforated starlight pinholes peeking through thick forest foliage
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 20; i++) {
      const px = side < 0 ? 80 + ((i * 113) % (w - 240)) : 160 + ((i * 113) % (w - 240));
      const py = 80 + ((i * 179) % (h - 180));
      ctx.beginPath();
      ctx.arc(px, py, 2.5 + (i % 3) * 1.4, 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    applyPaperTooth(ctx, w, h, 0.85);
  });
}

/** Foreground arched limestone doorway & wrought-iron staircase railing */
export function makeStairwellFrameTex() {
  return makeCanvasTex(1120, 880, (ctx, w, h) => {
    const cx = w * 0.5;

    // Dark blue-slate storm stairwell surround with warm illuminated central stone arch!
    ctx.fillStyle = '#1d1630';
    ctx.beginPath();
    ctx.roundRect(60, 20, w - 120, h - 20, [260, 260, 0, 0]);
    ctx.fill();

    // Cut out grand arched stairwell opening
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(cx, 350, 320, Math.PI, 0);
    ctx.lineTo(cx + 320, h - 10);
    ctx.lineTo(cx - 320, h - 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Warm lantern-lit rim along the stone arch cutout
    ctx.strokeStyle = 'rgba(255, 224, 152, 0.78)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, 350, 320, Math.PI, 0);
    ctx.lineTo(cx + 320, h - 10);
    ctx.moveTo(cx - 320, 350);
    ctx.lineTo(cx - 320, h - 10);
    ctx.stroke();

    // Ornate wrought-iron European staircase handrail sweeping along lower-left curve
    ctx.strokeStyle = '#181028';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(cx - 320, h - 220);
    ctx.quadraticCurveTo(cx - 190, h - 180, cx - 120, h - 10);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const x = cx - 300 + i * 32;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x, h - 210 + i * 28);
      ctx.lineTo(x, h - 10);
      ctx.stroke();
    }

    applyPaperTooth(ctx, w, h, 0.82);
  });
}

/** Inner glowing 5th-floor stairwell scene: Arthur & Camille laughing on steps over warm brioche under a hanging lantern! */
export function makeStairwellCoupleTex() {
  return makeCanvasTex(1024, 880, (ctx, w, h) => {
    const cx = w * 0.5;
    const base = h - 16;

    // Glowing candlelit lantern-amber backdrop shaped cleanly inside arch
    const bg = ctx.createRadialGradient(cx, 275, 24, cx, 360, 440);
    bg.addColorStop(0, '#fff9de');
    bg.addColorStop(0.32, '#ffd68c');
    bg.addColorStop(0.7, '#d4825e');
    bg.addColorStop(1, '#3d2438');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(cx, 350, 355, Math.PI, 0);
    ctx.lineTo(cx + 355, base);
    ctx.lineTo(cx - 355, base);
    ctx.closePath();
    ctx.fill();

    // Layered papercut European limestone staircase steps rising behind them!
    const stepColors = ['#8c5454', '#72404a', '#583040', '#402236', '#2c182c'];
    for (let i = 0; i < stepColors.length; i++) {
      const sy = base - 250 + i * 50;
      ctx.fillStyle = stepColors[i];
      ctx.fillRect(cx - 355, sy, 710, 52);
      ctx.strokeStyle = 'rgba(255, 236, 186, 0.34)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 355, sy);
      ctx.lineTo(cx + 355, sy);
      ctx.stroke();
    }

    // Hanging golden brass paper stairwell lantern glowing overhead!
    const lx = cx;
    const ly = 212;
    ctx.strokeStyle = '#332032';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(lx, 12);
    ctx.lineTo(lx, ly - 56);
    ctx.stroke();

    // Lantern glow halo
    const lg = ctx.createRadialGradient(lx, ly, 8, lx, ly, 165);
    lg.addColorStop(0, 'rgba(255, 252, 232, 0.96)');
    lg.addColorStop(0.45, 'rgba(255, 214, 120, 0.56)');
    lg.addColorStop(1, 'rgba(255, 192, 92, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lx, ly, 165, 0, TAU);
    ctx.fill();

    // Lantern cut-paper cage
    ctx.fillStyle = '#2d1c30';
    ctx.fillRect(lx - 30, ly - 58, 60, 12);
    ctx.fillRect(lx - 26, ly + 42, 52, 10);
    ctx.strokeStyle = '#2d1c30';
    ctx.lineWidth = 5;
    ctx.strokeRect(lx - 26, ly - 46, 52, 88);
    ctx.fillStyle = '#fff9df';
    ctx.fillRect(lx - 20, ly - 40, 40, 76);

    // Warm backlit silhouettes of ARTHUR (left) & CAMILLE (right) seated side-by-side laughing over brioche!
    const sitY = base - 160;
    ctx.fillStyle = '#201328';

    // Arthur seated left leaning warmly toward Camille
    ctx.beginPath();
    ctx.roundRect(cx - 165, sitY - 122, 114, 162, 32);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx - 102, sitY - 166, 44, 0, TAU);
    ctx.fill();
    // Tousled hair
    for (const [hx, hy, hr] of [[-128, -192, 16], [-108, -206, 18], [-82, -202, 16]]) {
      ctx.beginPath();
      ctx.arc(cx + hx, sitY + hy, hr, 0, TAU);
      ctx.fill();
    }

    // Camille seated right laughing warmly, wavy hair, cream-rimmed coat silhouette
    ctx.beginPath();
    ctx.roundRect(cx + 50, sitY - 114, 112, 154, 34);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 98, sitY - 156, 40, 0, TAU);
    ctx.fill();
    // Wavy cascading hair
    ctx.beginPath();
    ctx.moveTo(cx + 114, sitY - 186);
    ctx.bezierCurveTo(cx + 162, sitY - 162, cx + 168, sitY - 96, cx + 148, sitY - 52);
    ctx.lineTo(cx + 92, sitY - 90);
    ctx.closePath();
    ctx.fill();

    // Glowing paper bag of warm brioche shared right between their outstretched hands!
    ctx.fillStyle = '#f8dfaa';
    ctx.strokeStyle = '#fff9eb';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 34, sitY - 18);
    ctx.lineTo(cx - 26, sitY - 96);
    ctx.lineTo(cx + 26, sitY - 96);
    ctx.lineTo(cx + 34, sitY - 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Warm golden steam curls rising from the brioche bag between their smiles
    ctx.strokeStyle = 'rgba(255, 250, 232, 0.9)';
    ctx.lineWidth = 3.5;
    for (const sx of [cx - 10, cx + 8]) {
      ctx.beginPath();
      ctx.moveTo(sx, sitY - 106);
      ctx.bezierCurveTo(sx - 12, sitY - 134, sx + 14, sitY - 154, sx, sitY - 182);
      ctx.stroke();
    }

    // Tiny fifth-floor wall plaque ("5e ÉTAGE")
    ctx.fillStyle = 'rgba(255, 244, 212, 0.72)';
    ctx.font = '600 20px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('5e ÉTAGE · STORM POWER OUTAGE', cx, base - 34);

    applyPaperTooth(ctx, w, h, 0.75);
  });
}

/* ==========================================================================
   7. CHAPTER IV — UNFOLDING CROWN HALVES + LAKE GENEVA ARCHES + COUPLE
   ========================================================================== */

export function makeCrownHalfTex(side = -1) {
  return makeCanvasTex(620, 620, (ctx, w, h) => {
    // side = -1 => left half anchored near right edge (x = w); side = +1 => right half anchored near left edge (x = 0)
    const cg = ctx.createLinearGradient(0, 80, w, h - 80);
    cg.addColorStop(0, '#fae8b6');
    cg.addColorStop(0.5, '#e5bc64');
    cg.addColorStop(1, '#c8923a');
    ctx.fillStyle = cg;

    ctx.beginPath();
    if (side < 0) {
      ctx.moveTo(w, h - 100);
      ctx.lineTo(135, h - 100);
      ctx.lineTo(75, 200);
      ctx.lineTo(290, 345);
      ctx.lineTo(w, 105);
      ctx.closePath();
    } else {
      ctx.moveTo(0, h - 100);
      ctx.lineTo(w - 135, h - 100);
      ctx.lineTo(w - 75, 200);
      ctx.lineTo(w - 290, 345);
      ctx.lineTo(0, 105);
      ctx.closePath();
    }
    ctx.fill();
    ctx.strokeStyle = '#fff9eb';
    ctx.lineWidth = 5;
    ctx.stroke();

    // Glowing cut star jewels atop crown points
    ctx.fillStyle = '#fffdf6';
    if (side < 0) {
      drawFourPointStar(ctx, 75, 165, 28);
      drawFourPointStar(ctx, 250, h - 155, 18);
    } else {
      drawFourPointStar(ctx, w - 75, 165, 28);
      drawFourPointStar(ctx, w - 250, h - 155, 18);
    }

    applyPaperTooth(ctx, w, h, 0.75);
  });
}

/** Monumental intertwined Lake Geneva Orangerie papercut arches + twinkling paper festoons */
export function makeLakeArchesTex() {
  return makeCanvasTex(1320, 920, (ctx, w, h) => {
    const cx = w * 0.5;
    const base = h - 18;
    const span = 380;
    const springY = 420;

    // Warm golden backlight glow bathing the arches
    const aura = ctx.createRadialGradient(cx, 420, 40, cx, 420, 520);
    aura.addColorStop(0, 'rgba(255, 244, 202, 0.78)');
    aura.addColorStop(0.55, 'rgba(248, 198, 126, 0.28)');
    aura.addColorStop(1, 'rgba(248, 198, 126, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, 420, 520, 0, TAU);
    ctx.fill();

    // Two grand intertwined cream-and-gold lakeside stone-paper arches!
    for (const dir of [-1, 1]) {
      const ax = cx + dir * 78;
      ctx.strokeStyle = '#faf0d6';
      ctx.lineWidth = 28;
      ctx.beginPath();
      ctx.moveTo(ax - span, base);
      ctx.lineTo(ax - span, springY);
      ctx.arc(ax, springY, span, Math.PI, 0);
      ctx.lineTo(ax + span, base);
      ctx.stroke();

      ctx.strokeStyle = '#dfb55c';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(ax - span + 18, base);
      ctx.lineTo(ax - span + 18, springY);
      ctx.arc(ax, springY, span - 18, Math.PI, 0);
      ctx.lineTo(ax + span - 18, base);
      ctx.stroke();
    }

    // Sweeping festoon wire & tiny glowing paper fairy lights draped across the arch
    ctx.strokeStyle = 'rgba(255, 240, 202, 0.7)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - 420, 340);
    ctx.quadraticCurveTo(cx, 465, cx + 420, 340);
    ctx.stroke();

    for (let i = 1; i <= 9; i++) {
      const f = i / 10;
      const lx = (cx - 420) + f * 840;
      const ly = 340 + 4 * f * (1 - f) * 62;
      const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 26);
      g.addColorStop(0, '#fffdf4');
      g.addColorStop(0.5, 'rgba(255, 218, 134, 0.7)');
      g.addColorStop(1, 'rgba(255, 218, 134, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, ly, 26, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#fffef8';
      ctx.beginPath();
      ctx.arc(lx, ly, 6, 0, TAU);
      ctx.fill();
    }

    // Graceful backlit silhouette of Arthur & Camille standing hand-in-hand beneath the arches!
    const floorY = base - 16;
    ctx.fillStyle = '#24162c';
    // Arthur (left)
    ctx.beginPath();
    ctx.roundRect(cx - 118, floorY - 260, 74, 260, 20);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx - 76, floorY - 298, 32, 0, TAU);
    ctx.fill();

    // Camille (right, flowing silk gown silhouette)
    ctx.beginPath();
    ctx.moveTo(cx + 56, floorY - 242);
    ctx.lineTo(cx + 114, floorY - 242);
    ctx.lineTo(cx + 148, floorY);
    ctx.lineTo(cx + 28, floorY);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 76, floorY - 280, 30, 0, TAU);
    ctx.fill();

    // Joined hands right at the warm glowing center!
    ctx.strokeStyle = '#24162c';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 52, floorY - 196);
    ctx.lineTo(cx, floorY - 178);
    ctx.lineTo(cx + 58, floorY - 194);
    ctx.stroke();

    // Radiant golden sparkle where their hands meet
    const hg = ctx.createRadialGradient(cx, floorY - 178, 4, cx, floorY - 178, 56);
    hg.addColorStop(0, 'rgba(255, 252, 232, 0.98)');
    hg.addColorStop(1, 'rgba(255, 220, 134, 0)');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(cx, floorY - 178, 56, 0, TAU);
    ctx.fill();

    applyPaperTooth(ctx, w, h, 0.78);
  });
}

/* ==========================================================================
   8. CHAPTER V — 3D POP-UP 35MM PRE-WEDDING PORTRAIT STANDEE
   ========================================================================== */

function drawCoverImage(ctx, img, x, y, w, h, focusY = 0.28) {
  if (!img || !img.complete || !img.naturalWidth) {
    ctx.fillStyle = '#261a38';
    ctx.fillRect(x, y, w, h);
    return;
  }
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  const ir = iw / ih;
  const tr = w / h;
  let sx = 0, sy = 0, sw = iw, sh = ih;
  if (ir > tr) {
    sw = ih * tr;
    sx = (iw - sw) * 0.5;
  } else {
    sh = iw / tr;
    sy = (ih - sh) * focusY;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

/** Create or refresh a crisp 3D cream-and-gold arched die-cut folio standee for a real 35mm photograph */
export function makePhotoStandeeTex(img, item, idx, total) {
  return makeCanvasTex(760, 940, (ctx, w, h) => {
    const cx = w * 0.5;
    const pad = 28;
    const fw = w - pad * 2;
    const R = fw * 0.5; // 352px true semicircular radius
    const springY = pad + R; // 380px — shared concentric center for EVERY arc!
    const botY = h - 22;

    const traceConcentricArch = (radius, bottom) => {
      ctx.beginPath();
      ctx.moveTo(cx - radius, bottom);
      ctx.lineTo(cx - radius, springY);
      ctx.arc(cx, springY, radius, Math.PI, 0);
      ctx.lineTo(cx + radius, bottom);
      ctx.closePath();
    };

    // 1. Cream heavyweight cotton papercut folio arch
    ctx.fillStyle = '#faf3e6';
    traceConcentricArch(R, botY);
    ctx.fill();

    // Outer embossed gold edge & concentric inner museum hairline (exact 14px uniform inset!)
    ctx.strokeStyle = '#d4a652';
    ctx.lineWidth = 4;
    traceConcentricArch(R, botY);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(182, 138, 72, 0.42)';
    ctx.lineWidth = 1.8;
    traceConcentricArch(R - 14, botY - 14);
    ctx.stroke();

    // 2. Mathematically concentric semicircular photo mat window (exact uniform 34px border all around!)
    const pR = R - 34; // 318px
    const pTop = springY - pR; // 62px
    const pBot = 720;
    const pw = pR * 2;
    const ph = pBot - pTop;

    ctx.save();
    traceConcentricArch(pR, pBot);
    ctx.clip();
    drawCoverImage(ctx, img, cx - pR, pTop, pw, ph, 0.24);

    // Subtle recessed museum mat bevel shadow along the top curve so the 35mm print sits behind the paper
    const topBevel = ctx.createLinearGradient(0, pTop, 0, pTop + 44);
    topBevel.addColorStop(0, 'rgba(20, 12, 28, 0.26)');
    topBevel.addColorStop(1, 'rgba(20, 12, 28, 0)');
    ctx.fillStyle = topBevel;
    ctx.fillRect(cx - pR, pTop, pw, 44);
    ctx.restore();

    // Crisp recessed museum mat bevel rim
    ctx.strokeStyle = 'rgba(182, 138, 72, 0.68)';
    ctx.lineWidth = 2.4;
    traceConcentricArch(pR, pBot);
    ctx.stroke();

    // 3. Editorial letterpress caption etched cleanly on the cotton-rag footer mat
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#8b6a46';
    ctx.font = '600 17px "Space Grotesk", sans-serif';
    ctx.fillText(
      `PLATE ${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}  ·  ${(item.location || '').toUpperCase()}`,
      cx,
      pBot + 26
    );

    ctx.fillStyle = '#221530';
    ctx.font = 'italic 600 38px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(item.title || '', cx, pBot + 54);

    ctx.fillStyle = '#5d4a5a';
    ctx.font = 'italic 400 22px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(item.note || '', cx, pBot + 102);

    applyPaperTooth(ctx, w, h, 0.36);
  });
}

/* ==========================================================================
   9. CHAPTER VI — CENTERPIECE POP-UP KINGDOM KEEPSAKE ARCH & MINIATURES
   ========================================================================== */

export function makeKeepsakeArchTex(img, cfg) {
  return makeCanvasTex(760, 980, (ctx, w, h) => {
    const cx = w * 0.5;
    const pad = 24;
    const fw = w - pad * 2;
    const R = fw * 0.5; // 356px true semicircular radius
    const springY = pad + R; // 380px — shared concentric center for EVERY arc!
    const botY = h - 22;

    const traceArch = (radius, bottom) => {
      ctx.beginPath();
      ctx.moveTo(cx - radius, bottom);
      ctx.lineTo(cx - radius, springY);
      ctx.arc(cx, springY, radius, Math.PI, 0);
      ctx.lineTo(cx + radius, bottom);
      ctx.closePath();
    };

    // 1. Deep midnight-plum velvet keepsake arch card
    ctx.fillStyle = '#150d24';
    traceArch(R, botY);
    ctx.fill();

    // Outer gilded border & exact concentric 14px inner hairline
    ctx.strokeStyle = '#e7c16c';
    ctx.lineWidth = 4.5;
    traceArch(R, botY);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(244, 212, 146, 0.32)';
    ctx.lineWidth = 1.8;
    traceArch(R - 14, botY - 14);
    ctx.stroke();

    // 2. Mathematically concentric semicircular photograph aperture (uniform 32px velvet frame all along curve!)
    const pR = R - 32; // 324px
    const pTop = springY - pR; // 56px
    const pBot = 468;
    const pw = pR * 2;
    const ph = pBot - pTop;

    ctx.save();
    traceArch(pR, pBot);
    ctx.clip();
    drawCoverImage(ctx, img, cx - pR, pTop, pw, ph, 0.24);

    // Seamless atmospheric velvet melt along the bottom edge so the twilight portrait integrates naturally!
    const fadeG = ctx.createLinearGradient(0, pBot - 92, 0, pBot + 2);
    fadeG.addColorStop(0, 'rgba(21, 13, 36, 0)');
    fadeG.addColorStop(0.65, 'rgba(21, 13, 36, 0.62)');
    fadeG.addColorStop(1, '#150d24');
    ctx.fillStyle = fadeG;
    ctx.fillRect(cx - pR, pBot - 92, pw, 96);

    // Subtle upper edge vignette for museum-grade recessed depth
    const topV = ctx.createLinearGradient(0, pTop, 0, pTop + 40);
    topV.addColorStop(0, 'rgba(12, 7, 22, 0.35)');
    topV.addColorStop(1, 'rgba(12, 7, 22, 0)');
    ctx.fillStyle = topV;
    ctx.fillRect(cx - pR, pTop, pw, 40);
    ctx.restore();

    // Delicate gilded arch rim strictly around the curved top & sides (open & seamless at melted base!)
    ctx.strokeStyle = 'rgba(244, 214, 148, 0.62)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx - pR, pBot - 24);
    ctx.lineTo(cx - pR, springY);
    ctx.arc(cx, springY, pR, Math.PI, 0);
    ctx.lineTo(cx + pR, pBot - 24);
    ctx.stroke();

    // Centered delicate storybook gold star divider separating portrait & engraving
    const divY = pBot + 6;
    ctx.strokeStyle = 'rgba(244, 212, 146, 0.36)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - 210, divY); ctx.lineTo(cx - 22, divY);
    ctx.moveTo(cx + 22, divY); ctx.lineTo(cx + 210, divY);
    ctx.stroke();
    ctx.fillStyle = '#f2cc78';
    drawFourPointStar(ctx, cx, divY, 9);

    // 3. Formal families & invitation engraving cleanly balanced inside velvet lower half
    const ty = divY + 30;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    ctx.fillStyle = '#e7c16c';
    ctx.font = '600 17px "Space Grotesk", sans-serif';
    ctx.fillText('TOGETHER WITH THEIR FAMILIES', cx, ty);

    ctx.fillStyle = 'rgba(255, 246, 230, 0.88)';
    ctx.font = 'italic 400 26px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Mr. Olivier Laurent & Mrs. Claire Laurent', cx, ty + 32);
    ctx.fillText('Mr. Marc Moreau & Mrs. Sophie Moreau', cx, ty + 64);

    ctx.fillStyle = '#fff9ee';
    ctx.font = 'italic 500 74px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(`${cfg.couple.groom.name} & ${cfg.couple.bride.name}`, cx, ty + 114);

    ctx.fillStyle = '#f6d489';
    ctx.font = '600 19px "Space Grotesk", sans-serif';
    ctx.fillText(cfg.dateDisplay.toUpperCase(), cx, ty + 208);

    ctx.fillStyle = 'rgba(255, 246, 232, 0.84)';
    ctx.font = 'italic 400 28px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(`${cfg.venue.name} · ${cfg.venue.region}`, cx, ty + 240);

    // Subtle gilded pill prompt at base
    const bw = 330;
    const bh = 46;
    const bx = cx - bw * 0.5;
    const by = botY - 82;
    ctx.fillStyle = 'rgba(244, 212, 146, 0.1)';
    ctx.strokeStyle = 'rgba(244, 212, 146, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fce6b0';
    ctx.font = '500 16px "Space Grotesk", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('VIEW SCHEDULE & DETAILS →', cx, by + bh * 0.5 + 1);
  }, { alphaMask: true });
}

export function makeCharmTex(wish) {
  return makeCanvasTex(300, 320, (ctx, w, h) => {
    // Grounded cleanly toward the bottom so the 3D plane hinges right on the storybook floor/hillside!
    drawPapercutCharm(ctx, w * 0.5, 206, {
      charm: wish.charm,
      tint: wish.tint,
      scale: 3.25,
      hovered: false,
      mine: Boolean(wish.mine),
      name: wish.name
    });
  }, { alphaMask: true });
}
