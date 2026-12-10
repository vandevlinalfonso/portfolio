/**
 * Velvet Midnight-Plum & Storybook-Gold Overlays for No. 07 · Fable:
 * - openDaySheet: Full Lake Geneva schedule, parents' blessings, couple bios, attire swatches, .ics, Maps
 * - openCharmWishReader: Backlit papercut keepsake wish reader
 * - openCharmRsvpStudio: Interactive RSVP + live die-cut papercut charm studio
 * - openPhotoLightbox: Full-screen 35mm pre-wedding photographic lightbox (scalable to any photo count)
 */
import { drawPapercutCharm } from './charms.js';
import { saveCharm, downloadIcs } from './store.js';

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function makeBackdrop() {
  const el = document.createElement('div');
  el.className = 'fb-backdrop';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('open'));
  return el;
}

function closeBackdrop(el, onClose) {
  if (!el || el.dataset.closing) return;
  el.dataset.closing = '1';
  el.classList.remove('open');
  setTimeout(() => {
    el.remove();
    if (onClose) onClose();
  }, 220);
}

function formatCountdown(isoDate) {
  const diff = new Date(isoDate).getTime() - Date.now();
  if (diff <= 0) return 'Celebrated beside Lake Geneva';
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  return `${days} DAYS · ${hours} HOURS UNTIL LAKE GENEVA`;
}

