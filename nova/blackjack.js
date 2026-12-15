// LE ROYAL GOLD — Vraie Table de Blackjack 3D (Three.js WebGL) :
// Table incurvée acajou & or 24K, feutre gravé, Sabot 3D, vraies piles de jetons 3D cylindriques qui tombent sur le cercle d'or,
// et vraies cartes 3D physiques qui glissent depuis le sabot et se retournent dans l'espace 3D !
import * as T from './three-core.js';
import { createThreeChipMesh, decomposeStack, celebrateWin } from './chips3d.js?v=rg4';
import { SALONS, fmt } from './state.js?v=rg4';

const SUITS = ['♠', '♥', '♦', '♣'];
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'V', 'D', 'R'];
const wait = ms => new Promise(r => setTimeout(r, ms));

export function scoreHand(cards) {
  let total = 0, aces = 0;
  for (const c of cards) {
    const r = c % 13;
    total += Math.min(r + 1, 10);
    if (r === 0) aces++;
  }
  while (aces > 0 && total + 10 <= 21) {
    total += 10;
    aces--;
  }
  return total;
}

function evalPerfectPairs(c1, c2) {
  if (c1 % 13 !== c2 % 13) return null;
  const s1 = Math.floor(c1 / 13), s2 = Math.floor(c2 / 13);
  if (s1 === s2) return { mult: 25, label: 'Paire Parfaite ×25' };
  const red1 = s1 === 1 || s1 === 2, red2 = s2 === 1 || s2 === 2;
  if (red1 === red2) return { mult: 12, label: 'Paire Colorée ×12' };
  return { mult: 6, label: 'Paire Mixte ×6' };
}

function eval21Plus3(c1, c2, up) {
  const cs = [c1, c2, up];
  const ranks = cs.map(c => c % 13).sort((a, b) => a - b);
  const suits = cs.map(c => Math.floor(c / 13));
  const flush = suits[0] === suits[1] && suits[1] === suits[2];
  const trips = ranks[0] === ranks[1] && ranks[1] === ranks[2];
  const isSeq = (ranks[1] === ranks[0] + 1 && ranks[2] === ranks[1] + 1) || (ranks[0] === 0 && ranks[1] === 11 && ranks[2] === 12);
  if (trips && flush) return { mult: 100, label: 'Brelan Parfait 21+3 ×100' };
  if (isSeq && flush) return { mult: 40, label: 'Quinte Flush 21+3 ×40' };
  if (trips) return { mult: 30, label: 'Brelan 21+3 ×30' };
  if (isSeq) return { mult: 10, label: 'Suite 21+3 ×10' };
  if (flush) return { mult: 5, label: 'Couleur 21+3 ×5' };
  return null;
}

// Cache haute définition des textures 3D de cartes (faces & dos Royal Gold)
const cardFrontCache = new Map();
const cardBackCache = new Map();

function getCardFrontTexture(code) {
  if (cardFrontCache.has(code)) return cardFrontCache.get(code);
  const suit = SUITS[Math.floor(code / 13)];
  const rank = RANKS[code % 13];
  const isRed = suit === '♥' || suit === '♦';
  const col = isRed ? '#cc1b36' : '#14151c';

  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 448;
  const g = c.getContext('2d');

  // Papier ivoire satiné avec bordure fine dorée interne
  const bg = g.createLinearGradient(0, 0, 320, 448);
  bg.addColorStop(0, '#fffdf9');
  bg.addColorStop(1, '#eee9dc');
  g.fillStyle = bg;
  g.beginPath();
  g.roundRect(4, 4, 312, 440, 22);
  g.fill();
  g.strokeStyle = '#d4c9b0';
  g.lineWidth = 4;
  g.stroke();

  g.strokeStyle = 'rgba(205, 165, 85, 0.35)';
  g.lineWidth = 2;
  g.beginPath();
  g.roundRect(18, 18, 284, 412, 14);
  g.stroke();

  // Coin supérieur gauche
  g.fillStyle = col;
  g.textAlign = 'center';
  g.font = '800 52px Space, Arial, sans-serif';
  g.fillText(rank, 50, 68);
  g.font = '46px Arial, sans-serif';
  g.fillText(suit, 50, 114);

  // Coin inférieur droit retourné
  g.save();
  g.translate(320 - 50, 448 - 68);
  g.rotate(Math.PI);
  g.font = '800 52px Space, Arial, sans-serif';
  g.fillText(rank, 0, 0);
  g.font = '46px Arial, sans-serif';
  g.fillText(suit, 0, 46);
  g.restore();

  // Grand emblème central
  if (['V', 'D', 'R'].includes(rank)) {
    g.strokeStyle = '#d4a84f';
    g.lineWidth = 3;
    g.beginPath();
    g.roundRect(74, 92, 172, 264, 12);
    g.stroke();
    g.fillStyle = isRed ? 'rgba(204,27,54,0.07)' : 'rgba(20,21,28,0.06)';
    g.fill();
    g.fillStyle = '#c89632';
    g.font = '42px Arial, sans-serif';
    g.fillText('♛', 160, 152);
    g.fillStyle = col;
    g.font = '900 112px Georgia, serif';
    g.fillText(rank, 160, 258);
    g.font = '56px Arial, sans-serif';
    g.fillText(suit, 160, 326);
  } else {
    g.fillStyle = col;
    g.font = rank === 'A' ? '156px Arial, sans-serif' : '132px Arial, sans-serif';
    g.textBaseline = 'middle';
    g.fillText(suit, 160, 228);
  }

  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  cardFrontCache.set(code, tex);
  return tex;
}

