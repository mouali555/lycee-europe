// LE ROYAL GOLD — Roue Européenne 3D Monte-Carlo (100% WebGL Three.js exports vérifiés)
// Acajou verni PBR + bumpMap, laiton brossé 24K, piste & alvéoles réalistes, physique de contact & rebonds amortis
import * as T from './three-core.js';
import { WHEEL_SEQ } from './state.js?v=rg13';

const tau = 2 * Math.PI;
const step = tau / 37;
const make = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const REDS = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);

// Texture bois acajou verni haute définition (albedo + bump)
function makeWoodTextures() {
  const c = make(1024, 512), g = c.getContext('2d');
  const b = make(1024, 512), bg = b.getContext('2d');
  const base = g.createLinearGradient(0, 0, 1024, 0);
  base.addColorStop(0, '#3a170a');
  base.addColorStop(0.22, '#692d16');
  base.addColorStop(0.48, '#2d1107');
  base.addColorStop(0.76, '#6e3119');
  base.addColorStop(1, '#3a170a');
  g.fillStyle = base;
  g.fillRect(0, 0, 1024, 512);
  bg.fillStyle = '#808080';
  bg.fillRect(0, 0, 1024, 512);

  for (let i = 0; i < 200; i++) {
    const y = (i / 200) * 512;
    const amp = 4 + (i % 7) * 1.4;
    const dark = i % 3 === 0;
    g.strokeStyle = dark
      ? `rgba(14, 4, 1, ${0.14 + (i % 5) * 0.03})`
      : `rgba(170, 82, 34, ${0.06 + (i % 4) * 0.02})`;
    g.lineWidth = 1 + (i % 4);
    bg.strokeStyle = dark ? 'rgba(60,60,60,0.45)' : 'rgba(200,200,200,0.3)';
    bg.lineWidth = g.lineWidth;
    g.beginPath(); bg.beginPath();
    g.moveTo(0, y); bg.moveTo(0, y);
    for (let x = 0; x <= 1024; x += 48) {
      const yy = y + Math.sin(x * 0.009 + i * 0.37) * amp + Math.cos(x * 0.021 - i * 0.2) * 2;
      g.lineTo(x, yy); bg.lineTo(x, yy);
    }
    g.stroke(); bg.stroke();
  }

  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  const bump = new T.CanvasTexture(b);
  return { map, bump };
}

