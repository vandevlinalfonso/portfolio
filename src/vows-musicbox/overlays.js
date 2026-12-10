/**
 * Music Box — Velvet Drawer Overlays & Tactile Cards.
 *
 *  - showDetails:   The Day & Venue (live countdown, schedule, dress code swatches, .ics export)
 *  - showPrints:    3D-flippable Keepsake Prints deck (supports real photos or illustrated tintypes)
 *  - openWriter:    Diegetic RSVP with live 5-tine pentatonic Chime Composer + punched ribbon launch
 *  - showSongbook:  Unabridged scrollable archive of every wish with playable ▶ chimes
 *  - showWishPop:   Floating paper note above tapped brass cylinder pin-clusters
 *  - showReveal:    Grand Encore Reveal with gold-sweep names, countdown, vow & drifting petals
 */

import { gsap } from 'gsap';
import { submitRsvp, getOwnRsvp } from './store.js';
import { COMPOSER_TINES, COMPOSER_LABELS } from './synth.js';

const TAU = Math.PI * 2;

/* ---------- shared helpers ---------- */

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function buildIcs(cfg) {
  const fmt = (iso) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const start = fmt(cfg.date);
  const end = fmt(cfg.dateEnd || new Date(new Date(cfg.date).getTime() + 6 * 3600000).toISOString());
  const cal = cfg.details?.calendar || {};
  const title = (cal.title || `${cfg.couple.groom.name} & ${cfg.couple.bride.name}'s Wedding`).replace(/[\r\n]/g, ' ');
  const loc = `${cfg.details.venue.name}, ${cfg.details.venue.address}`.replace(/[\r\n]/g, ' ');
  const desc = (cal.description || `${cfg.dateDisplay} · ${loc}`).replace(/[\r\n]/g, '\\n');
  const uid = `${(cfg.hashtag || 'vows').replace(/[^a-z0-9]/gi, '').toLowerCase()}-${start}@vows`;
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Vows//Music Box Invitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${fmt(new Date().toISOString())}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${title}`,
    `LOCATION:${loc}`,
    `DESCRIPTION:${desc}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
}

function mountCountdown(host, targetIso) {
  if (!host) return () => {};
  const target = new Date(targetIso).getTime();
  const units = [['Days', 86400000], ['Hours', 3600000], ['Min', 60000], ['Sec', 1000]];
  host.innerHTML = units.map(([u]) => `<div class="cd"><b data-u="${u}">0</b><span>${u}</span></div>`).join('');
  let timer = 0;
  let alive = true;
  const tick = () => {
    if (!alive || !host.isConnected) return;
    let diff = target - Date.now();
    if (diff <= 0) {
      host.innerHTML = '<div class="cd"><b>Today!</b><span>The day is here</span></div>';
      return;
    }
    for (const [u, ms] of units) {
      const v = Math.floor(diff / ms);
      diff -= v * ms;
      const el = host.querySelector(`[data-u="${u}"]`);
      if (el) el.textContent = v;
    }
    timer = setTimeout(tick, 1000);
  };
  tick();
  return () => { alive = false; clearTimeout(timer); };
}

export function motifDotsHTML(motif = [0, 2, 4]) {
  return `<span class="motif-dots" aria-hidden="true">${motif.map((n) =>
    `<i style="--n:${n}" title="${COMPOSER_LABELS[n] || 'D'}"></i>`).join('')}</span>`;
}

/* ---------- 1) Guest wish popover (beside desktop tune card or above mobile pill) ---------- */

let popEl = null;
let popTimer = 0;

export function showWishPop(wish, x, y, cfg, { side = 'top' } = {}) {
  hideWishPop();
  popEl = document.createElement('div');
  popEl.className = `wish-pop${side === 'right' ? ' side-right' : ''}`;
  const sideName = wish.side === 'bride' ? cfg.couple.bride.name : cfg.couple.groom.name;
  popEl.innerHTML = `
    <p>${escapeHtml(wish.message || '(a quiet wish, punched in brass)')}</p>
    ${wish.song ? `<div class="wp-song">♪ ${escapeHtml(wish.song)}</div>` : ''}
    <div class="wp-meta">
      <span class="wp-name">${escapeHtml(wish.name)} ${motifDotsHTML(wish.motif)}</span>
      <span class="wp-side">${sideName}'s side${wish.mine ? ' · yours' : ''}</span>
    </div>`;
  document.body.appendChild(popEl);

  if (side === 'right') {
    const yy = Math.min(innerHeight - 110, Math.max(120, y));
    popEl.style.left = `${Math.min(innerWidth - 350, x + 16)}px`;
    popEl.style.top = `${yy}px`;
    gsap.fromTo(popEl,
      { opacity: 0, xPercent: 0, yPercent: -50, x: -10 },
      { opacity: 1, xPercent: 0, yPercent: -50, x: 0, duration: 0.32, ease: 'power3.out' });
  } else {
    const pad = 14;
    popEl.style.left = `${Math.min(innerWidth - 170 - pad, Math.max(170 + pad, x))}px`;
    popEl.style.top = `${Math.max(165, y - 14)}px`;
    gsap.fromTo(popEl,
      { opacity: 0, xPercent: -50, yPercent: -100, y: 10 },
      { opacity: 1, xPercent: -50, yPercent: -100, y: 0, duration: 0.32, ease: 'power3.out' });
  }

  clearTimeout(popTimer);
  popTimer = setTimeout(hideWishPop, 5200);
}

export function hideWishPop() {
  if (!popEl) return;
  const el = popEl;
  popEl = null;
  clearTimeout(popTimer);
  const isRight = el.classList.contains('side-right');
  gsap.to(el, isRight
    ? { opacity: 0, xPercent: 0, yPercent: -50, x: -6, duration: 0.22, onComplete: () => el.remove() }
    : { opacity: 0, xPercent: -50, yPercent: -100, y: 8, duration: 0.22, onComplete: () => el.remove() });
}

/* ---------- 2) The Day & Venue Drawer (never gated) ---------- */

export function showDetails(cfg) {
  return new Promise((resolve) => {
    hideWishPop();
    const d = cfg.details;
    const dress = d.dressCode || null;
    const el = document.createElement('div');
    el.id = 'details';
    el.innerHTML = `
      <div class="det-card" role="dialog" aria-label="The Day and Venue">
        <button class="det-close" aria-label="Close">×</button>
        <div class="det-kicker">${escapeHtml(d.kicker || 'The Day & Venue')}</div>
        <div class="det-date">${escapeHtml(cfg.dateDisplay)}</div>
        <div class="det-count" id="det-count"></div>
        <div class="det-events">
          ${d.events.map((ev) => `
            <div class="det-ev">
              <b>${escapeHtml(ev.time)}</b>
              <span>${escapeHtml(ev.name)}</span>
              <i>${escapeHtml(ev.place)} · ${escapeHtml(ev.note)}</i>
            </div>`).join('')}
        </div>
        <div class="det-venue">
          <div>
            <b>${escapeHtml(d.venue.name)}</b><br>
            <span>${escapeHtml(d.venue.address)}</span>
          </div>
          <div class="det-actions">
            <a class="det-btn" href="${escapeHtml(d.venue.mapsUrl)}" target="_blank" rel="noopener">Open in Maps ↗</a>
            <button type="button" class="det-btn det-btn-primary" id="det-ics">+ Add to Calendar (.ics)</button>
          </div>
        </div>
        ${dress ? `
          <div class="det-dress">
            <div class="det-kicker">Dress Code · ${escapeHtml(dress.title)}</div>
            <div class="det-swatches">
              ${(dress.swatches || []).map((sw) => `
                <div class="swatch">
                  <i style="background:${escapeHtml(sw.hex)}"></i>
                  <span>${escapeHtml(sw.name)}</span>
                </div>`).join('')}
            </div>
            <p class="det-dress-note">${escapeHtml(dress.note)}</p>
          </div>` : ''}
        <div class="det-note">Kindly reply before ${escapeHtml(d.rsvp.deadline)} — your note punches three chimes onto their song.</div>
      </div>`;
    document.body.appendChild(el);

    const stopCd = mountCountdown(el.querySelector('#det-count'), cfg.date);
    const card = el.querySelector('.det-card');
    gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    gsap.fromTo(card, { y: 28, scale: 0.96 }, { y: 0, scale: 1, duration: 0.44, ease: 'power3.out', clearProps: 'opacity,transform' });

    // One-tap client-side .ics calendar download
    const icsBtn = el.querySelector('#det-ics');
    icsBtn.addEventListener('click', () => {
      const blob = new Blob([buildIcs(cfg)], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${cfg.couple.groom.name}-${cfg.couple.bride.name}-Wedding.ics`.toLowerCase();
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      icsBtn.textContent = 'Saved to Calendar ✓';
      icsBtn.classList.add('saved');
    });

    const close = () => {
      stopCd();
      gsap.to(el, { opacity: 0, duration: 0.22, onComplete: () => el.remove() });
      resolve();
    };
    el.querySelector('.det-close').addEventListener('click', close);
    el.addEventListener('click', (e) => { if (e.target === el) close(); });
    window.addEventListener('keydown', function esc(e) {
      if (e.key === 'Escape') { close(); window.removeEventListener('keydown', esc); }
    });
  });
}

