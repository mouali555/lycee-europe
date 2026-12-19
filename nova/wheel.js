// LE ROYAL GOLD — Roue Européenne 3D Monte-Carlo (Acajou verni, Laiton 24K, Physique de contact réaliste & 7 Billes de prestige)
import * as T from './three-core.js';

import { WHEEL_SEQ } from './state.js?v=rg12';
const tau = 2 * Math.PI, step = tau / 37;
const make = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// Couleurs exactes du cadran (le 0 est vert, puis alternance rouge/noir selon la séquence européenne)
const REDS = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);

function makeWoodTexture() {
  const c = make(1024, 512), g = c.getContext('2d');
  const base = g.createLinearGradient(0, 0, 1024, 0);
  base.addColorStop(0, '#3e1b0e');
  base.addColorStop(0.25, '#5b2814');
  base.addColorStop(0.5, '#33150a');
  base.addColorStop(0.75, '#5e2a16');
  base.addColorStop(1, '#3e1b0e');
  g.fillStyle = base;
  g.fillRect(0, 0, 1024, 512);
  // Veines du bois acajou verni
  for (let i = 0; i < 140; i++) {
    const y = (i / 140) * 512;
    const alpha = 0.05 + (Math.sin(i * 1.7) * 0.5 + 0.5) * 0.12;
    g.strokeStyle = i % 3 === 0 ? `rgba(18, 6, 2, ${alpha + 0.06})` : `rgba(140, 68, 30, ${alpha})`;
    g.lineWidth = 1 + (i % 4);
    g.beginPath();
    g.moveTo(0, y);
    for (let x = 0; x <= 1024; x += 64) {
      g.lineTo(x, y + Math.sin(x * 0.012 + i * 0.4) * 5);
    }
    g.stroke();
  }
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.colorSpace = T.SRGBColorSpace;
  return t;
}

function dial() {
  const c = make(2048), g = c.getContext('2d');
  g.translate(1024, 1024);
  g.scale(512, 512);
  const circle = (r, color) => { g.fillStyle = color; g.beginPath(); g.arc(0, 0, r, 0, tau); g.fill(); };

  // Fond laiton sombre brossé entre les cases
  circle(2.0, '#c99f54');

  for (let i = 0; i < 37; i++) {
    const n = WHEEL_SEQ[i];
    const color = n === 0 ? '#078859' : REDS.has(n) ? '#b8162d' : '#14171d';
    const pocketShade = n === 0 ? '#046441' : REDS.has(n) ? '#8e0e20' : '#0b0d12';
    g.save();
    g.rotate(i * step);

    // Anneau numéros (externe) et alvéole (interne)
    for (const [a, b, k] of [[1.525, 1.985, color], [1.14, 1.505, pocketShade]]) {
      g.beginPath();
      g.arc(0, 0, b, -Math.PI / 2 - step * 0.488, -Math.PI / 2 + step * 0.488);
      g.arc(0, 0, a, -Math.PI / 2 + step * 0.488, -Math.PI / 2 - step * 0.488, true);
      g.closePath();
      g.fillStyle = k;
      g.fill();
    }

    // Liseré doré séparateur de case sur la piste des numéros
    g.strokeStyle = 'rgba(235, 198, 120, 0.72)';
    g.lineWidth = 0.009;
    g.beginPath();
    g.moveTo(Math.sin(step * 0.5) * 1.515, -Math.cos(step * 0.5) * 1.515);
    g.lineTo(Math.sin(step * 0.5) * 1.99, -Math.cos(step * 0.5) * 1.99);
    g.stroke();

    // Numéro net ivoire avec micro-ombre
    g.scale(1 / 512, 1 / 512);
    g.font = '800 94px Georgia, "Times New Roman", serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = 'rgba(0,0,0,0.55)';
    g.fillText(n, 0, -894);
    g.fillStyle = '#fff9ee';
    g.fillText(n, 0, -898);
    g.restore();
  }

  // Ombre radiale douce pour creuser la cuvette des alvéoles
  const shade = g.createRadialGradient(0, 0, 1.08, 0, 0, 2.0);
  shade.addColorStop(0, 'rgba(4,4,8,0.68)');
  shade.addColorStop(0.28, 'rgba(4,4,8,0.18)');
  shade.addColorStop(0.47, 'rgba(0,0,0,0.48)');
  shade.addColorStop(0.50, 'rgba(0,0,0,0)');
  shade.addColorStop(0.92, 'rgba(0,0,0,0.06)');
  shade.addColorStop(1, 'rgba(0,0,0,0.55)');
  circle(2.0, shade);

  // Cœur sombre sous le cône central
  circle(1.135, '#191418');
  return c;
}

