/**
 * Music Box — The Paper-Cut Shadow-Box Theater (tatebanko).
 *
 * Renders the illuminated multi-layer paper diorama inside the open lid.
 * Every movement has 5 parallax paper depth planes with real cast drop
 * shadows, mechanical motion driven by `phase` (coupled to the spinning
 * brass cylinder), and one interactive glinting paper charm that reacts
 * physically when tapped.
 *
 * All coordinates are computed relative to the theater inner rectangle
 * `{ x, y, w, h }` in CSS pixels.
 */

const TAU = Math.PI * 2;

/** Paper layer drop-shadow helper: gives true cut-paper tatebanko relief */
function withPaperShadow(ctx, fn, blur = 12, oy = 4) {
  ctx.save();
  ctx.shadowColor = 'rgba(18, 30, 26, 0.34)';
  ctx.shadowBlur = blur;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = oy;
  fn();
  ctx.restore();
}

/** Shared cut-paper silhouette figure (groom / bride) */
function drawPaperPerson(ctx, x, gy, s, { dress = false, kneel = false, dir = 1, fill = '#2b3d37' } = {}) {
  ctx.save();
  ctx.translate(x, gy);
  ctx.scale(dir, 1);
  ctx.fillStyle = fill;
  const drop = kneel ? s * 0.42 : 0;
  // Head
  ctx.beginPath();
  ctx.arc(kneel ? s * 0.16 : 0, -s * 1.62 + drop, s * 0.34, 0, TAU);
  ctx.fill();
  // Hair fall for dress silhouette
  if (dress) {
    ctx.beginPath();
    ctx.moveTo(-s * 0.22, -s * 1.84 + drop);
    ctx.quadraticCurveTo(-s * 0.56, -s * 1.2 + drop, -s * 0.36, -s * 0.72 + drop);
    ctx.quadraticCurveTo(-s * 0.14, -s * 1.15 + drop, -s * 0.08, -s * 1.48 + drop);
    ctx.closePath();
    ctx.fill();
  }
  // Torso / skirt
  ctx.beginPath();
  if (dress) {
    ctx.moveTo(-s * 0.15, -s * 1.24 + drop);
    ctx.lineTo(s * 0.15, -s * 1.24 + drop);
    ctx.lineTo(s * 0.48, 0);
    ctx.lineTo(-s * 0.48, 0);
  } else {
    ctx.moveTo(-s * 0.24, -s * 1.24 + drop);
    ctx.lineTo(s * 0.24, -s * 1.24 + drop);
    ctx.lineTo(s * 0.19, 0);
    ctx.lineTo(-s * 0.19, 0);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Delicate golden glint + hover/found star marking the movement's interactive charm */
function drawCharmCue(ctx, cx, cy, r, t, { found, hot, burst, reduced }) {
  ctx.save();
  if (burst > 0.01) {
    const ringR = r * (0.7 + (1 - burst) * 2.1);
    ctx.strokeStyle = `rgba(244, 212, 134, ${burst * 0.9})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, ringR, 0, TAU);
    ctx.stroke();
  }

  if (found) {
    // Small satisfied gold seal ring
    ctx.strokeStyle = 'rgba(212, 178, 106, 0.65)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(14, r * 0.68), 0, TAU);
    ctx.stroke();
    // Tiny four-point brass star above-right
    const sx = cx + r * 0.56;
    const sy = cy - r * 0.52;
    ctx.fillStyle = '#e8c97d';
    ctx.beginPath();
    ctx.moveTo(sx, sy - 5);
    ctx.lineTo(sx + 1.6, sy - 1.6);
    ctx.lineTo(sx + 5, sy);
    ctx.lineTo(sx + 1.6, sy + 1.6);
    ctx.lineTo(sx, sy + 5);
    ctx.lineTo(sx - 1.6, sy + 1.6);
    ctx.lineTo(sx - 5, sy);
    ctx.lineTo(sx - 1.6, sy - 1.6);
    ctx.closePath();
    ctx.fill();
  } else {
    const pulse = reduced ? 0.6 : 0.45 + 0.55 * Math.sin(t * 2.6);
    const haloR = Math.max(22, r * (hot ? 1.35 : 1.1));
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, haloR);
    g.addColorStop(0, `rgba(255, 224, 146, ${(hot ? 0.55 : 0.28) * (0.7 + pulse * 0.3)})`);
    g.addColorStop(1, 'rgba(255, 224, 146, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - haloR, cy - haloR, haloR * 2, haloR * 2);

    // Subtle twinkling cross glint
    const star = (hot ? 7.5 : 5) + pulse * 2.2;
    ctx.strokeStyle = `rgba(255, 240, 198, ${hot ? 0.95 : 0.45 + pulse * 0.45})`;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(cx - star, cy);
    ctx.lineTo(cx + star, cy);
    ctx.moveTo(cx, cy - star);
    ctx.lineTo(cx, cy + star);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draw the current movement inside the clipped theater box `rect`.
 * Returns the interactive charm hit area `{ x, y, r }` (or null for Encore).
 */
export function drawTheaterScene(ctx, rect, sceneId, state) {
  const { x, y, w, h } = rect;
  const {
    t,
    phase,
    px,
    py,
    motes,
    charmFound,
    charmHot,
    charmBurst,
    reduced,
    crossfade = 1
  } = state;

  const par = (depth) => ({
    dx: reduced ? 0 : px * depth * 12,
    dy: reduced ? 0 : py * depth * 7
  });

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.clip();

  // Base ambient paper lighting per movement
  const palettes = {
    prelude: ['#243d3d', '#496a64', '#f2dec0'],
    rain: ['#22333b', '#3b515c', '#e8cba0'],
    bridge: ['#2c3d4a', '#5f6f73', '#f4d9ad'],
    seasons: ['#395350', '#7c9689', '#f7e6c4'],
    sundays: ['#7f998e', '#c6c9b4', '#fff2d8'],
    question: ['#1b2a36', '#334c5c', '#e6bd82'],
    encore: ['#253f3a', '#577362', '#ffecc4']
  };
  const pal = palettes[sceneId] || palettes.prelude;

  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, pal[0]);
  sky.addColorStop(0.58, pal[1]);
  sky.addColorStop(1, pal[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);

  // Warm hidden diorama filament backlight glowing from the upper center
  const lamp = ctx.createRadialGradient(x + w * 0.5, y + h * 0.24, 0, x + w * 0.5, y + h * 0.34, w * 0.65);
  lamp.addColorStop(0, 'rgba(255, 240, 200, 0.36)');
  lamp.addColorStop(0.55, 'rgba(255, 224, 168, 0.1)');
  lamp.addColorStop(1, 'rgba(255, 224, 168, 0)');
  ctx.fillStyle = lamp;
  ctx.fillRect(x, y, w, h);

  ctx.globalAlpha = crossfade;

  let charm = null;

  if (sceneId === 'prelude') {
    charm = drawPrelude(ctx, x, y, w, h, t, phase, par, charmBurst, reduced);
  } else if (sceneId === 'rain') {
    charm = drawRain(ctx, x, y, w, h, t, phase, par, charmBurst, reduced);
  } else if (sceneId === 'bridge') {
    charm = drawBridge(ctx, x, y, w, h, t, phase, par, charmBurst, reduced);
  } else if (sceneId === 'seasons') {
    charm = drawSeasons(ctx, x, y, w, h, t, phase, par, charmBurst, reduced);
  } else if (sceneId === 'sundays') {
    charm = drawSundays(ctx, x, y, w, h, t, phase, par, charmBurst, reduced);
  } else if (sceneId === 'question') {
    charm = drawQuestion(ctx, x, y, w, h, t, phase, par, charmBurst, reduced);
  } else {
    drawEncore(ctx, x, y, w, h, t, phase, par, reduced);
  }

  // Upward golden musical motes spawned by plucked/strummed steel tines!
  for (const m of motes) {
    const mx = x + m.u * w + Math.sin(t * 2.4 + m.ph) * 8;
    const my = y + h - m.rise * h * 0.95;
    ctx.save();
    ctx.globalAlpha = m.life * crossfade;
    const mg = ctx.createRadialGradient(mx, my, 0, mx, my, m.r * 3.8);
    mg.addColorStop(0, m.rose ? 'rgba(232, 134, 118, 0.9)' : 'rgba(255, 232, 168, 0.95)');
    mg.addColorStop(1, 'rgba(255, 232, 168, 0)');
    ctx.fillStyle = mg;
    ctx.fillRect(mx - m.r * 4, my - m.r * 4, m.r * 8, m.r * 8);
    ctx.fillStyle = m.rose ? '#f6beb4' : '#fff8e2';
    ctx.beginPath();
    ctx.arc(mx, my, m.r, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // Interactive charm visual glint
  if (charm) {
    drawCharmCue(ctx, charm.x, charm.y, charm.r, t, {
      found: charmFound,
      hot: charmHot,
      burst: charmBurst,
      reduced
    });
  }

  // Foreground cut-paper proscenium scalloped arch (Layer 5 — deepest shadow!)
  const p5 = par(1.0);
  withPaperShadow(ctx, () => {
    ctx.fillStyle = '#faf5ea';
    ctx.beginPath();
    ctx.rect(x - 16, y - 16, w + 32, h + 32);
    // Cut-out theater arch window
    const aw = w * 0.88;
    const ah = h * 0.88;
    const ax = x + (w - aw) / 2 + p5.dx * 0.3;
    const ay = y + h * 0.08 + p5.dy * 0.2;
    ctx.moveTo(ax, ay + ah);
    ctx.lineTo(ax, ay + ah * 0.36);
    ctx.quadraticCurveTo(ax, ay, ax + aw * 0.5, ay);
    ctx.quadraticCurveTo(ax + aw, ay, ax + aw, ay + ah * 0.36);
    ctx.lineTo(ax + aw, ay + ah);
    ctx.closePath();
    ctx.fill('evenodd');
  }, 16, 4);

  // Fine gilded hairline tracing the proscenium arch
  const aw = w * 0.88;
  const ah = h * 0.88;
  const ax = x + (w - aw) / 2 + p5.dx * 0.3;
  const ay = y + h * 0.08 + p5.dy * 0.2;
  ctx.strokeStyle = 'rgba(184, 148, 78, 0.58)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(ax + 4, ay + ah);
  ctx.lineTo(ax + 4, ay + ah * 0.36);
  ctx.quadraticCurveTo(ax + 4, ay + 4, ax + aw * 0.5, ay + 4);
  ctx.quadraticCurveTo(ax + aw - 4, ay + 4, ax + aw - 4, ay + ah * 0.36);
  ctx.lineTo(ax + aw - 4, ay + ah);
  ctx.stroke();

  // Warm interior vignette for depth
  const vig = ctx.createRadialGradient(x + w / 2, y + h * 0.48, h * 0.28, x + w / 2, y + h * 0.5, w * 0.72);
  vig.addColorStop(0, 'rgba(20, 30, 26, 0)');
  vig.addColorStop(1, 'rgba(14, 24, 20, 0.26)');
  ctx.fillStyle = vig;
  ctx.fillRect(x, y, w, h);

  ctx.restore();
  return charm;
}

/* ============================================================
   Movement I — Prelude ("Before the first chord")
   Two hills, ticking gear moon, two silhouettes on opposite arcs
   ============================================================ */
function drawPrelude(ctx, x, y, w, h, t, phase, par, burst, reduced) {
  // Subtle twinkling paper pinholes in the sky
  ctx.fillStyle = 'rgba(255, 240, 204, 0.75)';
  for (let i = 0; i < 18; i++) {
    const sx = x + ((i * 0.173 + 0.08) % 0.84 + 0.08) * w;
    const sy = y + ((i * 0.127 + 0.09) % 0.42 + 0.08) * h;
    const tw = reduced ? 0.7 : 0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + i * 2.1));
    ctx.globalAlpha = tw;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.3 + (i % 3) * 0.5, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Interactive Charm: Hanging brass gear crescent moon
  const p1 = par(0.25);
  const swing = (reduced ? 0 : Math.sin(phase * 1.1 + t * 0.6) * 0.08) + Math.sin(burst * Math.PI * 3) * burst * 0.38;
  const mx = x + w * 0.5 + p1.dx;
  const my = y + h * 0.27 + p1.dy;
  const mr = Math.min(w, h) * 0.085;
  ctx.save();
  ctx.translate(mx, y);
  ctx.rotate(swing);
  ctx.strokeStyle = 'rgba(218, 186, 114, 0.7)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, my - y - mr);
  ctx.stroke();
  // Gear teeth around the moon rim
  ctx.translate(0, my - y);
  ctx.rotate(phase * 0.6);
  ctx.strokeStyle = 'rgba(232, 200, 128, 0.45)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, mr * 1.35, 0, TAU);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * mr * 1.35, Math.sin(a) * mr * 1.35);
    ctx.lineTo(Math.cos(a) * mr * 1.58, Math.sin(a) * mr * 1.58);
    ctx.stroke();
  }
  ctx.rotate(-phase * 0.6);
  withPaperShadow(ctx, () => {
    // True two-arc cut-paper crescent moon (no fake occluding circle!)
    ctx.fillStyle = '#f4d996';
    ctx.beginPath();
    ctx.arc(0, 0, mr, 0.45, TAU - 0.85, false);
    ctx.quadraticCurveTo(-mr * 0.18, -mr * 0.06, Math.cos(0.45) * mr, Math.sin(0.45) * mr);
    ctx.closePath();
    ctx.fill();
  }, 10, 3);
  ctx.restore();

  // Far cut-paper mountain ridge (Layer 2)
  const p2 = par(0.45);
  withPaperShadow(ctx, () => {
    ctx.fillStyle = '#d7dfd4';
    ctx.beginPath();
    ctx.moveTo(x - 20, y + h);
    ctx.quadraticCurveTo(x + w * 0.25 + p2.dx, y + h * 0.56 + p2.dy, x + w * 0.52 + p2.dx, y + h * 0.68 + p2.dy);
    ctx.quadraticCurveTo(x + w * 0.78 + p2.dx, y + h * 0.52 + p2.dy, x + w + 20, y + h * 0.72 + p2.dy);
    ctx.lineTo(x + w + 20, y + h);
    ctx.closePath();
    ctx.fill();
  });

  // Twin curved paper hills + rotating carousel track (Layer 3)
  const p3 = par(0.7);
  const gy = y + h * 0.8 + p3.dy;
  withPaperShadow(ctx, () => {
    ctx.fillStyle = '#ede4d2';
    ctx.beginPath();
    ctx.moveTo(x - 20, y + h);
    ctx.quadraticCurveTo(x + w * 0.24 + p3.dx, y + h * 0.66 + p3.dy, x + w * 0.5 + p3.dx, y + h * 0.79 + p3.dy);
    ctx.quadraticCurveTo(x + w * 0.76 + p3.dx, y + h * 0.66 + p3.dy, x + w + 20, y + h * 0.82 + p3.dy);
    ctx.lineTo(x + w + 20, y + h);
    ctx.closePath();
    ctx.fill();
  });

  // Two figures turning gently on opposite arcs along the track
  const s = Math.min(w, h) * 0.1;
  const drift = reduced ? 0 : Math.sin(phase * 0.9) * w * 0.045;
  withPaperShadow(ctx, () => {
    drawPaperPerson(ctx, x + w * 0.28 + drift + p3.dx, gy - h * 0.045, s, { dir: 1, fill: '#223a35' });
    drawPaperPerson(ctx, x + w * 0.72 - drift + p3.dx, gy - h * 0.045, s, { dress: true, dir: -1, fill: '#223a35' });
  }, 8, 3);

  // Tiny brass track slot connecting them
  ctx.strokeStyle = 'rgba(184, 148, 78, 0.55)';
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 5]);
  ctx.beginPath();
  ctx.moveTo(x + w * 0.22 + p3.dx, gy - h * 0.03);
  ctx.quadraticCurveTo(x + w * 0.5 + p3.dx, gy + h * 0.02, x + w * 0.78 + p3.dx, gy - h * 0.03);
  ctx.stroke();
  ctx.setLineDash([]);

  // Foreground cream hilltop strip (Layer 4)
  const p4 = par(0.9);
  withPaperShadow(ctx, () => {
    ctx.fillStyle = '#f6efe0';
    ctx.beginPath();
    ctx.moveTo(x - 20, y + h);
    ctx.quadraticCurveTo(x + w * 0.5 + p4.dx, y + h * 0.85 + p4.dy, x + w + 20, y + h * 0.92 + p4.dy);
    ctx.lineTo(x + w + 20, y + h);
    ctx.closePath();
    ctx.fill();
  });

  return { x: mx, y: my, r: Math.max(24, mr * 1.45) };
}

/* ============================================================
   Movement II — Rain ("One awning, two strangers")
   Warm glowing bookshop doorway, silver-paper rain, shared umbrella
   ============================================================ */
function drawRain(ctx, x, y, w, h, t, phase, par, burst, reduced) {
  // Slanted silver-paper rain threads moving with cylinder phase
  ctx.strokeStyle = 'rgba(232, 240, 242, 0.28)';
  ctx.lineWidth = 1;
  const rainShift = reduced ? 0 : (phase * 38 + t * 18) % 60;
  for (let i = 0; i < 28; i++) {
    const rx = x + ((i * 0.043 + 0.04) % 0.96) * w;
    const ry = y + ((i * 29 + rainShift * 2.2) % (h * 0.9));
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 5, ry + 16);
    ctx.stroke();
  }

  // Far street facades (Layer 2)
  const p2 = par(0.4);
  withPaperShadow(ctx, () => {
    ctx.fillStyle = '#c5d2d1';
    ctx.fillRect(x + w * 0.06 + p2.dx, y + h * 0.32 + p2.dy, w * 0.24, h * 0.68);
    ctx.fillRect(x + w * 0.72 + p2.dx, y + h * 0.28 + p2.dy, w * 0.24, h * 0.72);
  });

  // Central corner bookshop facade (Layer 3)
  const p3 = par(0.65);
  const bx = x + w * 0.5 + p3.dx;
  const bw = w * 0.44;
  const by = y + h * 0.26 + p3.dy;
  const gy = y + h * 0.84 + p3.dy;

  withPaperShadow(ctx, () => {
    ctx.fillStyle = '#efe5d2';
    ctx.fillRect(bx - bw / 2, by, bw, gy - by + 30);
  });

  // Glowing bookshop window + warm amber spill
  const glowBoost = 1 + burst * 0.55;
  const spill = ctx.createRadialGradient(bx, gy - h * 0.16, 4, bx, gy - h * 0.14, bw * 0.78);
  spill.addColorStop(0, `rgba(255, 214, 134, ${Math.min(0.95, 0.62 * glowBoost)})`);
  spill.addColorStop(1, 'rgba(255, 214, 134, 0)');
  ctx.fillStyle = spill;
  ctx.fillRect(bx - bw, by, bw * 2, h * 0.75);

  ctx.fillStyle = '#f8d696';
  ctx.fillRect(bx - bw * 0.34, by + h * 0.18, bw * 0.68, gy - by - h * 0.22);

  // Tiny bookshop shelves inside the window glow
  ctx.fillStyle = 'rgba(54, 42, 32, 0.45)';
  for (let row = 0; row < 2; row++) {
    const sy = by + h * (0.28 + row * 0.12);
    ctx.fillRect(bx - bw * 0.3, sy, bw * 0.6, 2);
    for (let b = 0; b < 7; b++) {
      ctx.fillRect(bx - bw * 0.26 + b * (bw * 0.08), sy - 10 - (b % 3) * 3, bw * 0.05, 10 + (b % 3) * 3);
    }
  }

  // Scalloped celadon paper awning
  withPaperShadow(ctx, () => {
    ctx.fillStyle = '#2d574d';
    ctx.beginPath();
    ctx.moveTo(bx - bw * 0.54, by + h * 0.15);
    ctx.lineTo(bx + bw * 0.54, by + h * 0.15);
    ctx.lineTo(bx + bw * 0.58, by + h * 0.24);
    ctx.lineTo(bx - bw * 0.58, by + h * 0.24);
    ctx.closePath();
    ctx.fill();
  }, 8, 5);

  // Interactive Charm: Hanging brass bookshop lantern beneath the awning
  const sway = (reduced ? 0 : Math.sin(phase * 1.4 + t) * 0.12) + Math.sin(burst * Math.PI * 4) * burst * 0.45;
  const lx = bx + bw * 0.38;
  const ly = by + h * 0.3;
  ctx.save();
  ctx.translate(lx, by + h * 0.23);
  ctx.rotate(sway);
  ctx.strokeStyle = '#b99449';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, h * 0.05);
  ctx.stroke();
  ctx.fillStyle = '#ffe8a8';
  ctx.beginPath();
  ctx.roundRect(-7, h * 0.05, 14, 18, 4);
  ctx.fill();
  ctx.strokeStyle = '#8b6a2c';
  ctx.stroke();
  ctx.restore();

  // Two figures under the awning + shared umbrella
  const s = Math.min(w, h) * 0.098;
  const lean = reduced ? 0 : Math.sin(phase * 0.8) * 3;
  withPaperShadow(ctx, () => {
    drawPaperPerson(ctx, bx - s * 0.55 + lean * 0.5, gy, s, { dir: 1, fill: '#1c2f2b' });
    drawPaperPerson(ctx, bx + s * 0.55 - lean * 0.5, gy, s, { dress: true, dir: -1, fill: '#1c2f2b' });
    // Shared umbrella silhouette
    ctx.fillStyle = '#c96b5b';
    ctx.beginPath();
    ctx.arc(bx, gy - s * 2.18, s * 1.15, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7a4536';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(bx, gy - s * 2.18);
    ctx.lineTo(bx, gy - s * 1.2);
    ctx.stroke();
  }, 8, 3);

  // Wet cobblestone pavement (Layer 4)
  withPaperShadow(ctx, () => {
    ctx.fillStyle = '#f5ede0';
    ctx.fillRect(x - 10, gy, w + 20, h);
    ctx.fillStyle = 'rgba(255, 214, 134, 0.26)';
    ctx.beginPath();
    ctx.ellipse(bx, gy + 10, bw * 0.36, 7, 0, 0, TAU);
    ctx.fill();
  });

  return { x: lx, y: ly + 6, r: 24 };
}

/* ============================================================
   Movement III — Bridge ("The long way home")
   Arched stone paper footbridge, swaying lanterns, paper boat
   ============================================================ */
function drawBridge(ctx, x, y, w, h, t, phase, par, burst, reduced) {
  const p2 = par(0.35);
  // Distant skyline arches
  withPaperShadow(ctx, () => {
    ctx.fillStyle = '#ced8d5';
    ctx.beginPath();
    ctx.moveTo(x - 10, y + h * 0.72);
    ctx.quadraticCurveTo(x + w * 0.25 + p2.dx, y + h * 0.44 + p2.dy, x + w * 0.55 + p2.dx, y + h * 0.62 + p2.dy);
    ctx.quadraticCurveTo(x + w * 0.82 + p2.dx, y + h * 0.46 + p2.dy, x + w + 10, y + h * 0.66 + p2.dy);
    ctx.lineTo(x + w + 10, y + h);
    ctx.lineTo(x - 10, y + h);
    ctx.closePath();
    ctx.fill();
  });

  // Brass-foil river band
  const waterY = y + h * 0.72;
  const waterGrad = ctx.createLinearGradient(0, waterY, 0, y + h);
  waterGrad.addColorStop(0, '#5a787b');
  waterGrad.addColorStop(1, '#263c3e');
  ctx.fillStyle = waterGrad;
  ctx.fillRect(x, waterY, w, h);

  // Rippling brass water shimmer lines
  ctx.strokeStyle = 'rgba(244, 214, 146, 0.35)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 6; i++) {
    const wy = waterY + 10 + i * 9;
    const shift = reduced ? 0 : Math.sin(phase * 1.6 + i * 1.4) * 14;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.16 + shift, wy);
    ctx.lineTo(x + w * 0.42 + shift, wy);
    ctx.moveTo(x + w * 0.56 - shift, wy + 2);
    ctx.lineTo(x + w * 0.84 - shift, wy + 2);
    ctx.stroke();
  }

  // Interactive Charm: Tiny origami paper boat drifting under the arch
  const boatU = reduced ? 0.52 : 0.28 + ((phase * 0.08 + 0.25) % 0.48);
  const boatX = x + w * boatU;
  const boatY = waterY + h * 0.11 + (reduced ? 0 : Math.sin(phase * 2.2 + t * 1.5) * 3) - burst * 8;
  ctx.save();
  ctx.translate(boatX, boatY);
  ctx.rotate(Math.sin(phase * 2 + t) * 0.08 + burst * 0.25);
  withPaperShadow(ctx, () => {
    ctx.fillStyle = '#fffaf0';
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.lineTo(18, 0);
    ctx.lineTo(11, 8);
    ctx.lineTo(-11, 8);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-9, 0);
    ctx.lineTo(0, -14);
    ctx.lineTo(9, 0);
    ctx.closePath();
    ctx.fill();
  }, 6, 2);
  ctx.restore();

  // Layered paper footbridge arch (Layer 3)
  const p3 = par(0.7);
  const by = y + h * 0.6 + p3.dy;
  withPaperShadow(ctx, () => {
    ctx.fillStyle = '#f2e8d5';
    ctx.beginPath();
    ctx.moveTo(x - 16, y + h * 0.78);
    ctx.quadraticCurveTo(x + w * 0.5 + p3.dx, by - h * 0.12, x + w + 16, y + h * 0.78);
    ctx.lineTo(x + w + 16, y + h * 0.88);
    ctx.quadraticCurveTo(x + w * 0.5 + p3.dx, by + h * 0.06, x - 16, y + h * 0.88);
    ctx.closePath();
    ctx.fill();
  });

  // String of swaying lanterns above the bridge
  ctx.strokeStyle = 'rgba(184, 148, 78, 0.5)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.12 + p3.dx, y + h * 0.34);
  ctx.quadraticCurveTo(x + w * 0.5 + p3.dx, y + h * 0.44, x + w * 0.88 + p3.dx, y + h * 0.34);
  ctx.stroke();
  for (let i = 1; i <= 5; i++) {
    const u = i / 6;
    const lx = x + w * (0.12 + u * 0.76) + p3.dx;
    const ly = y + h * (0.34 + Math.sin(u * Math.PI) * 0.06) + Math.sin(t * 2 + i) * (reduced ? 0 : 1.5);
    const gl = ctx.createRadialGradient(lx, ly + 8, 0, lx, ly + 8, 22);
    gl.addColorStop(0, 'rgba(255, 220, 146, 0.55)');
    gl.addColorStop(1, 'rgba(255, 220, 146, 0)');
    ctx.fillStyle = gl;
    ctx.fillRect(lx - 22, ly - 14, 44, 44);
    ctx.fillStyle = '#ffe19e';
    ctx.beginPath();
    ctx.ellipse(lx, ly + 8, 5, 7, 0, 0, TAU);
    ctx.fill();
  }

  // Two figures walking together across the crest of the bridge
  const s = Math.min(w, h) * 0.095;
  const walkX = x + w * (0.48 + (reduced ? 0 : Math.sin(phase * 0.45) * 0.09)) + p3.dx;
  const crestY = by + h * 0.015;
  withPaperShadow(ctx, () => {
    drawPaperPerson(ctx, walkX - s * 0.44, crestY, s, { dir: 1, fill: '#203833' });
    drawPaperPerson(ctx, walkX + s * 0.44, crestY, s, { dress: true, dir: -1, fill: '#203833' });
  }, 6, 2);

  return { x: boatX, y: boatY - 2, r: 24 };
}

/* ============================================================
   Movement IV — Seasons ("Four turns of the wheel")
   Rotating mechanical seasonal wheel behind rolling hills + songbird
   ============================================================ */
function drawSeasons(ctx, x, y, w, h, t, phase, par, burst, reduced) {
  const p1 = par(0.3);
  const wcx = x + w * 0.5 + p1.dx;
  const wcy = y + h * 0.64 + p1.dy;
  const wr = Math.min(w, h) * 0.44;

  // Rotating 4-quadrant paper seasonal disc driven directly by `phase`
  ctx.save();
  ctx.translate(wcx, wcy);
  ctx.rotate(reduced ? 0.3 : phase * 0.35);
  const quads = [
    ['#f5d9d5', '#e49d98'], // spring blossom
    ['#dce8d6', '#e6c57a'], // summer fireflies
    ['#edd4ba', '#c97254'], // autumn cedar
    ['#d7e3eb', '#ffffff'] // winter snow
  ];
  quads.forEach(([bgCol, dotCol], i) => {
    const a0 = i * (Math.PI / 2);
    const a1 = a0 + Math.PI / 2;
    ctx.fillStyle = bgCol;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, wr, a0, a1);
    ctx.closePath();
    ctx.fill();

    // Seasonal paper motifs pinned on each quadrant
    ctx.fillStyle = dotCol;
    for (let k = 0; k < 5; k++) {
      const aa = a0 + 0.25 + k * 0.24;
      const rr = wr * (0.45 + (k % 2) * 0.26);
      ctx.beginPath();
      ctx.arc(Math.cos(aa) * rr, Math.sin(aa) * rr, 3.2, 0, TAU);
      ctx.fill();
    }
  });
  ctx.strokeStyle = 'rgba(184, 148, 78, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, wr, 0, TAU);
  ctx.stroke();
  ctx.restore();

  // Layered rolling hills (Layer 3)
  const p3 = par(0.65);
  withPaperShadow(ctx, () => {
    ctx.fillStyle = '#e7dfd0';
    ctx.beginPath();
    ctx.moveTo(x - 16, y + h);
    ctx.quadraticCurveTo(x + w * 0.3 + p3.dx, y + h * 0.64 + p3.dy, x + w * 0.65 + p3.dx, y + h * 0.74 + p3.dy);
    ctx.quadraticCurveTo(x + w * 0.85 + p3.dx, y + h * 0.66 + p3.dy, x + w + 16, y + h * 0.76 + p3.dy);
    ctx.lineTo(x + w + 16, y + h);
    ctx.closePath();
    ctx.fill();
  });

  // Paper tree silhouette on the left + branch reaching right
  const tx = x + w * 0.24 + p3.dx;
  const gy = y + h * 0.82 + p3.dy;
  withPaperShadow(ctx, () => {
    ctx.fillStyle = '#253f39';
    ctx.fillRect(tx - 4, gy - h * 0.34, 8, h * 0.36);
    for (const [ox, oy, cr] of [[-12, -0.36, 20], [11, -0.37, 19], [0, -0.46, 18]]) {
      ctx.beginPath();
      ctx.arc(tx + ox, gy + h * oy, cr, 0, TAU);
      ctx.fill();
    }
    // Slender branch holding the songbird
    ctx.strokeStyle = '#253f39';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tx + 2, gy - h * 0.26);
    ctx.quadraticCurveTo(tx + w * 0.14, gy - h * 0.32, tx + w * 0.22, gy - h * 0.29);
    ctx.stroke();
  }, 8, 3);

  // Interactive Charm: Tiny paper songbird perched on the branch
  const bx = tx + w * 0.17;
  const by = gy - h * 0.31 - burst * 16;
  ctx.save();
  ctx.translate(bx, by);
  const flutter = reduced ? 0 : Math.sin(t * 4 + burst * 20) * (0.06 + burst * 0.28);
  ctx.rotate(flutter);
  withPaperShadow(ctx, () => {
    ctx.fillStyle = '#c96b5b';
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 8, -0.12, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(10, -5, 5.5, 0, TAU);
    ctx.fill();
    // Paper wing
    ctx.fillStyle = '#f8e6ce';
    ctx.beginPath();
    ctx.ellipse(-2, -1 - burst * 5, 7, 4, -0.35 - burst * 0.5, 0, TAU);
    ctx.fill();
    // Beak + tail
    ctx.fillStyle = '#e0b66a';
    ctx.beginPath();
    ctx.moveTo(15, -6);
    ctx.lineTo(20, -4);
    ctx.lineTo(15, -2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#9a4d3f';
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(-20, -5);
    ctx.lineTo(-18, 4);
    ctx.closePath();
    ctx.fill();
  }, 6, 2);
  ctx.restore();

  // Couple seated on the hillside watching the seasons turn
  const s = Math.min(w, h) * 0.088;
  withPaperShadow(ctx, () => {
    drawPaperPerson(ctx, x + w * 0.62 + p3.dx, gy + 4, s, { dir: -1, fill: '#223a35' });
    drawPaperPerson(ctx, x + w * 0.7 + p3.dx, gy + 4, s, { dress: true, dir: -1, fill: '#223a35' });
  }, 6, 2);

  // Foreground cream ridge
  withPaperShadow(ctx, () => {
    ctx.fillStyle = '#f6efe0';
    ctx.beginPath();
    ctx.moveTo(x - 16, y + h);
    ctx.quadraticCurveTo(x + w * 0.5, y + h * 0.85, x + w + 16, y + h * 0.88);
    ctx.lineTo(x + w + 16, y + h);
    ctx.closePath();
    ctx.fill();
  });

  return { x: bx, y: by, r: 24 };
}

/* ============================================================
   Movement V — Sundays ("Small quiet rituals")
   Sunlit balcony window, steaming kettle, twin coffee cups, leaves
   ============================================================ */
function drawSundays(ctx, x, y, w, h, t, phase, par, burst, reduced) {
  const p2 = par(0.4);
  // Warm morning sun disc through balcony window
  const sx = x + w * 0.72 + p2.dx;
  const sy = y + h * 0.28 + p2.dy;
  const sunG = ctx.createRadialGradient(sx, sy, 4, sx, sy, w * 0.34);
  sunG.addColorStop(0, 'rgba(255, 248, 220, 0.95)');
  sunG.addColorStop(0.45, 'rgba(255, 232, 182, 0.38)');
  sunG.addColorStop(1, 'rgba(255, 232, 182, 0)');
  ctx.fillStyle = sunG;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#fff5d6';
  ctx.beginPath();
  ctx.arc(sx, sy, Math.min(w, h) * 0.08, 0, TAU);
  ctx.fill();

  // Balcony railing (Layer 2)
  ctx.strokeStyle = 'rgba(42, 64, 58, 0.35)';
  ctx.lineWidth = 2;
  const railY = y + h * 0.58 + p2.dy;
  ctx.beginPath();
  ctx.moveTo(x, railY);
  ctx.lineTo(x + w, railY);
  ctx.stroke();
  for (let i = 1; i < 12; i++) {
    ctx.beginPath();
    ctx.moveTo(x + (w / 12) * i, railY);
    ctx.lineTo(x + (w / 12) * i, y + h * 0.82);
    ctx.stroke();
  }

  // Hanging paper vine fronds from the upper-left corner
  const p3 = par(0.65);
  withPaperShadow(ctx, () => {
    ctx.fillStyle = '#486b5e';
    for (let i = 0; i < 6; i++) {
      const lx = x + w * 0.14 + i * 16 + p3.dx;
      const ly = y + h * 0.12 + i * 15 + Math.sin(t + i) * (reduced ? 0 : 2);
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(0.4 + i * 0.15);
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 6, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }, 6, 2);

  // Café table + two steaming mugs + Interactive Charm: Copper morning kettle
  const ty = y + h * 0.77 + p3.dy;
  withPaperShadow(ctx, () => {
    ctx.fillStyle = '#efe4cf';
    ctx.beginPath();
    ctx.roundRect(x + w * 0.16 + p3.dx, ty, w * 0.68, h * 0.24, 6);
    ctx.fill();
  });

  // Two ceramic cups
  for (const [fx, col] of [[0.33, '#faf5ea'], [0.45, '#d4b26a']]) {
    const cx = x + w * fx + p3.dx;
    withPaperShadow(ctx, () => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(cx - 12, ty - 20, 24, 20, [3, 3, 7, 7]);
      ctx.fill();
    }, 5, 2);
    // Gentle steam curl
    ctx.strokeStyle = 'rgba(255, 250, 238, 0.72)';
    ctx.lineWidth = 1.4;
    const sw = reduced ? 0 : Math.sin(phase * 1.5 + t * 1.8 + fx * 10) * 4;
    ctx.beginPath();
    ctx.moveTo(cx, ty - 24);
    ctx.quadraticCurveTo(cx + sw, ty - 38, cx - sw * 0.6, ty - 50);
    ctx.stroke();
  }

  // Interactive Charm: Terracotta/copper gooseneck kettle
  const kx = x + w * 0.64 + p3.dx;
  const ky = ty - 16;
  withPaperShadow(ctx, () => {
    ctx.fillStyle = '#c96b5b';
    ctx.beginPath();
    ctx.roundRect(kx - 18, ky - 14, 34, 30, [10, 10, 4, 4]);
    ctx.fill();
    ctx.fillStyle = '#d4b26a';
    ctx.beginPath();
    ctx.arc(kx - 1, ky - 17, 4, 0, TAU);
    ctx.fill();
    // Gooseneck spout
    ctx.strokeStyle = '#c96b5b';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(kx - 16, ky + 6);
    ctx.quadraticCurveTo(kx - 30, ky + 4, kx - 28, ky - 12);
    ctx.stroke();
  }, 6, 3);

  // Rising joyful steam ribbon (extra dramatic when tapped!)
  ctx.strokeStyle = `rgba(255, 248, 230, ${0.65 + burst * 0.35})`;
  ctx.lineWidth = 1.8;
  for (let i = 0; i < (burst > 0.05 ? 3 : 2); i++) {
    const ph = reduced ? 0.5 : (t * 0.5 + i * 0.4) % 1;
    ctx.globalAlpha = 1 - ph;
    ctx.beginPath();
    ctx.moveTo(kx - 28, ky - 16 - ph * 10);
    ctx.quadraticCurveTo(
      kx - 28 + Math.sin(t * 3 + i) * (6 + burst * 10),
      ky - 32 - ph * 22,
      kx - 24,
      ky - 46 - ph * (28 + burst * 20)
    );
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  return { x: kx - 2, y: ky, r: 26 };
}

/* ============================================================
   Movement VI — The Question ("The quietest yes")
   Botanical glasshouse conservatory arches at twilight + proposal
   ============================================================ */
function drawQuestion(ctx, x, y, w, h, t, phase, par, burst, reduced) {
  // Pinprick stars behind glasshouse dome
  ctx.fillStyle = 'rgba(255, 240, 200, 0.8)';
  for (let i = 0; i < 24; i++) {
    const sx = x + ((i * 0.137 + 0.07) % 0.86 + 0.07) * w;
    const sy = y + ((i * 0.119 + 0.06) % 0.48 + 0.06) * h;
    const tw = reduced ? 0.7 : 0.35 + 0.65 * Math.abs(Math.sin(t * 1.5 + i * 1.7));
    ctx.globalAlpha = tw;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.2 + (i % 2) * 0.6, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Interactive Charm: Gleaming brass North Star above the conservatory arch
  const p1 = par(0.3);
  const starX = x + w * 0.5 + p1.dx;
  const starY = y + h * 0.22 + p1.dy;
  const sr = 9 + (reduced ? 0 : Math.sin(t * 2.5) * 1.8) + burst * 8;
  const sg = ctx.createRadialGradient(starX, starY, 0, starX, starY, sr * 4.2);
  sg.addColorStop(0, 'rgba(255, 232, 168, 0.85)');
  sg.addColorStop(1, 'rgba(255, 232, 168, 0)');
  ctx.fillStyle = sg;
  ctx.fillRect(starX - sr * 4.5, starY - sr * 4.5, sr * 9, sr * 9);
  ctx.fillStyle = '#fff5d6';
  ctx.beginPath();
  ctx.moveTo(starX, starY - sr);
  ctx.lineTo(starX + sr * 0.26, starY - sr * 0.26);
  ctx.lineTo(starX + sr, starY);
  ctx.lineTo(starX + sr * 0.26, starY + sr * 0.26);
  ctx.lineTo(starX, starY + sr);
  ctx.lineTo(starX - sr * 0.26, starY + sr * 0.26);
  ctx.lineTo(starX - sr, starY);
  ctx.lineTo(starX - sr * 0.26, starY - sr * 0.26);
  ctx.closePath();
  ctx.fill();

  // Glasshouse ribs & botanical conservatory silhouette (Layer 2)
  const p2 = par(0.5);
  const cx = x + w * 0.5 + p2.dx;
  const gy = y + h * 0.84 + p2.dy;
  ctx.strokeStyle = 'rgba(232, 218, 186, 0.34)';
  ctx.lineWidth = 1.6;
  for (const rw of [0.36, 0.24, 0.12]) {
    ctx.beginPath();
    ctx.ellipse(cx, gy, w * rw, h * 0.56, 0, Math.PI, 0);
    ctx.stroke();
  }
  // Conservatory palms flanking left & right
  withPaperShadow(ctx, () => {
    ctx.fillStyle = '#243c37';
    for (const side of [-1, 1]) {
      const fx = cx + side * w * 0.34;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(fx, gy);
        ctx.quadraticCurveTo(fx - side * (16 + i * 8), gy - 26 - i * 12, fx - side * (36 + i * 10), gy - 14 - i * 10);
        ctx.quadraticCurveTo(fx - side * (14 + i * 6), gy - 14 - i * 10, fx, gy);
        ctx.fill();
      }
    }
  }, 8, 2);

  // Proposal figures under warm twilight pool (Layer 3)
  const p3 = par(0.75);
  const px3 = x + w * 0.5 + p3.dx;
  const s = Math.min(w, h) * 0.11;
  const pool = ctx.createRadialGradient(px3, gy - s, 4, px3, gy - s, s * 2.8);
  pool.addColorStop(0, 'rgba(255, 224, 152, 0.45)');
  pool.addColorStop(1, 'rgba(255, 224, 152, 0)');
  ctx.fillStyle = pool;
  ctx.fillRect(px3 - s * 3, gy - s * 4, s * 6, s * 4.5);

  withPaperShadow(ctx, () => {
    drawPaperPerson(ctx, px3 - s * 0.72, gy, s, { kneel: true, dir: 1, fill: '#1a2d29' });
    drawPaperPerson(ctx, px3 + s * 0.72, gy, s, { dress: true, dir: -1, fill: '#f5ede0' });
  }, 8, 3);

  // Tiny brass-foil ring glinting between them
  const rx = px3 - s * 0.08;
  const ry = gy - s * 0.96;
  ctx.strokeStyle = '#f4d380';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(rx, ry, 4.2, 0, TAU);
  ctx.stroke();
  const tw = reduced ? 0.8 : 0.4 + 0.6 * Math.abs(Math.sin(t * 4.2));
  ctx.fillStyle = `rgba(255, 250, 224, ${tw})`;
  ctx.beginPath();
  ctx.arc(rx, ry - 4.8, 2, 0, TAU);
  ctx.fill();

  // Foreground conservatory marble terrace
  withPaperShadow(ctx, () => {
    ctx.fillStyle = '#f5eee0';
    ctx.fillRect(x - 10, gy, w + 20, h);
  });

  return { x: starX, y: starY, r: 24 };
}

/* ============================================================
   Movement VII — The Encore (Unlocked Reveal Backdrop)
   Gilded paper arch, couple standing together, cascading petals
   ============================================================ */
function drawEncore(ctx, x, y, w, h, t, phase, par, reduced) {
  const p2 = par(0.45);
  const cx = x + w * 0.5 + p2.dx;
  const gy = y + h * 0.82 + p2.dy;

  // Radiant golden halo behind the arch
  const halo = ctx.createRadialGradient(cx, y + h * 0.46, 8, cx, y + h * 0.46, w * 0.46);
  halo.addColorStop(0, 'rgba(255, 240, 194, 0.75)');
  halo.addColorStop(0.6, 'rgba(232, 198, 124, 0.25)');
  halo.addColorStop(1, 'rgba(232, 198, 124, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(x, y, w, h);

  // Gilded wedding arch
  withPaperShadow(ctx, () => {
    ctx.strokeStyle = '#e6c57a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, gy - h * 0.22, Math.min(w, h) * 0.24, Math.PI, 0);
    ctx.lineTo(cx + Math.min(w, h) * 0.24, gy);
    ctx.moveTo(cx - Math.min(w, h) * 0.24, gy - h * 0.22);
    ctx.lineTo(cx - Math.min(w, h) * 0.24, gy);
    ctx.stroke();
  }, 10, 3);

  // Interlocked golden rings at the crown of the arch
  const rr = Math.min(w, h) * 0.045;
  const ry = gy - h * 0.22 - Math.min(w, h) * 0.24;
  ctx.strokeStyle = '#fff1c4';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx - rr * 0.6, ry, rr, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + rr * 0.6, ry, rr, 0, TAU);
  ctx.stroke();

  // Couple standing hand-in-hand beneath the arch
  const s = Math.min(w, h) * 0.105;
  withPaperShadow(ctx, () => {
    drawPaperPerson(ctx, cx - s * 0.46, gy, s, { dir: 1, fill: '#1a2e2a' });
    drawPaperPerson(ctx, cx + s * 0.46, gy, s, { dress: true, dir: -1, fill: '#faf5ea' });
  }, 8, 3);

  // Falling golden & ivory paper petals
  for (let i = 0; i < 18; i++) {
    const py = ((i * 0.07 + (reduced ? 0.3 : t * 0.06)) % 1.05);
    const px = x + ((i * 0.193 + 0.06) % 0.88 + 0.06) * w + Math.sin(t * 1.4 + i) * 14;
    ctx.save();
    ctx.translate(px, y + py * h);
    ctx.rotate(t + i);
    ctx.fillStyle = i % 3 === 0 ? '#e6c57a' : i % 3 === 1 ? '#f8efe0' : '#d6897b';
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.5, 2.5, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  withPaperShadow(ctx, () => {
    ctx.fillStyle = '#faf5ea';
    ctx.fillRect(x - 10, gy, w + 20, h);
  });
}
