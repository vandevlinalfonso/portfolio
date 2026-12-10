/**
 * FableWorld — True 3D Cinematic Pop-Up Storybook & Papercut Lightbox Engine (Three.js)
 *
 * Flies continuously along a 3D Z-corridor (progress 0.0 → 6.0) straight THROUGH
 * handcrafted cotton-cardstock papercut prosceniums, floor-hinged 3D pop-up dioramas,
 * volumetric GLSL backlit LED diffuser skies, a tipping 3D cardboard knight, parting
 * thorny forest wings, an unfolding Lake Geneva crown, a dedicated 3D 35mm portrait
 * pavilion, and a starlit Wishing Sky suspended with glowing guest keepsakes.
 */
import * as THREE from 'three';
import {
  makeStorybookFloorTex,
  makeProsceniumArchTex,
  makeAlpineRidgeTex,
  makeCloudTex,
  makeCastleLayerTex,
  makeCamilleBalconyTex,
  makeCardboardKnightTex,
  makeArthurBicycleTex,
  makeThornyWingTex,
  makeStairwellFrameTex,
  makeStairwellCoupleTex,
  makeCrownHalfTex,
  makeLakeArchesTex,
  makePhotoStandeeTex,
  makeKeepsakeArchTex,
  makeCharmTex
} from './textures.js';

const FLOOR_Y = -3.4;
const SCENE_SPACING = 32;
const CAM_Z_START = 14;
const MAX_PROGRESS = 6.0;

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/** Elastic gentle paper-spring pop-up curve */
function springPop(t) {
  const x = clamp(t, 0, 1);
  if (x === 0 || x === 1) return x;
  return 1 - Math.pow(2, -9 * x) * Math.cos(x * Math.PI * 1.65);
}

/** Create a crisp 3D papercut plane anchored at its bottom edge so rotation.x hinges directly on the floor! */
function makeHingedPlane(tex, width, height, {
  alphaTest = 0.06,
  transparent = true,
  depthWrite = true,
  opacity = 1
} = {}) {
  const group = new THREE.Group();
  const geo = new THREE.PlaneGeometry(width, height);
  // Shift geometry up by height/2 so local y=0 is the exact bottom paper crease hinge!
  geo.translate(0, height * 0.5, 0);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent,
    alphaTest,
    depthWrite,
    opacity,
    side: THREE.DoubleSide
  });
  const mesh = new THREE.Mesh(geo, mat);
  group.add(mesh);
  return { group, mesh, mat };
}

/** Create an additive volumetric backlit glow halo behind a papercut prop */
function makeGlowSprite(hexColor, size = 10, opacity = 0.45) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 6, 128, 128, 124);
  g.addColorStop(0, 'rgba(255, 250, 232, 1)');
  g.addColorStop(0.35, 'rgba(255, 224, 152, 0.55)');
  g.addColorStop(1, 'rgba(255, 200, 120, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    color: new THREE.Color(hexColor),
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
  return mesh;
}

