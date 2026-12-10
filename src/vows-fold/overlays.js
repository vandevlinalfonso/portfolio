import { drawOrigamiBoat, drawPostmarkSeal } from './stamps.js';
import { saveBoat, downloadCalendarICS } from './store.js';

function esc(s) {
  return String(s || '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function mountOverlay(className, html) {
  document.querySelectorAll('.fd-modal-backdrop').forEach((el) => el.remove());
  const backdrop = document.createElement('div');
  backdrop.className = `fd-modal-backdrop ${className}`;
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.innerHTML = html;
  document.body.appendChild(backdrop);

  requestAnimationFrame(() => backdrop.classList.add('open'));

  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    window.removeEventListener('keydown', onKey);
    backdrop.classList.remove('open');
    setTimeout(() => backdrop.remove(), 220);
  };
  const onKey = (e) => {
    if (e.key === 'Escape') close();
  };
  window.addEventListener('keydown', onKey);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  return { backdrop, close };
}

/* ============================================================
   1. The Day — Ravello Archival Coastal Itinerary Sheet
   ============================================================ */

export function openDaySheet(cfg) {
  const { backdrop, close } = mountOverlay('fd-day-modal', `
    <div class="fd-sheet fd-day-sheet">
      <header class="fd-head">
        <div>
          <div class="fd-kicker">Ravello Coastal Itinerary · ${esc(cfg.dateShort)}</div>
          <h2 class="fd-title">${esc(cfg.couple.groom.name)} &amp; ${esc(cfg.couple.bride.name)}</h2>
          <p class="fd-sub">${esc(cfg.dateDisplay)} · ${esc(cfg.venue.name)}, ${esc(cfg.venue.region)}</p>
        </div>
        <button type="button" class="fd-close" aria-label="Close">×</button>
      </header>

      <div class="fd-countdown" id="fd-countdown"></div>

      <div class="fd-cols">
        <section>
          <h3>Order of the Evening</h3>
          <div class="fd-sched">
            ${(cfg.schedule || []).map((ev) => `
              <div class="fd-sched-row">
                <span class="fd-time">${esc(ev.time)}</span>
                <div>
                  <strong>${esc(ev.title)}</strong>
                  <p>${esc(ev.detail)}</p>
                </div>
              </div>
            `).join('')}
          </div>
        </section>

        <section>
          <h3>The Estate</h3>
          <div class="fd-card">
            <strong>${esc(cfg.venue.name)}</strong>
            <p>${esc(cfg.venue.address)}</p>
            <p class="fd-muted">${esc(cfg.venue.note)}</p>
            <div class="fd-actions">
              <a class="fd-btn" href="${esc(cfg.venue.mapsUrl)}" target="_blank" rel="noopener">Open in Maps →</a>
              <button type="button" id="fd-ics" class="fd-btn primary">Add to Calendar (.ics)</button>
            </div>
          </div>

          <h3 style="margin-top:20px">Attire · ${esc(cfg.attire?.title || '')}</h3>
          <p class="fd-muted" style="margin-bottom:10px">${esc(cfg.attire?.note || '')}</p>
          <div class="fd-swatches">
            ${(cfg.attire?.swatches || []).map((sw) => `
              <span class="fd-swatch"><i style="background:${sw.hex}"></i>${esc(sw.name)}</span>
            `).join('')}
          </div>
        </section>
      </div>
    </div>
  `);

  const cdHost = backdrop.querySelector('#fd-countdown');
  const target = new Date(cfg.date).getTime();
  const units = [['Days', 86400000], ['Hours', 3600000], ['Min', 60000], ['Sec', 1000]];
  cdHost.innerHTML = units.map(([u]) => `<div class="fd-cd"><b data-u="${u}">0</b><span>${u}</span></div>`).join('');

  let timer = 0;
  const tick = () => {
    if (!document.body.contains(cdHost)) return;
    let diff = Math.max(0, target - Date.now());
    for (const [u, ms] of units) {
      const val = Math.floor(diff / ms);
      diff -= val * ms;
      const el = cdHost.querySelector(`[data-u="${u}"]`);
      if (el) el.textContent = String(val);
    }
    timer = setTimeout(tick, 1000);
  };
  tick();

  backdrop.querySelector('#fd-ics').addEventListener('click', () => {
    downloadCalendarICS(cfg);
  });

  backdrop.querySelector('.fd-close').addEventListener('click', () => {
    clearTimeout(timer);
    close();
  });
}

