// LE ROYAL GOLD — Roue Européenne 3D Classique Fixe (Zéro mouvement de caméra, rotation fluide 24/7, synchronisation Direct & 7 Billes 3D de Prestige)
import * as T from './three-core.js';

import { WHEEL_SEQ } from './state.js?v=rg10';
const tau = 2 * Math.PI, step = tau / 37;
const make = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

function dial() {
  const c = make(2048), g = c.getContext('2d');
  g.translate(1024, 1024);
  g.scale(512, 512);
  const circle = (r, color) => { g.fillStyle = color; g.beginPath(); g.arc(0, 0, r, 0, tau); g.fill(); };
  circle(2, '#d8b66f');
  for (let i = 0; i < 37; i++) {
    const color = i === 0 ? '#00a876' : i % 2 ? '#d9233e' : '#14141c';
    g.save();
    g.rotate(i * step);
    for (const [a, b, k] of [[1.53, 1.98, color], [1.145, 1.51, color]]) {
      g.beginPath();
      g.arc(0, 0, b, -Math.PI / 2 - step * 0.493, -Math.PI / 2 + step * 0.493);
      g.arc(0, 0, a, -Math.PI / 2 + step * 0.493, -Math.PI / 2 - step * 0.493, true);
      g.closePath();
      g.fillStyle = k;
      g.fill();
    }
    g.scale(1 / 512, 1 / 512);
    g.fillStyle = '#fff9ee';
    g.font = 'bold 92px Arial';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(WHEEL_SEQ[i], 0, -898);
    g.restore();
  }
  const shade = g.createRadialGradient(0, 0, 1.1, 0, 0, 2);
  for (const [p, v] of [[0, 0.78], [0.33, 0.22], [0.46, 0.66], [0.49, 0], [0.94, 0.04], [1, 0.46]]) {
    shade.addColorStop(p, `rgba(6,3,16,${v})`);
  }
  circle(2, shade);
  circle(1.13, '#1a1622');
  return c;
}

function environment() {
  const c = make(1024, 512), g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 512);
  ['#fff8df', '#72695a', '#35312c', '#151515', '#c8b896', '#202020', '#0e0e0e'].forEach((v, i) => grad.addColorStop(i / 6, v));
  g.fillStyle = grad;
  g.fillRect(0, 0, 1024, 512);
  for (const i of [25, 156, 380, 550, 720, 950]) {
    g.fillStyle = i % 3 ? '#fff3d1' : '#f2eee6';
    g.fillRect(i, 50, 73, 203);
    g.fillRect(i + 79, 90, 6, 170);
  }
  const t = new T.CanvasTexture(c);
  t.mapping = T.EquirectangularReflectionMapping;
  t.colorSpace = T.SRGBColorSpace;
  return t;
}

export const BALL_MATERIALS = {
  ivory:    { c: 0xf4efe2, m: 0.22, r: 0.08, sheen: '#fff9eb', shadow: 0.72 },
  gold:     { c: 0xffc94a, m: 0.94, r: 0.09, sheen: '#fff6c4', shadow: 0.75 },
  chrome:   { c: 0xdce4ee, m: 0.98, r: 0.05, sheen: '#ffffff', shadow: 0.75 },
  sapphire: { c: 0x247eff, m: 0.65, r: 0.07, sheen: '#b8eeff', shadow: 0.72 },
  ruby:     { c: 0xe0183c, m: 0.62, r: 0.08, sheen: '#ffc2cc', shadow: 0.72 },
  emerald:  { c: 0x12bf78, m: 0.62, r: 0.08, sheen: '#bdffe4', shadow: 0.72 },
  diamond:  { c: 0xdaf6ff, m: 0.88, r: 0.03, sheen: '#ffffff', shadow: 0.7 }
};

function makeBallTexture() {
  const c = make(256, 128), g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, 128);
  grd.addColorStop(0, '#ffffff');
  grd.addColorStop(0.45, '#ece5d6');
  grd.addColorStop(0.8, '#b5ac9c');
  grd.addColorStop(1, '#7a7265');
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 128);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}

function makeBallShadowTexture() {
  const c = make(128, 128), g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 4, 64, 64, 60);
  grd.addColorStop(0, 'rgba(0,0,0,0.82)');
  grd.addColorStop(0.45, 'rgba(0,0,0,0.42)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const t = new T.CanvasTexture(c);
  return t;
}

