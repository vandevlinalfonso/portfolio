/**
 * Handcrafted Wizarding Artifacts, House Crests, 7 Horcruxes, Marauder Footprints,
 * Golden Snitch, Silver Deluminator & Talking Sorting Hat Renderers for No. 08 · Solemnly.
 */
const TAU = Math.PI * 2;

export const HOUSE_PALETTES = {
  gryffindor: { primary: '#8c1d28', accent: '#e7bd5c', ink: '#68141e', soft: 'rgba(176, 36, 48, 0.28)' },
  ravenclaw:  { primary: '#1d3d6e', accent: '#cfa46a', ink: '#17315a', soft: 'rgba(42, 86, 152, 0.28)' },
  hufflepuff: { primary: '#b8871c', accent: '#231d17', ink: '#6e4d0a', soft: 'rgba(214, 162, 44, 0.28)' },
  slytherin:  { primary: '#1c543a', accent: '#cbd4da', ink: '#14402c', soft: 'rgba(34, 108, 74, 0.28)' }
};

/** The Deathly Hallows — Elder Wand, Resurrection Stone & Invisibility Cloak */
export function drawDeathlyHallows(ctx, x, y, r, color = 'rgba(72, 46, 26, 0.55)', glow = 0) {
  ctx.save();
  ctx.translate(x, y);
  if (glow > 0.02) {
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 2.1);
    g.addColorStop(0, `rgba(255, 232, 166, ${(glow * 0.65).toFixed(2)})`);
    g.addColorStop(1, 'rgba(255, 232, 166, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r * 2.1, 0, TAU);
    ctx.fill();
  }

  const h = r * 1.732;
  const topY = -h * 0.58;
  const botY = h * 0.42;
  const halfBase = r;
  const circleR = h / 3;
  const circleY = botY - circleR;

  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.2, r * 0.085);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Triangle (Invisibility Cloak)
  ctx.beginPath();
  ctx.moveTo(0, topY);
  ctx.lineTo(halfBase, botY);
  ctx.lineTo(-halfBase, botY);
  ctx.closePath();
  ctx.stroke();

  // Inscribed Circle (Resurrection Stone)
  ctx.beginPath();
  ctx.arc(0, circleY, circleR, 0, TAU);
  ctx.stroke();

  // Vertical Line (Elder Wand)
  ctx.beginPath();
  ctx.moveTo(0, topY);
  ctx.lineTo(0, botY);
  ctx.stroke();

  ctx.restore();
}

/** Heraldic Hogwarts House Shield Crest */
export function drawHouseCrest(ctx, x, y, houseId = 'gryffindor', scale = 1) {
  const pal = HOUSE_PALETTES[houseId] || HOUSE_PALETTES.gryffindor;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Classic heraldic pointed shield
  ctx.fillStyle = pal.primary;
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-14, -16);
  ctx.lineTo(14, -16);
  ctx.lineTo(14, 1);
  ctx.quadraticCurveTo(14, 12, 0, 18);
  ctx.quadraticCurveTo(-14, 12, -14, 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Diagonal heraldic house stripe
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = pal.accent;
  ctx.globalAlpha = 0.25;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-18, 12);
  ctx.lineTo(18, -12);
  ctx.stroke();
  ctx.restore();

  // House monogram & emblem motif
  ctx.fillStyle = houseId === 'hufflepuff' ? '#1c1712' : '#fff8e8';
  ctx.font = 'italic 600 17px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const letter = houseId === 'gryffindor' ? 'G' : houseId === 'ravenclaw' ? 'R' : houseId === 'hufflepuff' ? 'H' : 'S';
  ctx.fillText(letter, 0, 0.5);

  ctx.restore();
}

