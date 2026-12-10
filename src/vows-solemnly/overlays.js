/**
 * Candlelit Parchment & Wax-Sealed Overlays for No. 08 · Solemnly:
 * - openOwlPostDaySheet: Full Great Hall schedule, parents' blessings, couple bios, house attire swatches, .ics, Maps
 * - openOwlPostWishReader: Wax-sealed Owl Post guest wish letter with House Crest
 * - openOwlPostRsvpStudio: Interactive RSVP + live Marauder's Map footstep banner & House Crest studio
 * - openRelicLedger: The Room of Requirement tracker for all 7 Horcruxes, Golden Snitch & Deathly Hallows!
 * - openMemoryLightbox: Full-screen 35mm Pensieve Memory Lightbox with Invisibility Cloak secret note reveal
 */
import {
  drawHouseCrest,
  drawHorcruxRelic,
  drawDeathlyHallows,
  drawGoldenSnitch,
  drawMarauderFootsteps,
  drawPolyjuiceVial
} from './relics.js';
import { saveFootstep, downloadIcs, getSavedHouse, saveHouse, nextRoomIncarnation } from './store.js';

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function makeBackdrop() {
  const el = document.createElement('div');
  el.className = 'hp-backdrop';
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
  if (diff <= 0) return 'Celebrated beneath the floating candles';
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  return `${days} DAYS · ${hours} HOURS UNTIL THE GREAT HALL`;
}

/** 1. Owl Post Wedding Scroll (Schedule, Parents, Couple Bios, Attire, .ics, Maps) */
export function openOwlPostDaySheet(cfg) {
  const el = makeBackdrop();
  const groom = cfg.couple.groom;
  const bride = cfg.couple.bride;

  el.innerHTML = `
    <div class="hp-panel">
      <button type="button" class="hp-close" aria-label="Close">&times;</button>
      <div class="hp-kicker">OWL POST DISPATCH · ${esc(cfg.edition.toUpperCase())}</div>
      <h2 class="hp-heading">${esc(groom.name)} &amp; ${esc(bride.name)}</h2>
      <p class="hp-lead">${esc(cfg.couple.blessing)}</p>
      <div class="hp-countdown">${esc(formatCountdown(cfg.date))}</div>

      <div class="hp-two-col">
        <div class="hp-bio-box">
          <div class="hp-kicker">${esc(groom.houseLabel.toUpperCase())} · ${esc(groom.hometown.toUpperCase())}</div>
          <h3>${esc(groom.full)}</h3>
          <p class="hp-parents">${esc(groom.parents)}</p>
          <ul class="hp-milestones">
            ${(groom.milestones || []).map((m) => `
              <li><span>${esc(m.year)} · ${esc(m.place)}</span>${esc(m.note)}</li>
            `).join('')}
          </ul>
        </div>
        <div class="hp-bio-box">
          <div class="hp-kicker">${esc(bride.houseLabel.toUpperCase())} · ${esc(bride.hometown.toUpperCase())}</div>
          <h3>${esc(bride.full)}</h3>
          <p class="hp-parents">${esc(bride.parents)}</p>
          <ul class="hp-milestones">
            ${(bride.milestones || []).map((m) => `
              <li><span>${esc(m.year)} · ${esc(m.place)}</span>${esc(m.note)}</li>
            `).join('')}
          </ul>
        </div>
      </div>

      <div class="hp-divider-sec">
        <div class="hp-kicker">THE GREAT HALL &amp; CARRIAGES</div>
        <div class="hp-venue">${esc(cfg.venue.name)} · ${esc(cfg.venue.region)}</div>
        <div class="hp-addr">${esc(cfg.venue.address)} · ${esc(cfg.dateDisplay)}</div>
        <p class="hp-copy">${esc(cfg.venue.note)}</p>
      </div>

      <div class="hp-divider-sec">
        <div class="hp-kicker">ORDER OF THE EVENING</div>
        <div class="hp-sched">
          ${(cfg.schedule || []).map((s) => `
            <div class="hp-sched-row">
              <div class="hp-time">${esc(s.time)}</div>
              <div>
                <div class="hp-sched-title">${esc(s.title)}</div>
                <div class="hp-sched-sub">${esc(s.detail)}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="hp-divider-sec">
        <div class="hp-kicker">ATTIRE · ${esc(cfg.attire.title.toUpperCase())}</div>
        <p class="hp-copy">${esc(cfg.attire.note)}</p>
        <div class="hp-swatch-line">
          ${(cfg.attire.swatches || []).map((sw) => `
            <span class="hp-swatch-item"><i style="background:${esc(sw.hex)}"></i>${esc(sw.name)}</span>
          `).join('')}
        </div>
      </div>

      <div class="hp-actions">
        <button type="button" class="hp-btn hp-btn-gold" data-act="ics">Add to Calendar (.ics)</button>
        <a class="hp-btn hp-btn-line" href="${esc(cfg.venue.mapsUrl)}" target="_blank" rel="noopener noreferrer">Open in Maps ↗</a>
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
    if (e.target === el || e.target.closest('.hp-close')) {
      window.removeEventListener('keydown', onKey);
      closeBackdrop(el);
    } else if (e.target.closest('[data-act="ics"]')) {
      downloadIcs(cfg);
    }
  });
}