/* ---------- 3) Keepsake Prints — 3D Flippable Tintype Deck ---------- */

/** Bespoke warm botanical/sepia tintype scenes when config print `src` is empty */
function drawTintype(ctx, w, h, id) {
  // Warm sepia/celadon vintage print wash
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  if (id === 'bookshop') {
    bg.addColorStop(0, '#304347');
    bg.addColorStop(1, '#d8be98');
  } else if (id === 'ferry') {
    bg.addColorStop(0, '#c69a72');
    bg.addColorStop(0.55, '#ebd6b0');
    bg.addColorStop(1, '#4c686a');
  } else if (id === 'kyoto') {
    bg.addColorStop(0, '#443c44');
    bg.addColorStop(0.6, '#b88868');
    bg.addColorStop(1, '#313f3a');
  } else {
    bg.addColorStop(0, '#22383a');
    bg.addColorStop(0.65, '#4b6c65');
    bg.addColorStop(1, '#e8cfa0');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  if (id === 'bookshop') {
    // Cozy lit Lisbon corner bookshop in October rain
    ctx.strokeStyle = 'rgba(232, 240, 244, 0.28)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 24; i++) {
      const rx = ((i * 37.3) % w);
      const ry = ((i * 23.7) % (h * 0.8));
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 16);
      ctx.stroke();
    }
    ctx.fillStyle = '#e7d7be';
    ctx.fillRect(w * 0.14, h * 0.18, w * 0.72, h * 0.72);
    // Warm window glow + subtle muntins & bookshelves
    const wg = ctx.createRadialGradient(w * 0.5, h * 0.62, 6, w * 0.5, h * 0.62, w * 0.44);
    wg.addColorStop(0, 'rgba(255, 224, 152, 0.92)');
    wg.addColorStop(1, 'rgba(255, 224, 152, 0)');
    ctx.fillStyle = wg;
    ctx.fillRect(0, h * 0.2, w, h * 0.8);
    ctx.fillStyle = '#f8d89a';
    ctx.fillRect(w * 0.23, h * 0.38, w * 0.54, h * 0.46);
    ctx.fillStyle = 'rgba(54, 42, 32, 0.35)';
    for (let row = 0; row < 2; row++) {
      const sy = h * (0.5 + row * 0.14);
      ctx.fillRect(w * 0.26, sy, w * 0.48, 2);
      for (let b = 0; b < 8; b++) {
        ctx.fillRect(w * 0.28 + b * (w * 0.056), sy - 9 - (b % 3) * 3, w * 0.036, 9 + (b % 3) * 3);
      }
    }
    // Scalloped celadon awning
    ctx.fillStyle = '#24453d';
    ctx.fillRect(w * 0.1, h * 0.28, w * 0.8, h * 0.1);
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.arc(w * (0.15 + i * 0.1), h * 0.38, w * 0.05, 0, Math.PI);
      ctx.fill();
    }
    // Wet pavement reflection
    ctx.fillStyle = '#334040';
    ctx.fillRect(0, h * 0.84, w, h * 0.16);
    ctx.fillStyle = 'rgba(255, 220, 148, 0.25)';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.91, w * 0.28, 7, 0, 0, TAU);
    ctx.fill();
    // Shared umbrella + graceful silhouettes
    ctx.fillStyle = '#b95f50';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.62, w * 0.14, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#6c392e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.62);
    ctx.lineTo(w * 0.5, h * 0.76);
    ctx.stroke();
    ctx.fillStyle = '#1b2c28';
    ctx.beginPath();
    ctx.arc(w * 0.44, h * 0.67, 7, 0, TAU);
    ctx.arc(w * 0.56, h * 0.68, 6.8, 0, TAU);
    ctx.fill();
    // Groom coat & Bride A-line silhouette
    ctx.beginPath();
    ctx.moveTo(w * 0.41, h * 0.72);
    ctx.lineTo(w * 0.47, h * 0.72);
    ctx.lineTo(w * 0.46, h * 0.85);
    ctx.lineTo(w * 0.42, h * 0.85);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w * 0.54, h * 0.73);
    ctx.lineTo(w * 0.58, h * 0.73);
    ctx.lineTo(w * 0.61, h * 0.85);
    ctx.lineTo(w * 0.51, h * 0.85);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'ferry') {
    // Sunset sun + Tagus river ferry deck rail + two leaning silhouettes
    ctx.fillStyle = '#fff1cc';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.4, 28, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#3c585a';
    ctx.fillRect(0, h * 0.56, w, h * 0.44);
    ctx.strokeStyle = 'rgba(255, 232, 174, 0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(w * (0.34 + i * 0.02), h * (0.62 + i * 0.05));
      ctx.lineTo(w * (0.66 - i * 0.02), h * (0.62 + i * 0.05));
      ctx.stroke();
    }
    ctx.strokeStyle = '#20312d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.78);
    ctx.lineTo(w, h * 0.78);
    ctx.stroke();
    ctx.fillStyle = '#1d2b27';
    ctx.beginPath();
    ctx.arc(w * 0.44, h * 0.68, 10, 0, TAU);
    ctx.arc(w * 0.55, h * 0.7, 9.5, 0, TAU);
    ctx.fill();
    ctx.fillRect(w * 0.4, h * 0.73, 20, 44);
    ctx.fillRect(w * 0.51, h * 0.75, 19, 42);
  } else if (id === 'kyoto') {
    // Wooden eaves, warm hanging paper lanterns, steaming teacups
    ctx.fillStyle = '#252120';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.24);
    ctx.quadraticCurveTo(w * 0.5, h * 0.32, w, h * 0.2);
    ctx.lineTo(w, 0);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();
    for (const fx of [0.25, 0.5, 0.75]) {
      const gx = w * fx;
      const g = ctx.createRadialGradient(gx, h * 0.42, 2, gx, h * 0.42, 42);
      g.addColorStop(0, 'rgba(255, 224, 152, 0.75)');
      g.addColorStop(1, 'rgba(255, 224, 152, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(gx - 42, h * 0.42 - 42, 84, 84);
      ctx.fillStyle = '#f8d58c';
      ctx.beginPath();
      ctx.ellipse(gx, h * 0.42, 12, 17, 0, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#5c4434';
    ctx.fillRect(w * 0.12, h * 0.76, w * 0.76, h * 0.24);
    for (const cx of [0.36, 0.5, 0.64]) {
      ctx.fillStyle = '#e8dec8';
      ctx.beginPath();
      ctx.roundRect(w * cx - 10, h * 0.68, 20, 14, [2, 2, 7, 7]);
      ctx.fill();
    }
  } else {
    // Glasshouse arch + starry twilight + two close silhouettes
    ctx.strokeStyle = 'rgba(244, 226, 186, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.85, w * 0.38, h * 0.65, 0, Math.PI, 0);
    ctx.ellipse(w * 0.5, h * 0.85, w * 0.22, h * 0.65, 0, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#fff0c4';
    for (let i = 0; i < 16; i++) {
      ctx.beginPath();
      ctx.arc(((i * 0.173 + 0.1) % 0.8 + 0.1) * w, ((i * 0.113 + 0.08) % 0.42 + 0.08) * h, 1.5, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#182b27';
    ctx.beginPath();
    ctx.arc(w * 0.46, h * 0.63, 10, 0, TAU);
    ctx.arc(w * 0.55, h * 0.65, 9.5, 0, TAU);
    ctx.fill();
    ctx.fillRect(w * 0.42, h * 0.69, 18, 46);
    ctx.fillStyle = '#f5eee0';
    ctx.beginPath();
    ctx.moveTo(w * 0.52, h * 0.7);
    ctx.lineTo(w * 0.58, h * 0.7);
    ctx.lineTo(w * 0.64, h * 0.96);
    ctx.lineTo(w * 0.47, h * 0.96);
    ctx.closePath();
    ctx.fill();
  }

  // Subtle vintage matte vignette & sepia tint
  const vg = ctx.createRadialGradient(w / 2, h / 2, h * 0.28, w / 2, h / 2, w * 0.75);
  vg.addColorStop(0, 'rgba(30, 22, 14, 0)');
  vg.addColorStop(1, 'rgba(30, 22, 14, 0.34)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);
}

export function showPrints(cfg, synth) {
  return new Promise((resolve) => {
    hideWishPop();
    const prints = cfg.prints || [];
    if (!prints.length) { resolve(); return; }

    let idx = 0;
    let flipped = false;

    const el = document.createElement('div');
    el.id = 'prints';
    el.innerHTML = `
      <div class="pr-wrap" role="dialog" aria-label="Keepsake prints">
        <button class="pr-close" aria-label="Close">×</button>
        <div class="pr-kicker">Keepsake Prints · Tap to Flip</div>
        <div class="pr-scene">
          <div class="pr-card" id="pr-card" tabindex="0" role="button" aria-label="Flip print to read handwritten note">
            <div class="pr-face pr-front">
              <div class="pr-frame" id="pr-media"></div>
              <div class="pr-front-meta">
                <h3 id="pr-title"></h3>
                <span id="pr-date"></span>
              </div>
              <div class="pr-flip-cue">↻ flip for note</div>
            </div>
            <div class="pr-face pr-back">
              <div class="pr-stamp" id="pr-place"></div>
              <p class="pr-note" id="pr-note"></p>
              <div class="pr-back-date" id="pr-back-date"></div>
              <div class="pr-flip-cue">↻ flip to front</div>
            </div>
          </div>
        </div>
        <div class="pr-controls">
          <button type="button" id="pr-prev" aria-label="Previous print">← Previous</button>
          <span class="pr-counter" id="pr-counter">1 / ${prints.length}</span>
          <button type="button" id="pr-next" aria-label="Next print">Next →</button>
        </div>
      </div>`;
    document.body.appendChild(el);

    const card = el.querySelector('#pr-card');
    const media = el.querySelector('#pr-media');

    const render = () => {
      const p = prints[idx];
      flipped = false;
      card.classList.remove('flipped');
      el.querySelector('#pr-title').textContent = p.title;
      el.querySelector('#pr-date').textContent = p.date;
      el.querySelector('#pr-place').textContent = p.place;
      el.querySelector('#pr-note').textContent = p.note;
      el.querySelector('#pr-back-date').textContent = `${p.date} · ${cfg.couple.groom.name} & ${cfg.couple.bride.name}`;
      el.querySelector('#pr-counter').textContent = `${idx + 1} / ${prints.length}`;

      media.innerHTML = '';
      if (p.src) {
        const img = document.createElement('img');
        img.src = `./${p.src}`;
        img.alt = p.title;
        media.appendChild(img);
      } else {
        const cv = document.createElement('canvas');
        cv.className = 'pr-canvas';
        media.appendChild(cv);
        requestAnimationFrame(() => {
          const r = cv.getBoundingClientRect();
          const dpr = Math.min(devicePixelRatio || 1, 2);
          cv.width = Math.max(10, Math.round(r.width * dpr));
          cv.height = Math.max(10, Math.round(r.height * dpr));
          const c2 = cv.getContext('2d');
          c2.setTransform(dpr, 0, 0, dpr, 0, 0);
          drawTintype(c2, r.width, r.height, p.id);
        });
      }
    };

    const toggleFlip = () => {
      flipped = !flipped;
      card.classList.toggle('flipped', flipped);
      synth?.paperFlip();
    };

    card.addEventListener('click', toggleFlip);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleFlip(); }
    });

    el.querySelector('#pr-prev').addEventListener('click', () => {
      idx = (idx - 1 + prints.length) % prints.length;
      synth?.paperFlip();
      render();
    });
    el.querySelector('#pr-next').addEventListener('click', () => {
      idx = (idx + 1) % prints.length;
      synth?.paperFlip();
      render();
    });

    render();
    gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    gsap.fromTo(el.querySelector('.pr-wrap'), { y: 26, scale: 0.96 }, {
      y: 0, scale: 1, duration: 0.42, ease: 'power3.out', clearProps: 'opacity,transform'
    });

    const close = () => {
      gsap.to(el, { opacity: 0, duration: 0.22, onComplete: () => el.remove() });
      resolve();
    };
    el.querySelector('.pr-close').addEventListener('click', close);
    el.addEventListener('click', (e) => { if (e.target === el) close(); });
    window.addEventListener('keydown', function esc(e) {
      if (e.key === 'Escape') { close(); window.removeEventListener('keydown', esc); }
    });
  });
}

/* ---------- 4) Diegetic RSVP Writer + 5-Tine Chime Composer ---------- */

export function openWriter(cfg, prefill = {}, synth = null) {
  return new Promise((resolve) => {
    hideWishPop();
    let side = prefill.side || 'bride';
    let attending = true;
    let plusOnes = 0;
    let motif = [0, 2, 4]; // lovely default D-F#-B chord
    let nextSlot = 0;
    let settled = false;

    const overlay = document.createElement('div');
    overlay.id = 'writer';
    overlay.innerHTML = `
      <div class="writer-card" role="dialog" aria-label="RSVP and punch your chime">
        <button id="writer-close" aria-label="Close">×</button>
        <div class="writer-kicker">Punch your notes onto the brass drum</div>
        <div class="writer-title">Leave a wish &amp; a 3-note chime</div>
        <div class="writer-sub">Reply before ${escapeHtml(cfg.details.rsvp.deadline)} — your melody joins their music box forever.</div>

        <div class="rf-row">
          <label class="rf-label" for="rf-name">Your name</label>
          <input id="rf-name" type="text" maxlength="60" placeholder="Who is celebrating with us?" autocomplete="name">
        </div>

        <div class="rf-grid">
          <div class="rf-row rf-half">
            <span class="rf-label">You're with</span>
            <div class="rf-pills" id="rf-side">
              <button type="button" data-side="groom">${escapeHtml(cfg.couple.groom.name)}'s side</button>
              <button type="button" data-side="bride">${escapeHtml(cfg.couple.bride.name)}'s side</button>
            </div>
          </div>
          <div class="rf-row rf-half">
            <span class="rf-label">Will you be there?</span>
            <div class="rf-pills" id="rf-attending">
              <button type="button" data-val="yes">Joyfully yes</button>
              <button type="button" data-val="no">Sadly, no</button>
            </div>
          </div>
        </div>

        <div class="rf-grid">
          <div class="rf-row rf-half" id="rf-plus-row">
            <span class="rf-label">Bringing anyone?</span>
            <div class="rf-stepper">
              <button type="button" id="rf-minus" aria-label="Fewer guests">−</button>
              <span id="rf-plus-count">Just me</span>
              <button type="button" id="rf-plus" aria-label="More guests">+</button>
            </div>
          </div>
          <div class="rf-row rf-half">
            <label class="rf-label" for="rf-song">Song request <em>(or dietary note)</em></label>
            <input id="rf-song" type="text" maxlength="60" placeholder="Gets you on the dancefloor…">
          </div>
        </div>

        <div class="rf-row">
          <div class="chime-head">
            <span class="rf-label" style="margin:0">Compose your 3-note chime <em>(tap any 3 tines)</em></span>
            <div class="chime-tools">
              <button type="button" id="chime-play">▶ Preview</button>
              <button type="button" id="chime-rand">↻ Shuffle</button>
            </div>
          </div>
          <div class="chime-composer">
            <div class="chime-keys" id="chime-keys">
              ${COMPOSER_LABELS.map((lbl, i) => `
                <button type="button" class="chime-key" data-note="${i}">
                  <span class="ck-bar" style="--h:${100 - i * 8}%"></span>
                  <b>${lbl}</b>
                </button>`).join('')}
            </div>
            <div class="chime-strip" id="chime-strip" aria-label="Selected 3-note chime"></div>
          </div>
        </div>

        <div class="rf-row">
          <label class="rf-label" for="rf-message">Your wish <em>(rides with your chime)</em></label>
          <textarea id="rf-message" rows="3" maxlength="280" placeholder="Leave them something warm to hear on their anniversary…"></textarea>
        </div>

        <div class="rf-submit-row">
          <button id="rf-submit" type="button">Punch &amp; seal onto the drum</button>
          <p class="rf-submit-note">Your chime rings the moment it lands.</p>
        </div>
      </div>`;
    document.body.appendChild(overlay);

    const card = overlay.querySelector('.writer-card');
    gsap.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    gsap.fromTo(card, { y: 34, scale: 0.96 }, { y: 0, scale: 1, duration: 0.45, ease: 'power3.out', clearProps: 'opacity,transform' });

    const nameEl = overlay.querySelector('#rf-name');
    const songEl = overlay.querySelector('#rf-song');
    const msgEl = overlay.querySelector('#rf-message');
    const sideBtns = [...overlay.querySelectorAll('#rf-side button')];
    const attBtns = [...overlay.querySelectorAll('#rf-attending button')];
    const plusRow = overlay.querySelector('#rf-plus-row');
    const plusCount = overlay.querySelector('#rf-plus-count');
    const keyBtns = [...overlay.querySelectorAll('.chime-key')];
    const stripEl = overlay.querySelector('#chime-strip');

    if (prefill.guestName) nameEl.value = prefill.guestName;

    const syncSide = () => sideBtns.forEach((b) => b.classList.toggle('on', b.dataset.side === side));
    const syncAtt = () => {
      attBtns.forEach((b) => b.classList.toggle('on', (b.dataset.val === 'yes') === attending));
      plusRow.style.display = attending ? '' : 'none';
    };
    const syncPlus = () => {
      plusCount.textContent = plusOnes === 0 ? 'Just me' : `Me + ${plusOnes}`;
    };
    const syncChime = () => {
      stripEl.innerHTML = motif.map((n, i) => `
        <span class="cs-hole${i === nextSlot ? ' next' : ''}">
          <i>${COMPOSER_LABELS[n]}</i>
        </span>`).join('');
      keyBtns.forEach((b, i) => b.classList.toggle('picked', motif.includes(i)));
    };

    sideBtns.forEach((b) => b.addEventListener('click', () => { side = b.dataset.side; syncSide(); }));
    attBtns.forEach((b) => b.addEventListener('click', () => { attending = b.dataset.val === 'yes'; syncAtt(); }));
    overlay.querySelector('#rf-minus').addEventListener('click', () => { plusOnes = Math.max(0, plusOnes - 1); syncPlus(); });
    overlay.querySelector('#rf-plus').addEventListener('click', () => { plusOnes = Math.min(4, plusOnes + 1); syncPlus(); });

    keyBtns.forEach((b) => {
      b.addEventListener('click', () => {
        const note = Number(b.dataset.note);
        motif[nextSlot] = note;
        nextSlot = (nextSlot + 1) % 3;
        syncChime();
        b.classList.remove('ring');
        void b.offsetWidth;
        b.classList.add('ring');
        synth?.pluck(COMPOSER_TINES[note], 0.85);
      });
    });

    overlay.querySelector('#chime-play').addEventListener('click', () => {
      synth?.playMotif(motif, {
        spacing: 185,
        velocity: 0.85,
        onNote: (_, i) => {
          const hole = stripEl.children[i];
          if (hole) {
            hole.classList.remove('flash');
            void hole.offsetWidth;
            hole.classList.add('flash');
          }
        }
      });
    });

    overlay.querySelector('#chime-rand').addEventListener('click', () => {
      motif = [0, 1, 2].map(() => Math.floor(Math.random() * 5));
      nextSlot = 0;
      syncChime();
      synth?.playMotif(motif, { spacing: 155, velocity: 0.8 });
    });

    syncSide();
    syncAtt();
    syncPlus();
    syncChime();

    // Returning guests pick up where they left off
    getOwnRsvp().then((own) => {
      if (!own) return;
      if (!nameEl.value) nameEl.value = own.name;
      if (own.song) songEl.value = own.song;
      if (own.message) msgEl.value = own.message;
      if (Array.isArray(own.motif) && own.motif.length === 3) {
        motif = [...own.motif];
        syncChime();
      }
      side = own.side;
      attending = own.attending;
      plusOnes = own.plusOnes;
      syncSide();
      syncAtt();
      syncPlus();
    });

    const close = (entry) => {
      if (settled) return;
      settled = true;
      gsap.to(overlay, { opacity: 0, duration: 0.25, onComplete: () => overlay.remove() });
      resolve(entry);
    };

    overlay.querySelector('#writer-close').addEventListener('click', () => close(null));
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(null); });
    window.addEventListener('keydown', function esc(e) {
      if (e.key === 'Escape') { close(null); window.removeEventListener('keydown', esc); }
    });

    overlay.querySelector('#rf-submit').addEventListener('click', async () => {
      const name = nameEl.value.trim();
      if (!name) {
        gsap.fromTo(nameEl, { x: -7 }, { x: 0, duration: 0.45, ease: 'elastic.out(1, 0.3)' });
        nameEl.focus();
        return;
      }
      const entry = await submitRsvp({
        name,
        side,
        attending,
        plusOnes,
        song: songEl.value,
        motif: [...motif],
        message: msgEl.value
      });
      await launchPunchRibbon(card, entry);
      close(entry);
    });
  });
}

