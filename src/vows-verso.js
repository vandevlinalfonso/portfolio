import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/space-grotesk/400.css';
import '@fontsource/space-grotesk/500.css';
import '@fontsource/caveat/400.css';
import '@fontsource/caveat/600.css';

import { VersoAudio } from './vows-verso/audio.js';
import { getBlooms, initStore } from './vows-verso/store.js';
import { VersoStage } from './vows-verso/stage.js';
import {
  openBloomRsvpStudio,
  openBloomWishReader,
  openDaySheet,
  openPhotoLightbox
} from './vows-verso/overlays.js';

let toastTimer = null;

function showToast(msg, ms = 3400) {
  const el = document.getElementById('vs-toast');
  if (!el) return;
  clearTimeout(toastTimer);
  el.textContent = msg;
  el.classList.add('on');
  toastTimer = setTimeout(() => el.classList.remove('on'), ms);
}

function parseGuestName() {
  const q = new URLSearchParams(window.location.search);
  return (q.get('to') || q.get('guest') || '').trim().slice(0, 42);
}

async function boot() {
  const res = await fetch('./config.json');
  const cfg = await res.json();

  initStore(cfg.wishes || []);
  const initialBlooms = await getBlooms();
  const guestName = parseGuestName();
  const audio = new VersoAudio();

  const canvas = document.getElementById('verso-canvas');
  const plateLabelEl = document.getElementById('vh-plate-label');
  const spineBtns = [...document.querySelectorAll('.vs-spine-tick')];

  const openRsvpFlow = async () => {
    audio.ensure();
    const saved = await openBloomRsvpStudio(cfg, audio, { guestName });
    if (saved) {
      stage.addBloom(saved);
      if (stage.plateIdx !== 5) stage.goToPlate(5);
      showToast(`Placed ${saved.name}’s pressed vellum card on the light table ✦`, 3800);
    }
  };

  const stage = new VersoStage(canvas, {
    cfg,
    audio,
    guestName,
    onStateChange: ({ plateIdx, plateName }) => {
      if (plateLabelEl) plateLabelEl.textContent = plateName;
      spineBtns.forEach((b) => {
        const active = Number(b.dataset.plate) === plateIdx;
        b.classList.toggle('active', active);
        b.setAttribute('aria-current', active ? 'step' : 'false');
      });
    },
    onOpenDay: () => openDaySheet(cfg),
    onOpenBloom: (bloom) => openBloomWishReader(bloom, cfg),
    onOpenRsvp: openRsvpFlow,
    onOpenLightbox: (items, idx) => openPhotoLightbox(items, idx)
  });

  stage.setBlooms(initialBlooms);
  window.__verso = stage;

  // Vertical studio spine Roman numeral ticks (I .. VI)
  spineBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.ensure();
      stage.goToPlate(Number(btn.dataset.plate));
    });
  });

  // Bare top-right editorial hairline links
  document.getElementById('nav-day').addEventListener('click', () => {
    audio.ensure();
    openDaySheet(cfg);
  });
  document.getElementById('nav-rsvp').addEventListener('click', openRsvpFlow);

  const soundBtn = document.getElementById('nav-sound');
  const syncSound = () => {
    soundBtn.textContent = audio.muted ? 'Sound Off' : 'Sound On';
    soundBtn.setAttribute('aria-pressed', String(!audio.muted));
  };
  soundBtn.addEventListener('click', () => {
    audio.toggleMute();
    syncSound();
  });
  syncSound();

  // Keyboard shortcuts: Left/Right plates, Up/Down lift, F flip, M mute
  window.addEventListener('keydown', (e) => {
    if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    if (document.querySelector('.vs-backdrop.open')) return;
    if (e.key === 'm' || e.key === 'M') { audio.toggleMute(); syncSound(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); stage.goToPlate(stage.plateIdx + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); stage.goToPlate(stage.plateIdx - 1); }
    else if (stage.plateIdx < 5) {
      if (e.key === 'f' || e.key === 'F') stage.toggleFlip();
      else if (e.key === 'ArrowUp') { e.preventDefault(); stage.setLifted(true); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); stage.setLifted(false); }
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
