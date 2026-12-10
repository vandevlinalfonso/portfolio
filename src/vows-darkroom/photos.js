/**
 * Procedural 35mm Analog Silver-Gelatin Photography & Botanical Photogram Engine
 *
 * Every photograph renders in tonal silver-gelatin values (deep archival blacks,
 * luminous fiber highlights, film grain, directional light shafts, optical bokeh),
 * then the fullscreen Darkroom stage applies real chemical development diffusion,
 * 2D wave refraction, and Safelight <-> Tungsten inspection color grading live!
 */

export const BATH_PALETTES = {
  selenium: {
    id: 'selenium',
    label: 'Selenium',
    dark: '#141317',
    mid: '#3e3b43',
    wash: '#25232a',
    paper: '#f3ece0',
    glow: 'rgba(244, 236, 224, 0.28)',
    ink: '#f3ece0'
  },
  sepia: {
    id: 'sepia',
    label: 'Warm Sepia',
    dark: '#23160d',
    mid: '#6c4b32',
    wash: '#3e2919',
    paper: '#f7ead3',
    glow: 'rgba(247, 224, 184, 0.3)',
    ink: '#f7ead3'
  },
  cyanotype: {
    id: 'cyanotype',
    label: 'Cyanotype',
    dark: '#0b213f',
    mid: '#235189',
    wash: '#163865',
    paper: '#f0f5fc',
    glow: 'rgba(218, 236, 255, 0.3)',
    ink: '#eef4fc'
  }
};

/* ---------- Deterministic Pseudo-Random & Film Grain ---------- */

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let grainTile = null;
function getGrainPattern(ctx) {
  if (!grainTile) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d');
    const img = g.createImageData(128, 128);
    const rand = mulberry32(40413);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.floor(rand() * 255);
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 22;
    }
    g.putImageData(img, 0, 0);
    grainTile = c;
  }
  return ctx.createPattern(grainTile, 'repeat');
}

function applySilverFinish(ctx, w, h, { grain = 0.28, vignette = 0.52, rebate = true } = {}) {
  // Subtle organic silver-halide grain
  ctx.save();
  ctx.globalAlpha = grain;
  ctx.globalCompositeOperation = 'overlay';
  ctx.fillStyle = getGrainPattern(ctx);
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  // Natural enlarger lens falloff (warm dark corner burn)
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.48, w * 0.24, w * 0.5, h * 0.5, w * 0.68);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(0.7, `rgba(14,12,11,${(vignette * 0.35).toFixed(2)})`);
  vig.addColorStop(1, `rgba(10,9,9,${vignette.toFixed(2)})`);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  // Authentic filed negative carrier black rebate border
  if (rebate) {
    const pad = Math.max(8, Math.round(w * 0.018));
    ctx.strokeStyle = 'rgba(18, 16, 15, 0.92)';
    ctx.lineWidth = pad * 0.45;
    ctx.strokeRect(pad * 0.22, pad * 0.22, w - pad * 0.44, h - pad * 0.44);
  }
}

/* ---------- Individual 35mm Story Exposures (Roll 04) ---------- */

