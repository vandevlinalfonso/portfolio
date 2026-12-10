# Vows No. 03 — "Music Box" · Full Build Specification

> **Purpose of this document.** A complete specification for the third Vows
> interactive wedding-invitation template. Written to match the rigor of
> `projects/vows/home/SPEC.md` so any developer or agent can extend, customize,
> or debug the experience cleanly.

---

## 1. Identity

| Field | Value |
| --- | --- |
| Title | **Music Box** |
| Route | `/projects/vows/musicbox/` |
| Page | `projects/vows/musicbox/index.html` |
| Source | `src/vows-musicbox.js` + `src/vows-musicbox/*.js` |
| Config | `public/projects/vows/musicbox/config.json` |
| Showcase Couple | Julian Lindholm & Hana Sato (`#JulianAndHana`) — fictional reusable showcase |
| Palette | Sunlit travertine linen `#f2eee5`, celadon lacquer `#1e3a34`, champagne brass `#d4b26a`, warm ivory paper `#faf6ed`, rose-gold accent `#c96b5b` |

### The one-line concept

**You don't watch their story or walk through it — you wind it and play it.**
The invitation is a sunlit heirloom music box. Unlatch the brass clasp engraved
with the guest's name, turn the winding key, and watch six multi-layer
paper-cut shadow-box movements unfold in time with a real plucked steel-comb
melody. Guests can strum the steel tines directly like a kalimba — and when
they RSVP, they punch a personal 3-note chime straight onto the spinning brass
cylinder so their wish literally becomes part of the couple's song.

### Why this completes the Vows triptych

- **No. 01 · Thread** — Cinema / Linear Time (vertical scroll, nocturnal sky).
- **No. 02 · Open House** — Architecture / Explorable Space (horizontal pan, warm room).
- **No. 03 · Music Box** — Mechanical Instrument / Tactile Sound (rotational crank, sunlit tabletop, playable audio craft).

---

## 2. Hard rules

1. **Zero shared imports** with `src/vows/` or `src/vows-home/`.
2. All UI copy in **English**; names/config values may be any language.
3. Static-site friendly (GitHub Pages): localStorage mock in
   `src/vows-musicbox/store.js`, matching the exact `projects/vows/BACKEND.md`
   & `projects/vows/db/schema.sql` contract.
4. **All narrative data comes from `config.json`** — couple, date, calendar
   `.ics` metadata, dress code swatches, movements, charms, keepsake prints,
   seeded wishes with 3-note motifs.
5. **Personalization via `?to=Guest+Name`** — engraved onto the closed box's
   brass plaque, greeting above the box, prefilled RSVP name, and personalized
   Encore reveal closing.
6. **Practicals are NEVER gated:** Velvet drawers along the bottom always give
   1-tap access to *The Day* (date, countdown, schedule, venue maps, dress code
   swatches, `.ics` calendar export), *Prints* (3D flippable keepsake cards),
   *RSVP* (with live 5-tine chime composer), and *Notes* (full archive with
   playable guest chimes).
7. **`prefers-reduced-motion`**: instant lid unlatch, gentle static scenes
   without parallax/shimmer, zero confetti, auto-step controls always available.
8. **Rollup minifier safety**: mutable animation/physics/discovery state lives
   in class fields or runtime closures, never object-literal flags.
9. **DPR canvas pattern** everywhere: backing store `min(devicePixelRatio, 2)`,
   `ctx.setTransform(dpr,0,0,dpr,0,0)`, draw in CSS px.

---

## 3. Module map

```
projects/vows/musicbox/index.html     page shell + ALL CSS
projects/vows/musicbox/SPEC.md        this design specification
public/projects/vows/musicbox/config.json  all narrative & event data
src/vows-musicbox.js                  orchestrator: boot, lid→stage, HUD, drawers, hints
src/vows-musicbox/synth.js            plucked steel-comb WebAudio synth, ratchet, ducking
src/vows-musicbox/lid.js              closed heirloom landing canvas + clasp opening
src/vows-musicbox/theater.js          7 multi-layer tatebanko paper-cut scenes + charms
src/vows-musicbox/stage.js            open music box: spring physics, drum, comb, key, locket
src/vows-musicbox/overlays.js         details (+.ics + swatches), 3D prints, RSVP chime composer, songbook, reveal
src/vows-musicbox/store.js            data layer (BACKEND.md contract)
vowsmusicbox-shot.mjs                 Playwright desktop + mobile verification suite
```

