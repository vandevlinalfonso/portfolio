/**
 * Architectural Backlit Glasshouse Overlays for No. 06 · Verso
 * Crisp hairline obsidian-emerald glass panels (zero cream stationery pills!):
 * - The Day & Both Families Sheet (explicit parents' lineages, milestones, Edinburgh schedule, .ics)
 * - Backlit Pressed-Botanical Wish Reader
 * - Pressed-Bloom Glasshouse RSVP Studio (live backlit specimen preview -> hung in conservatory)
 */
import { drawBacklitSpecimen, GLASS_TINTS } from './botanicals.js';
import { downloadIcs, saveBloom } from './store.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function createBackdrop(id) {
  document.getElementById(id)?.remove();
  const el = document.createElement('div');
  el.id = id;
  el.className = 'vs-backdrop';
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('open'));

  const close = () => {
    el.classList.remove('open');
    setTimeout(() => el.remove(), 220);
  };

  el.addEventListener('click', (e) => {
    if (e.target === el) close();
  });

  const onKey = (e) => {
    if (e.key === 'Escape') {
      window.removeEventListener('keydown', onKey);
      close();
    }
  };
  window.addEventListener('keydown', onKey);

  return { el, close: () => { window.removeEventListener('keydown', onKey); close(); } };
}

function countdownText(iso) {
  const diff = new Date(iso).getTime() - Date.now();
  if (diff <= 0) return 'Today under the Palm House dome';
  const days = Math.floor(diff / 86400000);
  const hrs = Math.floor((diff % 86400000) / 3600000);
  return `${days} DAYS  ·  ${hrs} HOURS UNTIL EDINBURGH`;
}