function drawAwningPhoto(ctx, w, h) {
  const rand = mulberry32(101);
  // Wet dark November evening sky & storefront contrast
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#1e1c1a');
  bg.addColorStop(0.42, '#433e39');
  bg.addColorStop(0.75, '#252220');
  bg.addColorStop(1, '#121010');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Luminous backlit bookshop window on the left half
  const winX = w * 0.05, winY = h * 0.14, winW = w * 0.48, winH = h * 0.62;
  const winGlow = ctx.createRadialGradient(
    winX + winW * 0.48, winY + winH * 0.46, w * 0.03,
    winX + winW * 0.5, winY + winH * 0.5, w * 0.54
  );
  winGlow.addColorStop(0, '#faf3e6');
  winGlow.addColorStop(0.42, '#cdc3b4');
  winGlow.addColorStop(0.75, '#59524b');
  winGlow.addColorStop(1, 'rgba(20,18,17,0)');
  ctx.fillStyle = winGlow;
  ctx.fillRect(0, 0, w, h);

  // Bookshop interior shelves & soft backlit books
  ctx.save();
  ctx.beginPath();
  ctx.rect(winX, winY, winW, winH);
  ctx.clip();
  ctx.fillStyle = 'rgba(42, 37, 34, 0.35)';
  for (let row = 0; row < 4; row++) {
    const sy = winY + winH * (0.24 + row * 0.18);
    ctx.fillRect(winX, sy, winW, 5);
    for (let bx = winX + 10; bx < winX + winW - 14; bx += 14 + rand() * 10) {
      const bh = 22 + rand() * 26;
      ctx.fillStyle = `rgba(34, 30, 27, ${(0.22 + rand() * 0.34).toFixed(2)})`;
      ctx.fillRect(bx, sy - bh, 9 + rand() * 6, bh);
    }
  }
  // Faint reversed storefront lettering across glass
  ctx.fillStyle = 'rgba(24, 21, 19, 0.28)';
  ctx.font = `500 ${Math.round(w * 0.038)}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText('BOOKS · FOLIO', winX + winW * 0.14, winY + winH * 0.2);
  ctx.restore();

  // Window mullions
  ctx.strokeStyle = '#1b1918';
  ctx.lineWidth = Math.max(3, w * 0.006);
  ctx.strokeRect(winX, winY, winW, winH);
  ctx.beginPath();
  ctx.moveTo(winX + winW * 0.5, winY);
  ctx.lineTo(winX + winW * 0.5, winY + winH);
  ctx.stroke();

  // Distant rain-blurred streetlamp optical bokeh on the right street
  const bokehs = [
    [0.72, 0.28, 0.055, 0.65],
    [0.84, 0.24, 0.042, 0.5],
    [0.64, 0.36, 0.032, 0.45],
    [0.89, 0.42, 0.048, 0.35],
    [0.77, 0.46, 0.025, 0.55]
  ];
  for (const [bx, by, br, ba] of bokehs) {
    const g = ctx.createRadialGradient(w * bx, h * by, 0, w * bx, h * by, w * br);
    g.addColorStop(0, `rgba(250, 244, 232, ${ba})`);
    g.addColorStop(0.75, `rgba(232, 224, 212, ${(ba * 0.45).toFixed(2)})`);
    g.addColorStop(1, 'rgba(232, 224, 212, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(w * bx, h * by, w * br, 0, Math.PI * 2);
    ctx.fill();
  }

  // Wet glistening sidewalk reflections
  const floorY = h * 0.77;
  const floorGrad = ctx.createLinearGradient(0, floorY, 0, h);
  floorGrad.addColorStop(0, '#36322e');
  floorGrad.addColorStop(0.4, '#24211f');
  floorGrad.addColorStop(1, '#121010');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, floorY, w, h - floorY);

  // Stretched wet pavement specular light bands
  for (let i = 0; i < 16; i++) {
    const rx = w * (0.1 + rand() * 0.8);
    const ry = floorY + rand() * (h - floorY - 12);
    const rw = w * (0.04 + rand() * 0.14);
    ctx.fillStyle = `rgba(240, 233, 222, ${(0.08 + rand() * 0.16).toFixed(2)})`;
    ctx.fillRect(rx, ry, rw, 2.5);
  }

  // Angled striped canvas shop awning sheltering them from top left
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w * 0.76, 0);
  ctx.lineTo(w * 0.64, h * 0.21);
  ctx.lineTo(0, h * 0.25);
  ctx.closePath();
  ctx.fillStyle = '#181615';
  ctx.fill();
  ctx.clip();
  for (let sx = -w * 0.1; sx < w * 0.8; sx += w * 0.065) {
    ctx.fillStyle = 'rgba(210, 202, 190, 0.13)';
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx + w * 0.03, 0);
    ctx.lineTo(sx + w * 0.01, h * 0.26);
    ctx.lineTo(sx - w * 0.02, h * 0.26);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  // Scalloped valance fringe shadow
  ctx.fillStyle = '#131110';
  ctx.fillRect(0, h * 0.21, w * 0.64, 5);

  // Two sculptural rim-lit coat silhouettes standing close under the awning (Rowan left, Clara right)
  const drawCoatFigure = (cx, headY, scale, isClara) => {
    ctx.save();
    ctx.translate(cx, headY);
    const s = scale;

    // Subtle warm backlit rim highlight along the left (bookshop window) edge
    ctx.save();
    ctx.translate(-3.2 * s, 0);
    ctx.fillStyle = 'rgba(248, 240, 226, 0.36)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 28 * s, 32 * s, isClara ? -0.08 : 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#141211';

    // Sculpted head & hair contour (leaning gently toward each other)
    ctx.beginPath();
    if (!isClara) {
      // Rowan: natural angled head + soft hair crown + jawline
      ctx.moveTo(-16 * s, 26 * s);
      ctx.bezierCurveTo(-28 * s, 14 * s, -30 * s, -22 * s, -6 * s, -32 * s);
      ctx.bezierCurveTo(16 * s, -36 * s, 30 * s, -20 * s, 26 * s, 4 * s);
      ctx.bezierCurveTo(23 * s, 18 * s, 14 * s, 26 * s, 10 * s, 34 * s);
      ctx.lineTo(-14 * s, 36 * s);
    } else {
      // Clara: gentle face contour + low pinned chignon at nape
      ctx.moveTo(-12 * s, 32 * s);
      ctx.bezierCurveTo(-24 * s, 16 * s, -25 * s, -18 * s, -4 * s, -29 * s);
      ctx.bezierCurveTo(16 * s, -33 * s, 28 * s, -18 * s, 26 * s, 2 * s);
      ctx.bezierCurveTo(36 * s, 8 * s, 35 * s, 22 * s, 21 * s, 24 * s);
      ctx.bezierCurveTo(14 * s, 28 * s, 12 * s, 33 * s, 10 * s, 36 * s);
      ctx.lineTo(-12 * s, 36 * s);
    }
    ctx.closePath();
    ctx.fill();

    // Turned-up wool coat collar & draped shoulders + tailored long trench silhouette
    ctx.beginPath();
    const sh = isClara ? 56 * s : 64 * s;
    const hemY = isClara ? 256 * s : 274 * s;
    ctx.moveTo(-18 * s, 32 * s);
    ctx.quadraticCurveTo(-sh * 0.82, 42 * s, -sh * 0.94, 78 * s);
    ctx.bezierCurveTo(-sh * 1.05, 138 * s, -sh * 0.98, 205 * s, -sh * 1.04, hemY);
    ctx.lineTo(sh * 0.96, hemY);
    ctx.bezierCurveTo(sh * 0.94, 196 * s, sh * 1.02, 132 * s, sh * 0.9, 76 * s);
    ctx.quadraticCurveTo(sh * 0.8, 42 * s, 18 * s, 32 * s);
    ctx.closePath();
    ctx.fill();

    // Crisp rim light brushing the left shoulder & coat sleeve from the lit bookshop window
    ctx.strokeStyle = 'rgba(246, 238, 224, 0.34)';
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    ctx.moveTo(-18 * s, 33 * s);
    ctx.quadraticCurveTo(-sh * 0.82, 43 * s, -sh * 0.94, 78 * s);
    ctx.bezierCurveTo(-sh * 1.04, 138 * s, -sh * 0.98, 200 * s, -sh * 1.03, hemY - 12 * s);
    ctx.stroke();

    ctx.restore();
  };

  const fSc = w / 960;
  // Rowan with vintage rangefinder lens glint slung at chest
  drawCoatFigure(w * 0.39, h * 0.42, fSc * 1.0, false);
  ctx.strokeStyle = 'rgba(242, 234, 220, 0.56)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(w * 0.412, h * 0.58, w * 0.011, 0, Math.PI * 2);
  ctx.stroke();

  // Clara cradling wrapped etching folio & folded umbrella
  drawCoatFigure(w * 0.535, h * 0.45, fSc * 0.93, true);
  // Folded umbrella leaning gently beside her
  ctx.strokeStyle = '#d6ccbc';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(w * 0.605, h * 0.6);
  ctx.lineTo(w * 0.635, h * 0.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w * 0.608, h * 0.59, 6, Math.PI, 0);
  ctx.stroke();

  // Slanted luminous silver rain streaks across the outer rain curtain
  ctx.save();
  ctx.strokeStyle = 'rgba(248, 243, 234, 0.24)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 130; i++) {
    const rx = w * (0.55 + rand() * 0.48) - rand() * w * 0.22;
    const ry = rand() * h;
    const len = 18 + rand() * 34;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - len * 0.22, ry + len);
    ctx.stroke();
  }
  ctx.restore();

  applySilverFinish(ctx, w, h);
}

function drawWindowPhoto(ctx, w, h) {
  // Warm sunlit café table & venetian-blind light bars
  const wall = ctx.createLinearGradient(0, 0, w, h);
  wall.addColorStop(0, '#2a2623');
  wall.addColorStop(0.5, '#1b1917');
  wall.addColorStop(1, '#100e0d');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, w, h);

  // Tall window frame on left pouring hard morning light
  ctx.fillStyle = '#f5eee2';
  ctx.fillRect(0, 0, w * 0.14, h * 0.68);
  for (let y = h * 0.04; y < h * 0.66; y += h * 0.055) {
    ctx.fillStyle = '#1b1917';
    ctx.fillRect(0, y, w * 0.14, h * 0.018);
  }

  // Wooden tabletop plane
  const tableY = h * 0.54;
  const tblGrad = ctx.createLinearGradient(0, tableY, 0, h);
  tblGrad.addColorStop(0, '#2c2723');
  tblGrad.addColorStop(0.5, '#211d1a');
  tblGrad.addColorStop(1, '#141110');
  ctx.fillStyle = tblGrad;
  ctx.fillRect(0, tableY, w, h - tableY);

  // Dramatic diagonal morning blind shafts across wall and tabletop
  ctx.save();
  for (let i = 0; i < 7; i++) {
    const y0 = h * (0.06 + i * 0.095);
    const bar = ctx.createLinearGradient(w * 0.12, y0, w * 0.92, y0 + h * 0.26);
    bar.addColorStop(0, 'rgba(250, 244, 232, 0.56)');
    bar.addColorStop(0.55, 'rgba(244, 236, 222, 0.34)');
    bar.addColorStop(1, 'rgba(244, 236, 222, 0)');
    ctx.fillStyle = bar;
    ctx.beginPath();
    ctx.moveTo(w * 0.12, y0);
    ctx.lineTo(w * 0.96, y0 + h * 0.28);
    ctx.lineTo(w * 0.96, y0 + h * 0.335);
    ctx.lineTo(w * 0.12, y0 + h * 0.048);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Two porcelain cups with saucers & delicate curling steam
  const drawCup = (cx, cy, s) => {
    // Soft table shadow
    ctx.fillStyle = 'rgba(10, 9, 8, 0.58)';
    ctx.beginPath();
    ctx.ellipse(cx + s * 16, cy + s * 14, s * 42, s * 11, 0, 0, Math.PI * 2);
    ctx.fill();
    // Saucer
    ctx.fillStyle = '#d4cab9';
    ctx.beginPath();
    ctx.ellipse(cx, cy + s * 12, s * 36, s * 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Cup body
    const cg = ctx.createLinearGradient(cx - s * 22, cy, cx + s * 22, cy);
    cg.addColorStop(0, '#f4ede0');
    cg.addColorStop(0.55, '#b8aea0');
    cg.addColorStop(1, '#4a443e');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(cx - s * 22, cy - s * 18);
    ctx.quadraticCurveTo(cx - s * 20, cy + s * 10, cx, cy + s * 11);
    ctx.quadraticCurveTo(cx + s * 20, cy + s * 10, cx + s * 22, cy - s * 18);
    ctx.closePath();
    ctx.fill();
    // Handle
    ctx.strokeStyle = '#cbc1b0';
    ctx.lineWidth = 3.2 * s;
    ctx.beginPath();
    ctx.arc(cx + s * 22, cy - s * 5, s * 9, -Math.PI * 0.45, Math.PI * 0.48);
    ctx.stroke();
    // Dark espresso surface
    ctx.fillStyle = '#1f1a17';
    ctx.beginPath();
    ctx.ellipse(cx, cy - s * 18, s * 21, s * 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Luminous backlit steam curls
    ctx.strokeStyle = 'rgba(250, 245, 236, 0.32)';
    ctx.lineWidth = 2.4 * s;
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath();
      ctx.moveTo(cx + k * 7 * s, cy - s * 24);
      ctx.bezierCurveTo(
        cx + (k * 12 - 10) * s, cy - s * 52,
        cx + (k * 8 + 14) * s, cy - s * 78,
        cx + k * 6 * s, cy - s * 112
      );
      ctx.stroke();
    }
  };

  const sc = w / 960;
  drawCup(w * 0.34, h * 0.64, sc * 1.08);
  drawCup(w * 0.63, h * 0.61, sc * 0.94);

  // Vintage 35mm rangefinder camera & loose coiled film roll between the cups
  const camX = w * 0.48, camY = h * 0.72;
  ctx.fillStyle = 'rgba(8, 7, 6, 0.65)';
  ctx.beginPath();
  ctx.ellipse(camX + 12 * sc, camY + 18 * sc, 56 * sc, 14 * sc, 0, 0, Math.PI * 2);
  ctx.fill();

  // Camera body
  ctx.fillStyle = '#201e1c';
  ctx.fillRect(camX - 44 * sc, camY - 26 * sc, 88 * sc, 44 * sc);
  // Brushed chrome top plate
  const topG = ctx.createLinearGradient(camX - 44 * sc, 0, camX + 44 * sc, 0);
  topG.addColorStop(0, '#ebe3d5');
  topG.addColorStop(0.5, '#aba194');
  topG.addColorStop(1, '#58514a');
  ctx.fillStyle = topG;
  ctx.fillRect(camX - 44 * sc, camY - 36 * sc, 88 * sc, 12 * sc);
  // Lens barrel & glass reflection
  ctx.fillStyle = '#151312';
  ctx.beginPath();
  ctx.arc(camX - 2 * sc, camY - 4 * sc, 21 * sc, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#dfd5c6';
  ctx.lineWidth = 2.4 * sc;
  ctx.beginPath();
  ctx.arc(camX - 2 * sc, camY - 4 * sc, 18 * sc, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(250, 245, 236, 0.65)';
  ctx.beginPath();
  ctx.arc(camX - 8 * sc, camY - 10 * sc, 4.2 * sc, 0, Math.PI * 2);
  ctx.fill();

  // Loose 35mm film strip curling beside the camera
  ctx.strokeStyle = 'rgba(218, 208, 194, 0.55)';
  ctx.lineWidth = 10 * sc;
  ctx.beginPath();
  ctx.moveTo(camX + 44 * sc, camY + 10 * sc);
  ctx.bezierCurveTo(camX + 98 * sc, camY + 26 * sc, camX + 128 * sc, camY - 4 * sc, camX + 154 * sc, camY + 18 * sc);
  ctx.stroke();

  // Two graceful resting hands entering from bottom-left and bottom-right edges
  ctx.fillStyle = 'rgba(24, 21, 19, 0.78)';
  ctx.beginPath();
  ctx.ellipse(w * 0.21, h * 0.87, w * 0.14, h * 0.065, -0.22, 0, Math.PI * 2);
  ctx.ellipse(w * 0.78, h * 0.85, w * 0.14, h * 0.062, 0.24, 0, Math.PI * 2);
  ctx.fill();

  applySilverFinish(ctx, w, h, { vignette: 0.48 });
}

function drawPierPhoto(ctx, w, h) {
  // High-key silver sea mist & mirrored tidal horizon (Sugimoto / Kenna aesthetic)
  const horizon = h * 0.52;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, '#c6bfb4');
  sky.addColorStop(0.55, '#e8e2d7');
  sky.addColorStop(1, '#f7f2e8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, horizon);

  const sea = ctx.createLinearGradient(0, horizon, 0, h);
  sea.addColorStop(0, '#ebe5da');
  sea.addColorStop(0.35, '#9d968c');
  sea.addColorStop(0.8, '#4a4540');
  sea.addColorStop(1, '#1f1c1a');
  ctx.fillStyle = sea;
  ctx.fillRect(0, horizon, w, h - horizon);

  // Soft low coastal sun diffusing through sea mist
  const sun = ctx.createRadialGradient(w * 0.5, horizon * 0.88, 6, w * 0.5, horizon * 0.9, w * 0.36);
  sun.addColorStop(0, 'rgba(255, 252, 245, 0.95)');
  sun.addColorStop(0.45, 'rgba(246, 241, 232, 0.42)');
  sun.addColorStop(1, 'rgba(246, 241, 232, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, w, h);

  // Receding perspective timber pier deck vanishing into sea fog
  const vx = w * 0.5, vy = horizon + 2;
  const deckGrad = ctx.createLinearGradient(0, vy, 0, h);
  deckGrad.addColorStop(0, 'rgba(130, 124, 116, 0.35)');
  deckGrad.addColorStop(0.35, '#4c4640');
  deckGrad.addColorStop(1, '#191716');
  ctx.fillStyle = deckGrad;
  ctx.beginPath();
  ctx.moveTo(vx - w * 0.018, vy);
  ctx.lineTo(vx + w * 0.018, vy);
  ctx.lineTo(w * 0.84, h);
  ctx.lineTo(w * 0.16, h);
  ctx.closePath();
  ctx.fill();

  // Wet transverse pier planks catching pale mist reflections
  for (let i = 1; i <= 26; i++) {
    const p = Math.pow(i / 26, 2.2);
    const py = vy + p * (h - vy);
    const halfW = w * (0.018 + p * 0.322);
    ctx.strokeStyle = `rgba(242, 237, 228, ${(0.06 + p * 0.24).toFixed(2)})`;
    ctx.lineWidth = Math.max(0.8, p * 2.4);
    ctx.beginPath();
    ctx.moveTo(vx - halfW, py);
    ctx.lineTo(vx + halfW, py);
    ctx.stroke();
  }

  // Weathered timber pilings along both flanks & their mirrored reflections in water
  const pilings = 9;
  for (let i = 0; i < pilings; i++) {
    const p = Math.pow((i + 1) / pilings, 2.05);
    const py = vy + p * (h - vy) * 0.94;
    const offset = w * (0.032 + p * 0.37);
    const pw = Math.max(2.5, p * 19);
    const ph = Math.max(12, p * 125);
    const tone = Math.round(188 - p * 165);
    const col = `rgb(${tone}, ${Math.round(tone * 0.96)}, ${Math.round(tone * 0.92)})`;

    for (const side of [-1, 1]) {
      const px = vx + side * offset;
      // Reflection below water
      ctx.fillStyle = `rgba(${tone}, ${tone}, ${tone}, ${(0.18 + p * 0.2).toFixed(2)})`;
      ctx.fillRect(px - pw * 0.5, py, pw, ph * 0.55);
      // Timber piling post
      ctx.fillStyle = col;
      ctx.fillRect(px - pw * 0.5, py - ph * 0.72, pw, ph * 0.82);
    }
  }

  // Rowan & Clara walking hand-in-hand toward the vanishing mist
  const walkY = vy + (h - vy) * 0.36;
  const fScale = w / 960;
  for (const [dx, ht, tilt] of [[-12 * fScale, 60 * fScale, 0.04], [11 * fScale, 55 * fScale, -0.04]]) {
    const fx = vx + dx;
    // Soft vertical specular reflection on wet pier planks
    const refGrad = ctx.createLinearGradient(fx, walkY, fx, walkY + ht * 0.72);
    refGrad.addColorStop(0, 'rgba(30, 27, 25, 0.34)');
    refGrad.addColorStop(1, 'rgba(30, 27, 25, 0)');
    ctx.fillStyle = refGrad;
    ctx.fillRect(fx - 8 * fScale, walkY + 1, 16 * fScale, ht * 0.72);

    ctx.save();
    ctx.translate(fx, walkY);
    ctx.rotate(tilt);
    ctx.fillStyle = '#24211f';
    // Head & neck
    ctx.beginPath();
    ctx.ellipse(0, -ht, 6.2 * fScale, 7.6 * fScale, 0, 0, Math.PI * 2);
    ctx.fill();
    // Long winter coat + subtle stride legs
    ctx.beginPath();
    ctx.moveTo(-4 * fScale, -ht + 7 * fScale);
    ctx.quadraticCurveTo(-11 * fScale, -ht + 10 * fScale, -11.5 * fScale, -ht * 0.52);
    ctx.lineTo(-13 * fScale, -9 * fScale);
    ctx.lineTo(-5.5 * fScale, -9 * fScale);
    ctx.lineTo(-4.5 * fScale, 0);
    ctx.lineTo(-1.2 * fScale, 0);
    ctx.lineTo(0, -9 * fScale);
    ctx.lineTo(1.6 * fScale, 0);
    ctx.lineTo(4.8 * fScale, 0);
    ctx.lineTo(6 * fScale, -9 * fScale);
    ctx.lineTo(13 * fScale, -9 * fScale);
    ctx.lineTo(11.5 * fScale, -ht * 0.52);
    ctx.quadraticCurveTo(11 * fScale, -ht + 10 * fScale, 4 * fScale, -ht + 7 * fScale);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Joined hands bridge between their coats
  ctx.strokeStyle = '#24211f';
  ctx.lineWidth = 2.4 * fScale;
  ctx.beginPath();
  ctx.moveTo(vx - 4 * fScale, walkY - 26 * fScale);
  ctx.quadraticCurveTo(vx, walkY - 22 * fScale, vx + 4 * fScale, walkY - 25 * fScale);
  ctx.stroke();

  // Solitary sea gull banking softly in the upper fog
  ctx.strokeStyle = 'rgba(56, 52, 49, 0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(w * 0.65, h * 0.25);
  ctx.quadraticCurveTo(w * 0.67, h * 0.23, w * 0.685, h * 0.252);
  ctx.quadraticCurveTo(w * 0.705, h * 0.232, w * 0.725, h * 0.248);
  ctx.stroke();

  applySilverFinish(ctx, w, h, { grain: 0.32, vignette: 0.44 });
}

function drawConservatoryPhoto(ctx, w, h) {
  // Luminous Victorian wrought-iron & glass dome backlit by northern sky
  const domeBg = ctx.createRadialGradient(w * 0.5, h * 0.32, w * 0.04, w * 0.5, h * 0.45, w * 0.66);
  domeBg.addColorStop(0, '#fcf8f0');
  domeBg.addColorStop(0.45, '#d2cac0');
  domeBg.addColorStop(0.8, '#534d47');
  domeBg.addColorStop(1, '#1b1817');
  ctx.fillStyle = domeBg;
  ctx.fillRect(0, 0, w, h);

  // Volumetric northern sunbeams fanning down from the apex
  ctx.save();
  for (let i = -3; i <= 3; i++) {
    const angle = i * 0.14;
    const beam = ctx.createLinearGradient(w * 0.5, h * 0.08, w * 0.5 + Math.sin(angle) * w, h * 0.95);
    beam.addColorStop(0, 'rgba(255, 252, 245, 0.35)');
    beam.addColorStop(0.65, 'rgba(250, 245, 236, 0.1)');
    beam.addColorStop(1, 'rgba(250, 245, 236, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.08);
    ctx.lineTo(w * 0.5 + Math.sin(angle - 0.05) * w * 1.1, h);
    ctx.lineTo(w * 0.5 + Math.sin(angle + 0.05) * w * 1.1, h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Concentric arched iron dome ribs & radial mullions
  const cx = w * 0.5, cy = h * 0.74;
  ctx.strokeStyle = '#221f1e';
  for (const [rad, lw] of [[w * 0.52, 7], [w * 0.42, 4.5], [w * 0.31, 3.2], [w * 0.2, 2]]) {
    ctx.lineWidth = lw * (w / 960);
    ctx.beginPath();
    ctx.arc(cx, cy, rad, Math.PI * 1.02, Math.PI * 1.98);
    ctx.stroke();
  }
  // Radial glasshouse trusses radiating from dome keystone
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI + (i / 10) * Math.PI;
    ctx.lineWidth = (i === 5 ? 4.5 : 2.6) * (w / 960);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * w * 0.14, cy + Math.sin(a) * w * 0.14);
    ctx.lineTo(cx + Math.cos(a) * w * 0.62, cy + Math.sin(a) * w * 0.62);
    ctx.stroke();
  }

  // Stone nave floor & central reflection aisle
  ctx.fillStyle = '#201d1b';
  ctx.fillRect(0, h * 0.74, w, h * 0.26);
  const aisle = ctx.createLinearGradient(0, h * 0.74, 0, h);
  aisle.addColorStop(0, 'rgba(232, 226, 216, 0.52)');
  aisle.addColorStop(1, 'rgba(40, 36, 33, 0.08)');
  ctx.fillStyle = aisle;
  ctx.beginPath();
  ctx.moveTo(w * 0.44, h * 0.74);
  ctx.lineTo(w * 0.56, h * 0.74);
  ctx.lineTo(w * 0.68, h);
  ctx.lineTo(w * 0.32, h);
  ctx.closePath();
  ctx.fill();

  // Lush backlit conservatory fern fronds framing left and right foreground
  const drawFernFrond = (x0, y0, len, angle, dir) => {
    ctx.save();
    ctx.translate(x0, y0);
    ctx.rotate(angle);
    ctx.strokeStyle = '#151312';
    ctx.lineWidth = 2.6 * (w / 960);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(dir * len * 0.12, -len * 0.55, dir * len * 0.28, -len);
    ctx.stroke();

    const pairs = 14;
    for (let i = 2; i < pairs; i++) {
      const t = i / pairs;
      const sx = dir * len * (0.12 * t + 0.16 * t * t);
      const sy = -len * t;
      const leafLen = (1 - t * 0.72) * len * 0.22;
      ctx.fillStyle = 'rgba(22, 20, 19, 0.88)';
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(sx + s * leafLen * 0.55, sy - 4, leafLen * 0.6, 4.4 * (w / 960), s * -0.42, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  };

  drawFernFrond(w * 0.04, h * 0.96, h * 0.64, 0.25, 1);
  drawFernFrond(w * 0.13, h * 0.99, h * 0.46, 0.46, 1);
  drawFernFrond(w * 0.96, h * 0.96, h * 0.64, -0.25, -1);
  drawFernFrond(w * 0.87, h * 0.99, h * 0.46, -0.46, -1);

  // Three luminous vintage glass pendant globes hanging from the iron dome
  for (const [gx, gy] of [[0.36, 0.36], [0.5, 0.28], [0.64, 0.36]]) {
    ctx.strokeStyle = 'rgba(28, 25, 24, 0.55)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(w * gx, h * 0.12);
    ctx.lineTo(w * gx, h * gy);
    ctx.stroke();

    const lg = ctx.createRadialGradient(w * gx, h * gy, 1, w * gx, h * gy, w * 0.045);
    lg.addColorStop(0, 'rgba(255, 253, 246, 0.95)');
    lg.addColorStop(0.32, 'rgba(252, 244, 228, 0.42)');
    lg.addColorStop(1, 'rgba(252, 244, 228, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(w * gx, h * gy, w * 0.045, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fffcf5';
    ctx.beginPath();
    ctx.arc(w * gx, h * gy, w * 0.007, 0, Math.PI * 2);
    ctx.fill();
  }

  // Two sculptural coat silhouettes standing close beneath the soaring central glasshouse dome
  const sc = w / 960;
  for (const [dx, ht, tilt] of [[-13 * sc, 76 * sc, 0.04], [13 * sc, 70 * sc, -0.05]]) {
    const fx = w * 0.5 + dx, fy = h * 0.83;
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(tilt);
    ctx.fillStyle = '#171514';
    // Head & neck
    ctx.beginPath();
    ctx.ellipse(0, -ht, 7.6 * sc, 9.2 * sc, 0, 0, Math.PI * 2);
    ctx.fill();
    // Tailored long coat with gentle waist & hem flare
    ctx.beginPath();
    ctx.moveTo(-5 * sc, -ht + 9 * sc);
    ctx.quadraticCurveTo(-13 * sc, -ht + 13 * sc, -13.5 * sc, -ht * 0.55);
    ctx.lineTo(-15.5 * sc, -10 * sc);
    ctx.lineTo(-7 * sc, -10 * sc);
    ctx.lineTo(-5 * sc, 0);
    ctx.lineTo(-1.5 * sc, 0);
    ctx.lineTo(0, -10 * sc);
    ctx.lineTo(1.5 * sc, 0);
    ctx.lineTo(5 * sc, 0);
    ctx.lineTo(7 * sc, -10 * sc);
    ctx.lineTo(15.5 * sc, -10 * sc);
    ctx.lineTo(13.5 * sc, -ht * 0.55);
    ctx.quadraticCurveTo(13 * sc, -ht + 13 * sc, 5 * sc, -ht + 9 * sc);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  applySilverFinish(ctx, w, h, { vignette: 0.55 });
}

/**
 * Frame 05 — Interactive Twin-Negative Double Exposure!
 * align ∈ [0, 1]: at 0 the two overlapping 35mm negatives sit visibly offset;
 * as the visitor slides the carrier or washes the bath to align = 1, Rowan & Clara
 * register into a single luminous portrait with a crisp ring gleam.
 */
export function drawDoubleExposurePhoto(ctx, w, h, align = 0.25) {
  const t = Math.max(0, Math.min(1, align));
  const ease = 1 - Math.pow(1 - t, 3);
  const shiftX = (1 - ease) * w * 0.135;
  const shiftY = (1 - ease) * h * 0.04;

  // Deep archival twilight silver ground
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.05, w * 0.5, h * 0.5, w * 0.68);
  bg.addColorStop(0, '#3a3531');
  bg.addColorStop(0.55, '#1d1a19');
  bg.addColorStop(1, '#0e0c0c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Negative Plate A (Rowan — left profile + warm bokeh lights + held ring)
  ctx.save();
  ctx.translate(-shiftX, -shiftY);
  ctx.globalAlpha = 0.84;
  // Soft backlit bokeh behind Rowan
  for (const [bx, by, br] of [[0.26, 0.28, 0.06], [0.38, 0.2, 0.045], [0.46, 0.34, 0.032]]) {
    const g = ctx.createRadialGradient(w * bx, h * by, 0, w * bx, h * by, w * br);
    g.addColorStop(0, 'rgba(248, 242, 232, 0.46)');
    g.addColorStop(1, 'rgba(248, 242, 232, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(w * bx, h * by, w * br, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rowan's sculptural side-profile silhouette facing right (forehead, nose, lips, chin, collar)
  const rHalo = ctx.createRadialGradient(w * 0.43, h * 0.48, w * 0.02, w * 0.43, h * 0.48, w * 0.27);
  rHalo.addColorStop(0, 'rgba(246, 238, 224, 0.58)');
  rHalo.addColorStop(1, 'rgba(246, 238, 224, 0)');
  ctx.fillStyle = rHalo;
  ctx.beginPath();
  ctx.arc(w * 0.43, h * 0.48, w * 0.27, 0, Math.PI * 2);
  ctx.fill();

  const sc = w / 960;
  ctx.save();
  ctx.translate(w * 0.415, h * 0.44);
  ctx.fillStyle = '#151312';
  ctx.beginPath();
  // Coat shoulder & back of head curving up over tousled hair
  ctx.moveTo(-148 * sc, 315 * sc);
  ctx.bezierCurveTo(-132 * sc, 150 * sc, -96 * sc, 82 * sc, -48 * sc, 54 * sc);
  ctx.bezierCurveTo(-68 * sc, 24 * sc, -78 * sc, -26 * sc, -58 * sc, -66 * sc);
  ctx.bezierCurveTo(-36 * sc, -104 * sc, 24 * sc, -108 * sc, 52 * sc, -74 * sc);
  // Forehead, brow, nose bridge, tip, philtrum, lips, chin & jawline
  ctx.bezierCurveTo(64 * sc, -56 * sc, 64 * sc, -38 * sc, 66 * sc, -26 * sc);
  ctx.lineTo(79 * sc, -6 * sc); // nose tip
  ctx.quadraticCurveTo(75 * sc, 4 * sc, 65 * sc, 5 * sc); // under nose
  ctx.quadraticCurveTo(71 * sc, 14 * sc, 64 * sc, 22 * sc); // upper & lower lip
  ctx.quadraticCurveTo(68 * sc, 35 * sc, 56 * sc, 46 * sc); // chin
  ctx.quadraticCurveTo(38 * sc, 56 * sc, 24 * sc, 62 * sc); // jawline into neck
  ctx.bezierCurveTo(26 * sc, 84 * sc, 44 * sc, 94 * sc, 56 * sc, 118 * sc); // collar
  ctx.bezierCurveTo(68 * sc, 168 * sc, 72 * sc, 240 * sc, 64 * sc, 315 * sc);
  ctx.closePath();
  ctx.fill();

  // Delicate luminous silver rim-light tracing Rowan's profile face edge
  ctx.strokeStyle = 'rgba(250, 242, 228, 0.44)';
  ctx.lineWidth = 2 * sc;
  ctx.beginPath();
  ctx.moveTo(52 * sc, -74 * sc);
  ctx.bezierCurveTo(64 * sc, -56 * sc, 64 * sc, -38 * sc, 66 * sc, -26 * sc);
  ctx.lineTo(79 * sc, -6 * sc);
  ctx.quadraticCurveTo(75 * sc, 4 * sc, 65 * sc, 5 * sc);
  ctx.quadraticCurveTo(71 * sc, 14 * sc, 64 * sc, 22 * sc);
  ctx.quadraticCurveTo(68 * sc, 35 * sc, 56 * sc, 46 * sc);
  ctx.stroke();
  ctx.restore();

  // Registration edge mark for Negative A
  if (ease < 0.96) {
    ctx.strokeStyle = 'rgba(242, 234, 220, 0.28)';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 1.2;
    ctx.strokeRect(w * 0.07, h * 0.08, w * 0.86, h * 0.84);
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(242, 234, 220, 0.45)';
    ctx.font = `500 ${Math.round(w * 0.014)}px "Space Grotesk", sans-serif`;
    ctx.fillText('NEG A · 29A-1', w * 0.09, h * 0.13);
  }
  ctx.restore();

  // Negative Plate B (Clara — right side-profile facing left + starry glow)
  ctx.save();
  ctx.translate(shiftX, shiftY);
  ctx.globalCompositeOperation = 'screen';
  const cHalo = ctx.createRadialGradient(w * 0.575, h * 0.49, w * 0.02, w * 0.575, h * 0.49, w * 0.28);
  cHalo.addColorStop(0, 'rgba(250, 244, 232, 0.54)');
  cHalo.addColorStop(1, 'rgba(250, 244, 232, 0)');
  ctx.fillStyle = cHalo;
  ctx.beginPath();
  ctx.arc(w * 0.575, h * 0.49, w * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(shiftX, shiftY);
  ctx.globalAlpha = 0.88;
  ctx.save();
  ctx.translate(w * 0.585, h * 0.465);
  ctx.fillStyle = '#171413';
  ctx.beginPath();
  // Clara's slender shoulders & neck curving up to delicate facing-left profile
  ctx.moveTo(148 * sc, 300 * sc);
  ctx.bezierCurveTo(132 * sc, 154 * sc, 94 * sc, 88 * sc, 48 * sc, 62 * sc);
  // Soft pinned chignon bun at nape of neck
  ctx.bezierCurveTo(76 * sc, 48 * sc, 96 * sc, 12 * sc, 72 * sc, -14 * sc);
  ctx.bezierCurveTo(78 * sc, -54 * sc, 42 * sc, -96 * sc, -8 * sc, -94 * sc);
  ctx.bezierCurveTo(-36 * sc, -92 * sc, -52 * sc, -70 * sc, -56 * sc, -48 * sc);
  // Delicate forehead, nose, lips, chin facing Rowan
  ctx.quadraticCurveTo(-58 * sc, -32 * sc, -60 * sc, -22 * sc);
  ctx.lineTo(-73 * sc, -4 * sc); // nose tip
  ctx.quadraticCurveTo(-69 * sc, 5 * sc, -60 * sc, 6 * sc);
  ctx.quadraticCurveTo(-65 * sc, 14 * sc, -58 * sc, 22 * sc); // lips
  ctx.quadraticCurveTo(-61 * sc, 34 * sc, -48 * sc, 43 * sc); // chin
  ctx.quadraticCurveTo(-30 * sc, 51 * sc, -18 * sc, 58 * sc); // graceful neck
  ctx.bezierCurveTo(-20 * sc, 86 * sc, -40 * sc, 98 * sc, -52 * sc, 128 * sc);
  ctx.bezierCurveTo(-62 * sc, 174 * sc, -64 * sc, 236 * sc, -58 * sc, 300 * sc);
  ctx.closePath();
  ctx.fill();

  // Delicate luminous rim-light tracing Clara's face profile
  ctx.strokeStyle = 'rgba(252, 245, 234, 0.46)';
  ctx.lineWidth = 2 * sc;
  ctx.beginPath();
  ctx.moveTo(-56 * sc, -48 * sc);
  ctx.quadraticCurveTo(-58 * sc, -32 * sc, -60 * sc, -22 * sc);
  ctx.lineTo(-73 * sc, -4 * sc);
  ctx.quadraticCurveTo(-69 * sc, 5 * sc, -60 * sc, 6 * sc);
  ctx.quadraticCurveTo(-65 * sc, 14 * sc, -58 * sc, 22 * sc);
  ctx.quadraticCurveTo(-61 * sc, 34 * sc, -48 * sc, 43 * sc);
  ctx.stroke();
  ctx.restore();

  if (ease < 0.96) {
    ctx.strokeStyle = 'rgba(242, 234, 220, 0.28)';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 1.2;
    ctx.strokeRect(w * 0.07, h * 0.08, w * 0.86, h * 0.84);
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(242, 234, 220, 0.45)';
    ctx.font = `500 ${Math.round(w * 0.014)}px "Space Grotesk", sans-serif`;
    ctx.fillText('NEG B · 29A-2', w * 0.77, h * 0.89);
  }
  ctx.restore();

  // When negatives align near 1.0, a crisp luminous silver-star gleam blooms between their hands!
  if (ease > 0.65) {
    const gleam = (ease - 0.65) / 0.35;
    const gx = w * 0.498, gy = h * 0.62;
    const glow = ctx.createRadialGradient(gx, gy, 1, gx, gy, w * 0.095 * gleam);
    glow.addColorStop(0, `rgba(255, 253, 247, ${(0.95 * gleam).toFixed(2)})`);
    glow.addColorStop(0.35, `rgba(252, 240, 215, ${(0.48 * gleam).toFixed(2)})`);
    glow.addColorStop(1, 'rgba(252, 240, 215, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(gx, gy, w * 0.095 * gleam, 0, Math.PI * 2);
    ctx.fill();

    // Fine 4-point lens diffraction star on the ring
    ctx.strokeStyle = `rgba(255, 253, 248, ${(0.9 * gleam).toFixed(2)})`;
    ctx.lineWidth = 1.5;
    const arm = w * 0.036 * gleam;
    ctx.beginPath();
    ctx.moveTo(gx - arm, gy);
    ctx.lineTo(gx + arm, gy);
    ctx.moveTo(gx, gy - arm);
    ctx.lineTo(gx, gy + arm);
    ctx.stroke();
  }

  applySilverFinish(ctx, w, h, { vignette: 0.54 });
}

function drawMasterProofPhoto(ctx, w, h, cfg) {
  // Archival silver-gelatin master invitation proof on fiber paper
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.48, w * 0.06, w * 0.5, h * 0.5, w * 0.66);
  bg.addColorStop(0, '#f5efe4');
  bg.addColorStop(0.7, '#e2d9cb');
  bg.addColorStop(1, '#c3b8a8');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Soft darkroom contact-shadow botanical sprigs pressed along upper-left & lower-right corners
  ctx.save();
  ctx.globalAlpha = 0.24;
  ctx.translate(w * 0.14, h * 0.2);
  ctx.rotate(0.55);
  drawSpecimenSilhouette(ctx, 'olive', w * 0.2, '#24201e');
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.translate(w * 0.86, h * 0.8);
  ctx.rotate(-2.45);
  drawSpecimenSilhouette(ctx, 'fern', w * 0.22, '#24201e');
  ctx.restore();

  // Inner archival double hairline frame
  const m = Math.round(w * 0.065);
  ctx.strokeStyle = 'rgba(28, 24, 22, 0.42)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(m, m, w - m * 2, h - m * 2);
  ctx.strokeStyle = 'rgba(28, 24, 22, 0.16)';
  ctx.strokeRect(m + 8, m + 8, w - (m + 8) * 2, h - (m + 8) * 2);

  // Typography printed directly onto the silver proof
  const groom = cfg?.couple?.groom?.name || 'Rowan';
  const bride = cfg?.couple?.bride?.name || 'Clara';
  const dateStr = (cfg?.dateDisplay || 'Saturday, November 13, 2027').toUpperCase();
  const venue = cfg?.venue?.name || 'The Foundry Conservatory';
  const addr = cfg?.venue?.address || '418 NW Alder Street, Portland, Oregon';

  ctx.textAlign = 'center';
  ctx.fillStyle = '#5a5049';
  ctx.font = `500 ${Math.round(w * 0.016)}px "Space Grotesk", sans-serif`;
  ctx.fillText('ROLL 04  ·  FRAME 36A  ·  FINAL INVITATION PROOF', w * 0.5, h * 0.24);

  ctx.fillStyle = '#1a1715';
  ctx.font = `italic 500 ${Math.round(w * 0.095)}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(`${groom} & ${bride}`, w * 0.5, h * 0.44);

  ctx.fillStyle = '#5a5049';
  ctx.font = `italic 400 ${Math.round(w * 0.03)}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText('invite you to step into the light with us', w * 0.5, h * 0.53);

  // Hairline rule
  ctx.strokeStyle = 'rgba(28, 24, 22, 0.28)';
  ctx.beginPath();
  ctx.moveTo(w * 0.36, h * 0.59);
  ctx.lineTo(w * 0.64, h * 0.59);
  ctx.stroke();

  ctx.fillStyle = '#1d1917';
  ctx.font = `500 ${Math.round(w * 0.022)}px "Space Grotesk", sans-serif`;
  ctx.fillText(dateStr, w * 0.5, h * 0.67);

  ctx.fillStyle = '#3a332e';
  ctx.font = `italic 500 ${Math.round(w * 0.032)}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(venue, w * 0.5, h * 0.745);

  ctx.fillStyle = '#625951';
  ctx.font = `400 ${Math.round(w * 0.017)}px "Space Grotesk", sans-serif`;
  ctx.fillText(addr, w * 0.5, h * 0.805);

  // Authentic red china-marker grease-pencil crop marks in corners
  ctx.strokeStyle = 'rgba(182, 52, 38, 0.72)';
  ctx.lineWidth = 2.4;
  const cm = w * 0.035;
  const cx0 = m - 6, cy0 = m - 6, cx1 = w - m + 6, cy1 = h - m + 6;
  for (const [x, y, dx, dy] of [
    [cx0, cy0, 1, 1],
    [cx1, cy0, -1, 1],
    [cx0, cy1, 1, -1],
    [cx1, cy1, -1, -1]
  ]) {
    ctx.beginPath();
    ctx.moveTo(x, y + dy * cm);
    ctx.lineTo(x, y);
    ctx.lineTo(x + dx * cm, y);
    ctx.stroke();
  }

  ctx.textAlign = 'left';
  applySilverFinish(ctx, w, h, { grain: 0.2, vignette: 0.26 });
}