/** 2. Wax-Sealed Owl Post Guest Wish Reader */
export function openOwlPostWishReader(wish, cfg) {
  const el = makeBackdrop();
  const house = cfg.houses?.[wish.house] || cfg.houses?.gryffindor;
  const status = wish.attending
    ? `Feasting in the Great Hall · ${wish.guests || 1} guest${(wish.guests || 1) > 1 ? 's' : ''}`
    : 'Sending Owl Post from afar';

  el.innerHTML = `
    <div class="hp-panel hp-wish-panel">
      <button type="button" class="hp-close" aria-label="Close">&times;</button>
      <div class="hp-kicker">OWL POST LETTER · ${esc((house?.name || 'HOGWARTS').toUpperCase())}</div>
      <div class="hp-wish-head">
        <canvas class="hp-wish-canvas" width="96" height="96"></canvas>
        <div>
          <h3 class="hp-wish-name">${esc(wish.name)}</h3>
          <div class="hp-meta-strip">
            <span>${esc(house?.table || 'Great Hall')}</span>
            <span>${esc(wish.city || 'Alnwick')}</span>
            <span>${esc(status)}</span>
          </div>
        </div>
      </div>
      <blockquote class="hp-quote">“${esc(wish.message || `Wishing ${cfg.couple.groom.name} & ${cfg.couple.bride.name} a lifetime of magic and mischief.`)}”</blockquote>
    </div>
  `;

  const cv = el.querySelector('.hp-wish-canvas');
  if (cv) {
    const ctx = cv.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = 96 * dpr;
    cv.height = 96 * dpr;
    cv.style.width = '78px';
    cv.style.height = '78px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawHouseCrest(ctx, 48, 48, wish.house || 'gryffindor', 2.05);
  }

  const onKey = (e) => {
    if (e.key === 'Escape') {
      window.removeEventListener('keydown', onKey);
      closeBackdrop(el);
    }
  };
  window.addEventListener('keydown', onKey);

  el.addEventListener('click', (e) => {
    if (e.target === el || e.target.closest('.hp-close')) {
      window.removeEventListener('keydown', onKey);
      closeBackdrop(el);
    }
  });
}

