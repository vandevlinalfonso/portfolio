/**
 * Static-friendly localStorage persistence layer for No. 05 · Fold
 * Stores guest origami paper boats, completed perspective tracking (Matteo / Sofia),
 * live attendance stats, and client-side .ics calendar generation.
 */
const BOATS_KEY = 'vows_fold_boats_v1';
const SIDES_KEY = 'vows_fold_sides_v1';

let seedWishes = [];

export function initStore(wishes = []) {
  seedWishes = Array.isArray(wishes) ? wishes : [];
}

function readLocalBoats() {
  try {
    const raw = localStorage.getItem(BOATS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function getBoats() {
  const local = readLocalBoats();
  return [...local, ...seedWishes];
}

export async function saveBoat(entry) {
  const local = readLocalBoats();
  const next = {
    id: `guest-${Date.now()}`,
    name: String(entry.name || '').trim().slice(0, 48),
    city: String(entry.city || 'By Sea').trim().slice(0, 32),
    message: String(entry.message || '').trim().slice(0, 260),
    attending: Boolean(entry.attending),
    guests: entry.attending ? Math.max(1, Math.min(6, Number(entry.guests) || 1)) : 0,
    side: entry.side || 'Both',
    style: entry.style || 'linen',
    stamp: entry.stamp || 'olive',
    mine: true,
    createdAt: new Date().toISOString()
  };

  local.unshift(next);
  try {
    localStorage.setItem(BOATS_KEY, JSON.stringify(local));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export async function getStats() {
  const all = await getBoats();
  const attending = all.filter((w) => w.attending !== false);
  const guests = attending.reduce((acc, w) => acc + Math.max(1, Number(w.guests) || 1), 0);
  return {
    total: all.length,
    parties: attending.length,
    guests
  };
}

export function getCompletedSides() {
  try {
    const raw = localStorage.getItem(SIDES_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

export function markSideCompleted(side) {
  const s = getCompletedSides();
  if (side === 'matteo' || side === 'sofia') {
    s.add(side);
    try {
      localStorage.setItem(SIDES_KEY, JSON.stringify([...s]));
    } catch { /* ignore */ }
  }
  return s;
}

export function downloadCalendarICS(cfg) {
  const start = new Date(cfg.date);
  const end = new Date(start.getTime() + 6.5 * 3600 * 1000);
  const fmt = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const title = `${cfg.couple.groom.name} & ${cfg.couple.bride.name}'s Wedding`;
  const loc = `${cfg.venue.name}, ${cfg.venue.address}`;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Vows//Fold Edition//EN',
    'BEGIN:VEVENT',
    `UID:vows-fold-${start.getTime()}@vows.local`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${title}`,
    `LOCATION:${loc}`,
    `DESCRIPTION:${cfg.dateDisplay} at ${cfg.venue.name}, ${cfg.venue.region}. ${cfg.venue.note}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([lines], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${cfg.couple.groom.name.toLowerCase()}-${cfg.couple.bride.name.toLowerCase()}-ravello.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
