/**
 * LocalStorage persistence for No. 08 · Solemnly
 * Stores Owl Post RSVP footsteps, guest's Sorted House, discovered Horcruxes, Snitch catch, and .ics export.
 */
const FOOTSTEPS_KEY = 'vows_solemnly_footsteps_v1';
const RELICS_KEY = 'vows_solemnly_relics_v1';
const HOUSE_KEY = 'vows_solemnly_house_v1';
const ROOM_KEY = 'vows_solemnly_room_visit_v1';
const POLY_KEY = 'vows_solemnly_polyjuice_v1';

let seedWishes = [];

export function initStore(seeds = []) {
  seedWishes = Array.isArray(seeds) ? seeds : [];
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export async function getFootsteps() {
  const local = readJson(FOOTSTEPS_KEY, []);
  const arr = Array.isArray(local) ? local : [];
  const seen = new Set(arr.map((w) => w.id));
  const merged = [...arr];
  for (const s of seedWishes) {
    if (!seen.has(s.id)) merged.push(s);
  }
  return merged;
}

export async function saveFootstep(entry) {
  const rec = {
    id: `owl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: String(entry.name || 'A Fellow Wizard').trim().slice(0, 48),
    city: String(entry.city || 'Alnwick').trim().slice(0, 32),
    side: entry.side || 'Both',
    attending: Boolean(entry.attending),
    guests: entry.attending ? Math.max(1, Math.min(6, Number(entry.guests) || 1)) : 0,
    house: entry.house || getSavedHouse() || 'gryffindor',
    message: String(entry.message || '').trim().slice(0, 260),
    createdAt: new Date().toISOString(),
    mine: true
  };
  const existing = readJson(FOOTSTEPS_KEY, []);
  const next = Array.isArray(existing) ? [rec, ...existing] : [rec];
  try {
    localStorage.setItem(FOOTSTEPS_KEY, JSON.stringify(next.slice(0, 28)));
  } catch {
    // ignore quota errors
  }
  return rec;
}

export function getSavedHouse() {
  try {
    return localStorage.getItem(HOUSE_KEY) || '';
  } catch {
    return '';
  }
}

export function saveHouse(houseId) {
  try {
    localStorage.setItem(HOUSE_KEY, houseId);
  } catch {
    // ignore
  }
}

/** Room of Requirement incarnation tracker — transforms into a different room every time you open it! */
const ROOM_MODES = ['theo', 'bea', 'relics'];

export function nextRoomIncarnation() {
  let count = 0;
  try {
    count = Number(localStorage.getItem(ROOM_KEY) || '0') || 0;
    localStorage.setItem(ROOM_KEY, String(count + 1));
  } catch {
    // ignore
  }
  return {
    visitNumber: count + 1,
    mode: ROOM_MODES[count % ROOM_MODES.length]
  };
}

export function getPolyjuiceForm() {
  try {
    return localStorage.getItem(POLY_KEY) || 'both';
  } catch {
    return 'both';
  }
}

export function savePolyjuiceForm(side) {
  try {
    localStorage.setItem(POLY_KEY, side);
  } catch {
    // ignore
  }
}

export function getRelicProgress() {
  const obj = readJson(RELICS_KEY, { horcruxes: [], snitch: false, hallows: false });
  return {
    horcruxes: Array.isArray(obj.horcruxes) ? obj.horcruxes : [],
    snitch: Boolean(obj.snitch),
    hallows: Boolean(obj.hallows)
  };
}

export function recordHorcrux(id) {
  const state = getRelicProgress();
  if (!state.horcruxes.includes(id)) {
    state.horcruxes.push(id);
    try {
      localStorage.setItem(RELICS_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
    return { isNew: true, state };
  }
  return { isNew: false, state };
}

export function recordSpecialRelic(field) {
  const state = getRelicProgress();
  if (!state[field]) {
    state[field] = true;
    try {
      localStorage.setItem(RELICS_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
    return { isNew: true, state };
  }
  return { isNew: false, state };
}

export function downloadIcs(cfg) {
  const dt = new Date(cfg.date);
  const pad = (n) => String(n).padStart(2, '0');
  const fmt = (d) =>
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
  const end = new Date(dt.getTime() + 5 * 3600 * 1000);
  const title = `${cfg.couple.groom.name} & ${cfg.couple.bride.name} — Great Hall Wedding`;
  const desc = `${cfg.couple.blessing}. ${cfg.venue.name}, ${cfg.venue.region}. ${cfg.venue.note}`;
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Vows//No. 08 Solemnly//EN',
    'BEGIN:VEVENT',
    `UID:vows-solemnly-${dt.getTime()}@portfolio`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(dt)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${title}`,
    `LOCATION:${cfg.venue.name}, ${cfg.venue.address}`,
    `DESCRIPTION:${desc}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'theo-and-bea-alnwick-great-hall.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
