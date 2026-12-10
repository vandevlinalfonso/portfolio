/**
 * Plate VI Finale: The Backlit Studio Light-Table & Archival Keepsake Window for No. 06 · Verso
 * 100% Unified With Plates I–V (Zero cartoon green vector dome, Zero jarring theme break!):
 * - Deep Conservatory Pine studio frame housing a softly glowing frosted-glass morning light-table.
 * - Centerpiece: Their real 35mm Palm House Conservatory photograph (`story-conservatory.jpg`)
 *   mounted on an illuminated archival cotton-rag keepsake plate honoring both families.
 * - Surrounding Light-Table Wings: Every guest RSVP rests as a real translucent cotton-vellum
 *   pressed-botanical keepsake card — hovering shines morning light right up through the paper fibers
 *   so their hidden Verso blessing glows subtly through!
 */
import { drawBacklitSpecimen } from './botanicals.js';
import { drawPhotoCover, wrapText } from './broadsheet.js';

const TAU = Math.PI * 2;

export function computeBloomLayout(w, h, blooms) {
  const mobile = w < 780;
  const positions = [];
  const list = Array.isArray(blooms) ? blooms : [];

  if (mobile) {
    // Lower light-table tray beneath the centerpiece keepsake plate
    const cols = Math.min(4, Math.max(3, Math.floor((w - 28) / 86)));
    const startY = Math.max(h * 0.62, 430);
    const availH = Math.max(150, h - startY - 68);
    list.slice(0, 8).forEach((b, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cellW = (w - 28) / cols;
      const seed = hashStr(b.id || b.name);
      positions.push({
        bloom: b,
        x: 14 + (col + 0.5) * cellW + ((seed % 7) - 3),
        y: startY + 26 + row * Math.min(96, availH * 0.52) + (((seed >> 2) % 7) - 3),
        scale: 0.72,
        rot: (((seed % 9) - 4) * 0.022),
        phase: (seed % 628) * 0.01
      });
    });
    return positions;
  }

  // Desktop: Balanced left & right wings of the backlit studio light-table, flanking the centerpiece plate cleanly!
  const plateW = Math.min(350, w * 0.28);
  const leftBay = { x0: 76, x1: w * 0.5 - plateW * 0.5 - 24 };
  const rightBay = { x0: w * 0.5 + plateW * 0.5 + 24, x1: w - 42 };
  const topY = Math.max(122, h * 0.19);
  const botY = h - 122;

  list.slice(0, 12).forEach((b, i) => {
    const isLeft = i % 2 === 0;
    const bayIdx = Math.floor(i / 2);
    const bay = isLeft ? leftBay : rightBay;
    const bayW = Math.max(110, bay.x1 - bay.x0);
    const cols = bayW >= 225 ? 2 : 1;
    const col = bayIdx % cols;
    const row = Math.floor(bayIdx / cols);
    const seed = hashStr(b.id || b.name);

    const x = bay.x0 + ((col + 0.5) / cols) * bayW + ((seed % 15) - 7);
    const rowSpacing = Math.min(148, (botY - topY) / 3);
    const y = topY + row * rowSpacing + (col % 2 === 1 ? 26 : 0) + (((seed >> 3) % 13) - 6);

    positions.push({
      bloom: b,
      x: Math.max(96, Math.min(w - 64, x)),
      y: Math.max(118, Math.min(botY, y)),
      scale: bayW >= 225 ? 0.96 : 0.86,
      rot: (((seed % 11) - 5) * 0.022),
      phase: (seed % 628) * 0.01
    });
  });

  return positions;
}

