// NOVA EMPIRE — Roue Européenne 3D Three.js : Rotation perpétuelle, Physique 360° réelle, Rebonds Déflecteurs/Alvéoles, Caméra Dynamique & Skins Bille
import * as T from './three-core.js';

export const WHEEL_SEQ = [0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
const tau = 2 * Math.PI, step = tau / 37;
const make = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

function dial() {
  const c = make(2048), g = c.getContext('2d');
  g.translate(1024, 1024);
  g.scale(512, 512);
  const circle = (r, color) => { g.fillStyle = color; g.beginPath(); g.arc(0, 0, r, 0, tau); g.fill(); };
  circle(2, '#d8b66f');
  for (let i = 0; i < 37; i++) {
    const color = i === 0 ? '#00b884' : i % 2 ? '#e82946' : '#14141c';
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

function render3d(host, texture, canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(26, 1, 0.1, 80);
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
  const ballMat = new T.MeshStandardMaterial({ color: 0xffffff, metalness: 0.14, roughness: 0.14 });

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

  // Halo lumineux doré sous l'alvéole gagnante
  const pocketGlowMat = new T.MeshBasicMaterial({ color: 0xffe082, side: T.DoubleSide });
  const pocketGlow = add(new T.TorusGeometry(0.14, 0.022, 8, 28), pocketGlowMat, rotor);
  pocketGlow.rotation.x = Math.PI / 2;
  pocketGlow.visible = false;

  const bars = new T.InstancedMesh(new T.BoxGeometry(0.016, 0.095, 0.38), edge, 37);
  for (let i = 0; i < 37; i++) {
    const a = step * (i + 0.5);
    bars.setMatrixAt(i, new T.Matrix4().makeRotationY(-a).setPosition(1.33 * Math.sin(a), 0.145, -1.33 * Math.cos(a)));
  }
  rotor.add(bars);

  const deflectors = [];
  for (let i = 0; i < 8; i++) {
    const a = i * tau / 8;
    const o = add(new T.OctahedronGeometry(0.078), edge);
    o.position.set(2.127 * Math.sin(a), 0.31, -2.127 * Math.cos(a));
    o.rotation.y = -a;
    o.scale.x = 1.65;
    deflectors.push(o);
  }

  lathe([[1.12,0.13],[1.04,0.23],[0.94,0.26],[0.55,0.41],[0.36,0.51],[0,0.51]], centerMat, rotor);
  ring(0.95, 0.26, 0.014, gold, rotor);
  ring(0.89, 0.286, 0.008, edge, rotor);
  ring(0.55, 0.41, 0.023, gold, rotor);
  lathe([[0.46,0.41],[0.43,0.5],[0.32,0.56],[0.28,0.6],[0.26,0.66],[0.17,0.71],[0.115,0.86],[0.1,1.13],[0,1.14]], gold, rotor);
  ring(0.29, 0.59, 0.041, edge, rotor);

  function sphere(r, m, p) { return add(new T.SphereGeometry(r, 28, 18), m, p); }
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

  const ball = sphere(0.103, ballMat);
  const keyLight = new T.DirectionalLight(0xfff6eb, 2.35);
  keyLight.position.set(-4, 7, 4);
  const fillLight = new T.DirectionalLight(0xeeeeee, 1.9);
  fillLight.position.set(3, 3, -5);
  scene.add(keyLight, fillLight, new T.HemisphereLight(0xffffff, 0x999999, 1.1));

  let baseFov = 26;
  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    baseFov = 2 * Math.atan(Math.max(2.4, 2.78 / camera.aspect) / 11.78) * 180 / Math.PI;
    camera.fov = baseFov;
    camera.updateProjectionMatrix();
  }
  resize();
  new ResizeObserver(resize).observe(host);

  return {
    draw(a, b, r, y, camZoom = 0, winIdx = -1, hitDeflector = -1) {
      rotor.rotation.y = -a;
      const bx = r * Math.sin(b), bz = -r * Math.cos(b);
      ball.position.set(bx, y, bz);

      // Travelling cinématique doux vers l'action pendant les rebonds
      if (camZoom > 0.001) {
        camera.position.set(bx * 0.22 * camZoom, 9.7 - 1.15 * camZoom, 6.7 - 0.95 * camZoom);
        camera.lookAt(bx * 0.18 * camZoom, 0.12, bz * 0.18 * camZoom);
      } else {
        camera.position.set(0, 9.7, 6.7);
        camera.lookAt(0, 0.105, 0);
      }

      // Flash subtil du losange déflecteur heurté
      deflectors.forEach((d, idx) => {
        const s = idx === hitDeflector ? 1.32 : 1;
        d.scale.set(1.65 * s, s, s);
      });

      // Halo sous la case gagnante
      if (winIdx >= 0) {
        const wa = winIdx * step;
        pocketGlow.visible = true;
        pocketGlow.position.set(1.33 * Math.sin(wa), 0.165, -1.33 * Math.cos(wa));
      } else {
        pocketGlow.visible = false;
      }

      renderer.render(scene, camera);
    },
    setBallSkin(skin) {
      const cfg = {
        ivory: { c: 0xffffff, m: 0.12, r: 0.14 },
        gold:  { c: 0xffd56b, m: 0.88, r: 0.13 },
        comet: { c: 0x8beeff, m: 0.45, r: 0.08 },
        ember: { c: 0xff7b29, m: 0.52, r: 0.12 }
      }[skin] || { c: 0xffffff, m: 0.12, r: 0.14 };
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
      const ink = grad('#1a1025', '#444444', '#222222', '#555555', '#100c21');
      g.translate(0, 56); disk(566, ink); g.translate(0, -29); disk(566, '#cba668'); g.translate(0, -27);
      for (const [n, k] of [[566, brass], [555, ink], [513, brass], [501, '#171323'], [455, brass]]) disk(n, k);
      g.save();
      g.rotate(a);
      g.drawImage(t, -450, -450, 900, 900);
      disk(256, brass); disk(243, ink); disk(198, brass); disk(194, ink); disk(102, brass); disk(87, ink); disk(66, brass);
      for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.fillStyle = '#ffce83'; g.fillRect(0, -8, 143, 16); g.translate(142, 0); disk(18, '#ffdea6'); g.translate(-142, 0); }
      disk(35, brass);
      g.restore();
      g.translate(Math.sin(b) * 225 * r, -Math.cos(b) * 225 * r);
      disk(22, '#fffdfa');
    },
    setBallSkin() {},
    setLightning() {}
  };
}

export function init(host, onSfx) {
  const tex = dial();
  let canvas = make(100), view;
  try {
    view = render3d(host, tex, canvas);
    host.dataset.mode = '3d';
  } catch {
    canvas = make(100);
    view = fallback(host, tex, canvas);
    host.dataset.mode = '2d';
  }
  host.append(canvas);

  let angle = Math.random() * tau;
  let ball = -1.05;
  let rad = 2.14, h = 0.39;
  let lockedPocketIdx = -1; // Une fois tombée, la bille tourne AVEC son alvéole comme en vrai !
  let spin = null, prev = performance.now();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function frame(now) {
    requestAnimationFrame(frame);
    if (!host.clientWidth || document.hidden) { prev = now; return; }
    const dt = Math.min(60, Math.max(1, now - prev));

    if (spin) {
      const s = spin;
      const t = Math.min(1, (now - s.start) / s.duration);
      // Décélération réaliste du rotor qui CONTINUE à tourner jusqu'à sa vitesse de croisière
      const rotorEase = 1 - Math.pow(1 - t, 2.15);
      angle = s.a + s.da * rotorEase;

      // Cinématique balistique de la bille : piste haute -> choc déflecteur -> rebonds dans les alvéoles -> verrouillage dans l'alvéole en mouvement
      const ballEase = 1 - Math.pow(1 - t, 2.45);
      let rawBall = s.b + s.db * ballEase;

      let camZoom = 0;
      let hitDef = -1;

      if (t < 0.48) {
        // Phase 1 : Piste haute rapide
        rad = 2.14 - 0.03 * (t / 0.48);
        h = 0.41;
      } else if (t < 0.68) {
        // Phase 2 : Choc sur l'un des 8 losanges déflecteurs dorés + chute vers la couronne
        const u = (t - 0.48) / 0.20;
        if (!s.deflectorSounded) {
          s.deflectorSounded = true;
          onSfx?.('deflector');
        }
        if (u < 0.35) hitDef = s.deflectorIdx;
        const kick = Math.sin(u * Math.PI) * 0.085;
        rad = 2.11 - 0.78 * (u * u * (3 - 2 * u)) + kick;
        h = 0.41 - 0.21 * u + Math.abs(Math.sin(u * Math.PI * 2)) * 0.09;
        rawBall += Math.sin(u * Math.PI * 2) * 0.06 * s.jitterDir;
        camZoom = Math.sin(u * Math.PI * 0.5) * 0.75;
      } else {
        // Phase 3 : Rebonds amortis sur les séparateurs métalliques (frets) avant verrouillage dans l'alvéole n
        const u = (t - 0.68) / 0.32;
        const damp = Math.pow(1 - u, 2.1);
        const bounceFreq = 3.5 * Math.PI;
        const fretBounce = Math.sin(u * bounceFreq) * damp * 0.14 * s.jitterDir;
        const hop = Math.abs(Math.sin(u * bounceFreq)) * damp;

        const bounceStep = Math.floor(u * 3.4);
        if (bounceStep > s.lastBounce && bounceStep <= 3) {
          s.lastBounce = bounceStep;
          onSfx?.('pocket', 1 - bounceStep * 0.23);
        }

        const pocketNow = angle + s.idx * step;
        // Interpolation progressive vers l'alvéole réelle en rotation + rebond angulaire sur les cloisons
        const lockBlend = u * u * (3 - 2 * u);
        rawBall = rawBall * (1 - lockBlend) + pocketNow * lockBlend + fretBounce;
        rad = 1.33 + hop * 0.11;
        h = 0.203 + hop * 0.115;
        camZoom = 0.75 * Math.sin((1 - u * 0.45) * Math.PI * 0.5);
      }

      ball = rawBall;

      if (t >= 1) {
        angle = ((angle % tau) + tau) % tau;
        lockedPocketIdx = s.idx;
        ball = angle + lockedPocketIdx * step;
        rad = 1.33;
        h = 0.203;
        const done = s.resolve;
        spin = null;
        view.draw(angle, ball, rad, h, 0, lockedPocketIdx, -1);
        done();
        prev = now;
        return;
      }
      view.draw(angle, ball, rad, h, reduced ? 0 : camZoom, t > 0.92 ? s.idx : -1, hitDef);
    } else {
      // Rotation perpétuelle de vrai casino (jamais figée après un tour !)
      if (!reduced) {
        angle = (angle + 0.00024 * dt) % tau;
        if (lockedPocketIdx >= 0) {
          ball = angle + lockedPocketIdx * step;
          rad = 1.33;
          h = 0.203;
        }
      }
      if (now - prev >= 28 || !reduced) {
        view.draw(angle, ball, rad, h, 0, lockedPocketIdx, -1);
      }
    }
    prev = now;
  }

  requestAnimationFrame(frame);
  new ResizeObserver(() => {
    if (host.clientWidth) view.draw(angle, ball, rad, h, 0, lockedPocketIdx, -1);
  }).observe(host);

  const runSpin = n => new Promise(resolve => {
    const idx = Math.max(0, WHEEL_SEQ.indexOf(n));
    lockedPocketIdx = -1;
    // Angle final du rotor 100 % libre sur 360° (plus JAMAIS bloqué à Math.PI / 6h !)
    const extraAngle = (0.15 + Math.random() * 0.85) * tau;
    const da = (2 + Math.floor(Math.random() * 2)) * tau + extraAngle;
    const finalRotor = angle + da;
    const finalPocket = finalRotor + idx * step;
    // La bille tourne en sens inverse de 5 à 7 tours complets jusqu'à l'angle réel de l'alvéole
    const turns = 5 + Math.floor(Math.random() * 2);
    const delta = ((ball - finalPocket) % tau + tau) % tau;
    const db = -turns * tau - delta;
    // Losange déflecteur le plus proche au moment de la descente (t ≈ 0.5)
    const midBall = ball + db * (1 - Math.pow(0.5, 2.45));
    const deflectorIdx = ((Math.round(midBall / (tau / 8)) % 8) + 8) % 8;

    spin = {
      a: angle,
      b: ball,
      da,
      db,
      idx,
      deflectorIdx,
      jitterDir: Math.random() < 0.5 ? 1 : -1,
      deflectorSounded: false,
      lastBounce: 0,
      start: performance.now(),
      duration: reduced ? 360 : 4950,
      resolve
    };
  });

  runSpin.setBallSkin = s => view.setBallSkin(s);
  runSpin.setLightning = on => view.setLightning(on);
  return runSpin;
}