function environment() {
  const c = make(1024, 512), g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 512);
  ['#fff6dc', '#8f7b5b', '#3a2c22', '#141214', '#d8bd86', '#2a2018', '#0d0b0a'].forEach((v, i) => grad.addColorStop(i / 6, v));
  g.fillStyle = grad;
  g.fillRect(0, 0, 1024, 512);
  // Bandes lumineuses de lustre de casino pour reflets spéculaires réalistes sur le laiton et le vernis
  for (const [x, w, h, col] of [
    [40, 86, 180, '#fff4d2'], [190, 62, 140, '#ffe8b6'],
    [390, 110, 195, '#ffffff'], [580, 74, 150, '#ffefc8'],
    [760, 96, 175, '#fff5dc'], [930, 55, 130, '#e8e0cf']
  ]) {
    g.fillStyle = col;
    g.fillRect(x, 54, w, h);
    g.fillStyle = 'rgba(255,245,215,0.45)';
    g.fillRect(x + w + 10, 95, 12, h * 0.72);
  }
  const t = new T.CanvasTexture(c);
  t.mapping = T.EquirectangularReflectionMapping;
  t.colorSpace = T.SRGBColorSpace;
  return t;
}

export const BALL_MATERIALS = {
  ivory:    { c: 0xf7f2e7, m: 0.14, r: 0.06, sheen: '#fffaf0', shadow: 0.76 },
  gold:     { c: 0xffcb4d, m: 0.94, r: 0.08, sheen: '#fff7cc', shadow: 0.78 },
  chrome:   { c: 0xe3ebf5, m: 0.98, r: 0.04, sheen: '#ffffff', shadow: 0.78 },
  sapphire: { c: 0x247eff, m: 0.62, r: 0.06, sheen: '#c2f0ff', shadow: 0.74 },
  ruby:     { c: 0xe61c40, m: 0.58, r: 0.07, sheen: '#ffc7d1', shadow: 0.74 },
  emerald:  { c: 0x10c47a, m: 0.58, r: 0.07, sheen: '#c4ffe6', shadow: 0.74 },
  diamond:  { c: 0xe2f8ff, m: 0.88, r: 0.025, sheen: '#ffffff', shadow: 0.72 }
};

function makeBallTexture() {
  const c = make(256, 128), g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, 128);
  grd.addColorStop(0, '#ffffff');
  grd.addColorStop(0.5, '#f2ecdf');
  grd.addColorStop(0.84, '#c7bfb0');
  grd.addColorStop(1, '#8d8578');
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 128);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}

function makeBallShadowTexture() {
  const c = make(128, 128), g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 4, 64, 64, 60);
  grd.addColorStop(0, 'rgba(0,0,0,0.88)');
  grd.addColorStop(0.45, 'rgba(0,0,0,0.44)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(c);
}

// Hauteur exacte de la piste intérieure selon le rayon r (garantit 0 flottement de la bille !)
const BALL_R = 0.084;
function bowlY(r) {
  if (r <= 1.98) return 0.112;
  if (r <= 2.22) return 0.112 + ((r - 1.98) / 0.24) * 0.278;
  return 0.39 + ((r - 2.22) / 0.03) * 0.13;
}

