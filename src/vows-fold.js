import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/cormorant-garamond/600-italic.css';
import '@fontsource/space-grotesk/400.css';
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/600.css';
import '@fontsource/caveat/400.css';
import '@fontsource/caveat/600.css';

import { FoldStage } from './vows-fold/stage.js';
import { FoldAudio } from './vows-fold/audio.js';
import {
  initStore,
  getBoats,
  getCompletedSides,
  markSideCompleted
} from './vows-fold/store.js';
import {
  openDaySheet,
  openBoatWishReader,
  openBoatRsvpStudio
} from './vows-fold/overlays.js';

const guestName = (new URLSearchParams(location.search).get('to') || '').trim().slice(0, 40);

const STAGES = ['seal', 'choice', 'meet', 'love', 'proposal', 'atlas'];

let cfg = null;
let stage = null;
let audio = null;
let toastTimer = 0;

function clearToast() {
  clearTimeout(toastTimer);
  const el = document.getElementById('fd-toast');
  if (el) el.classList.remove('show');
}

function showToast(title, body, ms = 3600) {
  const el = document.getElementById('fd-toast');
  if (!el) return;
  el.innerHTML = `<strong>${title}</strong>${body}`;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

function syncUi(curStage, side) {
  clearToast();
  document.body.dataset.stage = curStage;
  document.body.dataset.side = side;

  const idx = STAGES.indexOf(curStage);
  document.querySelectorAll('#fold-pips .fd-pip').forEach((btn, i) => {
    btn.classList.toggle('active', i === idx);
    btn.classList.toggle('done', i < idx);
    btn.setAttribute('aria-current', i === idx ? 'step' : 'false');
  });

  const capWrap = document.getElementById('story-whisper');
  const kEl = document.getElementById('sw-kicker');
  const tEl = document.getElementById('sw-title');
  const bEl = document.getElementById('sw-body');

  if (curStage === 'meet') {
    const m = cfg.perspectives[side].meet;
    kEl.textContent = `${cfg.perspectives[side].label} · ${m.year}`;
    tEl.textContent = m.title;
    bEl.textContent = m.caption;
    capWrap.classList.add('show');
  } else if (curStage === 'love') {
    const l = cfg.perspectives[side].love;
    kEl.textContent = `${cfg.perspectives[side].label} · ${l.year}`;
    tEl.textContent = l.title;
    bEl.textContent = `${l.subtitle} — ${l.caption}`;
    capWrap.classList.add('show');
  } else if (curStage === 'proposal') {
    const pr = cfg.proposal;
    kEl.textContent = `Convergence · ${pr.year}`;
    tEl.textContent = pr.title;
    bEl.textContent = `${pr.subtitle}. ${pr.caption}`;
    capWrap.classList.add('show');
  } else {
    capWrap.classList.remove('show');
  }
}

async function refreshHarbor({ animateNewest = false } = {}) {
  const boats = await getBoats();
  stage.setBoats(boats, { animateNewest });
  return boats;
}

async function openRsvpFlow() {
  const saved = await openBoatRsvpStudio(cfg, audio, { guestName });
  if (!saved) return;
  await refreshHarbor({ animateNewest: true });
  if (stage.stage !== 'atlas') {
    stage.goToStage('atlas', { transitionType: 'flat' });
  }
  showToast(
    `${saved.name}'s boat launched`,
    'Your postmarked paper boat is now drifting across the Ravello bay.',
    4600
  );
}

function bindTopControls() {
  document.querySelectorAll('#fold-pips .fd-pip').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.stage;
      if (!target || target === stage.stage) return;
      audio?.paperUnfold(0.7);
      stage.goToStage(target, { transitionType: target === 'atlas' ? 'flat' : 'horizontal' });
    });
  });

  document.getElementById('btn-day').addEventListener('click', () => {
    openDaySheet(cfg);
  });

  document.getElementById('btn-rsvp-top').addEventListener('click', () => {
    openRsvpFlow();
  });

  const soundBtn = document.getElementById('btn-sound');
  soundBtn.addEventListener('click', () => {
    const muted = audio.toggleMute();
    soundBtn.setAttribute('aria-pressed', String(!muted));
    soundBtn.title = muted ? 'Unmute audio' : 'Mute audio';
  });

  window.addEventListener('keydown', (e) => {
    if (document.querySelector('.fd-modal-backdrop')) return;
    if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

    if (e.key === 'Enter' || e.key === ' ') {
      if (stage.stage === 'seal') {
        e.preventDefault();
        stage.triggerWaxCrack();
      } else if (stage.nextTabRect) {
        e.preventDefault();
        stage.advanceFromCurrentStage();
      }
    } else if (e.key === 'd' || e.key === 'D') {
      openDaySheet(cfg);
    } else if (e.key === 'r' || e.key === 'R') {
      openRsvpFlow();
    }
  });
}

async function init() {
  try {
    cfg = await (await fetch('./config.json')).json();
  } catch {
    return;
  }

  initStore(cfg.wishes);
  audio = new FoldAudio();

  const coupleText = `${cfg.couple.groom.name} & ${cfg.couple.bride.name}`;
  document.getElementById('top-id').innerHTML = guestName
    ? `For <em>${guestName}</em> · ${coupleText}`
    : `${cfg.edition} · <em>${coupleText}</em>`;

  const completed = getCompletedSides();

  const canvas = document.getElementById('fold-canvas');
  stage = new FoldStage(canvas, cfg, audio, {
    guestName,
    completedSides: completed,
    onStageChange: (curStage, side) => {
      syncUi(curStage, side);
    },
    onBeatComplete: (beat, side) => {
      if (beat === 'meet') {
        showToast(
          side === 'matteo' ? 'Origami umbrella unfolded' : 'Paper swallow launched',
          'Venice glows gold across the canal — unfold downward to continue.',
          3400
        );
      } else if (beat === 'love') {
        showToast(
          side === 'matteo' ? 'Blueprint warmed into home' : 'All four seasons painted',
          'Swing the courtyard wings open to reach Ravello.',
          3400
        );
      }
    },
    onProposalComplete: (side) => {
      const updated = markSideCompleted(side);
      stage.setCompletedSides(updated);
      const both = updated.has('matteo') && updated.has('sofia');
      showToast(
        both ? 'Both handwritings unfolded ✦' : 'All five lanterns lit',
        both
          ? 'A hidden vow in gold ink just unlocked on the coastal atlas.'
          : 'Lay flat the coastal atlas — you can refold to read the other half anytime.',
        4800
      );
    },
    onOpenDay: () => openDaySheet(cfg),
    onOpenRsvp: () => openRsvpFlow(),
    onOpenBoat: (wish) => openBoatWishReader(wish, cfg)
  });

  window.__fold = stage;

  await refreshHarbor();
  syncUi('seal', 'matteo');
  bindTopControls();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