/** A tiny golden punched paper strip lifts out of the RSVP card into the brass drum */
function launchPunchRibbon(card, entry) {
  return new Promise((resolve) => {
    const r = card.getBoundingClientRect();
    const rib = document.createElement('div');
    rib.className = 'punch-ribbon';
    rib.innerHTML = `
      <span>${escapeHtml(entry.name.split(' ')[0])}</span>
      ${motifDotsHTML(entry.motif)}`;
    rib.style.left = `${r.left + r.width / 2 - 58}px`;
    rib.style.top = `${r.top + r.height * 0.36}px`;
    document.body.appendChild(rib);

    gsap.to(card, { y: 18, opacity: 0, duration: 0.4, ease: 'power2.in' });
    gsap.fromTo(rib,
      { opacity: 0, scale: 0.55, rotation: -6 },
      { opacity: 1, scale: 1, rotation: 0, duration: 0.28, ease: 'back.out(2)' });
    gsap.to(rib, {
      y: -innerHeight * 0.22,
      scale: 0.65,
      opacity: 0,
      duration: 1.05,
      delay: 0.2,
      ease: 'power2.in',
      onComplete: () => { rib.remove(); resolve(); }
    });
  });
}

/* ---------- 5) Songbook — Full Unabridged Archive with Playable Chimes ---------- */

