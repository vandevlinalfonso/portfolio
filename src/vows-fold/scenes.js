/**
 * Rich Hand-Crafted Paper-Cut & Watercolor Vignette Renderers for No. 05 · Fold
 * - Stage 2: Venetian Rainy Rialto Canal Backdrop + Climax Animations (Matteo Umbrella / Sofia Swallow)
 * - Stage 3B: Sofia's 4 Illustrated Paper-Cut Seasonal Vignettes (Florence Duomo, Winter Train, Lemon Pergola, Amalfi Sea)
 */
import { drawFinishedOrigamiUmbrella, drawFinishedOrigamiSwallow, drawOrigamiButterfly } from './origami.js';

const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const lerp = (a, b, t) => a + (b - a) * t;

/**
 * STAGE 2: Venetian Rialto Canal Backdrop & Living Climax Payoff
 * Transforms smoothly from atmospheric indigo rain into warm golden lagoon reflections
 * as Matteo's Origami Yellow Umbrella shelters both silhouettes, or as Sofia's Origami Paper
 * Swallow glides across the canal straight into Matteo's outstretched hand!
 */
export function drawVeniceMeetScene(ctx, s, { side, climax, step, t, reduced }) {
  const isMatteo = side === 'matteo';
  const cx = s.x + s.w * 0.5;
  const canalY = s.y + s.h * 0.7;
  const glow = clamp(climax, 0, 1);

  // 1. Atmospheric Venetian Dusk Watercolor Wash (cool rainy slate -> warm Venetian gold & terracotta on climax!)
  const skyG = ctx.createLinearGradient(s.x, s.y, s.x, canalY);
  if (glow > 0.05) {
    skyG.addColorStop(0, isMatteo ? `rgba(218, 198, 152, ${(0.22 * glow).toFixed(3)})` : `rgba(232, 166, 134, ${(0.24 * glow).toFixed(3)})`);
    skyG.addColorStop(1, `rgba(246, 214, 148, ${(0.34 * glow).toFixed(3)})`);
  } else {
    skyG.addColorStop(0, 'rgba(136, 158, 180, 0.14)');
    skyG.addColorStop(1, 'rgba(176, 192, 206, 0.08)');
  }
  ctx.fillStyle = skyG;
  ctx.fillRect(s.x, s.y, s.w, canalY - s.y);

  // Subtle Grand Canal watercolor band along lower third (kept clean above the bottom calligraphy line!)
  const waterH = s.h * 0.18;
  const waterG = ctx.createLinearGradient(s.x, canalY, s.x, canalY + waterH);
  waterG.addColorStop(0, glow > 0.2 ? 'rgba(148, 180, 198, 0.32)' : 'rgba(128, 154, 178, 0.22)');
  waterG.addColorStop(1, 'rgba(246, 239, 226, 0)');
  ctx.fillStyle = waterG;
  ctx.fillRect(s.x, canalY, s.w, waterH);

  // 2. Hand-Inked Rialto Stone Bridge Arch & Distant Venetian Palazzo Rooflines
  ctx.save();
  ctx.strokeStyle = isMatteo ? 'rgba(35, 61, 92, 0.34)' : 'rgba(164, 78, 54, 0.34)';
  ctx.fillStyle = isMatteo ? 'rgba(35, 61, 92, 0.08)' : 'rgba(164, 78, 54, 0.08)';
  ctx.lineWidth = 1.25;

  // Left & Right Venetian Vaporetto Stone Quays / Canopies
  const quayW = s.w * 0.24;
  ctx.fillRect(s.x + 14, canalY - 8, quayW, 10);
  ctx.fillRect(s.x + s.w - 14 - quayW, canalY - 8, quayW, 10);

  // Iconic Rialto central stone arch silhouette spanning the canal behind the origami paper
  const archR = Math.min(s.w * 0.24, 175);
  ctx.beginPath();
  ctx.arc(cx, canalY + 12, archR, Math.PI * 1.06, Math.PI * -0.06);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, canalY + 12, archR + 14, Math.PI * 1.08, Math.PI * -0.08);
  ctx.stroke();

  // Warm Venetian lantern reflections shimmering on the water (brightens vividly on climax!)
  for (let r = 0; r < 5; r++) {
    const ry = canalY + 7 + r * 6.5;
    const shift = reduced ? 0 : Math.sin(t * 1.8 + r * 1.1) * 9;
    const span = (128 - r * 18) * (0.65 + glow * 0.45);
    ctx.strokeStyle = glow > 0.2
      ? `rgba(218, 162, 62, ${(0.24 + glow * 0.38).toFixed(2)})`
      : 'rgba(64, 88, 114, 0.22)';
    ctx.lineWidth = glow > 0.2 ? 1.5 : 0.9;
    ctx.beginPath();
    ctx.moveTo(cx - span + shift, ry);
    ctx.lineTo(cx + span + shift, ry);
    ctx.stroke();
  }
  ctx.restore();

  // 3. Atmospheric Venetian Rain Streaks (softens & turns into warm drifting gold rain-motes on climax!)
  const rainAlpha = clamp(1 - glow * 0.85, 0.12, 0.65);
  ctx.save();
  ctx.strokeStyle = glow > 0.55
    ? `rgba(222, 174, 78, ${(0.24 * glow).toFixed(2)})`
    : `rgba(52, 78, 108, ${(0.22 * rainAlpha).toFixed(2)})`;
  ctx.lineWidth = 1;
  for (let i = 0; i < 24; i++) {
    const rx = s.x + 24 + ((i * 59.7 + (reduced ? 0 : t * 48)) % (s.w - 48));
    const ry = s.y + 28 + ((i * 37.3 + (reduced ? 0 : t * 185)) % (canalY - s.y - 36));
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 5, ry + (glow > 0.55 ? 6 : 14));
    ctx.stroke();
  }
  ctx.restore();

  // 4. Silhouettes of Matteo & Sofia on the Venetian Quays + Dramatic Climax Animation!
  const matteoX0 = s.x + s.w * 0.16;
  const sofiaX0 = s.x + s.w * 0.84;

  // On Matteo's climax, Sofia steps warmly across toward Matteo beneath the folded yellow umbrella!
  const matteoX = isMatteo ? lerp(matteoX0, cx - 22, clamp(glow * 1.25, 0, 1)) : matteoX0 + 18;
  const sofiaX = isMatteo ? lerp(sofiaX0, cx + 18, clamp(glow * 1.25, 0, 1)) : sofiaX0 - 18;
  const footY = canalY - 6;

  // Warm golden pool blooming behind the reunited couple on climax!
  if (glow > 0.05) {
    const poolX = isMatteo ? cx : matteoX;
    const poolY = footY - 38;
    const pg = ctx.createRadialGradient(poolX, poolY, 6, poolX, poolY, 130 * glow);
    pg.addColorStop(0, `rgba(255, 224, 136, ${(0.58 * glow).toFixed(2)})`);
    pg.addColorStop(0.55, `rgba(232, 168, 96, ${(0.24 * glow).toFixed(2)})`);
    pg.addColorStop(1, 'rgba(246, 239, 226, 0)');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(poolX, poolY, 130 * glow, 0, TAU);
    ctx.fill();
  }

  // Draw Matteo silhouette (trench coat + sketchbook)
  ctx.save();
  ctx.fillStyle = '#21344a';
  ctx.beginPath();
  ctx.arc(matteoX, footY - 46, 6.5, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(matteoX - 9, footY);
  ctx.lineTo(matteoX - 7, footY - 37);
  ctx.lineTo(matteoX + 7, footY - 37);
  ctx.lineTo(matteoX + 10, footY);
  ctx.closePath();
  ctx.fill();

  // Draw Sofia silhouette (flowing coat + scarf)
  ctx.fillStyle = '#7e3a28';
  ctx.beginPath();
  ctx.arc(sofiaX, footY - 44, 6.2, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(sofiaX - 11, footY);
  ctx.lineTo(sofiaX - 6, footY - 36);
  ctx.lineTo(sofiaX + 6, footY - 36);
  ctx.lineTo(sofiaX + 11, footY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // CLIMAX FLIGHT / SHELTER ANIMATION (when step === 3!)
  if (step >= 3) {
    const p = clamp(climax, 0, 1);
    const ease = 1 - Math.pow(1 - p, 3);
    if (isMatteo) {
      // Matteo's folded Pleated 3D Origami Yellow Umbrella glides smoothly right above both silhouettes!
      const ux = lerp(cx, cx - 2, ease);
      const uy = lerp(s.y + s.h * 0.44, footY - 64, ease);
      const uSize = lerp(110, 92, ease);
      drawFinishedOrigamiUmbrella(ctx, ux, uy, uSize, 1, 1);

      // Matteo's Prussian origami butterfly flutters joyously past the golden rain!
      const bx = lerp(s.x + s.w * 0.22, s.x + s.w * 0.78, ease);
      const by = s.y + s.h * 0.26 - Math.sin(ease * Math.PI) * 34 + Math.sin(t * 5) * 4;
      drawOrigamiButterfly(ctx, bx, by, {
        scale: 0.72,
        rotation: 0.25 + Math.cos(t * 4) * 0.12,
        flap: Math.sin(t * 14),
        altitude: 22,
        palette: 'matteo',
        alpha: clamp(p * 1.8, 0, 0.95)
      });
    } else {
      // Sofia's folded 3D Origami Paper Swallow launches from Sofia's quay, arcs high across the Rialto canal, and lands in Matteo's palm!
      const arcT = clamp(p * 1.15, 0, 1);
      const swX = lerp(sofiaX - 24, matteoX + 16, arcT);
      const swY = lerp(footY - 40, footY - 36, arcT) - Math.sin(arcT * Math.PI) * (s.h * 0.34);
      const rot = Math.PI + (0.45 - arcT * 0.85); // glides right-to-left across the canal!
      const flap = arcT < 0.94 ? Math.sin(t * 16) : 0.25;

      // Delicate dashed watercolor flight trail behind the gliding origami swallow
      ctx.save();
      ctx.strokeStyle = 'rgba(180, 86, 61, 0.42)';
      ctx.lineWidth = 1.3;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      for (let k = 0; k <= 18; k++) {
        const u = (k / 18) * arcT;
        const px = lerp(sofiaX - 24, matteoX + 16, u);
        const py = lerp(footY - 40, footY - 36, u) - Math.sin(u * Math.PI) * (s.h * 0.34);
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      drawFinishedOrigamiSwallow(ctx, swX, swY, lerp(44, 30, arcT), flap, rot);

      // Sofia's terracotta butterfly trails gently behind the swallow
      const bx = lerp(sofiaX, cx + 48, ease);
      const by = s.y + s.h * 0.24 - Math.sin(ease * Math.PI) * 24;
      drawOrigamiButterfly(ctx, bx, by, {
        scale: 0.72,
        rotation: -0.35 + Math.sin(t * 4) * 0.12,
        flap: Math.sin(t * 14),
        altitude: 20,
        palette: 'sofia',
        alpha: clamp(p * 1.8, 0, 0.95)
      });
    }
  }
}

/**
 * STAGE 3B (Sofia): Four Hand-Illustrated Paper-Cut Seasonal Vignettes
 * Pop softly into living watercolor & paper silhouettes inside each of the 4 quadrants as the compass turns!
 * qIdx: 0 = Autumn (Top-Right), 1 = Winter (Bot-Right), 2 = Spring (Bot-Left), 3 = Summer (Top-Left)
 */
export function drawSeasonVignette(ctx, qr, qIdx, bloom, t, reduced) {
  if (bloom <= 0.02) return;
  const cx = qr.x + qr.w * 0.5;
  const cy = qr.y + qr.h * 0.5;
  const b = clamp(bloom, 0, 1);
  const ease = 1 - Math.pow(1 - b, 3);

  ctx.save();
  ctx.beginPath();
  ctx.rect(qr.x, qr.y, qr.w, qr.h);
  ctx.clip();

  // Warm watercolor quadrant wash
  const washes = [
    ['rgba(218, 126, 78, 0.26)', 'rgba(242, 198, 134, 0.12)'],   // Autumn Florence
    ['rgba(58, 92, 132, 0.24)', 'rgba(132, 162, 196, 0.10)'],    // Winter Train
    ['rgba(126, 166, 110, 0.24)', 'rgba(234, 212, 124, 0.14)'],  // Spring Lemon Grove
    ['rgba(78, 152, 184, 0.24)', 'rgba(244, 206, 114, 0.16)']    // Summer Amalfi Sea
  ];
  const wg = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(qr.w, qr.h) * 0.85 * ease);
  wg.addColorStop(0, washes[qIdx][0]);
  wg.addColorStop(0.6, washes[qIdx][1]);
  wg.addColorStop(1, 'rgba(246, 239, 226, 0)');
  ctx.fillStyle = wg;
  ctx.fillRect(qr.x, qr.y, qr.w, qr.h);

  ctx.globalAlpha = ease;

  if (qIdx === 0) {
    // AUTUMN · FLORENCE — Paper-cut Brunelleschi Duomo dome + Tuscan cypress + drifting chestnut leaves!
    const baseY = qr.y + qr.h * 0.82;
    const dx = qr.x + qr.w * 0.62;
    ctx.save();
    ctx.translate(dx, baseY);
    ctx.scale(1, Math.max(0.05, ease));

    // Distant warm terracotta hill
    ctx.fillStyle = 'rgba(182, 106, 68, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 4, qr.w * 0.42, 22, 0, Math.PI, 0);
    ctx.fill();

    // Octagonal Duomo drum & terracotta ribbed dome
    ctx.fillStyle = '#efe4d0';
    ctx.strokeStyle = 'rgba(136, 70, 42, 0.55)';
    ctx.lineWidth = 1;
    ctx.fillRect(-30, -28, 60, 28);
    ctx.strokeRect(-30, -28, 60, 28);
    ctx.fillStyle = '#c46444';
    ctx.beginPath();
    ctx.moveTo(-32, -28);
    ctx.quadraticCurveTo(-28, -68, 0, -78);
    ctx.quadraticCurveTo(28, -68, 32, -28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // White marble lantern cupola spire
    ctx.fillStyle = '#fcf8ef';
    ctx.fillRect(-5, -88, 10, 11);
    ctx.beginPath();
    ctx.moveTo(-6, -88); ctx.lineTo(0, -98); ctx.lineTo(6, -88);
    ctx.closePath(); ctx.fill();

    // Slender autumn Tuscan cypresses flanking the dome
    ctx.fillStyle = '#5c6b4d';
    for (const [tx, th] of [[-52, 46], [-42, 34], [48, 42]]) {
      ctx.beginPath();
      ctx.moveTo(tx, 0);
      ctx.quadraticCurveTo(tx - 6, -th * 0.5, tx, -th);
      ctx.quadraticCurveTo(tx + 6, -th * 0.5, tx, 0);
      ctx.fill();
    }
    ctx.restore();

    // Drifting crisp folded autumn chestnut leaves
    for (let i = 0; i < 6; i++) {
      const lx = qr.x + 28 + ((i * 58 + (reduced ? 0 : t * 18)) % (qr.w - 42));
      const ly = qr.y + 34 + ((i * 39 + (reduced ? 0 : t * 13)) % (qr.h - 56));
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(i + (reduced ? 0 : t * 0.8));
      ctx.fillStyle = i % 2 === 0 ? '#c45b38' : '#d88c42';
      ctx.beginPath();
      ctx.ellipse(0, 0, 6.5, 3.2, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  } else if (qIdx === 1) {
    // WINTER · TRAIN STEAM — Paper-cut indigo night express train with warm glowing windows & curling steam!
    const trackY = qr.y + qr.h * 0.68;
    ctx.strokeStyle = 'rgba(42, 68, 98, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(qr.x + 20, trackY + 2);
    ctx.lineTo(qr.x + qr.w - 16, trackY + 2);
    ctx.stroke();

    // Gently gliding miniature Italian train carriage
    const shift = reduced ? 0 : Math.sin(t * 0.6) * 8;
    const tx = qr.x + qr.w * 0.56 + shift;
    ctx.save();
    ctx.translate(tx, trackY);
    ctx.scale(1, Math.max(0.05, ease));
    ctx.fillStyle = '#263e5c';
    ctx.beginPath();
    ctx.roundRect(-62, -32, 124, 28, 4);
    ctx.fill();
    // Warm sunlit compartment windows
    for (let wIdx = 0; wIdx < 4; wIdx++) {
      ctx.fillStyle = '#f8dfa2';
      ctx.fillRect(-50 + wIdx * 28, -24, 18, 12);
    }
    // Wheels
    ctx.fillStyle = '#18283c';
    for (const wx of [-44, -26, 26, 44]) {
      ctx.beginPath(); ctx.arc(wx, -1, 4.5, 0, TAU); ctx.fill();
    }
    ctx.restore();

    // Soft curling ivory train steam clouds rising upward
    for (let s = 0; s < 5; s++) {
      const prog = ((reduced ? 0.3 : t * 0.25) + s * 0.2) % 1;
      const sx = tx - 44 - prog * 48;
      const sy = trackY - 36 - prog * 42;
      ctx.fillStyle = `rgba(255, 252, 246, ${((1 - prog) * 0.55).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 8 + prog * 14, 0, TAU);
      ctx.fill();
    }
  } else if (qIdx === 2) {
    // SPRING · LEMON GROVE — Sunlit wooden Amalfi pergola draped with sage leaves & vivid Sorrento lemons!
    const px = qr.x + qr.w * 0.42;
    const topY = qr.y + qr.h * 0.28;
    ctx.save();
    ctx.translate(px, topY);
    ctx.scale(Math.max(0.1, ease), Math.max(0.1, ease));

    // Pergola timber beam & vertical posts
    ctx.strokeStyle = '#7a5a3c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-66, 0); ctx.lineTo(66, 0);
    ctx.moveTo(-54, 0); ctx.lineTo(-54, 68);
    ctx.moveTo(54, 0); ctx.lineTo(54, 68);
    ctx.stroke();

    // Lush olive & lemon foliage clusters along the pergola
    ctx.fillStyle = '#5f7e58';
    for (const [lx, ly, r] of [[-46, 2, 16], [-18, -3, 19], [14, -2, 18], [44, 3, 16]]) {
      ctx.beginPath();
      ctx.arc(lx, ly, r, 0, TAU);
      ctx.fill();
    }

    // Hanging radiant Amalfi lemons swaying softly!
    const sway = reduced ? 0 : Math.sin(t * 2.2) * 2.5;
    for (const [lx, ly] of [[-36, 18], [-8, 16], [24, 19], [48, 15]]) {
      ctx.fillStyle = '#f0c646';
      ctx.strokeStyle = '#b48a20';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(lx + sway * 0.4, ly, 7, 9.5, 0.15, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  } else {
    // SUMMER · AMALFI SEA — Radiant golden Mediterranean sunburst, layered paper waves & crisp sailboat!
    const sx = qr.x + qr.w * 0.36;
    const sy = qr.y + qr.h * 0.42;
    ctx.save();
    ctx.translate(sx, sy);

    // Warm golden sunburst
    const sunG = ctx.createRadialGradient(0, -14, 4, 0, -14, 46);
    sunG.addColorStop(0, 'rgba(246, 204, 102, 0.85)');
    sunG.addColorStop(1, 'rgba(246, 204, 102, 0)');
    ctx.fillStyle = sunG;
    ctx.beginPath();
    ctx.arc(0, -14, 46, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#f2c252';
    ctx.beginPath();
    ctx.arc(0, -14, 15 * ease, 0, TAU);
    ctx.fill();

    // Layered azure watercolor wave ridges
    const drift = reduced ? 0 : Math.sin(t * 1.5) * 6;
    ctx.strokeStyle = 'rgba(54, 114, 148, 0.48)';
    ctx.lineWidth = 1.6;
    for (let row = 0; row < 3; row++) {
      const wy = 16 + row * 12;
      ctx.beginPath();
      ctx.moveTo(-68 + drift, wy);
      ctx.quadraticCurveTo(-34 + drift, wy - 6, 0 + drift, wy);
      ctx.quadraticCurveTo(34 + drift, wy + 6, 68 + drift, wy);
      ctx.stroke();
    }

    // Crisp white origami sailboat skimming the Amalfi horizon!
    const bx = 20 + (reduced ? 0 : Math.sin(t * 0.9) * 14);
    const by = 14 + (reduced ? 0 : Math.cos(t * 2) * 2);
    ctx.fillStyle = '#fcf8ef';
    ctx.strokeStyle = '#233d5c';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bx, by - 24);
    ctx.lineTo(bx + 15, by - 3);
    ctx.lineTo(bx, by - 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c46444';
    ctx.beginPath();
    ctx.moveTo(bx - 12, by - 1);
    ctx.lineTo(bx + 16, by - 1);
    ctx.lineTo(bx + 11, by + 6);
    ctx.lineTo(bx - 8, by + 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * STAGE 3A (Matteo): "From Blueprint to Home" — Architect's T-Square Wipe Reveal!
 * Left of the sliding Walnut & Brass T-Square blade: warm sunlit painted Milan apartment shared with Sofia.
 * Right of the blade: stark Prussian-blue architectural cyanotype blueprint of Matteo's solitary straight-lined studio.
 * Both layers share identical architectural geometry so every room morphs line-for-line right beneath the ruler edge!
 */
export function drawMatteoBlueprintHome(ctx, q, {
  rulerProg,
  t,
  reduced,
  dragging,
  complete,
  mobile,
  roomPulse = [0, 0, 0, 0],
  roomNoteIdx = -1,
  roomNoteAlpha = 0
}) {
  const prog = clamp(rulerProg, 0.04, 1.04);
  const splitX = Math.min(q.x + q.w, q.x + q.w * prog);
  const midX = q.x + q.w * 0.5;
  const midY = q.y + q.h * 0.5;
  const sway = reduced ? 0 : Math.sin(t * 2.1);
  const p0 = roomPulse[0] || 0;
  const p1 = roomPulse[1] || 0;
  const p2 = roomPulse[2] || 0;
  const p3 = roomPulse[3] || 0;

  // Shared millimeter-aligned anchor coordinates for all 4 rooms across BOTH layers
  const desk = { cx: q.x + q.w * 0.25, cy: q.y + q.h * 0.30, w: Math.min(q.w * 0.36, 230), h: Math.min(q.h * 0.24, 108) };
  const win  = { cx: q.x + q.w * 0.75, cy: q.y + q.h * 0.29, w: Math.min(q.w * 0.24, 150), h: Math.min(q.h * 0.30, 146) };
  const tbl  = { cx: q.x + q.w * 0.25, cy: q.y + q.h * 0.74, w: Math.min(q.w * 0.32, 200), h: Math.min(q.h * 0.16, 78) };
  const balc = { cx: q.x + q.w * 0.75, cy: q.y + q.h * 0.74, w: Math.min(q.w * 0.36, 234), h: Math.min(q.h * 0.22, 104) };
  const bTop = balc.cy - balc.h * 0.26;
  const bBot = balc.cy + balc.h * 0.34;

  /* ================= LAYER 1 (RIGHT OF T-SQUARE): SOLITARY PRUSSIAN CYANOTYPE BLUEPRINT ================= */
  if (splitX < q.x + q.w - 0.5) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(splitX, q.y, q.x + q.w - splitX, q.h);
  ctx.clip();

  // Deep classic Prussian architectural blueprint paper
  const bpG = ctx.createLinearGradient(q.x, q.y, q.x + q.w, q.y + q.h);
  bpG.addColorStop(0, '#1d3654');
  bpG.addColorStop(0.55, '#192f4a');
  bpG.addColorStop(1, '#14263d');
  ctx.fillStyle = bpG;
  ctx.fillRect(q.x, q.y, q.w, q.h);

  // Fine white technical blueprint drafting grid (major & minor subdivisions)
  const step = mobile ? 20 : 24;
  ctx.strokeStyle = 'rgba(208, 230, 250, 0.08)';
  ctx.lineWidth = 0.7;
  for (let gx = q.x + step; gx < q.x + q.w; gx += step) {
    ctx.beginPath(); ctx.moveTo(gx, q.y); ctx.lineTo(gx, q.y + q.h); ctx.stroke();
  }
  for (let gy = q.y + step; gy < q.y + q.h; gy += step) {
    ctx.beginPath(); ctx.moveTo(q.x, gy); ctx.lineTo(q.x + q.w, gy); ctx.stroke();
  }

  // Architectural quad-room centerline crosshairs & dimension callouts
  ctx.strokeStyle = 'rgba(220, 238, 255, 0.24)';
  ctx.lineWidth = 1;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(midX, q.y + 34); ctx.lineTo(midX, q.y + q.h - 28);
  ctx.moveTo(q.x + 18, midY); ctx.lineTo(q.x + q.w - 18, midY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Technical Blueprint Elevation Wireframes (Exact same 4 rooms, cold & solitary!)
  ctx.strokeStyle = 'rgba(232, 244, 255, 0.72)';
  ctx.fillStyle = 'rgba(232, 244, 255, 0.56)';
  ctx.lineWidth = 1.15;
  ctx.font = '500 8.5px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';

  // Blueprint Q1: Solitary Drafting Desk wireframe
  ctx.strokeRect(desk.cx - desk.w * 0.5, desk.cy - desk.h * 0.32, desk.w, desk.h * 0.72);
  ctx.strokeRect(desk.cx - desk.w * 0.42, desk.cy - desk.h * 0.2, desk.w * 0.42, desk.h * 0.48);
  ctx.beginPath();
  ctx.moveTo(desk.cx - desk.w * 0.5, desk.cy - desk.h * 0.44);
  ctx.lineTo(desk.cx + desk.w * 0.5, desk.cy - desk.h * 0.44);
  ctx.stroke();
  ctx.fillText('FIG 01 · STUDIO DESK · 2.40 M', desk.cx, desk.cy - desk.h * 0.52);

  // Blueprint Q2: Shut Tall Milan Window Elevation wireframe
  ctx.beginPath();
  ctx.arc(win.cx, win.cy - win.h * 0.14, win.w * 0.44, Math.PI, 0);
  ctx.lineTo(win.cx + win.w * 0.44, win.cy + win.h * 0.46);
  ctx.lineTo(win.cx - win.w * 0.44, win.cy + win.h * 0.46);
  ctx.closePath();
  ctx.stroke();
  // Rigid cross mullions
  ctx.beginPath();
  ctx.moveTo(win.cx, win.cy - win.h * 0.14 - win.w * 0.44);
  ctx.lineTo(win.cx, win.cy + win.h * 0.46);
  ctx.moveTo(win.cx - win.w * 0.44, win.cy + win.h * 0.08);
  ctx.lineTo(win.cx + win.w * 0.44, win.cy + win.h * 0.08);
  ctx.stroke();
  ctx.fillText('FIG 02 · NORTH WINDOW · CLOSED', win.cx, win.cy + win.h * 0.62);

  // Blueprint Q3: Solitary Single-Seat Table plan
  ctx.strokeRect(tbl.cx - tbl.w * 0.44, tbl.cy - tbl.h * 0.42, tbl.w * 0.88, tbl.h * 0.78);
  ctx.strokeRect(tbl.cx - tbl.w * 0.22, tbl.cy - tbl.h * 0.68, tbl.w * 0.24, tbl.h * 0.2);
  ctx.beginPath();
  ctx.arc(tbl.cx - tbl.w * 0.12, tbl.cy, 8, 0, TAU);
  ctx.stroke();
  ctx.fillText('FIG 03 · TABLE FOR ONE', tbl.cx, tbl.cy + tbl.h * 0.62);

  // Blueprint Q4: Bare Geometric Balcony Rail elevation
  ctx.strokeRect(balc.cx - balc.w * 0.5, bTop, balc.w, bBot - bTop);
  for (let i = 1; i < 8; i++) {
    const bx = balc.cx - balc.w * 0.5 + (i / 8) * balc.w;
    ctx.beginPath(); ctx.moveTo(bx, bTop); ctx.lineTo(bx, bBot); ctx.stroke();
  }
  ctx.fillText('FIG 04 · SOUTH BALCONY · EMPTY', balc.cx, bBot + 18);

  // Architectural Blueprint Title Block (top-right corner — hides cleanly when walnut T-head reaches right margin)
  if (splitX < q.x + q.w - (mobile ? 120 : 185)) {
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(220, 238, 255, 0.72)';
    ctx.font = `500 ${mobile ? 8.5 : 9.5}px "Space Grotesk", sans-serif`;
    ctx.fillText('MILAN STUDIO · REV 01 (SOLO)', q.x + q.w - 18, q.y + 24);
  }
  ctx.restore();
  }

  /* ================= LAYER 2 (LEFT OF T-SQUARE): SUNLIT SHARED HOME WITH SOFIA ================= */
  ctx.save();
  ctx.beginPath();
  ctx.rect(q.x, q.y, splitX - q.x, q.h);
  ctx.clip();

  // Warm sunlit Mediterranean linen & morning honey watercolor glow
  const homeG = ctx.createLinearGradient(q.x, q.y, q.x + q.w, q.y + q.h);
  homeG.addColorStop(0, '#fcf6e8');
  homeG.addColorStop(0.55, '#f6ead4');
  homeG.addColorStop(1, '#eee0c4');
  ctx.fillStyle = homeG;
  ctx.fillRect(q.x, q.y, q.w, q.h);

  // Slanting golden morning sunbeam sweeping warmly across the apartment!
  const beam = ctx.createRadialGradient(win.cx, win.cy, 12, q.x + q.w * 0.45, q.y + q.h * 0.45, q.w * 0.72);
  beam.addColorStop(0, 'rgba(255, 224, 148, 0.42)');
  beam.addColorStop(0.6, 'rgba(232, 168, 114, 0.14)');
  beam.addColorStop(1, 'rgba(246, 234, 212, 0)');
  ctx.fillStyle = beam;
  ctx.fillRect(q.x, q.y, q.w, q.h);

  // Soft gold memory creases dividing the 4 living rooms
  ctx.strokeStyle = 'rgba(176, 138, 86, 0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(midX, q.y + 34); ctx.lineTo(midX, q.y + q.h - 28);
  ctx.moveTo(q.x + 18, midY); ctx.lineTo(q.x + q.w - 18, midY);
  ctx.stroke();

  // HOME Q1 (Top-Left): Warm Cedar Drafting Desk now shared with Sofia's Teacup, Rosemary & Watercolors!
  ctx.save();
  ctx.fillStyle = '#d9b991';
  ctx.strokeStyle = '#876442';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(desk.cx - desk.w * 0.5, desk.cy - desk.h * 0.32, desk.w, desk.h * 0.72, 4);
  ctx.fill(); ctx.stroke();
  // Matteo's blueprint sheet gently pushed left + golden watercolor splash blooming beside it
  ctx.fillStyle = '#e7eff6';
  ctx.fillRect(desk.cx - desk.w * 0.42, desk.cy - desk.h * 0.2, desk.w * 0.4, desk.h * 0.48);
  ctx.strokeStyle = '#233d5c';
  ctx.lineWidth = 0.9;
  ctx.strokeRect(desk.cx - desk.w * 0.42, desk.cy - desk.h * 0.2, desk.w * 0.4, desk.h * 0.48);
  // Sofia's warm terracotta teacup + living rising steam when tapped!
  const tcX = desk.cx + desk.w * 0.1;
  const tcY = desk.cy + 4;
  if (p0 > 0.02) {
    const glow0 = ctx.createRadialGradient(desk.cx + desk.w * 0.2, desk.cy, 6, desk.cx + desk.w * 0.2, desk.cy, 68);
    glow0.addColorStop(0, `rgba(246, 204, 118, ${(0.36 * p0).toFixed(2)})`);
    glow0.addColorStop(1, 'rgba(246, 204, 118, 0)');
    ctx.fillStyle = glow0;
    ctx.beginPath(); ctx.arc(desk.cx + desk.w * 0.2, desk.cy, 68, 0, TAU); ctx.fill();
  }
  ctx.fillStyle = '#c46548';
  ctx.beginPath(); ctx.arc(tcX, tcY, 10 + p0 * 1.6, 0, TAU); ctx.fill();
  ctx.fillStyle = '#f8e6d2';
  ctx.beginPath(); ctx.arc(tcX, tcY, 6, 0, TAU); ctx.fill();
  if (p0 > 0.05) {
    ctx.strokeStyle = `rgba(255, 250, 238, ${(0.75 * p0).toFixed(2)})`;
    ctx.lineWidth = 1.4;
    for (let st = 0; st < 2; st++) {
      const sy = tcY - 12 - (1 - p0) * 18 - st * 8;
      ctx.beginPath();
      ctx.moveTo(tcX - 3 + st * 6, sy);
      ctx.quadraticCurveTo(tcX + Math.sin(t * 7 + st) * 5, sy - 8, tcX - 2 + st * 5, sy - 16);
      ctx.stroke();
    }
  }
  // Sofia's potted Mediterranean rosemary sprig
  const rmX = desk.cx + desk.w * 0.32;
  const rmY = desk.cy + 2;
  ctx.fillStyle = '#b4563d';
  ctx.beginPath(); ctx.arc(rmX, rmY, 11, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#4f724a';
  ctx.lineWidth = 2;
  for (const ang of [-0.7, -0.1, 0.5, 1.3, 2.2, 3.0]) {
    ctx.beginPath();
    ctx.moveTo(rmX, rmY);
    ctx.lineTo(rmX + Math.cos(ang + sway * 0.08 + p0 * 0.28) * (16 + p0 * 3), rmY + Math.sin(ang + sway * 0.08 + p0 * 0.28) * (16 + p0 * 3));
    ctx.stroke();
  }
  ctx.fillStyle = '#8b5a34';
  ctx.font = `italic 500 ${mobile ? 11.5 : 14.5}px "Cormorant Garamond", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText('Desk shared with rosemary & tea', desk.cx, desk.cy - desk.h * 0.46, q.w * 0.44);
  ctx.restore();

  // HOME Q2 (Top-Right): Arched Milan Window Open to Golden Sky & Billowing Linen Curtains!
  ctx.save();
  // Warm apricot morning sky inside the open arched window
  const wSky = ctx.createLinearGradient(win.cx, win.cy - win.h * 0.45, win.cx, win.cy + win.h * 0.45);
  wSky.addColorStop(0, '#9fc4da');
  wSky.addColorStop(0.55, '#f6d69d');
  wSky.addColorStop(1, '#e8a87c');
  ctx.fillStyle = wSky;
  ctx.beginPath();
  ctx.arc(win.cx, win.cy - win.h * 0.14, win.w * 0.44, Math.PI, 0);
  ctx.lineTo(win.cx + win.w * 0.44, win.cy + win.h * 0.46);
  ctx.lineTo(win.cx - win.w * 0.44, win.cy + win.h * 0.46);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7c5d40';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // Gentle billowing cream linen curtains (gust wide when window is tapped!)
  const gust = sway * 4 + p1 * 18;
  ctx.fillStyle = 'rgba(252, 248, 240, 0.88)';
  ctx.strokeStyle = 'rgba(156, 134, 108, 0.45)';
  ctx.lineWidth = 1;
  for (const dir of [-1, 1]) {
    const cxEdge = win.cx + dir * win.w * 0.44;
    ctx.beginPath();
    ctx.moveTo(cxEdge, win.cy - win.h * 0.18);
    ctx.quadraticCurveTo(cxEdge - dir * (18 + gust), win.cy + win.h * 0.14, cxEdge - dir * (6 - sway * 3 + p1 * 10), win.cy + win.h * 0.48);
    ctx.lineTo(cxEdge + dir * 8, win.cy + win.h * 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  if (p1 > 0.04) {
    for (let m = 0; m < 6; m++) {
      const mx = win.cx + Math.sin(m * 2.3 + t * 2) * (win.w * 0.34);
      const my = win.cy - 20 + m * 12 - (1 - p1) * 16;
      ctx.fillStyle = `rgba(255, 244, 198, ${(0.8 * p1).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(mx, my, 2.2, 0, TAU); ctx.fill();
    }
  }
  ctx.fillStyle = '#9c4c34';
  ctx.font = `italic 500 ${mobile ? 11.5 : 14.5}px "Cormorant Garamond", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText('Windows thrown open to sunlight', win.cx, win.cy + win.h * 0.62, q.w * 0.44);
  ctx.restore();

  // HOME Q3 (Bottom-Left): Sunlit Morning Table for Two with Twin Espressos & Lemons!
  ctx.save();
  ctx.fillStyle = '#f2e4cc';
  ctx.strokeStyle = '#a4845c';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(tbl.cx - tbl.w * 0.44, tbl.cy - tbl.h * 0.42, tbl.w * 0.88, tbl.h * 0.78, 5);
  ctx.fill(); ctx.stroke();
  // Terracotta table runner
  ctx.fillStyle = 'rgba(180, 86, 61, 0.2)';
  ctx.fillRect(tbl.cx - tbl.w * 0.44, tbl.cy - 9, tbl.w * 0.88, 18);
  // Two espresso cups side-by-side (his Prussian blue, hers terracotta!) + twin rising steam on tap!
  for (const [ox, col] of [[-tbl.w * 0.22, '#233d5c'], [tbl.w * 0.22, '#b4563d']]) {
    const ex = tbl.cx + ox;
    ctx.fillStyle = '#fcf8ef';
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(ex, tbl.cy, 11 + p2 * 1.4, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5c3b28';
    ctx.beginPath(); ctx.arc(ex, tbl.cy, 6.2, 0, TAU); ctx.fill();
    if (p2 > 0.05) {
      ctx.strokeStyle = `rgba(255, 250, 238, ${(0.82 * p2).toFixed(2)})`;
      ctx.lineWidth = 1.4;
      const sy = tbl.cy - 12 - (1 - p2) * 20;
      ctx.beginPath();
      ctx.moveTo(ex, sy);
      ctx.quadraticCurveTo(ex + Math.sin(t * 8 + ox) * 5, sy - 9, ex, sy - 18);
      ctx.stroke();
    }
  }
  // Center ceramic bowl with 3 bright Amalfi lemons!
  ctx.fillStyle = '#e5dccb';
  ctx.beginPath(); ctx.arc(tbl.cx, tbl.cy, 13, 0, TAU); ctx.fill();
  for (const [lx, ly] of [[-4, -3], [5, -1], [-1, 5]]) {
    ctx.fillStyle = '#ecc044';
    ctx.beginPath(); ctx.ellipse(tbl.cx + lx, tbl.cy + ly, 5.5, 4, 0.3, 0, TAU); ctx.fill();
  }
  ctx.fillStyle = '#5b6c4e';
  ctx.font = `italic 500 ${mobile ? 11.5 : 14.5}px "Cormorant Garamond", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText('Two espresso cups every morning', tbl.cx, tbl.cy + tbl.h * 0.62, q.w * 0.44);
  ctx.restore();

  // HOME Q4 (Bottom-Right): Blooming Bougainvillea Balcony Facing South Toward Ravello!
  ctx.save();
  // Soft Tyrrhenian horizon glow behind balcony railing
  const hSea = ctx.createLinearGradient(balc.cx, bTop, balc.cx, bBot);
  hSea.addColorStop(0, '#f5d89e');
  hSea.addColorStop(0.55, '#9ec2d6');
  hSea.addColorStop(1, '#79a2be');
  ctx.fillStyle = hSea;
  ctx.fillRect(balc.cx - balc.w * 0.5, bTop, balc.w, bBot - bTop);
  // Warm wrought-iron balustrade
  ctx.strokeStyle = '#3b2e22';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(balc.cx - balc.w * 0.5, bTop, balc.w, bBot - bTop);
  for (let i = 1; i < 8; i++) {
    const bx = balc.cx - balc.w * 0.5 + (i / 8) * balc.w;
    ctx.beginPath(); ctx.moveTo(bx, bTop); ctx.lineTo(bx, bBot); ctx.stroke();
  }
  // Cascading sage leaves & vibrant terracotta bougainvillea blossoms (petals flutter when tapped!)
  for (const [ox, oy, col] of [
    [-0.44, -0.26, '#56744e'], [-0.36, -0.22, '#c85a46'], [-0.26, -0.27, '#56744e'], [-0.18, -0.2, '#d8765c'],
    [0.24, -0.24, '#56744e'], [0.34, -0.2, '#c85a46'], [0.44, -0.26, '#e08a6c'], [0.42, -0.1, '#56744e']
  ]) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(balc.cx + balc.w * ox + sway * 1.2 + p3 * 4, balc.cy + balc.h * oy - p3 * 3, 7.5 + p3 * 1.4, 0, TAU);
    ctx.fill();
  }
  if (p3 > 0.04) {
    for (let fl = 0; fl < 6; fl++) {
      const fx = balc.cx + (fl - 2.5) * 26 + (1 - p3) * 24;
      const fy = bTop + 6 + (1 - p3) * 38 + Math.sin(t * 6 + fl) * 4;
      ctx.fillStyle = fl % 2 === 0 ? `rgba(200, 90, 70, ${(0.85 * p3).toFixed(2)})` : `rgba(224, 138, 108, ${(0.8 * p3).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(fx, fy, 4.2, 2.4, fl + t * 2, 0, TAU);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#8b5a34';
  ctx.font = `italic 500 ${mobile ? 11.5 : 14.5}px "Cormorant Garamond", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText('A balcony facing south to Ravello', balc.cx, bBot + 18, q.w * 0.44);
  ctx.restore();

  // Home Header Folio (top-left) & subtle interactive rooms invitation (top-right once revealed!)
  if (splitX > q.x + (mobile ? 150 : 260)) {
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(136, 94, 52, 0.78)';
    ctx.font = `500 ${mobile ? 8.5 : 9.5}px "Space Grotesk", sans-serif`;
    ctx.fillText('FOLD II · FROM BLUEPRINT TO HOME · MILAN, 2023', q.x + 18, q.y + 24);
  }
  if (complete && prog > 0.99) {
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(136, 94, 52, 0.65)';
    ctx.font = `500 ${mobile ? 8.2 : 9.2}px "Space Grotesk", sans-serif`;
    ctx.fillText('TAP ANY ROOM TO EXPLORE', q.x + q.w - 18, q.y + 24);
  }

  // Quiet handwritten whisper pill appearing warmly in whichever room the visitor taps!
  if (complete && roomNoteIdx >= 0 && roomNoteAlpha > 0.02) {
    const notes = [
      '“Two mugs, one compass, zero straight lines.”',
      '“Every morning began with the shutters wide.”',
      '“His espresso dark, hers with lemon peel.”',
      '“Southward — where Ravello waits.”'
    ];
    const anchors = [
      { x: desk.cx, y: desk.cy + desk.h * 0.56 },
      { x: win.cx,  y: win.cy - win.h * 0.52 },
      { x: tbl.cx,  y: tbl.cy - tbl.h * 0.68 },
      { x: balc.cx, y: balc.cy - balc.h * 0.52 }
    ];
    const an = anchors[roomNoteIdx];
    const txt = notes[roomNoteIdx];
    ctx.save();
    ctx.globalAlpha = clamp(roomNoteAlpha, 0, 1);
    ctx.font = `italic 500 ${mobile ? 12 : 14}px "Cormorant Garamond", Georgia, serif`;
    const nw = Math.min(q.w * 0.46, ctx.measureText(txt).width + 20);
    ctx.fillStyle = 'rgba(252, 248, 240, 0.94)';
    ctx.strokeStyle = 'rgba(196, 155, 82, 0.58)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(an.x - nw * 0.5, an.y - 12, nw, 24, 999);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3b2b1e';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(txt, an.x, an.y, nw - 12);
    ctx.restore();
  }

  // Subtle Prussian origami butterfly fluttering peacefully (gliding toward whichever room was tapped!)
  if (complete) {
    const targets = [
      { x: desk.cx + 24, y: desk.cy - 18 },
      { x: win.cx - 18,  y: win.cy - 10 },
      { x: tbl.cx + 18,  y: tbl.cy - 22 },
      { x: balc.cx - 16, y: balc.cy - 24 }
    ];
    const aim = roomNoteIdx >= 0 ? targets[roomNoteIdx] : { x: midX, y: midY };
    const bfx = aim.x + Math.sin(t * 1.3) * 34;
    const bfy = aim.y + Math.cos(t * 1.9) * 16;
    drawOrigamiButterfly(ctx, bfx, bfy, {
      scale: mobile ? 0.56 : 0.72,
      rotation: Math.cos(t * 1.3) * 0.35,
      flap: Math.sin(t * 9),
      altitude: 18,
      palette: 'matteo'
    });
  }
  ctx.restore();

  /* ================= THE TACTILE WALNUT & BRASS ARCHITECT'S T-SQUARE BLADE (glides cleanly off-page once complete!) ================= */
  const rulerAlpha = complete ? clamp((1.035 - prog) / 0.055, 0, 1) : 1;
  if (rulerAlpha > 0.01) {
  ctx.save();
  ctx.globalAlpha = rulerAlpha;
  // Soft cast drop shadow falling onto the blueprint right side
  const sh = ctx.createLinearGradient(splitX, q.y, splitX + 26, q.y);
  sh.addColorStop(0, 'rgba(12, 20, 32, 0.42)');
  sh.addColorStop(1, 'rgba(12, 20, 32, 0)');
  ctx.fillStyle = sh;
  ctx.fillRect(splitX, q.y, 26, q.h);

  // Gleaming beveled satin-brass straightedge blade running cleanly top-to-bottom
  const bladeW = mobile ? 14 : 18;
  const bg = ctx.createLinearGradient(splitX - bladeW * 0.5, q.y, splitX + bladeW * 0.5, q.y);
  bg.addColorStop(0, '#a88240');
  bg.addColorStop(0.35, '#eed296');
  bg.addColorStop(0.7, '#cfa458');
  bg.addColorStop(1, '#8c692e');
  ctx.fillStyle = bg;
  ctx.fillRect(splitX - bladeW * 0.5, q.y + 6, bladeW, q.h - 12);
  ctx.strokeStyle = 'rgba(72, 50, 20, 0.55)';
  ctx.lineWidth = 0.9;
  ctx.strokeRect(splitX - bladeW * 0.5, q.y + 6, bladeW, q.h - 12);

  // Etched architectural millimeter ruler ticks along right edge of the brass blade
  ctx.strokeStyle = 'rgba(54, 38, 16, 0.5)';
  ctx.lineWidth = 0.8;
  for (let ty = q.y + 22; ty < q.y + q.h - 20; ty += 10) {
    const major = ((ty - q.y) % 50) < 10;
    ctx.beginPath();
    ctx.moveTo(splitX + bladeW * 0.5, ty);
    ctx.lineTo(splitX + bladeW * 0.5 - (major ? 6 : 3.5), ty);
    ctx.stroke();
  }

  // Oiled Italian walnut wood T-head crossbar hooked neatly over the top paper border!
  const headW = mobile ? 46 : 58;
  const headH = mobile ? 14 : 16;
  ctx.fillStyle = '#4e3522';
  ctx.strokeStyle = '#2c1c11';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(splitX - headW * 0.5, q.y + 2, headW, headH, 3);
  ctx.fill();
  ctx.stroke();
  // Three brass rivets securing walnut T-head to brass blade
  ctx.fillStyle = '#e8ca86';
  for (const rx of [-12, 0, 12]) {
    ctx.beginPath(); ctx.arc(splitX + rx, q.y + 2 + headH * 0.5, 2, 0, TAU); ctx.fill();
  }

  // Tactile Central Brass Slide Knob (pulses gently when waiting to be slid right!)
  const knobY = midY;
  const pulse = (reduced || dragging || complete) ? 0 : 0.5 + 0.5 * Math.sin(t * 3.2);
  if (!complete) {
    const halo = ctx.createRadialGradient(splitX, knobY, 10, splitX, knobY, 34 + pulse * 8);
    halo.addColorStop(0, `rgba(246, 206, 122, ${(0.34 + pulse * 0.16).toFixed(2)})`);
    halo.addColorStop(1, 'rgba(246, 206, 122, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(splitX, knobY, 42, 0, TAU); ctx.fill();
  }

  ctx.shadowColor = 'rgba(24, 18, 12, 0.34)';
  ctx.shadowBlur = dragging ? 14 : 9;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = dragging ? '#233d5c' : '#2d241c';
  ctx.strokeStyle = '#e5c47c';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(splitX, knobY, mobile ? 17 : 20, 0, TAU);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.stroke();

  // Crisp directional brass chevron inside knob
  ctx.fillStyle = '#faf3e2';
  ctx.font = '600 13px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(complete ? '⇄' : '→', splitX + 0.5, knobY + 0.5);

  // Subtle floating callout tag beside the knob before sliding!
  if (prog < 0.25 && !dragging) {
    const tagX = splitX + (mobile ? 28 : 34);
    const label = 'Slide T-square across →';
    ctx.font = '500 11px "Space Grotesk", sans-serif';
    const tw = ctx.measureText(label).width + 18;
    ctx.fillStyle = 'rgba(252, 248, 240, 0.94)';
    ctx.strokeStyle = 'rgba(206, 166, 94, 0.65)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(tagX, knobY - 13, tw, 26, 999);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#233d5c';
    ctx.textAlign = 'left';
    ctx.fillText(label, tagX + 9, knobY + 0.5);
  }
  ctx.restore();
  }

  return { splitX, knobY: midY };
}