function getCardBackTexture(skin = 'noir') {
  if (cardBackCache.has(skin)) return cardBackCache.get(skin);
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 448;
  const g = c.getContext('2d');

  const pal = skin === 'celeste'
    ? { bg1: '#0e2440', bg2: '#071324', gold: '#8ce0ff' }
    : skin === 'emeraude'
    ? { bg1: '#0d3625', bg2: '#061a11', gold: '#6ef0b8' }
    : skin === 'phoenix'
    ? { bg1: '#42120b', bg2: '#1f0704', gold: '#ffb25c' }
    : skin === 'imperial'
    ? { bg1: '#26242c', bg2: '#100f14', gold: '#fff2b2' }
    : { bg1: '#1a1712', bg2: '#0c0b09', gold: '#e8c16d' };

  g.fillStyle = '#f8f4ea';
  g.beginPath();
  g.roundRect(4, 4, 312, 440, 22);
  g.fill();

  const grd = g.createRadialGradient(160, 224, 20, 160, 224, 230);
  grd.addColorStop(0, pal.bg1);
  grd.addColorStop(1, pal.bg2);
  g.fillStyle = grd;
  g.beginPath();
  g.roundRect(16, 16, 288, 416, 15);
  g.fill();

  // Motif losange gravé or
  g.strokeStyle = pal.gold;
  g.globalAlpha = 0.25;
  g.lineWidth = 1.5;
  for (let i = -400; i < 600; i += 24) {
    g.beginPath(); g.moveTo(20, i); g.lineTo(300, i + 260); g.stroke();
    g.beginPath(); g.moveTo(300, i); g.lineTo(20, i + 260); g.stroke();
  }
  g.globalAlpha = 1;
  g.lineWidth = 3.5;
  g.beginPath();
  g.roundRect(26, 26, 268, 396, 12);
  g.stroke();

  // Médaillon Royal Gold au dos
  g.fillStyle = pal.bg2;
  g.beginPath();
  g.arc(160, 224, 64, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.fillStyle = pal.gold;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '46px Arial, sans-serif';
  g.fillText('♛', 160, 208);
  g.font = '800 18px Space, Arial, sans-serif';
  g.fillText('ROYAL GOLD', 160, 248);

  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  cardBackCache.set(skin, tex);
  return tex;
}

// Texture haute précision du feutre de table Blackjack 3D
function makeFeltTexture(tableSkin = 'obsidian') {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 1280;
  const g = c.getContext('2d');

  const themes = {
    obsidian:        { c1: '#15181f', c2: '#0b0c10', line: '#e6c275' },
    emerald:         { c1: '#0f3828', c2: '#071d14', line: '#dfbe73' },
    nebula:          { c1: '#10233d', c2: '#081221', line: '#8bd8ff' },
    volcano:         { c1: '#2b130d', c2: '#140806', line: '#ffb067' },
    imperial_purple: { c1: '#2a1236', c2: '#120718', line: '#f3d085' },
    marble:          { c1: '#27262d', c2: '#101014', line: '#fff0ad' }
  };
  const th = themes[tableSkin] || themes.obsidian;

  const rad = g.createRadialGradient(1024, 420, 80, 1024, 560, 1080);
  rad.addColorStop(0, th.c1);
  rad.addColorStop(1, th.c2);
  g.fillStyle = rad;
  g.fillRect(0, 0, 2048, 1280);

  // Grain subtil de drap de casino
  g.fillStyle = 'rgba(255,255,255,0.015)';
  for (let i = 0; i < 4500; i++) {
    g.fillRect((i * 73) % 2048, (i * 137) % 1280, 2, 2);
  }

  g.save();
  g.strokeStyle = th.line;
  g.fillStyle = th.line;
  g.textAlign = 'center';

  // Arcs royaux gravés sur le drap
  g.globalAlpha = 0.55;
  g.lineWidth = 5;
  g.beginPath();
  g.arc(1024, -140, 860, 0.22 * Math.PI, 0.78 * Math.PI);
  g.stroke();

  g.globalAlpha = 0.32;
  g.lineWidth = 3;
  g.beginPath();
  g.arc(1024, -140, 945, 0.21 * Math.PI, 0.79 * Math.PI);
  g.stroke();

  // Emblème et inscriptions officielles sur le tapis
  g.globalAlpha = 0.78;
  g.font = '800 44px Georgia, serif';
  g.fillText('♛  L E   R O Y A L   G O L D  ♛', 1024, 470);

  g.globalAlpha = 0.58;
  g.font = '800 30px Space, Arial, sans-serif';
  g.fillText('LE BLACKJACK PAIE 3 CONTRE 2', 1024, 535);

  g.globalAlpha = 0.42;
  g.font = '700 22px Manrope, Arial, sans-serif';
  g.fillText('LE CROUPIER TIRE À 16 ET RESTE SUR TOUT 17   •   ASSURANCE 2 CONTRE 1', 1024, 585);

  // Inscriptions des 3 cercles d'or directement peintes sur le drap !
  // Coordonnées monde : table fait 11.2 × 7.0 -> centre (0,0) = (1024, 640)
  // Spot Principal (0, +1.95) -> (1024, 640 + 1.95/7*1280 = 996)
  // Spot Paires (-1.85, +1.72) -> (1024 - 1.85/11.2*2048 = 686, 640 + 1.72/7*1280 = 954)
  // Spot 21+3 (+1.85, +1.72) -> (1362, 954)
  g.globalAlpha = 0.72;
  g.font = '800 22px Space, Arial, sans-serif';
  g.fillText('MISE PRINCIPALE', 1024, 1135);
  g.font = '800 19px Space, Arial, sans-serif';
  g.fillText('PAIRES ×25', 686, 1058);
  g.fillText('21+3 ×100', 1362, 1058);
  g.restore();

  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createBlackjackController({ store, sfx, notify, getUnit, setBusyState, onUpdate }) {
  const { data, rand } = store;

  // Positions 3D exactes des 3 cercles d'or sur le tapis
  const SPOTS = {
    main: { x: 0,     z: 1.95, r: 0.62, label: 'Mise Principale' },
    pp:   { x: -1.85, z: 1.72, r: 0.40, label: 'Side Bet Paires' },
    p213: { x: 1.85,  z: 1.72, r: 0.40, label: 'Side Bet 21+3' }
  };
  const SHOE_POS = { x: 3.7, y: 0.32, z: -2.05 };

  let bets = { main: [], pp: [], p213: [] };
  let prevBets = null;
  let round = null;
  let hoveredSpot = null;

  // Objets Three.js de la scène 3D
  let sceneCtx = null;
  let rafId = null;
  let tweens = [];

  const sum = arr => arr.reduce((a, b) => a + b, 0);
  const stagedTotal = () => sum(bets.main) + sum(bets.pp) + sum(bets.p213);
  const currentTotal = () => round ? round.totalStaked : stagedTotal();

  function addTween(obj) {
    tweens.push({ ...obj, start: performance.now() });
  }

  function init3D(canvas, host) {
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(34, 16 / 9, 0.1, 60);
    const camPos = { x: 0, y: 7.35, z: 7.45 };
    const lookAt = { x: 0, y: 0, z: -0.15 };
    camera.position.set(camPos.x, camPos.y, camPos.z);
    camera.lookAt(lookAt.x, lookAt.y, lookAt.z);

    // Éclairage chaud de table Monte-Carlo
    const spotMain = new T.DirectionalLight(0xfff5e0, 2.45);
    spotMain.position.set(0, 9, 3.5);
    const rimLight = new T.DirectionalLight(0xffd280, 1.35);
    rimLight.position.set(-5, 5, -4);
    const hemi = new T.HemisphereLight(0xfff8eb, 0x1a1822, 1.15);
    scene.add(spotMain, rimLight, hemi);

    // Plateau de table feutré (11.2 × 7.0) + bordure acajou & rail d'or 24K
    const feltMat = new T.MeshStandardMaterial({
      map: makeFeltTexture(data.cosmetics.tableSkin),
      roughness: 0.86,
      metalness: 0.04
    });
    const tableMesh = new T.Mesh(new T.BoxGeometry(11.2, 0.16, 7.0), feltMat);
    tableMesh.position.set(0, -0.08, 0);
    scene.add(tableMesh);

    const woodMat = new T.MeshStandardMaterial({ color: 0x26130b, roughness: 0.28, metalness: 0.18 });
    const goldMat = new T.MeshStandardMaterial({ color: 0xebbe68, roughness: 0.18, metalness: 0.86 });
    const goldBrightMat = new T.MeshStandardMaterial({ color: 0xffe89e, roughness: 0.12, metalness: 0.92 });
    const darkAcrylic = new T.MeshStandardMaterial({ color: 0x121318, roughness: 0.15, metalness: 0.55 });

    // Bordures acajou & joncs dorés autour de la table
    const topRail = new T.Mesh(new T.BoxGeometry(11.8, 0.34, 0.52), woodMat);
    topRail.position.set(0, 0.08, -3.55);
    const botRail = new T.Mesh(new T.BoxGeometry(11.8, 0.36, 0.58), woodMat);
    botRail.position.set(0, 0.09, 3.58);
    const leftRail = new T.Mesh(new T.BoxGeometry(0.52, 0.34, 7.6), woodMat);
    leftRail.position.set(-5.7, 0.08, 0);
    const rightRail = new T.Mesh(new T.BoxGeometry(0.52, 0.34, 7.6), woodMat);
    rightRail.position.set(5.7, 0.08, 0);
    const goldTrimTop = new T.Mesh(new T.BoxGeometry(11.2, 0.05, 0.06), goldMat);
    goldTrimTop.position.set(0, 0.18, -3.28);
    const goldTrimBot = new T.Mesh(new T.BoxGeometry(11.2, 0.05, 0.06), goldMat);
    goldTrimBot.position.set(0, 0.2, 3.28);
    scene.add(topRail, botRail, leftRail, rightRail, goldTrimTop, goldTrimBot);

    // Râtelier de banque du Croupier en haut au centre (rempli de jetons 3D décoratifs !)
    const trayGroup = new T.Group();
    const trayBase = new T.Mesh(new T.BoxGeometry(3.2, 0.18, 0.68), darkAcrylic);
    const trayRim = new T.Mesh(new T.BoxGeometry(3.3, 0.12, 0.76), goldMat);
    trayRim.position.y = -0.03;
    trayGroup.add(trayRim, trayBase);
    const rackVals = [5, 10, 25, 100, 500, 1000];
    rackVals.forEach((v, colIdx) => {
      for (let k = 0; k < 6; k++) {
        const cm = createThreeChipMesh(v, 'montecarlo');
        cm.scale.set(0.58, 0.58, 0.58);
        cm.rotation.x = Math.PI / 2.2;
        cm.position.set(-1.18 + colIdx * 0.47, 0.14, -0.14 + k * 0.055);
        trayGroup.add(cm);
      }
    });
    trayGroup.position.set(0, 0.06, -2.88);
    scene.add(trayGroup);

    // Sabot 3D en acrylique fumé & laiton à droite (d'où sortent physiquement toutes les cartes !)
    const shoeGroup = new T.Group();
    const shoeBody = new T.Mesh(new T.BoxGeometry(1.05, 0.56, 1.85), darkAcrylic);
    const shoeGold = new T.Mesh(new T.BoxGeometry(1.1, 0.08, 1.92), goldMat);
    shoeGold.position.y = -0.25;
    const innerCards = new T.Mesh(new T.BoxGeometry(0.84, 0.38, 1.35), new T.MeshStandardMaterial({ color: 0xf4efe4, roughness: 0.5 }));
    innerCards.position.set(0, 0.04, 0.08);
    innerCards.rotation.x = 0.22;
    shoeGroup.add(shoeBody, shoeGold, innerCards);
    shoeGroup.position.set(SHOE_POS.x, 0.26, SHOE_POS.z);
    shoeGroup.rotation.y = -0.46;
    scene.add(shoeGroup);

    // Sabot de défausse à gauche
    const discardGroup = new T.Group();
    const discBase = new T.Mesh(new T.BoxGeometry(0.96, 0.42, 1.32), darkAcrylic);
    const discTrim = new T.Mesh(new T.BoxGeometry(1.02, 0.07, 1.38), goldMat);
    discTrim.position.y = -0.18;
    discardGroup.add(discBase, discTrim);
    discardGroup.position.set(-3.7, 0.21, -2.05);
    discardGroup.rotation.y = 0.46;
    scene.add(discardGroup);

    // Les 3 Cercles de Mise en Or 3D sculptés sur le tapis
    const rings = {};
    for (const [key, cfg] of Object.entries(SPOTS)) {
      const mat = key === 'main' ? goldBrightMat.clone() : goldMat.clone();
      const ring = new T.Mesh(new T.TorusGeometry(cfg.r, key === 'main' ? 0.036 : 0.024, 12, 64), mat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(cfg.x, 0.015, cfg.z);
      scene.add(ring);
      rings[key] = ring;
    }

    // Anneau projecteur pour indiquer la main active lors d'un Split
    const activeHandRing = new T.Mesh(new T.TorusGeometry(0.78, 0.028, 10, 56), goldBrightMat.clone());
    activeHandRing.rotation.x = Math.PI / 2;
    activeHandRing.visible = false;
    scene.add(activeHandRing);

    const chipsGroup = new T.Group();
    const cardsGroup = new T.Group();
    scene.add(chipsGroup, cardsGroup);

    function resize() {
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Ajuste légèrement le FOV sur écrans étroits pour que les 3 cercles restent bien cadrés
      camera.fov = camera.aspect < 1.25 ? 43 : 33.5;
      camera.updateProjectionMatrix();
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    // Conversion exacte d'un point écran (clientX, clientY) en point (x, z) sur le tapis y = 0.02
    function screenToTable(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = 1 - ((clientY - rect.top) / rect.height) * 2;

      const fx = lookAt.x - camPos.x, fy = lookAt.y - camPos.y, fz = lookAt.z - camPos.z;
      const fl = Math.hypot(fx, fy, fz);
      const Fn = { x: fx / fl, y: fy / fl, z: fz / fl };
      // Right = (1, 0, 0), Up = (0, -Fn.z, Fn.y)
      const Un = { x: 0, y: -Fn.z, z: Fn.y };
      const tanHalf = Math.tan((camera.fov * Math.PI) / 360);

      const dx = Fn.x + ndcX * camera.aspect * tanHalf;
      const dy = Fn.y + Un.y * (ndcY * tanHalf);
      const dz = Fn.z + Un.z * (ndcY * tanHalf);
      if (Math.abs(dy) < 1e-5) return null;
      const t = (0.02 - camPos.y) / dy;
      if (t <= 0) return null;
      return { x: camPos.x + t * dx, z: camPos.z + t * dz };
    }

    return {
      renderer, scene, camera, feltMat, rings, activeHandRing, chipsGroup, cardsGroup, ro,
      screenToTable,
      refreshFeltSkin() {
        feltMat.map = makeFeltTexture(data.cosmetics.tableSkin);
        feltMat.needsUpdate = true;
      }
    };
  }

  // Reconstruit en 3D toutes les piles de jetons posées sur la table (avant ou pendant la manche)
  function sync3DChips(dropKey = null) {
    if (!sceneCtx) return;
    const grp = sceneCtx.chipsGroup;
    while (grp.children.length) grp.remove(grp.children[0]);

    const skin = data.cosmetics.chipSkin;
    const piles = [];

    if (!round) {
      if (sum(bets.main) > 0) piles.push({ key: 'main', x: SPOTS.main.x, z: SPOTS.main.z, amt: sum(bets.main) });
      if (sum(bets.pp) > 0)   piles.push({ key: 'pp',   x: SPOTS.pp.x,   z: SPOTS.pp.z,   amt: sum(bets.pp) });
      if (sum(bets.p213) > 0) piles.push({ key: 'p213', x: SPOTS.p213.x, z: SPOTS.p213.z, amt: sum(bets.p213) });
    } else {
      if (round.hands.length === 1) {
        piles.push({ key: 'main', x: 0, z: 2.02, amt: round.hands[0].bet });
      } else {
        round.hands.forEach((h, i) => {
          const x = i === 0 ? -1.55 : 1.55;
          piles.push({ key: 'h' + i, x, z: 2.02, amt: h.bet });
        });
      }
    }

    for (const p of piles) {
      const coins = decomposeStack(p.amt, 10);
      coins.forEach((val, idx) => {
        const mesh = createThreeChipMesh(val, skin);
        const jx = idx === 0 ? 0 : (((p.amt + idx * 13) % 7) - 3) * 0.012;
        const jz = idx === 0 ? 0 : (((p.amt + idx * 19) % 7) - 3) * 0.012;
        const targetY = 0.045 + idx * 0.086;
        mesh.rotation.y = (idx * 0.65) % (Math.PI * 2);

        if (dropKey === p.key && idx === coins.length - 1) {
          mesh.position.set(p.x + jx, targetY + 0.95, p.z + jz);
          addTween({
            duration: 210,
            onStep(u) {
              const e = 1 - Math.pow(1 - u, 2.4);
              mesh.position.y = (targetY + 0.95) * (1 - e) + targetY * e;
            }
          });
        } else {
          mesh.position.set(p.x + jx, targetY, p.z + jz);
        }
        grp.add(mesh);
      });
    }
  }

  // Crée une vraie carte 3D double-face (face en +Y quand rotation.z = 0, dos Royal Gold en +Y quand rotation.z = Math.PI)
  function create3DCardMesh(code) {
    const frontMat = new T.MeshStandardMaterial({ map: getCardFrontTexture(code), roughness: 0.35, metalness: 0.05 });
    const backMat = new T.MeshStandardMaterial({ map: getCardBackTexture(data.cosmetics.cardBack), roughness: 0.38, metalness: 0.12 });
    const edgeMat = new T.MeshStandardMaterial({ color: 0xf4efe2, roughness: 0.5 });
    // BoxGeometry faces: [+X, -X, +Y (top=front), -Y (bottom=back), +Z, -Z]
    const geo = new T.BoxGeometry(0.92, 0.018, 1.30);
    const mesh = new T.Mesh(geo, [edgeMat, edgeMat, frontMat, backMat, edgeMat, edgeMat]);
    return mesh;
  }

  // Fait glisser physiquement une carte 3D depuis le Sabot jusqu'à sa position sur le tapis !
  function deal3DCardTo(code, targetPos, faceDown = false, sideways = false, dur = 290) {
    if (!sceneCtx) return Promise.resolve(null);
    const mesh = create3DCardMesh(code);
    mesh.position.set(SHOE_POS.x - 0.25, SHOE_POS.y, SHOE_POS.z + 0.35);
    mesh.rotation.set(0, -0.45, Math.PI); // Sort du sabot face cachée !
    sceneCtx.cardsGroup.add(mesh);

    const endRotY = sideways ? Math.PI / 2 : (targetPos.rotY || 0);
    const endRotZ = faceDown ? Math.PI : 0;

    return new Promise(resolve => {
      addTween({
        duration: dur,
        onStep(u) {
          const e = 1 - Math.pow(1 - u, 2.6);
          mesh.position.x = (SHOE_POS.x - 0.25) * (1 - e) + targetPos.x * e;
          mesh.position.z = (SHOE_POS.z + 0.35) * (1 - e) + targetPos.z * e;
          // Arc aérien au-dessus du feutre
          mesh.position.y = SHOE_POS.y * (1 - e) + targetPos.y * e + Math.sin(u * Math.PI) * 0.42;
          mesh.rotation.y = -0.45 * (1 - e) + endRotY * e;
          mesh.rotation.z = Math.PI * (1 - e) + endRotZ * e;
        },
        onDone() {
          mesh.position.set(targetPos.x, targetPos.y, targetPos.z);
          mesh.rotation.set(0, endRotY, endRotZ);
          resolve(mesh);
        }
      });
    });
  }

  // Retourne en 3D la carte cachée du Croupier !
  function flip3DHoleCard(mesh, dur = 320) {
    if (!mesh) return Promise.resolve();
    const baseY = mesh.position.y;
    return new Promise(resolve => {
      addTween({
        duration: dur,
        onStep(u) {
          const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
          mesh.position.y = baseY + Math.sin(u * Math.PI) * 0.55;
          mesh.rotation.z = Math.PI * (1 - e);
        },
        onDone() {
          mesh.position.y = baseY;
          mesh.rotation.z = 0;
          resolve();
        }
      });
    });
  }

  // Recentre proprement les cartes 3D d'une main quand une nouvelle carte arrive
  function layoutHand3D(meshes, centerX, baseZ, doubledLast = false) {
    const n = meshes.length;
    const spacing = Math.min(0.56, 1.9 / Math.max(1, n));
    meshes.forEach((m, i) => {
      const tx = centerX + (i - (n - 1) / 2) * spacing;
      const tz = baseZ + i * 0.045;
      const ty = 0.015 + i * 0.019;
      const isSide = doubledLast && i === n - 1;
      const sx = m.position.x, sz = m.position.z;
      addTween({
        duration: 180,
        onStep(u) {
          const e = 1 - Math.pow(1 - u, 2);
          m.position.x = sx + (tx - sx) * e;
          m.position.z = sz + (tz - sz) * e;
          m.position.y = ty;
          if (isSide) m.rotation.y = Math.PI / 2;
        }
      });
    });
  }

  function startRenderLoop() {
    cancelAnimationFrame(rafId);
    const loop = now => {
      if (!sceneCtx || !document.getElementById('bjCanvas3d')) return;

      // Avancement des animations 3D (cartes & jetons)
      const active = [];
      for (const tw of tweens) {
        const u = Math.min(1, (now - tw.start) / tw.duration);
        tw.onStep(u);
        if (u < 1) active.push(tw);
        else tw.onDone?.();
      }
      tweens = active;

      // Pulsation dorée douce du cercle survolé ou du cercle principal en attente de mise
      for (const [key, ring] of Object.entries(sceneCtx.rings)) {
        const isHov = !round && hoveredSpot === key;
        const pulse = !round && key === 'main' && sum(bets.main) === 0 ? 1 + Math.sin(now * 0.005) * 0.05 : 1;
        const sc = isHov ? 1.08 : pulse;
        ring.scale.set(sc, sc, 1);
      }

      // Anneau projecteur sous la main active lors d'un Split
      if (round && !round.finished && round.hands.length > 1 && round.hands[round.idx]) {
        sceneCtx.activeHandRing.visible = true;
        sceneCtx.activeHandRing.position.set(round.idx === 0 ? -1.55 : 1.55, 0.014, 0.55);
      } else if (sceneCtx.activeHandRing) {
        sceneCtx.activeHandRing.visible = false;
      }

      sceneCtx.renderer.render(sceneCtx.scene, sceneCtx.camera);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
  }

  function spotAtWorld(pt) {
    if (!pt) return null;
    for (const [key, cfg] of Object.entries(SPOTS)) {
      if (Math.hypot(pt.x - cfg.x, pt.z - cfg.z) <= cfg.r + 0.22) return key;
    }
    return null;
  }

  function salonMax() {
    return (SALONS.find(s => s.id === data.salon) || SALONS[0]).maxBet;
  }

  function addChip(key = 'main') {
    if (round) return;
    const u = getUnit();
    if (stagedTotal() + u > salonMax()) return notify(`Plafond du salon atteint (${fmt(salonMax())} max · monte en VIP).`);
    if (stagedTotal() + u > data.balance) return notify('Solde insuffisant pour ajouter ce jeton.');
    bets[key].push(u);
    sfx('chip', bets[key].length);
    sync3DChips(key);
    renderHUD();
    onUpdate();
  }

  function removeChip(key = 'main') {
    if (round) return;
    if (bets[key].length) {
      bets[key].pop();
      sfx('unbet');
      sync3DChips();
      renderHUD();
      onUpdate();
    }
  }

  function mount(host) {
    host.innerHTML = `
      <div class="bj3dStage" id="bj3dStage">
        <canvas id="bjCanvas3d"></canvas>

        <div class="bjHudTop">
          <div class="bjScorePill dealerPill" id="bjDealerPill" hidden></div>
          <div class="bjCenterToast" id="bjStatusMsg"></div>
        </div>

        <div class="bjPlayerScores" id="bjPlayerScores"></div>

        <div class="bjHudBottom" id="bjHudBottom"></div>
      </div>
    `;

    const canvas = document.getElementById('bjCanvas3d');
    const stageEl = document.getElementById('bj3dStage');
    try {
      sceneCtx = init3D(canvas, stageEl);
    } catch {
      sceneCtx = null;
    }

    canvas.addEventListener('pointermove', e => {
      if (!sceneCtx || round) { canvas.style.cursor = 'default'; hoveredSpot = null; return; }
      const hit = spotAtWorld(sceneCtx.screenToTable(e.clientX, e.clientY));
      hoveredSpot = hit;
      canvas.style.cursor = hit ? 'pointer' : 'default';
    });

    canvas.addEventListener('pointerdown', e => {
      if (e.button === 2 || !sceneCtx || round) return;
      const hit = spotAtWorld(sceneCtx.screenToTable(e.clientX, e.clientY));
      if (hit) addChip(hit);
      else addChip('main'); // Un clic n'importe où sur le drap avant la donne pose simplement un jeton au centre !
    });

    canvas.addEventListener('contextmenu', e => {
      e.preventDefault();
      if (!sceneCtx || round) return;
      const hit = spotAtWorld(sceneCtx.screenToTable(e.clientX, e.clientY)) || 'main';
      removeChip(hit);
    });

    sync3DChips();
    renderHUD();
    startRenderLoop();
  }

  function renderHUD() {
    const dPill = document.getElementById('bjDealerPill');
    const msgEl = document.getElementById('bjStatusMsg');
    const pScores = document.getElementById('bjPlayerScores');
    const botEl = document.getElementById('bjHudBottom');
    if (!msgEl) return;

    if (!round) {
      if (dPill) dPill.hidden = true;
      const mBet = sum(bets.main), ppBet = sum(bets.pp), p3Bet = sum(bets.p213);
      const tot = mBet + ppBet + p3Bet;

      msgEl.innerHTML = tot > 0
        ? `Mise posée : <b>${fmt(mBet)}</b>${ppBet ? ` · Paires <b>${fmt(ppBet)}</b>` : ''}${p3Bet ? ` · 21+3 <b>${fmt(p3Bet)}</b>` : ''} — Prêt à distribuer`
        : `Clique sur le <b>cercle d’or</b> (ou sur <b>Poser jeton</b>) pour empiler tes jetons 3D`;

      pScores.innerHTML = '';

      botEl.innerHTML = `
        <div class="bjFloatControls">
          <button class="bjActionBtn goldOutline" id="bjDropChipBtn">+ Poser jeton (${fmt(getUnit())})</button>
          ${tot > 0 ? `
            <button class="bjActionBtn" id="bjDblStage">Doubler ×2</button>
            <button class="bjActionBtn" id="bjClrStage">Vider</button>
          ` : (prevBets ? `<button class="bjActionBtn" id="bjRepStage">↺ Rejouer (${fmt(sum(prevBets.main) + sum(prevBets.pp) + sum(prevBets.p213))})</button>` : '')}
        </div>
      `;

      document.getElementById('bjDropChipBtn').onclick = () => addChip('main');
      const dbl = document.getElementById('bjDblStage');
      if (dbl) dbl.onclick = () => {
        if (tot * 2 > data.balance) return notify('Solde insuffisant pour doubler.');
        bets.main = bets.main.map(v => v * 2);
        bets.pp = bets.pp.map(v => v * 2);
        bets.p213 = bets.p213.map(v => v * 2);
        sfx('chip', 5);
        sync3DChips('main');
        renderHUD();
        onUpdate();
      };
      const clr = document.getElementById('bjClrStage');
      if (clr) clr.onclick = () => {
        bets = { main: [], pp: [], p213: [] };
        sfx('sweep');
        sync3DChips();
        renderHUD();
        onUpdate();
      };
      const rep = document.getElementById('bjRepStage');
      if (rep) rep.onclick = () => {
        const c = sum(prevBets.main) + sum(prevBets.pp) + sum(prevBets.p213);
        if (c > data.balance) return notify('Solde insuffisant pour rejouer cette mise.');
        bets = { main: [...prevBets.main], pp: [...prevBets.pp], p213: [...prevBets.p213] };
        sfx('chip', 4);
        sync3DChips('main');
        renderHUD();
        onUpdate();
      };
      return;
    }

    // Manche en cours ou résolue
    if (dPill) {
      dPill.hidden = round.bank.length === 0;
      const bVal = round.hideHole ? scoreHand([round.bank[0]]) : scoreHand(round.bank);
      dPill.innerHTML = `Croupier <b>${bVal}${round.hideHole ? ' + ?' : ''}</b>`;
      dPill.className = 'bjScorePill dealerPill' + (!round.hideHole && bVal > 21 ? ' bust' : '');
    }

    msgEl.innerHTML = round.sideBanner ? `<span class="goldTxt">${round.sideBanner}</span> · ${round.msg}` : round.msg;

    pScores.innerHTML = round.hands.map((h, i) => {
      const sc = scoreHand(h.cards);
      const isTurn = !round.finished && !round.insurancePrompt && i === round.idx;
      const posCls = round.hands.length === 1 ? 'centerScore' : (i === 0 ? 'leftScore' : 'rightScore');
      return `
        <div class="bjScorePill playerPill ${posCls} ${isTurn ? 'activePill' : ''} ${sc > 21 ? 'bust' : sc === 21 ? 'blackjack' : ''}">
          ${round.hands.length > 1 ? `Main ${i + 1}` : 'Vous'} <b>${h.cards.length ? sc : '…'}</b>
          ${h.tag ? `<em>${h.tag}</em>` : ''}
        </div>
      `;
    }).join('');

    if (round.animating) {
      botEl.innerHTML = '';
      return;
    }

    if (round.finished) {
      botEl.innerHTML = `
        <div class="bjFloatControls">
          <button class="bjActionBtn primary3d" id="bjNextHandBtn">↻ Rejouer / Nouvelle main</button>
        </div>
      `;
      document.getElementById('bjNextHandBtn').onclick = resetForNextHand;
      return;
    }

    if (round.insurancePrompt) {
      const insCost = Math.ceil(round.hands[0].bet / 2);
      const ok = data.balance >= insCost;
      botEl.innerHTML = `
        <div class="bjFloatControls">
          <button class="bjActionBtn goldOutline" id="bjInsYes" ${ok ? '' : 'disabled'}>🛡️ Prendre l’Assurance (${fmt(insCost)})</button>
          <button class="bjActionBtn" id="bjInsNo">Continuer sans assurance</button>
        </div>
      `;
      document.getElementById('bjInsYes').onclick = () => resolveInsurance(true);
      document.getElementById('bjInsNo').onclick = () => resolveInsurance(false);
      return;
    }

    const h = round.hands[round.idx];
    if (h) {
      const pair = h.cards.length === 2;
      const funds = data.balance >= h.bet;
      const canDouble = pair && funds;
      const canSplit = pair && !h.fromSplit && round.hands.length === 1 && (h.cards[0] % 13 === h.cards[1] % 13) && funds;
      const canSurrender = pair && !h.fromSplit;

      botEl.innerHTML = `
        <div class="bjFloatControls">
          <button class="bjActionBtn hitBtn" id="bjHit3d">＋ Tirer</button>
          <button class="bjActionBtn standBtn" id="bjStand3d">✋ Rester</button>
          ${canDouble ? `<button class="bjActionBtn goldOutline" id="bjDbl3d">×2 Doubler</button>` : ''}
          ${canSplit ? `<button class="bjActionBtn goldOutline" id="bjSpl3d">⇄ Séparer</button>` : ''}
          ${canSurrender ? `<button class="bjActionBtn subtleBtn" id="bjSur3d">Abandon (50 %)</button>` : ''}
        </div>
      `;
      document.getElementById('bjHit3d').onclick = hit;
      document.getElementById('bjStand3d').onclick = stand;
      if (canDouble) document.getElementById('bjDbl3d').onclick = doDouble;
      if (canSplit) document.getElementById('bjSpl3d').onclick = doSplit;
      if (canSurrender) document.getElementById('bjSur3d').onclick = doSurrender;
    }
  }

  function clear3DCards() {
    if (!sceneCtx) return;
    while (sceneCtx.cardsGroup.children.length) {
      sceneCtx.cardsGroup.remove(sceneCtx.cardsGroup.children[0]);
    }
  }

  async function deal() {
    if (round) return;
    if (sum(bets.main) === 0) {
      const u = getUnit();
      if (u + sum(bets.pp) + sum(bets.p213) > data.balance) return notify('Solde insuffisant pour distribuer.');
      bets.main = [u];
      sync3DChips('main');
    }

    const totalCost = stagedTotal();
    if (totalCost > data.balance) return notify('Solde insuffisant.');

    prevBets = { main: [...bets.main], pp: [...bets.pp], p213: [...bets.p213] };
    const mainBet = sum(bets.main);
    const ppBet = sum(bets.pp);
    const p3Bet = sum(bets.p213);

    data.balance -= totalCost;
    setBusyState(true);
    clear3DCards();

    const deck = Array.from({ length: 312 }, (_, i) => i % 52);
    for (let i = deck.length - 1; i > 0; i--) {
      const j = rand(i + 1);
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    round = {
      deck,
      bank: [],
      bankMeshes: [],
      hideHole: true,
      hands: [{ cards: [], meshes: [], bet: mainBet, fromSplit: false, surrendered: false, splitAces: false, doubled: false, tag: '' }],
      idx: 0,
      animating: true,
      finished: false,
      insurancePrompt: false,
      insuranceBet: 0,
      totalStaked: totalCost,
      sideWin: 0,
      sideBanner: '',
      msg: 'Distribution depuis le sabot…'
    };

    bets = { main: [], pp: [], p213: [] };
    sync3DChips();
    renderHUD();
    onUpdate();

    // Distribution 3D réaliste : Joueur 1 -> Croupier 1 (visible) -> Joueur 2 -> Croupier 2 (cachée en 3D !)
    const h0 = round.hands[0];

    const c1 = deck.pop();
    h0.cards.push(c1);
    sfx('card');
    h0.meshes.push(await deal3DCardTo(c1, { x: -0.24, y: 0.015, z: 0.58 }));
    renderHUD();

    const d1 = deck.pop();
    round.bank.push(d1);
    sfx('card');
    round.bankMeshes.push(await deal3DCardTo(d1, { x: -0.24, y: 0.015, z: -1.32 }));
    renderHUD();

    const c2 = deck.pop();
    h0.cards.push(c2);
    sfx('card');
    h0.meshes.push(await deal3DCardTo(c2, { x: 0.24, y: 0.032, z: 0.63 }));
    renderHUD();

    const d2 = deck.pop();
    round.bank.push(d2);
    sfx('card');
    round.bankMeshes.push(await deal3DCardTo(d2, { x: 0.24, y: 0.032, z: -1.28 }, true)); // Face cachée !

    // Évaluation immédiate des Side Bets
    const edgeBonus = 1 + 0.05 * store.relicRank('bjEdge');
    const sideMsgs = [];
    if (ppBet > 0) {
      const res = evalPerfectPairs(h0.cards[0], h0.cards[1]);
      if (res) {
        const w = Math.ceil(ppBet * (res.mult * edgeBonus + 1));
        round.sideWin += w;
        sideMsgs.push(`${res.label} (+${fmt(w)})`);
      }
    }
    if (p3Bet > 0) {
      const res = eval21Plus3(h0.cards[0], h0.cards[1], round.bank[0]);
      if (res) {
        const w = Math.ceil(p3Bet * (res.mult * edgeBonus + 1));
        round.sideWin += w;
        sideMsgs.push(`${res.label} (+${fmt(w)})`);
      }
    }
    if (round.sideWin > 0) {
      round.sideBanner = sideMsgs.join(' · ');
      sfx('win');
      store.unlockAchievement('bj_side');
    }

    round.animating = false;

    if (round.bank[0] % 13 === 0) {
      round.insurancePrompt = true;
      round.msg = 'Le Croupier montre un As · Voulez-vous assurer ?';
      setBusyState(false);
      renderHUD();
      onUpdate();
      return;
    }

    await checkPeekAndContinue();
  }

  async function resolveInsurance(take) {
    if (!round || !round.insurancePrompt) return;
    round.insurancePrompt = false;
    if (take) {
      const cost = Math.ceil(round.hands[0].bet / 2);
      if (data.balance >= cost) {
        data.balance -= cost;
        round.insuranceBet = cost;
        round.totalStaked += cost;
        sfx('chip', 3);
      }
    }
    await checkPeekAndContinue();
  }

  async function checkPeekAndContinue() {
    if (scoreHand(round.bank) === 21) {
      await finishDealerAndSettle();
      return;
    }
    round.idx = 0;
    await advanceTurn();
  }

  async function advanceTurn() {
    while (round.idx < round.hands.length) {
      const h = round.hands[round.idx];
      const sc = scoreHand(h.cards);
      if (h.surrendered || h.splitAces || sc >= 21) {
        if (sc === 21 && h.cards.length === 2 && !h.fromSplit) {
          h.tag = 'BLACKJACK !';
          sfx('win');
        }
        round.idx++;
      } else {
        break;
      }
    }
    if (round.idx >= round.hands.length) {
      await finishDealerAndSettle();
    } else {
      setBusyState(false);
      const h = round.hands[round.idx];
      round.msg = `${round.hands.length > 1 ? `Main ${round.idx + 1} : ` : ''}Votre score est de <b>${scoreHand(h.cards)}</b> — À vous de jouer`;
      renderHUD();
      onUpdate();
    }
  }

  async function hit() {
    if (!round || round.animating || round.finished || round.insurancePrompt) return;
    const h = round.hands[round.idx];
    if (!h) return;
    round.animating = true;
    setBusyState(true);
    renderHUD();

    const c = round.deck.pop();
    h.cards.push(c);
    sfx('card');
    const centerX = round.hands.length === 1 ? 0 : (round.idx === 0 ? -1.55 : 1.55);
    const mesh = await deal3DCardTo(c, { x: centerX + 0.45, y: 0.015 + h.meshes.length * 0.02, z: 0.62 });
    if (mesh) {
      h.meshes.push(mesh);
      layoutHand3D(h.meshes, centerX, 0.58, false);
    }

    round.animating = false;
    if (scoreHand(h.cards) >= 21) {
      round.idx++;
      await advanceTurn();
    } else {
      setBusyState(false);
      round.msg = `${round.hands.length > 1 ? `Main ${round.idx + 1} : ` : ''}Score <b>${scoreHand(h.cards)}</b> — Tirer ou Rester ?`;
      renderHUD();
      onUpdate();
    }
  }

  async function stand() {
    if (!round || round.animating || round.finished || round.insurancePrompt) return;
    round.idx++;
    await advanceTurn();
  }

  async function doDouble() {
    if (!round || round.animating || round.finished) return;
    const h = round.hands[round.idx];
    if (!h || h.cards.length !== 2 || data.balance < h.bet) return;

    round.animating = true;
    setBusyState(true);
    data.balance -= h.bet;
    round.totalStaked += h.bet;
    h.bet *= 2;
    h.doubled = true;
    sfx('chip', 5);
    sync3DChips('main');
    renderHUD();

    const c = round.deck.pop();
    h.cards.push(c);
    sfx('card');
    const centerX = round.hands.length === 1 ? 0 : (round.idx === 0 ? -1.55 : 1.55);
    // En vrai casino, la carte du Double est posée à l'horizontale (sideways = true) !
    const mesh = await deal3DCardTo(c, { x: centerX + 0.52, y: 0.055, z: 0.64 }, false, true);
    if (mesh) {
      h.meshes.push(mesh);
      layoutHand3D(h.meshes, centerX, 0.58, true);
    }

    round.animating = false;
    round.idx++;
    await advanceTurn();
  }

  async function doSplit() {
    if (!round || round.animating || round.finished) return;
    const h = round.hands[0];
    if (!h || round.hands.length !== 1 || h.cards.length !== 2 || data.balance < h.bet) return;

    round.animating = true;
    setBusyState(true);
    data.balance -= h.bet;
    round.totalStaked += h.bet;
    const isAce = h.cards[0] % 13 === 0;

    const c2 = h.cards.pop();
    const m2 = h.meshes.pop();
    h.fromSplit = true;
    h.splitAces = isAce;

    const twin = {
      cards: [c2],
      meshes: m2 ? [m2] : [],
      bet: h.bet,
      fromSplit: true,
      surrendered: false,
      splitAces: isAce,
      doubled: false,
      tag: ''
    };
    round.hands.push(twin);
    sfx('chip', 4);
    sync3DChips();

    // Écarte physiquement les 2 cartes en 3D à gauche (-1.55) et à droite (+1.55)
    layoutHand3D(h.meshes, -1.55, 0.58);
    layoutHand3D(twin.meshes, 1.55, 0.58);
    await wait(220);

    // Distribue la 2e carte sur chacune des deux mains séparées
    const n1 = round.deck.pop();
    h.cards.push(n1);
    sfx('card');
    const nm1 = await deal3DCardTo(n1, { x: -1.32, y: 0.035, z: 0.62 });
    if (nm1) { h.meshes.push(nm1); layoutHand3D(h.meshes, -1.55, 0.58); }

    const n2 = round.deck.pop();
    twin.cards.push(n2);
    sfx('card');
    const nm2 = await deal3DCardTo(n2, { x: 1.78, y: 0.035, z: 0.62 });
    if (nm2) { twin.meshes.push(nm2); layoutHand3D(twin.meshes, 1.55, 0.58); }

    round.animating = false;
    await advanceTurn();
  }

  async function doSurrender() {
    if (!round || round.animating || round.finished) return;
    const h = round.hands[round.idx];
    if (!h || h.cards.length !== 2 || h.fromSplit) return;
    h.surrendered = true;
    h.tag = 'Abandon';
    sfx('unbet');
    round.idx++;
    await advanceTurn();
  }

  async function finishDealerAndSettle() {
    round.animating = true;
    setBusyState(true);
    round.hideHole = false;
    round.msg = 'Le Croupier révèle sa carte cachée…';
    sfx('flip');
    await flip3DHoleCard(round.bankMeshes[1]);
    renderHUD();
    await wait(380);

    const dealerNatural = scoreHand(round.bank) === 21 && round.bank.length === 2;
    const needDealerDraw = !dealerNatural && round.hands.some(h =>
      !h.surrendered && scoreHand(h.cards) <= 21 && !(h.cards.length === 2 && !h.fromSplit && scoreHand(h.cards) === 21)
    );

    if (needDealerDraw) {
      while (scoreHand(round.bank) < 17) {
        round.msg = `Croupier à <b>${scoreHand(round.bank)}</b> · Il tire une carte…`;
        renderHUD();
        await wait(480);
        const c = round.deck.pop();
        round.bank.push(c);
        sfx('card');
        const m = await deal3DCardTo(c, { x: 0.5, y: 0.015 + round.bankMeshes.length * 0.02, z: -1.28 });
        if (m) {
          round.bankMeshes.push(m);
          layoutHand3D(round.bankMeshes, 0, -1.30);
        }
        renderHUD();
      }
      await wait(240);
    }

    const dScore = scoreHand(round.bank);
    let totalReturn = round.sideWin;
    let gotNat = false, splitWon = false;
    const outcomes = [];

    if (round.insuranceBet > 0 && dealerNatural) {
      totalReturn += round.insuranceBet * 3;
      outcomes.push('Assurance gagnée');
    }

    for (const h of round.hands) {
      const p = scoreHand(h.cards);
      const nat = !h.fromSplit && h.cards.length === 2 && p === 21;
      let ret = 0;
      if (h.surrendered) {
        ret = Math.ceil(h.bet * 0.5);
        h.tag = `Abandon +${fmt(ret)}`;
      } else if (p > 21) {
        h.tag = 'Dépassé';
      } else if (nat) {
        if (dealerNatural) { ret = h.bet; h.tag = 'Égalité'; }
        else { gotNat = true; ret = Math.ceil(h.bet * 2.5); h.tag = `BLACKJACK +${fmt(ret)}`; }
      } else if (dealerNatural) {
        h.tag = 'Battu par BJ';
      } else if (dScore > 21 || p > dScore) {
        ret = h.bet * 2;
        h.tag = `Gagné +${fmt(ret)}`;
        if (h.fromSplit) splitWon = true;
      } else if (p === dScore) {
        ret = h.bet;
        h.tag = 'Égalité';
      } else {
        h.tag = 'Perdu';
      }
      totalReturn += ret;
      outcomes.push(h.tag);
    }

    const wager = round.totalStaked;
    store.recordRound({
      game: 'blackjack',
      bet: wager,
      win: totalReturn,
      result: outcomes.join(' / ')
    });

    if (gotNat) store.unlockAchievement('bj_nat');
    if (splitWon) store.unlockAchievement('bj_split_win');

    sfx(totalReturn > wager ? 'win' : totalReturn === wager ? 'draw' : 'lose');
    round.finished = true;
    round.animating = false;
    round.msg = (dScore > 21 ? `Le Croupier saute à ${dScore} ! ` : `Croupier : ${dScore} · `) +
      (totalReturn > 0 ? `<b class="goldTxt">Gain : +${fmt(totalReturn)} jetons</b>` : 'La banque remporte la main');

    setBusyState(false);
    renderHUD();
    onUpdate();

    if (totalReturn >= wager * 2.4 && totalReturn >= 10000) {
      celebrateWin({
        amount: totalReturn,
        mult: wager > 0 ? totalReturn / wager : 0,
        title: gotNat ? 'BLACKJACK ROYAL GOLD' : 'VICTOIRE AU BLACKJACK',
        subtitle: outcomes.join(' · '),
        sfx
      });
    }
  }

  function resetForNextHand() {
    if (!round || !round.finished) return;
    round = null;
    clear3DCards();
    if (prevBets) {
      const c = sum(prevBets.main) + sum(prevBets.pp) + sum(prevBets.p213);
      if (c <= data.balance) {
        bets = { main: [...prevBets.main], pp: [...prevBets.pp], p213: [...prevBets.p213] };
      }
    }
    sync3DChips('main');
    renderHUD();
    onUpdate();
  }

  return {
    mount,
    render() {
      sceneCtx?.refreshFeltSkin?.();
      sync3DChips();
      renderHUD();
    },
    stop() {
      cancelAnimationFrame(rafId);
      sceneCtx?.ro?.disconnect?.();
    },
    inActiveHand: () => !!(round && !round.finished),
    isFinishedScreen: () => !!(round && round.finished),
    isWaitingInsurance: () => !!(round && round.insurancePrompt),
    stake: currentTotal,
    async primaryAction() {
      if (!round) return deal();
      if (round.finished) return resetForNextHand();
      if (round.insurancePrompt) return resolveInsurance(false);
      return hit();
    },
    async secondaryAction() {
      if (round && !round.finished && !round.insurancePrompt) return stand();
    }
  };
}
