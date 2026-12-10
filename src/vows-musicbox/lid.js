/**
 * Music Box — The Closed Heirloom Lid (Landing Canvas).
 *
 * A sunlit travertine & linen tabletop with softly swaying botanical leaf
 * shadows. Centered rests a celadon-emerald lacquered music box inlaid with
 * champagne brass trim, corner clasps, and an engraved nameplate — carrying
 * the guest's name ("For Aunt Mira") when ?to= is provided.
 *
 * Tapping or clicking the brass clasp pops the latch, lifts the lid in
 * smooth perspective onto warm amber interior light, and hands off seamlessly
 * into the open music box stage.
 */

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (t) => t * t * (3 - 2 * t);

export default class Lid {
  constructor(cfg, guestName, onUnlatch) {
    this.cfg = cfg;
    this.guestName = guestName;
    this.onUnlatch = onUnlatch;
    this.canvas = document.getElementById('lid-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.state = 'idle'; // idle | opening | done
    this.openT = 0;
    this.entered = false;
    this.start = performance.now();
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.pointer = { x: 0.5, y: 0.5 };

    const claspBtn = document.getElementById('lid-clasp');
    claspBtn.addEventListener('click', () => this.open());

    // Clicking directly on the box itself also unlatches it intuitively
    this.canvas.addEventListener('click', (e) => {
      if (this.state !== 'idle') return;
      const m = this.metrics();
      if (Math.abs(e.clientX - m.cx) < m.bw * 0.55 && Math.abs(e.clientY - m.cy) < m.bh * 0.6) {
        this.open();
      }
    });

    window.addEventListener('pointermove', this._onMove = (e) => {
      this.pointer.x = e.clientX / Math.max(1, innerWidth);
      this.pointer.y = e.clientY / Math.max(1, innerHeight);
    }, { passive: true });

    window.__boxLid = this; // test handle
    this._loop = this.loop.bind(this);
    requestAnimationFrame(this._loop);
  }

  open() {
    if (this.state !== 'idle') return;
    this.state = 'opening';
    this.openT = performance.now();
    document.getElementById('lid')?.classList.add('opening');
  }

  metrics() {
    const w = innerWidth;
    const h = innerHeight;
    const mobile = w < 640;
    const bw = Math.min(w * (mobile ? 0.8 : 0.44), 480);
    const bh = Math.min(bw * 0.68, h * (mobile ? 0.34 : 0.42));
    return {
      w,
      h,
      mobile,
      bw,
      bh,
      cx: w / 2,
      cy: h * (mobile ? 0.54 : 0.56)
    };
  }

  loop() {
    if (this.state === 'done' || !this.canvas.isConnected) return;
    requestAnimationFrame(this._loop);

    const m = this.metrics();
    const { w, h, bw, bh, cx, cy } = m;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    if (this.canvas.width !== Math.round(w * dpr) || this.canvas.height !== Math.round(h * dpr)) {
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
    }

    const ctx = this.ctx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const t = this.reduced ? 0 : (performance.now() - this.start) / 1000;

    // 1) Sunlit travertine / warm linen tabletop
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#f7f3ea');
    bg.addColorStop(0.55, '#ede7da');
    bg.addColorStop(1, '#e1d8c6');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle linen weave lines
    ctx.strokeStyle = 'rgba(130, 118, 96, 0.045)';
    ctx.lineWidth = 1;
    for (let y = 0; y < h; y += 14) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Warm morning sunbeam shaft across upper-right to lower-left
    const beam = ctx.createRadialGradient(w * 0.78, h * 0.14, 0, w * 0.66, h * 0.4, Math.max(w, h) * 0.75);
    beam.addColorStop(0, 'rgba(255, 248, 224, 0.75)');
    beam.addColorStop(0.5, 'rgba(255, 240, 206, 0.25)');
    beam.addColorStop(1, 'rgba(255, 240, 206, 0)');
    ctx.fillStyle = beam;
    ctx.fillRect(0, 0, w, h);

    // Dappled swaying botanical leaf shadows in the corners
    this.drawLeafShadows(ctx, w, h, t);

    // Opening progress
    let open = 0;
    if (this.state === 'opening') {
      const dur = this.reduced ? 380 : 1250;
      open = ease(clamp((performance.now() - this.openT) / dur, 0, 1));
      if (open >= 0.58 && !this.entered) {
        this.entered = true;
        this.onUnlatch();
        setTimeout(() => { this.state = 'done'; }, this.reduced ? 300 : 900);
      }
    }

    // Gentle pointer sheen angle
    const px = (this.pointer.x - 0.5) * 18;
    const py = (this.pointer.y - 0.5) * 12;

    // 2) Cast shadow of the music box onto the sunlit linen
    const bx = cx - bw / 2;
    const by = cy - bh / 2;
    const wallH = Math.max(24, bh * 0.16);

    ctx.save();
    ctx.fillStyle = 'rgba(28, 38, 34, 0.2)';
    ctx.filter = 'blur(18px)';
    ctx.beginPath();
    ctx.roundRect(bx + 10, by + wallH + 10, bw, bh, 12);
    ctx.fill();
    ctx.restore();

    // 3) Lower mahogany/celadon box base skirt (gives 3D physical thickness)
    const skirtGrad = ctx.createLinearGradient(bx, by + bh - 6, bx, by + bh + wallH);
    skirtGrad.addColorStop(0, '#162d28');
    skirtGrad.addColorStop(1, '#0e1f1b');
    ctx.fillStyle = skirtGrad;
    ctx.beginPath();
    ctx.roundRect(bx, by + bh - 12, bw, wallH + 12, [0, 0, 10, 10]);
    ctx.fill();

    // Brass feet peeking below the base corners
    ctx.fillStyle = '#c8a45c';
    ctx.beginPath();
    ctx.roundRect(bx + 18, by + bh + wallH - 2, 22, 6, 3);
    ctx.roundRect(bx + bw - 40, by + bh + wallH - 2, 22, 6, 3);
    ctx.fill();

    // Brass keyhole / front latch plate on the box skirt
    const kcx = cx;
    const kcy = by + bh + wallH * 0.42;
    ctx.fillStyle = '#d4b26a';
    ctx.beginPath();
    ctx.roundRect(kcx - 22, kcy - 9, 44, 18, 4);
    ctx.fill();
    ctx.strokeStyle = '#8b6c30';
    ctx.lineWidth = 1;
    ctx.stroke();
    // Tiny keyhole cutout
    ctx.fillStyle = '#132622';
    ctx.beginPath();
    ctx.arc(kcx, kcy - 1, 3.2, 0, TAU);
    ctx.fill();
    ctx.fillRect(kcx - 1.5, kcy, 3, 5.5);

    // Tiny brass winding key peeking out on the right side of the closed box!
    ctx.save();
    ctx.translate(bx + bw, by + bh + wallH * 0.36);
    ctx.fillStyle = '#b99449';
    ctx.fillRect(0, -3, 14, 6);
    ctx.strokeStyle = '#d4b26a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(22, -7, 7, 5, -0.25, 0, TAU);
    ctx.ellipse(22, 7, 7, 5, 0.25, 0, TAU);
    ctx.stroke();
    ctx.restore();

    // 4) Warm glowing interior revealed as the lid swings upward on its back hinge
    if (open > 0.02) {
      const inner = ctx.createRadialGradient(cx, cy + bh * 0.1, 0, cx, cy, bw * 0.62);
      inner.addColorStop(0, '#fff2d0');
      inner.addColorStop(0.55, '#f0ce8b');
      inner.addColorStop(1, '#203d36');
      ctx.fillStyle = inner;
      ctx.beginPath();
      ctx.roundRect(bx + 6, by + 6, bw - 12, bh - 12, 8);
      ctx.fill();

      // Hint of the brass cylinder gleaming inside as the lid lifts
      ctx.save();
      ctx.globalAlpha = clamp(open * 1.4, 0, 0.85);
      const cylGrad = ctx.createLinearGradient(0, cy - 12, 0, cy + 20);
      cylGrad.addColorStop(0, '#9c7835');
      cylGrad.addColorStop(0.45, '#f4dca0');
      cylGrad.addColorStop(1, '#7c5d24');
      ctx.fillStyle = cylGrad;
      ctx.beginPath();
      ctx.roundRect(cx - bw * 0.26, cy - 10, bw * 0.52, 28, 6);
      ctx.fill();
      ctx.restore();
    }

    // 5) The lacquered celadon lid (hinged along its top edge: vertical foreshortening as it opens)
    const lidScaleY = Math.max(0.02, 1 - open * 0.96);
    if (lidScaleY > 0.03) {
      ctx.save();
      ctx.translate(cx, by);
      ctx.scale(1, lidScaleY);
      ctx.translate(-cx, -by);

      // Deep celadon lacquer top face with subtle sheen
      const lidGrad = ctx.createLinearGradient(bx + px, by + py, bx + bw + px, by + bh + py);
      lidGrad.addColorStop(0, '#294c44');
      lidGrad.addColorStop(0.48, '#1e3a34');
      lidGrad.addColorStop(1, '#142924');
      ctx.fillStyle = lidGrad;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 10);
      ctx.fill();

      // Subtle bevel edge highlight
      ctx.strokeStyle = 'rgba(232, 206, 148, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Recessed inner brass filigree border
      ctx.strokeStyle = 'rgba(212, 178, 106, 0.55)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect(bx + 14, by + 14, bw - 28, bh - 28, 6);
      ctx.stroke();

      // Corner brass rosette ornaments
      for (const [ox, oy] of [
        [bx + 14, by + 14],
        [bx + bw - 14, by + 14],
        [bx + 14, by + bh - 14],
        [bx + bw - 14, by + bh - 14]
      ]) {
        ctx.fillStyle = '#d4b26a';
        ctx.beginPath();
        ctx.arc(ox, oy, 3.2, 0, TAU);
        ctx.fill();
      }

      // Centered inlaid champagne-brass nameplate dimensions
      const pw = Math.min(bw * 0.62, 276);
      const ph = Math.min(bh * 0.48, 114);

      // Delicate symmetrical botanical sprig engravings flanking the plaque
      ctx.strokeStyle = 'rgba(212, 178, 106, 0.42)';
      ctx.lineWidth = 1;
      for (const dir of [-1, 1]) {
        const sx = cx + dir * (pw / 2 + 12);
        const ex = bx + (dir === 1 ? bw - 26 : 26);
        const len = Math.abs(ex - sx);
        if (len < 16) continue;
        ctx.beginPath();
        ctx.moveTo(sx, cy);
        ctx.quadraticCurveTo(sx + dir * len * 0.5, cy - 4, ex, cy);
        ctx.stroke();
        for (let k = 0.28; k <= 0.78; k += 0.25) {
          const lx = sx + dir * len * k;
          for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(lx, cy - 1);
            ctx.quadraticCurveTo(lx + dir * 6, cy + side * 8, lx + dir * 13, cy + side * 4);
            ctx.quadraticCurveTo(lx + dir * 6, cy + side * 1, lx, cy - 1);
            ctx.stroke();
          }
        }
      }

      // Centered inlaid champagne-brass nameplate
      const pGrad = ctx.createLinearGradient(cx - pw / 2, cy - ph / 2, cx + pw / 2, cy + ph / 2);
      pGrad.addColorStop(0, '#ead49d');
      pGrad.addColorStop(0.5, '#d4b26a');
      pGrad.addColorStop(1, '#ba944a');
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.roundRect(cx - pw / 2, cy - ph / 2, pw, ph, 5);
      ctx.fill();

      // Plaque inner bevel + 4 tiny brass rivets
      ctx.strokeStyle = 'rgba(70, 52, 22, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(cx - pw / 2 + 5, cy - ph / 2 + 5, pw - 10, ph - 10, 3);
      ctx.stroke();

      for (const [rx, ry] of [
        [cx - pw / 2 + 10, cy - ph / 2 + 10],
        [cx + pw / 2 - 10, cy - ph / 2 + 10],
        [cx - pw / 2 + 10, cy + ph / 2 - 10],
        [cx + pw / 2 - 10, cy + ph / 2 - 10]
      ]) {
        ctx.fillStyle = '#8b6a2c';
        ctx.beginPath();
        ctx.arc(rx, ry, 2, 0, TAU);
        ctx.fill();
      }

      // Engraved text on the brass plaque
      ctx.textAlign = 'center';
      ctx.fillStyle = '#2d2414';
      const monoSize = Math.round(clamp(ph * 0.28, 20, 30));
      ctx.font = `italic 500 ${monoSize}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText(
        `${this.cfg.couple.groom.name} & ${this.cfg.couple.bride.name}`,
        cx,
        cy + (this.guestName ? -4 : 3),
        pw - 28
      );

      if (this.guestName) {
        ctx.fillStyle = '#4a381b';
        ctx.font = `italic 600 ${Math.round(clamp(ph * 0.16, 13, 16))}px "Cormorant Garamond", Georgia, serif`;
        ctx.fillText(`For ${this.guestName}`, cx, cy + ph * 0.24, pw - 30);
      } else {
        ctx.fillStyle = 'rgba(58, 43, 20, 0.72)';
        ctx.font = `500 ${Math.round(clamp(ph * 0.11, 9, 11))}px "Space Grotesk", sans-serif`;
        ctx.fillText((this.cfg.lid?.engraving || 'KEEPSAKE EDITION').toUpperCase(), cx, cy + ph * 0.25, pw - 30);
      }

      // Tiny subtle clasp tongue at the front lip of the lid
      ctx.fillStyle = '#ead49d';
      ctx.beginPath();
      ctx.roundRect(cx - 12, by + bh - 8, 24, 12, 3);
      ctx.fill();

      ctx.textAlign = 'left';
      ctx.restore();
    }

    // 6) Warm luminous veil as the lid completes its swing
    if (open > 0.42) {
      const flood = ease((open - 0.42) / 0.58);
      const fg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(w, h) * 0.65);
      fg.addColorStop(0, `rgba(250, 244, 232, ${flood})`);
      fg.addColorStop(1, `rgba(242, 238, 229, ${flood * 0.94})`);
      ctx.fillStyle = fg;
      ctx.fillRect(0, 0, w, h);
    }

    // Soft edge vignette
    const vig = ctx.createRadialGradient(w / 2, h / 2, h * 0.42, w / 2, h / 2, h * 1.05);
    vig.addColorStop(0, 'rgba(30, 42, 36, 0)');
    vig.addColorStop(1, 'rgba(30, 42, 36, 0.12)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  drawLeafShadows(ctx, w, h, t) {
    const drawSprig = (x0, y0, angle, scale, sway) => {
      ctx.save();
      ctx.translate(x0, y0);
      ctx.rotate(angle + sway * 0.04);
      ctx.scale(scale, scale);
      ctx.filter = 'blur(4px)';
      ctx.fillStyle = 'rgba(30, 46, 40, 0.055)';
      ctx.strokeStyle = 'rgba(30, 46, 40, 0.055)';
      ctx.lineWidth = 3.5;
      // Gently arching main branch stem
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(110, -18, 240, 14);
      ctx.stroke();
      // Alternating tapered olive / eucalyptus leaves along both sides of the stem
      const leaves = [
        [44, -6, -0.75, 44, 13], [68, -9, 0.65, 48, 14],
        [102, -10, -0.68, 52, 15], [134, -8, 0.58, 46, 13],
        [168, -2, -0.58, 44, 12], [198, 5, 0.5, 38, 11],
        [232, 12, 0.08, 36, 10]
      ];
      for (const [lx, ly, la, lw, lh] of leaves) {
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(la);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(lw * 0.45, -lh, lw, 0);
        ctx.quadraticCurveTo(lw * 0.45, lh, 0, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    };
    const s1 = Math.sin(t * 0.52);
    const s2 = Math.cos(t * 0.46);
    drawSprig(-24, h * 0.03, 0.58, Math.min(w, h) / 760, s1);
    drawSprig(w + 26, h * 0.96, -2.42, Math.min(w, h) / 760, s2);
  }

  dispose() {
    window.removeEventListener('pointermove', this._onMove);
  }
}
