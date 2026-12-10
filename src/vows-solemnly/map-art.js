/**
 * MinaLima-Inspired Architectural Marauder's Map Engraving Engine,
 * Capillary Iron-Gall Ink-Bleed Renderer, Hand-Tinted Great Hall Four-House Floorplan,
 * & Organic Liquid-Silk Invisibility Cloak for No. 08 · Solemnly.
 */
import { HOUSE_PALETTES, drawHouseCrest } from './relics.js';

const TAU = Math.PI * 2;

function seeded(i) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/** Draw an authentic MinaLima curved, shaded folded-parchment banner ribbon */
export function drawFoldedRibbon(ctx, cx, cy, width, height, text, {
  fill = '#f4e8cd',
  backFill = '#cbb286',
  stroke = '#4b2a19',
  textColor = '#2b160c',
  font = 'italic 600 13px "Cormorant Garamond", Georgia, serif',
  curve = 8
} = {}) {
  const hw = width * 0.5;
  const hh = height * 0.5;
  ctx.save();

  // Left & right folded swallowtail back tails
  for (const dir of [-1, 1]) {
    ctx.fillStyle = backFill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(cx + dir * (hw - 6), cy - hh + 4);
    ctx.lineTo(cx + dir * (hw + 18), cy - hh + 8);
    ctx.lineTo(cx + dir * (hw + 11), cy + 5);
    ctx.lineTo(cx + dir * (hw + 18), cy + hh + 6);
    ctx.lineTo(cx + dir * (hw - 8), cy + hh + 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Small dark fold crease triangle beneath main band
    ctx.fillStyle = 'rgba(54, 30, 14, 0.34)';
    ctx.beginPath();
    ctx.moveTo(cx + dir * hw, cy + hh - curve * 0.15);
    ctx.lineTo(cx + dir * (hw - 10), cy + hh + 2);
    ctx.lineTo(cx + dir * (hw - 10), cy + hh - 4);
    ctx.closePath();
    ctx.fill();
  }

  // Main gracefully arched front banner
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(cx - hw, cy - hh);
  ctx.quadraticCurveTo(cx, cy - hh - curve, cx + hw, cy - hh);
  ctx.lineTo(cx + hw, cy + hh);
  ctx.quadraticCurveTo(cx, cy + hh - curve, cx - hw, cy + hh);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Delicate inner hairline flourish
  ctx.strokeStyle = 'rgba(84, 46, 24, 0.32)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(cx - hw + 4, cy - hh + 2.8);
  ctx.quadraticCurveTo(cx, cy - hh - curve + 2.8, cx + hw - 4, cy - hh + 2.8);
  ctx.moveTo(cx - hw + 4, cy + hh - 2.8);
  ctx.quadraticCurveTo(cx, cy + hh - curve - 2.8, cx + hw - 4, cy + hh - 2.8);
  ctx.stroke();

  if (text) {
    ctx.fillStyle = textColor;
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, cy - curve * 0.42 + 0.5);
  }
  ctx.restore();
}

/** Cross-hatched thick stone masonry wall rectangle (true Marauder's Map drafting style!) */
function drawHatchedWall(ctx, x, y, w, h, ink = 'rgba(68, 38, 22, 0.46)') {
  ctx.save();
  ctx.fillStyle = 'rgba(96, 62, 34, 0.12)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.1;
  ctx.strokeRect(x, y, w, h);

  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = 'rgba(72, 42, 22, 0.28)';
  ctx.lineWidth = 0.7;
  const step = 5.5;
  for (let d = -h; d < w + h; d += step) {
    ctx.beginPath();
    ctx.moveTo(x + d, y);
    ctx.lineTo(x + d - h, y + h);
    ctx.stroke();
  }
  ctx.restore();
}

/** Intricate Spiral Turret Staircase drafting */
function drawSpiralStair(ctx, cx, cy, r, steps = 16, ink = 'rgba(72, 40, 22, 0.45)') {
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, TAU); ctx.stroke();
  ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke();
  ctx.fillStyle = 'rgba(72, 40, 22, 0.14)';
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.28, 0, TAU); ctx.fill(); ctx.stroke();

  ctx.lineWidth = 0.75;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * TAU;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r * 0.28, cy + Math.sin(a) * r * 0.28);
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    ctx.stroke();
  }
  // Tiny directional spiral arrow
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.64, -0.6, Math.PI * 1.15);
  ctx.stroke();
  ctx.restore();
}

/** Ornate 16-Point Antique Marauder's Map Compass Rose */
function drawCompassRose(ctx, cx, cy, r) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = 'rgba(74, 42, 24, 0.5)';
  ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.86, 0, TAU); ctx.stroke();

  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU - Math.PI * 0.5;
    const isMajor = i % 4 === 0;
    const isMid = i % 2 === 0;
    const len = isMajor ? r * 0.96 : isMid ? r * 0.68 : r * 0.44;
    const wid = isMajor ? r * 0.15 : isMid ? r * 0.09 : r * 0.05;

    ctx.save();
    ctx.rotate(a);
    // Dark half needle
    ctx.fillStyle = isMajor ? 'rgba(92, 32, 34, 0.74)' : 'rgba(72, 42, 22, 0.52)';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(len, 0); ctx.lineTo(wid, wid); ctx.closePath();
    ctx.fill();
    // Light half needle
    ctx.fillStyle = '#f3e5c6';
    ctx.strokeStyle = 'rgba(72, 42, 22, 0.55)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(len, 0); ctx.lineTo(wid, -wid); ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = '#5e2426';
  ctx.font = '600 8px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('N', 0, -r - 8);
  ctx.fillStyle = 'rgba(74, 42, 24, 0.65)';
  ctx.fillText('S', 0, r + 8);
  ctx.fillText('E', r + 8, 0);
  ctx.fillText('W', -r - 8, 0);
  ctx.restore();
}