// Cadran Européen ultra-net 2048x2048 + relief des séparateurs
function dial() {
  const c = make(2048), g = c.getContext('2d');
  g.translate(1024, 1024);
  g.scale(512, 512);
  const circle = (r, color) => { g.fillStyle = color; g.beginPath(); g.arc(0, 0, r, 0, tau); g.fill(); };

  // Anneau laiton riche entre toutes les cases
  circle(2.0, '#c89b49');

  for (let i = 0; i < 37; i++) {
    const n = WHEEL_SEQ[i];
    const outerCol = n === 0 ? '#068c5a' : REDS.has(n) ? '#b8152b' : '#13161d';
    const outerHi  = n === 0 ? '#0ea66e' : REDS.has(n) ? '#d6243d' : '#232833';
    const pocketCol = n === 0 ? '#035737' : REDS.has(n) ? '#7a0a1a' : '#090b0f';

    g.save();
    g.rotate(i * step);

    // Piste extérieure des numéros avec léger dégradé radial
    const rg = g.createRadialGradient(0, 0, 1.51, 0, 0, 1.99);
    rg.addColorStop(0, outerCol);
    rg.addColorStop(0.65, outerHi);
    rg.addColorStop(1, outerCol);
    g.beginPath();
    g.arc(0, 0, 1.985, -Math.PI / 2 - step * 0.486, -Math.PI / 2 + step * 0.486);
    g.arc(0, 0, 1.525, -Math.PI / 2 + step * 0.486, -Math.PI / 2 - step * 0.486, true);
    g.closePath();
    g.fillStyle = rg;
    g.fill();

    // Cuvette interne de l'alvéole (plus sombre, effet de profondeur)
    g.beginPath();
    g.arc(0, 0, 1.505, -Math.PI / 2 - step * 0.478, -Math.PI / 2 + step * 0.478);
    g.arc(0, 0, 1.14, -Math.PI / 2 + step * 0.478, -Math.PI / 2 - step * 0.478, true);
    g.closePath();
    g.fillStyle = pocketCol;
    g.fill();

    // Filet or séparateur précis
    g.strokeStyle = 'rgba(255, 224, 148, 0.85)';
    g.lineWidth = 0.011;
    g.beginPath();
    g.moveTo(Math.sin(step * 0.5) * 1.51, -Math.cos(step * 0.5) * 1.51);
    g.lineTo(Math.sin(step * 0.5) * 1.99, -Math.cos(step * 0.5) * 1.99);
    g.stroke();

    // Chiffre sérif blanc ivoire haute lisibilité
    g.scale(1 / 512, 1 / 512);
    g.font = '800 94px Georgia, "Times New Roman", serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = 'rgba(0,0,0,0.65)';
    g.fillText(n, 0, -893);
    g.fillStyle = '#fffaf0';
    g.fillText(n, 0, -898);
    g.restore();
  }

  // Ombre ambiante creusant les alvéoles
  const shade = g.createRadialGradient(0, 0, 1.08, 0, 0, 2.0);
  shade.addColorStop(0, 'rgba(0,0,0,0.72)');
  shade.addColorStop(0.24, 'rgba(0,0,0,0.16)');
  shade.addColorStop(0.46, 'rgba(0,0,0,0.52)');
  shade.addColorStop(0.50, 'rgba(0,0,0,0.0)');
  shade.addColorStop(0.92, 'rgba(0,0,0,0.05)');
  shade.addColorStop(1, 'rgba(0,0,0,0.6)');
  circle(2.0, shade);

  // Liseré doré central sous le cône
  circle(1.135, '#191210');
  return c;
}

// Environnement studio casino avec vrais lustres chauds + néons doux pour reflets métalliques photoréalistes
function environment() {
  const c = make(1024, 512), g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#fff7e0');
  grad.addColorStop(0.16, '#b09162');
  grad.addColorStop(0.32, '#3d2a1d');
  grad.addColorStop(0.50, '#120f12');
  grad.addColorStop(0.68, '#d4b270');
  grad.addColorStop(0.84, '#241a13');
  grad.addColorStop(1.0, '#0a0808');
  g.fillStyle = grad;
  g.fillRect(0, 0, 1024, 512);

  // Reflets de lustre doré (hautes lumières spéculaires)
  for (const [x, w, h, col] of [
    [25, 110, 165, '#fff6d8'],
    [195, 78, 130, '#ffe6ad'],
    [375, 135, 185, '#ffffff'],
    [575, 92, 150, '#ffefd0'],
    [740, 120, 170, '#fff8e3'],
    [910, 75, 125, '#e8efff']
  ]) {
    const lg = g.createLinearGradient(x, 40, x, 40 + h);
    lg.addColorStop(0, col);
    lg.addColorStop(1, 'rgba(255,245,215,0.08)');
    g.fillStyle = lg;
    g.fillRect(x, 40, w, h);
    g.fillStyle = 'rgba(255,240,200,0.45)';
    g.fillRect(x + w + 12, 72, 10, h * 0.72);
  }
  const t = new T.CanvasTexture(c);
  t.mapping = T.EquirectangularReflectionMapping;
  t.colorSpace = T.SRGBColorSpace;
  return t;
}