/** 1. The Wedding Day, Schedule, Parents & Couple Bios */
export function openDaySheet(cfg) {
  const el = makeBackdrop();
  const groom = cfg.couple.groom;
  const bride = cfg.couple.bride;

  el.innerHTML = `
    <div class="fb-panel">
      <button type="button" class="fb-close" aria-label="Close">&times;</button>
      <div class="fb-kicker">${esc(cfg.edition.toUpperCase())} · THE CELEBRATION</div>
      <h2 class="fb-heading">${esc(groom.name)} &amp; ${esc(bride.name)}</h2>
      <p class="fb-lead">${esc(cfg.couple.blessing)}</p>
      <div class="fb-countdown">${esc(formatCountdown(cfg.date))}</div>

      <div class="fb-two-col">
        <div class="fb-bio-box">
          <div class="fb-kicker">THE BRIDE · ${esc(bride.hometown.toUpperCase())}</div>
          <h3>${esc(bride.full)}</h3>
          <p class="fb-parents">${esc(bride.parents)}</p>
          <ul class="fb-milestones">
            ${(bride.milestones || []).map((m) => `
              <li><span>${esc(m.year)} · ${esc(m.place)}</span>${esc(m.note)}</li>
            `).join('')}
          </ul>
        </div>
        <div class="fb-bio-box">
          <div class="fb-kicker">THE GROOM · ${esc(groom.hometown.toUpperCase())}</div>
          <h3>${esc(groom.full)}</h3>
          <p class="fb-parents">${esc(groom.parents)}</p>
          <ul class="fb-milestones">
            ${(groom.milestones || []).map((m) => `
              <li><span>${esc(m.year)} · ${esc(m.place)}</span>${esc(m.note)}</li>
            `).join('')}
          </ul>
        </div>
      </div>

      <div class="fb-divider-sec">
        <div class="fb-kicker">VENUE &amp; ARRIVAL</div>
        <div class="fb-venue">${esc(cfg.venue.name)} · ${esc(cfg.venue.region)}</div>
        <div class="fb-addr">${esc(cfg.venue.address)} · ${esc(cfg.dateDisplay)}</div>
        <p class="fb-copy">${esc(cfg.venue.note)}</p>
      </div>

      <div class="fb-divider-sec">
        <div class="fb-kicker">ORDER OF THE EVENING</div>
        <div class="fb-sched">
          ${(cfg.schedule || []).map((s) => `
            <div class="fb-sched-row">
              <div class="fb-time">${esc(s.time)}</div>
              <div>
                <div class="fb-sched-title">${esc(s.title)}</div>
                <div class="fb-sched-sub">${esc(s.detail)}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="fb-divider-sec">
        <div class="fb-kicker">ATTIRE · ${esc(cfg.attire.title.toUpperCase())}</div>
        <p class="fb-copy">${esc(cfg.attire.note)}</p>
        <div class="fb-swatch-line">
          ${(cfg.attire.swatches || []).map((sw) => `
            <span class="fb-swatch-item"><i style="background:${esc(sw.hex)}"></i>${esc(sw.name)}</span>
          `).join('')}
        </div>
      </div>

      <div class="fb-actions">
        <button type="button" class="fb-btn fb-btn-gold" data-act="ics">Add to Calendar (.ics)</button>
        <a class="fb-btn fb-btn-line" href="${esc(cfg.venue.mapsUrl)}" target="_blank" rel="noopener noreferrer">Open in Maps ↗</a>
      </div>
    </div>
  `;

  const onKey = (e) => {
    if (e.key === 'Escape') {
      window.removeEventListener('keydown', onKey);
      closeBackdrop(el);
    }
  };
  window.addEventListener('keydown', onKey);

  el.addEventListener('click', (e) => {
    if (e.target === el || e.target.closest('.fb-close')) {
      window.removeEventListener('keydown', onKey);
      closeBackdrop(el);
    } else if (e.target.closest('[data-act="ics"]')) {
      downloadIcs(cfg);
    }
  });
}

/** 2. Backlit Papercut Keepsake Wish Reader */
export function openCharmWishReader(wish, cfg) {
  const el = makeBackdrop();
  const status = wish.attending
    ? `Celebrating in person · ${wish.guests || 1} guest${(wish.guests || 1) > 1 ? 's' : ''}`
    : 'Sending warm wishes from afar';

  el.innerHTML = `
    <div class="fb-panel fb-wish-panel">
      <button type="button" class="fb-close" aria-label="Close">&times;</button>
      <div class="fb-kicker">POP-UP STORYBOOK KINGDOM · GUEST KEEPSAKE</div>
      <div class="fb-wish-head">
        <canvas class="fb-wish-canvas" width="128" height="128"></canvas>
        <div>
          <h3 class="fb-wish-name">${esc(wish.name)}</h3>
          <div class="fb-meta-strip">
            <span>${esc(wish.city || 'Lake Geneva')}</span>
            <span>${esc(wish.side || 'Both')}</span>
            <span>${esc(status)}</span>
          </div>
        </div>
      </div>
      <blockquote class="fb-quote">“${esc(wish.message || `Wishing ${cfg.couple.groom.name} & ${cfg.couple.bride.name} a lifetime of unexpected joy.`)}”</blockquote>
    </div>
  `;

  const cv = el.querySelector('.fb-wish-canvas');
  if (cv) {
    const ctx = cv.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = 128 * dpr;
    cv.height = 128 * dpr;
    cv.style.width = '108px';
    cv.style.height = '108px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawPapercutCharm(ctx, 64, 82, {
      charm: wish.charm,
      tint: wish.tint,
      scale: 1.56,
      hovered: true,
      mine: Boolean(wish.mine)
    });
  }

  const onKey = (e) => {
    if (e.key === 'Escape') {
      window.removeEventListener('keydown', onKey);
      closeBackdrop(el);
    }
  };
  window.addEventListener('keydown', onKey);

  el.addEventListener('click', (e) => {
    if (e.target === el || e.target.closest('.fb-close')) {
      window.removeEventListener('keydown', onKey);
      closeBackdrop(el);
    }
  });
}

/** 3. Interactive RSVP + Live Die-Cut Papercut Keepsake Studio */
export function openCharmRsvpStudio(cfg, audio, { guestName = '' } = {}) {
  return new Promise((resolve) => {
    const el = makeBackdrop();
    const charms = cfg.charms || [];
    const tints = cfg.glowTints || [];

    const draft = {
      name: guestName || '',
      city: '',
      side: 'Both',
      attending: true,
      guests: 2,
      charm: charms[0]?.id || 'crown',
      tint: tints[0]?.id || 'honey',
      message: ''
    };

    el.innerHTML = `
      <div class="fb-panel fb-rsvp-panel">
        <button type="button" class="fb-close" aria-label="Close">&times;</button>
        <div class="fb-kicker">RSVP · POP-UP STORYBOOK KINGDOM</div>
        <h2 class="fb-heading">Craft a Pop-Up Keepsake</h2>
        <p class="fb-lead">Choose a die-cut fairy-tale miniature and warm backlight tint to pop up into Arthur &amp; Camille’s Lake Geneva storybook kingdom.</p>

        <div class="fb-rsvp-grid">
          <div class="fb-preview-col">
            <div class="fb-preview-box">
              <canvas id="fb-charm-preview" width="196" height="214"></canvas>
            </div>
            <div class="fb-kicker" style="margin-bottom:0;text-align:center;">LIVE SHADOWBOX PREVIEW</div>
          </div>

          <form class="fb-form" id="fb-rsvp-form">
            <div class="fb-field-row">
              <label class="fb-field">
                <span>Your Name(s) *</span>
                <input name="name" required maxlength="48" placeholder="e.g. Élodie &amp; Lucas" value="${esc(draft.name)}">
              </label>
              <label class="fb-field">
                <span>City</span>
                <input name="city" maxlength="32" placeholder="e.g. Geneva">
              </label>
            </div>

            <div class="fb-field-row">
              <label class="fb-field">
                <span>Attendance</span>
                <select name="attending">
                  <option value="yes" selected>Joyfully attending</option>
                  <option value="no">Sending wishes from afar</option>
                </select>
              </label>
              <label class="fb-field" id="fb-guests-wrap">
                <span>Party Size</span>
                <select name="guests">
                  <option value="1">1 guest</option>
                  <option value="2" selected>2 guests</option>
                  <option value="3">3 guests</option>
                  <option value="4">4 guests</option>
                </select>
              </label>
              <label class="fb-field">
                <span>Close to</span>
                <select name="side">
                  <option value="Both" selected>Both Arthur &amp; Camille</option>
                  <option value="Camille's side">Camille's side</option>
                  <option value="Arthur's side">Arthur's side</option>
                </select>
              </label>
            </div>

            <div class="fb-field">
              <span>3D Pop-Up Storybook Miniature</span>
              <div class="fb-option-grid" id="fb-charm-grid">
                ${charms.map((c, i) => `
                  <button type="button" class="fb-opt${i === 0 ? ' active' : ''}" data-charm="${esc(c.id)}">${esc(c.label)}</button>
                `).join('')}
              </div>
            </div>

            <div class="fb-field">
              <span>Backlight Glow Tint</span>
              <div class="fb-tint-grid" id="fb-tint-grid">
                ${tints.map((tn, i) => `
                  <button type="button" class="fb-tint${i === 0 ? ' active' : ''}" data-tint="${esc(tn.id)}">
                    <i style="background:${esc(tn.hex)}"></i>${esc(tn.label)}
                  </button>
                `).join('')}
              </div>
            </div>

            <label class="fb-field">
              <span>Your Blessing for Arthur &amp; Camille</span>
              <textarea name="message" rows="3" maxlength="260" placeholder="Write a warm note to glow inside their shadowbox…"></textarea>
            </label>

            <button type="submit" class="fb-btn fb-btn-gold fb-full">Pop Up Keepsake in Their Kingdom →</button>
          </form>
        </div>
      </div>
    `;

    const previewCanvas = el.querySelector('#fb-charm-preview');
    const pctx = previewCanvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    previewCanvas.width = 196 * dpr;
    previewCanvas.height = 214 * dpr;
    previewCanvas.style.width = '196px';
    previewCanvas.style.height = '214px';
    pctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const drawPreview = () => {
      pctx.clearRect(0, 0, 196, 214);
      // Subtle folded storybook paper crease line right under the pop-up plinth!
      pctx.strokeStyle = 'rgba(244, 212, 146, 0.38)';
      pctx.setLineDash([5, 5]);
      pctx.lineWidth = 1;
      pctx.beginPath();
      pctx.moveTo(22, 165);
      pctx.lineTo(174, 165);
      pctx.stroke();
      pctx.setLineDash([]);

      drawPapercutCharm(pctx, 98, 130, {
        charm: draft.charm,
        tint: draft.tint,
        scale: 1.75,
        hovered: true,
        mine: true,
        name: draft.name || 'Your Name'
      });
    };
    drawPreview();

    const form = el.querySelector('#fb-rsvp-form');
    const guestsWrap = el.querySelector('#fb-guests-wrap');

    form.name.addEventListener('input', () => {
      draft.name = form.name.value;
      drawPreview();
    });
    form.attending.addEventListener('change', () => {
      draft.attending = form.attending.value === 'yes';
      guestsWrap.style.opacity = draft.attending ? '1' : '0.4';
      form.guests.disabled = !draft.attending;
    });

    el.querySelectorAll('#fb-charm-grid .fb-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        draft.charm = btn.dataset.charm;
        el.querySelectorAll('#fb-charm-grid .fb-opt').forEach((b) => b.classList.toggle('active', b === btn));
        audio.charmBell(2);
        drawPreview();
      });
    });

    el.querySelectorAll('#fb-tint-grid .fb-tint').forEach((btn) => {
      btn.addEventListener('click', () => {
        draft.tint = btn.dataset.tint;
        el.querySelectorAll('#fb-tint-grid .fb-tint').forEach((b) => b.classList.toggle('active', b === btn));
        audio.charmBell(4);
        drawPreview();
      });
    });

    const finish = (val) => {
      window.removeEventListener('keydown', onKey);
      closeBackdrop(el, () => resolve(val));
    };

    const onKey = (e) => {
      if (e.key === 'Escape') finish(null);
    };
    window.addEventListener('keydown', onKey);

    el.addEventListener('click', (e) => {
      if (e.target === el || e.target.closest('.fb-close')) finish(null);
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const saved = await saveCharm({
        name: form.name.value,
        city: form.city.value || 'Lake Geneva',
        side: form.side.value,
        attending: form.attending.value === 'yes',
        guests: Number(form.guests.value) || 1,
        charm: draft.charm,
        tint: draft.tint,
        message: form.message.value
      });
      finish(saved);
    });
  });
}

/** 4. Full-Screen 35mm Pre-Wedding Photographic Lightbox */
export function openPhotoLightbox(items = [], startIdx = 0) {
  if (!items.length) return;
  let idx = ((startIdx % items.length) + items.length) % items.length;
  const el = makeBackdrop();

  el.innerHTML = `
    <div class="fb-lb-shell">
      <button type="button" class="fb-close" aria-label="Close">&times;</button>
      <div class="fb-lb-stage">
        <button type="button" class="fb-lb-nav" data-dir="-1" aria-label="Previous photograph">‹</button>
        <figure class="fb-lb-figure">
          <img id="fb-lb-img" alt="">
          <figcaption class="fb-lb-caption">
            <div>
              <span class="fb-lb-count" id="fb-lb-count"></span>
              <strong id="fb-lb-title"></strong>
            </div>
            <div class="fb-lb-meta">
              <span id="fb-lb-loc"></span>
              <span id="fb-lb-note"></span>
            </div>
          </figcaption>
        </figure>
        <button type="button" class="fb-lb-nav" data-dir="1" aria-label="Next photograph">›</button>
      </div>
    </div>
  `;

  const imgEl = el.querySelector('#fb-lb-img');
  const countEl = el.querySelector('#fb-lb-count');
  const titleEl = el.querySelector('#fb-lb-title');
  const locEl = el.querySelector('#fb-lb-loc');
  const noteEl = el.querySelector('#fb-lb-note');

  const sync = () => {
    const it = items[idx];
    imgEl.src = it.src;
    imgEl.alt = `${it.title} — ${it.location}`;
    countEl.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
    titleEl.textContent = it.title;
    locEl.textContent = it.location;
    noteEl.textContent = it.note;
  };
  sync();

  const step = (d) => {
    idx = (idx + d + items.length) % items.length;
    sync();
  };

  const onKey = (e) => {
    if (e.key === 'Escape') {
      window.removeEventListener('keydown', onKey);
      closeBackdrop(el);
    } else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
  };
  window.addEventListener('keydown', onKey);

  el.addEventListener('click', (e) => {
    const nav = e.target.closest('.fb-lb-nav');
    if (nav) {
      step(Number(nav.dataset.dir));
    } else if (e.target === el || e.target.closest('.fb-close')) {
      window.removeEventListener('keydown', onKey);
      closeBackdrop(el);
    }
  });
}