export function drawConservatoryFinale(ctx, w, h, {
  cfg,
  images = {},
  bloomPositions = [],
  hoveredId = null,
  panX = 0,
  t = 0,
  reduced = false,
  pointer = { x: 0, y: 0 }
} = {}) {
  const mobile = w < 780;
  const cx = w * 0.5 + panX * 0.16;

  // 1. Deep Dark Conservatory Pine Studio Table Surround (exact same world as Plates I–V!)
  const desk = ctx.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
  desk.addColorStop(0, '#182522');
  desk.addColorStop(0.68, '#101a18');
  desk.addColorStop(1, '#09100e');
  ctx.fillStyle = desk;
  ctx.fillRect(0, 0, w, h);

  // 2. Inset Frosted-Glass Backlit Studio Light-Table Surface (leaves clean dark pine borders top, bottom, and spine!)
  const padL = mobile ? 14 : 62;
  const padR = mobile ? 14 : 28;
  const padT = 52;
  const padB = 56;
  const tx = padL;
  const ty = padT;
  const tw = w - padL - padR;
  const th = h - padT - padB;

  ctx.save();
  // Recessed dark brass light-table housing bezel
  ctx.shadowColor = 'rgba(0, 0, 0, 0.52)';
  ctx.shadowBlur = 28;
  ctx.fillStyle = '#15221f';
  ctx.fillRect(tx - 2, ty - 2, tw + 4, th + 4);
  ctx.shadowColor = 'transparent';

  // Softly glowing backlit frosted glass surface (warm morning honey center fading into quiet botanical slate edges!)
  const tableGlow = ctx.createRadialGradient(
    cx,
    ty + th * 0.45,
    30,
    cx,
    ty + th * 0.5,
    Math.max(tw, th) * 0.68
  );
  tableGlow.addColorStop(0, 'rgba(248, 224, 168, 0.28)');
  tableGlow.addColorStop(0.45, 'rgba(132, 152, 134, 0.16)');
  tableGlow.addColorStop(1, 'rgba(20, 34, 30, 0.92)');
  ctx.fillStyle = '#1a2a26';
  ctx.fillRect(tx, ty, tw, th);
  ctx.fillStyle = tableGlow;
  ctx.fillRect(tx, ty, tw, th);

  // Subtle architectural light-table calibration grid lines (delicate 1px photographer's glass grid)
  ctx.strokeStyle = 'rgba(244, 228, 192, 0.065)';
  ctx.lineWidth = 0.8;
  const step = 48;
  for (let gx = tx + step; gx < tx + tw; gx += step) {
    ctx.beginPath(); ctx.moveTo(gx, ty); ctx.lineTo(gx, ty + th); ctx.stroke();
  }
  for (let gy = ty + step; gy < ty + th; gy += step) {
    ctx.beginPath(); ctx.moveTo(tx, gy); ctx.lineTo(tx + tw, gy); ctx.stroke();
  }

  // Fine antique brass bezel line around the frosted light-table
  ctx.strokeStyle = 'rgba(223, 184, 106, 0.34)';
  ctx.lineWidth = 1;
  ctx.strokeRect(tx, ty, tw, th);

  // Delicate top light-table engraving ticks
  ctx.fillStyle = 'rgba(244, 228, 192, 0.46)';
  ctx.font = '500 8px "Space Grotesk", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('BACKLIT KEEPSAKE TABLE  ·  THE PALM HOUSE, EDINBURGH', tx + 14, ty + 10);
  ctx.textAlign = 'right';
  ctx.fillText(`${bloomPositions.length} PRESSED VELLUM WISHES  ·  HOVER TO BACKLIGHT · CLICK TO READ`, tx + tw - 14, ty + 10);
  ctx.restore();

  // 3. CENTERPIECE: Illuminated Archival Cotton-Rag Wedding Keepsake Plate with Real Palm House 35mm Photo!
  const pw = mobile ? Math.min(tw - 24, 330) : Math.min(346, tw * 0.3);
  const ph = mobile ? Math.min(340, th * 0.56) : Math.min(486, th - 64);
  const px = Math.round(cx - pw * 0.5);
  const py = mobile ? ty + 32 : Math.round(ty + (th - ph) * 0.52);

  ctx.save();
  // Warm golden backlight halo streaming around the centerpiece rag plate
  const cGlow = ctx.createRadialGradient(cx, py + ph * 0.46, pw * 0.2, cx, py + ph * 0.48, Math.max(pw, ph) * 0.72);
  cGlow.addColorStop(0, 'rgba(255, 238, 184, 0.32)');
  cGlow.addColorStop(1, 'rgba(255, 238, 184, 0)');
  ctx.fillStyle = cGlow;
  ctx.beginPath();
  ctx.arc(cx, py + ph * 0.48, Math.max(pw, ph) * 0.72, 0, TAU);
  ctx.fill();

  // Rag cotton card stock matching Plates I–V!
  ctx.shadowColor = 'rgba(4, 10, 8, 0.48)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 12;
  const rag = ctx.createLinearGradient(px, py, px, py + ph);
  rag.addColorStop(0, '#faf5e8');
  rag.addColorStop(0.55, '#f2ead9');
  rag.addColorStop(1, '#e8dec9');
  ctx.fillStyle = rag;
  ctx.fillRect(px, py, pw, ph);
  ctx.shadowColor = 'transparent';

  ctx.strokeStyle = 'rgba(26, 44, 38, 0.24)';
  ctx.lineWidth = 0.9;
  ctx.strokeRect(px + 8, py + 8, pw - 16, ph - 16);

  // Real glowing 35mm Conservatory Couple Photograph mounted in the upper half of the centerpiece plate!
  const imgPad = 16;
  const photoW = pw - imgPad * 2;
  const photoH = Math.round(ph * (mobile ? 0.36 : 0.42));
  const photoImg = images['./photos/story-conservatory.jpg'];
  drawPhotoCover(ctx, photoImg, px + imgPad, py + imgPad, photoW, photoH, { mono: false, focusY: 0.34 });
  ctx.strokeStyle = 'rgba(26, 44, 38, 0.26)';
  ctx.lineWidth = 0.8;
  ctx.strokeRect(px + imgPad, py + imgPad, photoW, photoH);

  // Formal printed ceremony calligraphy & both families' names cleanly below the photograph!
  let tyCur = py + imgPad + photoH + (mobile ? 12 : 18);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  ctx.fillStyle = '#8b6828';
  ctx.font = '500 8px "Space Grotesk", sans-serif';
  ctx.fillText('TOGETHER WITH THEIR FAMILIES', cx, tyCur);
  tyCur += mobile ? 13 : 16;

  ctx.fillStyle = '#3c4b45';
  ctx.font = `italic 400 ${mobile ? 11.5 : 13}px "Cormorant Garamond", Georgia, serif`;
  const bLines = wrapText(ctx, cfg.couple.blessing, pw - 42, 2);
  bLines.forEach((ln, li) => ctx.fillText(ln, cx, tyCur + li * (mobile ? 14 : 15.5)));
  tyCur += bLines.length * (mobile ? 14 : 15.5) + (mobile ? 6 : 10);

  ctx.fillStyle = '#15221e';
  ctx.font = `italic 500 ${mobile ? 30 : 38}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(`${cfg.couple.groom.name} & ${cfg.couple.bride.name}`, cx, tyCur);
  tyCur += mobile ? 34 : 44;

  ctx.fillStyle = '#1f4238';
  ctx.font = `500 ${mobile ? 8.8 : 9.6}px "Space Grotesk", sans-serif`;
  ctx.fillText(cfg.dateDisplay.toUpperCase(), cx, tyCur);
  tyCur += mobile ? 13 : 16;

  ctx.fillStyle = '#43544e';
  ctx.font = `italic 400 ${mobile ? 13 : 15}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(`${cfg.venue.name} · Edinburgh`, cx, tyCur);
  tyCur += mobile ? 20 : 26;

  // Printed hairline editorial button right on the cotton centerpiece plate
  const dayRect = { x: cx - 86, y: tyCur, w: 172, h: 28 };
  const dayHov =
    pointer.x >= dayRect.x && pointer.x <= dayRect.x + dayRect.w &&
    pointer.y >= dayRect.y && pointer.y <= dayRect.y + dayRect.h;

  ctx.fillStyle = dayHov ? '#16241f' : 'transparent';
  ctx.strokeStyle = '#16241f';
  ctx.lineWidth = 0.9;
  ctx.fillRect(dayRect.x, dayRect.y, dayRect.w, dayRect.h);
  ctx.strokeRect(dayRect.x, dayRect.y, dayRect.w, dayRect.h);

  ctx.fillStyle = dayHov ? '#faf5e8' : '#16241f';
  ctx.textBaseline = 'middle';
  ctx.font = '500 9.5px "Space Grotesk", sans-serif';
  ctx.fillText('THE DAY & SCHEDULE  →', cx, dayRect.y + dayRect.h * 0.5 + 0.5);
  ctx.restore();

  // 4. GUEST TRANSLUCENT VELLUM BOTANICAL KEEPSAKE CARDS LAID ACROSS THE LIGHT-TABLE WINGS!
  let hoveredPos = null;
  for (const pos of bloomPositions) {
    const bx = pos.x + panX * 0.14;
    const by = pos.y;
    const isHov = pos.bloom.id === hoveredId;
    if (isHov) {
      hoveredPos = { ...pos, drawX: bx, drawY: by };
      continue;
    }

    drawBacklitSpecimen(ctx, bx, by, {
      flower: pos.bloom.flower,
      tint: pos.bloom.tint,
      scale: pos.scale,
      rotation: pos.rot,
      hovered: false,
      mine: Boolean(pos.bloom.mine),
      name: pos.bloom.name,
      city: pos.bloom.city,
      message: pos.bloom.message
    });
  }

  // Draw hovered vellum keepsake card on top — backlit warm honey with its Verso message glowing through!
  if (hoveredPos) {
    drawBacklitSpecimen(ctx, hoveredPos.drawX, hoveredPos.drawY, {
      flower: hoveredPos.bloom.flower,
      tint: hoveredPos.bloom.tint,
      scale: hoveredPos.scale,
      rotation: hoveredPos.rot,
      hovered: true,
      mine: Boolean(hoveredPos.bloom.mine),
      name: hoveredPos.bloom.name,
      city: hoveredPos.bloom.city,
      message: hoveredPos.bloom.message
    });

    // Clean editorial archival tooltip tag
    const tag = `Click to read ${hoveredPos.bloom.name}’s note`;
    ctx.font = '400 10px "Space Grotesk", sans-serif';
    const tagW = ctx.measureText(tag).width + 20;
    const tagX = Math.max(tx + 8, Math.min(tx + tw - tagW - 8, hoveredPos.drawX - tagW * 0.5));
    const tagY = Math.min(ty + th - 28, hoveredPos.drawY + 62 * hoveredPos.scale);
    ctx.fillStyle = 'rgba(14, 24, 22, 0.92)';
    ctx.strokeStyle = 'rgba(223, 184, 106, 0.52)';
    ctx.lineWidth = 0.85;
    ctx.fillRect(tagX, tagY, tagW, 22);
    ctx.strokeRect(tagX, tagY, tagW, 22);
    ctx.fillStyle = '#fff9ec';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tag, tagX + tagW * 0.5, tagY + 11.5);
  }

  return { dayRect };
}

function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}
