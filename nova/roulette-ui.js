// LE ROYAL GOLD — Roulette Européenne EN DIRECT 24/7 Synchronisée Universelle
// Tout le monde voit le même tour en direct (#roundId), le même compte à rebours, le blocage automatique "Rien ne va plus" pendant que la roue tourne, et exactement le même numéro gagnant !
import { WHEEL_SEQ } from './wheel.js?v=rg4';
import { renderStackHTML, celebrateWin } from './chips3d.js?v=rg4';
import { SALONS, fmt } from './state.js?v=rg4';

export const REDS = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
export const numColor = n => n === 0 ? 'emerald' : REDS.has(n) ? 'red' : 'black';

// Cycle universel de 22 secondes basé sur l'horloge mondiale UTC :
// [0s .. 15.5s] Mises ouvertes ("Faites vos jeux" — on peut poser tout de suite après l'annonce du numéro !)
// [15.5s .. 22s] Mises verrouillées ("Rien ne va plus · Tirage en direct")
const CYCLE_MS = 22000;
const BET_MS   = 15500;
const SPIN_MS  = 6500;

// Hachage déterministe 64/32-bit sans biais sur l'identifiant universel du tour (37 cases équiprobables 1/37 = RTP 97,30 % exact)
function mix32(x) {
  let h = (x ^ 0x9e3779b9) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

export function universalRoundData(roundId) {
  // Rejection sampling déterministe pour éliminer 100 % du biais modulo sur 37 !
  const lim = 4294967296 - (4294967296 % 37);
  let salt = 0, h = 0;
  do {
    h = mix32((roundId * 2654435761 + salt * 1013904223) >>> 0);
    salt++;
  } while (h >= lim);
  const winner = h % 37;

  // Numéros Lightning universels pour ce tour (1 à 3 numéros, vrai RTP 97,10 % Evolution Gaming)
  const lCount = 1 + (mix32(roundId ^ 0x517cc1b7) % 3); // 1, 2 ou 3 numéros
  const multPool = [50, 50, 50, 100, 100, 150, 200, 500];
  const lightning = {};
  let k = 1;
  while (Object.keys(lightning).length < lCount && k < 20) {
    const num = mix32(roundId * 747796405 + k * 2891336453) % 37;
    if (!lightning[num]) {
      lightning[num] = multPool[mix32(roundId ^ (k * 0x27d4eb2d)) % multPool.length];
    }
    k++;
  }

  // Nombre réaliste de joueurs connectés simultanément à la table en direct
  const onlinePlayers = 18 + (mix32((roundId >>> 2) ^ 0x12345) % 29);
  const angleOffset = ((mix32(roundId ^ 0xabcdef) % 1000) / 1000) * Math.PI * 2;
  return { roundId, winner, lightning, onlinePlayers, angleOffset };
}

export function createRouletteController({ store, sfx, notify, modal, getUnit, setBusyState, onUpdate }) {
  const { data, save } = store;
  const table = {};
  let bets = [];
  let previous = [];
  let lockedBets = [];
  let eraseMode = false;
  let neighborSpan = 2;
  let showRacetrack = false;
  let painting = false;
  let paintedInStroke = new Set();

  // État du flux EN DIRECT 24/7
  let wheelRef = null;
  let liveHistory = []; // [{ roundId, n, lmult }]
  let currentRoundId = -1;
  let phase = 'betting'; // 'betting' | 'spinning' | 'result'
  let spinningRoundId = -1;
  let settledRoundId = -1;
  let lastWinner = null;
  let lightningMap = {};
  let activeView = true;

  function registerSpot(id, label, mult, nums) {
    const set = new Set(nums);
    table[id] = { id, label, mult, nums, hit: n => set.has(n) };
  }

  for (let n = 0; n <= 36; n++) registerSpot(String(n), `Plein ${n}`, 36, [n]);
  for (let i = 0; i < 3; i++) {
    const colNums = [];
    for (let n = 1; n <= 36; n++) if ((n - 1) % 3 === 2 - i) colNums.push(n);
    registerSpot('c' + i, `Colonne ${3 - i}`, 3, colNums);
    const dozNums = Array.from({ length: 12 }, (_, k) => i * 12 + k + 1);
    registerSpot('d' + i, `${i * 12 + 1}–${(i + 1) * 12}`, 3, dozNums);
  }
  const simpleDefs = [
    ['s0', 'Manque (1–18)', n => n >= 1 && n <= 18],
    ['s1', 'Pair',          n => n > 0 && n % 2 === 0],
    ['s2', 'Rouge',         n => REDS.has(n)],
    ['s3', 'Noir',          n => n > 0 && !REDS.has(n)],
    ['s4', 'Impair',        n => n > 0 && n % 2 === 1],
    ['s5', 'Passe (19–36)', n => n >= 19 && n <= 36]
  ];
  for (const [id, lbl, fn] of simpleDefs) {
    registerSpot(id, lbl, 2, Array.from({ length: 37 }, (_, n) => n).filter(fn));
  }

  const hotspots = [];
  const addHotspot = (nums, kind, mult, xCol, yRow, cls = 'spot') => {
    const sorted = [...nums].sort((a, b) => a - b);
    const id = 'sp_' + sorted.join('_');
    registerSpot(id, `${kind} ${sorted.join('·')}`, mult, sorted);
    hotspots.push({ id, xPct: (xCol / 13) * 100, yPct: (yRow / 3) * 100, cls });
  };

  addHotspot([0, 3], 'Cheval', 18, 1, 0.5);
  addHotspot([0, 2], 'Cheval', 18, 1, 1.5);
  addHotspot([0, 1], 'Cheval', 18, 1, 2.5);
  addHotspot([0, 2, 3], 'Trio', 12, 1, 1, 'spot corner');
  addHotspot([0, 1, 2], 'Trio', 12, 1, 2, 'spot corner');
  // Premiers Quatre (0,1,2,3) légèrement au-dessus de la bordure pour ne pas gêner les Douzaines
  addHotspot([0, 1, 2, 3], 'Premiers Quatre', 9, 1, 2.94, 'spot corner');

  for (let c = 0; c < 12; c++) {
    const base = c * 3 + 1;
    const nBot = base, nMid = base + 1, nTop = base + 2;
    const colCenter = 1.5 + c;
    addHotspot([nMid, nTop], 'Cheval', 18, colCenter, 1);
    addHotspot([nBot, nMid], 'Cheval', 18, colCenter, 2);
    addHotspot([nBot, nMid, nTop], 'Transversale', 12, colCenter, 2.94, 'spot street');
    if (c < 11) {
      const nextBase = (c + 1) * 3 + 1;
      const borderX = 2 + c;
      addHotspot([nTop, nextBase + 2], 'Cheval', 18, borderX, 0.5);
      addHotspot([nMid, nextBase + 1], 'Cheval', 18, borderX, 1.5);
      addHotspot([nBot, nextBase],     'Cheval', 18, borderX, 2.5);
      addHotspot([nMid, nTop, nextBase + 1, nextBase + 2], 'Carré', 9, borderX, 1, 'spot corner');
      addHotspot([nBot, nMid, nextBase, nextBase + 1],     'Carré', 9, borderX, 2, 'spot corner');
      addHotspot([nBot, nMid, nTop, nextBase, nextBase + 1, nextBase + 2], 'Sixain', 6, borderX, 2.94, 'spot street');
    }
  }

  function salonMaxBet() {
    return (SALONS.find(s => s.id === data.salon) || SALONS[0]).maxBet;
  }

  function total() {
    return bets.reduce((s, b) => s + b.v, 0);
  }

  function totalsById(source) {
    const map = {};
    for (const b of source) map[b.id] = (map[b.id] || 0) + b.v;
    return map;
  }

  const isLocked = () => phase !== 'betting';

  function placeSpot(id, customUnit = null, silent = false) {
    if (!table[id]) return false;
    if (isLocked()) {
      if (!silent) notify('Rien ne va plus ! Attends la fin du tour en direct pour miser.');
      return false;
    }
    if (eraseMode) return removeOneFromSpot(id);
    const u = customUnit ?? getUnit();
    const maxLim = salonMaxBet();
    if (total() + u > maxLim) {
      if (!silent) notify(`Plafond du salon atteint (${fmt(maxLim)} jetons max · monte en VIP pour débloquer les salons supérieurs).`);
      return false;
    }
    if (total() + u > data.balance) {
      if (!silent) notify('Solde insuffisant.');
      return false;
    }
    bets.push({ id, v: u });
    if (!silent) sfx('chip', Math.min(10, bets.filter(b => b.id === id).length));
    renderFeltState();
    onUpdate();
    return true;
  }

  function removeOneFromSpot(id) {
    if (isLocked()) return false;
    for (let i = bets.length - 1; i >= 0; i--) {
      if (bets[i].id === id) {
        bets.splice(i, 1);
        sfx('unbet');
        renderFeltState();
        onUpdate();
        return true;
      }
    }
    return false;
  }

  function placeCallBet(kind, centerNum = 0) {
    if (isLocked()) return notify('Rien ne va plus · Tour en direct en cours.');
    const u = getUnit();
    let plan = [];
    if (kind === 'voisins') {
      plan = [['sp_0_2_3', 2], ['sp_4_7', 1], ['sp_12_15', 1], ['sp_18_21', 1], ['sp_19_22', 1], ['sp_25_26_28_29', 2], ['sp_32_35', 1]];
    } else if (kind === 'tiers') {
      plan = [['sp_5_8', 1], ['sp_10_11', 1], ['sp_13_16', 1], ['sp_23_24', 1], ['sp_27_30', 1], ['sp_33_36', 1]];
    } else if (kind === 'orphelins') {
      plan = [['1', 1], ['sp_6_9', 1], ['sp_14_17', 1], ['sp_17_20', 1], ['sp_31_34', 1]];
    } else if (kind === 'jeuzero') {
      plan = [['sp_0_3', 1], ['sp_12_15', 1], ['26', 1], ['sp_32_35', 1]];
    } else if (kind === 'neighbors') {
      const idx = WHEEL_SEQ.indexOf(centerNum);
      for (let d = -neighborSpan; d <= neighborSpan; d++) {
        plan.push([String(WHEEL_SEQ[(idx + d + 37) % 37]), 1]);
      }
    }
    const cost = plan.reduce((s, [, c]) => s + c * u, 0);
    if (total() + cost > salonMaxBet()) return notify(`Dépasse la limite de ce salon (${fmt(salonMaxBet())} max).`);
    if (total() + cost > data.balance) return notify(`Il faut ${fmt(cost)} jetons disponibles.`);
    for (const [id, count] of plan) {
      for (let k = 0; k < count; k++) bets.push({ id, v: u });
    }
    sfx('chip', 5);
    renderFeltState();
    onUpdate();
  }

  function highlightNums(nums, labelText = '') {
    if (isLocked()) return;
    const set = new Set(nums);
    document.querySelectorAll('#grid [data-num]').forEach(el => {
      el.classList.toggle('highlight', set.has(+el.dataset.num));
    });
    const oddsEl = document.querySelector('#odds');
    if (oddsEl) oddsEl.textContent = labelText;
  }

  function clearHighlight() {
    document.querySelectorAll('#grid .highlight').forEach(el => el.classList.remove('highlight'));
    const oddsEl = document.querySelector('#odds');
    if (oddsEl) oddsEl.textContent = '';
  }

  // Pré-remplit les 10 derniers numéros universels tombés pendant que le joueur n'était pas encore là !
  function seedUniversalHistory() {
    const nowRound = Math.floor(Date.now() / CYCLE_MS);
    liveHistory = [];
    for (let r = nowRound - 1; r >= nowRound - 10; r--) {
      const d = universalRoundData(r);
      liveHistory.push({ roundId: r, n: d.winner, lmult: d.lightning[d.winner] || 0 });
    }
    if (liveHistory.length) lastWinner = liveHistory[0].n;
  }

  function mount(gridHost, matHeadHost, wheelPromise) {
    seedUniversalHistory();
    wheelPromise?.then(w => {
      wheelRef = w;
      if (lastWinner !== null && phase !== 'spinning') w?.snapToNumber?.(lastWinner);
    });

    matHeadHost.innerHTML = `
      <div class="liveBar">
        <div class="liveLeft">
          <span class="liveBadge"><i></i>EN DIRECT</span>
          <strong id="livePhaseTxt">Faites vos jeux</strong>
          <span class="livePlayers" id="livePlayers">👥 28 à table</span>
        </div>
        <div class="liveCountdownWrap">
          <b id="liveTimerNum">15,0s</b>
          <div class="liveProgress"><i id="liveProgressFill"></i></div>
        </div>
      </div>
      <div class="matheadTop">
        <span id="odds"></span>
        <div class="matTools">
          <button id="toggleLightning" class="pillBtn ${data.lightning ? 'activeBolt' : ''}" title="Mode Royal Lightning (×50 à ×500 sur Pleins, RTP 97,1 %)">
            ⚡ Lightning ${data.lightning ? 'ON' : 'OFF'}
          </button>
          <button id="toggleRace" class="pillBtn">◎ Hippodrome</button>
          <button id="fairBtn" class="pillBtn">📊 Stats & Direct</button>
        </div>
      </div>
      <div id="racetrackWrap" class="racetrackWrap" hidden>
        <div class="raceCalls">
          <button data-call="voisins"><b>Voisins du Zéro</b><small>9 jetons</small></button>
          <button data-call="tiers"><b>Tiers du Cylindre</b><small>6 jetons</small></button>
          <button data-call="orphelins"><b>Orphelins</b><small>5 jetons</small></button>
          <button data-call="jeuzero"><b>Jeu Zéro</b><small>4 jetons</small></button>
          <div class="neiCtrl">
            <span>Voisins :</span>
            ${[1, 2, 3].map(k => `<button data-nei="${k}" class="${neighborSpan === k ? 'on' : ''}">±${k}</button>`).join('')}
          </div>
        </div>
        <div class="raceOval" id="raceOval">
          ${WHEEL_SEQ.map(n => `<button data-racenum="${n}" class="rnum ${numColor(n)}">${n}</button>`).join('')}
        </div>
      </div>
    `;

    gridHost.innerHTML = `
      <div class="feltLayout">
        <div class="insideRow">
          <div class="insideGrid" id="insideGrid">
            <button class="cell number emerald zeroCell" data-spot="0" data-num="0"><span>0</span><div class="chipAnchor"></div><em class="boltTag" hidden></em></button>
            ${Array.from({ length: 36 }, (_, idx) => {
              const n = idx + 1;
              const col = 2 + Math.floor((n - 1) / 3);
              const row = 3 - ((n - 1) % 3);
              return `<button class="cell number ${numColor(n)}" style="grid-column:${col};grid-row:${row}" data-spot="${n}" data-num="${n}"><span>${n}</span><div class="chipAnchor"></div><em class="boltTag" hidden></em></button>`;
            }).join('')}
            <div class="hotspotsLayer" id="hotspotsLayer">
              ${hotspots.map(h => `<button type="button" class="${h.cls}" data-spot="${h.id}" style="left:${h.xPct}%;top:${h.yPct}%" aria-label="${table[h.id].label}"><div class="chipAnchor"></div></button>`).join('')}
            </div>
            <div id="dolly3d" class="dolly3d" hidden title="Numéro gagnant"><span>♛</span></div>
          </div>
          <div class="colBets">
            ${[0, 1, 2].map(i => `<button class="cell column" data-spot="c${i}"><span>2:1</span><div class="chipAnchor"></div></button>`).join('')}
          </div>
        </div>
        <div class="dozensRow">
          <span class="gridSpacer"></span>
          ${['1re 12 (1–12)', '2e 12 (13–24)', '3e 12 (25–36)'].map((lbl, i) => `<button class="cell outside dozCell" data-spot="d${i}"><span>${lbl}</span><div class="chipAnchor"></div></button>`).join('')}
          <span class="gridSpacer"></span>
        </div>
        <div class="simplesRow">
          <span class="gridSpacer"></span>
          ${[['s0','1 – 18',''],['s1','Pair',''],['s2','Rouge','red'],['s3','Noir','black'],['s4','Impair',''],['s5','19 – 36','']].map(([id, lbl, cls]) => `<button class="cell outside simpCell ${cls}" data-spot="${id}"><span>${lbl}</span><div class="chipAnchor"></div></button>`).join('')}
          <span class="gridSpacer"></span>
        </div>
        <div class="feltFooterBar">
          <div class="favBar">
            <small>Favoris :</small>
            ${[0, 1, 2].map(i => `<button class="favBtn" data-fav="${i}">★ Fav ${i + 1}</button>`).join('')}
            <button class="favSave" id="saveFavBtn">+ Sauver</button>
          </div>
          <div class="quickMults">
            <button id="eraseToggle" class="qBtn">⌫ Gomme</button>
            <button id="halfBets" class="qBtn">÷2</button>
            <button id="doubleBets" class="qBtn">×2</button>
          </div>
        </div>
      </div>
    `;

    const stopPaint = () => { painting = false; paintedInStroke.clear(); };
    window.addEventListener('pointerup', stopPaint);

    gridHost.querySelectorAll('[data-spot]').forEach(btn => {
      const id = btn.dataset.spot;
      const spot = table[id];
      btn.onmouseenter = () => {
        const mult = (data.lightning && spot.nums.length === 1) ? (lightningMap[spot.nums[0]] || 30) : spot.mult;
        const suffix = (data.lightning && spot.nums.length === 1) ? `Plein ×30 (⚡ jusqu’à ×500)` : `×${mult}`;
        highlightNums(spot.nums, `${spot.label} · ${suffix}`);
        if (painting && !paintedInStroke.has(id)) {
          paintedInStroke.add(id);
          placeSpot(id, null, false);
        }
      };
      btn.onmouseleave = clearHighlight;
      btn.onpointerdown = e => {
        if (e.button === 2) return;
        e.preventDefault();
        painting = true;
        paintedInStroke.clear();
        paintedInStroke.add(id);
        placeSpot(id);
      };
      btn.oncontextmenu = e => {
        e.preventDefault();
        removeOneFromSpot(id);
      };
    });

    document.getElementById('toggleLightning').onclick = () => {
      if (isLocked()) return notify('Attends la prochaine fenêtre de mise pour changer de mode.');
      data.lightning = !data.lightning;
      save();
      sfx('chip');
      wheelRef?.setLightning?.(data.lightning);
      document.getElementById('toggleLightning').classList.toggle('activeBolt', data.lightning);
      document.getElementById('toggleLightning').innerHTML = `⚡ Lightning ${data.lightning ? 'ON' : 'OFF'}`;
      renderFeltState();
    };

    document.getElementById('toggleRace').onclick = () => {
      showRacetrack = !showRacetrack;
      document.getElementById('racetrackWrap').hidden = !showRacetrack;
      document.getElementById('toggleRace').classList.toggle('on', showRacetrack);
      sfx('chip');
    };

    document.getElementById('fairBtn').onclick = openLiveStatsModal;

    matHeadHost.querySelectorAll('[data-call]').forEach(b => { b.onclick = () => placeCallBet(b.dataset.call); });
    matHeadHost.querySelectorAll('[data-nei]').forEach(b => {
      b.onclick = () => {
        neighborSpan = +b.dataset.nei;
        matHeadHost.querySelectorAll('[data-nei]').forEach(x => x.classList.toggle('on', +x.dataset.nei === neighborSpan));
        sfx('chip');
      };
    });
    matHeadHost.querySelectorAll('[data-racenum]').forEach(b => {
      const n = +b.dataset.racenum;
      b.onmouseenter = () => {
        const idx = WHEEL_SEQ.indexOf(n);
        const nums = [];
        for (let d = -neighborSpan; d <= neighborSpan; d++) nums.push(WHEEL_SEQ[(idx + d + 37) % 37]);
        highlightNums(nums, `${n} et ±${neighborSpan} voisins`);
      };
      b.onmouseleave = clearHighlight;
      b.onclick = () => placeCallBet('neighbors', n);
    });

    document.getElementById('eraseToggle').onclick = () => {
      eraseMode = !eraseMode;
      document.getElementById('eraseToggle').classList.toggle('on', eraseMode);
      sfx('chip');
    };
    document.getElementById('doubleBets').onclick = () => {
      if (isLocked() || !bets.length) return;
      const cur = total();
      if (cur * 2 > salonMaxBet()) return notify(`Plafond du salon : ${fmt(salonMaxBet())} jetons.`);
      if (cur * 2 > data.balance) return notify('Solde insuffisant pour doubler.');
      bets = bets.map(b => ({ id: b.id, v: b.v * 2 }));
      sfx('chip', 6);
      renderFeltState();
      onUpdate();
    };
    document.getElementById('halfBets').onclick = () => {
      if (isLocked() || !bets.length) return;
      bets = bets.map(b => ({ id: b.id, v: Math.max(1, Math.floor(b.v / 2)) }));
      sfx('unbet');
      renderFeltState();
      onUpdate();
    };

    gridHost.querySelectorAll('[data-fav]').forEach(b => {
      const idx = +b.dataset.fav;
      b.onclick = () => {
        if (isLocked()) return notify('Rien ne va plus · Attends le prochain tour.');
        const saved = data.favBets[idx];
        if (!saved || !saved.length) return notify(`Favori ${idx + 1} vide.`);
        const cost = saved.reduce((s, x) => s + x.v, 0);
        if (cost > salonMaxBet() || cost > data.balance) return notify('Solde ou limite du salon dépassée.');
        bets = saved.map(x => ({ ...x }));
        sfx('chip', 4);
        renderFeltState();
        onUpdate();
      };
    });

    document.getElementById('saveFavBtn').onclick = () => {
      if (!bets.length) return notify('Pose d’abord des jetons sur le tapis.');
      const slot = data.favBets.findIndex(x => !x);
      const target = slot >= 0 ? slot : 0;
      data.favBets[target] = bets.map(x => ({ ...x }));
      save();
      sfx('win');
      renderFeltState();
      notify(`Enregistré dans ★ Fav ${target + 1}.`);
    };

    renderFeltState();
    startUniversalLiveClock();
  }

  // Horloge universelle 24/7 synchronisée sur Date.now()
  function startUniversalLiveClock() {
    setInterval(() => {
      const now = Date.now();
      const rId = Math.floor(now / CYCLE_MS);
      const elapsed = now % CYCLE_MS;
      const rInfo = universalRoundData(rId);

      if (rId !== currentRoundId) {
        currentRoundId = rId;
        lightningMap = {};
      }

      const plEl = document.getElementById('livePlayers');
      if (plEl) plEl.textContent = `👥 ${rInfo.onlinePlayers} en direct`;

      if (elapsed < BET_MS) {
        // PHASE 1 : MISES OUVERTES (15,5s) — Si on arrive juste après un tour, on règle le tour précédent puis on ouvre immédiatement !
        const prevR = rId - 1;
        if (spinningRoundId === prevR && settledRoundId !== prevR) {
          settleLiveRound(prevR, universalRoundData(prevR));
        }
        if (phase !== 'betting') {
          phase = 'betting';
          lockedBets = [];
          lightningMap = {};
          setBusyState(false);
          renderFeltState();
          onUpdate();
        }
        // Cache le Dolly passé les 4 premières secondes ou dès qu'on commence à miser
        if (elapsed > 4000 || bets.length > 0) {
          if (lastWinner !== null && bets.length > 0) {
            lastWinner = null;
            renderFeltState();
          }
        }
        const rem = (BET_MS - elapsed) / 1000;
        const winBanner = (elapsed < 3800 && liveHistory[0])
          ? `♛ Sorti : ${liveHistory[0].n} ${liveHistory[0].n === 0 ? 'Vert' : REDS.has(liveHistory[0].n) ? 'Rouge' : 'Noir'} · Faites vos jeux !`
          : `Tour #${rId % 10000} · Faites vos jeux`;
        updateLiveBar(winBanner, `${rem.toFixed(1).replace('.', ',')}s`, (rem / (BET_MS / 1000)) * 100, 'open');
      } else {
        // PHASE 2 : RIEN NE VA PLUS — LA ROUE TOURNE EN DIRECT POUR TOUT LE MONDE (6,5s)
        const spinElapsed = elapsed - BET_MS;
        if (spinningRoundId !== rId) {
          spinningRoundId = rId;
          phase = 'spinning';
          clearHighlight();

          if (bets.length > 0) {
            const cost = total();
            if (cost <= data.balance) {
              data.balance -= cost;
              lockedBets = bets.map(b => ({ ...b }));
              previous = bets.map(b => ({ ...b }));
            }
            bets = [];
          } else {
            lockedBets = [];
          }

          lastWinner = null;
          lightningMap = data.lightning ? rInfo.lightning : {};
          if (activeView) {
            if (data.lightning && Object.keys(lightningMap).length) sfx('lightning');
            sfx('wheel');
          }

          setBusyState(true);
          renderFeltState();
          onUpdate();

          wheelRef?.setBallSkin?.(data.cosmetics.ballSkin);
          wheelRef?.setLightning?.(data.lightning);
          wheelRef?.(rInfo.winner, SPIN_MS - 150, spinElapsed, rInfo.angleOffset);
        }
        const rem = Math.max(0, (CYCLE_MS - elapsed) / 1000);
        updateLiveBar(`🔒 Rien ne va plus · Tirage en direct #${rId % 10000}`, `${rem.toFixed(1).replace('.', ',')}s`, (rem / (SPIN_MS / 1000)) * 100, 'locked');
      }
    }, 100);
  }

  function settleLiveRound(rId, rInfo) {
    settledRoundId = rId;
    const n = rInfo.winner;
    lastWinner = n;

    if (!liveHistory.some(h => h.roundId === rId)) {
      liveHistory.unshift({ roundId: rId, n, lmult: rInfo.lightning[n] || 0 });
      liveHistory = liveHistory.slice(0, 14);
    }
    data.fair.roulStats[n] = (data.fair.roulStats[n] || 0) + 1;

    if (lockedBets.length > 0) {
      const paid = lockedBets.reduce((s, b) => s + b.v, 0);
      const struckMult = data.lightning ? (rInfo.lightning[n] || 0) : 0;
      let win = 0;
      let hitStraight = false;
      for (const b of lockedBets) {
        const spot = table[b.id];
        if (spot && spot.hit(n)) {
          if (spot.nums.length === 1) {
            hitStraight = true;
            win += b.v * (data.lightning ? (struckMult || 30) : 36);
          } else {
            win += b.v * spot.mult;
          }
        }
      }
      const colWord = n === 0 ? 'Vert' : REDS.has(n) ? 'Rouge' : 'Noir';
      store.recordRound({
        game: 'roulette',
        bet: paid,
        win,
        result: `Direct #${rId % 10000} · N° ${n} ${colWord}`,
        meta: { n, lmult: struckMult || undefined }
      });

      if (win > 0) {
        if (hitStraight) store.unlockAchievement('roul_straight');
        if (n === 0) store.unlockAchievement('roul_zero');
        if (hitStraight && struckMult >= 50) store.unlockAchievement('roul_light');
        if (hitStraight && struckMult >= 200) store.unlockAchievement('roul_500x');
      }
      if (activeView) sfx(win > paid ? 'win' : win > 0 ? 'draw' : 'sweep');

      if (activeView && (win >= paid * 12 && win >= 5000)) {
        celebrateWin({
          amount: win,
          mult: paid > 0 ? win / paid : 0,
          title: struckMult >= 100 ? `LIGHTNING ×${struckMult} !` : '',
          subtitle: `Tour en direct #${rId % 10000} · N° ${n} ${colWord}`,
          sfx
        });
      }
      lockedBets = [];
    } else {
      save();
    }
    wheelRef?.snapToNumber?.(n);
  }

  function updateLiveBar(txt, timerStr, pct, cls) {
    const tEl = document.getElementById('livePhaseTxt');
    const nEl = document.getElementById('liveTimerNum');
    const fEl = document.getElementById('liveProgressFill');
    if (tEl) tEl.textContent = txt;
    if (nEl) nEl.textContent = timerStr;
    if (fEl) {
      fEl.style.width = Math.max(0, Math.min(100, pct)) + '%';
      fEl.dataset.phase = cls;
    }
  }

  function renderFeltState() {
    const grid = document.getElementById('insideGrid');
    if (!grid) return;
    const activeList = phase === 'betting' ? bets : lockedBets;
    const totals = totalsById(activeList);
    const skin = data.cosmetics.chipSkin;
    const locked = isLocked();

    document.querySelectorAll('#grid [data-spot]').forEach(el => {
      const id = el.dataset.spot;
      const amt = totals[id] || 0;
      const isSpot = el.classList.contains('spot');
      el.classList.toggle('hasBet', amt > 0);
      // Ne jamais mettre el.disabled = true pour que le clic déclenche toujours un retour clair !
      el.classList.toggle('tableLocked', locked);
      const anchor = el.querySelector('.chipAnchor');
      if (anchor) {
        anchor.innerHTML = amt > 0 ? renderStackHTML(amt, skin, { compact: isSpot }) : '';
      }
      if (el.dataset.num !== undefined) {
        const num = +el.dataset.num;
        const bolt = el.querySelector('.boltTag');
        const lm = lightningMap[num];
        if (bolt) {
          bolt.hidden = !lm;
          if (lm) bolt.textContent = `⚡×${lm}`;
        }
        el.classList.toggle('struck', !!lm);
        el.classList.toggle('winCell', lastWinner === num && phase !== 'spinning');
      }
    });

    const dolly = document.getElementById('dolly3d');
    if (dolly) {
      if (lastWinner !== null && phase !== 'spinning') {
        const targetCell = grid.querySelector(`[data-num="${lastWinner}"]`);
        if (targetCell) {
          dolly.hidden = false;
          dolly.style.left = (targetCell.offsetLeft + targetCell.offsetWidth * 0.24) + 'px';
          dolly.style.top = (targetCell.offsetTop + targetCell.offsetHeight * 0.2) + 'px';
        }
      } else {
        dolly.hidden = true;
      }
    }

    document.querySelectorAll('[data-fav]').forEach(b => {
      const f = data.favBets[+b.dataset.fav];
      b.classList.toggle('filled', !!(f && f.length));
    });

    const rec = document.getElementById('recent');
    if (rec) {
      rec.innerHTML = '<small>Direct :</small>' + liveHistory.slice(0, 10).map(o =>
        `<b class="${numColor(Number(o.n))}" title="Tour #${o.roundId % 10000}">${o.n}${o.lmult && data.lightning ? '<i>⚡</i>' : ''}</b>`
      ).join('');
    }
  }

  function openLiveStatsModal() {
    // Statistiques basées sur les 200 derniers tours universels en direct !
    const nowR = Math.floor(Date.now() / CYCLE_MS);
    const counts = Array(37).fill(0);
    for (let r = nowR - 1; r >= nowR - 200; r--) {
      counts[universalRoundData(r).winner]++;
    }
    const ranked = Array.from({ length: 37 }, (_, n) => ({ n, c: counts[n] })).sort((a, b) => b.c - a.c);
    const hot = ranked.slice(0, 5);
    const cold = [...ranked].reverse().slice(0, 5);

    let reds = 0, blacks = 0, zeros = counts[0];
    for (let n = 1; n <= 36; n++) {
      if (REDS.has(n)) reds += counts[n];
      else blacks += counts[n];
    }

    modal('Table En Direct 24/7 & Statistiques Officielles (200 derniers tours)', `
      <p>La roue tourne <b>en direct universel 24h/24</b> (cycle de 26 s synchronisé sur l’horloge UTC : tous les joueurs connectés voient exactement le même tour et le même numéro au même instant). Avantage maison officiel : <b>2,70 %</b> (1 zéro vert sur 37).</p>
      <div class="statPills">
        <div class="sPill red"><b>${(reds / 2).toFixed(1)} %</b><small>Rouge (${reds}/200)</small></div>
        <div class="sPill black"><b>${(blacks / 2).toFixed(1)} %</b><small>Noir (${blacks}/200)</small></div>
        <div class="sPill emerald"><b>${(zeros / 2).toFixed(1)} %</b><small>Zéro (${zeros}/200)</small></div>
      </div>
      <div class="hotColdGrid">
        <div><small>🔥 Plus fréquents (200 tours)</small><div class="hcRow">${hot.map(x => `<b class="${numColor(x.n)}">${x.n}<i>${x.c}</i></b>`).join('')}</div></div>
        <div><small>❄️ Plus rares (200 tours)</small><div class="hcRow">${cold.map(x => `<b class="${numColor(x.n)}">${x.n}<i>${x.c}</i></b>`).join('')}</div></div>
      </div>
    `);
  }

  return {
    mount,
    setActiveView(v) { activeView = v; },
    isLocked,
    phase: () => phase,
    renderFeltState,
    total: () => phase === 'betting' ? total() : lockedBets.reduce((s, b) => s + b.v, 0),
    hasBets: () => bets.length > 0,
    hasPrevious: () => previous.length > 0,
    undo() {
      if (isLocked() || !bets.length) return;
      bets.pop();
      sfx('unbet');
      renderFeltState();
      onUpdate();
    },
    clear(silent = false) {
      if (isLocked() || !bets.length) return;
      bets = [];
      if (!silent) sfx('sweep');
      renderFeltState();
      onUpdate();
    },
    replay(mult = 1) {
      if (isLocked()) return notify('Rien ne va plus · Attends la prochaine ouverture des mises.');
      if (!previous.length) return;
      const cost = previous.reduce((s, b) => s + b.v * mult, 0);
      if (cost > salonMaxBet()) return notify(`Plafond du salon : ${fmt(salonMaxBet())} jetons.`);
      if (cost > data.balance) return notify(`Il faut ${fmt(cost)} jetons disponibles.`);
      bets = previous.map(b => ({ id: b.id, v: b.v * mult }));
      sfx('chip', 5);
      renderFeltState();
      onUpdate();
    }
  };
}
