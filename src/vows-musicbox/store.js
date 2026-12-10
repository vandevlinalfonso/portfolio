/**
 * RSVP & Guest Chime data layer for Music Box (Vows No. 03).
 *
 * Mirrors the exact contract in projects/vows/BACKEND.md so migrating to
 * Postgres/Supabase (projects/vows/db/MIGRATION.md) only swaps this file.
 *
 * Each entry carries a 3-note `motif` (indices 0..4 into the 5-tine chime
 * strip) and an optional dancefloor `song` request. `word` encodes the motif
 * ("0-2-4") for seamless storage in `public.wishes.word` without extra DDL.
 */

const KEY = 'vows-musicbox-rsvp-v1';
let seeds = [];

function normalizeMotif(motif, word = '') {
  if (Array.isArray(motif) && motif.length === 3) {
    return motif.map((n) => Math.max(0, Math.min(4, Number(n) | 0)));
  }
  if (typeof word === 'string' && /^[0-4]-[0-4]-[0-4]$/.test(word)) {
    return word.split('-').map((n) => Number(n));
  }
  return [0, 2, 4];
}

export function initStore(seedWishes = []) {
  seeds = seedWishes.map((w, i) => {
    const motif = normalizeMotif(w.motif, w.word);
    return {
      id: `seed-${i}`,
      name: w.name,
      side: w.side === 'bride' ? 'bride' : 'groom',
      attending: w.attending !== false,
      plusOnes: Math.max(0, Math.min(4, w.plusOnes | 0)),
      song: (w.song || '').trim().slice(0, 60),
      motif,
      word: motif.join('-'),
      country: (w.country || '').toUpperCase().slice(0, 3),
      message: w.message || '',
      mine: false
    };
  });
}

function readLocal() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

function writeLocal(entries) {
  try {
    localStorage.setItem(KEY, JSON.stringify(entries));
  } catch { /* private browsing — entry won't persist */ }
}

/**
 * @param {{name: string, side: string, attending: boolean, plusOnes: number,
 *          message: string, song?: string, motif?: number[]}} entry
 * @returns {Promise<object>}
 */
export async function submitRsvp(entry) {
  const motif = normalizeMotif(entry.motif, entry.word);
  const stored = {
    id: `local-${Date.now()}`,
    name: entry.name.trim().slice(0, 60),
    side: entry.side === 'bride' ? 'bride' : 'groom',
    attending: !!entry.attending,
    plusOnes: Math.max(0, Math.min(4, entry.plusOnes | 0)),
    song: (entry.song || '').trim().slice(0, 60),
    motif,
    word: motif.join('-'),
    country: (entry.country || '').trim().toUpperCase().slice(0, 3),
    message: (entry.message || '').trim().slice(0, 280),
    createdAt: new Date().toISOString(),
    mine: true
  };
  const entries = readLocal();
  entries.push(stored);
  writeLocal(entries);
  return stored;
}

/** Newest own entries first, then seeded wishes */
export async function getMessages() {
  const own = readLocal().filter((e) => e.message).reverse();
  return [...own, ...seeds.filter((s) => s.message)];
}

/** Visitor's latest RSVP, if any */
export async function getOwnRsvp() {
  const own = readLocal();
  return own.length ? own[own.length - 1] : null;
}

/** Aggregate attendance stats */
export async function getStats() {
  const all = [...seeds, ...readLocal()];
  const attending = all.filter((e) => e.attending);
  return {
    parties: attending.length,
    guests: attending.reduce((sum, e) => sum + 1 + (e.plusOnes || 0), 0)
  };
}