export function showSongbook(cfg, wishes, synth) {
  return new Promise((resolve) => {
    hideWishPop();
    const el = document.createElement('div');
    el.id = 'songbook';
    el.innerHTML = `
      <div class="sb-sheet" role="dialog" aria-label="Guest notes and chimes">
        <button class="sb-close" aria-label="Close">×</button>
        <div class="sb-kicker">The Brass Cylinder · Unabridged Songbook</div>
        <div class="sb-title">${wishes.length} ${wishes.length === 1 ? 'note' : 'notes'} punched onto their song</div>
        <div class="sb-list">
          ${wishes.map((w, i) => `
            <div class="sb-card${w.mine ? ' mine' : ''}">
              <p>${escapeHtml(w.message || '(a quiet wish, kept in brass)')}</p>
              ${w.song ? `<div class="sb-song">♪ ${escapeHtml(w.song)}</div>` : ''}
              <div class="sb-meta">
                <span class="sb-name">${escapeHtml(w.name)}</span>
                <div class="sb-right">
                  <span class="sb-side">${w.side === 'bride' ? escapeHtml(cfg.couple.bride.name) : escapeHtml(cfg.couple.groom.name)}'s side${w.mine ? ' · yours' : ''}</span>
                  <button type="button" class="sb-play" data-idx="${i}" aria-label="Play ${escapeHtml(w.name)}'s chime">▶ ${motifDotsHTML(w.motif)}</button>
                </div>
              </div>
            </div>`).join('')}
        </div>
        <div class="sb-foot">Want to add your chime? Open the RSVP drawer below.</div>
      </div>`;
    document.body.appendChild(el);

    el.querySelectorAll('.sb-play').forEach((btn) => {
      btn.addEventListener('click', () => {
        const w = wishes[Number(btn.dataset.idx)];
        if (!w) return;
        btn.classList.add('ringing');
        synth?.playMotif(w.motif, { spacing: 175, velocity: 0.85 });
        setTimeout(() => btn.classList.remove('ringing'), 750);
      });
    });

    const sheet = el.querySelector('.sb-sheet');
    gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.24 });
    gsap.fromTo(sheet, { y: 28, scale: 0.97 }, { y: 0, scale: 1, duration: 0.42, ease: 'power3.out', clearProps: 'opacity,transform' });
    gsap.fromTo(el.querySelectorAll('.sb-card'),
      { y: 12, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.42, stagger: { amount: 0.4 }, ease: 'power2.out', clearProps: 'opacity,transform' });

    const close = () => {
      gsap.to(el, { opacity: 0, duration: 0.22, onComplete: () => el.remove() });
      resolve();
    };
    el.querySelector('.sb-close').addEventListener('click', close);
    el.addEventListener('click', (e) => { if (e.target === el) close(); });
    window.addEventListener('keydown', function esc(e) {
      if (e.key === 'Escape') { close(); window.removeEventListener('keydown', esc); }
    });
  });
}

