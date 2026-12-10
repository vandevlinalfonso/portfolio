import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/space-grotesk/400.css';
import '@fontsource/space-grotesk/500.css';

/**
 * Vows Atelier Catalogue Registry
 * Adding No. 05, No. 06 ... No. 50+ only requires appending an object here:
 * the filter tabs, edition range, ledger rows, keyboard nav, and live specimen
 * preview automatically scale without changing the layout.
 */
const EDITIONS = [
  {
    no: '01',
    id: 'thread',
    title: 'Thread',
    couple: 'Liam & Sora',
    href: './thread/',
    category: 'Cinema',
    medium: 'Continuous canvas film',
    gesture: 'Pull the red thread & dive into a lit window',
    artifact: 'Paper lantern released into the finale sky',
    brief: 'One continuous film from two childhood windows to a shared sky, hiding the other half in every chapter.',
    desc: 'Pull a live physics silk thread to break the seal, choose a glowing window in the night city, and scroll through a continuous animated life film where the other half hides in plain sight.',
    cta: 'Open the invitation'
  },
  {
    no: '02',
    id: 'home',
    title: 'Open House',
    couple: 'Manu & Vella',
    href: './home/',
    category: 'Worlds',
    medium: 'Explorable illustrated flat',
    gesture: 'Ring the brass bell & roam room to room',
    artifact: 'Framed wish hung on the living-room wall',
    brief: 'Walk through their apartment where everyday objects hold memories and two dogs lead the way.',
    desc: 'Ring the apartment doorbell, listen for the two dogs inside, and pan across their real living space. Everyday objects open memories until the glowing ring box unlocks on the bookshelf.',
    cta: 'Ring the bell'
  },
  {
    no: '03',
    id: 'musicbox',
    title: 'Music Box',
    couple: 'Julian & Hana',
    href: './musicbox/',
    category: 'Objects',
    medium: 'Plucked steel comb & brass drum',
    gesture: 'Unlatch the lacquer lid & wind the brass key',
    artifact: '3-note chime punched onto their cylinder',
    brief: 'Wind a real synthesized steel-comb music box whose six mechanical movements play their song.',
    desc: 'Unlatch an heirloom lacquer box and turn the brass key. Six miniature movements play live Web Audio plucked steel tines — and every guest RSVP punches three rose-gold pins onto their melody.',
    cta: 'Wind the key'
  },
  {
    no: '04',
    id: 'darkroom',
    title: 'Darkroom',
    couple: 'Rowan & Clara',
    href: './darkroom/',
    category: 'Objects',
    medium: 'Amber bath & brass optical glass',
    gesture: 'Pull the studio chain, swish the bath & pick up the magnifying glass',
    artifact: 'Botanical photogram exposed & clipped onto the drying wire',
    brief: 'Develop six 35mm memories in warm amber light and lift the brass magnifying glass to uncover hidden notes.',
    desc: 'Step into a fullscreen warm amber-lit analog atelier. Pull the brass chain, agitate real wave-simulated liquid to develop six silver-gelatin prints, lift the handheld walnut-and-brass magnifying glass off the bench to read hidden margin notes, and expose your own pressed-botanical photogram onto their drying line.',
    cta: 'Enter the darkroom'
  },
  {
    no: '05',
    id: 'fold',
    title: 'Fold',
    couple: 'Matteo & Sofia',
    href: './fold/',
    category: 'Paper',
    medium: 'Kinetic origami & coastal atlas',
    gesture: 'Shatter the wax seal to launch two origami butterflies & unfold either side',
    artifact: 'Postmarked origami paper boat drifting across the Ravello harbor',
    brief: 'Shatter a crimson wax seal to release two kinetic paper butterflies, fold Matteo’s or Sofia’s origami story, and launch a boat onto their atlas.',
    desc: 'Break the crimson wax seal to release two wound-up kinetic origami butterflies from the envelope, choose Matteo’s blueprint margin or Sofia’s watercolor half, fold an origami umbrella or paper swallow across rainy Venice, light a rising 3D pop-up Ravello terrace, and launch your postmarked origami paper boat onto the living bay.',
    cta: 'Break the wax seal'
  },
  {
    no: '06',
    id: 'verso',
    title: 'Verso',
    couple: 'Kenji & Freya',
    href: './verso/',
    category: 'Paper',
    medium: 'Backlit folio & 35mm light table',
    gesture: 'Peel each curling plate in 3D & hold every sheet up to sunlit glass',
    artifact: 'Translucent pressed-botanical vellum card laid on the studio light table',
    brief: 'Peel and lift five two-sided translucent rag plates—including a 35mm contact sheet—onto a backlit keepsake light table.',
    desc: 'A five-plate two-sided backlit botanical folio: peel the living curled corner of every archival sheet to flip Recto and Verso in 3D, hold each plate up to morning light to fuse both halves—from engraved Palm House arches and solo portraits to a glowing 35mm pre-wedding contact sheet—then lay your own translucent pressed-flower vellum card onto their backlit studio light table.',
    cta: 'Hold up to the light'
  },
  {
    no: '07',
    id: 'fable',
    title: 'Fable',
    couple: 'Arthur & Camille',
    href: './fable/',
    category: 'Cinema',
    medium: '3D papercut film & pop-up',
    gesture: 'Fly through a 3D backlit storybook world as pop-up chapters rise & unfold',
    artifact: 'Backlit 3D pop-up miniature rising in their Lake Geneva storybook kingdom',
    brief: 'Fly like a fairy-tale movie intro through a 3D backlit papercut world where a cardboard knight tips over to reveal real life.',
    desc: 'A continuous fullscreen 3D Three.js papercut lightbox and pop-up storybook film: watch or scroll through an ornate twilight proscenium as Camille’s 3-layer crystal castle rises from the floor, a cardboard knight tips face-first to flood the sky with honey warmth for Arthur on his squeaky blue bicycle, thorny brambles part onto a lantern-lit stairwell, a gilded crown unfolds into Lake Geneva arches, followed by a dedicated 3D 35mm portrait pavilion and a pop-up storybook kingdom of guest keepsakes.',
    cta: 'Begin the fable'
  },
  {
    no: '08',
    id: 'solemnly',
    title: 'Solemnly',
    couple: 'Theodore & Beatrice',
    href: './solemnly/',
    category: 'Worlds',
    medium: 'Living parchment & relics',
    gesture: 'Swear the Marauder’s Map oath, click the Deluminator & drink Polyjuice Potion',
    artifact: 'Live strolling Marauder’s Map footprints & House crest in the Great Hall',
    brief: 'Awaken a Marauder’s Map, gather Forbidden Forest lamps with a Deluminator, and uncover seven hidden Horcruxes.',
    desc: 'A dark-academia Harry Potter wedding spellbook packed with Room of Requirement secrets: awaken the folded Marauder’s Map, drink Polyjuice Potion or pace past a Room of Requirement that transforms every time you open it between Theo’s and Bea’s sides of the story, gather five Forbidden Forest lamps with a silver Deluminator to summon a Silver Stag Patronus, peer into a swirling 35mm Pensieve under an Invisibility Cloak, get sorted by a talking Sorting Hat, hunt seven hidden Horcruxes and a zipping Golden Snitch, and leave live walking guest footsteps in the Great Hall.',
    cta: 'I solemnly swear'
  }
];

