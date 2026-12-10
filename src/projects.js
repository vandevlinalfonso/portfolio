import '@fontsource/space-grotesk/300.css';
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/700.css';
import './styles/base.css';
import './theme/index.js';

import Cursor from './ui/Cursor.js';

const WORKS = [
  {
    href: './range/',
    title: 'Range',
    desc: 'Playable exercises built on real simulations: the rules are physics you have to discover. No. 01: Resonance, a vault that opens only when a singing steel plate draws each of seven keys in sand.',
    tags: ['Games', 'GPGPU sand', 'Plate physics', 'Procedural audio'],
    year: '2026',
    status: 'New',
    peek: { gradient: 'radial-gradient(circle at 50% 55%, #1b1e23, #0a0a0b 72%)', label: '◇ ∿ ◇', color: 'var(--accent)' }
  },
  {
    href: './visions/',
    title: 'Visions',
    desc: 'Three photomanipulation plates hung in a dark volume. Scroll dollies the camera through the surface of each image.',
    tags: ['WebGL', 'Depth shader', 'Scroll rig'],
    year: '2026',
    status: 'Live',
    peek: { image: './visions/1.jpeg' }
  },
  {
    href: './vows/',
    title: 'Vows',
    desc: 'A collection of interactive wedding invitations: each couple gets a different concept. No. 01: a continuous film opened by a red thread. No. 02: an explorable apartment where every object holds a memory. No. 03: a wind-up heirloom music box where guests punch chimes onto their song. No. 04: a fullscreen amber-lit darkroom with liquid developer physics and a brass magnifying glass. No. 05: an unfolding linen puzzle-letter with Matteo and Sofia perspectives that opens into a 3D pop-up terrace and living coastal atlas. No. 06: a five-plate two-sided backlit botanical folio where peeling the curling corner flips Recto and Verso and lifting each sheet to morning light fuses their portraits, story, and 35mm pre-wedding contact sheet before opening into a backlit studio light table. No. 07: a fullscreen 3D papercut lightbox and pop-up storybook film where folding away fairy-tale props warms the light to reveal her unexpected prince and builds a backlit pop-up storybook kingdom of guest keepsakes beside Lake Geneva. No. 08: a Harry Potter wedding spellbook featuring an awakening Marauder’s Map, a Polyjuice Potion switcher and transforming Room of Requirement that reshapes every visit between Theo’s and Bea’s sides of the story, a Forbidden Forest silver Deluminator & Silver Stag Patronus, a swirling 35mm Pensieve with Invisibility Cloak lens, a talking Sorting Hat, seven hidden Horcruxes, a catchable Golden Snitch, and live strolling guest footsteps across the Great Hall.',
    tags: ['Interaction design', 'Canvas & fluid sim', 'Procedural audio', 'Config template'],
    year: '2026',
    status: 'Live',
    peek: { gradient: 'linear-gradient(135deg, #f7ece4, #efc8c4 55%, #d9a05b)', label: 'L ♥ S', color: '#7a3b3b' }
  },
  {
    href: './lab/',
    title: 'Lab',
    desc: 'Experimental UI playground: two hundred thousand embers, a fluid ink simulation, a kinetic type wall. Bring a cursor.',
    tags: ['GPGPU', 'Fluid sim', 'Kinetic type'],
    year: '2026',
    status: 'Growing',
    peek: { gradient: 'radial-gradient(circle at 30% 60%, #2b0d0a, #0a0a0b 70%)', label: '✦ ✦ ✦', color: 'var(--accent)' }
  }
];

function buildWorks() {
  const host = document.getElementById('works');
  const peek = document.getElementById('peek');

  WORKS.forEach((w, i) => {
    const a = document.createElement('a');
    a.className = 'work';
    a.href = w.href;
    a.dataset.index = i;
    a.innerHTML = `
      <span class="w-no">0${i + 1}</span>
      <span class="w-main">
        <span class="w-title">${w.title}</span>
        <span class="w-desc" style="display:block">${w.desc}</span>
        <span class="w-tags">${w.tags.map((t) => `<span>${t}</span>`).join('')}</span>
      </span>
      <span class="w-side">
        <span>${w.year}</span>
        <span class="w-status ${['Live', 'New'].includes(w.status) ? '' : 'dim'}">${w.status}</span>
      </span>
    `;
    host.appendChild(a);

    const pane = document.createElement('div');
    pane.className = 'peek-pane';
    if (w.peek.image) {
      pane.style.backgroundImage = `url(${w.peek.image})`;
    } else {
      pane.style.background = w.peek.gradient;
      pane.innerHTML = `<span style="color:${w.peek.color}">${w.peek.label}</span>`;
    }
    peek.appendChild(pane);

    a.addEventListener('mouseenter', () => {
      peek.classList.add('on');
      [...peek.children].forEach((p, j) => p.classList.toggle('show', j === i));
    });
    a.addEventListener('mouseleave', () => peek.classList.remove('on'));

    // Staggered entrance
    setTimeout(() => a.classList.add('in'), 150 + i * 120);
  });

  let px = 0, py = 0, tx = 0, ty = 0;
  window.addEventListener('mousemove', (e) => { tx = e.clientX; ty = e.clientY; }, { passive: true });
  (function follow() {
    px += (tx - px) * 0.12;
    py += (ty - py) * 0.12;
    peek.style.left = `${px + 28}px`;
    peek.style.top = `${py - 100}px`;
    requestAnimationFrame(follow);
  })();
}

function init() {
  new Cursor();
  buildWorks();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
