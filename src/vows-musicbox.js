import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/cormorant-garamond/600-italic.css';
import '@fontsource/caveat/400.css';
import '@fontsource/caveat/600.css';
import '@fontsource/space-grotesk/300.css';
import '@fontsource/space-grotesk/500.css';

import { gsap } from 'gsap';

import Lid from './vows-musicbox/lid.js';
import { MusicBoxStage } from './vows-musicbox/stage.js';
import { BoxSynth } from './vows-musicbox/synth.js';
import {
  showDetails,
  showPrints,
  openWriter,
  showSongbook,
  showWishPop,
  hideWishPop,
  showReveal
} from './vows-musicbox/overlays.js';
import { initStore, getMessages, getStats } from './vows-musicbox/store.js';

/** Guest personalization: share links as ?to=Aunt+Mira */
const guestName = (new URLSearchParams(location.search).get('to') || '').trim().slice(0, 40);

let lid = null;
let stage = null;
let synth = null;

/* ---------- audio control & ducking ---------- */

function syncSoundBtn() {
  const btn = document.getElementById('sound-btn');
  if (!btn || !synth) return;
  btn.classList.toggle('hidden', !synth.enabled);
  btn.classList.toggle('playing', synth.playing);
  btn.classList.toggle('muted', synth.muted);
  btn.title = synth.muted ? 'Unmute music box' : 'Mute music box';
  btn.setAttribute('aria-pressed', String(!synth.muted));
}

function withDuck(promise) {
  synth?.setDucked(true);
  return promise.finally(() => synth?.setDucked(false));
}

/* ---------- floating toast caption (charms, locket guard) ---------- */

let toastEl = null;
let toastTimer = 0;
function showToast(text, x, y, kicker = '') {
  toastEl?.remove();
  toastEl = document.createElement('div');
  toastEl.className = 'box-toast';
  toastEl.innerHTML = `${kicker ? `<i>${kicker}</i>` : ''}<span>${text}</span>`;
  document.body.appendChild(toastEl);
  toastEl.style.left = `${Math.min(innerWidth - 150, Math.max(150, x))}px`;
  toastEl.style.top = `${Math.max(92, y - 20)}px`;
  requestAnimationFrame(() => toastEl?.classList.add('on'));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl?.classList.remove('on');
    setTimeout(() => { toastEl?.remove(); toastEl = null; }, 380);
  }, 4200);
}

function hideToast() {
  if (!toastEl) return;
  clearTimeout(toastTimer);
  const el = toastEl;
  toastEl = null;
  el.classList.remove('on');
  setTimeout(() => el.remove(), 300);
}

/* ---------- HUD: movement pips, charms counter, story caption ---------- */

function buildHud(cfg) {
  const pips = document.getElementById('mov-pips');
  pips.innerHTML = cfg.movements.map((mm, i) => `
    <button type="button" class="mov-pip${i === 0 ? ' active' : ''}" data-i="${i}"
      aria-label="Movement ${mm.numeral}: ${mm.title}" title="${mm.year} · ${mm.title}">
      <i></i>
    </button>`).join('') + `
    <button type="button" class="mov-pip mov-encore" data-i="${cfg.movements.length}"
      aria-label="Movement VII: The Encore" title="2027 · The Encore" style="display:none">
      <i></i>
    </button>`;

  pips.querySelectorAll('.mov-pip').forEach((btn) => {
    btn.addEventListener('click', () => {
      synth?.start();
      syncSoundBtn();
      stage?.setMovement(Number(btn.dataset.i), { playPreview: true });
    });
  });
}

