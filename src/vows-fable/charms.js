/**
 * Freestanding 3D Pop-Up Storybook Miniature Keepsakes for No. 07 · Fable
 * Every guest's RSVP hinges upright into Arthur & Camille's illuminated Lake Geneva
 * pop-up storybook kingdom — zero hanging circular lanterns, 100% die-cut cotton-paper
 * fairy-tale miniatures with warm glowing backlit cutout windows & gold filigree!
 */
const TAU = Math.PI * 2;

export const GLOW_TINTS = {
  honey: { hex: '#f5cb78', halo: 'rgba(245, 203, 120, 0.72)', soft: 'rgba(245, 203, 120, 0.28)', paper: '#fff6e4', shade: '#e9d9be' },
  rose:  { hex: '#e890a4', halo: 'rgba(232, 144, 164, 0.68)', soft: 'rgba(232, 144, 164, 0.26)', paper: '#fdf1f4', shade: '#e5ced6' },
  moon:  { hex: '#fff2cf', halo: 'rgba(255, 242, 207, 0.76)', soft: 'rgba(255, 242, 207, 0.28)', paper: '#fffcf5', shade: '#e5dece' },
  lilac: { hex: '#be9ef0', halo: 'rgba(190, 158, 240, 0.68)', soft: 'rgba(190, 158, 240, 0.26)', paper: '#f5f0fd', shade: '#d9cef0' },
  peach: { hex: '#f5a578', halo: 'rgba(245, 165, 120, 0.70)', soft: 'rgba(245, 165, 120, 0.26)', paper: '#fff2e8', shade: '#ead2c1' }
};

/** Backwards-compatible mapping if an older localStorage charm ID exists */
function normalizeKeepsakeType(raw) {
  if (raw === 'turret' || raw === 'cottage' || raw === 'storybook' || raw === 'arbor' || raw === 'crown' || raw === 'bicycle') {
    return raw;
  }
  if (raw === 'rose') return 'arbor';
  if (raw === 'lantern') return 'cottage';
  if (raw === 'moon') return 'turret';
  return 'storybook';
}

