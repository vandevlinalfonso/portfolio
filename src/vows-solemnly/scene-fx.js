/**
 * High-Craft Cinematic VFX Helpers for No. 08 · Solemnly:
 * - keyBlackBackdropSprite: BFS border flood-fill alpha keyer (preserves interior dark shadows!)
 * - drawSwayingHouseBanner: Textured woven medieval Hogwarts House tapestry hanging in candlelight
 * - PensieveInkVortex: Live multi-filament liquid-silver & ink-in-water fluid curl simulation
 * - drawRoomEmblem: Subtle diegetic Room of Requirement shimmer mark with 7 pinhole relic pips
 */
import { HOUSE_PALETTES, drawHouseCrest } from './relics.js';

const TAU = Math.PI * 2;

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

/**
 * Flood-fill alpha keyer for studio artifacts shot on pure #000000.
 * Only keys pixels reachable from the outer image border so dark interior leather/silver crevices stay 100% opaque!
 */
export function keyBlackBackdropSprite(img, {
  maxDim = 640,
  threshold = 24,
  featherSpan = 30,
  bottomFadeFrac = 0.05 // softly ground bottom edge (e.g. stool legs or silver base)
} = {}) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return null;

  const sc = Math.min(1, maxDim / Math.max(iw, ih));
  const w = Math.max(1, Math.round(iw * sc));
  const h = Math.max(1, Math.round(ih * sc));

  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  const total = w * h;
  const exterior = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const lumaAt = (idx) => {
    const o = idx * 4;
    return Math.max(d[o], d[o + 1], d[o + 2]);
  };

  const tryPush = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const idx = y * w + x;
    if (exterior[idx]) return;
    if (lumaAt(idx) <= threshold) {
      exterior[idx] = 1;
      queue[tail++] = idx;
    }
  };

  // Seed flood-fill from all 4 outer perimeter borders
  for (let x = 0; x < w; x++) {
    tryPush(x, 0);
    tryPush(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    tryPush(0, y);
    tryPush(w - 1, y);
  }

  while (head < tail) {
    const cur = queue[head++];
    const cx = cur % w;
    const cy = (cur - cx) / w;
    tryPush(cx + 1, cy);
    tryPush(cx - 1, cy);
    tryPush(cx, cy + 1);
    tryPush(cx, cy - 1);
  }

  // Soft 2-ring anti-aliased edge feathering around exterior mask
  const nearExt = new Uint8Array(total);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (exterior[idx]) continue;
      if (exterior[idx - 1] || exterior[idx + 1] || exterior[idx - w] || exterior[idx + w]) {
        nearExt[idx] = 1;
      }
    }
  }
  // Second ring for ultra-smooth anti-aliased studio edges
  const nearExt2 = new Uint8Array(total);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (exterior[idx] || nearExt[idx]) continue;
      if (nearExt[idx - 1] || nearExt[idx + 1] || nearExt[idx - w] || nearExt[idx + w]) {
        nearExt2[idx] = 1;
      }
    }
  }

  const fadeStartY = Math.floor(h * (1 - bottomFadeFrac));

  for (let i = 0; i < total; i++) {
    const o = i * 4;
    if (exterior[i]) {
      d[o + 3] = 0;
    } else if (nearExt[i]) {
      const l = Math.max(d[o], d[o + 1], d[o + 2]);
      const a = clamp((l - threshold * 0.45) / featherSpan, 0, 1);
      d[o + 3] = Math.round(a * 220);
    } else if (nearExt2[i]) {
      const l = Math.max(d[o], d[o + 1], d[o + 2]);
      const a = clamp((l - threshold * 0.2) / (featherSpan * 0.8), 0.35, 1);
      d[o + 3] = Math.round(a * 255);
    }

    if (bottomFadeFrac > 0) {
      const py = (i - (i % w)) / w;
      if (py >= fadeStartY && d[o + 3] > 0) {
        const k = clamp((h - 1 - py) / Math.max(1, h - fadeStartY), 0, 1);
        d[o + 3] = Math.round(d[o + 3] * k);
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return c;
}

/**
 * Woven Candlelit Hogwarts House Velvet Tapestry Banner (Chapter IV Sorting Chamber!)
 */
export function drawSwayingHouseBanner(ctx, x, y, w, h, houseId, {
  t = 0,
  hovered = false,
  selected = false,
  dimmed = false
} = {}) {
  const pal = HOUSE_PALETTES[houseId] || HOUSE_PALETTES.gryffindor;
  const phase = houseId === 'gryffindor' ? 0 : houseId === 'ravenclaw' ? 1.4 : houseId === 'hufflepuff' ? 2.8 : 4.2;
  const sway = Math.sin(t * 1.4 + phase) * 5;
  const glowAmt = selected ? 1 : hovered ? 0.65 : 0;

  ctx.save();
  ctx.translate(x, y);
  if (dimmed) ctx.globalAlpha = 0.46;

  // Radiant torchlight bloom behind selected or hovered House banner!
  if (glowAmt > 0.05) {
    const g = ctx.createRadialGradient(0, h * 0.45, 8, 0, h * 0.45, Math.max(w, h) * 0.82);
    g.addColorStop(0, `${pal.accent}55`);
    g.addColorStop(0.5, `${pal.primary}44`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, h * 0.45, Math.max(w, h) * 0.82, 0, TAU); ctx.fill();
  }

  // Wrought-iron hanging crossbar & gold finials
  ctx.strokeStyle = selected || hovered ? '#efd082' : '#7b684d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-w * 0.58, 0);
  ctx.lineTo(w * 0.58, 0);
  ctx.stroke();
  ctx.fillStyle = selected || hovered ? '#f6da90' : '#9c845d';
  ctx.beginPath();
  ctx.arc(-w * 0.58, 0, 4, 0, TAU);
  ctx.arc(w * 0.58, 0, 4, 0, TAU);
  ctx.fill();

  // Gently waving swallowtail heavy velvet tapestry cloth
  const buildClothPath = () => {
    ctx.beginPath();
    ctx.moveTo(-w * 0.5, 2);
    ctx.lineTo(w * 0.5, 2);
    ctx.quadraticCurveTo(w * 0.5 + sway * 0.5, h * 0.48, w * 0.5 + sway, h * 0.82);
    ctx.lineTo(sway * 1.05, h);
    ctx.lineTo(-w * 0.5 + sway, h * 0.82);
    ctx.quadraticCurveTo(-w * 0.5 + sway * 0.5, h * 0.48, -w * 0.5, 2);
    ctx.closePath();
  };

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;

  const vg = ctx.createLinearGradient(-w * 0.5, 0, w * 0.5, h);
  vg.addColorStop(0, pal.primary);
  vg.addColorStop(0.55, pal.ink);
  vg.addColorStop(1, '#120d0e');
  ctx.fillStyle = vg;
  buildClothPath();
  ctx.fill();
  ctx.shadowColor = 'transparent';

  // Subtle vertical velvet drapery folds & accent house stripes
  ctx.clip();
  ctx.fillStyle = pal.accent;
  ctx.globalAlpha = selected ? 0.24 : 0.14;
  ctx.fillRect(-w * 0.36 + sway * 0.3, 0, w * 0.08, h);
  ctx.fillRect(w * 0.28 + sway * 0.3, 0, w * 0.08, h);

  // Soft candlelit specular sheen down the center ridge
  const sheen = ctx.createLinearGradient(-w * 0.5, 0, w * 0.5, 0);
  sheen.addColorStop(0, 'rgba(0,0,0,0.34)');
  sheen.addColorStop(0.42, 'rgba(255,244,214,0.12)');
  sheen.addColorStop(0.65, 'rgba(0,0,0,0.08)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.38)');
  ctx.globalAlpha = 1;
  ctx.fillStyle = sheen;
  ctx.fillRect(-w, 0, w * 2, h);
  ctx.restore();

  // Embroidered gold border braid around banner edge
  buildClothPath();
  ctx.strokeStyle = selected ? '#ffe69e' : hovered ? pal.accent : 'rgba(226, 192, 122, 0.42)';
  ctx.lineWidth = selected ? 2 : 1.2;
  ctx.stroke();

  // Heraldic House Shield Crest centered on cloth
  drawHouseCrest(ctx, sway * 0.45, h * 0.42, houseId, clamp(w / 62, 0.75, 1.35));

  // Subtle embroidered House name underneath crest
  ctx.fillStyle = selected || hovered ? '#fff6df' : 'rgba(248, 236, 206, 0.74)';
  ctx.font = `600 ${w < 68 ? 7.5 : 8.5}px "Space Grotesk", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(houseId.toUpperCase(), sway * 0.6, h * 0.72);

  ctx.restore();
}

/**
 * Live Multi-Filament Liquid-Silver & Ink-In-Water Pensieve Fluid Swirl Simulator!
 * Spirals delicate silvery-ink strands organically across the Pensieve water surface
 * and blooms outward in billowing ink-clouds when switching 35mm memories or moving the wand!
 */
export class PensieveInkVortex {
  constructor(count = 46) {
    this.strands = Array.from({ length: count }, (_, i) => ({
      angle: (i / count) * TAU + (i % 5) * 0.14,
      rFrac: 0.24 + ((i * 37) % 100) * 0.0072,
      speed: 0.26 + (i % 7) * 0.055,
      width: 1.4 + (i % 4) * 1.15,
      len: 0.55 + (i % 5) * 0.24,
      inkTint: i % 3 === 0 ? 'dark' : i % 3 === 1 ? 'silver' : 'mist',
      wobble: i * 1.37
    }));
    this.blooms = [];
  }

  triggerMemoryBloom() {
    for (let i = 0; i < 14; i++) {
      this.blooms.push({
        angle: (i / 14) * TAU + Math.random() * 0.35,
        rFrac: 0.12 + Math.random() * 0.18,
        vr: 0.42 + Math.random() * 0.36,
        alpha: 0.85,
        size: 16 + Math.random() * 24,
        dark: i % 2 === 0
      });
    }
  }

  update(dt) {
    for (const s of this.strands) {
      s.angle += dt * s.speed;
    }
    for (let i = this.blooms.length - 1; i >= 0; i--) {
      const b = this.blooms[i];
      b.rFrac += dt * b.vr;
      b.angle += dt * 0.65;
      b.alpha -= dt * 0.72;
      if (b.alpha <= 0) this.blooms.splice(i, 1);
    }
  }

  render(ctx, cx, cy, basinR, t, pointer, cloakActive = false) {
    ctx.save();
    // Pointer eddy perturbation when hovering over the swirling Pensieve water!
    const dx = pointer.active ? (pointer.x - cx) : 0;
    const dy = pointer.active ? (pointer.y - cy) : 0;
    const pDist = Math.hypot(dx, dy);
    const inBasin = pointer.active && pDist < basinR;

    // 1. Billowing ink-in-water transition smoke blooms when dipping a new memory!
    for (const b of this.blooms) {
      const bx = cx + Math.cos(b.angle) * (basinR * b.rFrac);
      const by = cy + Math.sin(b.angle) * (basinR * b.rFrac);
      const rad = b.size * (1 + b.rFrac * 1.1);
      const g = ctx.createRadialGradient(bx, by, 2, bx, by, rad);
      if (b.dark) {
        g.addColorStop(0, `rgba(14, 22, 38, ${(b.alpha * 0.72).toFixed(2)})`);
        g.addColorStop(1, 'rgba(14, 22, 38, 0)');
      } else {
        g.addColorStop(0, `rgba(222, 240, 255, ${(b.alpha * 0.68).toFixed(2)})`);
        g.addColorStop(1, 'rgba(200, 228, 255, 0)');
      }
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(bx, by, rad, 0, TAU); ctx.fill();
    }

    // 2. Swirling liquid-mercury & indigo-ink memory filaments spiraling organically along the basin rim!
    ctx.lineCap = 'round';
    for (const s of this.strands) {
      // Keep central portrait clarity while rim & mid-liquid swirl dramatically with ink strands
      const edgeWeight = clamp((s.rFrac - 0.34) / 0.66, 0, 1);
      const alpha = (0.14 + edgeWeight * 0.44) * (cloakActive ? 0.6 : 1);
      if (alpha <= 0.02) continue;

      const pts = 7;
      ctx.beginPath();
      for (let k = 0; k <= pts; k++) {
        const u = k / pts;
        const ang = s.angle + u * s.len;
        const rMod = Math.sin(t * 1.4 + s.wobble + u * 3.2) * 0.055;
        let px = cx + Math.cos(ang) * basinR * (s.rFrac + rMod - u * 0.06);
        let py = cy + Math.sin(ang) * basinR * (s.rFrac + rMod - u * 0.06);

        // Tangential wand-stirring ink eddy!
        if (inBasin) {
          const pd = Math.hypot(px - pointer.x, py - pointer.y);
          if (pd < 88 && pd > 1) {
            const f = (1 - pd / 88) * 18;
            px += (-(py - pointer.y) / pd) * f;
            py += ((px - pointer.x) / pd) * f;
          }
        }
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }

      if (s.inkTint === 'dark') {
        ctx.strokeStyle = `rgba(12, 18, 32, ${(alpha * 0.82).toFixed(2)})`;
        ctx.lineWidth = s.width * 1.8;
      } else if (s.inkTint === 'silver') {
        ctx.strokeStyle = `rgba(226, 242, 255, ${(alpha * 0.72).toFixed(2)})`;
        ctx.lineWidth = s.width;
      } else {
        ctx.strokeStyle = `rgba(154, 198, 244, ${(alpha * 0.54).toFixed(2)})`;
        ctx.lineWidth = s.width * 1.35;
      }
      ctx.stroke();
    }

    ctx.restore();
  }
}

/**
 * Subtle Diegetic Room of Requirement Shimmer Mark (replaces loud "ROOM (7/7)" top-bar HUD!)
 * Shows a quiet engraved golden diamond + 7 tiny orbiting pinhole dots indicating found Horcruxes.
 */
export function drawRoomEmblem(ctx, x, y, {
  foundCount = 0,
  total = 7,
  hovered = false,
  lightParchment = false,
  t = 0
} = {}) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
  ctx.save();
  ctx.translate(x, y);

  // Subtle warm shimmer halo
  const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, hovered ? 36 : 24);
  halo.addColorStop(0, lightParchment
    ? `rgba(138, 38, 42, ${(hovered ? 0.28 : 0.1 + pulse * 0.08).toFixed(2)})`
    : `rgba(244, 212, 134, ${(hovered ? 0.36 : 0.12 + pulse * 0.08).toFixed(2)})`);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(0, 0, hovered ? 36 : 24, 0, TAU); ctx.fill();

  // Engraved diamond door seal
  const stroke = lightParchment
    ? (hovered ? '#6e1924' : 'rgba(84, 46, 26, 0.65)')
    : (hovered ? '#ffe69c' : 'rgba(232, 196, 118, 0.55)');
  ctx.strokeStyle = stroke;
  ctx.lineWidth = hovered ? 1.5 : 1.1;
  ctx.beginPath();
  ctx.moveTo(0, -11); ctx.lineTo(11, 0); ctx.lineTo(0, 11); ctx.lineTo(-11, 0);
  ctx.closePath();
  ctx.stroke();

  // Inner vanishing keyhole glint
  ctx.fillStyle = stroke;
  ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, TAU); ctx.fill();

  // Seven whisper-tiny pinhole pips orbiting around the diamond!
  for (let i = 0; i < total; i++) {
    const a = (i / total) * TAU - Math.PI * 0.5;
    const px = Math.cos(a) * 18;
    const py = Math.sin(a) * 18;
    const lit = i < foundCount;
    ctx.fillStyle = lit
      ? (lightParchment ? '#8c1d28' : '#ffe494')
      : (lightParchment ? 'rgba(84, 46, 26, 0.26)' : 'rgba(232, 206, 152, 0.24)');
    ctx.beginPath(); ctx.arc(px, py, lit ? 2.1 : 1.3, 0, TAU); ctx.fill();
  }

  if (hovered) {
    ctx.fillStyle = lightParchment ? '#3a2014' : '#fbf2de';
    ctx.font = 'italic 500 12.5px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Room of Requirement · ${foundCount}/${total}`, -26, 0.5);
  }
  ctx.restore();
}