function syncHud(cfg) {
  if (!stage) return;
  const pips = document.querySelectorAll('#mov-pips .mov-pip');
  pips.forEach((btn, i) => {
    const mov = cfg.movements[i];
    if (btn.classList.contains('mov-encore')) {
      btn.style.display = stage.revealSeen ? '' : 'none';
      btn.classList.toggle('active', stage.movIndex === cfg.movements.length);
      btn.classList.toggle('found', stage.revealSeen);
      return;
    }
    btn.classList.toggle('active', i === stage.movIndex);
    btn.classList.toggle('found', mov ? stage.foundCharms.has(mov.id) : false);
  });

  const counter = document.getElementById('charm-count');
  if (counter) {
    const found = stage.foundCharms.size;
    const total = cfg.movements.length;
    counter.textContent = stage.locketUnlocked
      ? (stage.revealSeen ? `✦ ${found}/${total} charms · Encore open` : `✦ Locket unlocked — tap the brass seal`)
      : `✦ ${found} / ${total} paper charms`;
    counter.classList.toggle('ready', stage.locketUnlocked && !stage.revealSeen);
  }

  const mov = stage.currentMovement;
  const titleEl = document.getElementById('story-title');
  const capEl = document.getElementById('story-caption');
  if (titleEl) {
    titleEl.innerHTML = `<span class="st-num">Mov. ${mov.numeral} · ${mov.year}</span> <b>${mov.title}</b>`;
  }
  if (capEl) {
    capEl.textContent = mov.caption;
  }
}

/* ---------- rotating idle hint ---------- */

let hintIdx = 0;
let hintTimer = 0;
let hintsStopped = false;

function startHints(cfg) {
  const hints = cfg.hud?.hints || [];
  const el = document.getElementById('box-hint');
  if (!el || !hints.length) return;
  el.textContent = hints[0];

  if (hints.length < 2) return;
  const tick = () => {
    if (hintsStopped) return;
    hintIdx = (hintIdx + 1) % hints.length;
    el.classList.add('off');
    setTimeout(() => {
      if (hintsStopped) return;
      el.textContent = hints[hintIdx];
      el.classList.remove('off');
    }, 450);
    hintTimer = setTimeout(tick, 7500);
  };
  hintTimer = setTimeout(tick, 7500);
}

function stopHints() {
  if (hintsStopped) return;
  hintsStopped = true;
  clearTimeout(hintTimer);
  document.getElementById('box-hint')?.classList.add('off');
}

/* ---------- wishes & drum refresh ---------- */

