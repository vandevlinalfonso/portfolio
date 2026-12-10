import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/cormorant-garamond/600-italic.css';
import '@fontsource/space-grotesk/400.css';
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/600.css';

import {
  initStore,
  getFootsteps,
  getSavedHouse,
  saveHouse,
  getRelicProgress,
  recordHorcrux,
  recordSpecialRelic,
  getPolyjuiceForm,
  savePolyjuiceForm
} from './vows-solemnly/store.js';
import { SolemnlyAudio } from './vows-solemnly/audio.js';
import { SolemnlyStage } from './vows-solemnly/stage.js';
import { drawHouseCrest } from './vows-solemnly/relics.js';
import {
  openOwlPostDaySheet,
  openOwlPostWishReader,
  openOwlPostRsvpStudio,
  openRoomOfRequirement,
  openMemoryLightbox
} from './vows-solemnly/overlays.js';

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getGuestNameFromUrl() {
  try {
    const p = new URLSearchParams(window.location.search);
    return (p.get('to') || p.get('guest') || '').trim().slice(0, 48);
  } catch {
    return '';
  }
}

async function boot() {
  const res = await fetch('./config.json');
  const cfg = await res.json();

  initStore(cfg.wishes || []);
  const audio = new SolemnlyAudio();
  const guestName = getGuestNameFromUrl();
  let sortedHouse = getSavedHouse();
  let relicState = getRelicProgress();

  const canvas = document.getElementById('solemnly-canvas');
  const compassEl = document.getElementById('solemnly-compass');
  const btnDay = document.getElementById('btn-day');
  const btnRsvp = document.getElementById('btn-rsvp');
  const btnSound = document.getElementById('btn-sound');
  const sortingHost = document.getElementById('hp-sorting-stage');
  const toastEl = document.getElementById('hp-toast');
  const tooltipEl = document.getElementById('hp-tooltip');

  let toastTimer = null;
  function showToast(kicker, message, duration = 4200) {
    if (!toastEl) return;
    toastEl.innerHTML = `<span class="hp-toast-kicker">${esc(kicker)}</span><strong>${esc(message)}</strong>`;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), duration);
  }

  let stage = null;

  function openRoom(forcedMode = null) {
    audio.ensure();
    audio.roomShift();
    openRoomOfRequirement(cfg, relicState, audio, {
      forcedMode,
      onJumpChapter: (ch) => stage?.goToChapter(ch),
      onDrinkPolyjuice: (side, silent) => {
        savePolyjuiceForm(side);
        stage?.setPolyjuiceSide(side, Boolean(silent));
      }
    });
  }

  async function openRsvp() {
    audio.ensure();
    const saved = await openOwlPostRsvpStudio(cfg, audio, { guestName, sortedHouse });
    if (saved) {
      sortedHouse = saved.house || sortedHouse;
      stage?.setSortedHouse(sortedHouse, false);
      stage?.addFootstep(saved);
      showToast(
        'OWL POST DISPATCHED',
        `${saved.name}’s footsteps are now strolling inside ${cfg.houses?.[saved.house]?.name || 'the Great Hall'}!`
      );
    }
  }

  /* ---------- Interactive Chapter IV Theatrical Sorting Dais Overlay ---------- */
  let sortStep = sortedHouse ? 2 : 0;
  let sortScores = { gryffindor: 0, ravenclaw: 0, hufflepuff: 0, slytherin: 0 };

  function finishSorting(houseId) {
    sortedHouse = houseId;
    saveHouse(houseId);
    sortStep = (cfg.sortingQuestions || []).length;
    stage?.setSortedHouse(houseId, true);
    audio.sortingFanfare(houseId);
    const h = cfg.houses?.[houseId];
    if (h) showToast('THE SORTING HAT PROCLAIMS', `${h.name}! Seated at ${h.table}.`, 4600);
    renderSortingStage();
  }

  function renderSortingStage() {
    if (!sortingHost) return;
    const qs = cfg.sortingQuestions || [];
    const houses = cfg.houses || {};

    if (sortStep >= qs.length && sortedHouse && houses[sortedHouse]) {
      const h = houses[sortedHouse];
      sortingHost.innerHTML = `
        <div class="hp-dais-verdict">
          <div class="hp-dais-head">
            <canvas id="hp-sort-crest" width="76" height="76"></canvas>
            <div>
              <div class="hp-dais-kicker">BETTER BE…</div>
              <h2 class="hp-dais-house" style="color:${esc(h.accent)}">${esc(h.name)}!</h2>
              <div class="hp-dais-table">${esc(h.table)}</div>
            </div>
          </div>
          <p class="hp-dais-whisper">“${esc(h.verdict)}”</p>
          <div class="hp-dais-actions">
            <button type="button" class="hp-btn hp-btn-gold" data-sort-act="hall">Enter the Great Hall · V →</button>
            <button type="button" class="hp-btn hp-btn-line" data-sort-act="rsvp">Send Owl Post RSVP</button>
            <button type="button" class="hp-btn-quiet" data-sort-act="resort">Re-Sort Me</button>
          </div>
        </div>
      `;

      const cv = sortingHost.querySelector('#hp-sort-crest');
      if (cv) {
        const c = cv.getContext('2d');
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        cv.width = 76 * dpr;
        cv.height = 76 * dpr;
        cv.style.width = '64px';
        cv.style.height = '64px';
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawHouseCrest(c, 38, 38, sortedHouse, 1.72);
      }
      return;
    }

    const q = qs[sortStep] || qs[0];
    sortingHost.innerHTML = `
      <div class="hp-dais-ceremony">
        <div class="hp-dais-kicker">THE SORTING HAT WHISPERS · ${sortStep + 1} OF ${qs.length}</div>
        <h2 class="hp-dais-q">“${esc(q.q)}”</h2>
        <div class="hp-dais-choices">
          ${q.options.map((opt) => `
            <button type="button" class="hp-dais-choice" data-house="${esc(opt.house)}">
              <span>${esc(opt.label)}</span>
            </button>
          `).join('')}
        </div>
        <div class="hp-dais-hint">Or click any towering House Banner hanging on the stone pillars above</div>
      </div>
    `;
  }

  stage = new SolemnlyStage(canvas, cfg, audio, {
    onChapterChange: (idx, ch) => syncChapterUi(idx, ch),
    onCloakChange: (active) => {
      if (active) {
        showToast('INVISIBILITY CLOAK DRAPED', 'Glide across the parchment, forest mist & Pensieve to read hidden whispers.');
      }
    },
    onPolyjuiceChange: (side) => {
      savePolyjuiceForm(side);
      const msg = side === 'theo'
        ? 'Polyjuice Potion active — experiencing Theodore’s Slytherin side of the story.'
        : side === 'bea'
          ? 'Polyjuice Potion active — experiencing Beatrice’s Gryffindor side of the story.'
          : 'Polyjuice wore off — viewing Theodore & Beatrice together.';
      showToast('POLYJUICE POTION', msg, 3600);
    },
    onPickHouseBanner: (houseId) => finishSorting(houseId),
    onOpenRoom: () => openRoom(null),
    onOpenDay: () => {
      audio.ensure();
      openOwlPostDaySheet(cfg);
    },
    onOpenRsvp: () => openRsvp(),
    onOpenWish: (wish) => {
      audio.ensure();
      openOwlPostWishReader(wish, cfg);
    },
    onOpenPhoto: (idx) => {
      audio.ensure();
      openMemoryLightbox(cfg.gallery || [], idx);
    },
    onHorcruxFound: (id) => {
      const { isNew, state } = recordHorcrux(id);
      relicState = state;
      stage.setRelicState(relicState);
      const item = (cfg.horcruxes || []).find((h) => h.id === id);
      const count = relicState.horcruxes.length;
      const total = (cfg.horcruxes || []).length || 7;
      if (item) {
        if (isNew && count >= total) {
          stage.triggerPatronus();
          showToast(
            'EXPECTO PATRONUM · 7 / 7 RELICS DISCOVERED',
            `You found ${item.name} — enter the Room of Requirement (lower-right diamond) for Theo & Bea’s secret Great Hall passphrase!`,
            6400
          );
        } else {
          showToast(
            `HORCRUX ${count} / ${total} ${isNew ? 'DISCOVERED' : 'REVISITED'}`,
            `${item.name} — ${item.note}`,
            5200
          );
        }
      }
    },
    onSnitchCatch: () => {
      const { state } = recordSpecialRelic('snitch');
      relicState = state;
      stage.setRelicState(relicState);
      showToast(
        '150 POINTS! GOLDEN SNITCH CAUGHT',
        `“I open at the close” — ${cfg.dateShort} · ${cfg.venue.name}`,
        4800
      );
    },
    onHallowsFound: () => {
      const { state } = recordSpecialRelic('hallows');
      relicState = state;
      stage.setRelicState(relicState);
      showToast(
        'THE DEATHLY HALLOWS ILLUMINATED',
        'Elder Wand, Resurrection Stone & Invisibility Cloak — Master of the Map.',
        4500
      );
    },
    onWalkerHover: (wish, cx, cy) => {
      if (!tooltipEl) return;
      if (!wish) {
        tooltipEl.classList.remove('show');
        return;
      }
      const house = cfg.houses?.[wish.house];
      tooltipEl.innerHTML = `
        <span class="hp-tt-kicker">${esc(house?.name || 'Guest')} · ${esc(wish.city || 'Alnwick')}</span>
        <strong>${esc(wish.name)}</strong>
        <p>“${esc((wish.message || '').slice(0, 92))}${(wish.message || '').length > 92 ? '…' : ''}”</p>
      `;
      const x = Math.min(window.innerWidth - 260, Math.max(14, cx + 16));
      const y = Math.min(window.innerHeight - 110, Math.max(58, cy - 16));
      tooltipEl.style.left = `${x}px`;
      tooltipEl.style.top = `${y}px`;
      tooltipEl.classList.add('show');
    }
  });

  stage.setRelicState(relicState);
  if (sortedHouse) stage.setSortedHouse(sortedHouse, false);
  const savedPoly = getPolyjuiceForm();
  if (savedPoly && savedPoly !== 'both') stage.setPolyjuiceSide(savedPoly, true);
  const footsteps = await getFootsteps();
  stage.setFootsteps(footsteps);

  /* ---------- Build Subtle Diegetic Bottom Marauder Compass Trail (Zero Left-Spine Clutter!) ---------- */
  const chapters = cfg.chapters || [];
  const shortNames = ['Map', 'Forest', 'Pensieve', 'Sorting', 'Great Hall'];
  if (compassEl) {
    compassEl.innerHTML = chapters.map((ch, i) => `
      <button type="button" class="sh-trail-node${i === 0 ? ' active' : ''}" data-ch="${i}" title="${esc(ch.title)}">
        <span class="sh-trail-roman">${esc(ch.roman)}</span>
        <span class="sh-trail-name">${esc(shortNames[i] || ch.title)}</span>
      </button>
    `).join('<span class="sh-trail-sep" aria-hidden="true">·</span>');

    compassEl.querySelectorAll('.sh-trail-node').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.ensure();
        stage.goToChapter(Number(btn.dataset.ch) || 0);
      });
    });
  }

  if (sortingHost) {
    sortingHost.addEventListener('click', (e) => {
      const opt = e.target.closest('.hp-dais-choice');
      if (opt) {
        audio.ensure();
        const hid = opt.dataset.house;
        sortScores[hid] = (sortScores[hid] || 0) + 1;
        stage.pulseHatTalk();
        audio.softSpell(sortStep + 1);
        sortStep += 1;
        if (sortStep >= (cfg.sortingQuestions || []).length) {
          const best = Object.entries(sortScores).sort((a, b) => b[1] - a[1])[0]?.[0] || hid;
          finishSorting(best);
        } else {
          renderSortingStage();
        }
        return;
      }

      const act = e.target.closest('[data-sort-act]');
      if (act) {
        const type = act.dataset.sortAct;
        if (type === 'hall') stage.goToChapter(4);
        else if (type === 'rsvp') openRsvp();
        else if (type === 'resort') {
          sortStep = 0;
          sortScores = { gryffindor: 0, ravenclaw: 0, hufflepuff: 0, slytherin: 0 };
          sortedHouse = '';
          stage.setSortedHouse(null, false);
          stage.pulseHatTalk();
          renderSortingStage();
        }
      }
    });
  }

  function syncChapterUi(idx) {
    // Seamless dark-ink vs. warm-ivory UI typography matching parchment vs. nocturnal chapters!
    document.body.classList.toggle('theme-parchment', idx === 0);
    document.body.classList.toggle('theme-parchment-bottom', idx === 0 || idx === 4);

    compassEl?.querySelectorAll('.sh-trail-node').forEach((btn, i) => {
      btn.classList.toggle('active', i === idx);
    });
    if (sortingHost) {
      const showSort = idx === 3;
      sortingHost.classList.toggle('visible', showSort);
      if (showSort) renderSortingStage();
    }
    if (tooltipEl) tooltipEl.classList.remove('show');
  }

  /* ---------- Whisper-Quiet Top Bar (Only Essentials — No Cloak/Room HUD Clutter!) ---------- */
  btnDay?.addEventListener('click', () => {
    audio.ensure();
    openOwlPostDaySheet(cfg);
  });

  btnRsvp?.addEventListener('click', () => openRsvp());

  btnSound?.addEventListener('click', () => {
    const muted = audio.toggleMute();
    btnSound.textContent = muted ? 'Sound Off' : 'Sound On';
  });

  syncChapterUi(0);

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => stage.resize());
  }
}

boot().catch((err) => console.error('Failed to boot No. 08 · Solemnly:', err));
