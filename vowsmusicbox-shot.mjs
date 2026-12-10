/* Screenshot + assertion suite for Music Box (Vows No. 03).
   Run: node vowsmusicbox-shot.mjs [baseURL] */
import { chromium } from 'playwright';

const BASE = process.argv[2] || 'http://localhost:8901';
const URL = BASE + '/projects/vows/musicbox/';
const browser = await chromium.launch();
const errors = [];
const fails = [];

function expect(label, ok) {
  console.log(`${ok ? 'ok ' : 'FAIL'} ${label}`);
  if (!ok) fails.push(label);
}

async function newPage(tag, opts = {}) {
  const p = await browser.newPage({ viewport: { width: 1440, height: 860 }, ...opts });
  p.on('pageerror', (e) => errors.push(`[${tag}] ${e.message}`));
  p.on('console', (m) => { if (m.type() === 'error') errors.push(`[${tag}] ${m.text()}`); });
  return p;
}

async function openLid(p) {
  await p.click('#lid-clasp');
  await p.waitForTimeout(2100);
}

// --- 0. Vows hub lists all 3 templates ---
{
  const p = await newPage('hub');
  await p.goto(BASE + '/projects/vows/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(800);
  const count = await p.locator('main a.inv').count();
  expect(`Vows hub lists 3 invitations (got ${count})`, count === 3);
  await p.screenshot({ path: '/tmp/mb-hub.png' });
  await p.close();
}

// --- 1. Desktop: full Music Box journey ---
{
  const p = await newPage('desktop');
  await p.goto(URL + '?to=Aunt+Mira', { waitUntil: 'networkidle' });
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: 'networkidle' });
  await p.waitForTimeout(1100);

  expect('lid greets personalized guest', await p.evaluate(() =>
    document.getElementById('lid-greeting').textContent.includes('Aunt Mira')));
  await p.screenshot({ path: '/tmp/mb-lid.png' });

  await openLid(p);
  expect('open music box stage boots after unlatch', await p.evaluate(() => !!window.__musicBox));
  await p.waitForTimeout(700);
  await p.screenshot({ path: '/tmp/mb-open-mov1.png' });

  // Sound toggle + mute persistence check
  expect('sound button active after unlatch', await p.evaluate(() =>
    document.getElementById('sound-btn').classList.contains('playing')));
  await p.click('#sound-btn');
  await p.waitForTimeout(250);
  expect('sound mutes on tap', await p.evaluate(() =>
    document.getElementById('sound-btn').classList.contains('muted')));

  // Wind the brass key via pointer drag
  const tensionBefore = await p.evaluate(() => {
    window.__musicBox.tension = 0.08;
    return window.__musicBox.tension;
  });
  const keyPos = await p.evaluate(() => window.__musicBox.screenPos('key'));
  await p.mouse.move(keyPos.x, keyPos.y);
  await p.mouse.down();
  for (let i = 1; i <= 8; i++) {
    await p.mouse.move(keyPos.x, keyPos.y - i * 10);
    await p.waitForTimeout(25);
  }
  await p.mouse.up();
  await p.waitForTimeout(300);
  const tensionAfter = await p.evaluate(() => window.__musicBox.tension);
  expect(`winding key adds spring tension (${tensionBefore.toFixed(2)} → ${tensionAfter.toFixed(2)})`,
    tensionAfter > tensionBefore + 0.1);

  // Direct kalimba glissando across the 12 steel tines
  const combRect = await p.evaluate(() => window.__musicBox.geom.comb);
  await p.mouse.move(combRect.x + 12, combRect.y + combRect.h * 0.35);
  await p.mouse.down();
  for (let i = 1; i <= 10; i++) {
    await p.mouse.move(combRect.x + 12 + (combRect.w - 24) * (i / 10), combRect.y + combRect.h * 0.35);
    await p.waitForTimeout(30);
  }
  await p.mouse.up();
  await p.waitForTimeout(220);
  const motesSpawned = await p.evaluate(() => window.__musicBox.motes.length);
  expect(`strumming steel comb spawns theater motes (${motesSpawned})`, motesSpawned > 0);
  await p.screenshot({ path: '/tmp/mb-strum.png' });

  // Verify sub-pixel pin-to-tine alignment & flush comb contact lip
  const align = await p.evaluate(() => ({
    first: window.__musicBox.inspectAlignment(0),
    last: window.__musicBox.inspectAlignment(11)
  }));
  expect('pins align dead-center with steel tines (tine 0 & 11)',
    align.first.pinX === align.first.tineX && align.last.pinX === align.last.tineX);
  expect(`comb tips sit flush at drum pluck lip (gap ${align.first.gapPx.toFixed(1)}px)`,
    align.first.gapPx >= 0 && align.first.gapPx < 8);

  // Tap a Guest Chime tune card on the left rack → injects 3 real rose-gold pins + opens wish popover
  const chipCount = await p.locator('#chime-rail-list .chime-chip').count();
  expect(`guest chimes rack shows clickable cards (${chipCount})`, chipCount >= 6);
  await p.click('#chime-rail-list .chime-chip:first-child');
  await p.waitForTimeout(260);
  const queued = await p.evaluate(() => window.__musicBox.guestQueue.length);
  expect(`clicking tune card rolls 3 real pins onto the brass drum (${queued})`, queued > 0);
  expect('clicking tune card opens wish popover', await p.evaluate(() => !!document.querySelector('.wish-pop')));
  await p.screenshot({ path: '/tmp/mb-wishpop.png' });

  // Capture close-up crop of the brass cylinder & tapered steel comb mid-pluck
  const mechClip = await p.evaluate(() => {
    const g = window.__musicBox.geom;
    return {
      x: Math.max(0, Math.floor(g.drum.x - 14)),
      y: Math.max(0, Math.floor(g.drum.y - 10)),
      width: Math.ceil(g.drum.w + 28),
      height: Math.ceil(g.comb.y + g.comb.h - g.drum.y + 18)
    };
  });
  await p.screenshot({ path: '/tmp/mb-mech-closeup.png', clip: mechClip });

  // Locket refuses politely before 3 charms (and no reveal!)
  const locketPos = await p.evaluate(() => window.__musicBox.screenPos('locket'));
  await p.mouse.click(locketPos.x, locketPos.y);
  await p.waitForTimeout(500);
  expect('locket guard toast shows before gate', await p.evaluate(() => !!document.querySelector('.box-toast.on')));
  expect('no reveal before gate', await p.evaluate(() => !document.querySelector('#reveal')));
  await p.screenshot({ path: '/tmp/mb-locket-guard.png' });

  // Discover 3 paper charms across Movements I, II, IV
  const tapCurrentCharm = async () => {
    await p.waitForTimeout(450);
    const cp = await p.evaluate(() => window.__musicBox.screenPos('charm'));
    await p.mouse.click(cp.x, cp.y);
    await p.waitForTimeout(600);
  };
  await tapCurrentCharm(); // Mov I
  await p.click('#mov-pips .mov-pip[data-i="1"]'); // Mov II: Rain
  await p.waitForTimeout(650);
  await p.screenshot({ path: '/tmp/mb-mov2-rain.png' });
  await tapCurrentCharm();

  await p.click('#mov-pips .mov-pip[data-i="3"]'); // Mov IV: Seasons
  await p.waitForTimeout(650);
  await p.screenshot({ path: '/tmp/mb-mov4-seasons.png' });
  await tapCurrentCharm();

  const charmsFound = await p.evaluate(() => window.__musicBox.foundCharms.size);
  expect(`3 paper charms discovered (got ${charmsFound})`, charmsFound === 3);
  expect('brass locket unlocks at 3 charms', await p.evaluate(() => window.__musicBox.locketUnlocked));

  // Preview Movement VI (Question)
  await p.click('#mov-pips .mov-pip[data-i="5"]');
  await p.waitForTimeout(650);
  await p.screenshot({ path: '/tmp/mb-mov6-question.png' });

  // Persistence check across reload
  await p.reload({ waitUntil: 'networkidle' });
  await p.waitForTimeout(900);
  await openLid(p);
  expect('found charms survive reload', await p.evaluate(() => window.__musicBox.foundCharms.size === 3));
  expect('mute survives reload', await p.evaluate(() =>
    document.getElementById('sound-btn').classList.contains('muted')));
  await p.click('#sound-btn'); // unmute back on

  // Tap unlocked brass locket → Grand Encore Reveal
  const locketPos2 = await p.evaluate(() => window.__musicBox.screenPos('locket'));
  await p.mouse.click(locketPos2.x, locketPos2.y);
  await p.waitForTimeout(900);
  expect('grand Encore reveal opens when locket is unlocked', await p.evaluate(() => !!document.querySelector('#reveal')));
  expect('reveal personalizes closing line', await p.evaluate(() =>
    document.querySelector('.rev-closing').textContent.includes('Aunt Mira')));
  await p.screenshot({ path: '/tmp/mb-reveal.png' });
  await p.click('#rev-back');
  await p.waitForTimeout(700);
  expect('revealSeen persisted & Encore stage active', await p.evaluate(() => window.__musicBox.revealSeen));
  await p.screenshot({ path: '/tmp/mb-encore-stage.png' });

  // Drawer 1: The Day & Venue (+ Dress Code Swatches + .ics export)
  await p.click('#btn-details');
  await p.waitForTimeout(650);
  expect('details drawer opens', await p.evaluate(() => !!document.querySelector('.det-card')));
  expect('dress code swatches render', await p.evaluate(() => document.querySelectorAll('.swatch').length === 4));
  await p.click('#det-ics');
  await p.waitForTimeout(300);
  expect('calendar .ics button marks saved', await p.evaluate(() =>
    document.getElementById('det-ics').classList.contains('saved')));
  await p.screenshot({ path: '/tmp/mb-details.png' });
  await p.click('.det-close');
  await p.waitForTimeout(400);

  // Drawer 2: Keepsake Prints (3D flip)
  await p.click('#btn-prints');
  await p.waitForTimeout(650);
  expect('keepsake prints deck opens', await p.evaluate(() => !!document.querySelector('.pr-card')));
  await p.screenshot({ path: '/tmp/mb-prints-front.png' });
  await p.click('#pr-card');
  await p.waitForTimeout(750);
  expect('keepsake print flips to handwritten back', await p.evaluate(() =>
    document.getElementById('pr-card').classList.contains('flipped')));
  await p.screenshot({ path: '/tmp/mb-prints-back.png' });
  await p.click('.pr-close');
  await p.waitForTimeout(400);

  // Drawer 3: RSVP + Live 5-Tine Chime Composer
  await p.click('#btn-rsvp');
  await p.waitForTimeout(650);
  expect('RSVP writer opens & prefills guest name', await p.evaluate(() =>
    document.getElementById('rf-name').value === 'Aunt Mira'));
  await p.click('.chime-key[data-note="1"]');
  await p.click('.chime-key[data-note="3"]');
  await p.click('.chime-key[data-note="4"]');
  await p.fill('#rf-song', 'Fly Me to the Moon');
  await p.fill('#rf-message', 'May every chapter together sound sweeter than the last.');
  await p.click('#rf-plus');
  await p.screenshot({ path: '/tmp/mb-writer.png' });
  await p.click('#rf-submit');
  await p.waitForTimeout(1900);
  expect('submitted tune card appears highlighted on the Guest Chimes rack', await p.evaluate(() =>
    !!document.querySelector('#chime-rail-list .chime-chip.mine')));

  // Drawer 4: Songbook (full archive with playable chimes)
  await p.click('#btn-notes');
  await p.waitForTimeout(700);
  const sbCards = await p.locator('.sb-card').count();
  expect(`songbook lists all wishes including ours (${sbCards})`, sbCards >= 7);
  expect('our submitted card is highlighted mine', await p.evaluate(() => !!document.querySelector('.sb-card.mine')));
  await p.screenshot({ path: '/tmp/mb-songbook.png' });
  await p.click('.sb-close');
  await p.waitForTimeout(350);

  await p.close();
}