/** 3. Interactive Owl Post RSVP + Live Marauder's Map Footstep & House Crest Studio */
export function openOwlPostRsvpStudio(cfg, audio, { guestName = '', sortedHouse = '' } = {}) {
  return new Promise((resolve) => {
    const el = makeBackdrop();
    const houseList = Object.values(cfg.houses || {});
    const initialHouse = sortedHouse || getSavedHouse() || 'gryffindor';

    const draft = {
      name: guestName || '',
      city: '',
      side: 'Both',
      attending: true,
      guests: 2,
      house: initialHouse,
      message: ''
    };

    el.innerHTML = `
      <div class="hp-panel hp-rsvp-panel">
        <button type="button" class="hp-close" aria-label="Close">&times;</button>
        <div class="hp-kicker">OWL POST · SIGN THE MARAUDER'S MAP</div>
        <h2 class="hp-heading">Send Your Owl Post RSVP</h2>
        <p class="hp-lead">Seal your House Crest and watch your inked footsteps step through the Great Hall oak doors onto the live Marauder's Map.</p>

        <div class="hp-rsvp-grid">
          <div class="hp-preview-col">
            <div class="hp-preview-parchment">
              <canvas id="hp-rsvp-preview" width="204" height="216"></canvas>
            </div>
            <div class="hp-kicker" style="margin-bottom:0;text-align:center;" id="hp-preview-table">${esc(cfg.houses?.[draft.house]?.table || '')}</div>
          </div>

          <form class="hp-form" id="hp-rsvp-form">
            <div class="hp-field-row">
              <label class="hp-field">
                <span>Your Name(s) *</span>
                <input name="name" required maxlength="48" placeholder="e.g. Neville &amp; Hannah" value="${esc(draft.name)}">
              </label>
              <label class="hp-field">
                <span>City</span>
                <input name="city" maxlength="32" placeholder="e.g. Edinburgh">
              </label>
            </div>

            <div class="hp-field-row">
              <label class="hp-field">
                <span>Attendance</span>
                <select name="attending">
                  <option value="yes" selected>Joyfully feasting in person</option>
                  <option value="no">Sending Owl Post from afar</option>
                </select>
              </label>
              <label class="hp-field" id="hp-guests-wrap">
                <span>Party Size</span>
                <select name="guests">
                  <option value="1">1 guest</option>
                  <option value="2" selected>2 guests</option>
                  <option value="3">3 guests</option>
                  <option value="4">4 guests</option>
                </select>
              </label>
              <label class="hp-field">
                <span>Close to</span>
                <select name="side">
                  <option value="Both" selected>Both Theo &amp; Bea</option>
                  <option value="Theodore's side">Theodore's side</option>
                  <option value="Beatrice's side">Beatrice's side</option>
                </select>
              </label>
            </div>

            <div class="hp-field">
              <span>Your Hogwarts House &amp; Banquet Table</span>
              <div class="hp-option-grid" id="hp-house-grid">
                ${houseList.map((h) => `
                  <button type="button" class="hp-opt${h.id === draft.house ? ' active' : ''}" data-house="${esc(h.id)}">
                    <i style="background:${esc(h.primary)};border-color:${esc(h.accent)}"></i>${esc(h.name)}
                  </button>
                `).join('')}
              </div>
            </div>

            <label class="hp-field">
              <span>Your Owl Post Blessing for Theo &amp; Bea</span>
              <textarea name="message" rows="3" maxlength="260" placeholder="Leave a spell, toast, or warm wish sealed in wax…"></textarea>
            </label>

            <button type="submit" class="hp-btn hp-btn-gold hp-full">Dispatch Owl Post &amp; Step Onto the Map →</button>
          </form>
        </div>
      </div>
    `;

    const cv = el.querySelector('#hp-rsvp-preview');
    const pctx = cv.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = 204 * dpr;
    cv.height = 216 * dpr;
    cv.style.width = '204px';
    cv.style.height = '216px';
    pctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const tableEl = el.querySelector('#hp-preview-table');

    const drawPreview = () => {
      pctx.clearRect(0, 0, 204, 216);
      // Warm antique parchment preview surface
      const bg = pctx.createRadialGradient(102, 108, 12, 102, 108, 140);
      bg.addColorStop(0, '#f3e6c8');
      bg.addColorStop(1, '#d7c196');
      pctx.fillStyle = bg;
      pctx.fillRect(0, 0, 204, 216);

      // Subtle compass & House crest at top
      drawHouseCrest(pctx, 102, 54, draft.house, 1.55);

      // Animated-style curved Marauder's Map footstep trail across the parchment!
      const sampleTrail = [
        { x: 46, y: 178, angle: -0.42, foot: 0, alpha: 0.28 },
        { x: 64, y: 168, angle: -0.38, foot: 1, alpha: 0.48 },
        { x: 83, y: 160, angle: -0.32, foot: 0, alpha: 0.72 },
        { x: 104, y: 152, angle: -0.22, foot: 1, alpha: 0.94 }
      ];
      drawMarauderFootsteps(pctx, sampleTrail, {
        name: draft.name.trim() || 'Your Name',
        houseId: draft.house,
        hovered: false,
        mine: true
      });
    };
    drawPreview();

    const form = el.querySelector('#hp-rsvp-form');
    const guestsWrap = el.querySelector('#hp-guests-wrap');

    form.name.addEventListener('input', () => {
      draft.name = form.name.value;
      drawPreview();
    });
    form.attending.addEventListener('change', () => {
      draft.attending = form.attending.value === 'yes';
      guestsWrap.style.opacity = draft.attending ? '1' : '0.4';
      form.guests.disabled = !draft.attending;
    });

    el.querySelectorAll('#hp-house-grid .hp-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        draft.house = btn.dataset.house;
        saveHouse(draft.house);
        el.querySelectorAll('#hp-house-grid .hp-opt').forEach((b) => b.classList.toggle('active', b === btn));
        if (tableEl) tableEl.textContent = cfg.houses?.[draft.house]?.table || '';
        audio.softSpell(2);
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
      if (e.target === el || e.target.closest('.hp-close')) finish(null);
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      saveHouse(draft.house);
      const saved = await saveFootstep({
        name: form.name.value,
        city: form.city.value || 'Alnwick',
        side: form.side.value,
        attending: form.attending.value === 'yes',
        guests: Number(form.guests.value) || 1,
        house: draft.house,
        message: form.message.value
      });
      finish(saved);
    });
  });
}

