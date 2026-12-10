/**
 * LocalStorage persistence & ICS calendar export for No. 07 · Fable
 */
const CHARMS_KEY = 'vows_fable_charms_v1';

let seedWishes = [];

export function initStore(seeds = []) {
  seedWishes = Array.isArray(seeds) ? seeds : [];
}

function readLocal() {
  try {
    const raw = localStorage.getItem(CHARMS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function getCharms() {
  const local = readLocal();
  const seen = new Set(local.map((w) => w.id));
  const merged = [...local];
  for (const s of seedWishes) {
    if (!seen.has(s.id)) merged.push(s);
  }
  return merged;
}

export async function saveCharm(entry) {
  const rec = {
    id: `charm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: String(entry.name || 'A Dear Friend').trim().slice(0, 48),
    city: String(entry.city || 'Geneva').trim().slice(0, 32),
    side: entry.side || 'Both',
    attending: Boolean(entry.attending),
    guests: entry.attending ? Math.max(1, Math.min(6, Number(entry.guests) || 1)) : 0,
    charm: entry.charm || 'star',
    tint: entry.tint || 'honey',
    message: String(entry.message || '').trim().slice(0, 260),
    createdAt: new Date().toISOString(),
    mine: true
  };
  const existing = readLocal();
  existing.unshift(rec);
  try {
    localStorage.setItem(CHARMS_KEY, JSON.stringify(existing.slice(0, 28)));
  } catch {
    // ignore storage quota errors
  }
  return rec;
}

export function downloadIcs(cfg) {
  const dt = new Date(cfg.date);
  const pad = (n) => String(n).padStart(2, '0');
  const fmt = (d) =>
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
  const end = new Date(dt.getTime() + 5 * 3600 * 1000);
  const title = `${cfg.couple.groom.name} & ${cfg.couple.bride.name} — Wedding Celebration`;
  const desc = `${cfg.couple.blessing}. ${cfg.venue.name}, ${cfg.venue.region}. ${cfg.venue.note}`;
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Vows//No. 07 Fable//EN',
    'BEGIN:VEVENT',
    `UID:vows-fable-${dt.getTime()}@portfolio`,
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
  a.download = 'arthur-and-camille-lake-geneva.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
