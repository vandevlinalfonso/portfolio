/**
 * 5-Plate Two-Sided Translucent Archival Print Renderer for No. 06 · Verso
 * 100% Unified Physical Medium (Zero brochure HTML, Zero Kimi no Na wa IP overlap):
 *   Plate 0 (Cover)    — Engraved Victorian Palm House half-arches -> fuse into complete dome + hands touching
 *   Plate 1 (Before)   — Real 35mm solo portraits + parents' lineages (Recto: Kenji left; Verso: Freya left -> mirrors right!)
 *   Plate 2 (Story)    — Parallel Tue/Thu timeline + rain photo -> backlit overlaps onto Oct 14 hillside reunion photo!
 *   Plate 3 (Gallery)  — Future-proof translucent 35mm Contact Sheet (6 frames/sheet, multi-sheet for 8, 12, 24+ photos!)
 *   Plate 4 (Ceremony) — Conservatory proposal photo + both families' blessings + full evening schedule & attire!
 */
const TAU = Math.PI * 2;

export function wrapText(ctx, text, maxW, maxLines = 4) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxW && cur) {
      lines.push(cur);
      cur = w;
      if (lines.length >= maxLines) break;
    } else {
      cur = test;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  return lines;
}

export function getBroadsheetMetrics(w, h) {
  const padX = Math.max(14, Math.round(w * 0.042));
  const artY = Math.max(24, Math.round(h * 0.044));
  const artW = w - padX * 2;
  const artH = Math.round(h * 0.67);
  const footY = artY + artH + 10;
  const footH = Math.max(88, h - footY - 14);
  return { padX, artX: padX, artY, artW, artH, footY, footH };
}

/** Cover-crop drawImage helper so real 35mm photos fit crisp print frames without stretching */
export function drawPhotoCover(ctx, img, x, y, w, h, { mono = false, focusY = 0.35 } = {}) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  if (img && img.complete && img.naturalWidth > 0) {
    const ir = img.naturalWidth / img.naturalHeight;
    const tr = w / h;
    let dw = w, dh = h, dx = x, dy = y;
    if (ir > tr) {
      dh = h;
      dw = h * ir;
      dx = x - (dw - w) * 0.5;
    } else {
      dw = w;
      dh = w / ir;
      dy = y - (dh - h) * focusY;
    }
    ctx.filter = mono
      ? 'grayscale(0.78) contrast(1.06) sepia(0.14) brightness(0.95)'
      : 'saturate(1.05) contrast(1.02) brightness(1.02)';
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.filter = 'none';
  } else {
    ctx.fillStyle = '#253933';
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}

/** Archival cotton-rag broadsheet base + subtle folio masthead */
function drawCottonBase(ctx, w, h, side, plateLabel) {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#f3efe6');
  bg.addColorStop(0.55, '#ece6d9');
  bg.addColorStop(1, '#e3dccb');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(34, 52, 44, 0.026)';
  for (let i = 0; i < 140; i++) {
    const sx = ((i * 97.3 + (side === 'back' ? 17 : 0)) % 1) * w;
    const sy = ((i * 53.7 + (side === 'back' ? 29 : 0)) % 1) * h;
    ctx.fillRect(sx, sy, 1.3, 1.3);
  }

  const m = getBroadsheetMetrics(w, h);
  ctx.save();
  ctx.fillStyle = 'rgba(26, 44, 38, 0.6)';
  ctx.font = '500 7.8px "Space Grotesk", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(
    `${plateLabel}  ·  ${side === 'front' ? 'RECTO' : 'VERSO'}`,
    m.padX,
    m.artY * 0.52
  );
  ctx.textAlign = 'right';
  ctx.fillText('THE VERSO EDITION · EDINBURGH', w - m.padX, m.artY * 0.52);

  ctx.strokeStyle = 'rgba(26, 44, 38, 0.26)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(m.padX, m.artY - 3);
  ctx.lineTo(w - m.padX, m.artY - 3);
  ctx.stroke();
  ctx.restore();
}

function drawNewspaperFoldCrease(ctx, w, h) {
  const cy = Math.round(h * 0.5);
  ctx.save();
  const g = ctx.createLinearGradient(0, cy - 7, 0, cy + 7);
  g.addColorStop(0, 'rgba(18, 28, 24, 0)');
  g.addColorStop(0.46, 'rgba(18, 28, 24, 0.07)');
  g.addColorStop(0.52, 'rgba(255, 252, 244, 0.18)');
  g.addColorStop(1, 'rgba(18, 28, 24, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, cy - 7, w, 14);
  ctx.restore();
}

/* ============================================================================
 * PLATE 0 — COVER: Victorian Glasshouse Half-Arch Engravings (Fusing Into Full Dome!)
 * ============================================================================ */

export function drawCoverArtwork(ctx, m, { side = 'front', backlit = false } = {}) {
  const { artX: x, artY: y, artW: w, artH: h } = m;
  const isFront = side === 'front';

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  const sky = ctx.createLinearGradient(x, y, x, y + h);
  if (backlit) {
    sky.addColorStop(0, '#1f3b35');
    sky.addColorStop(0.36, '#396256');
    sky.addColorStop(0.7, '#99a888');
    sky.addColorStop(0.9, '#ecd093');
    sky.addColorStop(1, '#fff1c8');
  } else {
    sky.addColorStop(0, '#182b27');
    sky.addColorStop(0.38, '#28453e');
    sky.addColorStop(0.74, '#567367');
    sky.addColorStop(0.92, '#b9ba9f');
    sky.addColorStop(1, '#ddd7c2');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);

  const shaftAlpha = backlit ? 0.24 : 0.1;
  const shaft = ctx.createLinearGradient(x + w * 0.08, y, x + w * 0.52, y + h * 0.85);
  shaft.addColorStop(0, `rgba(255, 245, 210, ${shaftAlpha})`);
  shaft.addColorStop(0.7, `rgba(255, 232, 178, ${(shaftAlpha * 0.35).toFixed(2)})`);
  shaft.addColorStop(1, 'rgba(255, 232, 178, 0)');
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.04, y);
  ctx.lineTo(x + w * 0.44, y);
  ctx.lineTo(x + w * 0.56, y + h * 0.9);
  ctx.lineTo(x + w * 0.22, y + h * 0.9);
  ctx.closePath();
  ctx.fill();

  const cx = x + w * 0.5;
  const archR = w * 0.4;
  const archSpringY = y + h * 0.42;
  const terraceY = y + h * 0.905;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w * 0.503, h);
  ctx.clip();

  ctx.strokeStyle = backlit ? 'rgba(255, 244, 210, 0.78)' : 'rgba(232, 224, 204, 0.52)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - archR, terraceY);
  ctx.lineTo(cx - archR, archSpringY);
  ctx.arc(cx, archSpringY, archR, Math.PI, Math.PI * 1.5);
  ctx.stroke();

  ctx.strokeStyle = backlit ? 'rgba(255, 240, 200, 0.48)' : 'rgba(220, 214, 196, 0.32)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(cx - archR + 10, terraceY);
  ctx.lineTo(cx - archR + 10, archSpringY);
  ctx.arc(cx, archSpringY, archR - 10, Math.PI, Math.PI * 1.5);
  ctx.stroke();

  for (let k = 1; k <= 4; k++) {
    const a = Math.PI + (k / 5) * (Math.PI * 0.5);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (archR * 0.36), archSpringY + Math.sin(a) * (archR * 0.36));
    ctx.lineTo(cx + Math.cos(a) * archR, archSpringY + Math.sin(a) * archR);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(cx, archSpringY, archR * 0.36, Math.PI, Math.PI * 1.5);
  ctx.stroke();

  ctx.strokeStyle = backlit ? 'rgba(255, 240, 204, 0.28)' : 'rgba(214, 210, 194, 0.2)';
  ctx.lineWidth = 0.75;
  for (const frac of [0.54, 0.67, 0.8]) {
    ctx.beginPath();
    ctx.moveTo(x, y + h * frac);
    ctx.lineTo(cx - archR, y + h * frac);
    ctx.stroke();
  }
  ctx.restore();

  drawArchBotanicals(ctx, x, y, w, h, cx - archR, archSpringY, archR, isFront, backlit);

  const keyY = archSpringY - archR;
  const kg = ctx.createRadialGradient(cx, keyY, 1, cx, keyY, backlit ? 28 : 16);
  kg.addColorStop(0, 'rgba(255, 252, 236, 0.92)');
  kg.addColorStop(0.5, 'rgba(244, 208, 134, 0.38)');
  kg.addColorStop(1, 'rgba(244, 208, 134, 0)');
  ctx.fillStyle = kg;
  ctx.beginPath();
  ctx.arc(cx, keyY, backlit ? 28 : 16, 0, TAU);
  ctx.fill();

  ctx.strokeStyle = backlit ? 'rgba(255, 248, 224, 0.88)' : 'rgba(232, 224, 204, 0.56)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx, keyY - 7); ctx.lineTo(cx + 5, keyY); ctx.lineTo(cx, keyY + 7); ctx.lineTo(cx - 5, keyY);
  ctx.closePath();
  ctx.stroke();

  const pool = ctx.createRadialGradient(cx, terraceY - 22, 4, cx, terraceY - 12, w * (backlit ? 0.36 : 0.22));
  pool.addColorStop(0, backlit ? 'rgba(255, 250, 226, 0.85)' : 'rgba(255, 244, 212, 0.42)');
  pool.addColorStop(0.5, backlit ? 'rgba(242, 200, 124, 0.36)' : 'rgba(232, 198, 134, 0.14)');
  pool.addColorStop(1, 'rgba(242, 200, 124, 0)');
  ctx.fillStyle = pool;
  ctx.beginPath();
  ctx.arc(cx, terraceY - 16, w * (backlit ? 0.36 : 0.22), 0, TAU);
  ctx.fill();

  ctx.fillStyle = backlit ? '#13221e' : '#1b2c27';
  ctx.fillRect(x, terraceY, w, h - (terraceY - y));
  ctx.strokeStyle = 'rgba(244, 224, 178, 0.45)';
  ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.moveTo(x, terraceY); ctx.lineTo(x + w, terraceY); ctx.stroke();

  if (isFront) drawGroomSilhouette(ctx, x, y, w, h);
  else drawBrideSilhouette(ctx, x, y, w, h);

  ctx.strokeStyle = backlit ? 'rgba(255, 246, 220, 0.45)' : 'rgba(232, 224, 204, 0.26)';
  ctx.lineWidth = 0.8;
  ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
  ctx.restore();
}