/**
 * 4. The Transforming Room of Requirement!
 * Every time you open its vanishing door, it reshapes into a different room:
 *   - Visit 1: Theo's Quiet Study & Potion Shelf (Male / Groom's Side of the Story)
 *   - Visit 2: Bea's Starlight Astronomy Alcove (Female / Bride's Side of the Story)
 *   - Visit 3: The Room of Hidden Things (7 Horcrux Relics, Golden Snitch, Deathly Hallows & Patronus Secret)
 * Plus: drink bubbling Polyjuice Potion to transform Theo <-> Bea at will!
 */
export function openRoomOfRequirement(cfg, relicState, audio, {
  forcedMode = null,
  onJumpChapter = null,
  onDrinkPolyjuice = null
} = {}) {
  const el = makeBackdrop();
  const inc = forcedMode
    ? { visitNumber: 0, mode: forcedMode }
    : nextRoomIncarnation();
  let mode = inc.mode;
  let shiftCount = inc.visitNumber;

  const list = cfg.horcruxes || [];
  const foundSet = new Set(relicState.horcruxes || []);
  const foundCount = foundSet.size;
  const allFound = foundCount >= list.length;
  const ror = cfg.roomOfRequirement || {};

  const renderRoom = () => {
    const isTheo = mode === 'theo';
    const isBea = mode === 'bea';
    const isRelics = mode === 'relics';

    let innerBody = '';

    if (isTheo || isBea) {
      const sideKey = isTheo ? 'groom' : 'bride';
      const person = cfg.couple[sideKey];
      const room = isTheo ? ror.theoRoom : ror.beaRoom;
      const otherSide = isTheo ? 'bea' : 'theo';
      const otherName = isTheo ? cfg.couple.bride.name : cfg.couple.groom.name;

      innerBody = `
        <div class="hp-kicker">${esc(room?.kicker || 'THE ROOM OF REQUIREMENT')}</div>
        <h2 class="hp-heading">${esc(room?.roomTitle || `${person.short}'s Room`)}</h2>
        <p class="hp-lead">${esc(room?.subtitle || '')}</p>

        <div class="hp-ror-shift-banner">
          <span>✦ Every time you open the Room of Requirement, its walls reshape — ${shiftCount > 0 ? `Opening #${shiftCount}` : 'Transformed by Polyjuice'}</span>
          <button type="button" class="hp-shift-btn" data-act="pace">Pace Past Wall Again →</button>
        </div>

        <div class="hp-ror-story-grid">
          <div class="hp-ror-portrait-col">
            <div class="hp-ror-frame">
              <img src="${esc(room?.photo || person.photo)}" alt="${esc(person.full)}">
              <span class="hp-ror-badge">${esc(room?.badge || person.houseLabel)}</span>
            </div>
            <div class="hp-ror-person-meta">
              <strong>${esc(person.full)}</strong>
              <span>${esc(person.parents)}</span>
              <em>${esc(person.craft)} · ${esc(person.hometown)}</em>
            </div>
            <button type="button" class="hp-poly-btn" data-act="poly" data-to="${otherSide}">
              <canvas id="hp-poly-cv" width="44" height="44"></canvas>
              <span>
                <strong>Drink Polyjuice Potion</strong>
                <em>Transform into ${esc(otherName)}’s side of the story →</em>
              </span>
            </button>
          </div>

          <div class="hp-ror-narrative-col">
            <blockquote class="hp-quote hp-ror-quote">${esc(room?.confession || person.note)}</blockquote>
            <div class="hp-ror-beats">
              ${(room?.chapters || []).map((ch) => `
                <div class="hp-ror-beat">
                  <div class="hp-kicker" style="margin-bottom:5px;">${esc(ch.label)}</div>
                  <p>${esc(ch.text)}</p>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    } else {
      innerBody = `
        <div class="hp-kicker">${esc(ror.hiddenRoom?.kicker || 'THE ROOM OF REQUIREMENT · HIDDEN RELICS')}</div>
        <h2 class="hp-heading">${foundCount} of ${list.length} Horcruxes Discovered</h2>
        <p class="hp-lead">${
          allFound
            ? 'Mischief truly managed — you uncovered every single hidden artifact tucked inside Theo &amp; Bea’s invitation!'
            : 'Curiosity rewards observant eyes: seven Horcruxes, a zipping Golden Snitch, and the Deathly Hallows hide quietly across the five chapters.'
        }</p>

        <div class="hp-ror-shift-banner">
          <span>✦ Every time you open the Room of Requirement, its walls reshape — ${shiftCount > 0 ? `Opening #${shiftCount}` : 'Hidden Chamber'}</span>
          <button type="button" class="hp-shift-btn" data-act="pace">Pace Past Wall Again →</button>
        </div>

        ${allFound ? `
          <div class="hp-patronus-card">
            <div class="hp-kicker">EXPECTO PATRONUM · SECRET POSTSCRIPT UNLOCKED</div>
            <p class="hp-quote" style="margin:0;">“After all this time?” — “Always.” Thank you for exploring every shadowy corner of our invitation. Mention ‘Felix Felicis’ to the bartender at the Great Hall for our secret off-menu butterbeer cocktail! — Theo &amp; Bea</p>
          </div>
        ` : ''}

        <div class="hp-special-row">
          <div class="hp-special-pill${relicState.snitch ? ' unlocked' : ''}">
            <canvas id="hp-leg-snitch" width="54" height="44"></canvas>
            <div>
              <strong>Golden Snitch</strong>
              <span>${relicState.snitch ? 'Caught! “I open at the close — 13 · XI · 2027”' : 'Watch the rafters — catch it as it zips past!'}</span>
            </div>
          </div>
          <div class="hp-special-pill${relicState.hallows ? ' unlocked' : ''}">
            <canvas id="hp-leg-hallows" width="46" height="44"></canvas>
            <div>
              <strong>Deathly Hallows</strong>
              <span>${relicState.hallows ? 'Illuminated! Master of the Map &amp; Cloak.' : 'Seek the sacred triangle-circle-line mark.'}</span>
            </div>
          </div>
        </div>

        <div class="hp-relic-grid">
          ${list.map((h) => {
            const isFound = foundSet.has(h.id);
            return `
              <div class="hp-relic-card${isFound ? ' found' : ''}">
                <canvas class="hp-relic-cv" data-id="${esc(h.id)}" data-found="${isFound ? '1' : '0'}" width="60" height="60"></canvas>
                <div class="hp-relic-body">
                  <div class="hp-relic-title">
                    <span>0${h.no} · ${esc(isFound ? h.name : 'Undiscovered Relic')}</span>
                    ${!isFound ? `<button type="button" class="hp-jump-btn" data-ch="${h.chapter}">Visit Ch. ${['I','II','III','IV','V'][h.chapter]} →</button>` : '<em>Found</em>'}
                  </div>
                  <p>${esc(isFound ? h.note : h.hint)}</p>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }

    const themeCls = isTheo ? ' hp-panel-slytherin' : isBea ? ' hp-panel-gryffindor' : '';
    el.innerHTML = `
      <div class="hp-panel${themeCls}">
        <button type="button" class="hp-close" aria-label="Close">&times;</button>
        <div class="hp-ror-tabs">
          <button type="button" class="hp-ror-tab${isTheo ? ' active' : ''}" data-mode="theo">I · Theo’s Study (His Side)</button>
          <button type="button" class="hp-ror-tab${isBea ? ' active' : ''}" data-mode="bea">II · Bea’s Alcove (Her Side)</button>
          <button type="button" class="hp-ror-tab${isRelics ? ' active' : ''}" data-mode="relics">III · Hidden Things (${foundCount}/${list.length})</button>
        </div>
        ${innerBody}
      </div>
    `;

    // Render crisp mini canvases inside the newly shaped room!
    const polyCv = el.querySelector('#hp-poly-cv');
    if (polyCv) {
      const c = polyCv.getContext('2d');
      drawPolyjuiceVial(c, 22, 24, { side: isTheo ? 'bea' : 'theo', hovered: true, t: 1.1, scale: 0.96 });
    }
    const snCv = el.querySelector('#hp-leg-snitch');
    if (snCv) {
      const c = snCv.getContext('2d');
      drawGoldenSnitch(c, 27, 22, 0.3, 0.85, relicState.snitch);
    }
    const hlCv = el.querySelector('#hp-leg-hallows');
    if (hlCv) {
      const c = hlCv.getContext('2d');
      drawDeathlyHallows(c, 23, 24, 15, relicState.hallows ? '#f6d684' : 'rgba(232, 210, 162, 0.45)', relicState.hallows ? 0.8 : 0);
    }
    el.querySelectorAll('.hp-relic-cv').forEach((cv) => {
      const c = cv.getContext('2d');
      drawHorcruxRelic(c, cv.dataset.id, 30, 30, {
        scale: 1.32,
        found: cv.dataset.found === '1',
        hovered: false,
        t: 1
      });
    });
  };

  renderRoom();

  const onKey = (e) => {
    if (e.key === 'Escape') {
      window.removeEventListener('keydown', onKey);
      closeBackdrop(el);
    }
  };
  window.addEventListener('keydown', onKey);

  el.addEventListener('click', (e) => {
    const tab = e.target.closest('.hp-ror-tab');
    if (tab && tab.dataset.mode && tab.dataset.mode !== mode) {
      mode = tab.dataset.mode;
      if (audio?.roomShift) audio.roomShift();
      if ((mode === 'theo' || mode === 'bea') && onDrinkPolyjuice) onDrinkPolyjuice(mode, true);
      renderRoom();
      return;
    }

    const poly = e.target.closest('[data-act="poly"]');
    if (poly) {
      const targetSide = poly.dataset.to;
      mode = targetSide;
      if (audio?.potionBubble) audio.potionBubble(targetSide);
      if (onDrinkPolyjuice) onDrinkPolyjuice(targetSide, false);
      renderRoom();
      return;
    }

    const pace = e.target.closest('[data-act="pace"]');
    if (pace) {
      const next = nextRoomIncarnation();
      mode = next.mode === mode
        ? (mode === 'theo' ? 'bea' : mode === 'bea' ? 'relics' : 'theo')
        : next.mode;
      shiftCount = next.visitNumber;
      if (audio?.roomShift) audio.roomShift();
      renderRoom();
      return;
    }

    const jump = e.target.closest('.hp-jump-btn');
    if (jump) {
      window.removeEventListener('keydown', onKey);
      closeBackdrop(el);
      if (onJumpChapter) onJumpChapter(Number(jump.dataset.ch) || 0);
      return;
    }

    if (e.target === el || e.target.closest('.hp-close')) {
      window.removeEventListener('keydown', onKey);
      closeBackdrop(el);
    }
  });
}

export function openRelicLedger(cfg, relicState, onJumpChapter) {
  return openRoomOfRequirement(cfg, relicState, null, { forcedMode: 'relics', onJumpChapter });
}

/** 5. Full-Screen 35mm Pensieve Memory Lightbox + Invisibility Cloak Secret Note Reveal */
export function openMemoryLightbox(items = [], startIdx = 0) {
  if (!items.length) return;
  let idx = ((startIdx % items.length) + items.length) % items.length;
  let cloakOn = false;
  const el = makeBackdrop();

  el.innerHTML = `
    <div class="hp-lb-shell">
      <button type="button" class="hp-close" aria-label="Close">&times;</button>
      <div class="hp-lb-stage">
        <button type="button" class="hp-lb-nav" data-dir="-1" aria-label="Previous memory">‹</button>
        <figure class="hp-lb-figure">
          <img id="hp-lb-img" alt="">
          <figcaption class="hp-lb-caption">
            <div>
              <span class="hp-lb-count" id="hp-lb-count"></span>
              <strong id="hp-lb-title"></strong>
            </div>
            <div class="hp-lb-meta">
              <span id="hp-lb-loc"></span>
              <button type="button" class="hp-cloak-pill" id="hp-lb-cloak">Invisibility Cloak: Hidden Note</button>
            </div>
          </figcaption>
          <div class="hp-lb-note-line" id="hp-lb-note"></div>
        </figure>
        <button type="button" class="hp-lb-nav" data-dir="1" aria-label="Next memory">›</button>
      </div>
    </div>
  `;

  const imgEl = el.querySelector('#hp-lb-img');
  const countEl = el.querySelector('#hp-lb-count');
  const titleEl = el.querySelector('#hp-lb-title');
  const locEl = el.querySelector('#hp-lb-loc');
  const noteEl = el.querySelector('#hp-lb-note');
  const cloakBtn = el.querySelector('#hp-lb-cloak');

  const sync = () => {
    const it = items[idx];
    imgEl.src = it.src;
    imgEl.alt = `${it.title} — ${it.location}`;
    countEl.textContent = `MEMORY ${String(idx + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
    titleEl.textContent = it.title;
    locEl.textContent = it.location;
    noteEl.textContent = cloakOn && it.secret ? it.secret : it.note;
    noteEl.classList.toggle('secret', cloakOn);
    cloakBtn.classList.toggle('active', cloakOn);
    cloakBtn.textContent = cloakOn ? '✦ Invisibility Cloak Active' : '✦ Peer Under Invisibility Cloak';
  };
  sync();

  const step = (d) => {
    idx = (idx + d + items.length) % items.length;
    sync();
  };

  cloakBtn.addEventListener('click', () => {
    cloakOn = !cloakOn;
    sync();
  });

  const onKey = (e) => {
    if (e.key === 'Escape') {
      window.removeEventListener('keydown', onKey);
      closeBackdrop(el);
    } else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
  };
  window.addEventListener('keydown', onKey);

  el.addEventListener('click', (e) => {
    const nav = e.target.closest('.hp-lb-nav');
    if (nav) step(Number(nav.dataset.dir));
    else if (e.target === el || e.target.closest('.hp-close')) {
      window.removeEventListener('keydown', onKey);
      closeBackdrop(el);
    }
  });
}