/** Subtle glowing Hidden Horcrux Relic tucked into the Room of Requirement layers */
export function drawHorcruxRelic(ctx, id, x, y, {
  scale = 1,
  found = false,
  hovered = false,
  t = 0,
  revealBoost = 0 // 0..1 when Invisibility Cloak or dim lights illuminate hidden relics!
} = {}) {
  const sc = scale * (hovered ? 1.24 : 1);
  const pulse = 0.5 + 0.5 * Math.sin(t * 2.6 + x * 0.02);
  const auraAlpha = found
    ? 0.58
    : Math.min(0.85, (hovered ? 0.65 : 0.14 + pulse * 0.14) + revealBoost * 0.45);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);

  // Subtle mysterious emerald-gold glint inviting observant Potterheads
  const rad = hovered || found ? 28 : 20;
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, rad);
  if (found) {
    g.addColorStop(0, `rgba(255, 224, 134, ${auraAlpha.toFixed(2)})`);
    g.addColorStop(1, 'rgba(255, 224, 134, 0)');
  } else {
    g.addColorStop(0, `rgba(176, 226, 188, ${auraAlpha.toFixed(2)})`);
    g.addColorStop(0.5, `rgba(240, 206, 128, ${(auraAlpha * 0.45).toFixed(2)})`);
    g.addColorStop(1, 'rgba(240, 206, 128, 0)');
  }
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rad, 0, TAU);
  ctx.fill();

  const gold = found || hovered ? '#f6d684' : '#caa660';
  const dark = '#1b1614';

  if (id === 'diary') {
    // Tom Riddle's black leather diary with gold corners & basilisk fang inkblot!
    ctx.fillStyle = '#201918';
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-10, -13, 20, 26, 2);
    ctx.fill();
    ctx.stroke();
    // Gold brass corner clasps
    ctx.fillStyle = gold;
    ctx.fillRect(6, -13, 4, 4);
    ctx.fillRect(6, 9, 4, 4);
    // Tiny fang hole + spreading ink splash
    ctx.fillStyle = found ? '#ffe9a8' : '#0c090a';
    ctx.beginPath(); ctx.arc(1, 0, 3.2, 0, TAU); ctx.fill();
  } else if (id === 'ring') {
    // Marvolo Gaunt's antique gold ring with cracked black Resurrection Stone
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, 2, 9.5, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = '#18141a';
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(0, -12); ctx.lineTo(6.5, -6); ctx.lineTo(0, 0); ctx.lineTo(-6.5, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Tiny Hallows glint inside stone
    ctx.fillStyle = found ? '#fff2be' : 'rgba(255, 240, 186, 0.55)';
    ctx.beginPath(); ctx.arc(0, -6, 1.5, 0, TAU); ctx.fill();
  } else if (id === 'locket') {
    // Salazar Slytherin's heavy oval gold locket inlaid with emerald 'S'
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.arc(0, -14, 4, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = gold;
    ctx.beginPath(); ctx.ellipse(0, 1, 10.5, 13, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#224a34';
    ctx.beginPath(); ctx.ellipse(0, 1, 7.6, 10, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#9fe2b4';
    ctx.font = 'italic 600 13px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('S', 0, 1.5);
  } else if (id === 'cup') {
    // Helga Hufflepuff's two-handled golden chalice
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.6;
    // Two delicate side handles
    ctx.beginPath(); ctx.arc(-9, -4, 4.5, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
    ctx.beginPath(); ctx.arc(9, -4, 4.5, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
    // Golden chalice bowl & stem
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.moveTo(-9.5, -10);
    ctx.lineTo(9.5, -10);
    ctx.quadraticCurveTo(8, 2, 0, 4);
    ctx.quadraticCurveTo(-8, 2, -9.5, -10);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-2, 3, 4, 8);
    ctx.fillRect(-7, 10, 14, 2.5);
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.arc(0, -4, 2.2, 0, TAU); ctx.fill();
  } else if (id === 'diadem') {
    // Rowena Ravenclaw's Lost Silver & Sapphire Diadem
    const sil = found || hovered ? '#eef4ff' : '#bcc7d6';
    ctx.strokeStyle = sil;
    ctx.fillStyle = sil;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-14, 6);
    ctx.quadraticCurveTo(-10, -4, -3, -6);
    ctx.lineTo(0, -13);
    ctx.lineTo(3, -6);
    ctx.quadraticCurveTo(10, -4, 14, 6);
    ctx.quadraticCurveTo(0, 1, -14, 6);
    ctx.closePath();
    ctx.fill();
    // Center midnight sapphire jewel
    ctx.fillStyle = '#2d62b2';
    ctx.beginPath();
    ctx.moveTo(0, -8); ctx.lineTo(3.6, -2); ctx.lineTo(0, 4); ctx.lineTo(-3.6, -2);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'nagini') {
    // Coiled emerald-and-obsidian serpent silhouette
    ctx.strokeStyle = found || hovered ? '#6ad49a' : '#356b4d';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-11, 8);
    ctx.bezierCurveTo(-13, -2, 10, 4, 8, -4);
    ctx.bezierCurveTo(6, -12, -9, -10, -2, -13);
    ctx.stroke();
    // Tiny glowing gold eye
    ctx.fillStyle = '#ffe588';
    ctx.beginPath(); ctx.arc(-2, -13, 1.5, 0, TAU); ctx.fill();
  } else {
    // 7th Piece: Glowing Lightning Mark & Love Star
    ctx.fillStyle = '#ffe79c';
    ctx.strokeStyle = '#fff9e4';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(3, -13);
    ctx.lineTo(-6, 0);
    ctx.lineTo(0, 0);
    ctx.lineTo(-4, 13);
    ctx.lineTo(7, -2);
    ctx.lineTo(1, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Tiny checkmark glint ring if already discovered!
  if (found) {
    ctx.strokeStyle = 'rgba(255, 224, 136, 0.72)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.restore();
}

/** Zipping Golden Snitch with fluttering translucent filigree wings! */
export function drawGoldenSnitch(ctx, x, y, t, scale = 1, caught = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Shimmering gold aura
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
  g.addColorStop(0, caught ? 'rgba(255, 246, 198, 0.9)' : 'rgba(255, 224, 126, 0.65)');
  g.addColorStop(1, 'rgba(255, 220, 120, 0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill();

  // Rapidly fluttering silver-gold gossamer wings
  const flap = Math.sin(t * 36) * 0.52;
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.scale(dir, 1);
    ctx.rotate(-0.22 + flap);
    ctx.fillStyle = 'rgba(255, 250, 232, 0.78)';
    ctx.strokeStyle = 'rgba(228, 196, 114, 0.85)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(5, 0);
    ctx.quadraticCurveTo(18, -12, 29, -5);
    ctx.quadraticCurveTo(21, 3, 12, 3);
    ctx.quadraticCurveTo(7, 2, 5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Engraved golden snitch sphere
  const sg = ctx.createRadialGradient(-2.5, -2.5, 1, 0, 0, 7.5);
  sg.addColorStop(0, '#fff7cf');
  sg.addColorStop(0.55, '#e8bc52');
  sg.addColorStop(1, '#986b18');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(0, 0, 7.2, 0, TAU);
  ctx.fill();

  // Tiny engraved seam line
  ctx.strokeStyle = 'rgba(98, 66, 14, 0.55)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.arc(0, 0, 5.2, -0.7, 0.9);
  ctx.stroke();

  ctx.restore();
}

/** Marauder's Map animated inked shoe prints + floating folded parchment name ribbon! */
export function drawMarauderFootsteps(ctx, trail, {
  name = '',
  houseId = 'gryffindor',
  hovered = false,
  mine = false,
  inkColor = '#3a2216'
} = {}) {
  if (!trail || !trail.length) return;
  const pal = HOUSE_PALETTES[houseId] || HOUSE_PALETTES.gryffindor;

  ctx.save();
  // Draw fading left/right inked shoe-sole footprints along recent trail!
  for (let i = 0; i < trail.length; i++) {
    const pt = trail[i];
    const ageAlpha = clamp01(pt.alpha) * (hovered ? 0.95 : 0.78);
    if (ageAlpha <= 0.02) continue;

    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.angle);
    ctx.globalAlpha = ageAlpha;
    ctx.fillStyle = mine ? pal.ink : inkColor;

    const sideOff = pt.foot === 0 ? -4.2 : 4.2;
    // Sole front pad
    ctx.beginPath();
    ctx.ellipse(2.5, sideOff, 4.4, 2.3, 0, 0, TAU);
    ctx.fill();
    // Shoe heel
    ctx.beginPath();
    ctx.ellipse(-3.6, sideOff, 2.4, 1.9, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // Head position carries the classic Marauder's Map folded name banner!
  const head = trail[trail.length - 1];
  const bx = head.x;
  const by = head.y - 22;

  ctx.font = `${hovered || mine ? 600 : 500} 12px "Cormorant Garamond", Georgia, serif`;
  const textW = Math.max(58, ctx.measureText(name).width + 28);
  const bh = 21;

  // Soft parchment scroll ribbon with swallowtail folded ends
  ctx.save();
  ctx.shadowColor = 'rgba(26, 16, 8, 0.32)';
  ctx.shadowBlur = hovered ? 10 : 5;
  ctx.shadowOffsetY = 2;

  ctx.fillStyle = hovered ? '#fff9e8' : mine ? '#fdf2d6' : '#f1e3c4';
  ctx.strokeStyle = hovered || mine ? pal.primary : 'rgba(72, 46, 26, 0.65)';
  ctx.lineWidth = hovered || mine ? 1.4 : 0.9;

  ctx.beginPath();
  ctx.moveTo(bx - textW * 0.5 - 6, by - bh * 0.5);
  ctx.lineTo(bx + textW * 0.5 + 6, by - bh * 0.5);
  ctx.lineTo(bx + textW * 0.5 + 1, by);
  ctx.lineTo(bx + textW * 0.5 + 6, by + bh * 0.5);
  ctx.lineTo(bx - textW * 0.5 - 6, by + bh * 0.5);
  ctx.lineTo(bx - textW * 0.5 - 1, by);
  ctx.closePath();
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.stroke();

  // Tiny House Crest color dot on left side of banner
  ctx.fillStyle = pal.primary;
  ctx.beginPath();
  ctx.arc(bx - textW * 0.5 + 7, by, 3.6, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 0.8;
  ctx.stroke();

  ctx.fillStyle = '#24160e';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name, bx + 4, by + 0.5);
  ctx.restore();
  ctx.restore();
}

/** Engraved Antique Silver Deluminator (Put-Outer) with hinged cap & captured glowing light orbs! */
export function drawDeluminator(ctx, x, y, {
  scale = 1,
  openAmt = 0, // 0 closed -> 1 flip-cap snapped open!
  storedLights = 0, // 0..5
  hovered = false,
  t = 0
} = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Warm ambient aura glowing from inside when lights are captured!
  if (storedLights > 0 || hovered) {
    const r = 46 + storedLights * 8;
    const g = ctx.createRadialGradient(0, -14, 4, 0, -14, r);
    const al = hovered ? 0.48 : 0.16 + storedLights * 0.08;
    g.addColorStop(0, `rgba(255, 226, 146, ${al.toFixed(2)})`);
    g.addColorStop(1, 'rgba(255, 226, 146, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, -14, r, 0, TAU); ctx.fill();
  }

  // Engraved antique silver cylindrical body
  const bodyG = ctx.createLinearGradient(-20, 0, 20, 0);
  bodyG.addColorStop(0, '#6a707a');
  bodyG.addColorStop(0.28, '#dce2ea');
  bodyG.addColorStop(0.55, '#aeb6c2');
  bodyG.addColorStop(0.82, '#e8eef5');
  bodyG.addColorStop(1, '#585e68');

  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = bodyG;
  ctx.strokeStyle = hovered ? '#ffe9b2' : 'rgba(240, 245, 255, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(-20, -24, 40, 68, [4, 4, 10, 10]);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.stroke();

  // Ornate engraved silver collar rings & scrollwork lines
  ctx.strokeStyle = 'rgba(42, 46, 56, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-20, -12); ctx.lineTo(20, -12);
  ctx.moveTo(-20, 30); ctx.lineTo(20, 30);
  ctx.stroke();

  // 5 little recessed filigree viewing windows glowing golden as each lamp light is stored!
  for (let i = 0; i < 5; i++) {
    const wy = -2 + i * 6.5;
    const lit = i < storedLights;
    ctx.fillStyle = lit ? '#ffdf86' : 'rgba(26, 30, 38, 0.72)';
    ctx.beginPath();
    ctx.roundRect(-10, wy, 20, 3.6, 1.8);
    ctx.fill();
    if (lit) {
      ctx.fillStyle = `rgba(255, 248, 210, ${(0.7 + 0.3 * Math.sin(t * 4 + i)).toFixed(2)})`;
      ctx.fillRect(-7, wy + 0.7, 14, 2);
    }
  }

  // Flip-open hinged silver top cap!
  ctx.save();
  ctx.translate(-20, -24);
  ctx.rotate(-openAmt * 1.65);
  ctx.fillStyle = bodyG;
  ctx.strokeStyle = 'rgba(240, 245, 255, 0.6)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(0, -18, 40, 18, [8, 8, 2, 2]);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Brass thumb-wheel striker on the right collar
  ctx.fillStyle = '#d4aa52';
  ctx.beginPath();
  ctx.roundRect(19, -22, 6, 14, 2);
  ctx.fill();

  // Glowing golden vortex beam peaking right out of the open nozzle when active!
  if (openAmt > 0.25) {
    const glow = ctx.createRadialGradient(0, -26, 2, 0, -28, 24);
    glow.addColorStop(0, 'rgba(255, 252, 232, 0.95)');
    glow.addColorStop(0.5, 'rgba(255, 214, 120, 0.55)');
    glow.addColorStop(1, 'rgba(255, 214, 120, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, -28, 24, 0, TAU); ctx.fill();
  }

  ctx.restore();
}

/** Expressive Talking Stitched-Leather Sorting Hat perched on a three-legged oak stool! */
export function drawSortingHat(ctx, x, y, {
  scale = 1,
  t = 0,
  talkAmt = 0, // 0..1 animates the speaking fold-mouth!
  houseGlow = null // optional hex color glow once sorted!
} = {}) {
  const sway = Math.sin(t * 1.9) * 0.035;
  const mouthOpen = Math.abs(Math.sin(t * 11)) * talkAmt * 11;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Warm spotlight / House proclamation halo behind the Sorting Hat
  const halo = ctx.createRadialGradient(0, -34, 14, 0, -34, 150);
  halo.addColorStop(0, houseGlow ? `${houseGlow}66` : 'rgba(255, 214, 134, 0.36)');
  halo.addColorStop(1, 'rgba(255, 200, 110, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(0, -34, 150, 0, TAU); ctx.fill();

  // Classic three-legged medieval oak Sorting Stool underneath
  ctx.fillStyle = '#3b2517';
  ctx.strokeStyle = 'rgba(220, 178, 112, 0.32)';
  ctx.lineWidth = 1.2;
  // Stool legs
  ctx.beginPath();
  ctx.moveTo(-36, 46); ctx.lineTo(-48, 108); ctx.lineTo(-38, 108); ctx.lineTo(-27, 46);
  ctx.moveTo(36, 46); ctx.lineTo(48, 108); ctx.lineTo(38, 108); ctx.lineTo(27, 46);
  ctx.moveTo(-5, 48); ctx.lineTo(-6, 104); ctx.lineTo(6, 104); ctx.lineTo(5, 48);
  ctx.fill();
  // Round beveled oak seat
  ctx.fillStyle = '#523420';
  ctx.beginPath();
  ctx.ellipse(0, 44, 58, 12, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();

  // Gently squirming & leaning Sorting Hat!
  ctx.save();
  ctx.translate(0, 36);
  ctx.rotate(sway);

  // Wide crumpled leather brim
  const hatG = ctx.createLinearGradient(-72, -135, 72, 16);
  hatG.addColorStop(0, '#5a3f2b');
  hatG.addColorStop(0.45, '#3b281c');
  hatG.addColorStop(1, '#1e140e');
  ctx.fillStyle = hatG;
  ctx.strokeStyle = 'rgba(232, 192, 124, 0.42)';
  ctx.lineWidth = 1.4;

  ctx.beginPath();
  ctx.moveTo(-98, 6);
  ctx.quadraticCurveTo(-55, -14, 0, -6);
  ctx.quadraticCurveTo(55, -14, 98, 6);
  ctx.quadraticCurveTo(50, 24, 0, 20);
  ctx.quadraticCurveTo(-50, 24, -98, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tall crooked wizarding cone crown with classic drooped tip!
  ctx.beginPath();
  ctx.moveTo(-62, 0);
  ctx.bezierCurveTo(-58, -56, -42, -96, -12, -124);
  ctx.quadraticCurveTo(18, -146, 58, -122);
  ctx.quadraticCurveTo(26, -104, 34, -68);
  ctx.bezierCurveTo(46, -40, 56, -18, 62, 0);
  ctx.quadraticCurveTo(0, 10, -62, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Patchwork stitches on the weathered leather
  ctx.strokeStyle = 'rgba(222, 184, 122, 0.34)';
  ctx.lineWidth = 1.1;
  ctx.setLineDash([4, 3]);
  ctx.strokeRect(-34, -84, 22, 16);
  ctx.setLineDash([]);

  // Expressive creased leather brow-eyes (squinting thoughtfully!)
  ctx.strokeStyle = '#120b08';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-36, -54); ctx.quadraticCurveTo(-22, -62, -10, -50);
  ctx.moveTo(36, -54); ctx.quadraticCurveTo(22, -62, 10, -50);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(240, 202, 134, 0.42)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-34, -56); ctx.quadraticCurveTo(-22, -64, -10, -52);
  ctx.moveTo(34, -56); ctx.quadraticCurveTo(22, -64, 10, -52);
  ctx.stroke();

  // Animated talking rip-fold mouth!
  ctx.fillStyle = '#0d0706';
  ctx.strokeStyle = 'rgba(228, 188, 118, 0.48)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-38, -24);
  ctx.quadraticCurveTo(0, -32 - mouthOpen * 0.4, 38, -24);
  ctx.quadraticCurveTo(0, -14 + mouthOpen, -38, -24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

/** Bubbling Glass Polyjuice Potion Flask (shifts emerald <-> crimson-gold between Theo & Bea's side!) */
export function drawPolyjuiceVial(ctx, x, y, {
  side = 'both', // 'both' | 'theo' | 'bea'
  hovered = false,
  t = 0,
  scale = 1
} = {}) {
  const sc = scale * (hovered ? 1.12 : 1);
  const liquidTop = side === 'theo' ? '#62d998' : side === 'bea' ? '#f29852' : '#d6b85a';
  const liquidBot = side === 'theo' ? '#174d33' : side === 'bea' ? '#8c1d28' : '#3a4e36';
  const glowCol = side === 'theo' ? 'rgba(98, 217, 152, 0.45)' : side === 'bea' ? 'rgba(242, 152, 82, 0.48)' : 'rgba(230, 194, 108, 0.36)';

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);

  // Soft magical aura behind flask
  const g = ctx.createRadialGradient(0, 4, 3, 0, 4, 28);
  g.addColorStop(0, glowCol);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 4, 28, 0, TAU); ctx.fill();

  // Cork stopper
  ctx.fillStyle = '#8b5e38';
  ctx.strokeStyle = '#3a2214';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(-4.5, -21, 9, 6, 1.5);
  ctx.fill();
  ctx.stroke();

  // Round-bottom apothecary glass silhouette
  const drawBulb = () => {
    ctx.beginPath();
    ctx.moveTo(-4, -15);
    ctx.lineTo(-4, -7);
    ctx.bezierCurveTo(-15, -3, -15, 16, 0, 16);
    ctx.bezierCurveTo(15, 16, 15, -3, 4, -7);
    ctx.lineTo(4, -15);
    ctx.closePath();
  };

  // Clipped bubbling Polyjuice liquid inside!
  ctx.save();
  drawBulb();
  ctx.clip();
  const lg = ctx.createLinearGradient(0, -4, 0, 16);
  lg.addColorStop(0, liquidTop);
  lg.addColorStop(1, liquidBot);
  ctx.fillStyle = lg;
  const wave = Math.sin(t * 3.4) * 1.4;
  ctx.beginPath();
  ctx.moveTo(-16, -1 + wave);
  ctx.quadraticCurveTo(0, -4 - wave, 16, -1 + wave);
  ctx.lineTo(16, 18);
  ctx.lineTo(-16, 18);
  ctx.closePath();
  ctx.fill();

  // Rising fizzing Polyjuice potion bubbles!
  for (let i = 0; i < 4; i++) {
    const bp = (t * 0.85 + i * 0.27) % 1;
    const bx = Math.sin(i * 2.4 + t * 2) * 6;
    const by = 13 - bp * 15;
    ctx.fillStyle = `rgba(255, 250, 230, ${(0.72 * (1 - bp)).toFixed(2)})`;
    ctx.beginPath(); ctx.arc(bx, by, 1.2 + (i % 2) * 0.7, 0, TAU); ctx.fill();
  }
  ctx.restore();

  // Glass highlight & outline
  drawBulb();
  ctx.strokeStyle = hovered ? '#fff4d2' : 'rgba(238, 224, 190, 0.75)';
  ctx.lineWidth = 1.3;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(-4.5, 4, 6.5, Math.PI * 0.9, Math.PI * 1.35);
  ctx.stroke();

  ctx.restore();
}

/** Radiant Ethereal Silver Stag Patronus silhouette emerging through Forbidden Forest mist! */
export function drawSilverStagPatronus(ctx, x, y, {
  scale = 1,
  alpha = 0.8,
  t = 0
} = {}) {
  if (alpha <= 0.01) return;
  const breath = Math.sin(t * 2.2) * 2.5;

  ctx.save();
  ctx.translate(x, y + breath);
  ctx.scale(scale, scale);
  ctx.globalAlpha = clamp01(alpha);

  // Pearlescent Patronus mist halo
  const halo = ctx.createRadialGradient(0, -34, 8, 0, -30, 128);
  halo.addColorStop(0, 'rgba(232, 248, 255, 0.58)');
  halo.addColorStop(0.45, 'rgba(156, 214, 255, 0.24)');
  halo.addColorStop(1, 'rgba(130, 192, 255, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(0, -30, 128, 0, TAU); ctx.fill();

  // Luminous translucent stag silhouette (proud arched neck, graceful body, slender legs)
  ctx.fillStyle = 'rgba(236, 249, 255, 0.74)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Body & neck
  ctx.beginPath();
  ctx.moveTo(-48, 6);
  ctx.quadraticCurveTo(-30, -14, 16, -16);
  ctx.quadraticCurveTo(32, -18, 42, -52);
  ctx.quadraticCurveTo(47, -64, 60, -60);
  ctx.lineTo(66, -53);
  ctx.quadraticCurveTo(56, -48, 46, -44);
  ctx.quadraticCurveTo(38, -22, 34, 4);
  ctx.quadraticCurveTo(8, 12, -28, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Four poised graceful legs
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(26, 2); ctx.lineTo(32, 46);
  ctx.moveTo(18, 4); ctx.lineTo(14, 44);
  ctx.moveTo(-34, 6); ctx.lineTo(-42, 46);
  ctx.moveTo(-24, 8); ctx.lineTo(-20, 44);
  ctx.stroke();

  // Iconic glowing branching royal antlers!
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  // Main left/right antler stems
  ctx.moveTo(46, -61); ctx.quadraticCurveTo(34, -84, 20, -96);
  ctx.moveTo(35, -77); ctx.lineTo(22, -79);
  ctx.moveTo(30, -86); ctx.lineTo(36, -98);
  ctx.moveTo(49, -62); ctx.quadraticCurveTo(54, -86, 68, -98);
  ctx.moveTo(54, -78); ctx.lineTo(67, -80);
  ctx.moveTo(59, -87); ctx.lineTo(54, -99);
  ctx.stroke();

  // Floating silver Patronus wisp motes orbiting the antlers
  for (let i = 0; i < 9; i++) {
    const a = t * 0.9 + i * 0.72;
    const wx = Math.cos(a) * (46 + (i % 3) * 18);
    const wy = -38 + Math.sin(a * 1.4) * 34;
    ctx.fillStyle = 'rgba(240, 250, 255, 0.72)';
    ctx.beginPath(); ctx.arc(wx, wy, 1.3 + (i % 2), 0, TAU); ctx.fill();
  }

  ctx.restore();
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}