function render3d(host, texture, canvas) {
  const context = canvas.getContext('webgl2', { antialias: true, alpha: true, powerPreference: 'low-power' });
  if (!context) throw new Error('WebGL indisponible');
  const renderer = new T.WebGLRenderer({ canvas, context, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(26, 1, 0.1, 80);
  camera.position.set(0, 9.6, 6.6);
  camera.lookAt(0, 0.12, 0);
  scene.environment = environment();
  scene.environmentIntensity = 1.45;

  const rotor = new T.Group();
  scene.add(rotor);

  const metal = (color, m = 0.82, r = 0.18) => new T.MeshStandardMaterial({ color, metalness: m, roughness: r, side: T.DoubleSide });
  const gold = metal(0xdfb35c, 0.9, 0.15);
  const brightGold = metal(0xffe49e, 0.92, 0.11);
  const wood = new T.MeshStandardMaterial({
    map: makeWoodTexture(),
    color: 0xffffff,
    metalness: 0.12,
    roughness: 0.24,
    side: T.DoubleSide
  });
  const trackMat = new T.MeshStandardMaterial({
    map: makeWoodTexture(),
    color: 0x6f3e26,
    metalness: 0.18,
    roughness: 0.28,
    side: T.DoubleSide
  });
  const coneMat = new T.MeshStandardMaterial({
    map: makeWoodTexture(),
    color: 0x5c2b16,
    metalness: 0.22,
    roughness: 0.22,
    side: T.DoubleSide
  });
  const ballMat = new T.MeshStandardMaterial({
    map: makeBallTexture(),
    color: 0xf7f2e7,
    metalness: 0.14,
    roughness: 0.06,
    envMapIntensity: 2.2
  });

  function add(geo, mat, parent = scene) { const o = new T.Mesh(geo, mat); parent.add(o); return o; }
  function lathe(profile, mat, parent) { return add(new T.LatheGeometry(profile.map(p => new T.Vector2(...p)), 160), mat, parent); }
  function ring(r, h, t, m, parent) { const o = add(new T.TorusGeometry(r, t, 12, 160), m, parent); o.rotation.x = Math.PI / 2; o.position.y = h; return o; }

  // Cuve extérieure en bois acajou verni
  lathe([[0,-0.34],[2.29,-0.34],[2.50,-0.17],[2.58,0.12],[2.58,0.46],[2.53,0.58],[2.45,0.61],[2.31,0.61],[2.24,0.54],[2.22,0.39],[1.98,0.112],[1.94,0]], wood);
  // Piste de bille inclinée lisse en bois poli
  lathe([[2.25,0.52],[2.22,0.39],[1.98,0.112],[1.95,0.105]], trackMat);

  // Garnitures & bagues laiton 24K
  ring(2.49, 0.585, 0.036, brightGold);
  ring(2.28, 0.585, 0.042, gold);
  ring(2.565, 0.46, 0.022, gold);
  ring(2.565, 0.05, 0.025, gold);
  ring(2.38, 0.608, 0.011, brightGold);
  ring(1.995, 0.116, 0.03, gold);
  ring(1.515, 0.122, 0.022, brightGold, rotor);
  ring(1.135, 0.148, 0.048, gold, rotor);

  // Cadran Européen PBR (reçoit lumières et reflets !)
  const tex = new T.CanvasTexture(texture);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 4);
  const faceMat = new T.MeshStandardMaterial({
    map: tex,
    metalness: 0.18,
    roughness: 0.32,
    envMapIntensity: 0.75
  });
  const face = add(new T.CircleGeometry(1.995, 180), faceMat, rotor);
  face.rotation.x = -Math.PI / 2;
  face.position.y = 0.108;

  // Halo lumineux discret sur la case gagnante quand la bille s'immobilise
  const winWedgeGeo = new T.RingGeometry(1.14, 1.98, 6, 1, Math.PI / 2 - step * 0.48, step * 0.96);
  const winWedgeMat = new T.MeshBasicMaterial({
    color: 0xffdc80,
    transparent: true,
    opacity: 0,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide
  });
  const winWedge = add(winWedgeGeo, winWedgeMat, rotor);
  winWedge.rotation.x = -Math.PI / 2;
  winWedge.position.y = 0.116;

  // Séparateurs métalliques (frets) des 37 alvéoles
  const bars = new T.InstancedMesh(new T.BoxGeometry(0.02, 0.095, 0.375), brightGold, 37);
  for (let i = 0; i < 37; i++) {
    const a = step * (i + 0.5);
    bars.setMatrixAt(i, new T.Matrix4().makeRotationY(-a).setPosition(1.325 * Math.sin(a), 0.148, -1.325 * Math.cos(a)));
  }
  rotor.add(bars);

  // 8 Déflecteurs losanges en laiton poli (4 verticaux, 4 horizontaux comme Monte-Carlo)
  for (let i = 0; i < 8; i++) {
    const a = i * tau / 8;
    const o = add(new T.OctahedronGeometry(0.072), brightGold);
    o.position.set(2.115 * Math.sin(a), bowlY(2.115) + 0.025, -2.115 * Math.cos(a));
    o.rotation.y = -a;
    o.scale.set(1.65, 0.72, i % 2 ? 1.15 : 0.75);
  }

  // Cône central en acajou verni + tourelle en croix laiton 24K
  lathe([[1.12,0.13],[1.04,0.23],[0.94,0.26],[0.55,0.42],[0.36,0.52],[0,0.52]], coneMat, rotor);
  ring(0.95, 0.265, 0.015, gold, rotor);
  ring(0.89, 0.292, 0.009, brightGold, rotor);
  ring(0.55, 0.42, 0.024, gold, rotor);
  lathe([[0.46,0.42],[0.43,0.50],[0.32,0.56],[0.28,0.60],[0.26,0.67],[0.17,0.72],[0.115,0.88],[0.10,1.15],[0,1.16]], gold, rotor);
  ring(0.29, 0.595, 0.04, brightGold, rotor);

  function sphere(r, m, p) { return add(new T.SphereGeometry(r, 42, 28), m, p); }
  sphere(0.155, brightGold, rotor).position.y = 1.16;
  for (let i = 0; i < 2; i++) {
    const a = i * Math.PI / 2;
    const b = add(new T.CylinderGeometry(0.036, 0.036, 1.32, 16), gold, rotor);
    b.rotation.z = Math.PI / 2;
    b.rotation.order = 'YZX';
    b.rotation.y = a;
    b.position.y = 0.92;
    for (const j of [-0.66, 0.66]) sphere(0.082, brightGold, rotor).position.set(j * Math.cos(a), 0.92, -j * Math.sin(a));
  }

  // Ombre portée de contact réelle sous la bille
  const ballShadowMat = new T.MeshBasicMaterial({ map: makeBallShadowTexture(), transparent: true, opacity: 0.82, depthWrite: false });
  const ballShadow = add(new T.CircleGeometry(0.135, 28), ballShadowMat);
  ballShadow.rotation.x = -Math.PI / 2;

  const ball = sphere(BALL_R, ballMat);

  // Éclairage studio chaud façon salle privée Monte-Carlo
  const keyLight = new T.DirectionalLight(0xfff1d4, 2.55);
  keyLight.position.set(-4.2, 7.8, 4.4);
  const rimLight = new T.DirectionalLight(0xd9e8ff, 1.5);
  rimLight.position.set(4.5, 4.2, -5.0);
  const fillLight = new T.HemisphereLight(0xfff8eb, 0x3b2618, 0.95);
  scene.add(keyLight, rimLight, fillLight);

  let lastW = 0, lastH = 0;
  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h || (w === lastW && h === lastH)) return;
    lastW = w; lastH = h;
    renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = 2 * Math.atan(Math.max(2.42, 2.8 / camera.aspect) / 11.7) * 180 / Math.PI;
    camera.updateProjectionMatrix();
  }
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(host);

  return {
    dispose() {
      observer.disconnect();
      renderer.dispose();
    },
    draw(a, b, r, y, highlightIdx = -1, highlightAlpha = 0) {
      rotor.rotation.y = -a;
      const bx = r * Math.sin(b), bz = -r * Math.cos(b);
      ball.position.set(bx, y, bz);

      const floorY = bowlY(r);
      const heightAbove = Math.max(0, y - BALL_R - floorY);
      ballShadow.position.set(bx + 0.016, floorY + 0.008, bz + 0.016);
      const sc = Math.max(0.55, 1 - heightAbove * 1.45);
      ballShadow.scale.set(sc, sc, 1);
      ballShadowMat.opacity = Math.max(0.22, 0.82 - heightAbove * 1.8);

      if (highlightIdx >= 0 && highlightAlpha > 0.01) {
        winWedge.rotation.z = -highlightIdx * step;
        winWedgeMat.opacity = highlightAlpha;
      } else {
        winWedgeMat.opacity = 0;
      }
      renderer.render(scene, camera);
    },
    setBallSkin(skin) {
      const cfg = BALL_MATERIALS[skin] || BALL_MATERIALS.ivory;
      ballMat.color.setHex(cfg.c);
      ballMat.metalness = cfg.m;
      ballMat.roughness = cfg.r;
    },
    setLightning(on) {
      keyLight.color.setHex(on ? 0xffe0a0 : 0xfff1d4);
      rimLight.color.setHex(on ? 0x8ed6ff : 0xd9e8ff);
      faceMat.envMapIntensity = on ? 1.15 : 0.75;
    }
  };
}