/**
 * 1. Generate Fullscreen Edge-to-Edge Aged Folded Parchment Canvas (cached on resize!)
 */
export function buildParchmentCanvas(w, h, dpr = 1) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * dpr));
  c.height = Math.max(1, Math.round(h * dpr));
  const ctx = c.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Warm antique rag-parchment base gradient
  const base = ctx.createRadialGradient(w * 0.5, h * 0.46, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
  base.addColorStop(0, '#f3e6c9');
  base.addColorStop(0.54, '#e5d1a9');
  base.addColorStop(0.84, '#d1b684');
  base.addColorStop(1, '#b69560');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  // Organic aged tea-stain clouds across the sheet
  for (let i = 0; i < 16; i++) {
    const sx = seeded(i * 3 + 1) * w;
    const sy = seeded(i * 3 + 2) * h;
    const sr = 90 + seeded(i * 3 + 3) * 240;
    const sg = ctx.createRadialGradient(sx, sy, sr * 0.1, sx, sy, sr);
    sg.addColorStop(0, 'rgba(136, 92, 44, 0.085)');
    sg.addColorStop(0.7, 'rgba(122, 78, 36, 0.04)');
    sg.addColorStop(1, 'rgba(122, 78, 36, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, TAU); ctx.fill();
  }

  // Fine parchment linen fiber texture + antique foxing specks
  ctx.strokeStyle = 'rgba(104, 68, 32, 0.04)';
  ctx.lineWidth = 0.7;
  for (let y = 0; y < h; y += 6) {
    ctx.beginPath();
    ctx.moveTo(0, y + (seeded(y) - 0.5) * 2);
    ctx.lineTo(w, y + (seeded(y + 99) - 0.5) * 2);
    ctx.stroke();
  }
  for (let i = 0; i < 420; i++) {
    const fx = seeded(i * 5 + 11) * w;
    const fy = seeded(i * 5 + 12) * h;
    const fr = 0.5 + seeded(i * 5 + 13) * 1.4;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(92, 54, 24, 0.14)' : 'rgba(255, 250, 236, 0.24)';
    ctx.fillRect(fx, fy, fr, fr);
  }

  // Authentic Marauder's Map deep 3D accordion fold creases (4 vertical panels + 1 center horizontal crease!)
  const vFolds = [0.2, 0.4, 0.6, 0.8];
  vFolds.forEach((f, idx) => {
    const fx = w * f;
    const valley = idx % 2 === 0;
    const fg = ctx.createLinearGradient(fx - 18, 0, fx + 18, 0);
    if (valley) {
      fg.addColorStop(0, 'rgba(58, 34, 14, 0)');
      fg.addColorStop(0.46, 'rgba(58, 34, 14, 0.18)');
      fg.addColorStop(0.53, 'rgba(255, 249, 232, 0.28)');
      fg.addColorStop(1, 'rgba(58, 34, 14, 0)');
    } else {
      fg.addColorStop(0, 'rgba(58, 34, 14, 0)');
      fg.addColorStop(0.47, 'rgba(255, 249, 232, 0.24)');
      fg.addColorStop(0.54, 'rgba(58, 34, 14, 0.15)');
      fg.addColorStop(1, 'rgba(58, 34, 14, 0)');
    }
    ctx.fillStyle = fg;
    ctx.fillRect(fx - 18, 0, 36, h);
  });

  // Subtle horizontal midpoint fold
  const hfg = ctx.createLinearGradient(0, h * 0.5 - 12, 0, h * 0.5 + 12);
  hfg.addColorStop(0, 'rgba(58, 34, 14, 0)');
  hfg.addColorStop(0.48, 'rgba(58, 34, 14, 0.11)');
  hfg.addColorStop(0.54, 'rgba(255, 249, 232, 0.18)');
  hfg.addColorStop(1, 'rgba(58, 34, 14, 0)');
  ctx.fillStyle = hfg;
  ctx.fillRect(0, h * 0.5 - 12, w, 24);

  // Deep scorched antique parchment vignette around outer screen edges
  const edge = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.34, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
  edge.addColorStop(0, 'rgba(52, 28, 12, 0)');
  edge.addColorStop(0.82, 'rgba(58, 32, 14, 0.14)');
  edge.addColorStop(1, 'rgba(38, 20, 9, 0.42)');
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, w, h);

  return c;
}

/**
 * 2. Generate Ultra-Dense MinaLima Marauder's Map Architectural Ink Engraving Layer (Chapter I)
 */
