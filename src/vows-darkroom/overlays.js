import { renderPhotogram, BATH_PALETTES } from './photos.js';
import { savePhotogram, downloadCalendarICS } from './store.js';

function esc(s) {
  return String(s || '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function mountOverlay(className, html) {
  document.querySelectorAll('.dr-modal-backdrop').forEach((el) => el.remove());
  const backdrop = document.createElement('div');
  backdrop.className = `dr-modal-backdrop ${className}`;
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
   1. Enlarger Photogram Studio (RSVP)
   ============================================================ */

export function openEnlargerStudio(cfg, audio, { guestName = '' } = {}) {
  return new Promise((resolve) => {
    const state = {
      specimen: cfg.specimens?.[0]?.id || 'olive',
      bath: 'selenium',
      angle: -0.1,
      offsetX: 0,
      offsetY: 0,
      expose: 0.92,
      exposedOnce: false,
      exposing: false,
      attending: true,
      guests: 2,
      side: 'Both'
    };

    const { backdrop, close } = mountOverlay('dr-studio-modal', `
      <div class="dr-sheet dr-studio-sheet">
        <header class="dr-sheet-head">
          <div>
            <div class="dr-kicker">Enlarger Easel · RSVP</div>
            <h2 class="dr-sheet-title">Expose Your Photogram</h2>
          </div>
          <button type="button" class="dr-close" aria-label="Close">×</button>
        </header>

        <div class="dr-studio-grid">
          <div class="dr-easel-col">
            <div class="dr-easel-frame">
              <canvas id="easel-canvas" width="260" height="312" aria-label="Interactive enlarger photogram easel"></canvas>
              <div id="easel-flash" class="dr-easel-flash" aria-hidden="true"></div>
            </div>
            <div class="dr-easel-tools">
              <label class="dr-angle-row">
                <span>Tilt specimen</span>
                <input id="easel-angle" type="range" min="-55" max="55" value="-6" aria-label="Specimen rotation angle">
              </label>
              <button type="button" id="btn-expose" class="dr-btn-secondary">
                <span class="dr-dot"></span>
                <span>Expose · 3s</span>
              </button>
            </div>
            <p class="dr-easel-note">Drag inside the easel to position your pressed object before exposing.</p>
          </div>

          <form id="rsvp-form" class="dr-form-col" novalidate>
            <div class="dr-field">
              <span class="dr-label">Pressed specimen</span>
              <div class="dr-chip-grid" id="specimen-picker">
                ${(cfg.specimens || []).map((sp, i) => `
                  <button type="button" class="dr-chip${i === 0 ? ' active' : ''}" data-specimen="${sp.id}">${esc(sp.label)}</button>
                `).join('')}
              </div>
            </div>

            <div class="dr-field">
              <span class="dr-label">Toning bath</span>
              <div class="dr-bath-row" id="bath-picker">
                ${(cfg.baths || []).map((b, i) => `
                  <button type="button" class="dr-bath-btn${i === 0 ? ' active' : ''}" data-bath="${b.id}">
                    <i style="background:${b.mid}"></i>
                    <span>${esc(b.label)}</span>
                  </button>
                `).join('')}
              </div>
            </div>

            <div class="dr-field-row">
              <label class="dr-field">
                <span class="dr-label">Your name</span>
                <input id="rsvp-name" type="text" required maxlength="48" placeholder="Elena & Marco" value="${esc(guestName)}">
              </label>
              <div class="dr-field dr-field-compact">
                <span class="dr-label">Guests</span>
                <div class="dr-stepper">
                  <button type="button" id="st-minus" aria-label="Fewer guests">−</button>
                  <strong id="st-val">2</strong>
                  <button type="button" id="st-plus" aria-label="More guests">+</button>
                </div>
              </div>
            </div>

            <div class="dr-field-row">
              <div class="dr-field">
                <span class="dr-label">Attendance</span>
                <div class="dr-seg" id="attend-seg">
                  <button type="button" class="active" data-att="yes">Attending</button>
                  <button type="button" data-att="no">From afar</button>
                </div>
              </div>
              <div class="dr-field">
                <span class="dr-label">Guest of</span>
                <div class="dr-seg" id="side-seg">
                  <button type="button" data-side="Rowan's side">Rowan</button>
                  <button type="button" data-side="Clara's side">Clara</button>
                  <button type="button" class="active" data-side="Both">Both</button>
                </div>
              </div>
            </div>

            <label class="dr-field">
              <span class="dr-label">Note on the back of your print</span>
              <textarea id="rsvp-msg" rows="3" maxlength="260" required placeholder="Write a toast, a memory, or a wish for Rowan & Clara..."></textarea>
            </label>

            <div id="rsvp-err" class="dr-err" role="alert"></div>

            <div class="dr-form-actions">
              <button type="submit" id="rsvp-submit" class="dr-btn-primary">Clip Print to Drying Line</button>
            </div>
          </form>
        </div>
      </div>
    `);

    const easelCanvas = backdrop.querySelector('#easel-canvas');
    const easelCtx = easelCanvas.getContext('2d');
    const flashEl = backdrop.querySelector('#easel-flash');
    const nameInput = backdrop.querySelector('#rsvp-name');
    const msgInput = backdrop.querySelector('#rsvp-msg');
    const errEl = backdrop.querySelector('#rsvp-err');

    const drawEasel = () => {
      renderPhotogram(easelCtx, easelCanvas.width, easelCanvas.height, {
        specimen: state.specimen,
        bath: state.bath,
        angle: state.angle,
        offsetX: state.offsetX,
        offsetY: state.offsetY,
        expose: state.expose,
        name: nameInput.value.trim() || 'Your print',
        frameCode: 'NEW'
      });
    };
    drawEasel();

    // Drag inside easel to position specimen organically
    let dragging = false;
    const moveSpec = (e) => {
      const r = easelCanvas.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      state.offsetX = Math.max(-0.65, Math.min(0.65, nx));
      state.offsetY = Math.max(-0.55, Math.min(0.55, ny));
      drawEasel();
    };
    easelCanvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      easelCanvas.setPointerCapture?.(e.pointerId);
      moveSpec(e);
    });
    easelCanvas.addEventListener('pointermove', (e) => {
      if (dragging) moveSpec(e);
    });
    window.addEventListener('pointerup', () => { dragging = false; });

    backdrop.querySelector('#easel-angle').addEventListener('input', (e) => {
      state.angle = (Number(e.target.value) * Math.PI) / 180;
      drawEasel();
    });

    nameInput.addEventListener('input', drawEasel);

    backdrop.querySelectorAll('#specimen-picker .dr-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.specimen = btn.dataset.specimen;
        backdrop.querySelectorAll('#specimen-picker .dr-chip').forEach((b) =>
          b.classList.toggle('active', b === btn));
        drawEasel();
      });
    });

    backdrop.querySelectorAll('#bath-picker .dr-bath-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.bath = btn.dataset.bath;
        backdrop.querySelectorAll('#bath-picker .dr-bath-btn').forEach((b) =>
          b.classList.toggle('active', b === btn));
        drawEasel();
      });
    });

    // Authentic enlarger 3-tick exposure flash sequence
    const runExposureAnimation = () => new Promise((done) => {
      if (state.exposing) { done(); return; }
      state.exposing = true;
      state.expose = 0.04;
      drawEasel();
      flashEl.classList.add('active');
      audio?.enlargerFlash();

      let step = 0;
      const timer = setInterval(() => {
        step += 1;
        audio?.timerTick(step === 3);
        state.expose = Math.min(1, step / 3);
        drawEasel();
        if (step >= 3) {
          clearInterval(timer);
          flashEl.classList.remove('active');
          state.exposing = false;
          state.exposedOnce = true;
          done();
        }
      }, 240);
    });

    backdrop.querySelector('#btn-expose').addEventListener('click', () => {
      runExposureAnimation();
    });

    // Attendance & guest stepper
    const stVal = backdrop.querySelector('#st-val');
    backdrop.querySelector('#st-minus').addEventListener('click', () => {
      state.guests = Math.max(1, state.guests - 1);
      stVal.textContent = String(state.guests);
    });
    backdrop.querySelector('#st-plus').addEventListener('click', () => {
      state.guests = Math.min(6, state.guests + 1);
      stVal.textContent = String(state.guests);
    });

    backdrop.querySelectorAll('#attend-seg button').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.attending = btn.dataset.att === 'yes';
        backdrop.querySelectorAll('#attend-seg button').forEach((b) => b.classList.toggle('active', b === btn));
        backdrop.querySelector('.dr-stepper').style.opacity = state.attending ? '1' : '0.38';
      });
    });

    backdrop.querySelectorAll('#side-seg button').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.side = btn.dataset.side;
        backdrop.querySelectorAll('#side-seg button').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    backdrop.querySelector('.dr-close').addEventListener('click', () => {
      close();
      resolve(null);
    });

    backdrop.querySelector('#rsvp-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = nameInput.value.trim();
      const message = msgInput.value.trim();
      if (!name) {
        errEl.textContent = 'Please add your name so we can mark the margin of your print.';
        nameInput.focus();
        return;
      }
      if (!message) {
        errEl.textContent = 'Leave a short wish or note for the back of your print.';
        msgInput.focus();
        return;
      }
      errEl.textContent = '';

      if (!state.exposedOnce) {
        await runExposureAnimation();
      }
      const saved = await savePhotogram({
        name,
        message,
        attending: state.attending,
        guests: state.attending ? state.guests : 0,
        side: state.side,
        specimen: state.specimen,
        bath: state.bath,
        angle: state.angle,
        offsetX: state.offsetX,
        offsetY: state.offsetY
      });
      audio?.clothespinSnap();
      close();
      resolve(saved);
    });
  });
}