function drawSpark(ctx, x, y, r) {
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

/**
 * Draw a freestanding backlit die-cut 3D Pop-Up Storybook Miniature anchored at (x, baseY).
 * Note: (x, y) is the visual center — internal baseline sits at local y = +22 so it works
 * seamlessly in 3D hinged standees, Wish Reader previews, and RSVP Studio live previews!
 */
export function drawPapercutCharm(ctx, x, y, {
  charm = 'turret',
  tint = 'honey',
  scale = 1,
  rotation = 0,
  hovered = false,
  mine = false,
  name = ''
} = {}) {
  const kind = normalizeKeepsakeType(charm);
  const pal = GLOW_TINTS[tint] || GLOW_TINTS.honey;
  const sc = scale * (hovered ? 1.08 : 1);

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(sc, sc);

  const baseY = 20;

  // 1. Warm radial backlit LED shadowbox aura blooming behind the die-cut miniature!
  const haloR = hovered ? 48 : 38;
  const hg = ctx.createRadialGradient(0, -4, 4, 0, -4, haloR);
  hg.addColorStop(0, hovered ? pal.halo : pal.soft);
  hg.addColorStop(0.55, pal.soft);
  hg.addColorStop(1, 'rgba(255, 224, 156, 0)');
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.arc(0, -4, haloR, 0, TAU);
  ctx.fill();

  // 2. Sculpted folded-paper pop-up base plinth & crease tab on the floor
  ctx.fillStyle = 'rgba(18, 10, 32, 0.36)';
  ctx.beginPath();
  ctx.ellipse(0, baseY + 2, 24, 4.5, 0, 0, TAU);
  ctx.fill();

  ctx.fillStyle = pal.shade;
  ctx.strokeStyle = mine || hovered ? '#ffe39c' : 'rgba(218, 178, 98, 0.65)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.roundRect(-22, baseY - 3, 44, 6, 2.5);
  ctx.fill();
  ctx.stroke();

  // 3. Handcrafted cotton-paper die-cut silhouette with glowing backlit window cutouts!
  ctx.shadowColor = 'rgba(12, 6, 24, 0.44)';
  ctx.shadowBlur = hovered ? 14 : 8;
  ctx.shadowOffsetY = 3;

  if (kind === 'turret') {
    drawTurretMiniature(ctx, baseY, pal);
  } else if (kind === 'cottage') {
    drawCottageMiniature(ctx, baseY, pal);
  } else if (kind === 'storybook') {
    drawStorybookMiniature(ctx, baseY, pal);
  } else if (kind === 'arbor') {
    drawRoseArborMiniature(ctx, baseY, pal);
  } else if (kind === 'crown') {
    drawCrownMiniature(ctx, baseY, pal);
  } else {
    drawBicycleMiniature(ctx, baseY, pal);
  }

  ctx.shadowColor = 'transparent';

  // Tiny gold mine-badge sparkle above the guest's own crafted keepsake
  if (mine) {
    ctx.fillStyle = '#fff5cc';
    drawSpark(ctx, 0, -34, 4.5);
  }

  // 4. Delicate folded paper name ribbon right beneath the plinth
  if (name) {
    const label = name.split(' ')[0];
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = hovered ? '#fffcf4' : 'rgba(255, 246, 226, 0.9)';
    ctx.font = '400 12.5px "Caveat", cursive';
    ctx.fillText(label, 0, baseY + 5);
  }

  ctx.restore();
}

/** 1. Miniature Fairytale Castle Turret with glowing lancet windows & gold pennant */
function drawTurretMiniature(ctx, baseY, pal) {
  // Side lower turret wings
  ctx.fillStyle = pal.shade;
  ctx.fillRect(-19, baseY - 22, 12, 20);
  ctx.fillRect(7, baseY - 22, 12, 20);
  ctx.beginPath();
  ctx.moveTo(-21, baseY - 22); ctx.lineTo(-13, baseY - 33); ctx.lineTo(-5, baseY - 22);
  ctx.moveTo(5, baseY - 22); ctx.lineTo(13, baseY - 33); ctx.lineTo(21, baseY - 22);
  ctx.closePath();
  ctx.fill();

  // Tall central ivory castle spire
  ctx.fillStyle = pal.paper;
  ctx.fillRect(-10, baseY - 34, 20, 32);
  ctx.beginPath();
  ctx.moveTo(-13.5, baseY - 34);
  ctx.lineTo(0, baseY - 54);
  ctx.lineTo(13.5, baseY - 34);
  ctx.closePath();
  ctx.fill();

  ctx.shadowColor = 'transparent';
  // Gilded fluttering pennant
  ctx.fillStyle = '#e8c16c';
  ctx.beginPath();
  ctx.moveTo(0, baseY - 54);
  ctx.lineTo(0, baseY - 61);
  ctx.lineTo(9, baseY - 58.5);
  ctx.lineTo(0, baseY - 56);
  ctx.closePath();
  ctx.fill();

  // Glowing backlit gothic lancet windows & arched doorway
  ctx.fillStyle = pal.hex;
  for (const [wx, wy, ww, wh] of [[0, baseY - 24, 6.5, 10], [-13, baseY - 14, 4, 6], [13, baseY - 14, 4, 6]]) {
    ctx.beginPath();
    ctx.arc(wx, wy, ww * 0.5, Math.PI, 0);
    ctx.lineTo(wx + ww * 0.5, wy + wh);
    ctx.lineTo(wx - ww * 0.5, wy + wh);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#fffdf5';
  ctx.beginPath();
  ctx.arc(0, baseY - 10, 4.5, Math.PI, 0);
  ctx.lineTo(4.5, baseY - 2);
  ctx.lineTo(-4.5, baseY - 2);
  ctx.closePath();
  ctx.fill();

  // Fine gold filigree parapet line
  ctx.strokeStyle = 'rgba(216, 174, 92, 0.72)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-10, baseY - 34); ctx.lineTo(10, baseY - 34);
  ctx.stroke();
}

/** 2. Cozy Lakeside Storybook Cottage with warm lit windows & chimney smoke curl */
function drawCottageMiniature(ctx, baseY, pal) {
  // Chimney + delicate swirling cut-paper smoke curl
  ctx.fillStyle = pal.shade;
  ctx.fillRect(8, baseY - 40, 5.5, 14);
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(255, 248, 232, 0.78)';
  ctx.lineWidth = 1.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(10.8, baseY - 42);
  ctx.bezierCurveTo(7, baseY - 47, 15, baseY - 50, 11, baseY - 56);
  ctx.stroke();

  // Cream cottage walls
  ctx.fillStyle = pal.paper;
  ctx.fillRect(-17, baseY - 26, 34, 24);

  // Steep pitched alpine storybook roof
  ctx.fillStyle = pal.shade;
  ctx.beginPath();
  ctx.moveTo(-22, baseY - 24);
  ctx.lineTo(0, baseY - 45);
  ctx.lineTo(22, baseY - 24);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#fffdf6';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Warm backlit arched cottage door & twin mullioned windows!
  ctx.fillStyle = pal.hex;
  ctx.beginPath();
  ctx.arc(0, baseY - 11, 5.5, Math.PI, 0);
  ctx.lineTo(5.5, baseY - 2);
  ctx.lineTo(-5.5, baseY - 2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fffdf2';
  ctx.fillRect(-13.5, baseY - 19, 6, 7);
  ctx.fillRect(7.5, baseY - 19, 6, 7);
  ctx.beginPath();
  ctx.arc(0, baseY - 31, 3.4, 0, TAU);
  ctx.fill();

  // Tiny window cross mullions
  ctx.strokeStyle = pal.shade;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(-10.5, baseY - 19); ctx.lineTo(-10.5, baseY - 12);
  ctx.moveTo(-13.5, baseY - 15.5); ctx.lineTo(-7.5, baseY - 15.5);
  ctx.moveTo(10.5, baseY - 19); ctx.lineTo(10.5, baseY - 12);
  ctx.moveTo(7.5, baseY - 15.5); ctx.lineTo(13.5, baseY - 15.5);
  ctx.stroke();
}

/** 3. Open 3D Pop-Up Storybook with glowing fanned pages & rising golden paper stars */
function drawStorybookMiniature(ctx, baseY, pal) {
  // Outer bound dark-gold book cover wings
  ctx.fillStyle = '#d9ae58';
  ctx.beginPath();
  ctx.moveTo(0, baseY - 2);
  ctx.quadraticCurveTo(-13, baseY - 7, -23, baseY - 4);
  ctx.lineTo(-20, baseY - 24);
  ctx.quadraticCurveTo(-10, baseY - 27, 0, baseY - 21);
  ctx.quadraticCurveTo(10, baseY - 27, 20, baseY - 24);
  ctx.lineTo(23, baseY - 4);
  ctx.quadraticCurveTo(13, baseY - 7, 0, baseY - 2);
  ctx.closePath();
  ctx.fill();

  // Crisp glowing curved ivory paper pages fanning open!
  ctx.fillStyle = pal.paper;
  ctx.beginPath();
  ctx.moveTo(0, baseY - 5);
  ctx.quadraticCurveTo(-11, baseY - 11, -19.5, baseY - 8);
  ctx.lineTo(-17.5, baseY - 27);
  ctx.quadraticCurveTo(-9, baseY - 31, 0, baseY - 24);
  ctx.quadraticCurveTo(9, baseY - 31, 17.5, baseY - 27);
  ctx.lineTo(19.5, baseY - 8);
  ctx.quadraticCurveTo(11, baseY - 11, 0, baseY - 5);
  ctx.closePath();
  ctx.fill();

  ctx.shadowColor = 'transparent';
  // Warm golden book spine fold & tiny printed story lines
  ctx.strokeStyle = 'rgba(182, 138, 72, 0.55)';
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(0, baseY - 24); ctx.lineTo(0, baseY - 5);
  for (let i = 0; i < 3; i++) {
    const ly = baseY - 21 + i * 4.5;
    ctx.moveTo(-14, ly); ctx.lineTo(-4, ly - 0.8);
    ctx.moveTo(4, ly - 0.8); ctx.lineTo(14, ly);
  }
  ctx.stroke();

  // Rising backlit pop-up stars blooming up out of the open pages!
  ctx.fillStyle = pal.hex;
  drawSpark(ctx, 0, baseY - 42, 7.5);
  ctx.fillStyle = '#fffdf5';
  drawSpark(ctx, -10, baseY - 35, 4);
  drawSpark(ctx, 11, baseY - 37, 4.5);
  drawSpark(ctx, 0, baseY - 42, 4.2);
}

/** 4. Enchanted Rose Arbor — die-cut gothic floral trellis framing a glowing heart/star */
function drawRoseArborMiniature(ctx, baseY, pal) {
  // Glowing stained-paper backlit window inside the arch
  ctx.fillStyle = pal.hex;
  ctx.beginPath();
  ctx.arc(0, baseY - 26, 13, Math.PI, 0);
  ctx.lineTo(13, baseY - 3);
  ctx.lineTo(-13, baseY - 3);
  ctx.closePath();
  ctx.fill();

  // Sculpted ivory paper gothic arbor arch border
  ctx.strokeStyle = pal.paper;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-14.5, baseY - 2);
  ctx.lineTo(-14.5, baseY - 26);
  ctx.arc(0, baseY - 26, 14.5, Math.PI, 0);
  ctx.lineTo(14.5, baseY - 2);
  ctx.stroke();

  ctx.shadowColor = 'transparent';
  // Delicate climbing cut-paper rose blossoms adorning the arch crest!
  const roses = [[-13, baseY - 32, 4.2], [0, baseY - 41, 5.2], [13, baseY - 32, 4.2]];
  for (const [rx, ry, rr] of roses) {
    ctx.fillStyle = '#fffcf5';
    ctx.beginPath(); ctx.arc(rx, ry, rr, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e07a8e';
    ctx.beginPath(); ctx.arc(rx, ry, rr * 0.55, 0, TAU); ctx.fill();
  }

  // Radiant ivory heart/star floating at center of the glowing arbor
  ctx.fillStyle = '#fffef7';
  drawSpark(ctx, 0, baseY - 20, 7.5);
}

/** 5. Sculpted Storybook Crown resting atop a miniature royal pillow pedestal */
function drawCrownMiniature(ctx, baseY, pal) {
  // Soft ivory-gold cushion plinth
  ctx.fillStyle = pal.shade;
  ctx.beginPath();
  ctx.roundRect(-18, baseY - 12, 36, 10, 5);
  ctx.fill();

  // Gilded backlit papercut royal crown
  const cg = ctx.createLinearGradient(-16, baseY - 40, 16, baseY - 10);
  cg.addColorStop(0, '#fff4cf');
  cg.addColorStop(0.5, pal.hex);
  cg.addColorStop(1, '#d19d42');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.moveTo(-16, baseY - 11);
  ctx.lineTo(-19, baseY - 34);
  ctx.lineTo(-8, baseY - 22);
  ctx.lineTo(0, baseY - 43);
  ctx.lineTo(8, baseY - 22);
  ctx.lineTo(19, baseY - 34);
  ctx.lineTo(16, baseY - 11);
  ctx.closePath();
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#fffdf5';
  ctx.lineWidth = 1.1;
  ctx.stroke();

  // Glowing cutout star jewels & finial pearls
  ctx.fillStyle = '#fffef7';
  drawSpark(ctx, 0, baseY - 47, 4.5);
  ctx.beginPath(); ctx.arc(-19, baseY - 36.5, 2.2, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(19, baseY - 36.5, 2.2, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(0, baseY - 18, 2.5, 0, TAU); ctx.fill();
}

/** 6. Arthur's Signature Squeaky Blue Bicycle Cutout with glowing brioche basket! */
function drawBicycleMiniature(ctx, baseY, pal) {
  const wy = baseY - 11;
  const r = 8.8;

  // Backlit scalloped cream backdrop arch silhouette behind the bicycle frame so it reads crisply
  ctx.fillStyle = pal.paper;
  ctx.beginPath();
  ctx.roundRect(-21, baseY - 34, 42, 32, [18, 18, 3, 3]);
  ctx.fill();
  ctx.fillStyle = pal.hex;
  ctx.beginPath();
  ctx.roundRect(-18.5, baseY - 31.5, 37, 27, [16, 16, 2, 2]);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  // Crisp white spoked wheels
  ctx.strokeStyle = '#fffef8';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(-9.5, wy, r * 0.72, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(9.5, wy, r * 0.72, 0, TAU); ctx.stroke();

  // Vintage slate-blue steel diamond frame!
  ctx.strokeStyle = '#335972';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-9.5, wy); ctx.lineTo(-2, wy - 10); ctx.lineTo(7.5, wy - 10); ctx.lineTo(9.5, wy);
  ctx.moveTo(-2, wy - 10); ctx.lineTo(0.5, wy); ctx.lineTo(-9.5, wy);
  ctx.moveTo(7.5, wy - 10); ctx.lineTo(10.5, wy - 13);
  ctx.stroke();

  // Little glowing paper brioche basket at handlebars
  ctx.fillStyle = '#fffdf5';
  ctx.fillRect(10.5, wy - 13.5, 5.5, 5.5);
}