export function buildCastleMapLayer(w, h, dpr = 1) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * dpr));
  c.height = Math.max(1, Math.round(h * dpr));
  const ctx = c.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const cx = w * 0.5;
  const cy = h * 0.53;
  const compact = w < 740;
  const ink = 'rgba(62, 34, 18, 0.52)';
  const inkSoft = 'rgba(72, 42, 22, 0.28)';
  const inkRed = 'rgba(116, 30, 36, 0.56)';

  // Double engraved folio border with ornate corner filigree brackets
  const m = compact ? 10 : 18;
  ctx.strokeStyle = 'rgba(74, 42, 22, 0.48)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(m, m, w - m * 2, h - m * 2);
  ctx.lineWidth = 0.75;
  ctx.strokeRect(m + 5, m + 5, w - (m + 5) * 2, h - (m + 5) * 2);

  // Corner decorative heraldic rosettes
  for (const [bx, by] of [[m + 5, m + 5], [w - m - 5, m + 5], [m + 5, h - m - 5], [w - m - 5, h - m - 5]]) {
    ctx.fillStyle = 'rgba(112, 34, 38, 0.42)';
    ctx.beginPath(); ctx.arc(bx, by, 5, 0, TAU); ctx.fill();
    ctx.strokeStyle = ink;
    ctx.beginPath(); ctx.arc(bx, by, 11, 0, TAU); ctx.stroke();
  }

  // ---- OUTER CASTLE CURTAIN WALLS & BASTION CORRIDORS ----
  const padX = compact ? 22 : 44;
  const padY = compact ? 60 : 70;
  drawHatchedWall(ctx, padX, padY, w - padX * 2, 10);
  drawHatchedWall(ctx, padX, h - padY, w - padX * 2, 10);
  drawHatchedWall(ctx, padX, padY, 10, h - padY * 2);
  drawHatchedWall(ctx, w - padX - 10, padY, 10, h - padY * 2);

  // Grand east-west stone corridor connecting Slytherin Stair -> Restricted Section -> Gryffindor Landing!
  const corH = compact ? 38 : 54;
  drawHatchedWall(ctx, padX + 10, cy - corH * 0.5 - 8, w - (padX + 10) * 2, 8);
  drawHatchedWall(ctx, padX + 10, cy + corH * 0.5, w - (padX + 10) * 2, 8);

  // Flagstone paving grid inside main horizontal corridor
  ctx.strokeStyle = inkSoft;
  ctx.lineWidth = 0.65;
  for (let x = padX + 26; x < w - padX - 26; x += 22) {
    ctx.beginPath();
    ctx.moveTo(x, cy - corH * 0.5);
    ctx.lineTo(x, cy + corH * 0.5);
    ctx.stroke();
  }

  // North-south transept hall passing through center
  const trW = compact ? 50 : 72;
  drawHatchedWall(ctx, cx - trW * 0.5 - 7, padY + 42, 7, h - padY * 2 - 84);
  drawHatchedWall(ctx, cx + trW * 0.5, padY + 42, 7, h - padY * 2 - 84);

  // ---- CENTRAL OCTAGONAL RESTRICTED SECTION & RIB-VAULTED LIBRARY HALL ----
  const octR = compact ? Math.min(w * 0.24, 96) : Math.min(w * 0.145, h * 0.21, 152);
  ctx.save();
  ctx.fillStyle = '#efe1c1';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + Math.PI / 8;
    const vx = cx + Math.cos(a) * octR;
    const vy = cy + Math.sin(a) * octR * 0.84;
    if (i === 0) ctx.moveTo(vx, vy);
    else ctx.lineTo(vx, vy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner octagonal gallery & Gothic tierceron rib-vault webbing!
  ctx.lineWidth = 0.85;
  ctx.strokeStyle = 'rgba(72, 42, 22, 0.34)';
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + Math.PI / 8;
    const vx = cx + Math.cos(a) * octR * 0.84;
    const vy = cy + Math.sin(a) * octR * 0.84 * 0.84;
    if (i === 0) ctx.moveTo(vx, vy);
    else ctx.lineTo(vx, vy);
  }
  ctx.closePath();
  ctx.stroke();

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + Math.PI / 8;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * octR, cy + Math.sin(a) * octR * 0.84);
    ctx.stroke();
  }

  // Inked library bookshelves tucked along the diagonal library bays!
  for (let i = 0; i < 8; i++) {
    if (i === 0 || i === 3 || i === 4 || i === 7) continue; // leave corridor portals open
    const a = (i / 8) * TAU;
    const bx = cx + Math.cos(a) * octR * 0.64;
    const by = cy + Math.sin(a) * octR * 0.54;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(a + Math.PI * 0.5);
    ctx.strokeStyle = 'rgba(72, 40, 22, 0.48)';
    ctx.strokeRect(-14, -4, 28, 8);
    for (let s = -10; s <= 10; s += 4) {
      ctx.beginPath(); ctx.moveTo(s, -4); ctx.lineTo(s, 4); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();

  // ---- FOUR INTRICATE WING QUADRANTS (Zero empty space anywhere!) ----
  // 1. Upper-Left: Grand Staircase Turrets & Owlery Clerestory
  const ulX = padX + (compact ? 42 : 76);
  const ulY = padY + (compact ? 48 : 66);
  drawSpiralStair(ctx, ulX, ulY, compact ? 20 : 30, 18);
  if (!compact) {
    drawSpiralStair(ctx, ulX + 86, ulY + 18, 19, 14);
    // Moving staircases drawn as inked parallel treads bridging turrets
    ctx.strokeStyle = ink;
    ctx.lineWidth = 0.85;
    for (let s = 0; s < 7; s++) {
      ctx.beginPath();
      ctx.moveTo(ulX + 32 + s * 5, ulY - 4 + s * 2);
      ctx.lineTo(ulX + 32 + s * 5, ulY + 16 + s * 2);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(72, 42, 22, 0.62)';
    ctx.font = 'italic 500 11px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('Grand Staircase & Owlery', ulX - 18, ulY + 46);
  }

  // 2. Upper-Right: Astronomy Tower Astrolabe Observatory!
  const urX = w - padX - (compact ? 44 : 84);
  const urY = padY + (compact ? 50 : 72);
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.1;
  const astR = compact ? 24 : 38;
  ctx.beginPath(); ctx.arc(urX, urY, astR, 0, TAU); ctx.stroke();
  ctx.strokeStyle = inkSoft;
  ctx.beginPath(); ctx.arc(urX, urY, astR * 0.72, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(urX, urY, astR * 0.42, 0, TAU); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    ctx.beginPath();
    ctx.moveTo(urX + Math.cos(a) * astR * 0.42, urY + Math.sin(a) * astR * 0.42);
    ctx.lineTo(urX + Math.cos(a) * astR, urY + Math.sin(a) * astR);
    ctx.stroke();
  }
  // Celestial star points
  ctx.fillStyle = inkRed;
  for (let i = 0; i < 5; i++) {
    const a = i * 1.25 + 0.3;
    ctx.beginPath();
    ctx.arc(urX + Math.cos(a) * astR * 0.58, urY + Math.sin(a) * astR * 0.58, 2, 0, TAU);
    ctx.fill();
  }
  if (!compact) {
    ctx.fillStyle = 'rgba(72, 42, 22, 0.62)';
    ctx.font = 'italic 500 11px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('Turris Astronomiae', urX + 26, urY + astR + 14);
  }
  ctx.restore();

  // 3. Lower-Left: Slytherin Dungeons, Potions Cellar & Cloister Bays
  const llX = padX + (compact ? 42 : 76);
  const llY = h - padY - (compact ? 52 : 68);
  drawSpiralStair(ctx, llX, llY, compact ? 18 : 26, 16);
  if (!compact) {
    // Vaulted dungeon arches & apothecary alcove ribs
    for (let b = 0; b < 4; b++) {
      const bx = llX + 46 + b * 44;
      ctx.strokeStyle = 'rgba(28, 76, 52, 0.38)';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, llY - 22, 38, 44);
      ctx.beginPath();
      ctx.moveTo(bx, llY - 22); ctx.lineTo(bx + 38, llY + 22);
      ctx.moveTo(bx + 38, llY - 22); ctx.lineTo(bx, llY + 22);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(24, 68, 46, 0.68)';
    ctx.font = 'italic 500 11px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('Subterranea Slytherin · Potions Cellar', llX + 46, llY - 34);
  }

  // 4. Lower-Right: Gryffindor Landing, Portrait Gallery & Secret Passages
  const lrX = w - padX - (compact ? 42 : 76);
  const lrY = h - padY - (compact ? 52 : 68);
  drawSpiralStair(ctx, lrX, lrY, compact ? 18 : 26, 16);
  if (!compact) {
    for (let b = 0; b < 4; b++) {
      const bx = lrX - 84 - b * 44;
      ctx.strokeStyle = 'rgba(116, 30, 36, 0.36)';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, lrY - 22, 38, 44);
      ctx.beginPath();
      ctx.arc(bx + 19, lrY, 11, 0, TAU);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(110, 26, 34, 0.68)';
    ctx.font = 'italic 500 11px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('Gryffindor Landing · Portrait Gallery', lrX - 46, lrY - 34);
  }

  // Dotted winding Secret Passages connecting rooms across the parchment!
  ctx.save();
  ctx.strokeStyle = 'rgba(118, 36, 40, 0.42)';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([4, 5]);
  ctx.beginPath();
  ctx.moveTo(ulX + 24, ulY + 24);
  ctx.bezierCurveTo(cx - 120, ulY + 60, cx - 180, cy - 60, cx - octR * 0.7, cy - 20);
  ctx.moveTo(urX - 24, urY + 26);
  ctx.bezierCurveTo(cx + 120, urY + 55, cx + 160, cy - 40, cx + octR * 0.7, cy - 20);
  ctx.moveTo(llX + 22, llY - 20);
  ctx.quadraticCurveTo(cx - 90, llY - 70, cx, cy + octR * 0.84);
  ctx.moveTo(lrX - 22, lrY - 20);
  ctx.quadraticCurveTo(cx + 90, lrY - 70, cx, cy + octR * 0.84);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Ornate 16-point Antique Compass Rose in lower center-left corridor
  if (!compact) {
    drawCompassRose(ctx, cx - octR - 64, h - padY - 68, 32);
  }

  // Authentic MinaLima Folded Scroll Ribbons labeling the Castle Map!
  drawFoldedRibbon(
    ctx,
    cx,
    compact ? 58 : 66,
    compact ? Math.min(w - 60, 290) : 420,
    compact ? 26 : 32,
    'The Marauder’s Map of Theo & Bea',
    {
      font: `italic 600 ${compact ? 17 : 23}px "Cormorant Garamond", Georgia, serif`,
      curve: 9
    }
  );

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#6c1e26';
  ctx.font = `600 ${compact ? 7.5 : 9}px "Space Grotesk", sans-serif`;
  ctx.fillText(
    'MESSRS. ALCOTT & VANCE · PURVEYORS OF ETERNAL DEVOTION · PROUDLY PRESENT',
    cx,
    compact ? 30 : 32
  );
  ctx.restore();

  // Restricted Section folded scroll ribbon below central octagon
  drawFoldedRibbon(
    ctx,
    cx,
    cy + octR * 0.86 + 6,
    compact ? 168 : 212,
    22,
    'THE RESTRICTED SECTION',
    {
      font: '600 8.5px "Space Grotesk", sans-serif',
      textColor: '#5c261c',
      curve: 5
    }
  );

  return c;
}

/**
 * 3. Organic Fractal Capillary Iron-Gall Ink-Bleed Clip Path + Spreading Vein Tendrils!
 * Replaces boring geometric circles with a genuine blotching, vein-seeping parchment ink spread.
 */
export function buildInkBleedPath(ctx, ox, oy, radius, lobes = 32) {
  ctx.beginPath();
  for (let i = 0; i <= lobes; i++) {
    const a = (i / lobes) * TAU;
    const n1 = Math.sin(a * 5 + 0.7) * 0.085;
    const n2 = Math.cos(a * 9 - 1.3) * 0.055;
    const n3 = Math.sin(a * 17 + 2.1) * 0.025;
    const r = Math.max(2, radius * (1 + n1 + n2 + n3));
    const px = ox + Math.cos(a) * r;
    const py = oy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function drawCapillaryInkRim(ctx, ox, oy, radius, progress) {
  if (progress <= 0.01 || progress >= 0.99) return;
  const edgeAlpha = Math.sin(progress * Math.PI) * 0.72;
  ctx.save();
  // Wet iron-gall bleeding fringe along the expanding organic contour
  buildInkBleedPath(ctx, ox, oy, radius, 36);
  ctx.strokeStyle = `rgba(42, 22, 12, ${(edgeAlpha * 0.78).toFixed(2)})`;
  ctx.lineWidth = 7 * (1 - progress * 0.55);
  ctx.stroke();

  ctx.strokeStyle = `rgba(116, 30, 36, ${(edgeAlpha * 0.45).toFixed(2)})`;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Dendritic capillary ink tendrils racing slightly ahead along parchment fibers!
  const branches = 18;
  ctx.strokeStyle = `rgba(52, 28, 16, ${(edgeAlpha * 0.62).toFixed(2)})`;
  ctx.lineCap = 'round';
  for (let i = 0; i < branches; i++) {
    const a = (i / branches) * TAU + seeded(i + 4) * 0.22;
    const rBase = radius * (0.94 + Math.sin(a * 5 + 0.7) * 0.08);
    const reach = 18 + seeded(i * 7) * 46 * (1 - progress * 0.35);
    const sx = ox + Math.cos(a) * rBase;
    const sy = oy + Math.sin(a) * rBase;
    const mx = ox + Math.cos(a + 0.06) * (rBase + reach * 0.55);
    const my = oy + Math.sin(a + 0.06) * (rBase + reach * 0.55);
    const ex = ox + Math.cos(a - 0.04) * (rBase + reach);
    const ey = oy + Math.sin(a - 0.04) * (rBase + reach);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(mx, my, ex, ey);
    ctx.stroke();

    // Fine fork twig off the capillary vein
    const fx = mx + Math.cos(a + 0.52) * (reach * 0.38);
    const fy = my + Math.sin(a + 0.52) * (reach * 0.38);
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.lineTo(fx, fy);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * 4. Generate Breathtaking Hand-Tinted Four-House Great Hall Floorplan Layer (Chapter V!)
 * Replaces bare wireframe rectangles with 4 distinct architectural House Pavilions,
 * engraved stone colonnades, feast tables with goblets/benches, hearth/botanical details,
 * checkered stone nave, and grand oak Entrance Doors!
 */
export function buildGreatHallMapLayer(w, h, topY, dpr = 1) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * dpr));
  c.height = Math.max(1, Math.round(h * dpr));
  const ctx = c.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const compact = w < 780;
  const cx = w * 0.5;
  const hallH = Math.max(260, h - topY);
  const padX = compact ? 12 : 26;
  const padB = compact ? 52 : 42;
  const ink = 'rgba(66, 36, 20, 0.52)';
  const inkSoft = 'rgba(72, 42, 22, 0.24)';

  // Outer perimeter Great Hall masonry walls & Gothic buttress piers
  drawHatchedWall(ctx, padX, topY + 8, w - padX * 2, 10);
  drawHatchedWall(ctx, padX, h - padB, w - padX * 2, 10);
  drawHatchedWall(ctx, padX, topY + 8, 10, h - topY - padB - 8);
  drawHatchedWall(ctx, w - padX - 10, topY + 8, 10, h - topY - padB - 8);

  // Exterior Gothic flying-buttress pilaster notches along left & right walls
  for (let i = 1; i <= 4; i++) {
    const py = topY + 18 + (i / 5) * (hallH - padB - 20);
    drawHatchedWall(ctx, padX + 10, py - 6, 12, 12);
    drawHatchedWall(ctx, w - padX - 22, py - 6, 12, 12);
  }

  // Grand central ceremonial stone nave aisle (checkered diagonal flagstones!)
  const naveW = compact ? Math.min(w - 50, 290) : Math.min(w * 0.31, 410);
  const naveX = cx - naveW * 0.5;
  ctx.save();
  ctx.strokeStyle = 'rgba(74, 42, 22, 0.16)';
  ctx.lineWidth = 0.7;
  const tile = 22;
  for (let x = naveX; x <= naveX + naveW; x += tile) {
    ctx.beginPath(); ctx.moveTo(x, topY + 18); ctx.lineTo(x, h - padB); ctx.stroke();
  }
  for (let y = topY + 18; y <= h - padB; y += tile) {
    ctx.beginPath(); ctx.moveTo(naveX, y); ctx.lineTo(naveX + naveW, y); ctx.stroke();
  }
  ctx.restore();

  // Grand double-leaf iron-bound Oak Entrance Doors centered at bottom wall!
  ctx.save();
  const doorW = compact ? 76 : 112;
  ctx.fillStyle = '#e7d5b0';
  ctx.fillRect(cx - doorW * 0.5, h - padB - 2, doorW, 14);
  ctx.strokeStyle = '#4a2816';
  ctx.lineWidth = 1.4;
  // Two swinging door arc quadrants showing guests stepping into the Great Hall!
  ctx.beginPath();
  ctx.arc(cx - doorW * 0.5, h - padB, doorW * 0.48, -Math.PI * 0.45, 0);
  ctx.moveTo(cx + doorW * 0.5, h - padB);
  ctx.arc(cx + doorW * 0.5, h - padB, doorW * 0.48, Math.PI, Math.PI * 1.45);
  ctx.stroke();
  ctx.fillStyle = 'rgba(78, 42, 22, 0.65)';
  ctx.font = '600 8px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GREAT OAK ENTRANCE DOORS', cx, h - padB + 22);
  ctx.restore();

  // ---- FOUR ARCHITECTURAL HOUSE BANQUET PAVILIONS (Desktop + Tablet; Compact adapts cleanly!) ----
  const innerL = padX + 26;
  const innerR = w - padX - 26;
  const leftZoneW = Math.max(0, naveX - 18 - innerL);
  const rightZoneX = naveX + naveW + 18;
  const rightZoneW = Math.max(0, innerR - rightZoneX);
  const zoneTop = topY + 28;
  const zoneBot = h - padB - 18;
  const midY = (zoneTop + zoneBot) * 0.5;

  const pavilions = [];

  if (!compact && leftZoneW >= 130) {
    const gapY = 18;
    const pavH = (zoneBot - zoneTop - gapY) * 0.5;
    pavilions.push(
      { house: 'gryffindor', label: 'GRYFFINDOR · TABLE I', sub: 'Hearth & Goblet', x: innerL, y: zoneTop, w: leftZoneW, h: pavH, wash: 'rgba(148, 34, 44, 0.11)', edge: 'rgba(140, 29, 40, 0.44)' },
      { house: 'ravenclaw',  label: 'RAVENCLAW · TABLE II', sub: 'Astronomy Arch',  x: innerL, y: midY + gapY * 0.5, w: leftZoneW, h: pavH, wash: 'rgba(30, 62, 112, 0.11)', edge: 'rgba(29, 61, 110, 0.44)' },
      { house: 'hufflepuff', label: 'HUFFLEPUFF · TABLE III', sub: 'Honey & Hearth', x: rightZoneX, y: zoneTop, w: rightZoneW, h: pavH, wash: 'rgba(184, 135, 28, 0.12)', edge: 'rgba(156, 110, 18, 0.48)' },
      { house: 'slytherin',  label: 'SLYTHERIN · TABLE IV', sub: 'Emerald Cloister', x: rightZoneX, y: midY + gapY * 0.5, w: rightZoneW, h: pavH, wash: 'rgba(28, 84, 58, 0.11)', edge: 'rgba(28, 84, 58, 0.44)' }
    );

    // Thick cross-hatched stone dividing colonnade walls separating Upper & Lower House Pavilions!
    drawHatchedWall(ctx, innerL, midY - 4, leftZoneW, 8);
    drawHatchedWall(ctx, rightZoneX, midY - 4, rightZoneW, 8);

    // Carved stone colonnade pillars framing the Grand Nave beside each House Pavilion!
    for (let i = 0; i <= 4; i++) {
      const py = zoneTop + (i / 4) * (zoneBot - zoneTop);
      for (const px of [naveX - 10, naveX + naveW + 10]) {
        ctx.fillStyle = '#dec99e';
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(px, py, 6, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(px, py, 2.2, 0, TAU); ctx.stroke();
      }
    }

    // Draw each bespoke House Banquet Pavilion!
    for (const p of pavilions) {
      ctx.save();
      // Authentic archival hand-tinted watercolor wash inside the House bay
      ctx.fillStyle = p.wash;
      ctx.fillRect(p.x, p.y, p.w, p.h);

      // Ornate double-framed House architectural chamber border with chamfered corner arcs
      ctx.strokeStyle = p.edge;
      ctx.lineWidth = 1.3;
      ctx.strokeRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = inkSoft;
      ctx.lineWidth = 0.8;
      ctx.strokeRect(p.x + 5, p.y + 5, p.w - 10, p.h - 10);

      // Gothic ribbed ceiling cross-vault lines inside each House bay
      ctx.strokeStyle = 'rgba(72, 42, 22, 0.12)';
      ctx.beginPath();
      ctx.moveTo(p.x + 5, p.y + 5); ctx.lineTo(p.x + p.w - 5, p.y + p.h - 5);
      ctx.moveTo(p.x + p.w - 5, p.y + 5); ctx.lineTo(p.x + 5, p.y + p.h - 5);
      ctx.stroke();

      // Long inked Great Hall Feasting Table + flanking oak benches + miniature goblets & candelabras!
      const tblW = Math.min(p.w * 0.62, 180);
      const tblH = Math.min(p.h * 0.24, 34);
      const tx = p.x + (p.w - tblW) * 0.5;
      const ty = p.y + p.h * 0.54 - tblH * 0.5;

      // Top & bottom oak benches
      ctx.fillStyle = 'rgba(92, 56, 30, 0.18)';
      ctx.strokeStyle = 'rgba(72, 40, 22, 0.42)';
      ctx.lineWidth = 0.8;
      ctx.fillRect(tx + 8, ty - 11, tblW - 16, 6);
      ctx.strokeRect(tx + 8, ty - 11, tblW - 16, 6);
      ctx.fillRect(tx + 8, ty + tblH + 5, tblW - 16, 6);
      ctx.strokeRect(tx + 8, ty + tblH + 5, tblW - 16, 6);

      // Long banquet feast table
      ctx.fillStyle = '#efe2c4';
      ctx.strokeStyle = p.edge;
      ctx.lineWidth = 1.25;
      ctx.fillRect(tx, ty, tblW, tblH);
      ctx.strokeRect(tx, ty, tblW, tblH);

      // Tiny inked goblets, platters & triple-branch candelabras down the center runner!
      const places = Math.max(4, Math.floor(tblW / 28));
      for (let i = 0; i < places; i++) {
        const gx = tx + ((i + 0.5) / places) * tblW;
        // Plates top & bottom
        ctx.strokeStyle = 'rgba(72, 40, 22, 0.42)';
        ctx.lineWidth = 0.7;
        ctx.beginPath(); ctx.arc(gx, ty + 6, 3.2, 0, TAU); ctx.stroke();
        ctx.beginPath(); ctx.arc(gx, ty + tblH - 6, 3.2, 0, TAU); ctx.stroke();
        // Center gilded candelabra dot
        if (i % 2 === 1) {
          ctx.fillStyle = 'rgba(186, 134, 42, 0.72)';
          ctx.beginPath(); ctx.arc(gx, ty + tblH * 0.5, 2.3, 0, TAU); ctx.fill();
        }
      }

      // House-specific architectural detail etched into the outer wall!
      if (p.house === 'gryffindor') {
        // Roaring hearth fireplace etched into upper-left wall
        ctx.strokeStyle = p.edge;
        ctx.strokeRect(p.x + 12, p.y + p.h * 0.34, 14, p.h * 0.32);
      } else if (p.house === 'ravenclaw') {
        // Brass astrolabe ring etched beside table
        ctx.strokeStyle = p.edge;
        ctx.beginPath(); ctx.arc(p.x + 24, p.y + p.h * 0.54, 11, 0, TAU); ctx.stroke();
      } else if (p.house === 'hufflepuff') {
        // Botanical archway bay on right wall
        ctx.strokeStyle = p.edge;
        ctx.beginPath(); ctx.arc(p.x + p.w - 18, p.y + p.h * 0.54, 12, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
      } else {
        // Coiled serpent column motif in Slytherin corner
        ctx.strokeStyle = p.edge;
        ctx.beginPath(); ctx.arc(p.x + p.w - 22, p.y + p.h * 0.54, 10, 0, TAU); ctx.stroke();
      }

      // Heraldic House Crest + Folded MinaLima Banner Ribbon crowning each House Pavilion!
      drawHouseCrest(ctx, p.x + 26, p.y + 26, p.house, 0.64);
      drawFoldedRibbon(
        ctx,
        p.x + p.w * 0.5 + 10,
        p.y + 24,
        Math.min(p.w - 68, 178),
        20,
        p.label,
        {
          fill: '#f5ebd3',
          stroke: p.edge,
          textColor: HOUSE_PALETTES[p.house]?.ink || '#3a2216',
          font: '600 8px "Space Grotesk", sans-serif',
          curve: 4
        }
      );

      // Whispered House Table motto in italic calligraphy at lower pavilion margin
      ctx.fillStyle = HOUSE_PALETTES[p.house]?.ink || '#4a2e1b';
      ctx.globalAlpha = 0.72;
      ctx.font = 'italic 500 11.5px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(p.sub, p.x + p.w * 0.5, p.y + p.h - 14);
      ctx.restore();
    }
  } else {
    // Portrait mobile: compact 4-house header medallions along the top of the Great Hall floor!
    const houses = ['gryffindor', 'ravenclaw', 'hufflepuff', 'slytherin'];
    houses.forEach((hid, i) => {
      const mx = padX + 28 + ((w - (padX + 28) * 2) * i) / 3;
      const my = topY + 34;
      drawHouseCrest(ctx, mx, my, hid, 0.56);
    });
  }

  return { canvas: c, pavilions };
}

/**
 * 5. Organic Woven Liquid-Silk Invisibility Cloak Lens + Folded Corner Cloak Hem!
 * ZERO dashed lines, ZERO geometric circle — looks like rippling Demiguise silver silk!
 */
export function drawInvisibilityCloakVeil(ctx, lx, ly, radius, t, { revealCallback = null } = {}) {
  const buildOrganicCloakBlob = (rScale = 1, phaseOff = 0) => {
    const pts = 28;
    ctx.beginPath();
    for (let i = 0; i <= pts; i++) {
      const a = (i / pts) * TAU;
      const wave =
        Math.sin(a * 3 + t * 1.9 + phaseOff) * 0.065 +
        Math.cos(a * 5 - t * 2.5 + phaseOff) * 0.038 +
        Math.sin(a * 7 + t * 1.1) * 0.018;
      const r = radius * rScale * (1 + wave);
      const px = lx + Math.cos(a) * r;
      const py = ly + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  };

  ctx.save();
  // Soft pearlescent atmospheric moonlight aura bleeding softly outside the silk
  const outer = ctx.createRadialGradient(lx, ly, radius * 0.35, lx, ly, radius * 1.42);
  outer.addColorStop(0, 'rgba(218, 240, 255, 0.14)');
  outer.addColorStop(0.65, 'rgba(170, 212, 248, 0.09)');
  outer.addColorStop(1, 'rgba(160, 200, 240, 0)');
  ctx.fillStyle = outer;
  ctx.beginPath(); ctx.arc(lx, ly, radius * 1.42, 0, TAU); ctx.fill();

  // Clip to the undulating Demiguise liquid-silk veil contour!
  buildOrganicCloakBlob(1, 0);
  ctx.clip();

  // Subtle translucent liquid-mercury refraction wash
  const sheen = ctx.createRadialGradient(lx - radius * 0.25, ly - radius * 0.28, 6, lx, ly, radius * 1.15);
  sheen.addColorStop(0, 'rgba(240, 250, 255, 0.24)');
  sheen.addColorStop(0.55, 'rgba(182, 218, 248, 0.14)');
  sheen.addColorStop(0.88, 'rgba(222, 242, 255, 0.26)');
  sheen.addColorStop(1, 'rgba(255, 255, 255, 0.04)');
  ctx.fillStyle = sheen;
  ctx.fillRect(lx - radius * 1.4, ly - radius * 1.4, radius * 2.8, radius * 2.8);

  // Flowing iridescent gossamer silk caustic ribbons rippling across the cloak!
  for (let s = 0; s < 5; s++) {
    const sy = ly - radius * 0.72 + s * (radius * 0.36);
    ctx.strokeStyle = s % 2 === 0 ? 'rgba(244, 252, 255, 0.28)' : 'rgba(176, 220, 255, 0.22)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = -radius * 1.1; x <= radius * 1.1; x += 14) {
      const wy = sy + Math.sin(x * 0.045 + t * (2.2 + s * 0.35) + s * 1.3) * 10;
      if (x === -radius * 1.1) ctx.moveTo(lx + x, wy);
      else ctx.lineTo(lx + x, wy);
    }
    ctx.stroke();
  }

  // Callback draws secret invisible ink revealed ONLY beneath the rippling silk cloak!
  if (revealCallback) revealCallback(ctx);
  ctx.restore();

  // Delicate double liquid-silver silk rim highlight (organic, NEVER dashed!)
  ctx.save();
  buildOrganicCloakBlob(1, 0);
  ctx.strokeStyle = 'rgba(232, 246, 255, 0.42)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  buildOrganicCloakBlob(0.95, 1.4);
  ctx.strokeStyle = 'rgba(188, 224, 255, 0.22)';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.restore();
}

/** Diegetic Folded Silvery Invisibility Cloak Hem draped naturally in the lower-left corner! */
export function drawCornerCloakHem(ctx, x, y, { active = false, hovered = false, t = 0 } = {}) {
  const sway = Math.sin(t * 2.1) * 3;
  ctx.save();
  ctx.translate(x, y);

  // Subtle starlight shimmer glow underneath the silk folds
  const glow = ctx.createRadialGradient(26, -10, 4, 28, -12, active || hovered ? 58 : 38);
  glow.addColorStop(0, active ? 'rgba(218, 242, 255, 0.52)' : hovered ? 'rgba(218, 242, 255, 0.36)' : 'rgba(196, 224, 252, 0.16)');
  glow.addColorStop(1, 'rgba(196, 224, 252, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(28, -12, active || hovered ? 58 : 38, 0, TAU); ctx.fill();

  // Layered folded silvery Demiguise cloak drapery
  const silk = ctx.createLinearGradient(-4, -34, 62, 16);
  silk.addColorStop(0, active ? 'rgba(232, 246, 255, 0.72)' : 'rgba(192, 218, 242, 0.38)');
  silk.addColorStop(0.5, active ? 'rgba(164, 206, 242, 0.48)' : 'rgba(116, 146, 178, 0.26)');
  silk.addColorStop(1, 'rgba(72, 94, 124, 0.18)');

  ctx.fillStyle = silk;
  ctx.strokeStyle = active || hovered ? 'rgba(236, 248, 255, 0.68)' : 'rgba(206, 230, 252, 0.34)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-6, 14);
  ctx.quadraticCurveTo(8, -28 + sway * 0.4, 34, -22 + sway * 0.3);
  ctx.quadraticCurveTo(54, -14 - sway * 0.3, 66, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Silk drape fold curves
  ctx.strokeStyle = 'rgba(244, 252, 255, 0.36)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(8, 12); ctx.quadraticCurveTo(18, -14 + sway * 0.2, 30, -18);
  ctx.moveTo(26, 12); ctx.quadraticCurveTo(36, -8 - sway * 0.2, 46, -6);
  ctx.stroke();

  if (hovered || active) {
    ctx.fillStyle = active ? '#e4f4ff' : 'rgba(232, 244, 255, 0.88)';
    ctx.font = 'italic 500 12.5px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(active ? 'Invisibility Cloak · draped' : 'Lift Invisibility Cloak', 72, -4);
  }
  ctx.restore();
}
