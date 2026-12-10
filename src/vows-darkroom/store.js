const STORAGE_KEY = 'vows_darkroom_photograms_v1';

let seeds = [];

export function initStore(initialWishes = []) {
  seeds = (initialWishes || []).map((w) => ({ ...w }));
}

function readLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocal(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Private browsing or quota full — still works in memory for the session
  }
}

export async function getPhotograms() {
  const local = readLocal().map((w) => ({ ...w, mine: true }));
  const seen = new Set();
  const merged = [];
  for (const item of [...local, ...seeds]) {
    const key = `${item.name}|${item.message}`;
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(item);
  }
  return merged;
}

export async function savePhotogram(entry) {
  const local = readLocal();
  const nextFrameNum = 26 + local.length * 2;
  const saved = {
    id: `guest-${Date.now()}`,
    name: String(entry.name || '').trim().slice(0, 48),
    side: entry.side || 'Both',
    attending: entry.attending !== false,
    guests: entry.attending === false ? 0 : Math.max(1, Math.min(6, Number(entry.guests) || 1)),
    specimen: entry.specimen || 'olive',
    bath: entry.bath || 'selenium',
    angle: Number.isFinite(entry.angle) ? entry.angle : 0,
    offsetX: Number.isFinite(entry.offsetX) ? entry.offsetX : 0,
    offsetY: Number.isFinite(entry.offsetY) ? entry.offsetY : 0,
    frameCode: `${String(nextFrameNum).padStart(2, '0')}B`,
    message: String(entry.message || '').trim().slice(0, 260),
    createdAt: new Date().toISOString(),
    mine: true
  };
  writeLocal([saved, ...local]);
  return saved;
}

export async function getStats() {
  const list = await getPhotograms();
  let guests = 0;
  let parties = 0;
  for (const item of list) {
    if (item.attending !== false) {
      parties += 1;
      guests += Math.max(1, Number(item.guests) || 1);
    }
  }
  return { guests, parties, totalPrints: list.length };
}

export function downloadCalendarICS(cfg) {
  const start = new Date(cfg.date);
  const end = new Date(start.getTime() + 6.5 * 3600 * 1000);
  const fmt = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const title = `${cfg.couple.groom.name} & ${cfg.couple.bride.name} — Wedding`;
  const loc = `${cfg.venue.name}, ${cfg.venue.address}`;
  const desc = `Roll 04 · ${cfg.dateDisplay}. ${cfg.venue.note || ''}`;

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Vows Atelier//Darkroom No.04//EN',
    'BEGIN:VEVENT',
    `UID:vows-darkroom-${start.getTime()}@vows.atelier`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${title}`,
    `LOCATION:${loc}`,
    `DESCRIPTION:${desc}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${cfg.couple.groom.name.toLowerCase()}-${cfg.couple.bride.name.toLowerCase()}-wedding.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