function fallback(host, t, c) {
  const g = c.getContext('2d');
  let material = BALL_MATERIALS.ivory, lightning = false;
  c.width = 1200;
  c.height = 1000;
  const disk = (r, k) => { g.fillStyle = k; g.beginPath(); g.arc(0, 0, r, 0, tau); g.fill(); };
  const grad = (...colors) => { const v = g.createLinearGradient(-540, -100, 540, 100); colors.forEach((s, i) => v.addColorStop(i / (colors.length - 1), s)); return v; };
  return {
    draw(a, b, r, _y, highlightIdx = -1, highlightAlpha = 0) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, 1200, 1000);
      g.translate(600, 474);
      g.scale(1, 0.82);
      const brass = grad('#854f1a', '#ffe8a1', '#9c6222', '#fff4cc', '#d49d44', '#ffefc2', '#7a4518');
      const wood = grad('#2b1107', '#632c16', '#3d190c', '#582512', '#210c05');
      g.translate(0, 54); disk(568, wood); g.translate(0, -28); disk(568, '#b88d44'); g.translate(0, -26);
      for (const [n, k] of [[568, brass], [556, wood], [534, brass], [528, '#2b130a'], [512, brass], [501, '#1b110c'], [454, brass]]) disk(n, k);
      for (let i = 0; i < 8; i++) {
        g.save();
        g.rotate(i * Math.PI / 4);
        g.translate(0, -476);
        g.scale(1.65, 0.78);
        g.rotate(Math.PI / 4);
        g.fillStyle = lightning ? '#bcefff' : brass;
        g.fillRect(-8, -8, 16, 16);
        g.restore();
      }
      g.save();
      g.rotate(a);
      g.drawImage(t, -450, -450, 900, 900);
      if (highlightIdx >= 0 && highlightAlpha > 0.01) {
        g.save();
        g.rotate(highlightIdx * step);
        g.fillStyle = `rgba(255,220,120,${highlightAlpha * 0.65})`;
        g.beginPath();
        g.arc(0, 0, 446, -Math.PI / 2 - step * 0.48, -Math.PI / 2 + step * 0.48);
        g.arc(0, 0, 256, -Math.PI / 2 + step * 0.48, -Math.PI / 2 - step * 0.48, true);
        g.closePath();
        g.fill();
        g.restore();
      }
      g.save();
      g.rotate(step / 2);
      g.fillStyle = brass;
      for (let i = 0; i < 37; i++) { g.fillRect(-2.2, -342, 4.4, 86); g.rotate(step); }
      g.restore();
      disk(256, brass); disk(242, wood); disk(198, brass); disk(194, '#24110a'); disk(104, brass); disk(88, wood); disk(66, brass);
      for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.fillStyle = '#e8c16c'; g.fillRect(0, -8, 144, 16); g.translate(144, 0); disk(18, '#ffdea6'); g.translate(-144, 0); }
      disk(34, brass);
      g.restore();
      g.translate(Math.sin(b) * 224 * r, -Math.cos(b) * 224 * r);
      g.translate(4, 6); disk(22, '#000a'); g.translate(-4, -6);
      const light = g.createRadialGradient(-7, -9, 1, 0, 0, 22);
      light.addColorStop(0, material.sheen);
      light.addColorStop(0.42, '#' + material.c.toString(16).padStart(6, '0'));
      light.addColorStop(1, '#5d5547');
      disk(21, light);
    },
    setBallSkin(skin) { material = BALL_MATERIALS[skin] || BALL_MATERIALS.ivory; },
    setLightning(on) { lightning = on; }
  };
}

