/**
 * Entry point for Vows No. 07 · Fable (Arthur Laurent & Camille Moreau)
 * Fullscreen True-3D Cinematic Papercut Shadowbox & Pop-Up Storybook Movie.
 */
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

import { FableAudio } from './vows-fable/audio.js';
import { initStore, getCharms } from './vows-fable/store.js';
import { FableWorld } from './vows-fable/world.js';
import {
  openDaySheet,
  openCharmWishReader,
  openCharmRsvpStudio,
  openPhotoLightbox
} from './vows-fable/overlays.js';

function showToast(msg) {
  const el = document.getElementById('fb-toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('on');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('on'), 3200);
}

async function boot() {
  const res = await fetch('./config.json');
  const cfg = await res.json();

  initStore(cfg.wishes || []);
  const charms = await getCharms();
  const audio = new FableAudio();

  const params = new URLSearchParams(window.location.search);
  const guestName = params.get('to') || '';

  // HUD elements
  const actLabel = document.getElementById('fh-act-label');
  const playBtn = document.getElementById('nav-play');
  const soundBtn = document.getElementById('nav-sound');
  const spineBtns = [...document.querySelectorAll('#fable-spine .fb-spine-tick')];
  const progressBar = document.getElementById('fb-progress-fill');

  const prologueEl = document.getElementById('fb-prologue');
  const narrEl = document.getElementById('fb-narration');
  const narrKicker = document.getElementById('fb-narr-kicker');
  const narrLine = document.getElementById('fb-narr-line');
  const narrCredit = document.getElementById('fb-narr-credit');
  const crownLinks = document.getElementById('fb-crown-links');

  const galHud = document.getElementById('fb-gallery-hud');
  const galCount = document.getElementById('fb-gal-count');
  const galTitle = document.getElementById('fb-gal-title');

  const skyHud = document.getElementById('fb-sky-hud');
  const skyCount = document.getElementById('fb-sky-count');
  const charmTip = document.getElementById('fb-charm-tip');

  let world = null;
  let lastBeatIdx = -1;

  const syncGalleryHud = (idx, total) => {
    const item = (cfg.gallery || [])[idx];
    if (galCount) galCount.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    if (galTitle && item) galTitle.textContent = item.title;
  };

  const syncSkyCount = (n) => {
    if (skyCount) skyCount.textContent = `${n} backlit pop-up keepsakes glowing across their storybook kingdom · click any miniature to read its wish`;
  };

  const launchRsvp = async () => {
    audio.ensure();
    if (world) world.pauseMovie();
    const rec = await openCharmRsvpStudio(cfg, audio, { guestName });
    if (rec && world) {
      world.addCharm(rec);
      syncSkyCount(world.charms.length);
      showToast(`Your 3D pop-up keepsake has risen in ${cfg.couple.groom.name} & ${cfg.couple.bride.name}'s storybook kingdom.`);
    }
  };

  const syncProgressHud = (p) => {
    if (progressBar) {
      progressBar.style.width = `${Math.min(100, Math.max(0, (p / 6) * 100)).toFixed(2)}%`;
    }

    // 1. Prologue cinema title fade out seamlessly as camera flies into the gate
    if (prologueEl) {
      const a = Math.max(0, Math.min(1, 1 - (p - 0.04) / 0.34));
      prologueEl.style.opacity = a.toFixed(3);
      prologueEl.style.transform = `translate(-50%, -50%) scale(${(1 + (1 - a) * 0.08).toFixed(3)})`;
      prologueEl.style.pointerEvents = a > 0.2 ? 'auto' : 'none';
    }

    // 2. Floating film-prologue subtitles (Chapters I..IV)
    const beats = cfg.narration || [];
    let activeBeatIdx = -1;
    let beatAlpha = 0;
    for (let i = 0; i < beats.length; i++) {
      const b = beats[i];
      if (p >= b.from && p <= b.to) {
        activeBeatIdx = i;
        const fadeIn = Math.min(1, (p - b.from) / 0.14);
        const fadeOut = Math.min(1, (b.to - p) / 0.14);
        beatAlpha = Math.max(0, Math.min(fadeIn, fadeOut));
        break;
      }
    }

    if (narrEl) {
      if (activeBeatIdx !== -1) {
        if (activeBeatIdx !== lastBeatIdx) {
          lastBeatIdx = activeBeatIdx;
          const b = beats[activeBeatIdx];
          if (narrKicker) narrKicker.textContent = b.kicker || '';
          if (narrLine) narrLine.textContent = b.line || '';
          if (narrCredit) narrCredit.textContent = b.credit || '';
        }
        narrEl.style.opacity = beatAlpha.toFixed(3);
        narrEl.style.transform = `translate(-50%, ${(1 - beatAlpha) * 10}px)`;
      } else {
        narrEl.style.opacity = '0';
      }
    }

    // Quiet invitation actions appearing softly during Chapter IV Crown climax
    if (crownLinks) {
      const ca = Math.max(0, Math.min(1, (p - 3.78) / 0.22)) * Math.max(0, Math.min(1, (4.48 - p) / 0.18));
      crownLinks.style.opacity = ca.toFixed(3);
      crownLinks.style.pointerEvents = ca > 0.3 ? 'auto' : 'none';
    }

    // 3. Dedicated Chapter V 35mm Portrait Pavilion controls
    if (galHud) {
      const ga = Math.max(0, Math.min(1, (p - 4.62) / 0.24)) * Math.max(0, Math.min(1, (5.42 - p) / 0.2));
      galHud.style.opacity = ga.toFixed(3);
      galHud.style.pointerEvents = ga > 0.35 ? 'auto' : 'none';
    }

    // 4. Chapter VI Illuminated Wishing Sky whisper footer
    if (skyHud) {
      const sa = Math.max(0, Math.min(1, (p - 5.58) / 0.26));
      skyHud.style.opacity = sa.toFixed(3);
      skyHud.style.pointerEvents = sa > 0.35 ? 'auto' : 'none';
    }
  };

  const canvas = document.getElementById('fable-canvas');
  world = new FableWorld(canvas, cfg, audio, {
    onActChange: (idx, act) => {
      if (actLabel && act) {
        actLabel.textContent = idx === 0 ? 'Prologue' : `${act.roman} · ${act.title}`;
      }
      spineBtns.forEach((b, i) => b.classList.toggle('active', i === idx));
    },
    onProgress: syncProgressHud,
    onPlaybackChange: (playing) => {
      if (playBtn) playBtn.textContent = playing ? 'Pause' : 'Play Fable';
    },
    onGalleryChange: syncGalleryHud,
    onOpenDay: () => {
      world.pauseMovie();
      openDaySheet(cfg);
    },
    onOpenWish: (wish) => {
      world.pauseMovie();
      openCharmWishReader(wish, cfg);
    },
    onOpenPhoto: (index) => {
      world.pauseMovie();
      openPhotoLightbox(cfg.gallery || [], index);
    },
    onCharmHover: (wish, mx, my) => {
      if (!charmTip) return;
      if (!wish) {
        charmTip.classList.remove('on');
        return;
      }
      const excerpt = wish.message
        ? `“${wish.message.slice(0, 62)}${wish.message.length > 62 ? '…' : ''}”`
        : 'Click to read keepsake wish';
      charmTip.innerHTML = `<strong>${wish.name} · ${wish.city || 'Lake Geneva'}</strong><span>${excerpt}</span>`;
      const tx = Math.min(window.innerWidth - 260, Math.max(16, mx - 110));
      const ty = Math.max(60, my - 78);
      charmTip.style.left = `${tx}px`;
      charmTip.style.top = `${ty}px`;
      charmTip.classList.add('on');
    }
  });

  world.setCharms(charms);
  syncSkyCount(charms.length);
  syncGalleryHud(0, (cfg.gallery || []).length);
  syncProgressHud(0);

  // Wire buttons
  document.getElementById('btn-begin-fable')?.addEventListener('click', () => {
    world.startMovie();
  });

  playBtn?.addEventListener('click', () => world.toggleMovie());
  document.getElementById('nav-day')?.addEventListener('click', () => {
    world.pauseMovie();
    openDaySheet(cfg);
  });
  document.getElementById('nav-rsvp')?.addEventListener('click', launchRsvp);

  soundBtn?.addEventListener('click', () => {
    const muted = audio.toggleMute();
    soundBtn.textContent = muted ? 'Sound Off' : 'Sound On';
  });

  // Chapter IV subtle links
  document.getElementById('btn-crown-day')?.addEventListener('click', () => {
    world.pauseMovie();
    openDaySheet(cfg);
  });
  document.getElementById('btn-crown-gallery')?.addEventListener('click', () => {
    world.goToProgress(5.0);
  });

  // Chapter V dedicated 35mm gallery controls
  document.getElementById('btn-gal-prev')?.addEventListener('click', () => world.stepGallery(-1));
  document.getElementById('btn-gal-next')?.addEventListener('click', () => world.stepGallery(1));
  document.getElementById('btn-gal-zoom')?.addEventListener('click', () => {
    openPhotoLightbox(cfg.gallery || [], world.galleryTargetIdx);
  });
  document.getElementById('btn-gal-sky')?.addEventListener('click', () => world.goToProgress(6.0));

  // Chapter VI Wishing Sky RSVP trigger
  document.getElementById('btn-sky-rsvp')?.addEventListener('click', launchRsvp);
  document.getElementById('btn-sky-day')?.addEventListener('click', () => openDaySheet(cfg));

  // Left vertical star-pip spine (0, I .. VI)
  spineBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      world.goToProgress(Number(btn.dataset.prog) || 0);
    });
  });

  // M shortcut for mute
  window.addEventListener('keydown', (e) => {
    if (document.querySelector('.fb-backdrop')) return;
    if (e.key.toLowerCase() === 'm') {
      const muted = audio.toggleMute();
      if (soundBtn) soundBtn.textContent = muted ? 'Sound Off' : 'Sound On';
    }
  });

  // Refresh baked CanvasTexture typography cleanly once custom webfonts load
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => world.refreshTypographyTextures());
  }
}

boot().catch((err) => {
  console.error('Failed to boot Vows No. 07 · Fable', err);
});
