// LE ROYAL GOLD — Moteur de Vraies Pièces 3D (Sans étiquette flottante : valeur gravée sur le médaillon du jeton supérieur + Maillages 3D Three.js + Fontaine 3D)
import * as T from './three-core.js';
import { CHIP_VALUES, CHIP_META, chipLabel, fmt, fmtShort } from './state.js?v=rg5';

const spriteCache = new Map();
const textureCache = new Map();

export function drawChipCanvas(value, skin = 'montecarlo', tilt = true, customText = '') {
  const meta = CHIP_META[value] || CHIP_META[100];
  const w = 160, h = tilt ? 136 : 160;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');

  let body = meta.base, rim = meta.rim, accent = meta.accent, metal = meta.metal;
  if (skin === 'gold24') {
    body = value >= 25000 ? '#2b1c04' : '#b88318';
    rim = '#fff2b2'; metal = '#ffd86b';
    accent = value >= 25000 ? '#ffe596' : '#1b1102';
  } else if (skin === 'astral') {
    body = value >= 5000 ? '#0c1f3f' : '#14335c';
    rim = '#84e8ff'; metal = '#bdf6ff'; accent = '#e8fbff';
  } else if (skin === 'emerald_vip') {
    body = '#0c4730'; rim = '#ffe294'; metal = '#8af5c8'; accent = '#fff4cc';
  } else if (skin === 'obsidian') {
    body = '#141112'; rim = '#ff7b33'; metal = '#ffb366'; accent = '#ffd4a6';
  } else if (skin === 'imperial') {
    body = '#1c1922'; rim = '#ffe699'; metal = '#ffffff'; accent = '#ffe9a6';
  }

  const cx = w / 2;
  const cy = tilt ? h * 0.45 : h / 2;
  const rx = 68;
  const ry = tilt ? 48 : 68;
  const depth = tilt ? 15 : 0;

  if (tilt) {
    g.save();
    g.fillStyle = 'rgba(0,0,0,0.58)';
    g.beginPath();
    g.ellipse(cx + 2, cy + depth + 6, rx * 0.98, ry * 0.95, 0, 0, Math.PI * 2);
    g.filter = 'blur(4px)';
    g.fill();
    g.restore();

    const sideGrad = g.createLinearGradient(cx - rx, cy, cx + rx, cy);
    sideGrad.addColorStop(0, shade(body, -42));
    sideGrad.addColorStop(0.28, shade(body, 12));
    sideGrad.addColorStop(0.52, shade(metal, -10));
    sideGrad.addColorStop(0.78, shade(body, -18));
    sideGrad.addColorStop(1, shade(body, -48));

    g.fillStyle = sideGrad;
    g.beginPath();
    g.ellipse(cx, cy + depth, rx, ry, 0, 0, Math.PI);
    g.lineTo(cx - rx, cy);
    g.ellipse(cx, cy, rx, ry, 0, Math.PI, 0, true);
    g.closePath();
    g.fill();

    g.save();
    g.beginPath();
    g.ellipse(cx, cy + depth, rx, ry, 0, 0, Math.PI);
    g.lineTo(cx - rx, cy);
    g.ellipse(cx, cy, rx, ry, 0, Math.PI, 0, true);
    g.closePath();
    g.clip();

    for (let i = 0; i < 12; i++) {
      const a1 = (i / 12) * Math.PI * 2 + 0.12;
      const a2 = a1 + 0.19;
      if (Math.sin(a1) > -0.05 || Math.sin(a2) > -0.05) {
        const x1 = cx + Math.cos(a1) * rx, y1 = cy + Math.sin(a1) * ry;
        const x2 = cx + Math.cos(a2) * rx, y2 = cy + Math.sin(a2) * ry;
        g.fillStyle = i % 2 === 0 ? rim : metal;
        g.globalAlpha = 0.88;
        g.beginPath();
        g.moveTo(x1, y1); g.lineTo(x2, y2);
        g.lineTo(x2, y2 + depth + 2); g.lineTo(x1, y1 + depth + 2);
        g.closePath();
        g.fill();
      }
    }
    g.strokeStyle = 'rgba(0,0,0,0.6)';
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(cx, cy + depth, rx, ry, 0, 0, Math.PI);
    g.stroke();
    g.restore();
  }

  const topGrad = g.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
  topGrad.addColorStop(0, shade(body, 28));
  topGrad.addColorStop(0.5, body);
  topGrad.addColorStop(1, shade(body, -26));

  g.fillStyle = topGrad;
  g.beginPath();
  g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  g.fill();

  g.save();
  g.beginPath();
  g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  g.clip();
  for (let i = 0; i < 12; i++) {
    const a1 = (i / 12) * Math.PI * 2 + 0.12;
    const a2 = a1 + 0.19;
    g.fillStyle = i % 2 === 0 ? rim : metal;
    g.beginPath();
    g.moveTo(cx + Math.cos(a1) * rx * 0.77, cy + Math.sin(a1) * ry * 0.77);
    g.lineTo(cx + Math.cos(a1) * rx * 1.03, cy + Math.sin(a1) * ry * 1.03);
    g.lineTo(cx + Math.cos(a2) * rx * 1.03, cy + Math.sin(a2) * ry * 1.03);
    g.lineTo(cx + Math.cos(a2) * rx * 0.77, cy + Math.sin(a2) * ry * 0.77);
    g.closePath();
    g.fill();
  }
  g.restore();

  g.strokeStyle = metal;
  g.lineWidth = 2.5;
  g.beginPath();
  g.ellipse(cx, cy, rx - 1, ry - 1, 0, 0, Math.PI * 2);
  g.stroke();

  const ringGrad = g.createLinearGradient(cx - rx * 0.74, cy - ry * 0.74, cx + rx * 0.74, cy + ry * 0.74);
  ringGrad.addColorStop(0, '#ffffff');
  ringGrad.addColorStop(0.35, metal);
  ringGrad.addColorStop(0.7, shade(metal, -30));
  ringGrad.addColorStop(1, metal);

  g.strokeStyle = ringGrad;
  g.lineWidth = 3.6;
  g.beginPath();
  g.ellipse(cx, cy, rx * 0.74, ry * 0.74, 0, 0, Math.PI * 2);
  g.stroke();

  const centerGrad = g.createRadialGradient(cx - 10, cy - 8, 4, cx, cy, rx * 0.7);
  centerGrad.addColorStop(0, shade(body, 22));
  centerGrad.addColorStop(1, shade(body, -18));
  g.fillStyle = centerGrad;
  g.beginPath();
  g.ellipse(cx, cy, rx * 0.69, ry * 0.69, 0, 0, Math.PI * 2);
  g.fill();

  g.strokeStyle = rim;
  g.globalAlpha = 0.52;
  g.setLineDash([4, 4]);
  g.lineWidth = 1.5;
  g.beginPath();
  g.ellipse(cx, cy, rx * 0.6, ry * 0.6, 0, 0, Math.PI * 2);
  g.stroke();
  g.setLineDash([]);
  g.globalAlpha = 1;

  const lbl = customText || chipLabel(value);
  g.save();
  g.translate(cx, cy);
  if (tilt) g.scale(1, 0.77);
  const fSize = lbl.length >= 5 ? 21 : lbl.length === 4 ? 25 : lbl.length === 3 ? 30 : 35;
  g.font = `800 ${fSize}px Space, Manrope, Arial, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = 'rgba(0,0,0,0.72)';
  g.fillText(lbl, 0, 2.5);
  g.fillStyle = accent;
  g.fillText(lbl, 0, 0);
  g.restore();

  const sheen = g.createLinearGradient(cx - rx, cy - ry, cx + rx * 0.3, cy + ry * 0.3);
  sheen.addColorStop(0, 'rgba(255,255,255,0.32)');
  sheen.addColorStop(0.45, 'rgba(255,255,255,0.05)');
  sheen.addColorStop(0.55, 'rgba(255,255,255,0)');
  g.fillStyle = sheen;
  g.beginPath();
  g.ellipse(cx, cy, rx - 2, ry - 2, 0, 0, Math.PI * 2);
  g.fill();

  return c;
}

export function getChipSprite(value, skin = 'montecarlo', tilt = true, customText = '') {
  const key = `${value}:${skin}:${tilt ? 'iso' : 'top'}:${customText}`;
  if (spriteCache.has(key)) return spriteCache.get(key);
  const url = drawChipCanvas(value, skin, tilt, customText).toDataURL('image/png');
  spriteCache.set(key, url);
  return url;
}

// Crée un vrai maillage Three.js 3D cylindrique pour un jeton sur la table de Blackjack 3D !
export function createThreeChipMesh(value, skin = 'montecarlo') {
  const key = `tex3d:${value}:${skin}`;
  let topTex = textureCache.get(key);
  if (!topTex) {
    const faceCanvas = drawChipCanvas(value, skin, false);
    topTex = new T.CanvasTexture(faceCanvas);
    topTex.colorSpace = T.SRGBColorSpace;
    topTex.anisotropy = 4;
    textureCache.set(key, topTex);
  }
  const meta = CHIP_META[value] || CHIP_META[100];
  const sideCanvas = document.createElement('canvas');
  sideCanvas.width = 256;
  sideCanvas.height = 32;
  const sg = sideCanvas.getContext('2d');
  sg.fillStyle = meta.base;
  sg.fillRect(0, 0, 256, 32);
  for (let i = 0; i < 12; i++) {
    sg.fillStyle = i % 2 === 0 ? meta.rim : meta.metal;
    sg.fillRect(i * (256 / 12) + 2, 0, 8, 32);
  }
  const sideTex = new T.CanvasTexture(sideCanvas);
  sideTex.colorSpace = T.SRGBColorSpace;

  const sideMat = new T.MeshStandardMaterial({ map: sideTex, metalness: 0.35, roughness: 0.32 });
  const capMat = new T.MeshStandardMaterial({ map: topTex, metalness: 0.3, roughness: 0.26 });
  const geo = new T.CylinderGeometry(0.36, 0.36, 0.085, 36);
  return new T.Mesh(geo, [sideMat, capMat, capMat]);
}

function shade(hex, pct) {
  let c = hex.replace('#', '');
  if (c.length === 3) c = c.split('').map(x => x + x).join('');
  const num = parseInt(c, 16);
  const clamp = v => Math.max(0, Math.min(255, Math.round(v)));
  const r = clamp(((num >> 16) & 255) + pct * 2.55);
  const g = clamp(((num >> 8) & 255) + pct * 2.55);
  const b = clamp((num & 255) + pct * 2.55);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export function decomposeStack(amount, maxCoins = 7) {
  let rem = Math.max(0, Math.round(amount));
  if (!rem) return [];
  const coins = [];
  for (let i = CHIP_VALUES.length - 1; i >= 0 && rem > 0; i--) {
    const v = CHIP_VALUES[i];
    while (rem >= v && coins.length < 24) {
      coins.push(v);
      rem -= v;
    }
  }
  return coins.slice(0, maxCoins).reverse();
}

// Pile 3D PURE posée sur le tapis : ZÉRO étiquette rectangulaire flottante ! Le jeton du sommet porte le total gravé dans son médaillon !
export function renderStackHTML(amount, skin = 'montecarlo', opts = {}) {
  const amt = Math.round(amount || 0);
  if (amt <= 0) return '';
  const maxCoins = opts.compact ? 5 : 7;
  const coins = decomposeStack(amt, maxCoins);
  const stepY = opts.compact ? 4.0 : 5.2;
  const jitterSeed = (amt * 17) % 11;
  const totalLbl = fmtShort(amt).replace(/\s/g, '');
  const imgs = coins.map((v, idx) => {
    const isTop = idx === coins.length - 1;
    const dx = idx === 0 ? 0 : (((jitterSeed + idx * 7) % 5) - 2) * (opts.compact ? 0.5 : 0.8);
    const dy = -idx * stepY;
    const src = getChipSprite(v, skin, true, isTop ? totalLbl : '');
    return `<img src="${src}" alt="" style="--dx:${dx}px;--dy:${dy}px;z-index:${idx + 1}">`;
  }).join('');
  return `<span class="stack3d ${opts.compact ? 'compact' : ''}" title="${fmt(amt)} jetons">${imgs}</span>`;
}

// Fontaine 3D WebGL Plein Écran pour les vrais gros gains
let overlayEl = null, coinRenderer = null, coinAnim = null;

export function celebrateWin({ amount, mult = 0, title = '', subtitle = '', sfx }) {
  if (!amount || amount <= 0) return;
  let tier = '';
  if (title) tier = title;
  else if (mult >= 100 || amount >= 250000) tier = 'JACKPOT ROYAL GOLD';
  else if (mult >= 30 || amount >= 50000) tier = 'MÉGA GAIN ROYAL';
  else if (mult >= 12 || amount >= 10000) tier = 'GROS GAIN';
  else return;

  sfx?.(mult >= 80 || amount >= 100000 ? 'jackpot' : 'bigwin');

  if (!overlayEl) {
    overlayEl = document.createElement('div');
    overlayEl.id = 'winShow';
    overlayEl.innerHTML = `
      <canvas id="coinCanvas3d"></canvas>
      <div class="winCard">
        <small id="winSub"></small>
        <h2 id="winTier"></h2>
        <div class="winCounter"><span class="coin"></span><strong id="winCount">0</strong></div>
        <span class="winDismiss">Cliquer pour continuer</span>
      </div>`;
    document.body.appendChild(overlayEl);
  }

  overlayEl.classList.add('active');
  document.getElementById('winTier').textContent = tier;
  document.getElementById('winSub').textContent = subtitle || (mult >= 2 ? `Multiplicateur ×${Number(mult.toFixed(1)).toLocaleString('fr-FR')}` : 'Le Royal Gold');

  const countEl = document.getElementById('winCount');
  const start = performance.now();
  const dur = 2000;
  let closed = false;

  const canvas = document.getElementById('coinCanvas3d');
  let renderCoins = null;
  try {
    if (!coinRenderer) {
      coinRenderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    }
    const w = window.innerWidth, h = window.innerHeight;
    coinRenderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    coinRenderer.setSize(w, h, false);

    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(42, w / h, 0.1, 100);
    camera.position.set(0, 0, 14);

    const l1 = new T.DirectionalLight(0xfff1c9, 2.8); l1.position.set(5, 9, 8);
    const l2 = new T.DirectionalLight(0xffae42, 1.9); l2.position.set(-6, -4, 5);
    scene.add(l1, l2, new T.HemisphereLight(0xffffff, 0x332200, 1.2));

    const goldMat = new T.MeshStandardMaterial({ color: 0xffcc5c, metalness: 0.86, roughness: 0.17, side: T.DoubleSide });
    const rimMat = new T.MeshStandardMaterial({ color: 0xffe9a8, metalness: 0.9, roughness: 0.12 });
    const redMat = new T.MeshStandardMaterial({ color: 0xd92943, metalness: 0.45, roughness: 0.28 });
    const darkMat = new T.MeshStandardMaterial({ color: 0x1a1b24, metalness: 0.55, roughness: 0.24 });

    const count = Math.min(64, mult >= 50 ? 60 : 42);
    const geo = new T.CylinderGeometry(0.46, 0.46, 0.095, 28);
    const ringGeo = new T.TorusGeometry(0.46, 0.032, 8, 28);
    const mats = [goldMat, redMat, darkMat, goldMat];

    const coins = Array.from({ length: count }, (_, i) => {
      const grp = new T.Group();
      const body = new T.Mesh(geo, mats[i % mats.length]);
      body.rotation.x = Math.PI / 2;
      const ring = new T.Mesh(ringGeo, rimMat);
      grp.add(body, ring);
      const spread = (Math.random() - 0.5) * 11;
      grp.position.set(spread * 0.35, -5.8 - Math.random() * 2.5, (Math.random() - 0.5) * 4);
      scene.add(grp);
      return {
        grp,
        vx: (Math.random() - 0.5) * 0.13,
        vy: 0.21 + Math.random() * 0.16,
        vz: (Math.random() - 0.5) * 0.05,
        rx: (Math.random() - 0.5) * 0.22,
        ry: (Math.random() - 0.5) * 0.24,
        rz: (Math.random() - 0.5) * 0.16
      };
    });

    renderCoins = () => {
      for (const c of coins) {
        c.grp.position.x += c.vx;
        c.grp.position.y += c.vy;
        c.grp.position.z += c.vz;
        c.vy -= 0.0046;
        c.grp.rotation.x += c.rx;
        c.grp.rotation.y += c.ry;
        c.grp.rotation.z += c.rz;
      }
      coinRenderer.render(scene, camera);
    };
  } catch {
    renderCoins = null;
  }

  function close() {
    if (closed) return;
    closed = true;
    cancelAnimationFrame(coinAnim);
    overlayEl.classList.remove('active');
  }

  overlayEl.onclick = close;
  const autoClose = setTimeout(close, 3400);

  function loop(now) {
    if (closed) { clearTimeout(autoClose); return; }
    const p = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - p, 3);
    countEl.textContent = '+' + fmt(Math.round(amount * eased));
    renderCoins?.();
    coinAnim = requestAnimationFrame(loop);
  }
  cancelAnimationFrame(coinAnim);
  coinAnim = requestAnimationFrame(loop);
}