export const BALL_MATERIALS = {
  ivory:    { c: 0xf8f3e8, m: 0.12, r: 0.055, sheen: '#fffcf2', shadow: 0.78 },
  gold:     { c: 0xffcd52, m: 0.96, r: 0.075, sheen: '#fff8cf', shadow: 0.8 },
  chrome:   { c: 0xe6eef7, m: 0.98, r: 0.035, sheen: '#ffffff', shadow: 0.8 },
  sapphire: { c: 0x2482ff, m: 0.65, r: 0.055, sheen: '#c9f2ff', shadow: 0.76 },
  ruby:     { c: 0xea1e42, m: 0.60, r: 0.065, sheen: '#ffccd6', shadow: 0.76 },
  emerald:  { c: 0x10cc7f, m: 0.60, r: 0.065, sheen: '#c8ffe8', shadow: 0.76 },
  diamond:  { c: 0xe6f9ff, m: 0.90, r: 0.02,  sheen: '#ffffff', shadow: 0.74 }
};

function makeBallTexture() {
  const c = make(256, 128), g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, 128);
  grd.addColorStop(0, '#ffffff');
  grd.addColorStop(0.5, '#f2ecdf');
  grd.addColorStop(0.84, '#c7bfb0');
  grd.addColorStop(1, '#857d70');
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 128);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}

function makeBallShadowTexture() {
  const c = make(128, 128), g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 4, 64, 64, 60);
  grd.addColorStop(0, 'rgba(0,0,0,0.92)');
  grd.addColorStop(0.45, 'rgba(0,0,0,0.48)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(c);
}

// Hauteur exacte du profil intérieur de la cuvette (garantit zéro flottement de la bille !)
const BALL_R = 0.088;
function bowlY(r) {
  if (r <= 1.98) return 0.112;
  if (r <= 2.22) return 0.112 + ((r - 1.98) / 0.24) * 0.285;
  return 0.397 + ((r - 2.22) / 0.03) * 0.135;
}