/* ============================================================
   2. Unfolded Paper-Boat Airmail Wish Reader
   ============================================================ */

export function openBoatWishReader(wish, cfg) {
  const attendText = wish.attending === false
    ? 'Sending love from afar'
    : `Attending · ${wish.guests || 1} ${(wish.guests || 1) === 1 ? 'guest' : 'guests'}`;

  const { backdrop, close } = mountOverlay('fd-wish-modal', `
    <div class="fd-sheet fd-wish-sheet">
      <div class="fd-wish-top">
        <span class="fd-kicker">UNFOLDED PAPER BOAT · ${esc(wish.city || 'BY SEA').toUpperCase()}</span>
        <button type="button" class="fd-close" aria-label="Close wish">×</button>
      </div>
      <div class="fd-wish-art">
        <canvas id="fd-wish-canvas" width="380" height="128"></canvas>
      </div>
      <blockquote class="fd-quote">“${esc(wish.message)}”</blockquote>
      <div class="fd-sig">
        <strong>— ${esc(wish.name)}</strong>
        <span>${esc(wish.side || 'Both')} · ${esc(attendText)}</span>
      </div>
    </div>
  `);

  const cv = backdrop.querySelector('#fd-wish-canvas');
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#f6efe0';
  ctx.fillRect(0, 0, cv.width, cv.height);
  // Subtle watercolor horizon band
  const wg = ctx.createLinearGradient(0, 74, 0, 128);
  wg.addColorStop(0, 'rgba(154, 187, 208, 0.34)');
  wg.addColorStop(1, 'rgba(111, 154, 182, 0.12)');
  ctx.fillStyle = wg;
  ctx.fillRect(0, 74, cv.width, 54);

  ctx.save();
  ctx.translate(120, 74);
  drawOrigamiBoat(ctx, wish.style || 'linen', 1.55, { mine: Boolean(wish.mine) });
  ctx.restore();

  drawPostmarkSeal(ctx, 275, 64, 34, {
    stamp: wish.stamp || 'olive',
    city: wish.city || 'RAVELLO',
    color: wish.mine ? '#b4563d' : '#233d5c'
  });

  backdrop.querySelector('.fd-close').addEventListener('click', close);
}

/* ============================================================
   3. Tactile Postmark & Origami Paper-Boat RSVP Studio
   ============================================================ */

