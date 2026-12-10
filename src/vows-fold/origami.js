/**
 * 3D Origami Paper-Engineering & Kinetic Butterfly Renderer
 * Pure HTML5 Canvas 2D with true perspective vertex projection, dynamic light-angle
 * paper shading, front/back face switching, sweeping cast shadows, and articulated
 * folded origami wings & sculptural forms.
 */
const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;

/**
 * Draw a true 3D hinged rectangular paper flap opening/closing around one of its edges.
 * angle = 0 → closed flat on top of target; angle = PI → unfolded completely flat opposite side.
 * Properly projects foreshortened perspective trapezoid, switches front/back face at PI/2,
 * modulates directional paper lighting, and casts a realistic soft shadow onto the sheet below.
 */
export function draw3DRectFlap(ctx, {
  hingeX,
  hingeY,
  width,
  height,
  axis = 'vertical', // 'vertical' hinge (swings horizontally left/right) | 'horizontal' hinge (swings vertically up/down)
  side = 1,          // +1 swings right/down from closed left/up; -1 swings left/up
  angle = 0,         // 0..Math.PI
  focal = 980,
  frontFill = '#f4ecdc',
  backFill = '#fcf8ef',
  stroke = 'rgba(128, 106, 78, 0.42)',
  drawFrontContent = null,
  drawBackContent = null
}) {
  const a = clamp(angle, 0, Math.PI);
  const cosA = Math.cos(a);
  const sinA = Math.sin(a);
  const isBack = a > Math.PI * 0.5;

  // Dynamic soft cast shadow projected onto the underlying paper while the flap is lifted in mid-air!
  if (sinA > 0.02) {
    ctx.save();
    const shadowAlpha = Math.sin(a) * 0.22;
    const shadowReach = sinA * (axis === 'vertical' ? width : height) * 0.46;
    if (axis === 'vertical') {
      const sx0 = hingeX;
      const sx1 = hingeX + side * (cosA * width + shadowReach * 0.45);
      const sg = ctx.createLinearGradient(sx0, hingeY, sx1, hingeY);
      sg.addColorStop(0, `rgba(48, 34, 20, ${(shadowAlpha * 1.1).toFixed(3)})`);
      sg.addColorStop(1, 'rgba(48, 34, 20, 0)');
      ctx.fillStyle = sg;
      ctx.fillRect(Math.min(sx0, sx1), hingeY - height * 0.5, Math.abs(sx1 - sx0), height);
    } else {
      const sy0 = hingeY;
      const sy1 = hingeY + side * (cosA * height + shadowReach * 0.45);
      const sg = ctx.createLinearGradient(hingeX, sy0, hingeX, sy1);
      sg.addColorStop(0, `rgba(48, 34, 20, ${(shadowAlpha * 1.1).toFixed(3)})`);
      sg.addColorStop(1, 'rgba(48, 34, 20, 0)');
      ctx.fillStyle = sg;
      ctx.fillRect(hingeX - width * 0.5, Math.min(sy0, sy1), width, Math.abs(sy1 - sy0));
    }
    ctx.restore();
  }

  // Project 4 corners of the swinging paper panel with real perspective depth (z = sinA * extent)
  ctx.save();
  let p0, p1, p2, p3;
  if (axis === 'vertical') {
    const ext = width;
    const zOut = sinA * ext;
    const persp = focal / Math.max(160, focal - zOut);
    const xFar = hingeX + side * cosA * ext * persp;
    const halfH0 = height * 0.5;
    const halfH1 = height * 0.5 * persp;
    p0 = { x: hingeX, y: hingeY - halfH0 };
    p1 = { x: xFar, y: hingeY - halfH1 };
    p2 = { x: xFar, y: hingeY + halfH1 };
    p3 = { x: hingeX, y: hingeY + halfH0 };
  } else {
    const ext = height;
    const zOut = sinA * ext;
    const persp = focal / Math.max(160, focal - zOut);
    const yFar = hingeY + side * cosA * ext * persp;
    const halfW0 = width * 0.5;
    const halfW1 = width * 0.5 * persp;
    p0 = { x: hingeX - halfW0, y: hingeY };
    p1 = { x: hingeX + halfW0, y: hingeY };
    p2 = { x: hingeX + halfW1, y: yFar };
    p3 = { x: hingeX - halfW1, y: yFar };
  }

  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.lineTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.lineTo(p3.x, p3.y);
  ctx.closePath();

  // Base face fill
  ctx.fillStyle = isBack ? backFill : frontFill;
  ctx.fill();

  // Clip content & directional paper lighting gradient across the rotating flap
  ctx.save();
  ctx.clip();

  // Optional subtle inner art on front/back faces transformed cleanly along foreshortened plane
  if (!isBack && drawFrontContent) {
    drawFrontContent(ctx, { p0, p1, p2, p3, cosA, sinA });
  } else if (isBack && drawBackContent) {
    drawBackContent(ctx, { p0, p1, p2, p3, cosA, sinA });
  }

  // Real physical lighting sweep: darkens slightly as flap tilts perpendicular to warm window light, glows briefly near specular angle!
  const shadeAmt = sinA * 0.16;
  const specAmt = Math.pow(Math.max(0, Math.sin(a * 1.15)), 3) * 0.12;
  const lg = axis === 'vertical'
    ? ctx.createLinearGradient(p0.x, hingeY, p1.x, hingeY)
    : ctx.createLinearGradient(hingeX, p0.y, hingeX, p2.y);
  lg.addColorStop(0, `rgba(68, 52, 36, ${(shadeAmt * 0.7).toFixed(3)})`);
  lg.addColorStop(0.55, `rgba(255, 250, 238, ${specAmt.toFixed(3)})`);
  lg.addColorStop(1, `rgba(68, 52, 36, ${(shadeAmt * 0.35).toFixed(3)})`);
  ctx.fillStyle = lg;
  ctx.fill();
  ctx.restore();

  // Crisp folded paper border + specular crease edge
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.05;
  ctx.stroke();
  ctx.restore();
}