/** Custom GLSL Backlit LED Lightbox Sky Wall with smooth mood color blending & soft god-rays */
function createLightboxBackdrop() {
  const uniforms = {
    uTime: { value: 0 },
    uTop: { value: new THREE.Color('#130d2a') },
    uMid: { value: new THREE.Color('#342566') },
    uHorizon: { value: new THREE.Color('#b6a8dc') },
    uLamp: { value: new THREE.Color('#efe8ff') },
    uMoonAlpha: { value: 1.0 }
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    depthWrite: false,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform vec3 uTop;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uLamp;
      uniform float uMoonAlpha;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      void main() {
        vec2 uv = vUv;
        // Rich backlit vertical sky gradient
        vec3 col = mix(uHorizon, uMid, smoothstep(0.08, 0.56, uv.y));
        col = mix(col, uTop, smoothstep(0.52, 0.96, uv.y));

        // Central LED diffuser bloom & soft storybook god-rays
        vec2 center = vec2(0.5, 0.42);
        vec2 delta = uv - center;
        float dist = length(delta * vec2(1.0, 1.25));
        float lampGlow = exp(-dist * 2.45) * 0.78;

        float angle = atan(delta.y, delta.x);
        float rays = 0.5 + 0.5 * sin(angle * 10.0 + uTime * 0.18) * cos(angle * 6.0 - uTime * 0.12);
        float rayMask = exp(-dist * 1.9) * smoothstep(0.05, 0.4, dist) * 0.12 * rays;

        col += uLamp * (lampGlow + rayMask);

        // Luminous glowing moon halo high on upper-left sky
        vec2 moonPos = vec2(0.26, 0.75);
        float md = length((uv - moonPos) * vec2(1.55, 1.0));
        float moonHalo = exp(-md * 7.5) * 0.42 * uMoonAlpha;
        float moonDisc = smoothstep(0.044, 0.039, md) * (1.0 - smoothstep(0.039, 0.034, length((uv - (moonPos + vec2(0.015, 0.008))) * vec2(1.55, 1.0))));
        col += vec3(1.0, 0.97, 0.90) * (moonHalo + moonDisc * 0.85 * uMoonAlpha);

        // Subtle frosted-paper pinhole twinkle stars in upper half
        vec2 grid = floor(uv * vec2(84.0, 48.0));
        vec2 f = fract(uv * vec2(84.0, 48.0)) - 0.5;
        float h = hash(grid);
        if (h > 0.972 && uv.y > 0.45) {
          float tw = 0.45 + 0.55 * sin(uTime * (1.8 + h * 4.0) + h * 40.0);
          float star = smoothstep(0.16, 0.02, length(f)) * tw * smoothstep(0.45, 0.72, uv.y);
          col += vec3(1.0, 0.96, 0.86) * star * 0.85;
        }

        // Subtle warm paper grain micro-dither
        float grain = (hash(uv * 320.0 + fract(uTime * 0.01)) - 0.5) * 0.018;
        col += grain;

        gl_FragColor = vec4(col, 1.0);
      }
    `
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(140, 82), mat);
  return { mesh, uniforms };
}

/** Palette keyframes smoothly interpolated along progress 0 → 6 */
const MOODS = [
  // 0.0 Prologue — Enchanted midnight violet
  { at: 0.0, top: '#110b26', mid: '#322464', hor: '#afa0db', lamp: '#ece5ff', fog: '#1a1238', moon: 1.0, warmth: 0.05 },
  // 1.15 Castle — Moonlit lavender silver
  { at: 1.25, top: '#140d2d', mid: '#3b2b74', hor: '#c4b8ea', lamp: '#f5f0ff', fog: '#201644', moon: 1.0, warmth: 0.1 },
  // 1.78 Knight still standing — Cool violet before the twist!
  { at: 1.78, top: '#160f30', mid: '#3d2c72', hor: '#b8a8df', lamp: '#efe6ff', fog: '#201642', moon: 0.9, warmth: 0.12 },
  // 2.08 KNIGHT COLLAPSES -> RADIANT CANDLELIT HONEY-APRICOT SURGE!!
  { at: 2.12, top: '#2c172b', mid: '#a85854', hor: '#f6b876', lamp: '#fff1c4', fog: '#3a202c', moon: 0.25, warmth: 0.95 },
  // 2.62 Approaching storm thorns — Dramatic stormy dusk
  { at: 2.62, top: '#14132b', mid: '#2f3258', hor: '#7a6f92', lamp: '#ffd48c', fog: '#18182e', moon: 0.4, warmth: 0.35 },
  // 3.05 Fifth-floor stairwell revealed — Cozy amber lantern warmth!
  { at: 3.05, top: '#241628', mid: '#8e4c4a', hor: '#f2b16e', lamp: '#ffefc2', fog: '#321d26', moon: 0.15, warmth: 0.96 },
  // 3.95 Lake Geneva Crown & Arches — Golden rose twilight
  { at: 4.0, top: '#221432', mid: '#8f4c64', hor: '#f4b47c', lamp: '#fff2cc', fog: '#2c1934', moon: 0.72, warmth: 0.92 },
  // 5.0 35mm Pre-Wedding Portrait Pavilion — Warm champagne dusk
  { at: 5.0, top: '#1f132d', mid: '#7d465a', hor: '#e9ab7a', lamp: '#ffefca', fog: '#28182e', moon: 0.65, warmth: 0.88 },
  // 6.0 Illuminated Wishing Sky — Starlit velvet twilight & honey glow
  { at: 6.0, top: '#150e28', mid: '#4e2f56', hor: '#df9c70', lamp: '#ffe9b2', fog: '#1d122c', moon: 0.95, warmth: 0.86 }
];

const _cA = new THREE.Color();
const _cB = new THREE.Color();

function sampleMood(progress) {
  const p = clamp(progress, 0, MAX_PROGRESS);
  let a = MOODS[0];
  let b = MOODS[MOODS.length - 1];
  for (let i = 0; i < MOODS.length - 1; i++) {
    if (p >= MOODS[i].at && p <= MOODS[i + 1].at) {
      a = MOODS[i];
      b = MOODS[i + 1];
      break;
    }
  }
  const span = Math.max(0.0001, b.at - a.at);
  const k = smoothstep(0, 1, (p - a.at) / span);
  const mixHex = (h1, h2) => _cA.set(h1).lerp(_cB.set(h2), k).clone();
  return {
    top: mixHex(a.top, b.top),
    mid: mixHex(a.mid, b.mid),
    hor: mixHex(a.hor, b.hor),
    lamp: mixHex(a.lamp, b.lamp),
    fog: mixHex(a.fog, b.fog),
    moon: lerp(a.moon, b.moon, k),
    warmth: lerp(a.warmth, b.warmth, k)
  };
}

export class FableWorld {
  constructor(canvas, cfg, audio, callbacks = {}) {
    this.canvas = canvas;
    this.cfg = cfg;
    this.audio = audio;
    this.cb = callbacks;

    this.w = window.innerWidth;
    this.h = window.innerHeight;

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(this.w, this.h, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    // Scene & Camera
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2('#1a1238', 0.0175);

    this.camera = new THREE.PerspectiveCamera(46, this.w / Math.max(1, this.h), 0.1, 140);
    this.camera.position.set(0, 0.85, CAM_Z_START);

    // Timeline & playback state
    this.progress = 0;
    this.targetProgress = 0;
    this.autoPlaying = false;
    this.knightForcedDown = false;
    this.activeActIdx = 0;
    this.firedTriggers = { castle: false, knight: false, forest: false, crown: false };

    // Mouse parallax & raycasting
    this.ndc = new THREE.Vector2(0, 0);
    this.px = 0;
    this.py = 0;
    this.raycaster = new THREE.Raycaster();
    this.interactables = [];
    this.hoveredObj = null;
    this.lastChimeId = null;

    // Touch swipe & responsive viewport state
    this.touchY = null;
    this.touchStartX = null;
    this.touchStartY = null;
    this.gallerySwipeConsumed = false;
    this.portraitFactor = 0;
    this.zPullBack = 0;
    this.isPortrait = (this.w / Math.max(1, this.h)) < 0.85;

    // Chapter V 35mm Gallery Carousel
    this.galleryIdx = 0;
    this.galleryTargetIdx = 0;
    this.galleryStandees = [];

    // Chapter VI Pop-Up Storybook Kingdom Keepsakes
    this.charms = [];
    this.charmMeshes = [];
    this.skyGroup = new THREE.Group();
    this.scene.add(this.skyGroup);

    // Preload real 35mm photography (strictly used in Chapter V Gallery & Chapter VI Arch!)
    this.photos = {};
    this.preloadPhotos();

    // Build the entire continuous 3D papercut storybook world!
    this.buildEnvironment();
    this.buildScene0Prologue();
    this.buildScene1Castle();
    this.buildScene2KnightAndArthur();
    this.buildScene3ThornsAndStairwell();
    this.buildScene4CrownAndLake();
    this.buildScene5PhotoPavilion();
    this.buildScene6WishingSkyBase();
    this.applyResponsiveLayout();

    // Bind events
    this.onResize = this.onResize.bind(this);
    this.onWheel = this.onWheel.bind(this);
    this.onPointerMove = this.onPointerMove.bind(this);
    this.onPointerDown = this.onPointerDown.bind(this);
    this.onTouchStart = this.onTouchStart.bind(this);
    this.onTouchMove = this.onTouchMove.bind(this);
    this.onTouchEnd = this.onTouchEnd.bind(this);
    this.onKeyDown = this.onKeyDown.bind(this);
    this.loop = this.loop.bind(this);

    window.addEventListener('resize', this.onResize);
    window.addEventListener('wheel', this.onWheel, { passive: false });
    window.addEventListener('pointermove', this.onPointerMove);
    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('touchstart', this.onTouchStart, { passive: true });
    canvas.addEventListener('touchmove', this.onTouchMove, { passive: false });
    canvas.addEventListener('touchend', this.onTouchEnd, { passive: true });
    window.addEventListener('keydown', this.onKeyDown);

    this.clock = new THREE.Clock();
    this.raf = requestAnimationFrame(this.loop);
  }

  preloadPhotos() {
    const gallery = this.cfg.gallery || [];
    gallery.forEach((item, idx) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        this.refreshPhotoTextures(idx);
      };
      img.src = item.src;
      this.photos[item.src] = img;
    });
  }

  refreshPhotoTextures(specificIdx = null) {
    const gallery = this.cfg.gallery || [];
    this.galleryStandees.forEach((st, i) => {
      if (specificIdx !== null && specificIdx !== i) return;
      const item = gallery[i];
      if (!item) return;
      const oldMap = st.mat.map;
      st.mat.map = makePhotoStandeeTex(this.photos[item.src], item, i, gallery.length);
      st.mat.needsUpdate = true;
      if (oldMap) oldMap.dispose();
    });

    if (this.keepsakeArch) {
      const twilightImg = this.photos['./photos/gallery-twilight.jpg'];
      const oldMap = this.keepsakeArch.mat.map;
      this.keepsakeArch.mat.map = makeKeepsakeArchTex(twilightImg, this.cfg);
      this.keepsakeArch.mat.needsUpdate = true;
      if (oldMap) oldMap.dispose();
    }
  }

  refreshTypographyTextures() {
    // Re-bake text-bearing textures once custom bundled webfonts settle
    this.refreshPhotoTextures(null);
    if (this.knightCard) {
      const old = this.knightCard.mat.map;
      this.knightCard.mat.map = makeCardboardKnightTex();
      this.knightCard.mat.needsUpdate = true;
      if (old) old.dispose();
    }
    if (this.arthurCard) {
      const old = this.arthurCard.mat.map;
      this.arthurCard.mat.map = makeArthurBicycleTex();
      this.arthurCard.mat.needsUpdate = true;
      if (old) old.dispose();
    }
    if (this.stairwellCouple) {
      const old = this.stairwellCouple.mat.map;
      this.stairwellCouple.mat.map = makeStairwellCoupleTex();
      this.stairwellCouple.mat.needsUpdate = true;
      if (old) old.dispose();
    }
    this.rebuildCharmMeshes();
  }

  /* ========================================================================
     WORLD ENVIRONMENT: BACKDROP SHADER, STORYBOOK FLOOR, DUST & RAIN
     ======================================================================== */

  buildEnvironment() {
    // 1. Dynamic GLSL Backlit LED Lightbox Sky Wall
    this.backdrop = createLightboxBackdrop();
    this.backdrop.mesh.position.set(0, 2.5, CAM_Z_START - 44);
    this.scene.add(this.backdrop.mesh);

    // 2. Continuous Folded Cotton-Paper Storybook Floor (single delicate central crease!)
    const floorTex = makeStorybookFloorTex();
    floorTex.wrapS = THREE.ClampToEdgeWrapping;
    floorTex.wrapT = THREE.RepeatWrapping;
    floorTex.repeat.set(1, 28);

    const floorGeo = new THREE.PlaneGeometry(52, 260);
    const floorMat = new THREE.MeshBasicMaterial({
      map: floorTex,
      color: new THREE.Color('#c8bfd8')
    });
    this.floorMesh = new THREE.Mesh(floorGeo, floorMat);
    this.floorMesh.rotation.x = -Math.PI * 0.5;
    this.floorMesh.position.set(0, FLOOR_Y, -104);
    this.scene.add(this.floorMesh);

    // 3. Shimmering Lake Geneva Water Mirror Plane spanning Chapters IV → VI (Z = -115..-215)
    const lakeGeo = new THREE.PlaneGeometry(46, 108);
    const lakeMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#f4c48a'),
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.lakeMirror = new THREE.Mesh(lakeGeo, lakeMat);
    this.lakeMirror.rotation.x = -Math.PI * 0.5;
    this.lakeMirror.position.set(0, FLOOR_Y + 0.04, -166);
    this.scene.add(this.lakeMirror);

    // 4. Floating Golden/Moonlit Paper Dust Motes throughout the entire 3D corridor!
    const moteCount = 520;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 32;
      motePos[i * 3 + 1] = FLOOR_Y + 0.5 + Math.random() * 14;
      motePos[i * 3 + 2] = 16 - Math.random() * 218;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0xffecc2,
      size: 0.16,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.motes = new THREE.Points(moteGeo, moteMat);
    this.scene.add(this.motes);

    // 5. Localized Diagonal Storm Rain Streaks around Chapter III (Z = -74..-94)
    const rainCount = 240;
    const rainPos = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      rainPos[i * 3] = (Math.random() - 0.5) * 26;
      rainPos[i * 3 + 1] = FLOOR_Y + Math.random() * 14;
      rainPos[i * 3 + 2] = -74 - Math.random() * 22;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rainMat = new THREE.PointsMaterial({
      color: 0xc8daf6,
      size: 0.11,
      transparent: true,
      opacity: 0.45,
      depthWrite: false
    });
    this.rain = new THREE.Points(rainGeo, rainMat);
    this.scene.add(this.rain);
  }

  /* ========================================================================
     PROLOGUE (Z = +4.5) — ORNATE STORYBOOK PAPERCUT PROSCENIUM GATE
     ======================================================================== */

  buildScene0Prologue() {
    const z0 = 4.6;
    // Sized cleanly to 16:9 viewport framing so the pointed gothic peak, scrolls & hanging stars are 100% visible!
    const gate = makeHingedPlane(makeProsceniumArchTex(), 18.4, 9.2, { alphaTest: 0.12 });
    gate.group.position.set(0, FLOOR_Y - 0.55, z0);
    this.scene.add(gate.group);
    this.prologueGate = gate.group;

    // Symmetrical drifting paper cloud banks floating softly behind the gate
    this.clouds = [];
    const cloudDefs = [
      [-6.8, 3.6, -2.2, 8.8, 3.2, '#dcd4f2'],
      [6.8, 3.8, -3.4, 9.0, 3.3, '#e6dff8'],
      [-8.5, 4.6, -24.0, 10.6, 3.8, '#ddd6f4'],
      [8.5, 4.9, -26.5, 10.8, 3.9, '#ebe4fc'],
      [-8.2, 4.6, -55.0, 10.4, 3.7, '#f8dfc6'],
      [8.2, 4.8, -58.5, 10.6, 3.8, '#fce6d2']
    ];
    for (const [cx, cy, cz, cw, ch, col] of cloudDefs) {
      const cl = makeHingedPlane(makeCloudTex(col), cw, ch, { alphaTest: 0.05 });
      cl.group.position.set(cx, cy, cz);
      cl.group.userData.baseX = cx;
      cl.group.userData.speed = 0.25 + Math.random() * 0.25;
      this.scene.add(cl.group);
      this.clouds.push(cl.group);
    }

    // Distant twilight ridge framing the gate vista cleanly
    const r0 = makeHingedPlane(makeAlpineRidgeTex({
      baseColor: '#2c2050',
      highlightColor: '#4a3880',
      rimColor: 'rgba(242, 232, 255, 0.44)',
      peaks: [[0, 0.56], [0.22, 0.72], [0.46, 0.28], [0.54, 0.28], [0.78, 0.72], [1, 0.56]]
    }), 32, 9.5);
    r0.group.position.set(0, FLOOR_Y, -9.5);
    this.scene.add(r0.group);
  }

  /* ========================================================================
     CHAPTER I (Z = -25..-35) — 3-PLANE 3D POP-UP CRYSTAL CASTLE + CAMILLE
     ======================================================================== */

  buildScene1Castle() {
    this.popups1 = [];

    // Foreground left lacy stone balcony & silhouette of Camille reading fairy tales!
    const camille = makeHingedPlane(makeCamilleBalconyTex(), 6.8, 7.8);
    camille.group.position.set(-5.1, FLOOR_Y, -25.4);
    this.scene.add(camille.group);
    this.camilleBalcony = camille.group;
    this.popups1.push({ group: camille.group, startAt: 0.52, endAt: 0.94 });

    // Front castle cloud & stone bridge plane
    const cFront = makeHingedPlane(makeCastleLayerTex(2), 10.6, 9.2);
    cFront.group.position.set(1.1, FLOOR_Y, -28.8);
    this.scene.add(cFront.group);
    this.popups1.push({ group: cFront.group, startAt: 0.58, endAt: 0.96 });

    // Mid castle twin keeps & glowing gothic windows
    const cMid = makeHingedPlane(makeCastleLayerTex(1), 10.2, 9.6);
    cMid.group.position.set(1.1, FLOOR_Y, -30.8);
    this.scene.add(cMid.group);
    this.popups1.push({ group: cMid.group, startAt: 0.62, endAt: 1.02 });

    // Rear soaring crystal cathedral spires
    const cBack = makeHingedPlane(makeCastleLayerTex(0), 10.6, 10.2);
    cBack.group.position.set(1.1, FLOOR_Y, -32.8);
    this.scene.add(cBack.group);
    this.popups1.push({ group: cBack.group, startAt: 0.66, endAt: 1.06 });
    this.castleGroups = [cFront.group, cMid.group, cBack.group];

    // Soft backlit moonlight glow behind castle
    const glow = makeGlowSprite('#e8ddff', 17, 0.44);
    glow.position.set(1.1, FLOOR_Y + 6.4, -33.6);
    this.scene.add(glow);

    // Sweeping twilight pine ridge behind castle (smooth curved low valley so ZERO flat bar peeks in Prologue!)
    const ridge1 = makeHingedPlane(makeAlpineRidgeTex({
      baseColor: '#291e4c',
      highlightColor: '#56438c',
      rimColor: 'rgba(242, 232, 255, 0.42)',
      peaks: [[0, 0.72], [0.2, 0.85], [0.5, 0.16], [0.82, 0.84], [1, 0.68]]
    }), 38, 11.5);
    ridge1.group.position.set(0, FLOOR_Y, -36.5);
    this.scene.add(ridge1.group);
  }

  /* ========================================================================
     CHAPTER II (Z = -58..-66) — TIPPING CARDBOARD KNIGHT -> ARTHUR & BICYCLE!
     ======================================================================== */

  buildScene2KnightAndArthur() {
    // 1. HERO PROP: Die-Cut Cardboard Standee of the Knight on a White Stallion!
    this.knightCard = makeHingedPlane(makeCardboardKnightTex(), 7.6, 8.2);
    this.knightCard.group.position.set(0, FLOOR_Y, -58.2);
    this.knightCard.mesh.userData = { kind: 'knight' };
    this.scene.add(this.knightCard.group);
    this.interactables.push(this.knightCard.mesh);

    // 2. REVEALED BEHIND THE KNIGHT: Arthur & his vintage squeaky blue bicycle + warm honey glow!
    this.arthurCard = makeHingedPlane(makeArthurBicycleTex(), 10.6, 7.8);
    this.arthurCard.group.position.set(0, FLOOR_Y, -62.4);
    this.scene.add(this.arthurCard.group);

    this.arthurGlow = makeGlowSprite('#ffd688', 18, 0.0);
    this.arthurGlow.position.set(0, FLOOR_Y + 4.4, -63.4);
    this.scene.add(this.arthurGlow);

    // Warm honey-plum alpine ridge behind Arthur
    const ridge2 = makeHingedPlane(makeAlpineRidgeTex({
      baseColor: '#542c3e',
      highlightColor: '#9c5658',
      rimColor: 'rgba(255, 232, 184, 0.65)',
      peaks: [[0, 0.68], [0.22, 0.82], [0.44, 0.28], [0.64, 0.3], [0.84, 0.78], [1, 0.64]]
    }), 38, 11.2);
    ridge2.group.position.set(0, FLOOR_Y, -68.0);
    this.scene.add(ridge2.group);
  }

  /* ========================================================================
     CHAPTER III (Z = -89..-98) — PARTING THORNY FOREST -> 5TH-FLOOR STAIRWELL
     ======================================================================== */

  buildScene3ThornsAndStairwell() {
    // Two nested parallax layers of thorny fairy-tale forest wings that slide wide apart!
    this.thornWings = [];
    const wingSpecs = [
      { side: -1, fg: true, z: -88.8, w: 11.2, h: 12.6, baseX: -4.2, slide: 8.6 },
      { side: 1, fg: true, z: -88.8, w: 11.2, h: 12.6, baseX: 4.2, slide: 8.6 },
      { side: -1, fg: false, z: -90.4, w: 11.6, h: 12.8, baseX: -4.8, slide: 6.4 },
      { side: 1, fg: false, z: -90.4, w: 11.6, h: 12.8, baseX: 4.8, slide: 6.4 }
    ];
    for (const s of wingSpecs) {
      const wPlane = makeHingedPlane(makeThornyWingTex(s.side, s.fg), s.w, s.h);
      wPlane.group.position.set(s.baseX, FLOOR_Y - 0.5, s.z);
      this.scene.add(wPlane.group);
      this.thornWings.push({ ...s, group: wPlane.group });
    }

    // Foreground arched European limestone stairwell doorway & wrought-iron banister
    this.stairwellFrame = makeHingedPlane(makeStairwellFrameTex(), 11.2, 8.8);
    this.stairwellFrame.group.position.set(0, FLOOR_Y, -93.2);
    this.scene.add(this.stairwellFrame.group);

    // Inner backlit warm stairwell steps with Arthur, Camille & hanging glowing lantern!
    this.stairwellCouple = makeHingedPlane(makeStairwellCoupleTex(), 10.4, 8.8);
    this.stairwellCouple.group.position.set(0, FLOOR_Y, -95.2);
    this.scene.add(this.stairwellCouple.group);

    this.lanternGlow = makeGlowSprite('#ffcf74', 15, 0.58);
    this.lanternGlow.position.set(0, FLOOR_Y + 5.6, -96.0);
    this.scene.add(this.lanternGlow);

    const ridge3 = makeHingedPlane(makeAlpineRidgeTex({
      baseColor: '#2f1b32',
      highlightColor: '#6b3b4e',
      rimColor: 'rgba(255, 224, 168, 0.5)',
      peaks: [[0, 0.65], [0.22, 0.76], [0.5, 0.25], [0.78, 0.78], [1, 0.62]]
    }), 38, 10.6);
    ridge3.group.position.set(0, FLOOR_Y, -100.5);
    this.scene.add(ridge3.group);
  }

  /* ========================================================================
     CHAPTER IV (Z = -121..-132) — UNFOLDING CROWN -> LAKE GENEVA ARCHES
     ======================================================================== */

  buildScene4CrownAndLake() {
    // Two hinged gilded storybook crown halves that swing open wide!
    this.crownLeft = makeHingedPlane(makeCrownHalfTex(-1), 4.6, 4.6, { alphaTest: 0.01, depthWrite: false });
    this.crownLeft.group.position.set(-2.25, FLOOR_Y + 2.4, -121.6);
    this.scene.add(this.crownLeft.group);

    this.crownRight = makeHingedPlane(makeCrownHalfTex(1), 4.6, 4.6, { alphaTest: 0.01, depthWrite: false });
    this.crownRight.group.position.set(2.25, FLOOR_Y + 2.4, -121.6);
    this.scene.add(this.crownRight.group);

    // Monumental intertwined Lake Geneva Orangerie lakeside arches + Arthur & Camille!
    this.lakeArches = makeHingedPlane(makeLakeArchesTex(), 12.8, 9.0);
    this.lakeArches.group.position.set(0, FLOOR_Y, -125.6);
    this.scene.add(this.lakeArches.group);

    const lakeGlow = makeGlowSprite('#ffe09c', 20, 0.56);
    lakeGlow.position.set(0, FLOOR_Y + 5.0, -127.0);
    this.scene.add(lakeGlow);

    // Distant Lake Geneva alpine peaks behind arches
    const ridge4 = makeHingedPlane(makeAlpineRidgeTex({
      baseColor: '#5c334c',
      highlightColor: '#b86c6c',
      rimColor: 'rgba(255, 238, 198, 0.68)',
      peaks: [[0, 0.72], [0.18, 0.88], [0.36, 0.42], [0.52, 0.36], [0.74, 0.85], [0.9, 0.72], [1, 0.66]]
    }), 42, 12.0);
    ridge4.group.position.set(0, FLOOR_Y, -132.5);
    this.scene.add(ridge4.group);
  }

  /* ========================================================================
     CHAPTER V (Z = -155..-164) — DEDICATED 3D POP-UP 35MM PORTRAIT PAVILION
     ======================================================================== */

  buildScene5PhotoPavilion() {
    const gallery = this.cfg.gallery || [];
    this.galleryGroup = new THREE.Group();
    this.galleryGroup.position.set(0, FLOOR_Y, -155.8);
    this.scene.add(this.galleryGroup);

    // Framing warm papercut alpine hills behind the 35mm portrait stage
    const ridge5 = makeHingedPlane(makeAlpineRidgeTex({
      baseColor: '#482840',
      highlightColor: '#985662',
      rimColor: 'rgba(255, 232, 186, 0.56)',
      peaks: [[0, 0.72], [0.18, 0.84], [0.4, 0.28], [0.62, 0.28], [0.84, 0.84], [1, 0.7]]
    }), 42, 11.4);
    ridge5.group.position.set(0, FLOOR_Y, -165.0);
    this.scene.add(ridge5.group);

    // Soft gallery backlight halo
    const galGlow = makeGlowSprite('#ffdca0', 18, 0.48);
    galGlow.position.set(0, FLOOR_Y + 4.4, -159.5);
    this.scene.add(galGlow);

    // Create a true 3D cream-and-gold arched die-cut folio standee for EVERY photo in config.json!
    gallery.forEach((item, idx) => {
      const tex = makePhotoStandeeTex(this.photos[item.src], item, idx, gallery.length);
      const standee = makeHingedPlane(tex, 5.4, 6.55, { alphaTest: 0.04, transparent: true });
      standee.mesh.userData = { kind: 'gallery', index: idx };
      this.galleryGroup.add(standee.group);
      this.galleryStandees.push(standee);
      this.interactables.push(standee.mesh);
    });
  }

  /* ========================================================================
     CHAPTER VI (Z = -186..-204) — THE ILLUMINATED WISHING SKY FINALE!
     ======================================================================== */

  buildScene6WishingSkyBase() {
    // Distant alpine mountains behind Lake Geneva Wishing Sky
    const ridgeFar = makeHingedPlane(makeAlpineRidgeTex({
      baseColor: '#5c3450',
      highlightColor: '#ad656c',
      rimColor: 'rgba(255, 238, 198, 0.65)',
      peaks: [[0, 0.7], [0.16, 0.88], [0.34, 0.46], [0.5, 0.34], [0.7, 0.82], [0.88, 0.86], [1, 0.68]],
      pines: false
    }), 48, 13.5);
    ridgeFar.group.position.set(0, FLOOR_Y, -200.0);
    this.scene.add(ridgeFar.group);

    // Miniature tender storybook castle callback perched way up on the far-left alpine shoulder!
    const miniCastle = makeHingedPlane(makeCastleLayerTex(0), 3.4, 3.6);
    miniCastle.group.position.set(-12.2, FLOOR_Y + 6.8, -199.2);
    this.scene.add(miniCastle.group);

    // Flanking lakeside pine shoulders
    const ridgeNear = makeHingedPlane(makeAlpineRidgeTex({
      baseColor: '#28162e',
      highlightColor: '#522c44',
      rimColor: 'rgba(255, 224, 168, 0.45)',
      peaks: [[0, 0.72], [0.16, 0.66], [0.34, 0.14], [0.66, 0.14], [0.84, 0.68], [1, 0.74]],
      pines: true
    }), 40, 10.0);
    ridgeNear.group.position.set(0, FLOOR_Y, -193.2);
    this.scene.add(ridgeNear.group);

    // Centerpiece Illuminated Orangerie Keepsake Arch!
    const twilightImg = this.photos['./photos/gallery-twilight.jpg'];
    this.keepsakeArch = makeHingedPlane(makeKeepsakeArchTex(twilightImg, this.cfg), 5.6, 7.1, {
      alphaTest: 0.06
    });
    this.keepsakeArch.group.position.set(0, FLOOR_Y + 0.15, -189.2);
    this.keepsakeArch.mesh.userData = { kind: 'keepsake-arch' };
    this.scene.add(this.keepsakeArch.group);
    this.interactables.push(this.keepsakeArch.mesh);

    const skyGlow = makeGlowSprite('#ffe09c', 17, 0.56);
    skyGlow.position.set(0, FLOOR_Y + 4.2, -191.0);
    this.scene.add(skyGlow);
  }

  /** Rebuild suspended 3D backlit papercut keepsake charms across left & right Wishing Skies */
  setCharms(list) {
    this.charms = Array.isArray(list) ? [...list] : [];
    this.rebuildCharmMeshes();
  }

  addCharm(rec) {
    this.charms = [rec, ...this.charms.filter((c) => c.id !== rec.id)];
    this.rebuildCharmMeshes();
    this.goToProgress(6.0, false);
    this.audio.crownUnfold();
  }

  rebuildCharmMeshes() {
    // Clean up old 3D pop-up keepsake standees
    for (const cm of this.charmMeshes) {
      this.skyGroup.remove(cm.holder);
      const idx = this.interactables.indexOf(cm.mesh);
      if (idx >= 0) this.interactables.splice(idx, 1);
      if (cm.mat.map) cm.mat.map.dispose();
      cm.mat.dispose();
    }
    this.charmMeshes = [];

    // Terraced 3D Pop-Up Storybook Kingdom slots — wide staggered spacing so NO miniature overlaps behind another!
    // [x, yOffsetAboveFloor, z, scale]
    const anchors = this.isPortrait
      ? [
          [-2.95, 0.0, -184.4, 0.82],
          [2.95, 0.0, -184.6, 0.82],
          [-1.3, 0.0, -183.4, 0.76],
          [1.3, 0.0, -183.6, 0.76],
          [-3.45, 2.35, -189.6, 0.8],
          [3.45, 2.35, -189.6, 0.8],
          [-2.6, 4.45, -191.2, 0.74],
          [2.6, 4.45, -191.2, 0.74],
          [-3.9, 1.0, -186.8, 0.76],
          [3.9, 1.0, -186.8, 0.76]
        ]
      : [
          [-4.3, 0.0, -185.8, 1.0],
          [4.4, 0.0, -186.0, 1.0],
          [-7.1, 0.72, -188.2, 0.98],
          [7.1, 0.72, -188.2, 0.98],
          [-4.35, 2.35, -191.2, 0.94],
          [4.45, 2.35, -191.2, 0.94],
          [-8.0, 2.75, -191.6, 0.90],
          [8.0, 2.75, -191.6, 0.90],
          [-5.8, 0.0, -184.6, 0.92],
          [5.9, 0.0, -184.8, 0.92],
          [-6.2, 2.2, -190.4, 0.9],
          [6.2, 2.2, -190.4, 0.9]
        ];

    this.charms.slice(0, anchors.length).forEach((wish, i) => {
      const [ax, ay, az, sc] = anchors[i];
      const tex = makeCharmTex(wish);
      const standee = makeHingedPlane(tex, 2.25 * sc, 2.4 * sc, {
        alphaTest: 0.04,
        transparent: true
      });
      standee.group.position.set(ax, FLOOR_Y + ay, az);
      // Slight inward theatrical turn toward the camera so the kingdom embraces the viewer!
      standee.group.rotation.y = ax < 0 ? 0.14 : -0.14;
      standee.mesh.userData = { kind: 'charm', wish, index: i };

      this.skyGroup.add(standee.group);
      this.interactables.push(standee.mesh);
      this.charmMeshes.push({
        holder: standee.group,
        mesh: standee.mesh,
        mat: standee.mat,
        wish,
        baseY: FLOOR_Y + ay,
        delay: i * 0.045,
        popAge: wish.mine ? 0 : 1
      });
    });
  }

  /* ========================================================================
     PLAYBACK, NAVIGATION & GALLERY CONTROLS
     ======================================================================== */

  startMovie() {
    this.audio.ensure();
    this.audio.startScore();
    this.autoPlaying = true;
    if (this.targetProgress < 0.08 || this.targetProgress >= 4.95) {
      this.targetProgress = 0.08;
    }
    this.emitPlayback();
  }

  toggleMovie() {
    if (this.autoPlaying) {
      this.autoPlaying = false;
      this.emitPlayback();
    } else {
      this.startMovie();
    }
  }

  pauseMovie() {
    if (!this.autoPlaying) return;
    this.autoPlaying = false;
    this.emitPlayback();
  }

  emitPlayback() {
    if (this.cb.onPlaybackChange) this.cb.onPlaybackChange(this.autoPlaying);
  }

  goToProgress(p, keepAuto = false) {
    if (!keepAuto) this.pauseMovie();
    this.targetProgress = clamp(p, 0, MAX_PROGRESS);
    this.audio.ensure();
    this.audio.paperSlide();
  }

  stepGallery(delta) {
    const total = Math.max(1, (this.cfg.gallery || []).length);
    this.galleryTargetIdx = (this.galleryTargetIdx + delta + total) % total;
    this.audio.paperSlide();
    this.audio.charmBell(this.galleryTargetIdx);
    if (this.cb.onGalleryChange) this.cb.onGalleryChange(this.galleryTargetIdx, total);
  }

  jumpGallery(idx) {
    const total = Math.max(1, (this.cfg.gallery || []).length);
    this.galleryTargetIdx = ((idx % total) + total) % total;
    this.audio.paperSlide();
    this.audio.charmBell(this.galleryTargetIdx);
    if (this.cb.onGalleryChange) this.cb.onGalleryChange(this.galleryTargetIdx, total);
  }

  /* ========================================================================
     INPUT HANDLERS (WHEEL, SWIPE, RAYCAST CLICK/HOVER, KEYBOARD)
     ======================================================================== */

  applyResponsiveLayout() {
    const aspect = this.w / Math.max(1, this.h);
    const pf = clamp((1.15 - aspect) / (1.15 - 0.45), 0, 1);
    this.portraitFactor = pf;
    this.zPullBack = lerp(0, 5.2, pf);

    this.camera.fov = lerp(46, 60, pf);
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();

    // Adapt wide multi-layer dioramas smoothly for portrait mobile screens!
    if (this.prologueGate) {
      this.prologueGate.scale.set(lerp(1.0, 0.62, pf), lerp(1.0, 0.96, pf), 1);
    }
    if (this.camilleBalcony) {
      this.camilleBalcony.position.x = lerp(-5.1, -2.55, pf);
      this.camilleBalcony.scale.setScalar(lerp(1.0, 0.78, pf));
    }
    if (this.castleGroups) {
      for (const cg of this.castleGroups) {
        cg.position.x = lerp(1.1, 0.55, pf);
        cg.scale.setScalar(lerp(1.0, 0.76, pf));
      }
    }
    if (this.knightCard) this.knightCard.group.scale.setScalar(lerp(1.0, 0.84, pf));
    if (this.arthurCard) this.arthurCard.group.scale.setScalar(lerp(1.0, 0.76, pf));
    if (this.stairwellFrame) this.stairwellFrame.group.scale.setScalar(lerp(1.0, 0.8, pf));
    if (this.stairwellCouple) this.stairwellCouple.group.scale.setScalar(lerp(1.0, 0.8, pf));
    if (this.lakeArches) this.lakeArches.group.scale.setScalar(lerp(1.0, 0.72, pf));
    if (this.keepsakeArch) this.keepsakeArch.group.scale.setScalar(lerp(1.0, 0.82, pf));

    const nextPortrait = aspect < 0.85;
    if (nextPortrait !== this.isPortrait) {
      this.isPortrait = nextPortrait;
      if (this.charms.length) this.rebuildCharmMeshes();
    }
  }

  onResize() {
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.renderer.setSize(this.w, this.h, false);
    this.applyResponsiveLayout();
  }

  onWheel(e) {
    if (document.querySelector('.fb-backdrop')) return;
    e.preventDefault();
    this.pauseMovie();
    this.audio.ensure();
    const delta = clamp(e.deltaY, -140, 140) * 0.0014;
    this.targetProgress = clamp(this.targetProgress + delta, 0, MAX_PROGRESS);
  }

  onTouchStart(e) {
    if (e.touches.length === 1) {
      this.touchStartX = e.touches[0].clientX;
      this.touchStartY = e.touches[0].clientY;
      this.touchY = e.touches[0].clientY;
      this.gallerySwipeConsumed = false;
    }
  }

  onTouchMove(e) {
    if (document.querySelector('.fb-backdrop')) return;
    if (e.touches.length !== 1 || this.touchY === null) return;
    const x = e.touches[0].clientX;
    const y = e.touches[0].clientY;
    const totalDx = x - (this.touchStartX ?? x);
    const totalDy = y - (this.touchStartY ?? y);

    // Horizontal swipe in Chapter V naturally flips between 35mm pre-wedding portrait standees!
    if (this.progress > 4.6 && this.progress < 5.4 && Math.abs(totalDx) > Math.abs(totalDy) * 1.25) {
      e.preventDefault();
      if (!this.gallerySwipeConsumed && Math.abs(totalDx) > 34) {
        this.gallerySwipeConsumed = true;
        this.stepGallery(totalDx < 0 ? 1 : -1);
      }
      return;
    }

    e.preventDefault();
    const dy = this.touchY - y;
    this.touchY = y;
    this.pauseMovie();
    this.targetProgress = clamp(this.targetProgress + dy * 0.0044, 0, MAX_PROGRESS);
  }

  onTouchEnd() {
    this.touchY = null;
    this.touchStartX = null;
    this.touchStartY = null;
    this.gallerySwipeConsumed = false;
  }

  onPointerMove(e) {
    if (e.pointerType === 'touch') return;
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    this.ndc.x = (x / Math.max(1, rect.width)) * 2 - 1;
    this.ndc.y = -(y / Math.max(1, rect.height)) * 2 + 1;

    if (document.querySelector('.fb-backdrop')) {
      this.canvas.style.cursor = 'default';
      return;
    }

    this.raycaster.setFromCamera(this.ndc, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactables, false);
    const valid = this.pickInteractableHit(hits);

    if (valid) {
      this.hoveredObj = valid.object;
      this.canvas.style.cursor = 'pointer';
      const ud = valid.object.userData;
      if (ud.kind === 'charm') {
        if (this.lastChimeId !== ud.wish.id) {
          this.lastChimeId = ud.wish.id;
          this.audio.charmBell(ud.index || 0);
        }
        if (this.cb.onCharmHover) this.cb.onCharmHover(ud.wish, e.clientX, e.clientY);
      } else if (this.cb.onCharmHover) {
        this.cb.onCharmHover(null, 0, 0);
      }
    } else {
      this.hoveredObj = null;
      this.lastChimeId = null;
      this.canvas.style.cursor = 'default';
      if (this.cb.onCharmHover) this.cb.onCharmHover(null, 0, 0);
    }
  }

  /** Pixel-accurate alpha-mask hit picking so transparent halo padding NEVER steals clicks from back-row miniatures! */
  pickInteractableHit(hits) {
    for (const h of hits) {
      const obj = h.object;
      if (!this.isInteractableActive(obj)) continue;
      if (!obj.visible || (obj.parent && !obj.parent.visible)) continue;

      const mask = obj.material?.map?.userData?.alphaMask;
      if (mask && h.uv) {
        const mx = clamp(Math.floor(h.uv.x * (mask.w - 1)), 0, mask.w - 1);
        const my = clamp(Math.floor((1 - h.uv.y) * (mask.h - 1)), 0, mask.h - 1);
        // Check a tiny forgiving 3x3 patch so thin spires & handwritten names click effortlessly,
        // while soft radial glow halo pixels (alpha < 110) pass straight through to items behind!
        let peak = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const yy = clamp(my + dy, 0, mask.h - 1);
          for (let dx = -1; dx <= 1; dx++) {
            const xx = clamp(mx + dx, 0, mask.w - 1);
            const a = mask.data[yy * mask.w + xx];
            if (a > peak) peak = a;
          }
        }
        const threshold = obj.userData?.kind === 'charm' ? 115 : 40;
        if (peak < threshold) continue;
      }
      return h;
    }
    return null;
  }

  isInteractableActive(obj) {
    const kind = obj.userData?.kind;
    if (kind === 'knight') return this.progress > 1.35 && this.progress < 2.25;
    if (kind === 'gallery') return this.progress > 4.45 && this.progress < 5.55;
    if (kind === 'charm' || kind === 'keepsake-arch') return this.progress > 5.45;
    return false;
  }

  onPointerDown(e) {
    if (document.querySelector('.fb-backdrop')) return;
    this.audio.ensure();
    const rect = this.canvas.getBoundingClientRect();
    this.ndc.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    this.ndc.y = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;

    this.raycaster.setFromCamera(this.ndc, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactables, false);
    const valid = this.pickInteractableHit(hits);
    if (!valid) return;

    const ud = valid.object.userData;
    if (ud.kind === 'knight') {
      // Clicking the cardboard knight playfully tips him over right away!
      this.knightForcedDown = true;
      if (!this.firedTriggers.knight) {
        this.firedTriggers.knight = true;
        this.audio.knightCollapse();
      } else {
        this.audio.knightCollapse();
      }
      if (this.targetProgress < 2.08) this.targetProgress = 2.08;
    } else if (ud.kind === 'gallery') {
      if (ud.index === this.galleryTargetIdx) {
        if (this.cb.onOpenPhoto) this.cb.onOpenPhoto(ud.index);
      } else {
        this.jumpGallery(ud.index);
      }
    } else if (ud.kind === 'charm') {
      this.audio.charmBell(ud.index || 0);
      if (this.cb.onOpenWish) this.cb.onOpenWish(ud.wish);
    } else if (ud.kind === 'keepsake-arch') {
      if (this.cb.onOpenDay) this.cb.onOpenDay();
    }
  }

  onKeyDown(e) {
    if (document.querySelector('.fb-backdrop')) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      if (this.progress > 4.65 && this.progress < 5.35 && e.key === 'ArrowRight') {
        this.stepGallery(1);
      } else {
        this.goToProgress(Math.min(MAX_PROGRESS, Math.floor(this.targetProgress + 0.05) + 1));
      }
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      if (this.progress > 4.65 && this.progress < 5.35 && e.key === 'ArrowLeft') {
        this.stepGallery(-1);
      } else {
        this.goToProgress(Math.max(0, Math.ceil(this.targetProgress - 0.05) - 1));
      }
    } else if (e.key === ' ') {
      e.preventDefault();
      this.toggleMovie();
    }
  }

  /* ========================================================================
     MAIN 60FPS CINEMA ANIMATION & POP-UP CHOREOGRAPHY LOOP
     ======================================================================== */

  loop() {
    const dt = Math.min(0.05, this.clock.getDelta());
    const t = this.clock.elapsedTime;

    // 1. Cinematic Auto-Play Pacing (lingers gently at story beats, glides gracefully between chapters!)
    if (this.autoPlaying) {
      // Base speed ~0.092 chapters/sec (~54s for Prologue -> Gallery), slowing gently near story centers
      const frac = this.progress % 1;
      const nearBeat = Math.exp(-Math.pow((frac < 0.5 ? frac : 1 - frac) / 0.16, 2));
      const speed = lerp(0.115, 0.052, nearBeat);
      this.targetProgress += dt * speed;
      if (this.targetProgress >= 5.0) {
        // Settle cleanly at Chapter V (35mm Portraits) so guests can explore photos & Wishing Sky!
        this.targetProgress = 5.0;
        this.autoPlaying = false;
        this.emitPlayback();
      }
    }

    // Smooth camera timeline damping
    this.progress += (this.targetProgress - this.progress) * 0.068;
    const p = this.progress;

    // Smooth pointer parallax
    this.px += (this.ndc.x - this.px) * 0.06;
    this.py += (this.ndc.y - this.py) * 0.06;

    // 2. Camera Cinematic Curved 3D Flight Path (responsive pullback on portrait mobile; dead-centered at Prologue!)
    const camZ = CAM_Z_START + this.zPullBack - p * SCENE_SPACING;
    const parallaxX = lerp(0.18, 0.65, smoothstep(0.05, 0.45, p)) * (1 - this.portraitFactor * 0.6);
    const parallaxY = lerp(0.12, 0.36, smoothstep(0.05, 0.45, p)) * (1 - this.portraitFactor * 0.6);
    const gentleWeaveX = Math.sin(p * Math.PI * 0.75) * 0.42 * smoothstep(0.1, 0.6, p) * (1 - this.portraitFactor * 0.5);
    const gentleArcY = 0.72 + this.portraitFactor * 0.35 + Math.sin(p * Math.PI * 0.5) * 0.22 + smoothstep(5.2, 6.0, p) * 0.48;
    const camX = gentleWeaveX + this.px * parallaxX;
    const camY = gentleArcY + this.py * parallaxY;
    this.camera.position.set(camX, camY, camZ);
    this.camera.lookAt(
      gentleWeaveX * 0.45 + this.px * (parallaxX * 0.75),
      gentleArcY - 0.1 + this.py * (parallaxY * 0.55),
      camZ - 14
    );

    // 3. Synchronize Backlit LED Lightbox Sky Wall, Fog & Audio Score Warmth!
    const mood = sampleMood(p);
    this.backdrop.mesh.position.set(this.camera.position.x * 0.4, this.camera.position.y + 1.5, camZ - 46);
    this.backdrop.uniforms.uTime.value = t;
    this.backdrop.uniforms.uTop.value.copy(mood.top);
    this.backdrop.uniforms.uMid.value.copy(mood.mid);
    this.backdrop.uniforms.uHorizon.value.copy(mood.hor);
    this.backdrop.uniforms.uLamp.value.copy(mood.lamp);
    this.backdrop.uniforms.uMoonAlpha.value = mood.moon;
    this.scene.fog.color.copy(mood.fog);
    this.audio.setScoreWarmth(mood.warmth);

    // 4. Drifting Paper Clouds & Floating Motes & Storm Rain
    for (const cl of this.clouds) {
      cl.position.x = cl.userData.baseX + Math.sin(t * cl.userData.speed) * 0.85;
    }
    const moteArr = this.motes.geometry.attributes.position.array;
    for (let i = 0; i < moteArr.length; i += 3) {
      moteArr[i + 1] += dt * 0.16;
      if (moteArr[i + 1] > FLOOR_Y + 14.5) moteArr[i + 1] = FLOOR_Y + 0.5;
    }
    this.motes.geometry.attributes.position.needsUpdate = true;

    const rainArr = this.rain.geometry.attributes.position.array;
    for (let i = 0; i < rainArr.length; i += 3) {
      rainArr[i + 1] -= dt * 7.8;
      rainArr[i] -= dt * 1.6;
      if (rainArr[i + 1] < FLOOR_Y) {
        rainArr[i + 1] = FLOOR_Y + 14;
        rainArr[i] = (Math.random() - 0.5) * 26;
      }
    }
    this.rain.geometry.attributes.position.needsUpdate = true;

    // 5. CHAPTER I POP-UP CHOREOGRAPHY (Hidden flat until approach so ZERO slabs peek through Prologue!)
    for (const item of this.popups1) {
      const k = smoothstep(item.startAt, item.endAt, p);
      item.group.visible = k > 0.005;
      item.group.rotation.x = lerp(-Math.PI * 0.48, 0, springPop(k));
    }
    if (p > 0.62 && !this.firedTriggers.castle) {
      this.firedTriggers.castle = true;
      this.audio.castleRise();
    }

    // 6. CHAPTER II POP-UP & CARDBOARD KNIGHT COLLAPSE CHOREOGRAPHY!!
    const knightRise = smoothstep(1.38, 1.66, p);
    const knightFall = this.knightForcedDown
      ? 1
      : smoothstep(1.86, 2.02, p);
    if (knightFall > 0.45 && !this.firedTriggers.knight) {
      this.firedTriggers.knight = true;
      this.audio.knightCollapse();
    }
    if (p < 1.3) {
      // Allow re-triggering if user scrolls all the way back to Prologue/Castle!
      this.knightForcedDown = false;
      this.firedTriggers.knight = false;
    }
    this.knightCard.group.visible = knightRise > 0.005;
    // Stand upright first (-86° -> 0°), then TIP FORWARD FACE-FIRST flat onto the floor (0° -> +86°)!
    const standRot = lerp(-Math.PI * 0.48, 0, springPop(knightRise));
    const fallRot = lerp(0, Math.PI * 0.475, springPop(knightFall));
    this.knightCard.group.rotation.x = standRot + fallRot;

    // Arthur & squeaky blue bicycle spring upright right behind the fallen cardboard knight!
    const arthurRise = smoothstep(1.82, 2.12, p);
    this.arthurCard.group.visible = arthurRise > 0.005;
    this.arthurCard.group.rotation.x = lerp(-Math.PI * 0.48, 0, springPop(arthurRise));
    this.arthurGlow.material.opacity = arthurRise * 0.65;

    // 7. CHAPTER III THORNY FOREST SLIDE-APART & 5TH-FLOOR STAIRWELL REVEAL!
    const forestPart = smoothstep(2.64, 3.02, p);
    if (forestPart > 0.35 && !this.firedTriggers.forest) {
      this.firedTriggers.forest = true;
      this.audio.forestPart();
    }
    for (const w of this.thornWings) {
      w.group.position.x = w.baseX + w.side * w.slide * forestPart;
    }
    const stairRise = smoothstep(2.55, 2.94, p);
    this.stairwellFrame.group.visible = stairRise > 0.005;
    this.stairwellCouple.group.visible = stairRise > 0.005;
    this.stairwellFrame.group.rotation.x = lerp(-Math.PI * 0.48, 0, springPop(stairRise));
    this.stairwellCouple.group.rotation.x = lerp(-Math.PI * 0.48, 0, springPop(stairRise));
    this.lanternGlow.material.opacity = stairRise * (0.45 + 0.16 * Math.sin(t * 2.6));

    // 8. CHAPTER IV UNFOLDING CROWN HALVES -> LAKE GENEVA ARCHES!
    const crownUnfold = smoothstep(3.68, 4.04, p);
    if (crownUnfold > 0.35 && !this.firedTriggers.crown) {
      this.firedTriggers.crown = true;
      this.audio.crownUnfold();
    }
    const crownVisible = p > 3.15 && crownUnfold < 0.96;
    this.crownLeft.group.visible = crownVisible;
    this.crownRight.group.visible = crownVisible;
    this.crownLeft.group.position.x = lerp(-2.25, -7.8, crownUnfold);
    this.crownLeft.group.rotation.y = lerp(0, -1.18, crownUnfold);
    this.crownLeft.mat.opacity = clamp(1 - crownUnfold * 1.15, 0, 1);

    this.crownRight.group.position.x = lerp(2.25, 7.8, crownUnfold);
    this.crownRight.group.rotation.y = lerp(0, 1.18, crownUnfold);
    this.crownRight.mat.opacity = clamp(1 - crownUnfold * 1.15, 0, 1);

    const archRise = smoothstep(3.55, 3.98, p);
    this.lakeArches.group.visible = archRise > 0.005;
    this.lakeArches.group.rotation.x = lerp(-Math.PI * 0.48, 0, springPop(archRise));

    // 9. CHAPTER V 3D POP-UP 35MM PRE-WEDDING PORTRAIT CAROUSEL (SCALES TO ANY PHOTO COUNT!)
    this.galleryIdx += (this.galleryTargetIdx - this.galleryIdx) * 0.11;
    const totalGal = Math.max(1, this.galleryStandees.length);
    const galRise = smoothstep(4.52, 4.94, p);
    this.galleryStandees.forEach((st, i) => {
      // Shortest signed circular distance so wrapping 08 -> 01 stays silky!
      let rel = i - this.galleryIdx;
      while (rel > totalGal * 0.5) rel -= totalGal;
      while (rel < -totalGal * 0.5) rel += totalGal;

      const absR = Math.abs(rel);
      const visible = galRise > 0.005 && absR < 2.65;
      st.group.visible = visible;
      if (!visible) return;

      const x = rel * lerp(5.65, 4.35, this.portraitFactor);
      const z = -Math.pow(absR, 1.35) * 2.25;
      const rotY = -rel * 0.34;
      const sc = clamp(1.06 - absR * 0.16, 0.72, 1.06) * lerp(1.0, 0.86, this.portraitFactor);
      const isHov = this.hoveredObj === st.mesh;

      st.group.position.set(x, 0.25 + (isHov ? 0.16 : 0), z);
      st.group.rotation.y = rotY;
      st.group.rotation.x = lerp(-Math.PI * 0.48, 0, springPop(galRise));
      st.group.scale.setScalar(sc * (isHov ? 1.04 : 1));
      st.mat.opacity = clamp(1.15 - absR * 0.42, 0, 1);
    });

    // 10. CHAPTER VI POP-UP STORYBOOK KINGDOM (Center Arch + Hinged 3D Guest Miniatures!)
    const skyRise = smoothstep(5.52, 5.95, p);
    this.keepsakeArch.group.visible = skyRise > 0.005;
    this.keepsakeArch.group.rotation.x = lerp(-Math.PI * 0.48, 0, springPop(skyRise));
    for (const cm of this.charmMeshes) {
      if (cm.popAge < 1) cm.popAge = Math.min(1, cm.popAge + dt * 1.35);
      const localRise = smoothstep(5.5 + cm.delay * 0.5, 5.92 + cm.delay * 0.3, p) * cm.popAge;
      cm.holder.visible = localRise > 0.005;
      cm.holder.rotation.x = lerp(-Math.PI * 0.48, 0, springPop(localRise));
      const isHov = this.hoveredObj === cm.mesh;
      const targetY = cm.baseY + (isHov ? 0.16 : 0);
      cm.holder.position.y += (targetY - cm.holder.position.y) * 0.16;
      const targetSc = isHov ? 1.12 : 1.0;
      cm.mesh.scale.x += (targetSc - cm.mesh.scale.x) * 0.14;
      cm.mesh.scale.y += (targetSc - cm.mesh.scale.y) * 0.14;
    }

    // 11. Notify UI overlay layer of continuous progress & active chapter
    const nearestAct = clamp(Math.round(p), 0, (this.cfg.acts || []).length - 1);
    if (nearestAct !== this.activeActIdx) {
      this.activeActIdx = nearestAct;
      if (this.cb.onActChange) this.cb.onActChange(nearestAct, this.cfg.acts[nearestAct]);
    }
    if (this.cb.onProgress) this.cb.onProgress(p, mood.warmth);

    this.renderer.render(this.scene, this.camera);
    this.raf = requestAnimationFrame(this.loop);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.audio.stopScore();
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('wheel', this.onWheel);
    window.removeEventListener('pointermove', this.onPointerMove);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    this.canvas.removeEventListener('touchstart', this.onTouchStart);
    this.canvas.removeEventListener('touchmove', this.onTouchMove);
    this.canvas.removeEventListener('touchend', this.onTouchEnd);
    window.removeEventListener('keydown', this.onKeyDown);
    this.renderer.dispose();
  }
}