/* ============================================================
   2. Print Inspection & 3D Flip-to-Back Overlay
   ============================================================ */

export function openPrintInspector(wish, cfg, audio) {
  const bath = BATH_PALETTES[wish.bath] || BATH_PALETTES.selenium;
  const specObj = (cfg.specimens || []).find((s) => s.id === wish.specimen);
  const specLabel = specObj ? specObj.label : (wish.specimen || 'Botanical');
  const attendText = wish.attending === false
    ? 'Sending light from afar'
    : `Attending · ${wish.guests || 1} ${(wish.guests || 1) === 1 ? 'guest' : 'guests'}`;

  const { backdrop, close } = mountOverlay('dr-inspect-modal', `
    <div class="dr-inspect-wrap">
      <div class="dr-inspect-bar">
        <span class="dr-kicker">${esc(wish.frameCode || 'PRINT')} · ${esc(bath.label)} · ${esc(specLabel)}</span>
        <button type="button" class="dr-close" aria-label="Close print">×</button>
      </div>

      <div class="dr-flip-stage" id="flip-stage">
        <div class="dr-flip-card" id="flip-card">
          <div class="dr-flip-face dr-flip-front">
            <canvas id="inspect-canvas" width="320" height="384"></canvas>
          </div>
          <div class="dr-flip-face dr-flip-back">
            <div class="dr-back-stamp">ROLL 04 · DARKROOM ARCHIVE · ${esc(wish.frameCode || 'PRINT')}</div>
            <p class="dr-back-quote">“${esc(wish.message)}”</p>
            <div class="dr-back-sig">
              <strong>— ${esc(wish.name)}</strong>
              <span>${esc(wish.side || 'Both')} · ${esc(attendText)}</span>
            </div>
            <div class="dr-back-meta">${esc(bath.label)} bath · ${esc(specLabel)} photogram</div>
          </div>
        </div>
      </div>

      <div class="dr-inspect-actions">
        <button type="button" id="btn-flip-print" class="dr-btn-secondary">Flip print to read back</button>
      </div>
    </div>
  `);

  const canvas = backdrop.querySelector('#inspect-canvas');
  renderPhotogram(canvas.getContext('2d'), canvas.width, canvas.height, wish);

  const card = backdrop.querySelector('#flip-card');
  const flipBtn = backdrop.querySelector('#btn-flip-print');
  let flipped = false;
  const doFlip = () => {
    flipped = !flipped;
    card.classList.toggle('flipped', flipped);
    flipBtn.textContent = flipped ? 'Show exposed photogram' : 'Flip print to read back';
    audio?.timerTick(false);
  };

  flipBtn.addEventListener('click', doFlip);
  card.addEventListener('click', doFlip);
  backdrop.querySelector('.dr-close').addEventListener('click', close);
}