/**
 * Draw a true 3D hinged triangular envelope top flap opening upward (angle 0 = closed down, PI = wide open up).
 * Reveals marbled Florentine inner envelope lining once the flap passes 90 degrees!
 */
export function draw3DEnvelopeFlap(ctx, {
  x,
  y,
  w,
  tipDrop,
  angle = 0, // 0..Math.PI * 0.96
  focal = 840
}) {
  const a = clamp(angle, 0, Math.PI * 0.96);
  const cosA = Math.cos(a);
  const sinA = Math.sin(a);
  const isInside = a > Math.PI * 0.5;
  const zTip = sinA * tipDrop;
  const persp = focal / Math.max(180, focal - zTip);
  const tipX = x + w * 0.5;
  const tipY = y + cosA * tipDrop * persp;

  // Cast shadow onto the envelope body while flap lifts
  if (!isInside && sinA > 0.02) {
    ctx.save();
    ctx.fillStyle = `rgba(48, 34, 20, ${(sinA * 0.18).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(x + 4, y);
    ctx.lineTo(x + w - 4, y);
    ctx.lineTo(tipX, y + tipDrop * (0.35 + cosA * 0.65) + sinA * 18);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(tipX, tipY);
  ctx.closePath();

  if (isInside) {
    // Rich Florentine terracotta-and-gold marbled envelope lining!
    const ig = ctx.createLinearGradient(x, y, x, tipY);
    ig.addColorStop(0, '#c86b52');
    ig.addColorStop(0.55, '#b4563d');
    ig.addColorStop(1, '#8c3d2a');
    ctx.fillStyle = ig;
    ctx.fill();

    ctx.save();
    ctx.clip();
    // Delicate gold-ink Renaissance wave marbling across inner flap
    ctx.strokeStyle = 'rgba(248, 224, 178, 0.28)';
    ctx.lineWidth = 1;
    for (let r = 0; r < 7; r++) {
      const ry = y - r * 16;
      ctx.beginPath();
      for (let gx = x; gx <= x + w; gx += 18) {
        const gy = ry + Math.sin(gx * 0.045 + r) * 5;
        if (gx === x) ctx.moveTo(gx, gy);
        else ctx.lineTo(gx, gy);
      }
      ctx.stroke();
    }
    ctx.restore();
  } else {
    const og = ctx.createLinearGradient(x, y, x, tipY);
    og.addColorStop(0, '#fcf8ef');
    og.addColorStop(1, '#ede3cf');
    ctx.fillStyle = og;
    ctx.fill();

    // Dynamic lighting tilt as flap rises toward viewer
    ctx.fillStyle = `rgba(255, 250, 238, ${(sinA * 0.14).toFixed(3)})`;
    ctx.fill();
  }

  ctx.strokeStyle = isInside ? 'rgba(235, 198, 138, 0.55)' : 'rgba(136, 114, 86, 0.42)';
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.restore();
}

/**
 * Draw a jewel-like, articulated 3D Origami Paper Butterfly!
 * Models real kinetic wind-up wedding-card paper butterflies:
 * - Faceted geometric origami forewings & hindwings with crisp valley/mountain creases
 * - Live foreshortened 3D flapping angle (`flap` in -1..+1)
 * - Soft altitude-offset ground shadow so it genuinely looks airborne over the paper!
 * - Subtle gold wire rubber-band body & antennae
 */
export function drawOrigamiButterfly(ctx, x, y, {
  scale = 1,
  rotation = 0,
  flap = 0.25,       // -1 (wings folded up tight) .. +1 (wings spread flat/wide)
  altitude = 0,      // px elevation above paper -> offsets & softens drop shadow
  palette = 'matteo', // 'matteo' (Prussian blueprint) | 'sofia' (terracotta wash) | 'gold' (champagne gilt)
  alpha = 1
} = {}) {
  const palettes = {
    matteo: {
      upper: '#32547a',
      upperShade: '#213954',
      lower: '#d9e5f0',
      lowerShade: '#9ab4cc',
      vein: 'rgba(246, 238, 222, 0.45)',
      edge: '#1c3048',
      wire: '#d4af68'
    },
    sofia: {
      upper: '#c8664b',
      upperShade: '#9b442c',
      lower: '#f7e4d4',
      lowerShade: '#dfb398',
      vein: 'rgba(255, 248, 236, 0.45)',
      edge: '#7c3422',
      wire: '#d8b46e'
    },
    gold: {
      upper: '#f5dfab',
      upperShade: '#cfa455',
      lower: '#fcf5e3',
      lowerShade: '#e5c886',
      vein: 'rgba(132, 92, 32, 0.34)',
      edge: '#9b7430',
      wire: '#b4563d'
    }
  };
  const pal = palettes[palette] || palettes.matteo;

  // Foreshortening factor from wing beat: 0.16 (folded nearly vertical) -> 1.0 (fully spread)
  const wingSpread = 0.22 + 0.78 * (0.5 + 0.5 * Math.sin(flap * Math.PI * 0.5));
  const liftShade = 1 - wingSpread;

  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);

  // 1. Altitude-projected soft ground shadow below flying butterfly
  if (altitude > 1) {
    ctx.save();
    const shOffX = altitude * 0.45;
    const shOffY = altitude * 0.72;
    ctx.translate(x + shOffX, y + shOffY);
    ctx.rotate(rotation);
    const shScale = scale * clamp(1 - altitude * 0.0025, 0.55, 0.96);
    ctx.scale(shScale * wingSpread, shScale);
    ctx.fillStyle = `rgba(38, 28, 18, ${clamp(0.2 - altitude * 0.0014, 0.04, 0.2).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 18, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // 2. Main Sculpted Origami Butterfly Body & Faceted Wings
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(scale, scale);

  // Draw Left & Right symmetrical origami folded wings
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.scale(dir * wingSpread, 1);

    // Upper Forewing — outer main origami triangle
    ctx.fillStyle = dir < 0 ? pal.upper : pal.upperShade;
    ctx.strokeStyle = pal.edge;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.lineTo(24, -18);
    ctx.lineTo(29, -2);
    ctx.lineTo(8, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Upper Forewing — inner folded origami crease facet (catches warm light!)
    ctx.fillStyle = pal.lower;
    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.lineTo(19, -11);
    ctx.lineTo(8, 3);
    ctx.closePath();
    ctx.fill();

    // Crisp origami mountain crease highlight
    ctx.strokeStyle = pal.vein;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.lineTo(24, -18);
    ctx.moveTo(0, -3);
    ctx.lineTo(19, -11);
    ctx.stroke();

    // Lower Hindwing — folded pleated kite polygon
    ctx.fillStyle = dir < 0 ? pal.lower : pal.lowerShade;
    ctx.strokeStyle = pal.edge;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(0, 1);
    ctx.lineTo(18, 3);
    ctx.lineTo(15, 19);
    ctx.lineTo(3, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hindwing origami diagonal valley crease
    ctx.fillStyle = pal.upper;
    ctx.globalAlpha *= 0.25 + liftShade * 0.2;
    ctx.beginPath();
    ctx.moveTo(0, 1);
    ctx.lineTo(15, 19);
    ctx.lineTo(3, 14);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  // Center metallic gold wind-up wire thorax & delicate curled antennae
  ctx.strokeStyle = pal.wire;
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -9);
  ctx.lineTo(0, 12);
  ctx.stroke();

  // Curled fine brass antennae
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.quadraticCurveTo(-5, -16, -9, -15);
  ctx.moveTo(0, -8);
  ctx.quadraticCurveTo(5, -16, 9, -15);
  ctx.stroke();

  ctx.restore();
}

/**
 * Render spinning 3D crimson wax shards bursting outward when the envelope seal fractures.
 */
export function drawWaxShards(ctx, shards) {
  for (const s of shards) {
    if (s.life <= 0) continue;
    ctx.save();
    ctx.globalAlpha = clamp(s.life * 1.4, 0, 1);
    ctx.translate(s.x, s.y);
    ctx.rotate(s.rot);
    ctx.shadowColor = 'rgba(42, 24, 16, 0.25)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = s.shade;
    ctx.beginPath();
    ctx.moveTo(-s.r, -s.r * 0.4);
    ctx.lineTo(s.r * 0.3, -s.r);
    ctx.lineTo(s.r, s.r * 0.5);
    ctx.lineTo(-s.r * 0.2, s.r * 0.8);
    ctx.closePath();
    ctx.fill();
    // Glossy molten-wax specular edge glint
    ctx.fillStyle = 'rgba(255, 224, 198, 0.42)';
    ctx.fillRect(-s.r * 0.3, -s.r * 0.4, s.r * 0.6, s.r * 0.25);
    ctx.restore();
  }
}

/**
 * STAGE 2A (Matteo): Interactive 3-Step 3D Origami Yellow Umbrella
 * step = 0..3; anim = 0..1 progress of the current fold snapping shut!
 * Returns { cornerPos: {x,y}, targetPos: {x,y}, hintText } so pointer drag & tap hit-tests align 100%.
 */
export function drawOrigamiUmbrella(ctx, cx, cy, size, step, anim, t) {
  const half = size * 0.5;
  const pulse = 0.5 + 0.5 * Math.sin(t * 3.2);
  ctx.save();
  ctx.translate(cx, cy);

  if (step === 0) {
    // Step 0 -> 1: Flat Ochre-Yellow Venetian Transit Map Square folding diagonally corner-to-corner!
    const foldP = clamp(anim, 0, 1);
    const curl = Math.max(foldP, 0.08 + pulse * 0.05);

    // Base lower-left half (stays flat on paper)
    ctx.save();
    ctx.shadowColor = 'rgba(42, 30, 18, 0.18)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = '#e8bf54';
    ctx.beginPath();
    ctx.moveTo(-half, -half);
    ctx.lineTo(half, half);
    ctx.lineTo(-half, half);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Subtle Venetian canal map lines printed onto the ochre paper!
    ctx.strokeStyle = 'rgba(35, 61, 92, 0.24)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-half * 0.78, half * 0.1);
    ctx.bezierCurveTo(-half * 0.3, half * 0.3, -half * 0.1, half * 0.65, half * 0.3, half * 0.78);
    ctx.moveTo(-half * 0.65, half * 0.62);
    ctx.lineTo(-half * 0.2, half * 0.35);
    ctx.stroke();

    // Upper-right triangle folding over diagonal (-half,-half) -> (half,half)
    const tipStartX = half;
    const tipStartY = -half;
    const tipEndX = -half;
    const tipEndY = half;
    const curTipX = lerp(tipStartX, tipEndX, curl);
    const curTipY = lerp(tipStartY, tipEndY, curl);
    const lift = Math.sin(curl * Math.PI);

    // Shadow cast by lifting corner
    ctx.fillStyle = `rgba(52, 36, 18, ${(0.16 * lift).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(-half, -half);
    ctx.lineTo(half, half);
    ctx.lineTo(curTipX + lift * 14, curTipY + lift * 16);
    ctx.closePath();
    ctx.fill();

    // Folding triangular paper flap (switches to luminous cream paper back once past midpoint!)
    ctx.fillStyle = curl > 0.5 ? '#f9eed0' : '#f1cc6b';
    ctx.strokeStyle = 'rgba(132, 92, 26, 0.55)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-half, -half);
    ctx.lineTo(half, half);
    ctx.lineTo(curTipX, curTipY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing dashed origami valley-fold crease line
    ctx.strokeStyle = '#233d5c';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(-half, -half);
    ctx.lineTo(half, half);
    ctx.stroke();
    ctx.setLineDash([]);

    // Pulsing corner fold handle dot at upper-right lifting corner
    if (foldP < 0.05) {
      ctx.fillStyle = '#233d5c';
      ctx.beginPath();
      ctx.arc(curTipX, curTipY, 6 + pulse * 2.5, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#faf4e8';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.restore();
    return {
      cornerPos: { x: cx + curTipX, y: cy + curTipY },
      targetPos: { x: cx - half * 0.55, y: cy + half * 0.55 },
      hint: 'Fold 1 / 3 · Fold the corner across the diagonal crease'
    };
  }

  if (step === 1) {
    // Step 1 -> 2: Folded triangle -> pleat both side wings inward into an origami canopy diamond!
    const foldP = clamp(anim, 0, 1);
    const curl = Math.max(foldP, 0.09 + pulse * 0.05);

    // Base upright origami triangle
    ctx.save();
    ctx.shadowColor = 'rgba(42, 30, 18, 0.18)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = '#e9c055';
    ctx.strokeStyle = 'rgba(132, 92, 26, 0.55)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(0, -half * 0.92);
    ctx.lineTo(half * 1.15, half * 0.55);
    ctx.lineTo(-half * 1.15, half * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Left & Right side wing-pleats folding symmetrically inward toward center spine!
    for (const dir of [-1, 1]) {
      const hingeX = dir * half * 0.42;
      const tipX = lerp(dir * half * 1.15, dir * half * 0.08, curl);
      const tipY = lerp(half * 0.55, half * 0.36, curl);
      const lift = Math.sin(curl * Math.PI);

      ctx.fillStyle = `rgba(52, 36, 18, ${(0.15 * lift).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(0, -half * 0.92);
      ctx.lineTo(hingeX, half * 0.55);
      ctx.lineTo(tipX, tipY + lift * 12);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = curl > 0.5 ? '#f8eccb' : '#f3cf70';
      ctx.strokeStyle = 'rgba(132, 92, 26, 0.55)';
      ctx.beginPath();
      ctx.moveTo(0, -half * 0.92);
      ctx.lineTo(hingeX, half * 0.55);
      ctx.lineTo(tipX, tipY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Dashed pleat fold crease
      ctx.strokeStyle = '#233d5c';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(0, -half * 0.92);
      ctx.lineTo(hingeX, half * 0.55);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (foldP < 0.05) {
      ctx.fillStyle = '#233d5c';
      ctx.beginPath();
      ctx.arc(half * 1.05, half * 0.52, 6 + pulse * 2.5, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#faf4e8';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.restore();
    return {
      cornerPos: { x: cx + half * 1.05, y: cy + half * 0.52 },
      targetPos: { x: cx, y: cy + half * 0.3 },
      hint: 'Fold 2 / 3 · Pleat the side wings inward to rib the canopy'
    };
  }

  if (step === 2) {
    // Step 2 -> 3: Pleated closed umbrella bud -> pull & open the accordion canopy into full 3D origami umbrella!
    const openP = clamp(anim, 0, 1);
    const spread = lerp(0.32, 1.0, Math.max(openP, 0.06 + pulse * 0.04));
    drawFinishedOrigamiUmbrella(ctx, 0, 0, size, spread, openP);

    if (openP < 0.05) {
      // Glowing pull crease arrow upward/outward
      ctx.strokeStyle = '#233d5c';
      ctx.lineWidth = 1.3;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(-half * 0.42, half * 0.16);
      ctx.lineTo(-half * 0.98, half * 0.05);
      ctx.moveTo(half * 0.42, half * 0.16);
      ctx.lineTo(half * 0.98, half * 0.05);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#233d5c';
      ctx.beginPath();
      ctx.arc(half * 0.55, half * 0.12, 6 + pulse * 2.5, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#faf4e8';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.restore();
    return {
      cornerPos: { x: cx + half * 0.55, y: cy + half * 0.12 },
      targetPos: { x: cx + half * 0.95, y: cy },
      hint: 'Fold 3 / 3 · Pull the pleats wide to open the origami umbrella'
    };
  }

  // Step 3: Complete sculptural pleated 3D origami umbrella
  drawFinishedOrigamiUmbrella(ctx, 0, 0, size, 1.0, 1.0);
  ctx.restore();
  return { cornerPos: { x: cx, y: cy }, targetPos: { x: cx, y: cy }, hint: '' };
}

/** Shared helper: draws a sculptural 6-facet pleated 3D origami yellow umbrella */
export function drawFinishedOrigamiUmbrella(ctx, x, y, size, spread = 1, handleProg = 1) {
  const rX = size * 0.62 * spread;
  const topY = y - size * 0.36;
  const rimY = y + size * 0.08;

  ctx.save();
  ctx.translate(x, y);

  // Wooden bentwood J-handle emerging beneath canopy
  if (handleProg > 0.15) {
    const hLen = size * 0.48 * handleProg;
    ctx.strokeStyle = '#5a3d28';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, rimY - y - 6);
    ctx.lineTo(0, rimY - y + hLen);
    ctx.arc(8, rimY - y + hLen, 8, Math.PI, 0, true);
    ctx.stroke();
  }

  // Crisp 6-panel alternating mountain/valley origami canopy facets
  const facets = 6;
  const colors = ['#d6a435', '#f3ce6d', '#e5b84b', '#f8dc8c', '#e0b040', '#cf9c2e'];
  ctx.shadowColor = 'rgba(42, 30, 18, 0.22)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 5;

  for (let i = 0; i < facets; i++) {
    const u0 = -1 + (i / facets) * 2;
    const u1 = -1 + ((i + 1) / facets) * 2;
    const x0 = u0 * rX;
    const x1 = u1 * rX;
    const drop0 = Math.abs(u0) * size * 0.08 + (i % 2 === 0 ? 4 : -3);
    const drop1 = Math.abs(u1) * size * 0.08 + ((i + 1) % 2 === 0 ? 4 : -3);

    ctx.fillStyle = colors[i];
    ctx.strokeStyle = 'rgba(116, 80, 20, 0.58)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, topY - y);
    ctx.lineTo(x0, rimY - y + drop0);
    ctx.lineTo(x1, rimY - y + drop1);
    ctx.closePath();
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.stroke();
  }

  // Tiny brass ferrule tip on top
  ctx.fillStyle = '#233d5c';
  ctx.beginPath();
  ctx.arc(0, topY - y - 2, 3.2, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/**
 * STAGE 2B (Sofia): Interactive 3-Step 3D Origami Venetian Paper Swallow
 * step = 0..3; anim = 0..1 progress of current fold snapping shut!
 */
export function drawOrigamiSwallow(ctx, cx, cy, size, step, anim, t) {
  const half = size * 0.5;
  const pulse = 0.5 + 0.5 * Math.sin(t * 3.2);
  ctx.save();
  ctx.translate(cx, cy);

  if (step === 0) {
    // Step 0 -> 1: Square of Sofia's ochre-and-terracotta watercolor paper folding diagonally!
    const foldP = clamp(anim, 0, 1);
    const curl = Math.max(foldP, 0.08 + pulse * 0.05);

    ctx.save();
    ctx.shadowColor = 'rgba(42, 30, 18, 0.18)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;
    const wg = ctx.createLinearGradient(-half, -half, half, half);
    wg.addColorStop(0, '#f4dcc8');
    wg.addColorStop(0.55, '#dfa084');
    wg.addColorStop(1, '#c46c4e');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.moveTo(-half, -half);
    ctx.lineTo(half, -half);
    ctx.lineTo(half, half);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Delicate handwritten Venice osteria address peeking inside
    ctx.fillStyle = 'rgba(130, 52, 34, 0.65)';
    ctx.font = 'italic 500 12px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Osteria · 19:00', half * 0.34, -half * 0.32);

    // Lower-left triangle folding up over the diagonal crease
    const curTipX = lerp(-half, half, curl);
    const curTipY = lerp(half, -half, curl);
    const lift = Math.sin(curl * Math.PI);

    ctx.fillStyle = `rgba(52, 36, 18, ${(0.16 * lift).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(-half, -half);
    ctx.lineTo(half, half);
    ctx.lineTo(curTipX + lift * 12, curTipY + lift * 14);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = curl > 0.5 ? '#fcf3e6' : '#e3987c';
    ctx.strokeStyle = 'rgba(136, 60, 40, 0.55)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-half, -half);
    ctx.lineTo(half, half);
    ctx.lineTo(curTipX, curTipY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing diagonal fold crease
    ctx.strokeStyle = '#b4563d';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(-half, -half);
    ctx.lineTo(half, half);
    ctx.stroke();
    ctx.setLineDash([]);

    if (foldP < 0.05) {
      ctx.fillStyle = '#b4563d';
      ctx.beginPath();
      ctx.arc(curTipX, curTipY, 6 + pulse * 2.5, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#faf4e8';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.restore();
    return {
      cornerPos: { x: cx + curTipX, y: cy + curTipY },
      targetPos: { x: cx + half * 0.55, y: cy - half * 0.55 },
      hint: 'Fold 1 / 3 · Fold her watercolor sheet diagonally to seal the note inside'
    };
  }

  if (step === 1) {
    // Step 1 -> 2: Folded triangle -> fold back the sleek twin swallow wings!
    const foldP = clamp(anim, 0, 1);
    const curl = Math.max(foldP, 0.09 + pulse * 0.05);

    // Nose pointing right (+half, 0)
    ctx.save();
    ctx.shadowColor = 'rgba(42, 30, 18, 0.18)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = '#d9896c';
    ctx.strokeStyle = 'rgba(128, 52, 34, 0.55)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(half * 1.05, 0);
    ctx.lineTo(-half * 0.85, -half * 0.88);
    ctx.lineTo(-half * 0.85, half * 0.88);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Top & bottom swept swallow wings folding cleanly along the body fuselage
    for (const dir of [-1, 1]) {
      const tipY = lerp(dir * half * 0.88, dir * half * 0.14, curl);
      const lift = Math.sin(curl * Math.PI);

      ctx.fillStyle = `rgba(52, 36, 18, ${(0.14 * lift).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(half * 1.05, 0);
      ctx.lineTo(-half * 0.85, dir * half * 0.22);
      ctx.lineTo(-half * 0.55, tipY + lift * 10);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = curl > 0.5 ? '#faefe2' : '#c6674a';
      ctx.strokeStyle = 'rgba(128, 52, 34, 0.55)';
      ctx.beginPath();
      ctx.moveTo(half * 1.05, 0);
      ctx.lineTo(-half * 0.85, dir * half * 0.22);
      ctx.lineTo(-half * 0.65, tipY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#b4563d';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(half * 1.05, 0);
      ctx.lineTo(-half * 0.85, dir * half * 0.22);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (foldP < 0.05) {
      ctx.fillStyle = '#b4563d';
      ctx.beginPath();
      ctx.arc(-half * 0.65, -half * 0.78, 6 + pulse * 2.5, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#faf4e8';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.restore();
    return {
      cornerPos: { x: cx - half * 0.65, y: cy - half * 0.78 },
      targetPos: { x: cx - half * 0.4, y: cy },
      hint: 'Fold 2 / 3 · Crease the twin swept swallow wings along the spine'
    };
  }

  if (step === 2) {
    // Step 2 -> 3: Lift & spread the swallow wings so it catches the canal wind and launches!
    const liftP = clamp(anim, 0, 1);
    const wingLift = lerp(0.15, 1.0, Math.max(liftP, 0.08 + pulse * 0.05));
    drawFinishedOrigamiSwallow(ctx, 0, 0, size * 0.58, wingLift, 0);

    if (liftP < 0.05) {
      ctx.fillStyle = '#b4563d';
      ctx.beginPath();
      ctx.arc(-half * 0.3, -half * 0.34, 6 + pulse * 2.5, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#faf4e8';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.restore();
    return {
      cornerPos: { x: cx - half * 0.3, y: cy - half * 0.34 },
      targetPos: { x: cx + half * 0.3, y: cy - half * 0.5 },
      hint: 'Fold 3 / 3 · Lift the paper wings to launch her swallow across the canal'
    };
  }

  drawFinishedOrigamiSwallow(ctx, 0, 0, size * 0.58, 0.8 + Math.sin(t * 7) * 0.25, 0);
  ctx.restore();
  return { cornerPos: { x: cx, y: cy }, targetPos: { x: cx, y: cy }, hint: '' };
}

/** Shared sculptural 3D Venetian Origami Paper Swallow */
export function drawFinishedOrigamiSwallow(ctx, x, y, sc = 46, wingFlap = 0.8, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  const wY = sc * (0.45 + 0.55 * wingFlap);

  ctx.shadowColor = 'rgba(42, 30, 18, 0.2)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 5;

  // Back wing (darker terracotta watercolor underside)
  ctx.fillStyle = '#b85a3f';
  ctx.strokeStyle = '#7c3422';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(sc * 0.9, -sc * 0.05);
  ctx.lineTo(-sc * 0.35, -wY * 0.95);
  ctx.lineTo(-sc * 0.1, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Central folded paper fuselage + forked swallow tail
  ctx.fillStyle = '#f8ece0';
  ctx.beginPath();
  ctx.moveTo(sc * 1.05, 0);
  ctx.lineTo(-sc * 0.85, -sc * 0.22);
  ctx.lineTo(-sc * 0.5, 0);
  ctx.lineTo(-sc * 0.92, sc * 0.24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Front crisp sunlit wing facet
  ctx.fillStyle = '#df8d70';
  ctx.beginPath();
  ctx.moveTo(sc * 0.92, 0);
  ctx.lineTo(-sc * 0.45, -wY * 0.72);
  ctx.lineTo(-sc * 0.25, sc * 0.14);
  ctx.closePath();
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.stroke();

  // Gold crease spine
  ctx.strokeStyle = 'rgba(248, 224, 178, 0.7)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(sc * 0.92, 0);
  ctx.lineTo(-sc * 0.5, 0);
  ctx.stroke();

  ctx.restore();
}