---

## 4. Core Mechanics

### 4.1 Spring-wound clockwork, true pin-to-tine mechanics & ritardando (`stage.js`)
- `tension` ∈ `[0, 1]`. Winding the brass key (drag, hold, or tap) adds tension
  with mechanical ratchet clicks (`synth.ratchet()`).
- **Horological pin accuracy:** Every single pin on the rotating brass cylinder
  shares the exact horizontal axis (`tineCenterX(g, i)`) of its target steel
  tine. All 12 tine tips meet one straight horizontal contact line flush with
  the cylinder's bottom lip, while the bolted steel-and-brass comb base slopes
  diagonally (longer bass tines with dark lead tuning weights on the left →
  shorter treble tines on the right).
- Pins roll continuously top (`-π/2`) → front (`0`) → bottom plucking lip
  (`PLUCK_ANGLE = 0.44π`). Within `0.26` beats before crossing, the protruding
  radial pin physically catches and bends its tine tip downward; at the exact
  continuous frame `ahead` crosses `0`, the tine snaps free with damped
  oscillation and rings `synth.pluck(tineIdx)`.
- Below `tension < 0.24`, speed tapers smoothly (authentic music-box
  *ritardando*) until coming to a gentle rest. **Auto-wind** keeps tension
  topped up smoothly.

### 4.2 Direct kalimba strumming
- 12 graded steel tines tuned to a lush D-major-9th pentatonic scale
  (`D4..E6`), so every pluck and glissando sounds musical.
- Tapping or swiping across the tines plucks each tine physically (damped
  oscillation + golden glint + upward floating sparks into the paper theater).

### 4.3 Interactive paper-cut charms → The Secret Brass Locket (Encore)
- Each of the 6 movements hides one gently glinting interactive paper prop
  (`charm`). Tapping it animates the prop, plays a delicate harmonic chime,
  records the discovery (`vows-musicbox-charms-v1`), and displays a poetic note.
- Once **3 charms** are found (or Movement VI is reached), the **secret brass
  locket** centered on the brass hinge unlocks and glows. Before that, tapping
  it gently hints how many charms remain.
- Opening the unlocked locket shifts the theater to Movement VII (*The Encore*),
  swells a warm harmonic chord, and unfolds the full Wedding Reveal overlay
  (names, live countdown, parents' lines, couple's vow, drifting gold petals).

### 4.4 Diegetic RSVP & Guest Chimes Tune Rack
- The brass cylinder stays 100% pure (real single pins aligned to real tines —
  no cluttered floating clusters on the drum).
- Guests' 3-note wishes are presented in an unmistakable **Guest Chimes Tune
  Rack** (`#chime-rail`): a sunlit card rack resting left of the box on wide
  desktop (`≥1120px`), and a swipeable horizontal pill strip right above the
  drawer dock on compact/mobile viewports.
- Clicking any Guest Chime card opens their wish popover AND injects **3 real
  glowing rose-gold radial pins** onto their exact 3 tines (`COMPOSER_TINES`)
  right ahead of the comb lip so you visibly watch the brass drum roll and
  pluck their personal 3-note chime in sync with the audio.
- Inside the RSVP drawer, guests compose 3 notes on an interactive 5-tine chime
  strip (live audio preview + Preview + Shuffle). Submitting animates a golden
  punched ribbon feeding into the box, pins their highlighted rose-gold tune
  card to the top of `#chime-rail`, and immediately rolls their 3 rose-gold
  pins across the comb. The **Notes (Songbook)** drawer displays every deduped
  wish with a `▶` chime playback button on each card.

---

## 5. Verification

```bash
npx vite build
npx vite preview --port 8901 --strictPort &
node vowsmusicbox-shot.mjs http://localhost:8901
```
Screenshots land in `/tmp/mb-*.png` (desktop) and `/tmp/mbm-*.png` (mobile).
