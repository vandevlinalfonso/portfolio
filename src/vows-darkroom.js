import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/space-grotesk/400.css';
import '@fontsource/space-grotesk/500.css';
import '@fontsource/caveat/400.css';
import '@fontsource/caveat/600.css';

import { DarkroomStage } from './vows-darkroom/stage.js';
import { DarkroomAudio } from './vows-darkroom/audio.js';
import { initStore, getPhotograms, getStats } from './vows-darkroom/store.js';
import {
  openEnlargerStudio,
  openPrintInspector,
  openContactSheet,
  openProofSheet
} from './vows-darkroom/overlays.js';

const guestName = (new URLSearchParams(location.search).get('to') || '').trim().slice(0, 40);

let cfg = null;
let stage = null;
let audio = null;
let toastTimer = 0;

function showToast(title, body, ms = 3600) {
  const el = document.getElementById('dr-toast');
  if (!el) return;
  el.innerHTML = `<strong>${title}</strong>${body}`;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

function totalLoupeNotes() {
  return (cfg?.frames || []).reduce((acc, f) => acc + (f.loupeNotes?.length || 0), 0);
}

function syncCaption(frame, idx) {
  document.getElementById('cap-code').textContent = `${frame.code} · ${frame.year}`;
  document.getElementById('cap-title').textContent = frame.title;
  document.getElementById('cap-loc').textContent = frame.location || '';
  document.getElementById('cap-text').textContent = frame.caption;

  const alignCtrl = document.getElementById('align-control');
  alignCtrl.classList.toggle('show', Boolean(frame.doubleExposure));
  if (frame.doubleExposure) {
    document.getElementById('align-range').value = String(Math.round((stage?.doubleAlign || 0.22) * 100));
  }

  document.querySelectorAll('#film-strip .film-frame').forEach((btn, i) => {
    btn.classList.toggle('active', i === idx);
    btn.setAttribute('aria-selected', String(i === idx));
  });
}

function buildFilmStrip() {
  const host = document.getElementById('film-strip');
  host.innerHTML = '';

  cfg.frames.forEach((frame, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `film-frame${i === 0 ? ' active' : ''}`;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', String(i === 0));
    btn.setAttribute('aria-label', `Exposure ${frame.code}: ${frame.title}`);
    btn.title = `${frame.code} · ${frame.title}`;

    const cv = document.createElement('canvas');
    cv.width = 120;
    cv.height = 80;
    cv.getContext('2d').drawImage(stage.frameCanvases[i], 0, 0, 120, 80);

    const code = document.createElement('span');
    code.className = 'ff-code';
    code.textContent = frame.code;

    const done = document.createElement('span');
    done.className = 'ff-done';
    done.setAttribute('aria-hidden', 'true');

    btn.appendChild(cv);
    btn.appendChild(code);
    btn.appendChild(done);

    btn.addEventListener('click', () => {
      stage.setFrame(i);
    });
    host.appendChild(btn);
  });
}

function updateFilmThumb(idx) {
  const btns = document.querySelectorAll('#film-strip .film-frame');
  const btn = btns[idx];
  if (!btn) return;
  const cv = btn.querySelector('canvas');
  if (cv && stage?.frameCanvases[idx]) {
    cv.getContext('2d').drawImage(stage.frameCanvases[idx], 0, 0, 120, 80);
  }
}

async function refreshDryingLine({ animateNewest = false } = {}) {
  const [wishes, stats] = await Promise.all([getPhotograms(), getStats()]);
  stage.setPhotograms(wishes, { animateNewest });
  return { wishes, stats };
}

async function handleOpenContact() {
  const { wishes, stats } = await refreshDryingLine();
  openContactSheet(cfg, wishes, stats, audio, (wish) => {
    openPrintInspector(wish, cfg, audio);
  });
}

async function handleOpenRsvp() {
  const saved = await openEnlargerStudio(cfg, audio, { guestName });
  if (!saved) return;
  await refreshDryingLine({ animateNewest: true });
  showToast(
    `Frame ${saved.frameCode} clipped overhead`,
    `${saved.name}'s botanical photogram is now swaying on the drying wire.`,
    4600
  );
}

function bindControls() {
  // Opener accessible button
  document.getElementById('btn-pull-fallback').addEventListener('click', () => {
    stage.switchOnSafelight();
  });

  // Top bar: Sound toggle
  const soundBtn = document.getElementById('btn-sound');
  soundBtn.addEventListener('click', () => {
    const muted = audio.toggleMute();
    soundBtn.setAttribute('aria-pressed', String(!muted));
    soundBtn.title = muted ? 'Unmute atelier sound' : 'Mute atelier sound';
  });

  // Frame 05 Twin-Negative Carrier Alignment slider
  const alignRange = document.getElementById('align-range');
  alignRange.addEventListener('input', (e) => {
    stage.setDoubleAlign(Number(e.target.value) / 100);
    updateFilmThumb(stage.frameIndex);
  });

  // Keyboard shortcuts for every physical workbench object
  window.addEventListener('keydown', (e) => {
    if (document.querySelector('.dr-modal-backdrop')) return;
    if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

    if (!stage.lit && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      stage.switchOnSafelight();
      return;
    }
    if (!stage.lit) return;

    if (e.key === 'ArrowRight') {
      stage.setFrame(stage.frameIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      stage.setFrame(stage.frameIndex - 1);
    } else if (e.key === ' ') {
      e.preventDefault();
      stage.triggerTrayRock(1.2);
    } else if (e.key === 'l' || e.key === 'L') {
      stage.toggleLoupe();
    } else if (e.key === 't' || e.key === 'T') {
      stage.toggleInspectionLight();
    } else if (e.key === 'd' || e.key === 'D') {
      openProofSheet(cfg);
    } else if (e.key === 'c' || e.key === 'C') {
      handleOpenContact();
    } else if (e.key === 'r' || e.key === 'R') {
      handleOpenRsvp();
    }
  });
}

async function init() {
  try {
    cfg = await (await fetch('./config.json')).json();
  } catch {
    document.getElementById('op-names').textContent = 'Configuration missing';
    return;
  }

  initStore(cfg.wishes);
  audio = new DarkroomAudio();

  const coupleText = `${cfg.couple.groom.name} & ${cfg.couple.bride.name}`;
  document.getElementById('op-names').textContent = coupleText;
  document.getElementById('top-id').innerHTML = guestName
    ? `For <em>${guestName}</em> · ${coupleText}`
    : `${cfg.edition} · <em>${coupleText}</em>`;
  if (guestName) {
    document.getElementById('op-greeting').textContent = `Dear ${guestName},`;
  }

  const canvas = document.getElementById('darkroom-canvas');
  stage = new DarkroomStage(canvas, cfg, audio, {
    onLit: () => {
      document.body.classList.add('lit');
      showToast(
        'Amber lamp on',
        'Swish gently over the liquid bath to develop the photograph, or explore the tools on the bench.',
        4200
      );
    },
    onLightChange: (isDay) => {
      document.body.classList.toggle('tungsten', isDay);
    },
    onLoupeChange: (on) => {
      if (on) {
        showToast(
          'Magnifying glass in hand',
          'Sweep over the wet photograph to uncover hidden margin notes — click the coaster to set it down.',
          3800
        );
      }
    },
    onFrameChange: (frame, idx) => {
      syncCaption(frame, idx);
    },
    onFrameFixed: (frame, idx) => {
      const btn = document.querySelectorAll('#film-strip .film-frame')[idx];
      btn?.classList.add('developed');
      updateFilmThumb(idx);
      showToast(
        `${frame.code} fixed · 100%`,
        'Pick up the brass magnifying glass on the bench to read hidden handwritten notes.',
        4400
      );
    },
    onDoubleAlignChange: (val) => {
      const range = document.getElementById('align-range');
      if (range) range.value = String(Math.round(val * 100));
      updateFilmThumb(stage.frameIndex);
    },
    onDoubleLocked: () => {
      showToast('Double exposure aligned', 'Two negatives locked into a single frame.');
    },
    onNoteFound: (note, count) => {
      showToast(`Margin note ${count}/${totalLoupeNotes()}`, note.tag, 2600);
    },
    onInspectPrint: (wish) => {
      openPrintInspector(wish, cfg, audio);
    },
    onOpenDay: () => {
      openProofSheet(cfg);
    },
    onOpenContact: () => {
      handleOpenContact();
    },
    onOpenRsvp: () => {
      handleOpenRsvp();
    }
  });

  window.__darkroom = stage;

  buildFilmStrip();
  syncCaption(cfg.frames[0], 0);
  await refreshDryingLine();
  bindControls();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
