/**
 * Shared handcrafted paper-boat & vintage Italian postmark stamp renderers
 * Used both on the live fullscreen watercolor harbor (stage.js) and inside
 * the Postmark RSVP Studio & Airmail Wish Reader (overlays.js).
 */
const TAU = Math.PI * 2;

export const BOAT_PALETTES = {
  linen: { body: '#faf4e8', shade: '#e2d4bc', fold: '#cbb899', accent: '#b4563d' },
  navy: { body: '#e5eef6', shade: '#b5cae0', fold: '#88a7c4', accent: '#233d5c' },
  sage: { body: '#eaf1e6', shade: '#bfd0b8', fold: '#96b08e', accent: '#496348' },
  terracotta: { body: '#f9e9e1', shade: '#dfb6a4', fold: '#c48d77', accent: '#a64832' }
};

/** Draws a crisp hand-folded origami paper boat centered at (0, 0) */
export function drawOrigamiBoat(ctx, styleId = 'linen', scale = 1, { mine = false, hovered = false } = {}) {
  const pal = BOAT_PALETTES[styleId] || BOAT_PALETTES.linen;
  ctx.save();
  ctx.scale(scale, scale);

  // Soft water reflection beneath hull
  ctx.fillStyle = hovered ? 'rgba(35, 61, 92, 0.22)' : 'rgba(35, 61, 92, 0.14)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 23, 4.5, 0, 0, TAU);
  ctx.fill();

  // Center triangular folded paper sail (back face slightly shaded)
  ctx.fillStyle = pal.shade;
  ctx.beginPath();
  ctx.moveTo(0, -19);
  ctx.lineTo(13, 3);
  ctx.lineTo(-1, 3);
  ctx.closePath();
  ctx.fill();

  // Front lit sail half
  ctx.fillStyle = pal.body;
  ctx.beginPath();
  ctx.moveTo(0, -19);
  ctx.lineTo(-13, 3);
  ctx.lineTo(0, 3);
  ctx.closePath();
  ctx.fill();

  // Tiny colored ink stripe / pennant on sail
  ctx.fillStyle = mine ? '#c85a40' : pal.accent;
  ctx.beginPath();
  ctx.moveTo(0, -19);
  ctx.lineTo(6.5, -15.5);
  ctx.lineTo(0, -12.5);
  ctx.closePath();
  ctx.fill();

  // Lower origami boat hull (left lit half + right crease shadow)
  ctx.fillStyle = pal.body;
  ctx.beginPath();
  ctx.moveTo(-25, -1);
  ctx.lineTo(0, 2);
  ctx.lineTo(0, 10);
  ctx.lineTo(-17, 10);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = pal.shade;
  ctx.beginPath();
  ctx.moveTo(25, -1);
  ctx.lineTo(0, 2);
  ctx.lineTo(0, 10);
  ctx.lineTo(17, 10);
  ctx.closePath();
  ctx.fill();

  // Inner deck recess shadow
  ctx.fillStyle = pal.fold;
  ctx.beginPath();
  ctx.moveTo(-13, 1.5);
  ctx.lineTo(0, -2.5);
  ctx.lineTo(13, 1.5);
  ctx.lineTo(0, 3.5);
  ctx.closePath();
  ctx.fill();

  // Hand-inked deckled contour lines
  ctx.strokeStyle = hovered || mine ? '#b4563d' : 'rgba(54, 45, 36, 0.55)';
  ctx.lineWidth = hovered || mine ? 1.35 : 0.95;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-25, -1);
  ctx.lineTo(-17, 10);
  ctx.lineTo(17, 10);
  ctx.lineTo(25, -1);
  ctx.lineTo(12, 1.8);
  ctx.lineTo(0, -19);
  ctx.lineTo(-12, 1.8);
  ctx.closePath();
  ctx.stroke();

  // Center crease line
  ctx.strokeStyle = 'rgba(54, 45, 36, 0.25)';
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  ctx.moveTo(0, -19);
  ctx.lineTo(0, 10);
  ctx.stroke();

  ctx.restore();
}

/** Draws an engraved miniature Italian commemorative postmark motif inside a circular stamp */
export function drawStampMotif(ctx, stampId = 'olive', r = 20, color = '#233d5c') {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (stampId === 'olive') {
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-r * 0.45, r * 0.55);
    ctx.quadraticCurveTo(0, 0, r * 0.4, -r * 0.55);
    ctx.stroke();
    for (const [x, y, a] of [[-0.25, 0.2, -0.8], [0.1, 0.22, 0.6], [-0.08, -0.1, -0.7], [0.25, -0.05, 0.5], [0.16, -0.38, -0.2]]) {
      ctx.save();
      ctx.translate(x * r, y * r);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.13, r * 0.26, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  } else if (stampId === 'lemon') {
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.08, r * 0.44, r * 0.34, -0.25, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r * 0.05, -r * 0.25);
    ctx.quadraticCurveTo(r * 0.25, -r * 0.58, r * 0.52, -r * 0.34);
    ctx.quadraticCurveTo(r * 0.24, -r * 0.18, -r * 0.05, -r * 0.25);
    ctx.fill();
  } else if (stampId === 'arch') {
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-r * 0.45, r * 0.48);
    ctx.lineTo(-r * 0.45, -r * 0.05);
    ctx.arc(0, -r * 0.05, r * 0.45, Math.PI, 0);
    ctx.lineTo(r * 0.45, r * 0.48);
    ctx.moveTo(-r * 0.58, r * 0.48);
    ctx.lineTo(r * 0.58, r * 0.48);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -r * 0.08, r * 0.1, 0, TAU);
    ctx.fill();
  } else if (stampId === 'rings') {
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(-r * 0.2, 0, r * 0.32, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(r * 0.2, 0, r * 0.32, 0, TAU);
    ctx.stroke();
  } else {
    // compass star
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU - Math.PI / 2;
      const rad = i % 2 === 0 ? r * 0.56 : r * 0.18;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** Draws a full circular vintage Italian postmark with wavy cancellation lines */
export function drawPostmarkSeal(ctx, cx, cy, r, { stamp = 'olive', city = 'RAVELLO', color = '#233d5c' } = {}) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;

  // Outer & inner dashed postal ring
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.stroke();

  ctx.lineWidth = 0.85;
  ctx.setLineDash([3, 2.5]);
  ctx.beginPath();
  ctx.arc(0, 0, r - 4, 0, TAU);
  ctx.stroke();
  ctx.setLineDash([]);

  drawStampMotif(ctx, stamp, r * 0.55, color);

  // Tiny city name along bottom rim
  ctx.font = `600 ${Math.max(7.5, r * 0.22)}px "Space Grotesk", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(city || 'RAVELLO').toUpperCase().slice(0, 12), 0, r - 8.5);

  // Subtle classic wavy ink cancellation lines extending right
  ctx.lineWidth = 1.1;
  ctx.globalAlpha = 0.5;
  for (let row = -1; row <= 1; row++) {
    const wy = row * (r * 0.26);
    ctx.beginPath();
    for (let x = r + 5; x <= r + 32; x += 3) {
      const y = wy + Math.sin(x * 0.35) * 2.2;
      if (x === r + 5) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}