/* ============================================================
   3. Backlit Contact Sheet Light-Table (Full Guest Archive)
   ============================================================ */

export function openContactSheet(cfg, wishes, stats, audio, onInspect) {
  let bathFilter = 'all';

  const { backdrop, close } = mountOverlay('dr-contact-modal', `
    <div class="dr-sheet dr-contact-sheet">
      <header class="dr-sheet-head">
        <div>
          <div class="dr-kicker">Backlit Contact Sheet · ${esc(cfg.rollCode)}</div>
          <h2 class="dr-sheet-title">Guest Photograms</h2>
          <p class="dr-sheet-sub">${stats.guests} guests across ${stats.parties} parties attending · ${wishes.length} exposed prints on the line</p>
        </div>
        <button type="button" class="dr-close" aria-label="Close contact sheet">×</button>
      </header>

      <div class="dr-contact-filters" id="cs-filters">
        <button type="button" class="dr-chip active" data-bath="all">All (${wishes.length})</button>
        <button type="button" class="dr-chip" data-bath="selenium">Selenium</button>
        <button type="button" class="dr-chip" data-bath="sepia">Warm Sepia</button>
        <button type="button" class="dr-chip" data-bath="cyanotype">Cyanotype</button>
      </div>

      <div class="dr-contact-grid" id="cs-grid"></div>
    </div>
  `);

  const grid = backdrop.querySelector('#cs-grid');

  const renderGrid = () => {
    const list = bathFilter === 'all' ? wishes : wishes.filter((w) => w.bath === bathFilter);
    grid.innerHTML = '';

    for (const w of list) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `dr-cs-item${w.mine ? ' mine' : ''}`;
      btn.innerHTML = `
        <div class="dr-cs-thumb-wrap">
          <canvas width="180" height="216"></canvas>
          ${w.mine ? '<span class="dr-cs-mark">YOUR PRINT</span>' : ''}
        </div>
        <div class="dr-cs-meta">
          <strong>${esc(w.name)}</strong>
          <span>${esc(w.frameCode || 'PRINT')} · ${w.attending === false ? 'From afar' : `Attending (${w.guests || 1})`}</span>
          <p>“${esc(w.message)}”</p>
        </div>
      `;
      const cv = btn.querySelector('canvas');
      renderPhotogram(cv.getContext('2d'), cv.width, cv.height, { ...w, showMargin: false });
      btn.addEventListener('click', () => {
        close();
        onInspect(w);
      });
      grid.appendChild(btn);
    }
  };

  renderGrid();

  backdrop.querySelectorAll('#cs-filters .dr-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      bathFilter = btn.dataset.bath;
      backdrop.querySelectorAll('#cs-filters .dr-chip').forEach((b) => b.classList.toggle('active', b === btn));
      renderGrid();
    });
  });

  backdrop.querySelector('.dr-close').addEventListener('click', close);
}