/**
 * Generates an offscreen canvas containing the high-resolution silver-gelatin
 * photograph for any Roll 04 frame id.
 */
export function buildFrameCanvas(frame, cfg, width = 960, height = 640) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d');

  if (frame.id === 'awning') drawAwningPhoto(ctx, width, height);
  else if (frame.id === 'window') drawWindowPhoto(ctx, width, height);
  else if (frame.id === 'pier') drawPierPhoto(ctx, width, height);
  else if (frame.id === 'conservatory') drawConservatoryPhoto(ctx, width, height);
  else if (frame.id === 'double') drawDoubleExposurePhoto(ctx, width, height, 0.22);
  else drawMasterProofPhoto(ctx, width, height, cfg);

  return c;
}

/* ---------- Pressed Botanical & Object Photogram Silhouettes ---------- */

export function drawSpecimenSilhouette(ctx, specimenId, size, color = '#f6efe4') {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const s = size;

  if (specimenId === 'olive') {
    // Graceful S-curved olive sprig with balanced opposing pointed leaves & olives
    ctx.lineWidth = s * 0.02;
    ctx.beginPath();
    ctx.moveTo(-s * 0.06, s * 0.45);
    ctx.bezierCurveTo(-s * 0.08, s * 0.12, s * 0.08, -s * 0.14, s * 0.04, -s * 0.45);
    ctx.stroke();

    const drawLeaf = (lx, ly, ang, len) => {
      ctx.save();
      ctx.translate(s * lx, s * ly);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(s * len * 0.48, -s * len * 0.27, s * len, 0);
      ctx.quadraticCurveTo(s * len * 0.48, s * len * 0.27, 0, 0);
      ctx.fill();
      ctx.restore();
    };

    // Balanced opposing pairs climbing both sides of the curved stem
    drawLeaf(-0.05, 0.27, -2.55, 0.22); // left lower
    drawLeaf(-0.04, 0.23, -0.52, 0.22); // right lower
    drawLeaf(-0.02, 0.09, -2.42, 0.24); // left mid
    drawLeaf(0.0, 0.04, -0.58, 0.24);   // right mid
    drawLeaf(0.02, -0.10, -2.35, 0.22); // left upper
    drawLeaf(0.03, -0.15, -0.64, 0.21); // right upper
    drawLeaf(0.03, -0.28, -2.2, 0.18);  // left crown
    drawLeaf(0.04, -0.31, -0.78, 0.17); // right crown
    drawLeaf(0.04, -0.42, -1.52, 0.16); // terminal tip leaf

    // Two small olives nestled cleanly near mid-stem
    ctx.beginPath();
    ctx.ellipse(-s * 0.11, s * 0.16, s * 0.036, s * 0.052, -0.45, 0, Math.PI * 2);
    ctx.ellipse(s * 0.11, -s * 0.03, s * 0.034, s * 0.048, 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (specimenId === 'fern') {
    // Delicate pressed woodland fern frond with tapered pinnae
    ctx.lineWidth = s * 0.018;
    ctx.beginPath();
    ctx.moveTo(-s * 0.03, s * 0.45);
    ctx.quadraticCurveTo(s * 0.04, 0, s * 0.02, -s * 0.45);
    ctx.stroke();

    const rows = 13;
    for (let i = 0; i < rows; i++) {
      const t = i / (rows - 1);
      const py = s * (0.34 - t * 0.74);
      const px = s * (-0.01 + Math.sin(t * Math.PI) * 0.03);
      const span = s * (0.28 * Math.sin(Math.pow(t, 0.7) * Math.PI * 0.88) + 0.05);
      for (const dir of [-1, 1]) {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(dir * (0.35 + t * 0.25));
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(dir * span * 0.5, -s * 0.038, dir * span, -s * 0.01);
        ctx.quadraticCurveTo(dir * span * 0.5, s * 0.035, 0, 0);
        ctx.fill();
        ctx.restore();
      }
    }
  } else if (specimenId === 'key') {
    // Antique Victorian glasshouse skeleton key
    ctx.lineWidth = s * 0.042;
    // Ornate bow ring
    ctx.beginPath();
    ctx.arc(0, -s * 0.26, s * 0.135, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = s * 0.022;
    ctx.beginPath();
    ctx.arc(-s * 0.07, -s * 0.34, s * 0.042, 0, Math.PI * 2);
    ctx.arc(s * 0.07, -s * 0.34, s * 0.042, 0, Math.PI * 2);
    ctx.stroke();
    // Collar & shaft
    ctx.fillRect(-s * 0.055, -s * 0.12, s * 0.11, s * 0.038);
    ctx.fillRect(-s * 0.024, -s * 0.11, s * 0.048, s * 0.55);
    // Bit teeth
    ctx.fillRect(s * 0.018, s * 0.26, s * 0.13, s * 0.042);
    ctx.fillRect(s * 0.018, s * 0.35, s * 0.15, s * 0.048);
    ctx.fillRect(s * 0.095, s * 0.3, s * 0.035, s * 0.06);
  } else if (specimenId === 'feathers') {
    // Two crossed delicate birds' feathers with fine barb notches
    const drawFeather = (ang, ox, oy) => {
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(ang);
      ctx.lineWidth = s * 0.015;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.42);
      ctx.quadraticCurveTo(s * 0.03, 0, 0, -s * 0.42);
      ctx.stroke();

      ctx.globalAlpha *= 0.86;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.24);
      ctx.bezierCurveTo(-s * 0.13, s * 0.08, -s * 0.12, -s * 0.24, 0, -s * 0.42);
      ctx.bezierCurveTo(s * 0.12, -s * 0.24, s * 0.13, s * 0.08, 0, s * 0.24);
      ctx.fill();
      ctx.restore();
    };
    drawFeather(-0.24, -s * 0.05, 0);
    drawFeather(0.28, s * 0.06, s * 0.03);
  } else if (specimenId === 'poppy') {
    // Pressed botanical wild poppy with translucent overlapping petals & curved stem
    ctx.lineWidth = s * 0.02;
    ctx.beginPath();
    ctx.moveTo(-s * 0.04, s * 0.45);
    ctx.quadraticCurveTo(s * 0.05, s * 0.16, 0, -s * 0.08);
    ctx.stroke();

    // Soft overlapping petals (translucent X-ray photogram feel!)
    const petals = [
      [-0.12, -0.14, 0.14, 0.12, -0.4],
      [0.12, -0.14, 0.14, 0.12, 0.4],
      [-0.08, -0.25, 0.13, 0.11, -0.2],
      [0.08, -0.25, 0.13, 0.11, 0.2],
      [0, -0.18, 0.11, 0.13, 0]
    ];
    for (const [px, py, rx, ry, rot] of petals) {
      ctx.save();
      ctx.globalAlpha *= 0.62;
      ctx.translate(s * px, s * py);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, s * rx, s * ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Dense opaque seed pod center
    ctx.beginPath();
    ctx.arc(0, -s * 0.17, s * 0.046, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Wax Ring / Twin interlocked bands & pressed botanical sprig
    ctx.lineWidth = s * 0.036;
    ctx.beginPath();
    ctx.arc(-s * 0.08, 0, s * 0.165, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(s * 0.09, 0.02 * s, s * 0.165, 0, Math.PI * 2);
    ctx.stroke();
    // Delicate sparkle star at overlap
    ctx.lineWidth = s * 0.016;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.11);
    ctx.lineTo(0, -s * 0.25);
    ctx.moveTo(-s * 0.06, -s * 0.18);
    ctx.lineTo(s * 0.06, -s * 0.18);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Renders a complete darkroom photogram card (used on the live drying wire,
 * in the Enlarger RSVP studio, in Print Inspection, and in the Contact Sheet).
 */
export function renderPhotogram(ctx, w, h, opts = {}) {
  const bath = BATH_PALETTES[opts.bath] || BATH_PALETTES.selenium;
  const specimen = opts.specimen || 'olive';
  const angle = Number.isFinite(opts.angle) ? opts.angle : 0;
  const offsetX = Number.isFinite(opts.offsetX) ? opts.offsetX : 0;
  const offsetY = Number.isFinite(opts.offsetY) ? opts.offsetY : 0;
  const expose = Number.isFinite(opts.expose) ? opts.expose : 1; // 0 = raw paper, 1 = fully exposed photogram
  const margin = Math.max(6, Math.round(w * 0.07));
  const bottomMargin = Math.max(14, Math.round(h * 0.16));
  const imgX = margin;
  const imgY = margin;
  const imgW = w - margin * 2;
  const imgH = h - margin - bottomMargin;

  // Deckled archival cotton fiber paper card
  ctx.fillStyle = bath.paper;
  ctx.fillRect(0, 0, w, h);

  // Subtle paper bevel border
  ctx.strokeStyle = 'rgba(30, 24, 20, 0.16)';
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, w - 1, h - 1);

  // Chemical-coated sensitized interior wash
  ctx.save();
  ctx.beginPath();
  ctx.rect(imgX, imgY, imgW, imgH);
  ctx.clip();

  if (expose <= 0.02) {
    ctx.fillStyle = '#ddd3c4';
    ctx.fillRect(imgX, imgY, imgW, imgH);
  } else {
    const grad = ctx.createRadialGradient(
      imgX + imgW * 0.5, imgY + imgH * 0.48, imgW * 0.06,
      imgX + imgW * 0.5, imgY + imgH * 0.5, imgW * 0.78
    );
    grad.addColorStop(0, bath.mid);
    grad.addColorStop(0.68, bath.wash);
    grad.addColorStop(1, bath.dark);
    ctx.fillStyle = grad;
    ctx.globalAlpha = Math.min(1, expose);
    ctx.fillRect(imgX, imgY, imgW, imgH);
  }

  // Enlarger contact-shadow soft penumbra & crisp luminous photogram imprint
  const cx = imgX + imgW * (0.5 + offsetX * 0.25);
  const cy = imgY + imgH * (0.5 + offsetY * 0.25);
  const specSize = Math.min(imgW, imgH) * 0.78;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  if (expose > 0.05) {
    // Soft contact-shadow halo (realistic light diffraction around pressed specimen)
    ctx.save();
    ctx.shadowColor = bath.paper;
    ctx.shadowBlur = Math.max(4, w * 0.038);
    ctx.globalAlpha = 0.42 * expose;
    drawSpecimenSilhouette(ctx, specimen, specSize, bath.paper);
    ctx.restore();

    ctx.globalAlpha = 0.94 * expose;
    drawSpecimenSilhouette(ctx, specimen, specSize, bath.paper);
  } else {
    // Unexposed preview silhouette laying on raw sensitized paper under safelight
    ctx.globalAlpha = 0.7;
    drawSpecimenSilhouette(ctx, specimen, specSize, '#2e1d1b');
  }
  ctx.restore();

  // Organic silver / paper texture over exposed print
  ctx.globalAlpha = 0.22;
  ctx.globalCompositeOperation = 'overlay';
  ctx.fillStyle = getGrainPattern(ctx);
  ctx.fillRect(imgX, imgY, imgW, imgH);
  ctx.restore();

  // Handwritten margin caption & darkroom frame code along the bottom border
  if (opts.showMargin !== false && h >= 110) {
    ctx.save();
    ctx.fillStyle = 'rgba(34, 28, 25, 0.76)';
    const fontSize = Math.max(9, Math.round(h * 0.055));
    ctx.font = `600 ${fontSize}px "Caveat", cursive`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const label = (opts.name || 'Your print').slice(0, 24);
    ctx.fillText(label, imgX + 2, imgY + imgH + bottomMargin * 0.52);

    ctx.fillStyle = 'rgba(130, 56, 44, 0.72)';
    ctx.font = `500 ${Math.max(8, Math.round(h * 0.036))}px "Space Grotesk", sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillText(opts.frameCode || 'NEW', w - margin - 2, imgY + imgH + bottomMargin * 0.52);
    ctx.restore();
  }
}

export function buildPhotogramCanvas(wish, w = 220, h = 264) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  renderPhotogram(c.getContext('2d'), w, h, wish);
  return c;
}
