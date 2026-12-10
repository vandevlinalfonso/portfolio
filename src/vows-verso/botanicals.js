/**
 * Backlit Archival Rag-Vellum Botanical Keepsake Cards for No. 06 · Verso
 * Shared across Plate VI (The Studio Light-Table), Wish Reader, and RSVP Studio —
 * uniting guest wishes with the exact same cotton-rag paper & morning-backlight DNA as Plates I–V!
 */
const TAU = Math.PI * 2;

export const GLASS_TINTS = {
  amber:   { hex: '#dfb05c', wash: 'rgba(223, 176, 92, 0.24)', glow: 'rgba(255, 224, 146, 0.72)', ink: '#5b4118' },
  rose:    { hex: '#c8737b', wash: 'rgba(200, 115, 123, 0.22)', glow: 'rgba(244, 176, 182, 0.65)', ink: '#5b2a30' },
  cobalt:  { hex: '#5f84b8', wash: 'rgba(95, 132, 184, 0.22)', glow: 'rgba(164, 198, 248, 0.62)', ink: '#223856' },
  emerald: { hex: '#54856e', wash: 'rgba(84, 133, 110, 0.22)', glow: 'rgba(156, 214, 184, 0.64)', ink: '#1e3e30' },
  pearl:   { hex: '#d8ccb2', wash: 'rgba(216, 204, 178, 0.28)', glow: 'rgba(255, 246, 218, 0.78)', ink: '#4c4333' }
};

/** Draw a tactile translucent cotton-rag vellum keepsake card on the studio light-table */
export function drawBacklitSpecimen(ctx, x, y, {
  flower = 'sakura',
  tint = 'amber',
  scale = 1,
  rotation = 0,
  hovered = false,
  mine = false,
  name = '',
  city = '',
  message = ''
} = {}) {
  const pal = GLASS_TINTS[tint] || GLASS_TINTS.amber;
  const sc = scale * (hovered ? 1.09 : 1);
  const cw = 82;
  const ch = 104;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(hovered ? rotation * 0.25 : rotation);
  ctx.scale(sc, sc);

  // Backlit golden halo radiating from underneath the frosted light-table when hovered!
  if (hovered || mine) {
    const halo = ctx.createRadialGradient(0, 0, 14, 0, 0, hovered ? 86 : 64);
    halo.addColorStop(0, pal.glow);
    halo.addColorStop(1, 'rgba(255, 224, 146, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, hovered ? 86 : 64, 0, TAU);
    ctx.fill();
  }

  // Crisp archival rag-vellum keepsake card shadow on the studio glass
  ctx.shadowColor = hovered ? 'rgba(10, 18, 16, 0.42)' : 'rgba(8, 14, 12, 0.34)';
  ctx.shadowBlur = hovered ? 22 : 12;
  ctx.shadowOffsetY = hovered ? 10 : 5;

  // Translucent cotton vellum paper body — illuminates warm honey when backlit!
  const paperGrad = ctx.createLinearGradient(-cw * 0.5, -ch * 0.5, cw * 0.5, ch * 0.5);
  if (hovered) {
    paperGrad.addColorStop(0, '#fff9e6');
    paperGrad.addColorStop(0.55, '#faeac2');
    paperGrad.addColorStop(1, '#f0d79e');
  } else {
    paperGrad.addColorStop(0, '#f4efe5');
    paperGrad.addColorStop(0.6, '#ece5d6');
    paperGrad.addColorStop(1, '#e2dac8');
  }
  ctx.fillStyle = paperGrad;
  ctx.fillRect(-cw * 0.5, -ch * 0.5, cw, ch);
  ctx.shadowColor = 'transparent';

  // Subtle top archival wax/ink tint registration band
  ctx.fillStyle = pal.wash;
  ctx.fillRect(-cw * 0.5 + 5, -ch * 0.5 + 5, cw - 10, ch - 30);

  // Delicate inner engraving frame border
  ctx.strokeStyle = mine ? '#c89e4c' : hovered ? 'rgba(156, 114, 42, 0.65)' : 'rgba(26, 44, 38, 0.24)';
  ctx.lineWidth = mine || hovered ? 1.1 : 0.75;
  ctx.strokeRect(-cw * 0.5 + 5, -ch * 0.5 + 5, cw - 10, ch - 10);

  // Verso bleed-through hint when backlit on hover: subtle handwritten lines shining through the rag paper!
  if (hovered && message) {
    ctx.save();
    ctx.fillStyle = 'rgba(72, 54, 26, 0.22)';
    ctx.font = 'italic 400 7px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const preview = message.slice(0, 44);
    ctx.fillText(preview.slice(0, 22), 0, -24);
    ctx.fillText(preview.slice(22, 44), 0, 14);
    ctx.restore();
  }

  // Pressed translucent botanical specimen centered in the vellum plate
  drawBotanicalSpecies(ctx, 0, -10, flower, hovered ? 1.18 : 1.05, pal);

  // Crisp editorial ink rule & guest name printed cleanly on bottom paper margin
  ctx.strokeStyle = 'rgba(26, 44, 38, 0.22)';
  ctx.lineWidth = 0.65;
  ctx.beginPath();
  ctx.moveTo(-cw * 0.5 + 8, ch * 0.5 - 24);
  ctx.lineTo(cw * 0.5 - 8, ch * 0.5 - 24);
  ctx.stroke();

  if (name) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#182823';
    ctx.font = 'italic 500 10.5px "Cormorant Garamond", Georgia, serif';
    const shortName = name.length > 14 ? `${name.slice(0, 13)}…` : name;
    ctx.fillText(shortName, 0, ch * 0.5 - 21);

    if (city) {
      ctx.fillStyle = '#5c6b64';
      ctx.font = '400 6.5px "Space Grotesk", sans-serif';
      ctx.fillText(city.toUpperCase(), 0, ch * 0.5 - 10);
    }
  }

  // Tiny brass registration pin at top center of the vellum slip
  ctx.fillStyle = mine ? '#dfb86a' : '#9c8353';
  ctx.beginPath();
  ctx.arc(0, -ch * 0.5 + 10, 2.2, 0, TAU);
  ctx.fill();

  // Outer crisp cut-paper border
  ctx.strokeStyle = hovered ? '#fff6dc' : 'rgba(255, 252, 244, 0.55)';
  ctx.lineWidth = 0.8;
  ctx.strokeRect(-cw * 0.5, -ch * 0.5, cw, ch);

  ctx.restore();
}