/* ============================================================
   4. The Day — Archival Press Proof Sheet (Never Gated)
   ============================================================ */

export function openProofSheet(cfg) {
  const { backdrop, close } = mountOverlay('dr-proof-modal', `
    <div class="dr-sheet dr-proof-sheet">
      <header class="dr-sheet-head">
        <div>
          <div class="dr-kicker">Archival Press Proof · ${esc(cfg.dateShort)}</div>
          <h2 class="dr-sheet-title">${esc(cfg.couple.groom.name)} &amp; ${esc(cfg.couple.bride.name)}</h2>
          <p class="dr-sheet-sub">${esc(cfg.dateDisplay)} · ${esc(cfg.venue.name)}</p>
        </div>
        <button type="button" class="dr-close" aria-label="Close">×</button>
      </header>

      <div class="dr-countdown" id="proof-countdown"></div>

      <div class="dr-proof-columns">
        <section class="dr-proof-sec">
          <h3>Evening Order</h3>
          <div class="dr-schedule">
            ${(cfg.schedule || []).map((ev) => `
              <div class="dr-sched-row">
                <span class="dr-sched-time">${esc(ev.time)}</span>
                <div>
                  <strong>${esc(ev.title)}</strong>
                  <p>${esc(ev.detail)}</p>
                </div>
              </div>
            `).join('')}
          </div>
        </section>

        <section class="dr-proof-sec">
          <h3>The Venue</h3>
          <div class="dr-venue-box">
            <strong>${esc(cfg.venue.name)}</strong>
            <p>${esc(cfg.venue.address)}</p>
            <p class="dr-venue-note">${esc(cfg.venue.note)}</p>
            <div class="dr-venue-actions">
              <a class="dr-btn-secondary" href="${esc(cfg.venue.mapsUrl)}" target="_blank" rel="noopener">Open in Maps →</a>
              <button type="button" id="btn-download-ics" class="dr-btn-secondary">Add to Calendar (.ics)</button>
            </div>
          </div>

          <h3 style="margin-top: 22px;">Attire &amp; Palette</h3>
          <p class="dr-attire-note">${esc(cfg.attire?.note || '')}</p>
          <div class="dr-swatches">
            ${(cfg.attire?.swatches || []).map((sw) => `
              <div class="dr-swatch">
                <i style="background:${sw.hex}"></i>
                <span>${esc(sw.name)}</span>
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    </div>
  `);

  // Live countdown ticker
  const cdHost = backdrop.querySelector('#proof-countdown');
  const target = new Date(cfg.date).getTime();
  const units = [['Days', 86400000], ['Hours', 3600000], ['Minutes', 60000], ['Seconds', 1000]];
  cdHost.innerHTML = units.map(([u]) => `<div class="dr-cd"><b data-u="${u}">0</b><span>${u}</span></div>`).join('');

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

  backdrop.querySelector('#btn-download-ics').addEventListener('click', () => {
    downloadCalendarICS(cfg);
  });

  backdrop.querySelector('.dr-close').addEventListener('click', () => {
    clearTimeout(timer);
    close();
  });
}
