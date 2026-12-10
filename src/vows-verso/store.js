/**
 * LocalStorage persistence & ICS calendar export for No. 06 · Verso
 */
const BLOOMS_KEY = 'vows_verso_blooms_v1';

let seedWishes = [];

export function initStore(seeds = []) {
  seedWishes = Array.isArray(seeds) ? seeds : [];
}

function readLocal() {
  try {
    const raw = localStorage.getItem(BLOOMS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function getBlooms() {
  const local = readLocal();
  const seen = new Set(local.map((w) => w.id));
  const merged = [...local];
  for (const s of seedWishes) {
    if (!seen.has(s.id)) merged.push(s);
  }
  return merged;
}

export async function saveBloom(entry) {
  const rec = {
    id: `bloom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: String(entry.name || 'A Dear Guest').trim().slice(0, 48),
    city: String(entry.city || 'Edinburgh').trim().slice(0, 32),
    side: entry.side || 'Both',
    attending: Boolean(entry.attending),
    guests: entry.attending ? Math.max(1, Math.min(6, Number(entry.guests) || 1)) : 0,
    flower: entry.flower || 'sakura',
    tint: entry.tint || 'amber',
    message: String(entry.message || '').trim().slice(0, 260),
    createdAt: new Date().toISOString(),
    mine: true
  };
  const existing = readLocal();
  existing.unshift(rec);
  try {
    localStorage.setItem(BLOOMS_KEY, JSON.stringify(existing.slice(0, 24)));
  } catch {
    // ignore quota errors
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
    'PRODID:-//Vows//No. 06 Verso//EN',
    'BEGIN:VEVENT',
    `UID:vows-verso-${dt.getTime()}@portfolio`,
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
  a.download = 'kenji-and-freya-edinburgh.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