/* ---------- 6) Grand Encore Reveal ---------- */

export function showReveal(cfg, guestName, synth) {
  return new Promise((resolve) => {
    hideWishPop();
    synth?.encoreBloom();

    const el = document.createElement('div');
    el.id = 'reveal';
    el.innerHTML = `
      <canvas id="rev-petals"></canvas>
      <div class="rev-inner" role="dialog" aria-label="The wedding announcement">
        <div class="rev-kicker">${escapeHtml(cfg.reveal.kicker)}</div>
        <div class="rev-names">${escapeHtml(cfg.couple.groom.name)} <span class="amp">&amp;</span> ${escapeHtml(cfg.couple.bride.name)}</div>
        <div class="rev-line">${escapeHtml(cfg.reveal.line)}</div>
        <div class="rev-date">${escapeHtml(cfg.dateDisplay)}</div>
        <div class="rev-count" id="rev-count"></div>
        <blockquote class="rev-promise">“${escapeHtml(cfg.reveal.promise)}”</blockquote>
        <div class="rev-parents">
          ${escapeHtml(cfg.couple.groom.fullName)}, ${escapeHtml(cfg.couple.groom.parents)}<br>
          ${escapeHtml(cfg.couple.bride.fullName)}, ${escapeHtml(cfg.couple.bride.parents)}
        </div>
        <div class="rev-closing">${guestName ? `${escapeHtml(cfg.reveal.closing)} See you there, ${escapeHtml(guestName)}.` : escapeHtml(cfg.reveal.closing)}</div>
        <div class="rev-tag">${escapeHtml(cfg.hashtag)}</div>
        <button id="rev-back" type="button">← Back to the music box</button>
      </div>`;
    document.body.appendChild(el);

    const stopCd = mountCountdown(el.querySelector('#rev-count'), cfg.date);
    gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.4 });
    gsap.fromTo(el.querySelectorAll('.rev-inner > *'),
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.65, stagger: 0.08, ease: 'power3.out', clearProps: 'opacity,transform' });

    // Gentle gold-leaf & ivory paper petals
    const cv = el.querySelector('#rev-petals');
    const c2 = cv.getContext('2d');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const bits = reduced ? [] : Array.from({ length: 48 }, () => ({
      x: Math.random(),
      y: -Math.random() * 0.7,
      v: 0.035 + Math.random() * 0.05,
      s: 3 + Math.random() * 4,
      ph: Math.random() * TAU,
      col: ['#d4b26a', '#c96b5b', '#faf5ea', '#56786b'][Math.floor(Math.random() * 4)]
    }));
    let alive = true;
    const t0 = performance.now();
    const tick = () => {
      if (!alive || !cv.isConnected) return;
      requestAnimationFrame(tick);
      const dpr = Math.min(devicePixelRatio || 1, 2);
      if (cv.width !== Math.round(innerWidth * dpr) || cv.height !== Math.round(innerHeight * dpr)) {
        cv.width = Math.round(innerWidth * dpr);
        cv.height = Math.round(innerHeight * dpr);
      }
      c2.setTransform(dpr, 0, 0, dpr, 0, 0);
      c2.clearRect(0, 0, innerWidth, innerHeight);
      const t = (performance.now() - t0) / 1000;
      for (const b of bits) {
        const y = (b.y + t * b.v) % 1.15;
        c2.save();
        c2.translate(b.x * innerWidth + Math.sin(t * 1.3 + b.ph) * 28, y * innerHeight);
        c2.rotate(t * 1.8 + b.ph);
        c2.fillStyle = b.col;
        c2.beginPath();
        c2.ellipse(0, 0, b.s, b.s * 0.55, 0, 0, TAU);
        c2.fill();
        c2.restore();
      }
    };
    requestAnimationFrame(tick);

    const close = () => {
      alive = false;
      stopCd();
      gsap.to(el, { opacity: 0, duration: 0.32, onComplete: () => el.remove() });
      resolve();
    };
    el.querySelector('#rev-back').addEventListener('click', close);
    window.addEventListener('keydown', function esc(e) {
      if (e.key === 'Escape') { close(); window.removeEventListener('keydown', esc); }
    });
  });
}