function dedupeWishes(messages) {
  const seen = new Set();
  const unique = [];
  let minePinned = false;
  for (const m of messages) {
    if (m.mine) {
      if (minePinned) continue;
      minePinned = true;
    }
    const key = `${m.name}|${m.message}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(m);
  }
  return unique;
}

async function refreshDrum(cfg) {
  const [messages, stats] = await Promise.all([getMessages(), getStats()]);
  const unique = dedupeWishes(messages);
  stage?.setGuestWishes(unique);

  const statsEl = document.getElementById('box-stats');
  if (statsEl) {
    statsEl.textContent = `${stats.guests} guests across ${stats.parties} parties`;
  }
  const badge = document.getElementById('notes-badge');
  if (badge) badge.textContent = String(unique.length);
  return unique;
}

/* ---------- open the music box ---------- */

async function openBox(cfg) {
  const lidSec = document.getElementById('lid');
  const stageSec = document.getElementById('box-stage');
  stageSec.classList.add('on');
  document.body.classList.remove('at-lid');

  stage = new MusicBoxStage(cfg, synth, {
    onMovement: () => {
      hideWishPop();
      hideToast();
      syncHud(cfg);
    },
    onCharm: (mov, x, y, fresh) => {
      hideWishPop();
      syncHud(cfg);
      const justUnlocked = fresh && stage.foundCharms.size === stage.gate && !stage.revealSeen;
      showToast(
        justUnlocked
          ? `${mov.charm.note} — The brass locket in the center just unlocked!`
          : mov.charm.note,
        x,
        y,
        mov.charm.label
      );
    },
    onLocket: (unlocked, x, y, left) => {
      hideWishPop();
      if (!unlocked) {
        const msg = (cfg.reveal.guard || 'Find {left} more charm{s} to unlatch the brass locket.')
          .replace('{left}', String(left))
          .replace('{s}', left === 1 ? '' : 's');
        showToast(msg, x, y, 'Brass Locket');
        return;
      }
      withDuck(showReveal(cfg, guestName, synth)).then(() => {
        stage.markRevealSeen();
        syncHud(cfg);
      });
    },
    onGuestStrip: (wish, sx, sy) => {
      hideToast();
      syncSoundBtn();
      const wide = innerWidth >= 1020;
      showWishPop(wish, sx, sy, cfg, { side: wide ? 'right' : 'top' });
    },
    onWind: () => {
      syncSoundBtn();
    },
    onStrum: () => {
      syncSoundBtn();
    }
  });
  window.__musicBox = stage; // test & console handle

  buildHud(cfg);
  syncHud(cfg);
  await refreshDrum(cfg);
  startHints(cfg);

  // Auto-wind toggle button
  const autoBtn = document.getElementById('auto-btn');
  autoBtn.addEventListener('click', () => {
    const next = !stage.autoWind;
    stage.setAutoWind(next);
    autoBtn.classList.toggle('on', next);
    autoBtn.setAttribute('aria-pressed', String(next));
    autoBtn.textContent = next ? 'Auto-winding' : 'Auto-wind';
    syncSoundBtn();
  });

  // Never-gated bottom velvet drawers
  document.getElementById('btn-details').addEventListener('click', () => {
    stopHints();
    withDuck(showDetails(cfg));
  });

  document.getElementById('btn-prints').addEventListener('click', () => {
    stopHints();
    withDuck(showPrints(cfg, synth));
  });

  document.getElementById('btn-rsvp').addEventListener('click', async () => {
    stopHints();
    const entry = await withDuck(openWriter(cfg, { guestName }, synth));
    if (!entry) return;
    await refreshDrum(cfg);
    // Roll the visitor's 3 brand-new rose-gold pins onto the real brass drum & comb!
    stage.playGuestMotif(entry.motif, { rose: true });
    const pos = stage.screenPos('drum');
    showToast(`Watch your 3 rose-gold pins pluck the comb, ${entry.name.split(' ')[0]}! Your punched strip is now resting beside the box.`, pos.x, pos.y, 'Sealed in Brass');
  });

  document.getElementById('btn-notes').addEventListener('click', async () => {
    stopHints();
    const unique = await refreshDrum(cfg);
    withDuck(showSongbook(cfg, unique, synth));
  });

  // Reveal open box cleanly & remove lid
  gsap.fromTo(stageSec, { opacity: 0 }, {
    opacity: 1,
    duration: 0.75,
    ease: 'power2.out',
    onComplete: () => {
      lid?.dispose();
      lidSec.remove();
    }
  });
}

/* ---------- boot ---------- */

async function init() {
  let cfg;
  try {
    cfg = await (await fetch('./config.json')).json();
  } catch {
    document.getElementById('lid-names').textContent = 'Configuration missing';
    return;
  }

  initStore(cfg.wishes);

  synth = new BoxSynth(cfg.music);
  syncSoundBtn();

  document.getElementById('sound-btn').addEventListener('click', () => {
    if (!synth.started) synth.start();
    else synth.toggle();
    syncSoundBtn();
  });

  // Start WebAudio on the clasp click (natural gesture)
  const triggerAudio = () => {
    synth.start();
    synth.clasp();
    syncSoundBtn();
  };
  document.getElementById('lid-clasp').addEventListener('click', triggerAudio, { once: true });
  document.getElementById('lid-canvas').addEventListener('click', triggerAudio, { once: true });

  document.getElementById('lid-kicker').textContent = cfg.lid?.kicker || 'A keepsake invitation from';
  document.getElementById('lid-names').innerHTML =
    `${cfg.couple.groom.name} <span class="amp">&amp;</span> ${cfg.couple.bride.name}`;
  document.getElementById('lid-date').textContent = cfg.dateDisplay;
  document.getElementById('lid-clasp-label').textContent = cfg.lid?.clasp || 'Unlatch the box';

  if (guestName) {
    document.getElementById('lid-greeting').textContent = `Dear ${guestName},`;
  }

  lid = new Lid(cfg, guestName, () => openBox(cfg));
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