export function init(host, onSfx) {
  const tex = dial();
  let canvas = make(100), view;
  let currentSkin = 'ivory', currentLightning = false;
  try {
    view = render3d(host, tex, canvas);
    host.dataset.mode = '3d';
  } catch {
    canvas = make(100);
    view = fallback(host, tex, canvas);
    host.dataset.mode = '2d';
  }
  host.append(canvas);

  const POCKET_R = 1.33;
  const POCKET_Y = bowlY(POCKET_R) + BALL_R;
  let angle = 0.4;
  let ball = -1.05;
  let rad = POCKET_R, h = POCKET_Y;
  let lockedPocketIdx = 0;
  let highlightAlpha = 0.42;
  let spin = null, prev = performance.now();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let frameId, lastDraw = 0;
  const schedule = () => {
    if (!frameId && host.clientWidth && !document.hidden && !reduced) frameId = requestAnimationFrame(frame);
  };

  function frame(now) {
    frameId = null;
    if (!host.clientWidth || document.hidden) { prev = now; return; }
    schedule();
    if (now - lastDraw < (spin ? 15 : 32)) return;
    lastDraw = now;
    const dt = Math.min(60, Math.max(1, now - prev));

    if (spin) {
      const s = spin;
      const t = Math.min(1, Math.max(0, (now - s.start) / s.duration));

      // Décélération progressive et réaliste du cylindre
      const rotorEase = 1 - Math.pow(1 - t, 1.85);
      angle = s.a + s.da * rotorEase;
      const pocketNow = angle + s.idx * step;

      // Décélération naturelle de la bille (100% monotone — jamais d'accélération en fin de course !)
      const ballEase = 1 - Math.pow(1 - t, 2.45);
      let rel = s.rel0 + s.relDelta * ballEase;
      let activeHighlight = -1;
      let hAlpha = 0;

      if (t < 0.50) {
        // Phase 1 : Rotation haute vitesse plaquée contre le rebord supérieur en acajou
        const u = t / 0.50;
        rad = 2.15 - 0.045 * (u * u);
        h = bowlY(rad) + BALL_R * 0.88;
      } else if (t < 0.70) {
        // Phase 2 : Perte de force centrifuge -> chute sur la piste inclinée + choc sur déflecteur
        const u = (t - 0.50) / 0.20;
        if (u > 0.12 && !s.deflectorSounded) {
          s.deflectorSounded = true;
          onSfx?.('deflector');
        }
        const dropEase = u * u * (3 - 2 * u);
        // Petit rebond radial au passage d'un déflecteur losange
        const kick = u < 0.35 ? Math.sin((u / 0.35) * Math.PI) * 0.055 : 0;
        rad = 2.105 - (2.105 - POCKET_R) * dropEase + kick;
        const hop = u < 0.45 ? Math.sin((u / 0.45) * Math.PI) * 0.045 : 0;
        h = bowlY(rad) + BALL_R * (0.88 + 0.12 * dropEase) + hop;
        // Micro-tremblement tangentiel amorti après le déflecteur
        rel += Math.sin(u * Math.PI * 3) * (1 - u) * 0.04;
      } else if (t < 0.94) {
        // Phase 3 : 3 rebonds amortis dans la couronne des alvéoles
        const u = (t - 0.70) / 0.24;
        const damp = Math.pow(1 - u, 2.15);
        const hop = Math.abs(Math.sin(u * 3 * Math.PI)) * damp;

        const bounceStep = Math.floor(u * 3);
        if (bounceStep > s.lastBounce && bounceStep <= 2) {
          s.lastBounce = bounceStep;
          onSfx?.('pocket', 0.82 - bounceStep * 0.24);
        }

        rad = POCKET_R + Math.sin(u * 3 * Math.PI) * 0.045 * damp;
        h = bowlY(rad) + BALL_R + hop * 0.068;
        // Légère oscillation de calage entre les frets
        rel += Math.sin(u * 4 * Math.PI) * 0.025 * damp;
      } else {
        // Phase 4 : Verrouillage net au centre de la case gagnante + halo doré
        const u = (t - 0.94) / 0.06;
        rad = POCKET_R;
        h = POCKET_Y;
        activeHighlight = s.idx;
        hAlpha = u * 0.55;
      }

      ball = pocketNow + rel;

      if (t >= 1) {
        angle = ((angle % tau) + tau) % tau;
        lockedPocketIdx = s.idx;
        ball = angle + lockedPocketIdx * step;
        rad = POCKET_R;
        h = POCKET_Y;
        highlightAlpha = 0.55;
        const done = s.resolve;
        spin = null;
        view.draw(angle, ball, rad, h, lockedPocketIdx, highlightAlpha);
        done();
        prev = now;
        return;
      }
      view.draw(angle, ball, rad, h, activeHighlight, hAlpha);
    } else {
      // Rotation de présentation fluide 24h/24, bille calée dans sa case gagnante
      angle = (angle + 0.00024 * dt) % tau;
      if (lockedPocketIdx >= 0) {
        ball = angle + lockedPocketIdx * step;
        rad = POCKET_R;
        h = POCKET_Y;
      }
      const pulse = 0.34 + 0.14 * Math.sin(now * 0.004);
      view.draw(angle, ball, rad, h, lockedPocketIdx, lockedPocketIdx >= 0 ? pulse : 0);
    }
    prev = now;
  }

  function refresh() {
    if (host.clientWidth) view.draw(angle, ball, rad, h, lockedPocketIdx, lockedPocketIdx >= 0 ? highlightAlpha : 0);
    schedule();
  }
  if (host.dataset.mode === '3d') {
    canvas.addEventListener('webglcontextlost', () => {
      view.dispose();
      const backup = make(100);
      view = fallback(host, tex, backup);
      view.setBallSkin(currentSkin);
      view.setLightning(currentLightning);
      canvas.replaceWith(backup);
      canvas = backup;
      host.dataset.mode = '2d';
      refresh();
    }, { once: true });
  }
  new ResizeObserver(refresh).observe(host);
  document.addEventListener('visibilitychange', refresh);

  const runSpin = (n, durationMs = 6200, alreadyElapsedMs = 0, deterministicAngle = null) => new Promise(resolve => {
    if (reduced) return resolve();
    spin?.resolve();
    schedule();
    const idx = Math.max(0, WHEEL_SEQ.indexOf(n));
    lockedPocketIdx = -1;
    const extra = deterministicAngle !== null ? deterministicAngle : (0.2 + Math.random() * 0.75) * tau;
    const da = 1.6 * tau + extra;
    const startPocket = angle + idx * step;
    const rel0 = ((ball - startPocket) % tau + tau) % tau;
    // Exactement 5 tours inverses relatifs pour atterrir pile au centre de l'alvéole
    const relDelta = -5 * tau - rel0;

    spin = {
      a: angle,
      da,
      idx,
      rel0,
      relDelta,
      deflectorSounded: alreadyElapsedMs > durationMs * 0.53,
      lastBounce: alreadyElapsedMs > durationMs * 0.75 ? 2 : 0,
      start: performance.now() - Math.max(0, alreadyElapsedMs),
      duration: Math.max(800, durationMs),
      resolve
    };
  });

  runSpin.setBallSkin = s => { currentSkin = s; view.setBallSkin(s); if (reduced) refresh(); };
  runSpin.setLightning = on => { currentLightning = on; view.setLightning(on); if (reduced) refresh(); };
  runSpin.snapToNumber = n => {
    spin?.resolve();
    spin = null;
    lockedPocketIdx = Math.max(0, WHEEL_SEQ.indexOf(n));
    ball = angle + lockedPocketIdx * step;
    rad = POCKET_R;
    h = POCKET_Y;
    highlightAlpha = 0.45;
    refresh();
  };
  return runSpin;
}