function render3d(host, texture, canvas) {
  const context = canvas.getContext('webgl2', { antialias: true, alpha: true, powerPreference: 'low-power' });
  if (!context) throw new Error('WebGL indisponible');
  const renderer = new T.WebGLRenderer({ canvas, context, antialias: true, alpha: true, powerPreference: 'low-power' });
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(26, 1, 0.1, 80);
  // Caméra 100 % FIXE et CLASSIQUE : ne bouge jamais, ne zoome jamais, zéro tremblement !
  camera.position.set(0, 9.7, 6.7);
  camera.lookAt(0, 0.105, 0);
  scene.environment = environment();
  scene.environmentIntensity = 1.35;

  const rotor = new T.Group();
  scene.add(rotor);

  const metal = (color, m = 0.72, r = 0.21) => new T.MeshStandardMaterial({ color, metalness: m, roughness: r, side: T.DoubleSide });
  const gold = metal(0xffcc79, 0.86, 0.16);
  const edge = metal(0xffe7ab, 0.78, 0.13);
  const shell = metal(0x212024, 0.58, 0.28);
  const black = metal(0x0f0f12, 0.45, 0.3);
  const centerMat = metal(0x1e1c24, 0.58, 0.24);
  const ballMat = new T.MeshStandardMaterial({
    map: makeBallTexture(),
    color: 0xf4efe2,
    metalness: 0.22,
    roughness: 0.08,
    envMapIntensity: 2.1
  });

  function add(geo, mat, parent = scene) { const o = new T.Mesh(geo, mat); parent.add(o); return o; }
  function lathe(profile, mat, parent) { return add(new T.LatheGeometry(profile.map(p => new T.Vector2(...p)), 160), mat, parent); }
  function ring(r, h, t, m, parent) { const o = add(new T.TorusGeometry(r, t, 10, 160), m, parent); o.rotation.x = Math.PI / 2; o.position.y = h; return o; }

  lathe([[0,-0.31],[2.28,-0.31],[2.48,-0.17],[2.56,0.12],[2.56,0.45],[2.51,0.56],[2.44,0.59],[2.31,0.59],[2.23,0.54],[2.22,0.39],[2,0.118],[1.95,0]], shell);
  lathe([[2.24,0.51],[2.21,0.34],[2.01,0.102],[1.97,0.1]], black);
  ring(2.48, 0.57, 0.033, edge);
  ring(2.27, 0.576, 0.043, gold);
  ring(2.54, 0.46, 0.022, gold);
  ring(2.54, 0.05, 0.024, gold);
  ring(2.55, 0.18, 0.029, new T.MeshBasicMaterial({ color: 0xcba668 }));
  ring(2.37, 0.593, 0.009, edge);
  ring(2.01, 0.117, 0.033, gold);
  ring(1.525, 0.119, 0.022, gold, rotor);
  ring(1.135, 0.145, 0.05, edge, rotor);

  const tex = new T.CanvasTexture(texture);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  const face = add(new T.CircleGeometry(2, 180), new T.MeshBasicMaterial({ map: tex }), rotor);
  face.rotation.x = -Math.PI / 2;
  face.position.y = 0.1;

  const bars = new T.InstancedMesh(new T.BoxGeometry(0.016, 0.095, 0.38), edge, 37);
  for (let i = 0; i < 37; i++) {
    const a = step * (i + 0.5);
    bars.setMatrixAt(i, new T.Matrix4().makeRotationY(-a).setPosition(1.33 * Math.sin(a), 0.145, -1.33 * Math.cos(a)));
  }
  rotor.add(bars);

  for (let i = 0; i < 8; i++) {
    const a = i * tau / 8;
    const o = add(new T.OctahedronGeometry(0.078), edge);
    o.position.set(2.127 * Math.sin(a), 0.31, -2.127 * Math.cos(a));
    o.rotation.y = -a;
    o.scale.x = 1.65;
  }

  lathe([[1.12,0.13],[1.04,0.23],[0.94,0.26],[0.55,0.41],[0.36,0.51],[0,0.51]], centerMat, rotor);
  ring(0.95, 0.26, 0.014, gold, rotor);
  ring(0.89, 0.286, 0.008, edge, rotor);
  ring(0.55, 0.41, 0.023, gold, rotor);
  lathe([[0.46,0.41],[0.43,0.5],[0.32,0.56],[0.28,0.6],[0.26,0.66],[0.17,0.71],[0.115,0.86],[0.1,1.13],[0,1.14]], gold, rotor);
  ring(0.29, 0.59, 0.041, edge, rotor);

  function sphere(r, m, p) { return add(new T.SphereGeometry(r, 42, 28), m, p); }
  sphere(0.16, edge, rotor).position.y = 1.14;
  for (let i = 0; i < 2; i++) {
    const a = i * Math.PI / 2;
    const b = add(new T.CylinderGeometry(0.036, 0.036, 1.29, 16), gold, rotor);
    b.rotation.z = Math.PI / 2;
    b.rotation.order = 'YZX';
    b.rotation.y = a;
    b.position.y = 0.91;
    for (const j of [-0.64, 0.64]) sphere(0.081, edge, rotor).position.set(j * Math.cos(a), 0.91, -j * Math.sin(a));
  }

  // Ombre portée de contact réelle sous la bille + bille haute résolution réaliste (0.086)
  const ballShadowMat = new T.MeshBasicMaterial({ map: makeBallShadowTexture(), transparent: true, opacity: 0.78, depthWrite: false });
  const ballShadow = add(new T.CircleGeometry(0.135, 28), ballShadowMat);
  ballShadow.rotation.x = -Math.PI / 2;

  const ball = sphere(0.086, ballMat);
  const keyLight = new T.DirectionalLight(0xfff6eb, 2.35);
  keyLight.position.set(-4, 7, 4);
  const fillLight = new T.DirectionalLight(0xeeeeee, 1.9);
  fillLight.position.set(3, 3, -5);
  scene.add(keyLight, fillLight, new T.HemisphereLight(0xffffff, 0x999999, 1.1));

  let lastW = 0, lastH = 0;
  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h || (w === lastW && h === lastH)) return;
    lastW = w; lastH = h;
    renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = 2 * Math.atan(Math.max(2.4, 2.78 / camera.aspect) / 11.78) * 180 / Math.PI;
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
    draw(a, b, r, y) {
      rotor.rotation.y = -a;
      const bx = r * Math.sin(b), bz = -r * Math.cos(b);
      ball.position.set(bx, y, bz);
      // L'ombre suit la piste/alvéole et s'atténue quand la bille rebondit en l'air
      const floorY = r > 1.7 ? 0.315 : 0.118;
      const heightAbove = Math.max(0, y - 0.086 - floorY);
      ballShadow.position.set(bx + 0.018, floorY + 0.005, bz + 0.018);
      const sc = Math.max(0.55, 1 - heightAbove * 1.4);
      ballShadow.scale.set(sc, sc, 1);
      ballShadowMat.opacity = Math.max(0.25, 0.78 - heightAbove * 1.6);
      renderer.render(scene, camera);
    },
    setBallSkin(skin) {
      const cfg = BALL_MATERIALS[skin] || BALL_MATERIALS.ivory;
      ballMat.color.setHex(cfg.c);
      ballMat.metalness = cfg.m;
      ballMat.roughness = cfg.r;
    },
    setLightning(on) {
      keyLight.color.setHex(on ? 0xffe4b5 : 0xfff6eb);
      fillLight.color.setHex(on ? 0x9ad8ff : 0xeeeeee);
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
    draw(a, b, r) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, 1200, 1000);
      g.translate(600, 474);
      g.scale(1, 0.82);
      const brass = grad('#945322', '#ffeda9', '#9b5729', '#fff6ce', '#dda050', '#fff3c9', '#854121');
      const ink = grad('#131e1a', '#434945', '#222826', '#36413c', '#0b1210');
      g.translate(0, 56); disk(566, ink); g.translate(0, -29); disk(566, '#cba668'); g.translate(0, -27);
      for (const [n, k] of [[566, brass], [555, ink], [534, brass], [531, ink], [513, brass], [501, '#151519'], [455, brass]]) disk(n, k);
      for (let i = 0; i < 8; i++) {
        g.save();
        g.rotate(i * Math.PI / 4);
        g.translate(0, -477);
        g.scale(1.7, .8);
        g.rotate(Math.PI / 4);
        g.fillStyle = lightning ? '#bcefff' : brass;
        g.fillRect(-8, -8, 16, 16);
        g.restore();
      }
      g.save();
      g.rotate(a);
      g.drawImage(t, -450, -450, 900, 900);
      g.save();
      g.rotate(step / 2);
      g.fillStyle = brass;
      for (let i = 0; i < 37; i++) {
        g.fillRect(-2, -344, 4, 88);
        g.rotate(step);
      }
      g.restore();
      disk(256, brass); disk(243, ink); disk(198, brass); disk(194, ink); disk(102, brass); disk(87, ink); disk(66, brass);
      for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.fillStyle = '#ffce83'; g.fillRect(0, -8, 143, 16); g.translate(142, 0); disk(18, '#ffdea6'); g.translate(-142, 0); }
      disk(35, brass);
      g.restore();
      g.translate(Math.sin(b) * 225 * r, -Math.cos(b) * 225 * r);
      g.translate(4, 6);
      disk(23, '#0009');
      g.translate(-4, -6);
      const light = g.createRadialGradient(-7, -9, 1, 0, 0, 23);
      light.addColorStop(0, material.sheen);
      light.addColorStop(.4, '#' + material.c.toString(16).padStart(6, '0'));
      light.addColorStop(1, '#625a4b');
      disk(22, light);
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

  let angle = 0.4;
  let ball = -1.05;
  let rad = 2.14, h = 0.39;
  let lockedPocketIdx = 0;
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

      // Décélération douce et continue du cylindre jusqu'à sa vitesse de croisière
      const rotorEase = 1 - Math.pow(1 - t, 1.7);
      angle = s.a + s.da * rotorEase;
      const pocketNow = angle + s.idx * step;

      // Décélération continue et naturelle de la bille (aucun détour ni accélération en fin de course !)
      const ballEase = 1 - Math.pow(1 - t, 2.35);
      const rel = s.rel0 + s.relDelta * ballEase;

      if (t < 0.54) {
        rad = 2.13 - 0.02 * (t / 0.54);
        h = 0.41;
      } else if (t < 0.72) {
        const u = (t - 0.54) / 0.18;
        if (!s.deflectorSounded) {
          s.deflectorSounded = true;
          onSfx?.('deflector');
        }
        rad = 2.11 - 0.78 * (u * u * (3 - 2 * u));
        h = 0.41 - 0.207 * u + Math.abs(Math.sin(u * Math.PI * 1.5)) * 0.035;
      } else {
        const u = (t - 0.72) / 0.28;
        const damp = Math.pow(1 - u, 2.5);
        const hop = Math.abs(Math.sin(u * 2.5 * Math.PI)) * damp;

        const bounceStep = Math.floor(u * 2.4);
        if (bounceStep > s.lastBounce && bounceStep <= 2) {
          s.lastBounce = bounceStep;
          onSfx?.('pocket', 0.8 - bounceStep * 0.25);
        }

        rad = 1.33 + hop * 0.045;
        h = 0.203 + hop * 0.055;
      }

      // Position exacte = angle réel de la case gagnante + angle relatif décroissant jusqu'à 0
      ball = pocketNow + rel;

      if (t >= 1) {
        angle = ((angle % tau) + tau) % tau;
        lockedPocketIdx = s.idx;
        ball = angle + lockedPocketIdx * step;
        rad = 1.33;
        h = 0.203;
        const done = s.resolve;
        spin = null;
        view.draw(angle, ball, rad, h);
        done();
        prev = now;
        return;
      }
      view.draw(angle, ball, rad, h);
    } else {
      // Rotation classique douce et continue 24h/24, bille posée dans sa case
      angle = (angle + 0.00028 * dt) % tau;
      if (lockedPocketIdx >= 0) {
        ball = angle + lockedPocketIdx * step;
        rad = 1.33;
        h = 0.203;
      }
      view.draw(angle, ball, rad, h);
    }
    prev = now;
  }

  function refresh() {
    if (host.clientWidth) view.draw(angle, ball, rad, h);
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
    const da = 1.5 * tau + extra;
    const startPocket = angle + idx * step;
    const rel0 = ((ball - startPocket) % tau + tau) % tau;
    // Exactement 5 tours inverses relatifs pour atterrir pile dans l'alvéole (rel = -5*tau ≡ 0 mod tau)
    const relDelta = -5 * tau - rel0;

    spin = {
      a: angle,
      da,
      idx,
      rel0,
      relDelta,
      deflectorSounded: alreadyElapsedMs > durationMs * 0.56,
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
    rad = 1.33; h = 0.203;
    refresh();
  };
  return runSpin;
}