function drawArchBotanicals(ctx, x, y, w, h, pillarX, springY, archR, isFront, backlit) {
  ctx.save();
  ctx.lineCap = 'round';
  const leafCol = isFront
    ? (backlit ? 'rgba(176, 214, 176, 0.78)' : 'rgba(154, 184, 158, 0.52)')
    : (backlit ? 'rgba(242, 188, 192, 0.82)' : 'rgba(208, 166, 168, 0.55)');
  const stemCol = backlit ? 'rgba(244, 232, 198, 0.65)' : 'rgba(208, 204, 188, 0.42)';

  ctx.strokeStyle = stemCol;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(pillarX - 4, y + h * 0.88);
  ctx.quadraticCurveTo(pillarX + 10, y + h * 0.64, pillarX + 2, springY);
  ctx.quadraticCurveTo(pillarX + archR * 0.28, springY - archR * 0.72, x + w * 0.47, springY - archR + 4);
  ctx.stroke();

  const nodes = [
    [pillarX + 2, y + h * 0.76, -0.6],
    [pillarX + 6, y + h * 0.62, 0.5],
    [pillarX + 4, y + h * 0.48, -0.5],
    [pillarX + archR * 0.16, springY - archR * 0.42, 0.3],
    [pillarX + archR * 0.38, springY - archR * 0.74, -0.25],
    [pillarX + archR * 0.68, springY - archR * 0.93, 0.2]
  ];

  nodes.forEach(([nx, ny, ang]) => {
    ctx.save();
    ctx.translate(nx, ny);
    ctx.rotate(ang);
    if (isFront) {
      ctx.fillStyle = leafCol;
      ctx.beginPath(); ctx.ellipse(9, -3, 10, 3.2, -0.2, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-7, 4, 8, 2.8, 0.4, 0, TAU); ctx.fill();
    } else {
      ctx.fillStyle = leafCol;
      for (let p = 0; p < 5; p++) {
        const pa = (p / 5) * TAU;
        ctx.beginPath();
        ctx.ellipse(Math.cos(pa) * 5.2, Math.sin(pa) * 5.2, 4.4, 2.7, pa, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255, 240, 190, 0.88)';
      ctx.beginPath(); ctx.arc(0, 0, 2, 0, TAU); ctx.fill();
    }
    ctx.restore();
  });

  ctx.fillStyle = backlit ? 'rgba(18, 40, 34, 0.68)' : 'rgba(18, 34, 30, 0.56)';
  for (let f = 0; f < 5; f++) {
    ctx.save();
    ctx.translate(x + 8 + f * 12, y + h * 0.905);
    ctx.rotate(-1.2 + f * 0.24);
    ctx.beginPath();
    ctx.ellipse(0, -24, 5.5, 26, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function drawFrontTitle(ctx, m, { cfg, guestName = '', backlit = false } = {}) {
  if (!cfg) return;
  const { artX: x, artY: y, artW: w, artH: h } = m;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.shadowColor = backlit ? 'rgba(12, 24, 20, 0.58)' : 'rgba(14, 26, 22, 0.42)';
  ctx.shadowBlur = backlit ? 16 : 10;

  const cx = x + w * 0.5;
  const ty = y + h * 0.285;
  if (guestName) {
    ctx.fillStyle = backlit ? 'rgba(255, 246, 222, 0.94)' : 'rgba(244, 232, 202, 0.85)';
    ctx.font = `italic 400 ${Math.max(12, Math.round(w * 0.035))}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillText(`For ${guestName}`, cx, ty - 20);
  }

  ctx.fillStyle = backlit ? 'rgba(255, 253, 246, 0.98)' : 'rgba(250, 246, 236, 0.94)';
  ctx.font = `italic 500 ${Math.max(24, Math.round(w * 0.088))}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(`${cfg.couple.groom.name} & ${cfg.couple.bride.name}`, cx, ty);

  ctx.fillStyle = backlit ? 'rgba(255, 242, 208, 0.92)' : 'rgba(232, 224, 202, 0.78)';
  ctx.font = `400 ${Math.max(8.5, Math.round(w * 0.022))}px "Space Grotesk", sans-serif`;
  ctx.fillText('EDINBURGH  ·  OCTOBER 9, 2027', cx, ty + Math.max(30, Math.round(w * 0.098)));
  ctx.restore();
}

function drawGroomSilhouette(ctx, x, y, w, h) {
  const footX = x + w * 0.368;
  const footY = y + h * 0.905;
  const figH = h * 0.335;
  const handX = x + w * 0.489;
  const handY = y + h * 0.692;
  ctx.save();
  ctx.fillStyle = '#13201c';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const headX = footX + figH * 0.04;
  const headY = footY - figH * 0.885;
  const headR = figH * 0.072;
  ctx.fillRect(headX - headR * 0.4, headY + headR * 0.52, headR * 0.7, figH * 0.08);
  ctx.beginPath(); ctx.ellipse(headX, headY, headR * 0.94, headR * 1.04, 0.06, 0, TAU); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(headX - headR * 0.92, headY + headR * 0.14);
  ctx.quadraticCurveTo(headX - headR * 1.2, headY - headR * 0.92, headX + headR * 0.24, headY - headR * 1.1);
  ctx.quadraticCurveTo(headX + headR * 1.14, headY - headR * 0.82, headX + headR * 1.12, headY - headR * 0.18);
  ctx.lineTo(headX + headR * 0.55, headY + headR * 0.72);
  ctx.closePath(); ctx.fill();

  const shY = footY - figH * 0.77;
  const waistY = footY - figH * 0.53;
  const hemY = footY - figH * 0.37;
  ctx.beginPath();
  ctx.moveTo(footX - figH * 0.074, shY + figH * 0.025);
  ctx.quadraticCurveTo(footX + figH * 0.02, shY - figH * 0.025, footX + figH * 0.092, shY + figH * 0.03);
  ctx.lineTo(footX + figH * 0.076, waistY);
  ctx.lineTo(footX + figH * 0.088, hemY);
  ctx.quadraticCurveTo(footX - figH * 0.02, hemY + figH * 0.03, footX - figH * 0.112, hemY + figH * 0.01);
  ctx.quadraticCurveTo(footX - figH * 0.088, waistY, footX - figH * 0.074, shY + figH * 0.025);
  ctx.closePath(); ctx.fill();

  ctx.beginPath();
  ctx.moveTo(footX - figH * 0.07, hemY - 6); ctx.lineTo(footX - figH * 0.074, footY); ctx.lineTo(footX - figH * 0.022, footY); ctx.lineTo(footX - figH * 0.004, hemY - 2);
  ctx.moveTo(footX + figH * 0.008, hemY - 6); ctx.lineTo(footX + figH * 0.048, footY); ctx.lineTo(footX + figH * 0.098, footY); ctx.lineTo(footX + figH * 0.068, hemY - 6);
  ctx.fill();

  const elbowX = (footX + handX) * 0.5;
  const elbowY = shY + figH * 0.135;
  ctx.strokeStyle = '#13201c';
  ctx.lineWidth = Math.max(4.4, figH * 0.045);
  ctx.beginPath(); ctx.moveTo(footX + figH * 0.068, shY + figH * 0.055); ctx.quadraticCurveTo(elbowX, elbowY, handX - 4, handY + 1); ctx.stroke();
  ctx.fillStyle = '#13201c';
  ctx.beginPath(); ctx.ellipse(handX - 1, handY, Math.max(3.6, figH * 0.029), Math.max(1.9, figH * 0.015), -0.14, 0, TAU); ctx.fill();

  ctx.strokeStyle = 'rgba(255, 236, 184, 0.72)';
  ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.arc(headX, headY, headR, -Math.PI * 0.32, Math.PI * 0.34); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(footX + figH * 0.078, shY + figH * 0.045); ctx.quadraticCurveTo(elbowX, elbowY - 2, handX + 1, handY - 1); ctx.stroke();
  ctx.restore();
}

function drawBrideSilhouette(ctx, x, y, w, h) {
  const footX = x + w * 0.374;
  const footY = y + h * 0.905;
  const figH = h * 0.315;
  const handX = x + w * 0.489;
  const handY = y + h * 0.692;
  ctx.save();
  ctx.fillStyle = '#172320';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const headX = footX + figH * 0.035;
  const headY = footY - figH * 0.885;
  const headR = figH * 0.068;
  ctx.fillRect(headX - headR * 0.34, headY + headR * 0.52, headR * 0.58, figH * 0.08);
  ctx.beginPath(); ctx.ellipse(headX, headY, headR * 0.92, headR * 1.02, 0.05, 0, TAU); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(headX + headR * 0.7, headY - headR * 0.58);
  ctx.quadraticCurveTo(headX - headR * 0.45, headY - headR * 1.24, headX - headR * 1.22, headY - headR * 0.16);
  ctx.quadraticCurveTo(headX - headR * 1.78, headY + headR * 0.72, headX - headR * 1.16, headY + headR * 1.68);
  ctx.quadraticCurveTo(headX - headR * 0.4, headY + headR * 1.32, headX - headR * 0.05, headY + headR * 0.68);
  ctx.closePath(); ctx.fill();

  const shY = footY - figH * 0.77;
  const waistY = footY - figH * 0.56;
  const hemY = footY - figH * 0.19;
  ctx.beginPath();
  ctx.moveTo(footX - figH * 0.055, shY + figH * 0.02);
  ctx.quadraticCurveTo(footX + figH * 0.03, shY - figH * 0.02, footX + figH * 0.078, shY + figH * 0.035);
  ctx.lineTo(footX + figH * 0.044, waistY);
  ctx.quadraticCurveTo(footX + figH * 0.1, (waistY + hemY) * 0.56, footX + figH * 0.118, hemY);
  ctx.quadraticCurveTo(footX - figH * 0.04, hemY + figH * 0.03, footX - figH * 0.168, hemY - figH * 0.015);
  ctx.quadraticCurveTo(footX - figH * 0.084, waistY + figH * 0.04, footX - figH * 0.055, shY + figH * 0.02);
  ctx.closePath(); ctx.fill();

  ctx.beginPath();
  ctx.moveTo(footX - figH * 0.046, hemY - 3); ctx.lineTo(footX - figH * 0.052, footY); ctx.lineTo(footX - figH * 0.014, footY); ctx.lineTo(footX - figH * 0.004, hemY - 3);
  ctx.moveTo(footX + figH * 0.014, hemY - 3); ctx.lineTo(footX + figH * 0.044, footY); ctx.lineTo(footX + figH * 0.08, footY); ctx.lineTo(footX + figH * 0.054, hemY - 3);
  ctx.fill();

  const elbowX = (footX + handX) * 0.52;
  const elbowY = shY + figH * 0.125;
  ctx.strokeStyle = '#172320';
  ctx.lineWidth = Math.max(3.7, figH * 0.037);
  ctx.beginPath(); ctx.moveTo(footX + figH * 0.06, shY + figH * 0.055); ctx.quadraticCurveTo(elbowX, elbowY, handX - 4, handY + 1); ctx.stroke();
  ctx.fillStyle = '#172320';
  ctx.beginPath(); ctx.ellipse(handX - 1, handY, Math.max(3.3, figH * 0.027), Math.max(1.8, figH * 0.014), -0.1, 0, TAU); ctx.fill();

  ctx.strokeStyle = 'rgba(255, 236, 184, 0.72)';
  ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.arc(headX, headY, headR, -Math.PI * 0.32, Math.PI * 0.34); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(footX + figH * 0.066, shY + figH * 0.045); ctx.quadraticCurveTo(elbowX, elbowY - 2, handX + 1, handY - 1); ctx.stroke();
  ctx.restore();
}

function drawCoverFooter(ctx, m, w, h, { side, cfg }) {
  const person = side === 'front' ? cfg.couple.groom : cfg.couple.bride;
  const x = m.padX, y = m.footY, fw = w - m.padX * 2, fh = m.footH;
  ctx.save();
  ctx.strokeStyle = 'rgba(28, 46, 40, 0.32)';
  ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + fw, y); ctx.stroke();

  const compact = fw < 360;
  const colSplit = compact ? fw : Math.round(fw * 0.48);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = side === 'front' ? '#1f4238' : '#8a4c52';
  ctx.font = `500 ${compact ? 7.5 : 8.5}px "Space Grotesk", sans-serif`;
  ctx.fillText(person.sideTitle, x, y + 7);

  ctx.fillStyle = '#15221e';
  ctx.font = `italic 500 ${compact ? 20 : 23}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(person.full, x, y + (compact ? 17 : 19));

  const leftMaxW = compact ? fw - 44 : colSplit - 12;
  ctx.fillStyle = '#3b4a44';
  ctx.font = `italic 400 ${compact ? 12 : 12.8}px "Cormorant Garamond", Georgia, serif`;
  const pLines = wrapText(ctx, person.parents, leftMaxW, 2);
  pLines.forEach((ln, li) => ctx.fillText(ln, x, y + (compact ? 40 : 45) + li * (compact ? 14 : 14.5)));

  const metaY = y + (compact ? 40 : 45) + pLines.length * (compact ? 14 : 14.5) + 4;
  ctx.fillStyle = '#5a6862';
  ctx.font = `400 ${compact ? 8.3 : 8.9}px "Space Grotesk", sans-serif`;
  const mLines = wrapText(ctx, `${person.born} · ${person.craft}`, leftMaxW, 2);
  mLines.forEach((ln, li) => ctx.fillText(ln, x, metaY + li * 11.5));

  if (!compact) {
    const rx = x + colSplit + 12;
    const rw = fw - colSplit - 30;
    ctx.strokeStyle = 'rgba(28, 46, 40, 0.16)';
    ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(x + colSplit, y + 8); ctx.lineTo(x + colSplit, y + fh - 6); ctx.stroke();

    ctx.fillStyle = '#5a6862';
    ctx.font = '500 8px "Space Grotesk", sans-serif';
    ctx.fillText('PLATE I · TWO SIDES OF ONE ARCH', rx, y + 7);
    ctx.fillStyle = '#22312c';
    ctx.font = '400 9.2px "Space Grotesk", sans-serif';
    const bLines = wrapText(ctx, person.beforeSummary, rw, 5);
    bLines.forEach((ln, li) => ctx.fillText(ln, rx, y + 21 + li * 13));
  }
  ctx.restore();
}

/* ============================================================================
 * PLATE 1 — BEFORE THEY MET: Real Solo 35mm Portraits + Both Families!
 * Recto: Kenji portrait (left) + Kyoto bio & parents (right)
 * Verso: Freya portrait (left -> mirrors onto right!) + Gothenburg bio & parents (right)
 * Backlit: BOTH portraits glow in warm color SIDE-BY-SIDE with both families' blessing!
 * ============================================================================ */

function getBeforeLayout(m, w, h) {
  const px = m.padX;
  const py = m.artY + 6;
  const pw = w - m.padX * 2;
  const ph = h - m.artY - 24;
  const gap = 14;
  const photoW = Math.floor((pw - gap) * 0.5);
  const photoH = Math.round(ph * 0.66);
  const frameH = photoH + 20;
  return {
    px,
    py,
    pw,
    ph,
    gap,
    photoW,
    photoH,
    frameH,
    leftX: px,
    rightX: px + pw - photoW,
    imgPad: 5,
    imgW: photoW - 10,
    imgH: photoH - 6,
    focusY: 0.22
  };
}

function drawBeforePlateFlat(ctx, m, w, h, { side, cfg, images }) {
  const isFront = side === 'front';
  const person = isFront ? cfg.couple.groom : cfg.couple.bride;
  const img = images[person.photo];
  const L = getBeforeLayout(m, w, h);

  // Archival monochrome halftone solo pre-wedding portrait on the LEFT half of each side!
  ctx.save();
  ctx.fillStyle = '#faf7f0';
  ctx.fillRect(L.leftX, L.py, L.photoW, L.frameH);
  ctx.strokeStyle = 'rgba(26, 44, 38, 0.28)';
  ctx.lineWidth = 0.9;
  ctx.strokeRect(L.leftX, L.py, L.photoW, L.frameH);

  drawPhotoCover(ctx, img, L.leftX + L.imgPad, L.py + L.imgPad, L.imgW, L.imgH, { mono: true, focusY: L.focusY });

  ctx.fillStyle = '#5a6862';
  ctx.font = '400 7.5px "Space Grotesk", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(isFront ? 'PORTRA 400 · FRAME 11' : 'PORTRA 400 · FRAME 19', L.leftX + 6, L.py + L.photoH + 10);

  // Right editorial biography column (parents, hometown, story, milestones!)
  const tx = L.rightX;
  const tw = L.photoW;
  ctx.textBaseline = 'top';
  ctx.fillStyle = isFront ? '#1f4238' : '#8a4c52';
  ctx.font = '500 8.5px "Space Grotesk", sans-serif';
  ctx.fillText(person.sideTitle, tx, L.py + 2);

  ctx.fillStyle = '#15221e';
  ctx.font = `italic 500 ${L.pw < 340 ? 22 : 27}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(person.full, tx, L.py + 15);

  ctx.fillStyle = '#3b4a44';
  ctx.font = `italic 400 ${L.pw < 340 ? 12 : 13.5}px "Cormorant Garamond", Georgia, serif`;
  const pLines = wrapText(ctx, person.parents, tw, 3);
  pLines.forEach((ln, li) => ctx.fillText(ln, tx, L.py + (L.pw < 340 ? 41 : 47) + li * 15));

  let curY = L.py + (L.pw < 340 ? 41 : 47) + pLines.length * 15 + 6;
  ctx.fillStyle = '#6c7a74';
  ctx.font = '500 8px "Space Grotesk", sans-serif';
  const bornLines = wrapText(ctx, `${person.born.toUpperCase()} · ${person.craft.toUpperCase()}`, tw, 2);
  bornLines.forEach((ln, li) => ctx.fillText(ln, tx, curY + li * 11));
  curY += bornLines.length * 11 + 8;

  ctx.strokeStyle = 'rgba(26, 44, 38, 0.2)';
  ctx.beginPath(); ctx.moveTo(tx, curY); ctx.lineTo(tx + tw, curY); ctx.stroke();
  curY += 8;

  // Story excerpt
  ctx.fillStyle = '#25332e';
  ctx.font = `400 ${L.pw < 340 ? 8.8 : 9.6}px "Space Grotesk", sans-serif`;
  const sLines = wrapText(ctx, (person.story && person.story[0]) || person.beforeSummary, tw, 6);
  sLines.forEach((ln, li) => ctx.fillText(ln, tx, curY + li * 13));

  // Bottom printed milestone bar spanning across lower plate
  const barY = L.py + L.frameH + 10;
  ctx.strokeStyle = 'rgba(26, 44, 38, 0.24)';
  ctx.beginPath(); ctx.moveTo(L.px, barY); ctx.lineTo(L.px + L.pw, barY); ctx.stroke();

  const ms = person.milestones || [];
  const colW = (L.pw - 24) / Math.max(1, ms.length);
  ms.forEach((item, idx) => {
    const mx = L.px + idx * (colW + 10);
    ctx.fillStyle = '#8b6828';
    ctx.font = '500 8px "Space Grotesk", sans-serif';
    ctx.fillText(`${item.year} · ${item.place.toUpperCase()}`, mx, barY + 9);
    ctx.fillStyle = '#36453f';
    ctx.font = '400 8.5px "Space Grotesk", sans-serif';
    const ml = wrapText(ctx, item.note, colW - 6, 4);
    ml.forEach((ln, li) => ctx.fillText(ln, mx, barY + 22 + li * 11.5));
  });
  ctx.restore();
}

function drawBeforePlateBacklit(ctx, m, w, h, { cfg, images }) {
  const g = cfg.couple.groom;
  const b = cfg.couple.bride;
  const L = getBeforeLayout(m, w, h);

  ctx.save();
  // Warm sunlit rag backdrop glowing golden amber through the cotton fibers!
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
  glow.addColorStop(0, '#fff7dc');
  glow.addColorStop(0.65, '#f4dfae');
  glow.addColorStop(1, '#e4c78d');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Top illuminated caption
  ctx.fillStyle = '#6c4f20';
  ctx.font = '500 7.8px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HELD TO THE LIGHT  ·  KYOTO & GOTHENBURG SIDE BY SIDE', w * 0.5, m.artY * 0.52);

  // LEFT illuminated full-color 35mm Portrait: KENJI (exact 1:1 registration with flat Recto!)
  ctx.fillStyle = '#fffdf7';
  ctx.fillRect(L.leftX, L.py, L.photoW, L.frameH);
  drawPhotoCover(ctx, images[g.photo], L.leftX + L.imgPad, L.py + L.imgPad, L.imgW, L.imgH, { mono: false, focusY: L.focusY });
  ctx.fillStyle = '#1d302a';
  ctx.textAlign = 'center';
  ctx.font = 'italic 500 13.5px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(`${g.full} · Kyoto`, L.leftX + L.photoW * 0.5, L.py + L.photoH + 10);

  // RIGHT illuminated full-color 35mm Portrait (exact horizontal mirror of flat Verso!): FREYA
  ctx.fillStyle = '#fffdf7';
  ctx.fillRect(L.rightX, L.py, L.photoW, L.frameH);
  drawPhotoCover(ctx, images[b.photo], L.rightX + L.imgPad, L.py + L.imgPad, L.imgW, L.imgH, { mono: false, focusY: L.focusY });
  ctx.fillStyle = '#1d302a';
  ctx.fillText(`${b.full} · Gothenburg`, L.rightX + L.photoW * 0.5, L.py + L.photoH + 10);

  // Illuminated formal lineage union below both portraits (thumb-safe width, never truncates names!)
  const footY = L.py + L.frameH + 12;
  const safeW = Math.max(160, L.pw - 48);
  ctx.strokeStyle = 'rgba(108, 79, 32, 0.36)';
  ctx.beginPath(); ctx.moveTo(w * 0.5 - safeW * 0.45, footY); ctx.lineTo(w * 0.5 + safeW * 0.45, footY); ctx.stroke();

  ctx.textBaseline = 'top';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#4c381c';
  const bSize = L.pw < 340 ? 11.5 : 13;
  ctx.font = `italic 400 ${bSize}px "Cormorant Garamond", Georgia, serif`;
  const lines = wrapText(ctx, cfg.couple.blessing, safeW, 3);
  lines.forEach((ln, li) => ctx.fillText(ln, w * 0.5, footY + 10 + li * (bSize + 3)));

  const qSize = L.pw < 340 ? 13 : 15;
  ctx.fillStyle = '#1d2d28';
  ctx.font = `italic 500 ${qSize}px "Cormorant Garamond", Georgia, serif`;
  const qLines = wrapText(ctx, '“Two separate notebooks, waiting for the same afternoon light.”', safeW, 2);
  const qStartY = footY + 16 + lines.length * (bSize + 3);
  qLines.forEach((ln, li) => ctx.fillText(ln, w * 0.5, qStartY + li * (qSize + 3)));
  ctx.restore();
}

/* ============================================================================
 * PLATE 2 — HOW TWO SIDES MET: Tue/Thu Parallel Routines -> Backlit Reunion Photo!
 * ============================================================================ */

function getStoryLayout(m, w, h) {
  const px = m.padX;
  const py = m.artY + 6;
  const pw = w - m.padX * 2;
  const ph = h - m.artY - 22;
  const photoH = Math.round(ph * 0.5);
  const frameH = photoH + 20;
  return {
    px,
    py,
    pw,
    ph,
    photoH,
    frameH,
    imgX: px + 6,
    imgY: py + 6,
    imgW: pw - 12,
    imgH: photoH - 6,
    focusY: 0.36
  };
}

function drawStoryPlateFlat(ctx, m, w, h, { side, cfg, images }) {
  const isFront = side === 'front';
  const chap = isFront ? cfg.chapters[0] : cfg.chapters[1];
  const img = images[isFront ? './photos/story-hillside.jpg' : './photos/story-rain-coffee.jpg'];
  const L = getStoryLayout(m, w, h);

  // Printed monochrome photo occupying exact registered upper aperture
  ctx.save();
  ctx.fillStyle = '#faf7f0';
  ctx.fillRect(L.px, L.py, L.pw, L.frameH);
  ctx.strokeStyle = 'rgba(26, 44, 38, 0.28)';
  ctx.strokeRect(L.px, L.py, L.pw, L.frameH);
  drawPhotoCover(ctx, img, L.imgX, L.imgY, L.imgW, L.imgH, { mono: true, focusY: L.focusY });

  ctx.fillStyle = '#5c6b64';
  ctx.font = '400 8px "Space Grotesk", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(chap.frameNote.toUpperCase(), L.px + 8, L.py + L.photoH + 10);

  // Printed editorial chronicle column below photo
  let curY = L.py + L.frameH + 12;
  ctx.textBaseline = 'top';
  ctx.fillStyle = isFront ? '#1f4238' : '#8a4c52';
  ctx.font = '500 8.5px "Space Grotesk", sans-serif';
  ctx.fillText(isFront ? 'KENJI’S MARGIN · TUESDAYS, 18:40' : 'FREYA’S MARGIN · THURSDAYS, 18:40', L.px, curY);
  curY += 14;

  ctx.fillStyle = '#15221e';
  ctx.font = `italic 500 ${L.pw < 340 ? 22 : 26}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(chap.title, L.px, curY);
  curY += L.pw < 340 ? 27 : 31;

  ctx.fillStyle = '#2d3d37';
  ctx.font = `italic 400 ${L.pw < 340 ? 13 : 14.5}px "Cormorant Garamond", Georgia, serif`;
  const leadLines = wrapText(ctx, chap.lead, L.pw - 22, 2);
  leadLines.forEach((ln, li) => ctx.fillText(ln, L.px, curY + li * 16.5));
  curY += leadLines.length * 16.5 + 8;

  ctx.fillStyle = '#3f4f49';
  ctx.font = `400 ${L.pw < 340 ? 9 : 9.8}px "Space Grotesk", sans-serif`;
  const bodyLines = wrapText(ctx, chap.body, L.pw - 24, 5);
  bodyLines.forEach((ln, li) => ctx.fillText(ln, L.px, curY + li * 13.5));
  ctx.restore();
}

function drawStoryPlateBacklit(ctx, m, w, h, { cfg, images }) {
  const chap = cfg.chapters[1];
  const img = images['./photos/story-hillside.jpg'];
  const L = getStoryLayout(m, w, h);

  ctx.save();
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
  glow.addColorStop(0, '#fff7dc');
  glow.addColorStop(0.65, '#f2d9a4');
  glow.addColorStop(1, '#dfc085');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#6c4f20';
  ctx.font = '500 7.8px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HELD TO THE LIGHT  ·  OCTOBER 14, 2023 — WHEN TUESDAY MET THURSDAY', w * 0.5, m.artY * 0.52);

  // Glowing full-color candid hillside pre-wedding photograph at exact 1:1 registered coordinates!
  ctx.fillStyle = '#fffdf7';
  ctx.fillRect(L.px, L.py, L.pw, L.frameH);
  drawPhotoCover(ctx, img, L.imgX, L.imgY, L.imgW, L.imgH, { mono: false, focusY: L.focusY });

  ctx.fillStyle = '#5c4624';
  ctx.font = 'italic 400 12.5px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Calton Hill Overlook — Same horizon at last', w * 0.5, L.py + L.photoH + 10);

  let curY = L.py + L.frameH + 14;
  const safeW = Math.max(160, L.pw - 52);
  ctx.textBaseline = 'top';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#15221e';
  const titleSize = L.pw < 340 ? 20 : 25;
  ctx.font = `italic 500 ${titleSize}px "Cormorant Garamond", Georgia, serif`;
  const tLines = wrapText(ctx, 'A Torn Page & The Last Exposure', safeW, 2);
  tLines.forEach((ln, li) => ctx.fillText(ln, w * 0.5, curY + li * (titleSize + 3)));
  curY += tLines.length * (titleSize + 3) + 6;

  ctx.fillStyle = '#3b2e1b';
  ctx.font = `400 ${L.pw < 340 ? 8.8 : 9.6}px "Space Grotesk", sans-serif`;
  const lines = wrapText(ctx, chap.body, safeW, 6);
  lines.forEach((ln, li) => ctx.fillText(ln, w * 0.5, curY + li * 13.5));
  ctx.restore();
}

/* ============================================================================
 * PLATE 3 — BACKLIT 35MM PRE-WEDDING CONTACT SHEET (Future-Proof for 6, 8, 24+ Photos!)
 * Recto: Monochrome darkroom proof frames (up to 6 per contact sheet; paged seamlessly!)
 * Verso: Handwritten photographer's location & exposure annotations behind each frame!
 * Backlit: FULL GLOWING COLOR 35MM LIGHT-TABLE! Click any frame -> Full-Screen Lightbox!
 * ============================================================================ */

export function getContactSheetGrid(m, w, h, count = 6) {
  const px = m.padX;
  const py = m.artY + 14;
  const pw = w - m.padX * 2;
  const ph = h - m.artY - 56;
  const cols = pw < 310 ? 2 : 2;
  const rows = 3;
  const gapX = 12;
  const gapY = 12;
  const cellW = Math.floor((pw - gapX * (cols - 1)) / cols);
  const cellH = Math.floor((ph - gapY * (rows - 1)) / rows);
  const frames = [];
  for (let i = 0; i < Math.min(count, cols * rows); i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    frames.push({
      localIdx: i,
      x: px + col * (cellW + gapX),
      y: py + row * (cellH + gapY),
      w: cellW,
      h: cellH
    });
  }
  return { frames, px, py, pw, ph, footerY: py + ph + 12 };
}

function drawContactPlateFlat(ctx, m, w, h, { side, cfg, images, sheetPage = 0 }) {
  const isFront = side === 'front';
  const gallery = Array.isArray(cfg.gallery) ? cfg.gallery : [];
  const perPage = 6;
  const totalPages = Math.max(1, Math.ceil(gallery.length / perPage));
  const pageIdx = Math.max(0, Math.min(totalPages - 1, sheetPage));
  const slice = gallery.slice(pageIdx * perPage, pageIdx * perPage + perPage);
  const grid = getContactSheetGrid(m, w, h, slice.length);

  ctx.save();
  // Kodak Portra archival proof sheet darkroom film frame border
  ctx.fillStyle = isFront ? '#182420' : '#ece6d9';
  ctx.fillRect(m.padX - 2, m.artY + 2, w - m.padX * 2 + 4, h - m.artY - 46);

  if (isFront) {
    // Authentic tiny 35mm film sprocket holes along top & bottom edges of contact sheet!
    ctx.fillStyle = 'rgba(242, 228, 196, 0.3)';
    for (let sx = m.padX + 6; sx < w - m.padX - 10; sx += 18) {
      ctx.fillRect(sx, m.artY + 5, 8, 4);
      ctx.fillRect(sx, grid.footerY - 9, 8, 4);
    }
  }

  grid.frames.forEach((fr, i) => {
    const item = slice[i];
    if (!item) return;
    if (isFront) {
      // Monochrome archival contact-sheet proof print (exact 1:1 registration with backlit light table!)
      drawPhotoCover(ctx, images[item.src], fr.x + 4, fr.y + 4, fr.w - 8, fr.h - 20, { mono: true, focusY: 0.3 });
      ctx.strokeStyle = 'rgba(244, 232, 200, 0.22)';
      ctx.lineWidth = 0.8;
      ctx.strokeRect(fr.x + 4, fr.y + 4, fr.w - 8, fr.h - 20);

      ctx.fillStyle = 'rgba(242, 214, 152, 0.82)';
      ctx.font = '500 7.5px "Space Grotesk", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.frame.toUpperCase(), fr.x + 4, fr.y + fr.h - 7);
    } else {
      // VERSO of contact sheet: handwritten studio print notes behind each frame!
      ctx.fillStyle = '#f8f4ea';
      ctx.strokeStyle = 'rgba(26, 44, 38, 0.24)';
      ctx.lineWidth = 0.9;
      ctx.fillRect(fr.x + 2, fr.y + 2, fr.w - 4, fr.h - 4);
      ctx.strokeRect(fr.x + 2, fr.y + 2, fr.w - 4, fr.h - 4);

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#8b6828';
      ctx.font = '500 7.5px "Space Grotesk", sans-serif';
      ctx.fillText(`${item.frame.toUpperCase()}`, fr.x + 10, fr.y + 10);

      ctx.fillStyle = '#16241f';
      ctx.font = 'italic 500 14.5px "Cormorant Garamond", Georgia, serif';
      const tLines = wrapText(ctx, item.title, fr.w - 20, 2);
      tLines.forEach((ln, li) => ctx.fillText(ln, fr.x + 10, fr.y + 24 + li * 15));

      ctx.fillStyle = '#53625c';
      ctx.font = '400 8.5px "Space Grotesk", sans-serif';
      const lLines = wrapText(ctx, item.location, fr.w - 20, 2);
      lLines.forEach((ln, li) => ctx.fillText(ln, fr.x + 10, fr.y + fr.h - 28 + li * 11));
    }
  });

  // Clean bottom archival roll caption
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#253530';
  ctx.font = '500 8.2px "Space Grotesk", sans-serif';
  ctx.fillText(
    `CONTACT SHEET ${pageIdx + 1} OF ${totalPages}  ·  ${gallery.length} PRE-WEDDING FRAMES`,
    m.padX,
    h - 22
  );
  ctx.textAlign = 'right';
  ctx.fillStyle = '#6c572c';
  ctx.font = 'italic 400 12px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Click any frame to inspect · Hold to light for full color', w - m.padX - 38, h - 22);
  ctx.restore();
}

function drawContactPlateBacklit(ctx, m, w, h, { cfg, images, sheetPage = 0 }) {
  const gallery = Array.isArray(cfg.gallery) ? cfg.gallery : [];
  const perPage = 6;
  const totalPages = Math.max(1, Math.ceil(gallery.length / perPage));
  const pageIdx = Math.max(0, Math.min(totalPages - 1, sheetPage));
  const slice = gallery.slice(pageIdx * perPage, pageIdx * perPage + perPage);
  const grid = getContactSheetGrid(m, w, h, slice.length);

  ctx.save();
  // Illuminated golden studio light-table sheet!
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.45, 24, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
  glow.addColorStop(0, '#fff9e6');
  glow.addColorStop(0.7, '#f5e2b8');
  glow.addColorStop(1, '#e6cc96');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#5c421a';
  ctx.font = '500 7.8px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`BACKLIT 35MM LIGHT TABLE  ·  SHEET ${pageIdx + 1} OF ${totalPages}  ·  CLICK ANY FRAME`, w * 0.5, m.artY * 0.52);

  grid.frames.forEach((fr, i) => {
    const item = slice[i];
    if (!item) return;
    // Full glowing Kodak Portra color photograph illuminated on the light table (exact 1:1 registration!)
    ctx.fillStyle = '#fffef9';
    ctx.fillRect(fr.x + 1, fr.y + 1, fr.w - 2, fr.h - 2);
    drawPhotoCover(ctx, images[item.src], fr.x + 4, fr.y + 4, fr.w - 8, fr.h - 20, { mono: false, focusY: 0.3 });

    ctx.fillStyle = '#1f2e28';
    ctx.font = 'italic 500 11.5px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.title, fr.x + fr.w * 0.5, fr.y + fr.h - 9);
  });

  ctx.fillStyle = '#5c421a';
  ctx.font = `italic 400 ${w < 360 ? 11.5 : 12.5}px "Cormorant Garamond", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText(`All ${gallery.length} frames open in full-screen lightbox`, w * 0.5, h - 22);
  ctx.restore();
}

/* ============================================================================
 * PLATE 4 — THE PROPOSAL & CEREMONY PLATE (Leads straight into Palm House Conservatory!)
 * ============================================================================ */

function getCeremonyLayout(m, w, h) {
  const px = m.padX;
  const py = m.artY + 6;
  const pw = w - m.padX * 2;
  const ph = h - m.artY - 22;
  const photoH = Math.round(ph * 0.46);
  const frameH = photoH + 16;
  return {
    px,
    py,
    pw,
    ph,
    photoH,
    frameH,
    imgX: px + 5,
    imgY: py + 5,
    imgW: pw - 10,
    imgH: photoH - 4,
    focusY: 0.35
  };
}

/** Shared formal invitation typography block so Flat Recto & Backlit stay 100% locked with zero jump or overflow! */
function drawCeremonyInvitationBlock(ctx, L, w, cfg, { backlit = false } = {}) {
  const safeW = Math.max(168, L.pw - 54);
  const compact = L.pw < 340;
  let curY = L.py + L.frameH + 14;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  ctx.fillStyle = backlit ? '#6c4f20' : '#8b6828';
  ctx.font = '500 8px "Space Grotesk", sans-serif';
  ctx.fillText('TOGETHER WITH THEIR FAMILIES', w * 0.5, curY);
  curY += 14;

  ctx.fillStyle = backlit ? '#4c381c' : '#3b4a44';
  const blessSize = compact ? 11.5 : 12.8;
  ctx.font = `italic 400 ${blessSize}px "Cormorant Garamond", Georgia, serif`;
  const bLines = wrapText(ctx, cfg.couple.blessing, safeW, 3);
  bLines.forEach((ln, li) => ctx.fillText(ln, w * 0.5, curY + li * (blessSize + 3)));
  curY += bLines.length * (blessSize + 3) + 8;

  ctx.fillStyle = '#15221e';
  const nameSize = compact ? 26 : 30;
  ctx.font = `italic 500 ${nameSize}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(`${cfg.couple.groom.name} & ${cfg.couple.bride.name}`, w * 0.5, curY);
  curY += nameSize + 7;

  ctx.fillStyle = backlit ? '#243a33' : '#1f4238';
  ctx.font = `500 ${compact ? 8.6 : 9.4}px "Space Grotesk", sans-serif`;
  ctx.fillText(`${cfg.dateDisplay.toUpperCase()}  ·  16:30`, w * 0.5, curY);
  curY += 15;

  ctx.fillStyle = backlit ? '#4c381c' : '#3b4a44';
  const vSize = compact ? 12.8 : 14.2;
  ctx.font = `italic 400 ${vSize}px "Cormorant Garamond", Georgia, serif`;
  const vLines = wrapText(ctx, `${cfg.venue.name} · ${cfg.venue.region}`, safeW, 2);
  vLines.forEach((ln, li) => ctx.fillText(ln, w * 0.5, curY + li * (vSize + 3)));
  curY += vLines.length * (vSize + 3) + 4;

  ctx.fillStyle = backlit ? '#6c542d' : '#6c7a74';
  ctx.font = `400 ${compact ? 7.8 : 8.4}px "Space Grotesk", sans-serif`;
  const aLines = wrapText(ctx, cfg.venue.address, safeW, 2);
  aLines.forEach((ln, li) => ctx.fillText(ln, w * 0.5, curY + li * 11.5));
  curY += aLines.length * 11.5;

  return { curY, safeW, compact };
}

function drawCeremonyPlateFlat(ctx, m, w, h, { side, cfg, images }) {
  const isFront = side === 'front';
  const L = getCeremonyLayout(m, w, h);

  ctx.save();
  if (isFront) {
    // RECTO: Real Palm House proposal photo + Formal Invitation & Venue (exact 1:1 registration!)
    ctx.fillStyle = '#faf7f0';
    ctx.fillRect(L.px, L.py, L.pw, L.frameH);
    ctx.strokeStyle = 'rgba(26, 44, 38, 0.26)';
    ctx.strokeRect(L.px, L.py, L.pw, L.frameH);
    drawPhotoCover(ctx, images['./photos/story-conservatory.jpg'], L.imgX, L.imgY, L.imgW, L.imgH, { mono: true, focusY: L.focusY });

    const { curY, safeW } = drawCeremonyInvitationBlock(ctx, L, w, cfg, { backlit: false });

    // Quiet engraved monogram ornament filling the lower archival margin cleanly
    const divY = curY + 14;
    if (divY + 34 < h - 22) {
      ctx.strokeStyle = 'rgba(26, 44, 38, 0.18)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(w * 0.5 - safeW * 0.36, divY);
      ctx.lineTo(w * 0.5 + safeW * 0.36, divY);
      ctx.stroke();

      ctx.fillStyle = '#7b6844';
      ctx.font = 'italic 500 13px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(cfg.couple.monogram || 'K · F', w * 0.5, divY + 8);

      ctx.fillStyle = '#6c7a74';
      ctx.font = '400 7.6px "Space Grotesk", sans-serif';
      ctx.fillText('TURN OVER FOR SCHEDULE & ATTIRE', w * 0.5, divY + 25);
    }
  } else {
    // VERSO: Full Order of the Evening + Attire Swatches
    let curY = L.py + 8;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#8b6828';
    ctx.font = '500 8.5px "Space Grotesk", sans-serif';
    ctx.fillText('ORDER OF THE EVENING · OCTOBER 9, 2027', L.px, curY);
    curY += 18;

    (cfg.schedule || []).forEach((s) => {
      ctx.fillStyle = '#8b6828';
      ctx.font = '500 10px "Space Grotesk", sans-serif';
      ctx.fillText(s.time, L.px, curY + 2);

      ctx.fillStyle = '#15221e';
      ctx.font = 'italic 500 16.5px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(s.title, L.px + 48, curY);

      ctx.fillStyle = '#475650';
      ctx.font = '400 9px "Space Grotesk", sans-serif';
      const dl = wrapText(ctx, s.detail, L.pw - 54, 2);
      dl.forEach((ln, li) => ctx.fillText(ln, L.px + 48, curY + 19 + li * 12));
      curY += 24 + dl.length * 12 + 10;
    });

    curY += 6;
    ctx.strokeStyle = 'rgba(26, 44, 38, 0.22)';
    ctx.beginPath(); ctx.moveTo(L.px, curY); ctx.lineTo(L.px + L.pw, curY); ctx.stroke();
    curY += 12;

    ctx.fillStyle = '#8b6828';
    ctx.font = '500 8.5px "Space Grotesk", sans-serif';
    ctx.fillText(`ATTIRE · ${cfg.attire.title.toUpperCase()}`, L.px, curY);
    curY += 14;

    ctx.fillStyle = '#475650';
    ctx.font = '400 9px "Space Grotesk", sans-serif';
    const al = wrapText(ctx, cfg.attire.note, L.pw - 20, 2);
    al.forEach((ln, li) => ctx.fillText(ln, L.px, curY + li * 12));
    curY += al.length * 12 + 12;

    // Painted Dress Code Swatches
    (cfg.attire.swatches || []).forEach((sw, si) => {
      const sx = L.px + si * Math.min(72, L.pw / 5);
      ctx.fillStyle = sw.hex;
      ctx.beginPath(); ctx.arc(sx + 8, curY + 8, 7, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(22, 36, 31, 0.25)';
      ctx.stroke();
      ctx.fillStyle = '#3b4a44';
      ctx.font = '400 7.5px "Space Grotesk", sans-serif';
      ctx.fillText(sw.name.split(' ')[1] || sw.name, sx, curY + 20);
    });
  }
  ctx.restore();
}

function drawCeremonyPlateBacklit(ctx, m, w, h, { cfg, images }) {
  const L = getCeremonyLayout(m, w, h);

  ctx.save();
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
  glow.addColorStop(0, '#fff9e6');
  glow.addColorStop(0.65, '#f2d9a4');
  glow.addColorStop(1, '#dfc085');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#5c421a';
  ctx.font = '500 7.8px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HELD TO THE LIGHT  ·  THE PALM HOUSE CONSERVATORY, EDINBURGH', w * 0.5, m.artY * 0.52);

  // Full radiant golden-hour conservatory photograph at exact 1:1 registered coordinates!
  ctx.fillStyle = '#fffdf7';
  ctx.fillRect(L.px, L.py, L.pw, L.frameH);
  drawPhotoCover(ctx, images['./photos/story-conservatory.jpg'], L.imgX, L.imgY, L.imgW, L.imgH, { mono: false, focusY: L.focusY });

  // Exact same formal invitation typography block (0px vertical shift, thumb-safe margins!)
  const { curY, safeW } = drawCeremonyInvitationBlock(ctx, L, w, cfg, { backlit: true });

  // Backlit bleed-through of Verso's Evening Schedule times & painted attire palette!
  const divY = curY + 14;
  if (divY + 42 < h - 18) {
    ctx.strokeStyle = 'rgba(108, 79, 32, 0.32)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(w * 0.5 - safeW * 0.42, divY);
    ctx.lineTo(w * 0.5 + safeW * 0.42, divY);
    ctx.stroke();

    const timesLine = (cfg.schedule || []).map((s) => `${s.time} ${s.title.split(' ')[0]}`).join('  ·  ');
    ctx.fillStyle = '#5c421a';
    ctx.font = '500 7.6px "Space Grotesk", sans-serif';
    const tl = wrapText(ctx, timesLine.toUpperCase(), safeW, 2);
    tl.forEach((ln, li) => ctx.fillText(ln, w * 0.5, divY + 9 + li * 11));

    const sws = cfg.attire?.swatches || [];
    if (sws.length) {
      const swY = divY + 13 + tl.length * 11 + 8;
      const step = 20;
      const startX = w * 0.5 - ((sws.length - 1) * step) * 0.5;
      sws.forEach((sw, i) => {
        ctx.fillStyle = sw.hex;
        ctx.beginPath();
        ctx.arc(startX + i * step, swY, 5.2, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = 'rgba(76, 56, 28, 0.35)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      });
    }
  }
  ctx.restore();
}

/* ============================================================================
 * UNIFIED PUBLIC RENDERERS FOR ALL 5 PLATES
 * ============================================================================ */

const PLATE_LABELS = [
  'PLATE I · COVER',
  'PLATE II · BEFORE THEY MET',
  'PLATE III · HOW THEY MET',
  'PLATE IV · 35MM CONTACT SHEET',
  'PLATE V · THE WEDDING DAY'
];

export function renderPlateSide(canvas, w, h, dpr, { plateIdx = 0, side = 'front', cfg, images = {}, sheetPage = 0 }) {
  canvas.width = Math.max(1, Math.round(w * dpr));
  canvas.height = Math.max(1, Math.round(h * dpr));
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const m = getBroadsheetMetrics(w, h);
  drawCottonBase(ctx, w, h, side, PLATE_LABELS[plateIdx] || PLATE_LABELS[0]);

  if (plateIdx === 0) {
    drawCoverArtwork(ctx, m, { side, backlit: false });
    drawCoverFooter(ctx, m, w, h, { side, cfg });
  } else if (plateIdx === 1) {
    drawBeforePlateFlat(ctx, m, w, h, { side, cfg, images });
  } else if (plateIdx === 2) {
    drawStoryPlateFlat(ctx, m, w, h, { side, cfg, images });
  } else if (plateIdx === 3) {
    drawContactPlateFlat(ctx, m, w, h, { side, cfg, images, sheetPage });
  } else {
    drawCeremonyPlateFlat(ctx, m, w, h, { side, cfg, images });
  }

  drawNewspaperFoldCrease(ctx, w, h);
}

/** Plate 0 backlit optical artwork layers (true horizontal mirroring fusion) */
export function renderCoverArtworkLayer(canvas, m, dpr, { side }) {
  canvas.width = Math.max(1, Math.round(m.artW * dpr));
  canvas.height = Math.max(1, Math.round(m.artH * dpr));
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, m.artW, m.artH);
  drawCoverArtwork(ctx, { artX: 0, artY: 0, artW: m.artW, artH: m.artH }, { side, backlit: true });
}

/** Plates 1–4 backlit fused sheet layer (illuminates both halves + full glowing Portra photos through the paper!) */
export function renderBacklitFusionLayer(canvas, w, h, dpr, { plateIdx, cfg, images = {}, sheetPage = 0 }) {
  canvas.width = Math.max(1, Math.round(w * dpr));
  canvas.height = Math.max(1, Math.round(h * dpr));
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const m = getBroadsheetMetrics(w, h);
  if (plateIdx === 1) drawBeforePlateBacklit(ctx, m, w, h, { cfg, images });
  else if (plateIdx === 2) drawStoryPlateBacklit(ctx, m, w, h, { cfg, images });
  else if (plateIdx === 3) drawContactPlateBacklit(ctx, m, w, h, { cfg, images, sheetPage });
  else if (plateIdx === 4) drawCeremonyPlateBacklit(ctx, m, w, h, { cfg, images });
  drawNewspaperFoldCrease(ctx, w, h);
}

export function drawBacklitWatermarkFooter(ctx, m, w, cfg, alpha) {
  if (alpha <= 0.02) return;
  const cx = w * 0.5;
  const y = m.footY;
  const fw = w - m.padX * 2;
  const fh = m.footH;

  ctx.save();
  ctx.globalAlpha = alpha;
  const bg = ctx.createLinearGradient(0, y - 4, 0, y + fh + 10);
  bg.addColorStop(0, 'rgba(255, 244, 214, 0.99)');
  bg.addColorStop(1, 'rgba(244, 218, 166, 0.98)');
  ctx.fillStyle = bg;
  ctx.fillRect(m.padX - 6, y - 2, fw + 12, fh + 10);

  ctx.strokeStyle = 'rgba(66, 86, 62, 0.36)';
  ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(m.padX, y + 2); ctx.lineTo(w - m.padX, y + 2); ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const textMaxW = Math.max(160, fw - 48);
  ctx.fillStyle = '#31443c';
  const bSize = fw < 340 ? 10.8 : 12.6;
  ctx.font = `italic 400 ${bSize}px "Cormorant Garamond", Georgia, serif`;
  const bLines = wrapText(ctx, cfg.couple.blessing, textMaxW, 3);
  bLines.forEach((ln, li) => ctx.fillText(ln, cx, y + 9 + li * (bSize + 2.5)));

  const dateY = y + 11 + bLines.length * (bSize + 2.5) + 4;
  ctx.fillStyle = '#15221e';
  ctx.font = `500 ${fw < 340 ? 8.2 : 9.6}px "Space Grotesk", sans-serif`;
  const dLines = wrapText(ctx, `${cfg.dateDisplay} · ${cfg.venue.name}`, textMaxW, 2);
  dLines.forEach((ln, li) => ctx.fillText(ln, cx, dateY + li * 12));

  ctx.fillStyle = '#5c4d2e';
  ctx.font = `italic 400 ${fw < 340 ? 10.8 : 12.5}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(cfg.venue.region, cx, dateY + dLines.length * 12 + 2);
  ctx.restore();
}