export function openBoatRsvpStudio(cfg, audio, { guestName = '' } = {}) {
  return new Promise((resolve) => {
    const state = {
      style: 'linen',
      stamp: 'olive',
      attending: true,
      guests: 2,
      side: 'Both',
      stamped: false,
      stampPress: 0
    };

    const { backdrop, close } = mountOverlay('fd-rsvp-modal', `
      <div class="fd-sheet fd-rsvp-sheet">
        <header class="fd-head">
          <div>
            <div class="fd-kicker">Harbor Postmark Studio · ${esc(cfg.venue.region)}</div>
            <h2 class="fd-title">Fold &amp; Launch Your Paper Boat</h2>
            <p class="fd-sub">Stamp your airmail note with a Ravello postmark and set it adrift across the watercolor bay.</p>
          </div>
          <button type="button" class="fd-close" aria-label="Close studio">×</button>
        </header>

        <div class="fd-rsvp-grid">
          <div class="fd-preview-col">
            <div class="fd-boat-frame">
              <canvas id="fd-studio-canvas" width="360" height="270"></canvas>
              <div class="fd-stamp-badge" id="fd-stamp-status">Ready to stamp</div>
            </div>
            <button type="button" id="fd-press-stamp" class="fd-btn" style="width:100%;justify-content:center">
              Press Brass Postmark Stamp
            </button>
          </div>

          <form id="fd-rsvp-form" class="fd-form" novalidate>
            <div class="fd-field">
              <span class="fd-label">Boat paper</span>
              <div class="fd-chips" id="fd-style-pick">
                ${(cfg.boatStyles || []).map((st, i) => `
                  <button type="button" class="fd-chip${i === 0 ? ' active' : ''}" data-style="${st.id}">
                    <i style="background:${st.shade}"></i>${esc(st.label)}
                  </button>
                `).join('')}
              </div>
            </div>

            <div class="fd-field">
              <span class="fd-label">Postmark engraving</span>
              <div class="fd-chips" id="fd-stamp-pick">
                ${(cfg.stamps || []).map((sm, i) => `
                  <button type="button" class="fd-chip${i === 0 ? ' active' : ''}" data-stamp="${sm.id}">${esc(sm.label)}</button>
                `).join('')}
              </div>
            </div>

            <div class="fd-row2">
              <label class="fd-field">
                <span class="fd-label">Your name</span>
                <input id="fd-in-name" type="text" required maxlength="48" placeholder="Clara & Leo" value="${esc(guestName)}">
              </label>
              <label class="fd-field">
                <span class="fd-label">Postmark city</span>
                <input id="fd-in-city" type="text" maxlength="30" placeholder="Venice" value="">
              </label>
            </div>

            <div class="fd-row3">
              <div class="fd-field">
                <span class="fd-label">Attendance</span>
                <div class="fd-seg" id="fd-att-seg">
                  <button type="button" class="active" data-att="yes">Attending</button>
                  <button type="button" data-att="no">By Sea</button>
                </div>
              </div>
              <div class="fd-field">
                <span class="fd-label">Guests</span>
                <div class="fd-stepper">
                  <button type="button" id="fd-st-minus">−</button>
                  <strong id="fd-st-val">2</strong>
                  <button type="button" id="fd-st-plus">+</button>
                </div>
              </div>
              <div class="fd-field">
                <span class="fd-label">Side</span>
                <div class="fd-seg" id="fd-side-seg">
                  <button type="button" data-side="Matteo's side">Matteo</button>
                  <button type="button" data-side="Sofia's side">Sofia</button>
                  <button type="button" class="active" data-side="Both">Both</button>
                </div>
              </div>
            </div>

            <label class="fd-field">
              <span class="fd-label">Airmail note folded inside your boat</span>
              <textarea id="fd-in-msg" rows="3" maxlength="260" required placeholder="Write a toast or wish for Matteo & Sofia…"></textarea>
            </label>

            <div id="fd-err" class="fd-err" role="alert"></div>

            <button type="submit" id="fd-submit" class="fd-btn primary" style="width:100%;justify-content:center;padding:12px 18px">
              Stamp &amp; Launch Paper Boat →
            </button>
          </form>
        </div>
      </div>
    `);

    const cv = backdrop.querySelector('#fd-studio-canvas');
    const ctx = cv.getContext('2d');
    const nameIn = backdrop.querySelector('#fd-in-name');
    const cityIn = backdrop.querySelector('#fd-in-city');
    const msgIn = backdrop.querySelector('#fd-in-msg');
    const statusEl = backdrop.querySelector('#fd-stamp-status');
    const errEl = backdrop.querySelector('#fd-err');

    const drawPreview = () => {
      ctx.fillStyle = '#f8f2e4';
      ctx.fillRect(0, 0, cv.width, cv.height);

      // Gentle watercolor coastal sea horizon
      const sea = ctx.createLinearGradient(0, 148, 0, cv.height);
      sea.addColorStop(0, '#c2d8e4');
      sea.addColorStop(1, '#84abc4');
      ctx.fillStyle = sea;
      ctx.fillRect(0, 148, cv.width, cv.height - 148);

      // Hand-drawn subtle wave lines
      ctx.strokeStyle = 'rgba(255, 252, 245, 0.45)';
      ctx.lineWidth = 1.1;
      for (const wy of [175, 206, 236]) {
        ctx.beginPath();
        ctx.moveTo(26, wy);
        ctx.quadraticCurveTo(180, wy - 6, 334, wy);
        ctx.stroke();
      }

      // Origami boat centered on the harbor water
      ctx.save();
      ctx.translate(132, 166);
      drawOrigamiBoat(ctx, state.style, 2.05, { mine: true });
      ctx.restore();

      // Circular vintage postmark stamp on upper right of cotton paper
      const alpha = state.stamped ? 0.92 : 0.34;
      ctx.save();
      ctx.globalAlpha = alpha;
      drawPostmarkSeal(ctx, 268, 76, 38, {
        stamp: state.stamp,
        city: cityIn.value.trim() || 'RAVELLO',
        color: state.stamped ? '#b4563d' : '#233d5c'
      });
      ctx.restore();

      // Guest signature preview
      ctx.fillStyle = '#2d241c';
      ctx.font = 'italic 500 18px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(nameIn.value.trim() || 'Your Name', 22, 42);
      ctx.fillStyle = 'rgba(84, 68, 52, 0.65)';
      ctx.font = '500 10px "Space Grotesk", sans-serif';
      ctx.fillText((cityIn.value.trim() || 'Amalfi Coast').toUpperCase(), 22, 58);
    };

    const doStamp = () => {
      state.stamped = true;
      audio?.postmarkStamp();
      statusEl.textContent = 'Postmark stamped ✓';
      statusEl.classList.add('done');
      drawPreview();
    };

    backdrop.querySelectorAll('#fd-style-pick button').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.style = btn.dataset.style;
        backdrop.querySelectorAll('#fd-style-pick button').forEach((b) => b.classList.toggle('active', b === btn));
        drawPreview();
      });
    });

    backdrop.querySelectorAll('#fd-stamp-pick button').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.stamp = btn.dataset.stamp;
        backdrop.querySelectorAll('#fd-stamp-pick button').forEach((b) => b.classList.toggle('active', b === btn));
        drawPreview();
      });
    });

    backdrop.querySelector('#fd-press-stamp').addEventListener('click', doStamp);
    nameIn.addEventListener('input', drawPreview);
    cityIn.addEventListener('input', drawPreview);

    const stVal = backdrop.querySelector('#fd-st-val');
    backdrop.querySelector('#fd-st-minus').addEventListener('click', () => {
      state.guests = Math.max(1, state.guests - 1);
      stVal.textContent = String(state.guests);
    });
    backdrop.querySelector('#fd-st-plus').addEventListener('click', () => {
      state.guests = Math.min(6, state.guests + 1);
      stVal.textContent = String(state.guests);
    });

    backdrop.querySelectorAll('#fd-att-seg button').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.attending = btn.dataset.att === 'yes';
        backdrop.querySelectorAll('#fd-att-seg button').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    backdrop.querySelectorAll('#fd-side-seg button').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.side = btn.dataset.side;
        backdrop.querySelectorAll('#fd-side-seg button').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    backdrop.querySelector('.fd-close').addEventListener('click', () => {
      close();
      resolve(null);
    });

    backdrop.querySelector('#fd-rsvp-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = nameIn.value.trim();
      const message = msgIn.value.trim();
      if (!name) {
        errEl.textContent = 'Please sign your name for the paper boat.';
        nameIn.focus();
        return;
      }
      if (!message) {
        errEl.textContent = 'Write a short wish to fold inside your boat.';
        msgIn.focus();
        return;
      }
      errEl.textContent = '';
      if (!state.stamped) doStamp();

      const saved = await saveBoat({
        name,
        city: cityIn.value.trim() || 'Ravello',
        message,
        attending: state.attending,
        guests: state.attending ? state.guests : 0,
        side: state.side,
        style: state.style,
        stamp: state.stamp
      });
      close();
      resolve(saved);
    });

    drawPreview();
  });
}