// --- 2. Mobile (390×844, touch) ---
{
  const p = await newPage('mobile', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await p.goto(URL + '?to=Nadia', { waitUntil: 'networkidle' });
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: 'networkidle' });
  await p.waitForTimeout(1000);
  const noOverflowLid = await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect('mobile lid: zero horizontal overflow', noOverflowLid);
  await p.screenshot({ path: '/tmp/mbm-lid.png' });

  await p.tap('#lid-clasp');
  await p.waitForTimeout(2100);
  expect('mobile: open music box live', await p.evaluate(() => !!window.__musicBox));
  const noOverflowOpen = await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect('mobile stage: zero horizontal overflow', noOverflowOpen);
  await p.screenshot({ path: '/tmp/mbm-open.png' });

  // Tap a Guest Chime pill on mobile
  await p.tap('#chime-rail-list .chime-chip:first-child');
  await p.waitForTimeout(450);
  expect('mobile: tapping guest chime pill opens wish popover', await p.evaluate(() => !!document.querySelector('.wish-pop')));
  await p.screenshot({ path: '/tmp/mbm-chime-pop.png' });

  // Tap details drawer on mobile
  await p.tap('#btn-details');
  await p.waitForTimeout(600);
  expect('mobile: details drawer opens cleanly', await p.evaluate(() => !!document.querySelector('.det-card')));
  await p.screenshot({ path: '/tmp/mbm-details.png' });
  await p.tap('.det-close');
  await p.waitForTimeout(350);

  // Tap prints drawer & flip on mobile
  await p.tap('#btn-prints');
  await p.waitForTimeout(600);
  await p.tap('#pr-card');
  await p.waitForTimeout(700);
  await p.screenshot({ path: '/tmp/mbm-prints.png' });
  await p.tap('.pr-close');
  await p.waitForTimeout(350);

  // Tap RSVP drawer on mobile
  await p.tap('#btn-rsvp');
  await p.waitForTimeout(600);
  expect('mobile: RSVP writer opens cleanly', await p.evaluate(() => !!document.querySelector('.writer-card')));
  await p.screenshot({ path: '/tmp/mbm-writer.png' });
  await p.tap('#writer-close');
  await p.waitForTimeout(350);

  await p.close();
}

console.log(errors.length ? `ERRORS (${errors.length}):\n` + errors.slice(0, 10).join('\n') : 'No console errors.');
console.log(fails.length ? `ASSERTION FAILURES: ${fails.length}` : 'All assertions passed.');
await browser.close();
process.exit(fails.length || errors.length ? 1 : 0);