let activeCategory = 'All';
let activeId = EDITIONS[EDITIONS.length - 1].id; // Feature the newest edition by default
let filtered = [...EDITIONS];

/* ---------- Live Miniature Specimen Canvas Renderer ---------- */

class SpecimenStage {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.currentId = activeId;
    this.t = 0;
    this.fade = 1;
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  setEdition(id) {
    if (this.currentId === id) return;
    this.currentId = id;
    this.fade = 0.25;
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = Math.max(240, rect.width || 460);
    this.h = Math.max(150, rect.height || 288);
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  loop(now) {
    this.t = now * 0.001;
    this.fade += (1 - this.fade) * 0.1;
    this.draw();
    requestAnimationFrame(this.loop);
  }

  draw() {
    const ctx = this.ctx;
    const w = this.w;
    const h = this.h;
    const t = this.t;

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.globalAlpha = this.fade;

    if (this.currentId === 'thread') this.drawThread(ctx, w, h, t);
    else if (this.currentId === 'home') this.drawHome(ctx, w, h, t);
    else if (this.currentId === 'musicbox') this.drawMusicBox(ctx, w, h, t);
    else if (this.currentId === 'darkroom') this.drawDarkroom(ctx, w, h, t);
    else if (this.currentId === 'fold') this.drawFold(ctx, w, h, t);
    else if (this.currentId === 'verso') this.drawVerso(ctx, w, h, t);
    else if (this.currentId === 'fable') this.drawFable(ctx, w, h, t);
    else this.drawSolemnly(ctx, w, h, t);

    // Quiet archival edge vignette
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.28, w * 0.5, h * 0.5, w * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(8,6,10,0.48)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  drawThread(ctx, w, h, t) {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#0e0c1b');
    sky.addColorStop(0.65, '#1b1629');
    sky.addColorStop(1, '#251a2a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Soft stars
    for (let i = 0; i < 28; i++) {
      const sx = ((i * 73.1) % 1) * w;
      const sy = ((i * 37.7) % 0.52) * h;
      const a = 0.25 + 0.35 * Math.sin(t * 1.4 + i);
      ctx.fillStyle = `rgba(248, 232, 198, ${a.toFixed(2)})`;
      ctx.fillRect(sx, sy, 1.3, 1.3);
    }

    // Two dark night apartment silhouettes on left and right
    ctx.fillStyle = '#0a0912';
    ctx.fillRect(w * 0.08, h * 0.36, w * 0.24, h * 0.64);
    ctx.fillRect(w * 0.68, h * 0.32, w * 0.24, h * 0.68);
    ctx.fillStyle = '#110f1c';
    ctx.fillRect(w * 0.35, h * 0.52, w * 0.3, h * 0.48);

    // Two warm glowing windows
    const wx1 = w * 0.2, wy1 = h * 0.53;
    const wx2 = w * 0.8, wy2 = h * 0.48;
    for (const [wx, wy] of [[wx1, wy1], [wx2, wy2]]) {
      const g = ctx.createRadialGradient(wx, wy, 2, wx, wy, 56);
      g.addColorStop(0, 'rgba(255, 224, 152, 0.48)');
      g.addColorStop(1, 'rgba(255, 190, 110, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(wx, wy, 56, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f8dfa5';
      ctx.fillRect(wx - 11, wy - 15, 22, 30);
      ctx.strokeStyle = '#120f1a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(wx, wy - 15);
      ctx.lineTo(wx, wy + 15);
      ctx.moveTo(wx - 11, wy);
      ctx.lineTo(wx + 11, wy);
      ctx.stroke();
    }

    // Swaying silk crimson thread connecting both windows
    const sag = h * 0.16 + Math.sin(t * 1.5) * 8;
    ctx.strokeStyle = '#d15a4a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(wx1, wy1 + 4);
    ctx.bezierCurveTo(
      w * 0.36, wy1 + sag,
      w * 0.64, wy2 + sag - Math.cos(t * 1.2) * 6,
      wx2, wy2 + 4
    );
    ctx.stroke();

    // Floating ember knot in the center of the thread
    const kx = w * 0.5;
    const ky = (wy1 + wy2) * 0.5 + sag * 0.72;
    ctx.fillStyle = '#f2c88b';
    ctx.beginPath();
    ctx.arc(kx, ky, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  drawHome(ctx, w, h, t) {
    // Warm sunlit evening room elevation
    const wall = ctx.createLinearGradient(0, 0, 0, h);
    wall.addColorStop(0, '#2a211d');
    wall.addColorStop(0.7, '#3a2b23');
    wall.addColorStop(1, '#1e1612');
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, w, h);

    // Timber baseboard & floor
    ctx.fillStyle = '#1d1510';
    ctx.fillRect(0, h * 0.76, w, h * 0.24);
    ctx.strokeStyle = 'rgba(235, 200, 150, 0.14)';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.76);
    ctx.lineTo(w, h * 0.76);
    ctx.stroke();

    // Warm sunlit lamp cone
    const lx = w * 0.52;
    const cone = ctx.createRadialGradient(lx, h * 0.28, 6, lx, h * 0.55, w * 0.42);
    cone.addColorStop(0, 'rgba(255, 224, 162, 0.34)');
    cone.addColorStop(1, 'rgba(255, 198, 120, 0)');
    ctx.fillStyle = cone;
    ctx.fillRect(0, 0, w, h);

    // Framed gallery wall rectangles
    const frames = [
      [0.14, 0.24, 0.11, 0.19],
      [0.28, 0.2, 0.13, 0.24],
      [0.64, 0.24, 0.12, 0.2],
      [0.79, 0.29, 0.09, 0.15]
    ];
    for (const [fx, fy, fw, fh] of frames) {
      ctx.fillStyle = '#211915';
      ctx.fillRect(w * fx, h * fy, w * fw, h * fh);
      ctx.strokeStyle = 'rgba(222, 189, 134, 0.42)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(w * fx, h * fy, w * fw, h * fh);
      ctx.fillStyle = 'rgba(245, 232, 210, 0.12)';
      ctx.fillRect(w * fx + 5, h * fy + 5, w * fw - 10, h * fh - 10);
    }

    // Hanging pendant lamp
    const sway = Math.sin(t * 1.1) * 3;
    ctx.strokeStyle = 'rgba(232, 204, 152, 0.45)';
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx + sway, h * 0.25);
    ctx.stroke();
    ctx.fillStyle = '#d7a866';
    ctx.beginPath();
    ctx.moveTo(lx + sway - 18, h * 0.3);
    ctx.lineTo(lx + sway + 18, h * 0.3);
    ctx.lineTo(lx + sway + 8, h * 0.24);
    ctx.lineTo(lx + sway - 8, h * 0.24);
    ctx.closePath();
    ctx.fill();

    // Dining table & open guestbook
    ctx.fillStyle = '#4c3526';
    ctx.fillRect(w * 0.36, h * 0.63, w * 0.32, 8);
    ctx.fillStyle = '#332218';
    ctx.fillRect(w * 0.4, h * 0.63 + 8, 5, h * 0.17);
    ctx.fillRect(w * 0.63, h * 0.63 + 8, 5, h * 0.17);

    // Open cream book
    ctx.fillStyle = '#f2e5d0';
    ctx.fillRect(w * 0.48, h * 0.59, 32, 4);

    // Two gentle breathing sleeping dogs by the rug
    const breath = Math.sin(t * 2.2) * 1.2;
    ctx.fillStyle = '#8b6343';
    ctx.beginPath();
    ctx.ellipse(w * 0.26, h * 0.82, 16, 8 + breath * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d4b48e';
    ctx.beginPath();
    ctx.ellipse(w * 0.32, h * 0.84, 12, 6.5 - breath * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawMusicBox(ctx, w, h, t) {
    // Deep walnut lacquer & velvet interior
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 16, w * 0.5, h * 0.5, w * 0.65);
    bg.addColorStop(0, '#2a1c22');
    bg.addColorStop(1, '#120c10');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Brass cylinder drum in lower middle
    const dx = w * 0.16, dy = h * 0.34, dw = w * 0.68, dh = h * 0.22;
    const drumGrad = ctx.createLinearGradient(0, dy, 0, dy + dh);
    drumGrad.addColorStop(0, '#785a2b');
    drumGrad.addColorStop(0.32, '#e2c282');
    drumGrad.addColorStop(0.62, '#b08642');
    drumGrad.addColorStop(1, '#543c19');
    ctx.fillStyle = drumGrad;
    ctx.fillRect(dx, dy, dw, dh);

    // Rotating pins across the drum
    const pins = 22;
    for (let i = 0; i < pins; i++) {
      const px = dx + 14 + ((i * 37) % (dw - 28));
      const phase = ((t * 0.55 + i * 0.23) % 1);
      const py = dy + phase * dh;
      const alpha = Math.sin(phase * Math.PI);
      ctx.fillStyle = i % 5 === 0
        ? `rgba(255, 200, 178, ${alpha.toFixed(2)})`
        : `rgba(52, 32, 12, ${(alpha * 0.85).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(px, py, i % 5 === 0 ? 2.4 : 1.7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Steel comb tines beneath the drum
    const tines = 18;
    const combY = dy + dh + 6;
    for (let i = 0; i < tines; i++) {
      const tx = dx + 12 + (i / (tines - 1)) * (dw - 24);
      const len = h * (0.28 - i * 0.006);
      const pluck = Math.max(0, Math.sin(t * 5 - i * 0.9) - 0.82) * 8;
      ctx.strokeStyle = pluck > 0.2 ? '#f7dfb0' : 'rgba(218, 212, 224, 0.55)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(tx + pluck, combY);
      ctx.lineTo(tx, combY + len);
      ctx.stroke();

      if (pluck > 0.25) {
        ctx.strokeStyle = 'rgba(245, 214, 152, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(tx, combY, 8 + pluck * 2, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Comb brass anchor bar
    ctx.fillStyle = '#30252a';
    ctx.fillRect(dx, combY + h * 0.22, dw, 14);
    ctx.strokeStyle = 'rgba(212, 177, 117, 0.35)';
    ctx.strokeRect(dx, combY + h * 0.22, dw, 14);
  }

  drawDarkroom(ctx, w, h, t) {
    // Warm romantic Kodak OC amber-lit walnut atelier atmosphere
    const room = ctx.createRadialGradient(w * 0.5, h * 0.28, 10, w * 0.5, h * 0.55, w * 0.76);
    room.addColorStop(0, '#46301d');
    room.addColorStop(0.48, '#231810');
    room.addColorStop(1, '#100b08');
    ctx.fillStyle = room;
    ctx.fillRect(0, 0, w, h);

    // Overhead drying wire + 4 tiny swaying clipped photograms
    ctx.strokeStyle = 'rgba(246, 206, 146, 0.36)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.14);
    ctx.quadraticCurveTo(w * 0.5, h * 0.19, w, h * 0.14);
    ctx.stroke();

    for (let i = 0; i < 4; i++) {
      const px = w * (0.2 + i * 0.2);
      const py = h * (0.16 + Math.sin(((i + 0.5) / 4) * Math.PI) * 0.018);
      const ang = Math.sin(t * 1.4 + i * 1.3) * 0.06;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(ang);
      ctx.fillStyle = '#c49864';
      ctx.fillRect(-2, -5, 4, 8);
      ctx.fillStyle = '#291e16';
      ctx.strokeStyle = 'rgba(248, 224, 186, 0.5)';
      ctx.lineWidth = 1;
      ctx.fillRect(-13, 3, 26, 30);
      ctx.strokeRect(-13, 3, 26, 30);
      ctx.fillStyle = 'rgba(255, 240, 214, 0.78)';
      ctx.beginPath();
      ctx.arc(0, 17, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Enamel developing tray in center-lower region
    const tx = w * 0.15, ty = h * 0.38, tw = w * 0.7, th = h * 0.48;
    ctx.fillStyle = '#18120e';
    ctx.strokeStyle = 'rgba(232, 184, 118, 0.38)';
    ctx.lineWidth = 1.5;
    ctx.fillRect(tx, ty, tw, th);
    ctx.strokeRect(tx, ty, tw, th);

    // Submerged fiber-base silver-gelatin print blooming in warm amber candlelight
    const px = tx + 16, py = ty + 12, pw = tw - 32, ph = th - 24;
    const printGrad = ctx.createRadialGradient(
      px + pw * 0.5, py + ph * 0.48, 8,
      px + pw * 0.5, py + ph * 0.5, pw * 0.65
    );
    const bloom = 0.58 + 0.26 * Math.sin(t * 0.9);
    printGrad.addColorStop(0, `rgba(252, 224, 176, ${(bloom * 0.82).toFixed(2)})`);
    printGrad.addColorStop(0.55, `rgba(176, 126, 72, ${(bloom * 0.55).toFixed(2)})`);
    printGrad.addColorStop(1, '#241a13');
    ctx.fillStyle = printGrad;
    ctx.fillRect(px, py, pw, ph);
    ctx.strokeStyle = 'rgba(252, 232, 198, 0.34)';
    ctx.lineWidth = 1;
    ctx.strokeRect(px, py, pw, ph);

    // Emerging twin silhouettes in the warm bath
    ctx.fillStyle = 'rgba(34, 24, 18, 0.74)';
    ctx.beginPath();
    ctx.arc(px + pw * 0.44, py + ph * 0.44, 11, 0, Math.PI * 2);
    ctx.arc(px + pw * 0.56, py + ph * 0.47, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(px + pw * 0.44, py + ph * 0.74, 18, 22, 0, Math.PI, 0);
    ctx.ellipse(px + pw * 0.56, py + ph * 0.76, 17, 20, 0, Math.PI, 0);
    ctx.fill();

    // Live concentric developer liquid ripples
    for (let r = 0; r < 3; r++) {
      const prog = (t * 0.42 + r * 0.33) % 1;
      const rad = 10 + prog * pw * 0.46;
      const alpha = (1 - prog) * 0.34;
      ctx.strokeStyle = `rgba(250, 224, 174, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(px + pw * 0.5, py + ph * 0.52, rad, rad * 0.55, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Subtle 35mm sprocket edge ticks along bottom edge
    ctx.fillStyle = 'rgba(246, 210, 148, 0.25)';
    for (let x = 14; x < w - 14; x += 22) {
      ctx.fillRect(x, h - 11, 9, 5);
    }
  }

  drawFold(ctx, w, h, t) {
    // Sunlit warm Mediterranean linen atlas & watercolor Tyrrhenian bay
    const sky = ctx.createLinearGradient(0, 0, w, h);
    sky.addColorStop(0, '#f3ead8');
    sky.addColorStop(0.55, '#e6dac4');
    sky.addColorStop(1, '#d5c6ab');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Living watercolor harbor sea along lower half
    const sea = ctx.createLinearGradient(0, h * 0.42, w, h);
    sea.addColorStop(0, '#bdd4e0');
    sea.addColorStop(1, '#6f99b4');
    ctx.fillStyle = sea;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.56);
    ctx.bezierCurveTo(w * 0.28, h * 0.46, w * 0.62, h * 0.54, w, h * 0.36);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Unfolding linen square / quad-fold creases
    ctx.strokeStyle = 'rgba(92, 74, 52, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, 0); ctx.lineTo(w * 0.5, h);
    ctx.moveTo(0, h * 0.5); ctx.lineTo(w, h * 0.5);
    ctx.stroke();

    // Miniature rising Ravello paper-cut villa belvedere (twin loggias + open sky terrace + balustrade)
    const cx = w * 0.5;
    const base = h * 0.5;
    const span = w * 0.44;
    const pavW = 24;
    const pavH = 54;

    ctx.fillStyle = '#f8f2e4';
    ctx.strokeStyle = 'rgba(84, 66, 46, 0.45)';
    ctx.lineWidth = 1;
    // Low stone balustrade connecting both wings
    ctx.fillRect(cx - span * 0.5 + pavW - 2, base - 12, span - pavW * 2 + 4, 12);
    ctx.strokeRect(cx - span * 0.5 + pavW - 2, base - 12, span - pavW * 2 + 4, 12);

    // Twin left & right arched Ravello stone loggia towers with terracotta roof caps
    for (const dir of [-1, 1]) {
      const px = dir < 0 ? cx - span * 0.5 : cx + span * 0.5 - pavW;
      ctx.fillStyle = '#f8f2e4';
      ctx.fillRect(px, base - pavH, pavW, pavH);
      ctx.strokeRect(px, base - pavH, pavW, pavH);
      ctx.fillStyle = '#233d5c';
      ctx.beginPath();
      ctx.arc(px + pavW * 0.5, base - pavH + 22, 5.5, Math.PI, 0);
      ctx.lineTo(px + pavW * 0.5 + 5.5, base - 14);
      ctx.lineTo(px + pavW * 0.5 - 5.5, base - 14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#b4563d';
      ctx.beginPath();
      ctx.moveTo(px - 3, base - pavH);
      ctx.lineTo(px + pavW * 0.5, base - pavH - 9);
      ctx.lineTo(px + pavW + 3, base - pavH);
      ctx.closePath();
      ctx.fill();
    }

    // Festoon wire + tiny glowing paper lanterns draped cleanly between the two loggias
    ctx.strokeStyle = 'rgba(116, 94, 68, 0.45)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(cx - span * 0.5 + pavW, base - pavH + 8);
    ctx.quadraticCurveTo(cx, base - pavH + 28, cx + span * 0.5 - pavW, base - pavH + 8);
    ctx.stroke();

    for (let i = 0; i < 5; i++) {
      const f = (i + 1) / 6;
      const lx = (cx - span * 0.5 + pavW) + f * (span - pavW * 2);
      const ly = base - pavH + 10 + 4 * f * (1 - f) * 14;
      const gl = 0.65 + 0.35 * Math.sin(t * 2.4 + i);
      ctx.fillStyle = `rgba(248, 206, 118, ${(0.5 * gl).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(lx, ly, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.arc(lx, ly, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Three gentle drifting origami paper boats on the watercolor bay
    for (let i = 0; i < 3; i++) {
      const bx = w * (0.24 + i * 0.27) + Math.sin(t * 0.7 + i * 2) * 14;
      const by = h * (0.68 + (i % 2) * 0.12) + Math.cos(t * 1.6 + i) * 3;
      ctx.save();
      ctx.translate(bx, by);
      ctx.fillStyle = i === 1 ? '#f5e3da' : '#faf4e8';
      ctx.strokeStyle = 'rgba(54, 42, 32, 0.55)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-14, 0); ctx.lineTo(-9, 6); ctx.lineTo(9, 6); ctx.lineTo(14, 0);
      ctx.lineTo(6, 1); ctx.lineTo(0, -11); ctx.lineTo(-6, 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Sculpted crimson wax seal badge in upper-right corner (clear of top-left edition badge!)
    ctx.fillStyle = '#b4523a';
    ctx.beginPath();
    ctx.arc(w - 30, 30, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 232, 208, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(w - 30, 30, 8.5, 0, Math.PI * 2);
    ctx.stroke();

    // Kinetic fluttering origami butterfly gliding gently above the Ravello terrace!
    const bfx = cx + Math.sin(t * 1.1) * 44;
    const bfy = h * 0.22 + Math.cos(t * 1.9) * 8;
    const bFlap = 0.35 + 0.65 * Math.abs(Math.sin(t * 6.5));
    ctx.save();
    ctx.translate(bfx, bfy);
    ctx.rotate(Math.cos(t * 1.1) * 0.28);
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.scale(dir * bFlap, 1);
      ctx.fillStyle = dir < 0 ? '#c8664b' : '#32547a';
      ctx.beginPath();
      ctx.moveTo(0, -2); ctx.lineTo(11, -9); ctx.lineTo(13, 0); ctx.lineTo(3, 2);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#faf3e4';
      ctx.beginPath();
      ctx.moveTo(0, 1); ctx.lineTo(9, 2); ctx.lineTo(7, 9); ctx.lineTo(1, 7);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  drawVerso(ctx, w, h, t) {
    // 100% original sunlit Victorian botanical conservatory window behind a translucent rag broadsheet!
    const win = ctx.createRadialGradient(w * 0.5, h * 0.45, 16, w * 0.5, h * 0.5, w * 0.72);
    win.addColorStop(0, '#fff4cf');
    win.addColorStop(0.38, '#e8c987');
    win.addColorStop(0.72, '#4c7163');
    win.addColorStop(1, '#152722');
    ctx.fillStyle = win;
    ctx.fillRect(0, 0, w, h);

    // Subtle arched conservatory window mullions in background
    ctx.strokeStyle = 'rgba(18, 36, 30, 0.25)';
    ctx.lineWidth = 1.5;
    for (let gx = w * 0.16; gx < w; gx += w * 0.22) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
    }

    // Backlight breathing cycle gently demonstrating both half-arches locking together!
    const backlight = 0.5 + 0.5 * Math.sin(t * 1.15);

    const cx = w * 0.5;
    const sh = h * 0.82;
    const sw = sh * 0.74;
    const sx = cx - sw * 0.5;
    const sy = (h - sh) * 0.5 - backlight * 4;

    // Archival rag paper broadsheet
    ctx.fillStyle = '#f2ede2';
    ctx.fillRect(sx, sy, sw, sh);

    // Deep botanical pine engraving window
    const ax = sx + 8;
    const ay = sy + 12;
    const aw = sw - 16;
    const ah = sh * 0.72;
    const plate = ctx.createLinearGradient(0, ay, 0, ay + ah);
    plate.addColorStop(0, '#1c352f');
    plate.addColorStop(0.55, '#4c7063');
    plate.addColorStop(1, '#f3d89c');
    ctx.fillStyle = plate;
    ctx.fillRect(ax, ay, aw, ah);

    const archR = aw * 0.4;
    const springY = ay + ah * 0.44;
    const floorY = ay + ah * 0.88;

    // Left engraved half-arch (Front — always crisp)
    ctx.strokeStyle = 'rgba(255, 244, 212, 0.76)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx - archR, floorY);
    ctx.lineTo(cx - archR, springY);
    ctx.arc(cx, springY, archR, Math.PI, Math.PI * 1.5);
    ctx.stroke();

    // Right mirrored half-arch (Back — illuminating magically through the sunlit paper!)
    ctx.save();
    ctx.globalAlpha = 0.14 + backlight * 0.84;
    ctx.strokeStyle = 'rgba(255, 244, 212, 0.85)';
    ctx.beginPath();
    ctx.arc(cx, springY, archR, Math.PI * 1.5, Math.PI * 2);
    ctx.lineTo(cx + archR, floorY);
    ctx.stroke();
    ctx.restore();

    // Stone conservatory floor
    ctx.fillStyle = '#14231e';
    ctx.fillRect(ax, floorY, aw, ay + ah - floorY);

    // Front silhouette (Kenji left)
    ctx.fillStyle = '#14221e';
    ctx.beginPath(); ctx.arc(ax + aw * 0.36, ay + ah * 0.62, 5.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(ax + aw * 0.33, ay + ah * 0.67, 8.5, ah * 0.22);
    ctx.strokeStyle = '#14221e';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(ax + aw * 0.38, ay + ah * 0.7); ctx.lineTo(cx - 2, ay + ah * 0.69); ctx.stroke();

    // Back mirrored silhouette (Freya right — blooming through backlit paper!)
    ctx.save();
    ctx.globalAlpha = 0.12 + backlight * 0.86;
    ctx.fillStyle = '#182521';
    ctx.beginPath(); ctx.arc(ax + aw * 0.64, ay + ah * 0.63, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(ax + aw * 0.64, ay + ah * 0.68);
    ctx.lineTo(ax + aw * 0.71, ay + ah * 0.86);
    ctx.lineTo(ax + aw * 0.57, ay + ah * 0.86);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#182521';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(ax + aw * 0.62, ay + ah * 0.7); ctx.lineTo(cx + 2, ay + ah * 0.69); ctx.stroke();

    // Golden sunlit halo where their hands join under the completed arch!
    const fg = ctx.createRadialGradient(cx, ay + ah * 0.69, 1, cx, ay + ah * 0.69, 15);
    fg.addColorStop(0, 'rgba(255, 254, 244, 0.96)');
    fg.addColorStop(1, 'rgba(244, 212, 136, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.arc(cx, ay + ah * 0.69, 15, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Broadsheet footer columns
    ctx.fillStyle = 'rgba(26, 44, 38, 0.34)';
    ctx.fillRect(ax, ay + ah + 7, aw * 0.44, 3);
    ctx.fillRect(ax, ay + ah + 13, aw * 0.32, 2);
    ctx.fillRect(ax + aw * 0.54, ay + ah + 7, aw * 0.46, 2);
    ctx.fillRect(ax + aw * 0.54, ay + ah + 12, aw * 0.38, 2);
  }

  drawFable(ctx, w, h, t) {
    // Sculpted midnight-violet shadowbox frame breathing gently into warm honey backlight!
    const warmth = 0.5 + 0.5 * Math.sin(t * 0.9);
    const pad = 16;
    const bx = pad;
    const by = pad;
    const bw = w - pad * 2;
    const bh = h - pad * 2;

    // Outer walnut-midnight casing
    ctx.fillStyle = '#0c0818';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.beginPath();
    ctx.rect(bx, by, bw, bh);
    ctx.clip();

    // Layer 0: Enchanted violet -> candlelit honey LED diffuser
    const sky = ctx.createLinearGradient(0, by, 0, by + bh);
    sky.addColorStop(0, warmth > 0.5 ? '#26183b' : '#161134');
    sky.addColorStop(0.55, warmth > 0.5 ? '#8e4d60' : '#3a2c68');
    sky.addColorStop(1, warmth > 0.5 ? '#f7b97c' : '#b2a2d4');
    ctx.fillStyle = sky;
    ctx.fillRect(bx, by, bw, bh);

    const lamp = ctx.createRadialGradient(w * 0.5, h * 0.46, 8, w * 0.5, h * 0.5, bw * 0.65);
    lamp.addColorStop(0, `rgba(255, 240, 198, ${(0.58 + warmth * 0.32).toFixed(2)})`);
    lamp.addColorStop(0.5, `rgba(246, 186, 120, ${(0.18 + warmth * 0.28).toFixed(2)})`);
    lamp.addColorStop(1, 'rgba(18, 12, 34, 0)');
    ctx.fillStyle = lamp;
    ctx.fillRect(bx, by, bw, bh);

    // Crescent moon & twinkling cut stars
    ctx.fillStyle = '#fff9ec';
    ctx.beginPath();
    ctx.arc(bx + bw * 0.18, by + bh * 0.22, 11, 0.45, Math.PI * 2 - 0.45);
    ctx.quadraticCurveTo(bx + bw * 0.16, by + bh * 0.22, bx + bw * 0.18 + Math.cos(0.45) * 11, by + bh * 0.22 + Math.sin(0.45) * 11);
    ctx.closePath();
    ctx.fill();

    // Layer 1: Pale lavender-peach far alpine ridge
    const sway = Math.sin(t * 0.7) * 5;
    ctx.shadowColor = 'rgba(10, 6, 24, 0.36)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = -3;
    ctx.fillStyle = warmth > 0.5 ? '#c68a7a' : '#806ea8';
    ctx.beginPath();
    ctx.moveTo(bx - 10, by + bh + 10);
    ctx.lineTo(bx - 10, by + bh * 0.62);
    ctx.quadraticCurveTo(bx + bw * 0.25 + sway * 0.4, by + bh * 0.42, bx + bw * 0.5 + sway * 0.4, by + bh * 0.56);
    ctx.quadraticCurveTo(bx + bw * 0.78 + sway * 0.4, by + bh * 0.4, bx + bw + 10, by + bh * 0.6);
    ctx.lineTo(bx + bw + 10, by + bh + 10);
    ctx.closePath();
    ctx.fill();

    // Layer 2: Rising 3D Pop-Up Papercut Storybook Castle silhouette in the luminous center!
    const cx = w * 0.5 + sway * 0.7;
    const baseY = by + bh * 0.74;
    ctx.fillStyle = '#fbf5ea';
    ctx.beginPath();
    // Main fortress & twin towers
    ctx.rect(cx - 46, baseY - 38, 92, 38);
    ctx.rect(cx - 28, baseY - 62, 18, 62);
    ctx.rect(cx + 10, baseY - 62, 18, 62);
    ctx.rect(cx - 11, baseY - 78, 22, 78);
    // Pointed storybook roofs
    ctx.moveTo(cx - 32, baseY - 62); ctx.lineTo(cx - 19, baseY - 92); ctx.lineTo(cx - 6, baseY - 62);
    ctx.moveTo(cx + 6, baseY - 62); ctx.lineTo(cx + 19, baseY - 92); ctx.lineTo(cx + 32, baseY - 62);
    ctx.moveTo(cx - 15, baseY - 78); ctx.lineTo(cx, baseY - 118); ctx.lineTo(cx + 15, baseY - 78);
    ctx.closePath();
    ctx.fill();

    // Glowing arched castle window & doorway
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(cx, baseY - 56, 4.5, Math.PI, 0);
    ctx.lineTo(cx + 4.5, baseY - 42);
    ctx.lineTo(cx - 4.5, baseY - 42);
    ctx.closePath();
    ctx.fill();

    // Layer 3: Mid violet-plum pine ridge
    ctx.shadowColor = 'rgba(8, 4, 20, 0.5)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = -4;
    ctx.fillStyle = warmth > 0.5 ? '#583244' : '#3d2c64';
    ctx.beginPath();
    ctx.moveTo(bx - 10, by + bh + 10);
    ctx.lineTo(bx - 10, by + bh * 0.72);
    ctx.quadraticCurveTo(bx + bw * 0.22 + sway, by + bh * 0.62, bx + bw * 0.5 + sway, by + bh * 0.76);
    ctx.quadraticCurveTo(bx + bw * 0.8 + sway, by + bh * 0.62, bx + bw + 10, by + bh * 0.72);
    ctx.lineTo(bx + bw + 10, by + bh + 10);
    ctx.closePath();
    ctx.fill();

    // Layer 4: Miniature backlit die-cut storybook cottages & turrets nestled along the terraced hills!
    ctx.shadowColor = 'transparent';
    const minis = [
      [0.2, 0.72, 'cottage'],
      [0.8, 0.72, 'turret']
    ];
    for (const [u, v, kind] of minis) {
      const mx = bx + bw * u + sway;
      const my = by + bh * v;
      const cg = ctx.createRadialGradient(mx, my - 10, 2, mx, my - 10, 22);
      cg.addColorStop(0, 'rgba(255, 224, 146, 0.62)');
      cg.addColorStop(1, 'rgba(255, 224, 146, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(mx, my - 10, 22, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#fff8ea';
      if (kind === 'cottage') {
        ctx.fillRect(mx - 9, my - 12, 18, 12);
        ctx.beginPath(); ctx.moveTo(mx - 12, my - 12); ctx.lineTo(mx, my - 22); ctx.lineTo(mx + 12, my - 12); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#f3c66c';
        ctx.fillRect(mx - 2.5, my - 7, 5, 7);
      } else {
        ctx.fillRect(mx - 6, my - 18, 12, 18);
        ctx.beginPath(); ctx.moveTo(mx - 8, my - 18); ctx.lineTo(mx, my - 29); ctx.lineTo(mx + 8, my - 18); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#f3c66c';
        ctx.fillRect(mx - 2, my - 13, 4, 6);
      }
    }

    // Layer 5: Deep foreground framing hill
    ctx.fillStyle = '#1b112c';
    ctx.beginPath();
    ctx.moveTo(bx - 10, by + bh + 10);
    ctx.lineTo(bx - 10, by + bh * 0.84);
    ctx.quadraticCurveTo(bx + bw * 0.5 + sway * 1.3, by + bh * 0.94, bx + bw + 10, by + bh * 0.83);
    ctx.lineTo(bx + bw + 10, by + bh + 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Recessed matte bezel gold hairline & corner ticks
    ctx.strokeStyle = 'rgba(232, 194, 114, 0.48)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
  }

  drawSolemnly(ctx, w, h, t) {
    // Enchanted Great Hall night sky & oak table desk behind a folded Marauder's Map!
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#0a0c18');
    bg.addColorStop(0.32, '#1c1824');
    bg.addColorStop(1, '#120c0a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Floating golden Great Hall taper candles bobbing gently near the enchanted ceiling
    for (let i = 0; i < 9; i++) {
      const cx = w * (0.09 + i * 0.102);
      const cy = h * (0.1 + (i % 3) * 0.045) + Math.sin(t * 1.6 + i * 1.4) * 3;
      const fl = 0.85 + 0.15 * Math.sin(t * 7 + i);
      const g = ctx.createRadialGradient(cx, cy - 8, 1, cx, cy - 8, 16 * fl);
      g.addColorStop(0, 'rgba(255, 246, 204, 0.9)');
      g.addColorStop(1, 'rgba(255, 198, 102, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy - 8, 16 * fl, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#efe5cf';
      ctx.fillRect(cx - 1.6, cy - 4, 3.2, 15);
      ctx.fillStyle = '#fff9df';
      ctx.beginPath(); ctx.ellipse(cx, cy - 7, 1.8, 3.6 * fl, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Folded Antique Marauder's Map parchment sheet
    const px = w * 0.09;
    const py = h * 0.27;
    const pw = w * 0.82;
    const ph = h * 0.65;
    const pg = ctx.createRadialGradient(w * 0.5, py + ph * 0.45, 14, w * 0.5, py + ph * 0.5, pw * 0.68);
    pg.addColorStop(0, '#f2e5c8');
    pg.addColorStop(0.65, '#e2cea6');
    pg.addColorStop(1, '#c6ab7a');
    ctx.fillStyle = pg;
    ctx.fillRect(px, py, pw, ph);

    // Vertical accordion fold creases
    for (const f of [0.25, 0.5, 0.75]) {
      const fx = px + pw * f;
      ctx.fillStyle = 'rgba(68, 42, 20, 0.12)';
      ctx.fillRect(fx - 2, py, 3, ph);
    }

    // Inked corridor lines & inner frame
    ctx.strokeStyle = 'rgba(84, 48, 24, 0.36)';
    ctx.lineWidth = 1;
    ctx.strokeRect(px + 6, py + 6, pw - 12, ph - 12);
    ctx.strokeStyle = 'rgba(84, 48, 24, 0.24)';
    ctx.strokeRect(px + 18, py + ph * 0.42, pw - 36, ph * 0.22);

    // Sacred Deathly Hallows watermark centered on parchment
    const hcx = w * 0.5;
    const hcy = py + ph * 0.52;
    const hr = Math.min(pw, ph) * 0.19;
    ctx.strokeStyle = 'rgba(116, 36, 42, 0.52)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(hcx, hcy - hr);
    ctx.lineTo(hcx + hr, hcy + hr * 0.74);
    ctx.lineTo(hcx - hr, hcy + hr * 0.74);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(hcx, hcy + hr * 0.16, hr * 0.58, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(hcx, hcy - hr);
    ctx.lineTo(hcx, hcy + hr * 0.74);
    ctx.stroke();

    // Animated strolling Marauder's Map ink footsteps from left & right toward center!
    const prog = (t * 0.28) % 1;
    for (let i = 0; i < 4; i++) {
      const p = (prog - i * 0.08 + 1) % 1;
      const al = Math.max(0.15, 0.85 - i * 0.2);
      const lx = px + 26 + p * (pw * 0.35);
      const rx = px + pw - 26 - p * (pw * 0.35);
      const fy = py + ph * 0.53 + (i % 2 === 0 ? -3 : 3);
      ctx.fillStyle = `rgba(32, 68, 48, ${al.toFixed(2)})`;
      ctx.beginPath(); ctx.ellipse(lx, fy, 3.2, 1.7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(118, 26, 36, ${al.toFixed(2)})`;
      ctx.beginPath(); ctx.ellipse(rx, fy, 3.2, 1.7, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Darting miniature Golden Snitch zipping across the upper rafters!
    const sx = w * 0.5 + Math.sin(t * 1.9) * (w * 0.32);
    const sy = h * 0.2 + Math.cos(t * 2.8) * 11;
    const flap = Math.sin(t * 32) * 5;
    ctx.strokeStyle = 'rgba(255, 246, 214, 0.82)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(sx - 12, sy - 3 + flap); ctx.lineTo(sx - 3, sy);
    ctx.moveTo(sx + 12, sy - 3 + flap); ctx.lineTo(sx + 3, sy);
    ctx.stroke();
    ctx.fillStyle = '#f5cb62';
    ctx.beginPath(); ctx.arc(sx, sy, 3.4, 0, Math.PI * 2); ctx.fill();
  }
}

/* ---------- Catalogue UI Rendering & Interaction ---------- */

let stage = null;

function renderFilters() {
  const host = document.getElementById('filter-bar');
  const categories = ['All', ...new Set(EDITIONS.map((e) => e.category))];
  host.innerHTML = categories.map((cat) => {
    const count = cat === 'All'
      ? EDITIONS.length
      : EDITIONS.filter((e) => e.category === cat).length;
    const pressed = cat === activeCategory;
    return `
      <button type="button" class="filter-btn" data-cat="${cat}" aria-pressed="${pressed}">
        <span>${cat}</span>
        <span class="filter-count">${count}</span>
      </button>`;
  }).join('');

  host.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat;
      filtered = activeCategory === 'All'
        ? [...EDITIONS]
        : EDITIONS.filter((e) => e.category === activeCategory);
      if (!filtered.some((e) => e.id === activeId) && filtered.length) {
        activeId = filtered[0].id;
      }
      renderFilters();
      renderLedger();
      syncSpecimen();
    });
  });
}

function renderLedger() {
  const host = document.getElementById('edition-ledger');
  if (!filtered.length) {
    host.innerHTML = '<div class="ledger-empty">No editions in this medium yet.</div>';
    return;
  }

  host.innerHTML = filtered.map((ed) => `
    <a class="ledger-row${ed.id === activeId ? ' active' : ''}" href="${ed.href}" data-id="${ed.id}">
      <span class="row-no">${ed.no}</span>
      <div class="row-main">
        <div class="row-title-line">
          <span class="row-title">${ed.title}</span>
          <span class="row-couple">${ed.couple}</span>
        </div>
        <p class="row-brief">${ed.brief}</p>
      </div>
      <div class="row-meta">
        <span class="row-medium">${ed.category}</span>
        <span class="row-artifact">${ed.medium}</span>
      </div>
      <span class="row-arrow" aria-hidden="true">→</span>
    </a>
  `).join('');

  host.querySelectorAll('.ledger-row').forEach((row) => {
    const select = () => {
      if (activeId === row.dataset.id) return;
      activeId = row.dataset.id;
      host.querySelectorAll('.ledger-row').forEach((r) => {
        r.classList.toggle('active', r.dataset.id === activeId);
      });
      syncSpecimen();
    };
    row.addEventListener('mouseenter', select);
    row.addEventListener('focus', select);
  });
}

function syncSpecimen() {
  const ed = EDITIONS.find((e) => e.id === activeId) || EDITIONS[0];
  if (!ed) return;

  document.getElementById('sp-tag').textContent = `No. ${ed.no} · ${ed.category}`;
  document.getElementById('sp-title').textContent = ed.title;
  document.getElementById('sp-couple').textContent = ed.couple;
  document.getElementById('sp-desc').textContent = ed.desc;
  document.getElementById('sp-medium').textContent = ed.medium;
  document.getElementById('sp-gesture').textContent = ed.gesture;
  document.getElementById('sp-artifact').textContent = ed.artifact;

  const cta = document.getElementById('sp-cta');
  cta.href = ed.href;
  document.getElementById('sp-cta-label').textContent = ed.cta;

  stage?.setEdition(ed.id);
}

function bindKeyboard() {
  window.addEventListener('keydown', (e) => {
    if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
    if (!filtered.length) return;
    const idx = Math.max(0, filtered.findIndex((ed) => ed.id === activeId));

    if (e.key === 'ArrowDown' || e.key === 'j') {
      e.preventDefault();
      activeId = filtered[(idx + 1) % filtered.length].id;
      renderLedger();
      syncSpecimen();
    } else if (e.key === 'ArrowUp' || e.key === 'k') {
      e.preventDefault();
      activeId = filtered[(idx - 1 + filtered.length) % filtered.length].id;
      renderLedger();
      syncSpecimen();
    } else if (e.key === 'Enter' && document.activeElement === document.body) {
      const ed = filtered[idx];
      if (ed) location.href = ed.href;
    }
  });
}

function init() {
  const firstNo = EDITIONS[0]?.no || '01';
  const lastNo = EDITIONS[EDITIONS.length - 1]?.no || '01';
  document.getElementById('edition-range').innerHTML =
    `Catalogue · <strong>${firstNo} — ${lastNo}</strong>`;
  document.getElementById('foot-count').textContent =
    `${EDITIONS.length} live ${EDITIONS.length === 1 ? 'edition' : 'editions'}`;

  stage = new SpecimenStage(document.getElementById('specimen-canvas'));
  renderFilters();
  renderLedger();
  syncSpecimen();
  bindKeyboard();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