function render3d(host, texture, canvas) {
  const context = canvas.getContext('webgl2', { antialias: true, alpha: true, powerPreference: 'high-performance' });
  if (!context) throw new Error('WebGL2 indisponible');
  const renderer = new T.WebGLRenderer({ canvas, context, antialias: true, alpha: true, powerPreference: 'high-performance' });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(27, 1, 0.1, 80);
  // Angle 3/4 majestueux de table Monte-Carlo (montre la profondeur de la cuve acajou, les frets et la tourelle 24K)
  camera.position.set(0, 8.2, 6.25);
  camera.lookAt(0, 0.14, 0);
  scene.environment = environment();
  scene.environmentIntensity = 1.55;

  const rotor = new T.Group();
  scene.add(rotor);

  const { map: woodMap, bump: woodBump } = makeWoodTextures();
  const metal = (color, m = 0.88, r = 0.16) => new T.MeshStandardMaterial({ color, metalness: m, roughness: r, side: T.DoubleSide });
  const gold = metal(0xdfa84c, 0.92, 0.15);
  const brightGold = metal(0xffe7a4, 0.95, 0.1);
  const darkBrass = metal(0x8c6324, 0.85, 0.25);
  const wood = new T.MeshStandardMaterial({
    map: woodMap,
    bumpMap: woodBump,
    bumpScale: 0.012,
    metalness: 0.14,
    roughness: 0.2,
    side: T.DoubleSide
  });
  const trackMat = new T.MeshStandardMaterial({
    map: woodMap,
    bumpMap: woodBump,
    bumpScale: 0.008,
    color: 0x7d4428,
    metalness: 0.18,
    roughness: 0.22,
    side: T.DoubleSide
  });
  const coneMat = new T.MeshStandardMaterial({
    map: woodMap,
    bumpMap: woodBump,
    bumpScale: 0.01,
    color: 0x622913,
    metalness: 0.24,
    roughness: 0.18,
    side: T.DoubleSide
  });
  const ballMat = new T.MeshStandardMaterial({
    map: makeBallTexture(),
    color: 0xf8f3e8,
    metalness: 0.12,
    roughness: 0.055,
    envMapIntensity: 2.4
  });

  function add(geo, mat, parent = scene) { const o = new T.Mesh(geo, mat); parent.add(o); return o; }
  function lathe(profile, mat, parent, segs = 160) {
    return add(new T.LatheGeometry(profile.map(p => new T.Vector2(...p)), segs), mat, parent);
  }
  function ring(r, h, t, m, parent) {
    const o = add(new T.TorusGeometry(r, t, 14, 160), m, parent);
    o.rotation.x = Math.PI / 2;
    o.position.y = h;
    return o;
  }

  // Ombre douce sous la roue sur le tapis vert
  const tableShadow = add(new T.CircleGeometry(2.86, 96), new T.MeshBasicMaterial({
    map: makeBallShadowTexture(),
    transparent: true,
    opacity: 0.72,
    depthWrite: false
  }));
  tableShadow.rotation.x = -Math.PI / 2;
  tableShadow.position.y = -0.35;

  // Cuve extérieure épaisse en bois acajou verni sculpté (flanc galbé façon casino terrestre)
  lathe([
    [0, -0.34], [2.30, -0.34], [2.44, -0.25], [2.56, -0.05],
    [2.60, 0.18], [2.58, 0.44], [2.54, 0.57], [2.46, 0.62],
    [2.31, 0.62], [2.25, 0.55], [2.22, 0.397], [1.98, 0.112], [1.94, 0]
  ], wood);

  // Piste inclinée lisse où roule la bille
  lathe([[2.25, 0.52], [2.22, 0.397], [1.98, 0.112], [1.95, 0.105]], trackMat);

  // Filets, corniches et incrustations laiton 24K
  ring(2.50, 0.598, 0.038, brightGold);
  ring(2.29, 0.598, 0.044, gold);
  ring(2.585, 0.45, 0.024, gold);
  ring(2.585, 0.24, 0.015, brightGold);
  ring(2.56, 0.02, 0.026, darkBrass);
  ring(2.385, 0.625, 0.012, brightGold);
  ring(1.995, 0.118, 0.032, gold);
  ring(1.515, 0.125, 0.024, brightGold, rotor);
  ring(1.135, 0.152, 0.05, gold, rotor);

  // Cadran Européen PBR (reçoit la lumière des lustres !)
  const tex = new T.CanvasTexture(texture);
  tex.colorSpace = T.SRGBColorSpace;
  const maxAniso = renderer.capabilities?.getMaxAnisotropy?.() || 4;
  tex.anisotropy = Math.min(8, maxAniso);
  const faceMat = new T.MeshStandardMaterial({
    map: tex,
    metalness: 0.22,
    roughness: 0.28,
    envMapIntensity: 0.85
  });
  const face = add(new T.CircleGeometry(1.995, 180), faceMat, rotor);
  face.rotation.x = -Math.PI / 2;
  face.position.y = 0.108;

  // Halo doré de case gagnante construit avec LatheGeometry (100% compatible avec three-core.js !)
  const winWedgeGeo = new T.LatheGeometry(
    [new T.Vector2(1.14, 0), new T.Vector2(1.985, 0)],
    10,
    Math.PI - step * 0.47,
    step * 0.94
  );
  const winWedgeMat = new T.MeshBasicMaterial({
    color: 0xffe48e,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: T.DoubleSide
  });
  const winWedge = add(winWedgeGeo, winWedgeMat, rotor);
  winWedge.position.y = 0.122;

  // 37 séparateurs métalliques (frets) dorés en 3D
  const bars = new T.InstancedMesh(new T.BoxGeometry(0.022, 0.105, 0.375), brightGold, 37);
  for (let i = 0; i < 37; i++) {
    const a = step * (i + 0.5);
    bars.setMatrixAt(i, new T.Matrix4().makeRotationY(-a).setPosition(1.325 * Math.sin(a), 0.155, -1.325 * Math.cos(a)));
  }
  rotor.add(bars);

  // 8 Déflecteurs losanges en laiton poli (4 verticaux / 4 horizontaux alternés)
  const deflectors = [];
  for (let i = 0; i < 8; i++) {
    const a = i * tau / 8;
    const o = add(new T.OctahedronGeometry(0.075), brightGold);
    o.position.set(2.115 * Math.sin(a), bowlY(2.115) + 0.028, -2.115 * Math.cos(a));
    o.rotation.y = -a;
    o.scale.set(i % 2 ? 1.05 : 1.75, 0.72, i % 2 ? 1.55 : 0.78);
    deflectors.push(o);
  }

  // Cône central en acajou verni + tourelle en croix impériale laiton 24K
  lathe([[1.12, 0.13], [1.04, 0.24], [0.94, 0.27], [0.55, 0.44], [0.36, 0.54], [0, 0.54]], coneMat, rotor);
  ring(0.95, 0.275, 0.016, gold, rotor);
  ring(0.89, 0.305, 0.01, brightGold, rotor);
  ring(0.55, 0.44, 0.026, gold, rotor);
  lathe([
    [0.47, 0.44], [0.43, 0.52], [0.32, 0.58], [0.28, 0.62],
    [0.26, 0.69], [0.17, 0.74], [0.115, 0.90], [0.10, 1.18], [0, 1.19]
  ], gold, rotor);
  ring(0.29, 0.615, 0.042, brightGold, rotor);

  function sphere(r, m, p) { return add(new T.SphereGeometry(r, 42, 28), m, p); }
  sphere(0.16, brightGold, rotor).position.y = 1.19;
  for (let i = 0; i < 2; i++) {
    const a = i * Math.PI / 2;
    const b = add(new T.CylinderGeometry(0.038, 0.038, 1.36, 18), gold, rotor);
    b.rotation.z = Math.PI / 2;
    b.rotation.order = 'YZX';
    b.rotation.y = a;
    b.position.y = 0.94;
    for (const j of [-0.68, 0.68]) {
      sphere(0.088, brightGold, rotor).position.set(j * Math.cos(a), 0.94, -j * Math.sin(a));
    }
  }

  // Ombre de contact sous la bille
  const ballShadowMat = new T.MeshBasicMaterial({ map: makeBallShadowTexture(), transparent: true, opacity: 0.85, depthWrite: false });
  const ballShadow = add(new T.CircleGeometry(0.14, 28), ballShadowMat);
  ballShadow.rotation.x = -Math.PI / 2;

  const ball = sphere(BALL_R, ballMat);

  // Éclairage studio chaud façon salle privée Monte-Carlo
  const keyLight = new T.DirectionalLight(0xfff1d2, 2.75);
  keyLight.position.set(-4.2, 8.2, 4.6);
  const rimLight = new T.DirectionalLight(0xd9e8ff, 1.7);
  rimLight.position.set(4.8, 4.5, -5.2);
  const fillLight = new T.HemisphereLight(0xfff8eb, 0x3b2416, 1.05);
  scene.add(keyLight, rimLight, fillLight);

  let lastW = 0, lastH = 0;
  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h || (w === lastW && h === lastH)) return;
    lastW = w; lastH = h;
    renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = 2 * Math.atan(Math.max(2.5, 2.86 / camera.aspect) / 10.35) * 180 / Math.PI;
    camera.updateProjectionMatrix();
  }
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(host);

  return {
    dispose() { observer.disconnect(); renderer.dispose(); },
    draw(a, b, r, y, highlightIdx = -1, highlightAlpha = 0) {
      rotor.rotation.y = -a;
      const bx = r * Math.sin(b), bz = -r * Math.cos(b);
      ball.position.set(bx, y, bz);

      const floorY = bowlY(r);
      const heightAbove = Math.max(0, y - BALL_R - floorY);
      ballShadow.position.set(bx + 0.016, floorY + 0.01, bz + 0.016);
      const sc = Math.max(0.55, 1 - heightAbove * 1.4);
      ballShadow.scale.set(sc, sc, 1);
      ballShadowMat.opacity = Math.max(0.24, 0.85 - heightAbove * 1.8);

      if (highlightIdx >= 0 && highlightAlpha > 0.01) {
        // LatheGeometry tourne autour de +Y dans le sens anti-horaire ; case i est à -i*step
        winWedge.rotation.y = -highlightIdx * step;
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
      keyLight.color.setHex(on ? 0xffe29c : 0xfff1d2);
      rimLight.color.setHex(on ? 0x85d4ff : 0xd9e8ff);
      deflectors.forEach(d => d.material = on ? metal(0xa8e6ff, 0.9, 0.08) : brightGold);
      faceMat.envMapIntensity = on ? 1.25 : 0.85;
    }
  };
}