export function drawBotanicalSpecies(ctx, x, y, type = 'sakura', scale = 1, pal = GLASS_TINTS.amber) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';

  if (type === 'bluebell') {
    ctx.strokeStyle = '#3f6350';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-4, 18);
    ctx.quadraticCurveTo(-8, -4, 8, -14);
    ctx.stroke();
    for (const [bx, by, r] of [[-1, -4, 5.4], [5, -10, 4.8], [-5, 4, 5.2]]) {
      ctx.fillStyle = 'rgba(98, 136, 198, 0.86)';
      ctx.strokeStyle = 'rgba(38, 62, 102, 0.35)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.ellipse(bx + 3, by + 3, r * 0.75, r, 0.4, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
  } else if (type === 'olive') {
    ctx.strokeStyle = '#385442';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-12, 14);
    ctx.quadraticCurveTo(0, 0, 12, -15);
    ctx.stroke();
    ctx.fillStyle = 'rgba(84, 124, 92, 0.86)';
    for (const [lx, ly, ang] of [[-6, 7, -0.7], [-1, 1, 0.8], [4, -4, -0.7], [7, -9, 0.8]]) {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.ellipse(5, 0, 7.2, 2.7, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  } else if (type === 'poppy') {
    ctx.strokeStyle = '#426046';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(0, 18); ctx.quadraticCurveTo(-2, 6, 0, -2); ctx.stroke();
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * TAU + 0.35;
      ctx.fillStyle = k % 2 === 0 ? 'rgba(196, 86, 74, 0.86)' : 'rgba(218, 118, 98, 0.84)';
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 6.5, -4 + Math.sin(a) * 6, 7.6, 6.2, a, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#2b1e19';
    ctx.beginPath(); ctx.arc(0, -4, 3.2, 0, TAU); ctx.fill();
  } else if (type === 'eucalyptus') {
    ctx.strokeStyle = '#3a5d4f';
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(0, 18); ctx.quadraticCurveTo(3, 0, -2, -17); ctx.stroke();
    ctx.fillStyle = 'rgba(92, 142, 126, 0.84)';
    for (const [lx, ly, r] of [[-6, 9, 4.6], [6, 4, 4.8], [-6, -2, 4.5], [5, -8, 4.2], [-2, -14, 3.5]]) {
      ctx.beginPath(); ctx.arc(lx, ly, r, 0, TAU); ctx.fill();
    }
  } else if (type === 'jasmine') {
    ctx.strokeStyle = '#446348';
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(0, 18); ctx.quadraticCurveTo(2, 6, 0, -2); ctx.stroke();
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU - Math.PI * 0.5;
      ctx.fillStyle = '#fffef9';
      ctx.strokeStyle = 'rgba(116, 102, 74, 0.35)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 7.8, -3 + Math.sin(a) * 7.8, 6.4, 3.3, a, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#d9a441';
    ctx.beginPath(); ctx.arc(0, -3, 2.9, 0, TAU); ctx.fill();
  } else {
    // Kyoto Sakura
    ctx.strokeStyle = '#6b4c42';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-7, 17); ctx.quadraticCurveTo(-2, 5, 1, -3); ctx.stroke();
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU - Math.PI * 0.5;
      ctx.fillStyle = 'rgba(244, 198, 206, 0.92)';
      ctx.strokeStyle = 'rgba(182, 98, 114, 0.45)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 7.6, -4 + Math.sin(a) * 7.6, 6.4, 4.2, a, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#d89b48';
    ctx.beginPath(); ctx.arc(0, -4, 3, 0, TAU); ctx.fill();
  }

  ctx.restore();
}