/** 1. The Day & Families Architectural Sheet */
export function openDaySheet(cfg) {
  const { el, close } = createBackdrop('vs-day-modal');
  const g = cfg.couple.groom;
  const b = cfg.couple.bride;

  el.innerHTML = `
    <div class="vs-panel vs-day-panel" role="dialog" aria-modal="true" aria-label="The Wedding Day">
      <button type="button" class="vs-close close" aria-label="Close">×</button>
      <div class="vs-kicker">EDITION NO. 06 · VERSO  —  ${esc(cfg.dateShort)}</div>
      <h2 class="vs-heading">${esc(g.name)} &amp; ${esc(b.name)}</h2>
      <p class="vs-lead">${esc(cfg.couple.blessing)}</p>
      <div class="vs-countdown">${esc(countdownText(cfg.date))}</div>

      <div class="vs-two-col">
        <div class="vs-bio-box">
          <div class="vs-kicker">${esc(g.sideTitle)}  ·  ${esc(g.born)}</div>
          <h3>${esc(g.full)}</h3>
          <p class="vs-parents">${esc(g.parents)}</p>
          <ul class="vs-milestones">
            ${g.milestones.map((m) => `<li><span>${esc(m.year)} · ${esc(m.place)}</span> ${esc(m.note)}</li>`).join('')}
          </ul>
        </div>
        <div class="vs-bio-box">
          <div class="vs-kicker">${esc(b.sideTitle)}  ·  ${esc(b.born)}</div>
          <h3>${esc(b.full)}</h3>
          <p class="vs-parents">${esc(b.parents)}</p>
          <ul class="vs-milestones">
            ${b.milestones.map((m) => `<li><span>${esc(m.year)} · ${esc(m.place)}</span> ${esc(m.note)}</li>`).join('')}
          </ul>
        </div>
      </div>

      <div class="vs-divider-sec">
        <div class="vs-kicker">VENUE &amp; ARRIVAL</div>
        <div class="vs-venue">${esc(cfg.venue.name)} — ${esc(cfg.venue.region)}</div>
        <div class="vs-addr">${esc(cfg.venue.address)}</div>
        <p class="vs-copy">${esc(cfg.venue.note)}</p>
      </div>

      <div class="vs-divider-sec">
        <div class="vs-kicker">ORDER OF THE EVENING</div>
        <div class="vs-sched">
          ${cfg.schedule.map((s) => `
            <div class="vs-sched-row">
              <span class="vs-time">${esc(s.time)}</span>
              <div>
                <div class="vs-sched-title">${esc(s.title)}</div>
                <div class="vs-sched-sub">${esc(s.detail)}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="vs-divider-sec">
        <div class="vs-kicker">ATTIRE · ${esc(cfg.attire.title)}</div>
        <p class="vs-copy">${esc(cfg.attire.note)}</p>
        <div class="vs-swatch-line">
          ${cfg.attire.swatches.map((sw) => `
            <span class="vs-swatch-item"><i style="background:${esc(sw.hex)}"></i>${esc(sw.name)}</span>
          `).join('')}
        </div>
      </div>

      <div class="vs-actions">
        <button type="button" class="vs-btn vs-btn-gold" id="vs-ics-btn">Add to Calendar (.ics)</button>
        <a class="vs-btn vs-btn-line" href="${esc(cfg.venue.mapsUrl)}" target="_blank" rel="noopener">Open in Maps ↗</a>
      </div>
    </div>
  `;

  el.querySelector('.close').addEventListener('click', close);
  el.querySelector('#vs-ics-btn').addEventListener('click', () => downloadIcs(cfg));
}

/** 2. Backlit Pressed-Botanical Wish Reader */
export function openBloomWishReader(bloom, cfg) {
  const { el, close } = createBackdrop('vs-wish-modal');
  const fMeta = cfg.flowers.find((f) => f.id === bloom.flower) || cfg.flowers[0];
  const tMeta = cfg.tints.find((t) => t.id === bloom.tint) || cfg.tints[0];

  el.innerHTML = `
    <div class="vs-panel vs-wish-panel" role="dialog" aria-modal="true" aria-label="Pressed Botanical Wish">
      <button type="button" class="vs-close close" aria-label="Close">×</button>
      <div class="vs-wish-head">
        <canvas id="vs-wish-canvas" width="144" height="166" aria-hidden="true"></canvas>
        <div>
          <div class="vs-kicker">${esc(bloom.side || 'Both')}  ·  ${esc(bloom.city || 'Edinburgh')}</div>
          <h3 class="vs-wish-name">${esc(bloom.name)}</h3>
          <div class="vs-meta-strip">
            <span>${esc(fMeta.label)}</span>
            <span>${esc(tMeta.label)}</span>
            <span>${bloom.attending ? `Attending (${bloom.guests || 1})` : 'Sending love from afar'}</span>
          </div>
        </div>
      </div>
      <blockquote class="vs-quote">“${esc(bloom.message || 'Wishing you endless warm light together.')}”</blockquote>
    </div>
  `;

  el.querySelector('.close').addEventListener('click', close);

  const cvs = el.querySelector('#vs-wish-canvas');
  const ctx = cvs.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cvs.width = 144 * dpr;
  cvs.height = 166 * dpr;
  cvs.style.width = '112px';
  cvs.style.height = '130px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawBacklitSpecimen(ctx, 72, 83, {
    flower: bloom.flower,
    tint: bloom.tint,
    scale: 1.32,
    hovered: true,
    mine: Boolean(bloom.mine),
    name: bloom.name,
    city: bloom.city,
    message: bloom.message
  });
}

/** 3. Pressed-Bloom Backlit Conservatory RSVP Studio */
export function openBloomRsvpStudio(cfg, audio, { guestName = '' } = {}) {
  return new Promise((resolve) => {
    const { el, close } = createBackdrop('vs-rsvp-modal');
    let settled = false;
    const finish = (val) => {
      if (settled) return;
      settled = true;
      close();
      resolve(val);
    };

    const state = {
      flower: cfg.flowers[0]?.id || 'sakura',
      tint: cfg.tints[0]?.id || 'amber',
      glowPulse: 0
    };

    el.innerHTML = `
      <div class="vs-panel vs-rsvp-panel" role="dialog" aria-modal="true" aria-label="Press a Botanical and RSVP">
        <button type="button" class="vs-close close" aria-label="Close">×</button>
        <div class="vs-kicker">THE BACKLIT KEEPSAKE TABLE  ·  RSVP</div>
        <h2 class="vs-heading">Press Your Vellum Card</h2>
        <p class="vs-lead">Press a wildflower onto a translucent rag-vellum slip and lay your blessing onto Kenji &amp; Freya’s backlit studio light table.</p>

        <div class="vs-rsvp-grid">
          <div class="vs-preview-col">
            <div class="vs-preview-glass">
              <canvas id="vs-rsvp-canvas" width="210" height="236"></canvas>
            </div>
            <button type="button" class="vs-btn vs-btn-line vs-full" id="vs-glow-btn">☀ Hold Up to Light</button>
          </div>

          <form class="vs-form" id="vs-rsvp-form">
            <div class="vs-field-row">
              <label class="vs-field">
                <span>Your Name *</span>
                <input type="text" name="name" required maxlength="48" value="${esc(guestName)}" placeholder="e.g. Elena & Marco">
              </label>
              <label class="vs-field">
                <span>City</span>
                <input type="text" name="city" maxlength="32" placeholder="Kyoto, Gothenburg, London...">
              </label>
            </div>

            <div class="vs-pick-group">
              <div class="vs-kicker">PRESSED BOTANICAL</div>
              <div class="vs-option-grid" id="vs-flower-pick">
                ${cfg.flowers.map((f) => `
                  <button type="button" class="vs-opt${f.id === state.flower ? ' active' : ''}" data-flower="${esc(f.id)}">${esc(f.label)}</button>
                `).join('')}
              </div>
            </div>

            <div class="vs-pick-group">
              <div class="vs-kicker">BACKLIT GLASS TINT</div>
              <div class="vs-tint-grid" id="vs-tint-pick">
                ${cfg.tints.map((t) => `
                  <button type="button" class="vs-tint${t.id === state.tint ? ' active' : ''}" data-tint="${esc(t.id)}">
                    <i style="background:${esc(t.hex)}"></i>${esc(t.label.split(' ')[1] || t.label)}
                  </button>
                `).join('')}
              </div>
            </div>

            <div class="vs-field-row">
              <label class="vs-field">
                <span>Whose Side</span>
                <select name="side">
                  <option value="Both">Both Kenji &amp; Freya</option>
                  <option value="Kenji's side">Kenji's side</option>
                  <option value="Freya's side">Freya's side</option>
                </select>
              </label>
              <label class="vs-field">
                <span>Attendance</span>
                <select name="attending">
                  <option value="yes">Joyfully attending</option>
                  <option value="no">Sending love from afar</option>
                </select>
              </label>
              <label class="vs-field vs-guests-field">
                <span>Guests</span>
                <input type="number" name="guests" min="1" max="6" value="2">
              </label>
            </div>

            <label class="vs-field">
              <span>Your Blessing *</span>
              <textarea name="message" rows="3" required maxlength="260" placeholder="Leave a wish to glow through the glasshouse..."></textarea>
            </label>

            <button type="submit" class="vs-btn vs-btn-gold vs-full">Place Vellum Card on Light Table →</button>
          </form>
        </div>
      </div>
    `;

    el.querySelector('.close').addEventListener('click', () => finish(null));

    const cvs = el.querySelector('#vs-rsvp-canvas');
    const ctx = cvs.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cvs.width = 210 * dpr;
    cvs.height = 236 * dpr;
    cvs.style.width = '180px';
    cvs.style.height = '202px';

    const renderPreview = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, 210, 236);
      const pal = GLASS_TINTS[state.tint] || GLASS_TINTS.amber;

      const bg = ctx.createRadialGradient(105, 118, 10, 105, 118, 96 + state.glowPulse * 18);
      bg.addColorStop(0, state.glowPulse > 0.1 ? pal.glow : pal.wash);
      bg.addColorStop(1, 'rgba(18, 28, 26, 0)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 210, 236);

      const nameVal = el.querySelector('input[name="name"]')?.value || 'Your Name';
      const cityVal = el.querySelector('input[name="city"]')?.value || 'Edinburgh';
      drawBacklitSpecimen(ctx, 105, 118, {
        flower: state.flower,
        tint: state.tint,
        scale: 1.56 + state.glowPulse * 0.08,
        hovered: state.glowPulse > 0.08,
        mine: true,
        name: nameVal,
        city: cityVal
      });
    };

    const pulseGlow = () => {
      state.glowPulse = 1;
      audio?.glassChime(Math.floor(Math.random() * 6));
      const step = () => {
        state.glowPulse *= 0.84;
        if (state.glowPulse < 0.02) state.glowPulse = 0;
        renderPreview();
        if (state.glowPulse > 0) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    renderPreview();
    el.querySelector('#vs-glow-btn').addEventListener('click', pulseGlow);

    el.querySelectorAll('#vs-flower-pick .vs-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.flower = btn.dataset.flower;
        el.querySelectorAll('#vs-flower-pick .vs-opt').forEach((b) => b.classList.toggle('active', b === btn));
        pulseGlow();
      });
    });

    el.querySelectorAll('#vs-tint-pick .vs-tint').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tint = btn.dataset.tint;
        el.querySelectorAll('#vs-tint-pick .vs-tint').forEach((b) => b.classList.toggle('active', b === btn));
        pulseGlow();
      });
    });

    const form = el.querySelector('#vs-rsvp-form');
    form.querySelector('input[name="name"]')?.addEventListener('input', renderPreview);
    form.querySelector('input[name="city"]')?.addEventListener('input', renderPreview);
    const attSel = form.querySelector('select[name="attending"]');
    const guestsField = form.querySelector('.vs-guests-field');
    attSel.addEventListener('change', () => {
      guestsField.style.opacity = attSel.value === 'yes' ? '1' : '0.4';
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const saved = await saveBloom({
        name: fd.get('name'),
        city: fd.get('city') || 'Edinburgh',
        side: fd.get('side') || 'Both',
        attending: fd.get('attending') === 'yes',
        guests: Number(fd.get('guests')) || 1,
        flower: state.flower,
        tint: state.tint,
        message: fd.get('message')
      });
      audio?.reunionChord();
      finish(saved);
    });
  });
}

/** 4. Full-Screen 35mm Editorial Photographic Lightbox (scales cleanly for 6, 8, 24+ photos!) */
export function openPhotoLightbox(items, startIndex = 0) {
  if (!Array.isArray(items) || !items.length) return;
  let idx = Math.max(0, Math.min(items.length - 1, startIndex));
  const { el, close } = createBackdrop('vs-lightbox');

  el.innerHTML = `
    <div class="vs-lb-shell" role="dialog" aria-modal="true" aria-label="Pre-Wedding Photograph">
      <button type="button" class="vs-close close" aria-label="Close">×</button>
      <div class="vs-lb-stage">
        <button type="button" class="vs-lb-nav vs-lb-prev" aria-label="Previous photograph">‹</button>
        <figure class="vs-lb-figure">
          <img id="vs-lb-img" alt="">
          <figcaption class="vs-lb-caption">
            <div>
              <span class="vs-lb-count" id="vs-lb-count"></span>
              <strong id="vs-lb-title"></strong>
            </div>
            <div class="vs-lb-meta">
              <span id="vs-lb-loc"></span>
              <span id="vs-lb-frame"></span>
            </div>
          </figcaption>
        </figure>
        <button type="button" class="vs-lb-nav vs-lb-next" aria-label="Next photograph">›</button>
      </div>
    </div>
  `;

  const img = el.querySelector('#vs-lb-img');
  const countEl = el.querySelector('#vs-lb-count');
  const titleEl = el.querySelector('#vs-lb-title');
  const locEl = el.querySelector('#vs-lb-loc');
  const frameEl = el.querySelector('#vs-lb-frame');

  const pad = (n) => String(n).padStart(2, '0');
  const render = () => {
    const it = items[idx];
    img.src = it.src;
    img.alt = it.title || 'Pre-wedding photograph';
    countEl.textContent = `${pad(idx + 1)} / ${pad(items.length)}`;
    titleEl.textContent = it.title || '';
    locEl.textContent = it.location || '';
    frameEl.textContent = it.frame || '';
  };

  const step = (d) => {
    idx = (idx + d + items.length) % items.length;
    render();
  };

  const onKey = (e) => {
    if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
  };
  window.addEventListener('keydown', onKey);

  const origClose = close;
  const fullClose = () => {
    window.removeEventListener('keydown', onKey);
    origClose();
  };

  el.querySelector('.close').addEventListener('click', fullClose);
  el.querySelector('.vs-lb-prev').addEventListener('click', () => step(-1));
  el.querySelector('.vs-lb-next').addEventListener('click', () => step(1));
  el.addEventListener('click', (e) => {
    if (e.target === el) fullClose();
  });

  render();
}