function fallback(host, t, c) {
  const g = c.getContext('2d');
  let material = BALL_MATERIALS.ivory, lightning = false;
  c.width = 1200; c.height = 1040;
  const disk = (r, k) => { g.fillStyle = k; g.beginPath(); g.arc(0, 0, r, 0, tau); g.fill(); };
  const grad = (...colors) => { const v = g.createLinearGradient(-540, -100, 540, 100); colors.forEach((s, i) => v.addColorStop(i / (colors.length - 1), s)); return v; };
  return {
    draw(a, b, r, _y, highlightIdx = -1, highlightAlpha = 0) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, 1200, 1040);
      g.translate(600, 490);
      g.scale(1, 0.82);
      const brass = grad('#7c4616', '#ffe9a4', '#9c6222', '#fff4cc', '#d49d44', '#ffefc2', '#6e3c14');
      const wood = grad('#2b1107', '#6a2e16', '#3a170a', '#5f2814', '#210c05');
      g.translate(0, 58); disk(570, wood); g.translate(0, -28); disk(570, '#b88d44'); g.translate(0, -30);
      for (const [n, k] of [[570, brass], [556, wood], [534, brass], [528, '#2b130a'], [512, brass], [501, '#1b110c'], [454, brass]]) disk(n, k);
      for (let i = 0; i < 8; i++) {
        g.save(); g.rotate(i * Math.PI / 4); g.translate(0, -476); g.scale(1.65, 0.78); g.rotate(Math.PI / 4);
        g.fillStyle = lightning ? '#bcefff' : brass; g.fillRect(-8, -8, 16, 16); g.restore();
      }
      g.save(); g.rotate(a); g.drawImage(t, -450, -450, 900, 900);
      if (highlightIdx >= 0 && highlightAlpha > 0.01) {
        g.save(); g.rotate(highlightIdx * step);
        g.fillStyle = `rgba(255,224,130,${highlightAlpha * 0.6})`;
        g.beginPath();
        g.arc(0, 0, 446, -Math.PI / 2 - step * 0.48, -Math.PI / 2 + step * 0.48);
        g.arc(0, 0, 256, -Math.PI / 2 + step * 0.48, -Math.PI / 2 - step * 0.48, true);
        g.closePath(); g.fill(); g.restore();
      }
      g.save(); g.rotate(step / 2); g.fillStyle = brass;
      for (let i = 0; i < 37; i++) { g.fillRect(-2.4, -342, 4.8, 86); g.rotate(step); }
      g.restore();
      disk(256, brass); disk(242, wood); disk(198, brass); disk(194, '#24110a'); disk(104, brass); disk(88, wood); disk(66, brass);
      for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.fillStyle = '#e8c16c'; g.fillRect(0, -8, 144, 16); g.translate(144, 0); disk(18, '#ffdea6'); g.translate(-144, 0); }
      disk(34, brass); g.restore();
      g.translate(Math.sin(b) * 224 * r, -Math.cos(b) * 224 * r);
      g.translate(4, 6); disk(22, '#000a'); g.translate(-4, -6);
      const light = g.createRadialGradient(-7, -9, 1, 0, 0, 22);
      light.addColorStop(0, material.sheen); light.addColorStop(0.42, '#' + material.c.toString(16).padStart(6, '0')); light.addColorStop(1, '#5d5547');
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
  } catch (err) {
    console.warn('Roulette 3D fallback:', err);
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
  let highlightAlpha = 0.36;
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
    if (now - lastDraw < (spin ? 14 : 28)) return;
    lastDraw = now;
    const dt = Math.min(60, Math.max(1, now - prev));

    if (spin) {
      const s = spin;
      const t = Math.min(1, Math.max(0, (now - s.start) / s.duration));

      // Décélération douce & continue du cylindre
      const rotorEase = 1 - Math.pow(1 - t, 1.85);
      angle = s.a + s.da * rotorEase;
      const pocketNow = angle + s.idx * step;

      // Décélération continue et 100% monotone de la bille (zéro whip final !)
      const ballEase = 1 - Math.pow(1 - t, 2.55);
      let rel = s.rel0 + s.relDelta * ballEase;
      let activeHighlight = -1;
      let hAlpha = 0;

      if (t < 0.46) {
        // Phase 1 : Rotation haute vitesse plaquée contre la piste en acajou
        const u = t / 0.46;
        rad = 2.145 - 0.045 * (u * u);
        h = bowlY(rad) + BALL_R * 0.85;
      } else if (t < 0.67) {
        // Phase 2 : Chute par gravité sur la paroi inclinée + choc sur déflecteur losange
        const u = (t - 0.46) / 0.21;
        if (u > 0.1 && !s.deflectorSounded) {
          s.deflectorSounded = true;
          onSfx?.('deflector');
        }
        const dropEase = u * u * (3 - 2 * u);
        const kick = u < 0.32 ? Math.sin((u / 0.32) * Math.PI) * 0.062 : 0;
        rad = 2.1 - (2.1 - POCKET_R) * dropEase + kick;
        const hop = u < 0.42 ? Math.sin((u / 0.42) * Math.PI) * 0.052 : 0;
        h = bowlY(rad) + BALL_R * (0.85 + 0.15 * dropEase) + hop;
        rel += Math.sin(u * Math.PI * 3.5) * (1 - u) * 0.042;
      } else if (t < 0.93) {
        // Phase 3 : 4 rebonds amortis dans la couronne des frets
        const u = (t - 0.67) / 0.26;
        const damp = Math.pow(1 - u, 2.1);
        const hop = Math.abs(Math.sin(u * 4 * Math.PI)) * damp;

        const bounceStep = Math.floor(u * 4);
        if (bounceStep > s.lastBounce && bounceStep <= 3) {
          s.lastBounce = bounceStep;
          onSfx?.('pocket', 0.9 - bounceStep * 0.2);
        }
        rad = POCKET_R + Math.sin(u * 4 * Math.PI) * 0.052 * damp;
        h = bowlY(rad) + BALL_R + hop * 0.072;
        rel += Math.sin(u * 5 * Math.PI) * 0.028 * damp;
      } else {
        // Phase 4 : Repos exact dans la case gagnante + halo doré progressif
        const u = (t - 0.93) / 0.07;
        rad = POCKET_R;
        h = POCKET_Y;
        activeHighlight = s.idx;
        hAlpha = u * 0.42;
      }

      ball = pocketNow + rel;

      if (t >= 1) {
        angle = ((angle % tau) + tau) % tau;
        lockedPocketIdx = s.idx;
        ball = angle + lockedPocketIdx * step;
        rad = POCKET_R;
        h = POCKET_Y;
        highlightAlpha = 0.42;
        const done = s.resolve;
        spin = null;
        view.draw(angle, ball, rad, h, lockedPocketIdx, highlightAlpha);
        done();
        prev = now;
        return;
      }
      view.draw(angle, ball, rad, h, activeHighlight, hAlpha);
    } else {
      angle = (angle + 0.00024 * dt) % tau;
      if (lockedPocketIdx >= 0) {
        ball = angle + lockedPocketIdx * step;
        rad = POCKET_R;
        h = POCKET_Y;
      }
      const pulse = 0.24 + 0.14 * Math.sin(now * 0.0042);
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
    const relDelta = -5 * tau - rel0;

    spin = {
      a: angle, da, idx, rel0, relDelta,
      deflectorSounded: alreadyElapsedMs > durationMs * 0.5,
      lastBounce: alreadyElapsedMs > durationMs * 0.72 ? 3 : 0,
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
    highlightAlpha = 0.36;
    refresh();
  };
  return runSpin;
}
