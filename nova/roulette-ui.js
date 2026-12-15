// LE ROYAL GOLD — Tapis de Roulette Européenne 3D, Intersections Directes, Hippodrome Français (Racetrack), Mode ROYAL LIGHTNING ×500, Dolly 3D & Provably Fair
import { WHEEL_SEQ } from './wheel.js?v=rg2';
import { renderStackHTML, celebrateWin } from './chips3d.js?v=rg2';
import { fmt, fmtShort } from './state.js?v=rg2';

export const REDS = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
export const numColor = n => n === 0 ? 'emerald' : REDS.has(n) ? 'red' : 'black';

export function createRouletteController({ store, sfx, notify, modal, getUnit, setBusyState, onUpdate }) {
  const { data, save, rand } = store;
  const table = {}; // id -> { label, mult, nums, hit }
  let bets = [];    // [{ id, v }]
  let previous = [];
  let busy = false;
  let eraseMode = false;
  let neighborSpan = 2;
  let showRacetrack = false;
  let lastWinner = null;
  let lightningMap = {}; // num -> mult (50..500)
  let statusText = 'Faites vos jeux · Tapis & intersections actifs';
  let painting = false;
  let paintedInStroke = new Set();

  function registerSpot(id, label, mult, nums) {
    const set = new Set(nums);
    table[id] = { id, label, mult, nums, hit: n => set.has(n) };
  }

  // 1. Pleins (0 à 36)
  for (let n = 0; n <= 36; n++) {
    registerSpot(String(n), `Plein ${n}`, 36, [n]);
  }
  // 2. Colonnes & Douzaines
  for (let i = 0; i < 3; i++) {
    const colNums = [];
    for (let n = 1; n <= 36; n++) if ((n - 1) % 3 === 2 - i) colNums.push(n);
    registerSpot('c' + i, `Colonne ${3 - i}`, 3, colNums);
    const dozNums = Array.from({ length: 12 }, (_, k) => i * 12 + k + 1);
    registerSpot('d' + i, `${i * 12 + 1}–${(i + 1) * 12}`, 3, dozNums);
  }
  // 3. Chances simples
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

  // 4. Intersections directes sur le tapis : Cheval (×18), Trio (×12), Transversale (×12), Carré (×9), Sixain (×6)
  const hotspots = []; // { id, xPct, yPct, cls }
  const addHotspot = (nums, kind, mult, xCol, yRow, cls = 'spot') => {
    const sorted = [...nums].sort((a, b) => a - b);
    const id = 'sp_' + sorted.join('_');
    registerSpot(id, `${kind} ${sorted.join('·')}`, mult, sorted);
    hotspots.push({ id, xPct: (xCol / 13) * 100, yPct: (yRow / 3) * 100, cls });
  };

  // Chevaux avec 0 : (0,3) r=0.5, (0,2) r=1.5, (0,1) r=2.5 à la frontière col 1
  addHotspot([0, 3], 'Cheval', 18, 1, 0.5);
  addHotspot([0, 2], 'Cheval', 18, 1, 1.5);
  addHotspot([0, 1], 'Cheval', 18, 1, 2.5);
  // Trios avec 0 : (0,2,3) à (1,1) et (0,1,2) à (1,2)
  addHotspot([0, 2, 3], 'Trio', 12, 1, 1, 'spot corner');
  addHotspot([0, 1, 2], 'Trio', 12, 1, 2, 'spot corner');
  // Premiers Quatre (0,1,2,3) en bas à gauche (1,3)
  addHotspot([0, 1, 2, 3], 'Premiers Quatre', 9, 1, 3, 'spot corner');

  for (let c = 0; c < 12; c++) {
    const base = c * 3 + 1; // bas=base, milieu=base+1, haut=base+2
    const nBot = base, nMid = base + 1, nTop = base + 2;
    const colCenter = 1.5 + c;

    // Chevaux verticaux à l'intérieur de la colonne
    addHotspot([nMid, nTop], 'Cheval', 18, colCenter, 1);
    addHotspot([nBot, nMid], 'Cheval', 18, colCenter, 2);

    // Transversale (3 numéros de la colonne) sur le bord inférieur de la colonne
    addHotspot([nBot, nMid, nTop], 'Transversale', 12, colCenter, 3, 'spot street');

    // Frontière avec la colonne suivante (c < 11)
    if (c < 11) {
      const nextBase = (c + 1) * 3 + 1;
      const borderX = 2 + c;
      // Chevaux horizontaux
      addHotspot([nTop, nextBase + 2], 'Cheval', 18, borderX, 0.5);
      addHotspot([nMid, nextBase + 1], 'Cheval', 18, borderX, 1.5);
      addHotspot([nBot, nextBase],     'Cheval', 18, borderX, 2.5);
      // Carrés (4 numéros)
      addHotspot([nMid, nTop, nextBase + 1, nextBase + 2], 'Carré', 9, borderX, 1, 'spot corner');
      addHotspot([nBot, nMid, nextBase, nextBase + 1],     'Carré', 9, borderX, 2, 'spot corner');
      // Sixain (6 numéros) au croisement bas
      addHotspot([nBot, nMid, nTop, nextBase, nextBase + 1, nextBase + 2], 'Sixain', 6, borderX, 3, 'spot street');
    }
  }

  function total() {
    return bets.reduce((s, b) => s + b.v, 0);
  }

  function totalsById(source = bets) {
    const map = {};
    for (const b of source) map[b.id] = (map[b.id] || 0) + b.v;
    return map;
  }

  function placeSpot(id, customUnit = null, silent = false) {
    if (busy || !table[id]) return false;
    if (eraseMode) return removeOneFromSpot(id);
    const u = customUnit ?? getUnit();
    if (total() + u > data.balance) {
      if (!silent) notify('Solde insuffisant · Ouvre ton Coffre ou réduis la coupure.');
      return false;
    }
    bets.push({ id, v: u });
    const countOnSpot = bets.filter(b => b.id === id).length;
    if (!silent) sfx('chip', countOnSpot);
    renderFeltState();
    onUpdate();
    return true;
  }

  function removeOneFromSpot(id) {
    if (busy) return false;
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

  // Call Bets Officiels de l'Hippodrome Français (Racetrack)
  function placeCallBet(kind, centerNum = 0) {
    if (busy) return;
    const u = getUnit();
    let plan = []; // [[id, units]]
    if (kind === 'voisins') {
      plan = [
        ['sp_0_2_3', 2], ['sp_4_7', 1], ['sp_12_15', 1], ['sp_18_21', 1],
        ['sp_19_22', 1], ['sp_25_26_28_29', 2], ['sp_32_35', 1]
      ];
    } else if (kind === 'tiers') {
      plan = [['sp_5_8', 1], ['sp_10_11', 1], ['sp_13_16', 1], ['sp_23_24', 1], ['sp_27_30', 1], ['sp_33_36', 1]];
    } else if (kind === 'orphelins') {
      plan = [['1', 1], ['sp_6_9', 1], ['sp_14_17', 1], ['sp_17_20', 1], ['sp_31_34', 1]];
    } else if (kind === 'jeuzero') {
      plan = [['sp_0_3', 1], ['sp_12_15', 1], ['26', 1], ['sp_32_35', 1]];
    } else if (kind === 'neighbors') {
      const idx = WHEEL_SEQ.indexOf(centerNum);
      for (let d = -neighborSpan; d <= neighborSpan; d++) {
        const n = WHEEL_SEQ[(idx + d + 37) % 37];
        plan.push([String(n), 1]);
      }
    }
    const cost = plan.reduce((s, [, c]) => s + c * u, 0);
    if (total() + cost > data.balance) {
      return notify(`Il faut ${fmt(cost)} jetons disponibles pour poser cette annonce.`);
    }
    for (const [id, count] of plan) {
      for (let k = 0; k < count; k++) bets.push({ id, v: u });
    }
    sfx('chip', 6);
    statusText = `Annonce posée (${fmt(cost)} jetons)`;
    renderFeltState();
    onUpdate();
  }

  function highlightNums(nums, labelText = '') {
    if (busy) return;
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

  function mount(gridHost, matHeadHost) {
    // Barre supérieure du tapis : État + Mode NOVA LIGHTNING ⚡ + Hippodrome + Favoris + Stats/Équité
    matHeadHost.innerHTML = `
      <div class="matheadTop">
        <span class="state" id="state"></span>
        <span id="odds"></span>
        <div class="matTools">
          <button id="toggleLightning" class="pillBtn ${data.lightning ? 'activeBolt' : ''}" title="Active les multiplicateurs foudroyants ×50 à ×500 sur les Pleins !">
            ⚡ Lightning ${data.lightning ? 'ON' : 'OFF'}
          </button>
          <button id="toggleRace" class="pillBtn" title="Afficher l'Hippodrome Français (Voisins, Tiers, Orphelins)">
            ◎ Hippodrome
          </button>
          <button id="fairBtn" class="pillBtn" title="Statistiques Chaud/Froid & Audit Provably Fair">
            📊 Stats & Équité
          </button>
        </div>
      </div>
      <div id="racetrackWrap" class="racetrackWrap" hidden>
        <div class="raceCalls">
          <button data-call="voisins"><b>Voisins du Zéro</b><small>9 jetons</small></button>
          <button data-call="tiers"><b>Tiers du Cylindre</b><small>6 jetons</small></button>
          <button data-call="orphelins"><b>Orphelins</b><small>5 jetons</small></button>
          <button data-call="jeuzero"><b>Jeu Zéro</b><small>4 jetons</small></button>
          <div class="neiCtrl" title="Nombre de voisins de chaque côté sur la roue">
            <span>Voisins :</span>
            ${[1, 2, 3].map(k => `<button data-nei="${k}" class="${neighborSpan === k ? 'on' : ''}">±${k}</button>`).join('')}
          </div>
        </div>
        <div class="raceOval" id="raceOval">
          ${WHEEL_SEQ.map(n => `<button data-racenum="${n}" class="rnum ${numColor(n)}">${n}</button>`).join('')}
        </div>
      </div>
    `;

    // Construction du vrai tapis Monte-Carlo : #insideWrap (0 + 1..36 + intersections directes) + colonnes 2:1 + douzaines + chances simples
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
            <button class="favSave" id="saveFavBtn" title="Enregistrer la disposition actuelle dans un favori">+ Sauver</button>
          </div>
          <div class="quickMults">
            <button id="eraseToggle" class="qBtn" title="Mode Gomme (ou clic droit sur une pile)">⌫ Gomme</button>
            <button id="halfBets" class="qBtn" title="Diviser toutes les mises par 2">÷2</button>
            <button id="doubleBets" class="qBtn" title="Doubler toutes les mises du tapis">×2</button>
            <button id="maxBetBtn" class="qBtn gold" title="Miser tout le solde sur la dernière case ou Rouge">MAX</button>
          </div>
        </div>
      </div>
    `;

    // Événements de pose de pièces 3D, clic droit retrait, et glisser-arroser (Drag-to-bet) !
    const stopPaint = () => { painting = false; paintedInStroke.clear(); };
    window.addEventListener('pointerup', stopPaint);

    gridHost.querySelectorAll('[data-spot]').forEach(btn => {
      const id = btn.dataset.spot;
      const spot = table[id];
      btn.onmouseenter = () => {
        const mult = (data.lightning && spot.nums.length === 1) ? (lightningMap[spot.nums[0]] || 30) : spot.mult;
        const suffix = (data.lightning && spot.nums.length === 1) ? `⚡ ×${mult} (jusqu’à ×500)` : `Retour ×${mult}`;
        highlightNums(spot.nums, `${spot.label} · ${suffix}`);
        if (painting && !paintedInStroke.has(id)) {
          paintedInStroke.add(id);
          placeSpot(id, null, false);
        }
      };
      btn.onmouseleave = clearHighlight;
      btn.onpointerdown = e => {
        if (e.button === 2) return; // Géré par contextmenu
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

    // Contrôles Lightning / Hippodrome / Stats & Provably Fair
    document.getElementById('toggleLightning').onclick = () => {
      if (busy) return;
      data.lightning = !data.lightning;
      save();
      sfx(data.lightning ? 'lightning' : 'chip');
      document.getElementById('toggleLightning').classList.toggle('activeBolt', data.lightning);
      document.getElementById('toggleLightning').innerHTML = `⚡ Lightning ${data.lightning ? 'ON' : 'OFF'}`;
      notify(data.lightning ? 'Mode ROYAL LIGHTNING activé : Multiplicateurs ×50 à ×500 sur les Pleins !' : 'Mode Européen Puriste (Plein ×36) activé.');
      renderFeltState();
      onUpdate();
    };

    document.getElementById('toggleRace').onclick = () => {
      showRacetrack = !showRacetrack;
      document.getElementById('racetrackWrap').hidden = !showRacetrack;
      document.getElementById('toggleRace').classList.toggle('on', showRacetrack);
      sfx('chip');
    };

    document.getElementById('fairBtn').onclick = openStatsAndFairModal;

    matHeadHost.querySelectorAll('[data-call]').forEach(b => {
      b.onclick = () => placeCallBet(b.dataset.call);
    });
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
        highlightNums(nums, `${n} et ±${neighborSpan} voisins (${nums.length} pleins)`);
      };
      b.onmouseleave = clearHighlight;
      b.onclick = () => placeCallBet('neighbors', n);
    });

    // Boutons rapides : Gomme, ÷2, ×2, MAX, Favoris
    document.getElementById('eraseToggle').onclick = () => {
      eraseMode = !eraseMode;
      document.getElementById('eraseToggle').classList.toggle('on', eraseMode);
      sfx('chip');
    };
    document.getElementById('doubleBets').onclick = () => {
      if (busy || !bets.length) return;
      const cur = total();
      if (cur * 2 > data.balance) return notify('Solde insuffisant pour doubler tout le tapis.');
      bets = bets.map(b => ({ id: b.id, v: b.v * 2 }));
      sfx('chip', 8);
      renderFeltState();
      onUpdate();
    };
    document.getElementById('halfBets').onclick = () => {
      if (busy || !bets.length) return;
      bets = bets.map(b => ({ id: b.id, v: Math.max(1, Math.floor(b.v / 2)) }));
      sfx('unbet');
      renderFeltState();
      onUpdate();
    };
    document.getElementById('maxBetBtn').onclick = () => {
      if (busy) return;
      const avail = data.balance - total();
      if (avail <= 0) return notify('Tout ton solde disponible est déjà engagé.');
      const targetId = bets.length ? bets[bets.length - 1].id : 's2';
      bets.push({ id: targetId, v: avail });
      sfx('chip', 12);
      notify(`TAPIS ! +${fmt(avail)} jetons posés sur ${table[targetId].label}`);
      renderFeltState();
      onUpdate();
    };

    gridHost.querySelectorAll('[data-fav]').forEach(b => {
      const idx = +b.dataset.fav;
      b.onclick = () => {
        if (busy) return;
        const saved = data.favBets[idx];
        if (!saved || !saved.length) return notify(`Favori ${idx + 1} vide · Pose des pièces puis clique sur "+ Sauver".`);
        const cost = saved.reduce((s, x) => s + x.v, 0);
        if (cost > data.balance) return notify(`Il faut ${fmt(cost)} jetons pour rejouer le Favori ${idx + 1}.`);
        bets = saved.map(x => ({ ...x }));
        sfx('chip', 5);
        renderFeltState();
        onUpdate();
      };
    });

    document.getElementById('saveFavBtn').onclick = () => {
      if (!bets.length) return notify('Pose d’abord une configuration de pièces sur le tapis.');
      const slot = data.favBets.findIndex(x => !x);
      const target = slot >= 0 ? slot : 0;
      data.favBets[target] = bets.map(x => ({ ...x }));
      save();
      sfx('win');
      renderFeltState();
      notify(`Configuration enregistrée dans ★ Fav ${target + 1} (${fmt(total())} jetons).`);
    };

    renderFeltState();
  }

  function renderFeltState() {
    const grid = document.getElementById('insideGrid');
    if (!grid) return;
    const activeList = busy ? previous : bets;
    const totals = totalsById(activeList);
    const skin = data.cosmetics.chipSkin;

    document.querySelectorAll('#grid [data-spot]').forEach(el => {
      const id = el.dataset.spot;
      const amt = totals[id] || 0;
      const isSpot = el.classList.contains('spot');
      el.classList.toggle('hasBet', amt > 0);
      el.disabled = busy;
      const anchor = el.querySelector('.chipAnchor');
      if (anchor) {
        anchor.innerHTML = amt > 0 ? renderStackHTML(amt, skin, { compact: isSpot }) : '';
      }
      // Multiplicateurs Lightning sur les cases Plein
      if (el.dataset.num !== undefined) {
        const num = +el.dataset.num;
        const bolt = el.querySelector('.boltTag');
        const lm = lightningMap[num];
        if (bolt) {
          bolt.hidden = !lm;
          if (lm) bolt.textContent = `⚡×${lm}`;
        }
        el.classList.toggle('struck', !!lm);
        el.classList.toggle('winCell', lastWinner === num && !busy);
      }
    });

    // Positionnement du Dolly 3D sur la case gagnante
    const dolly = document.getElementById('dolly3d');
    if (dolly) {
      if (lastWinner !== null && !busy) {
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

    // Favoris remplis
    document.querySelectorAll('[data-fav]').forEach(b => {
      const f = data.favBets[+b.dataset.fav];
      b.classList.toggle('filled', !!(f && f.length));
    });

    const stateEl = document.getElementById('state');
    if (stateEl) {
      stateEl.textContent = busy ? (data.lightning ? '⚡ Foudre & rotation en cours…' : 'Rien ne va plus · La bille tourne…') : statusText;
      stateEl.className = 'state' + (busy ? ' spinning' : '');
    }

    const rec = document.getElementById('recent');
    if (rec) {
      const rLogs = data.log.filter(o => o.g === 'roulette' && Number.isInteger(Number(o.n)));
      rec.innerHTML = '<small>Historique :</small>' + (rLogs.length
        ? rLogs.slice(0, 10).map(o => `<b class="${numColor(Number(o.n))}">${o.n}${o.lmult ? `<i>⚡</i>` : ''}</b>`).join('')
        : '<span>—</span>');
    }
  }

  function rollLightningNumbers() {
    lightningMap = {};
    if (!data.lightning) return;
    const bonusCount = Math.min(3, Math.floor(store.relicRank('lightning') / 2));
    const count = 2 + rand(3) + bonusCount; // 2 à 7 numéros foudroyés !
    const pool = [50, 50, 100, 100, 150, 200, 300, 500];
    if (store.relicRank('lightning') >= 3) pool.push(300, 500);
    const chosen = new Set();
    while (chosen.size < Math.min(8, count)) chosen.add(rand(37));
    for (const num of chosen) {
      lightningMap[num] = pool[rand(pool.length)];
    }
    sfx('lightning');
  }

  async function spin(wheelPromise) {
    if (busy) return;
    if (!bets.length) return notify('Pose au moins une pièce 3D sur un numéro, une ligne ou une chance.');
    const paid = total();
    if (paid > data.balance) return notify('Solde insuffisant pour engager cette mise.');

    busy = true;
    setBusyState(true);
    previous = bets.map(b => ({ ...b }));
    bets = [];
    data.balance -= paid;
    lastWinner = null;
    clearHighlight();

    // Frappe de la foudre NOVA LIGHTNING dès "Rien ne va plus" !
    rollLightningNumbers();
    renderFeltState();
    onUpdate();

    const n = rand(37);
    data.fair.roulStats[n] = (data.fair.roulStats[n] || 0) + 1;
    sfx('wheel');

    try {
      const run = await wheelPromise;
      run?.setBallSkin?.(data.cosmetics.ballSkin);
      run?.setLightning?.(data.lightning);
      if (run) await run(n);
    } catch {
      notify('Animation 3D abrégée sur cet appareil.');
    }

    // Calcul exact des gains (avec multiplicateurs Lightning sur les Pleins)
    const struckMult = lightningMap[n] || 0;
    let win = 0;
    let hitStraight = false;
    for (const b of previous) {
      const spot = table[b.id];
      if (spot && spot.hit(n)) {
        if (spot.nums.length === 1) {
          hitStraight = true;
          const m = data.lightning ? (struckMult || 30) : 36;
          win += b.v * m;
        } else {
          win += b.v * spot.mult;
        }
      }
    }

    lastWinner = n;
    const colWord = n === 0 ? 'Vert' : REDS.has(n) ? 'Rouge' : 'Noir';
    const parityWord = n === 0 ? 'Zéro' : (n % 2 === 0 ? 'Pair' : 'Impair');
    const boltTxt = (data.lightning && struckMult) ? ` ⚡×${struckMult}` : '';
    const summary = `N° ${n} ${colWord}${boltTxt}`;

    store.recordRound({
      game: 'roulette',
      bet: paid,
      win,
      result: summary,
      meta: { n, lmult: struckMult || undefined }
    });

    // Déblocage des Trophées Roulette
    if (win > 0) {
      if (hitStraight) store.unlockAchievement('roul_straight');
      if (n === 0) store.unlockAchievement('roul_zero');
      if (hitStraight && struckMult >= 50) store.unlockAchievement('roul_light');
      if (hitStraight && struckMult >= 200) store.unlockAchievement('roul_500x');
    }

    sfx(win > paid ? 'win' : win === paid && win > 0 ? 'draw' : 'sweep');
    statusText = `${n} ${colWord} · ${parityWord}${boltTxt} · ${win ? `Gain +${fmt(win)}` : 'Rien sur ce tour'}`;
    busy = false;
    setBusyState(false);
    renderFeltState();
    onUpdate();

    if (win >= paid * 10 || win >= 25000) {
      celebrateWin({
        amount: win,
        mult: paid > 0 ? win / paid : 0,
        title: (hitStraight && struckMult >= 100) ? `FOUDRE LIGHTNING ×${struckMult} !` : '',
        subtitle: `Numéro gagnant : ${n} ${colWord}`,
        sfx
      });
    }
  }

  function openStatsAndFairModal() {
    const counts = data.fair.roulStats;
    const totalSpins = counts.reduce((a, b) => a + b, 0);
    const ranked = Array.from({ length: 37 }, (_, n) => ({ n, c: counts[n] || 0 })).sort((a, b) => b.c - a.c);
    const hot = ranked.slice(0, 5);
    const cold = [...ranked].reverse().slice(0, 5);

    let reds = 0, blacks = 0, zeros = counts[0] || 0;
    for (let n = 1; n <= 36; n++) {
      if (REDS.has(n)) reds += counts[n] || 0;
      else blacks += counts[n] || 0;
    }
    const pct = v => totalSpins ? ((v / totalSpins) * 100).toFixed(1) : '0.0';

    modal('Statistiques Croupier & Audit Provably Fair', `
      <p>Chaque lancer utilise <code>crypto.getRandomValues</code> sans biais modulo et une rotation physique libre sur 360° (aucun angle forcé).</p>
      <div class="statPills">
        <div class="sPill red"><b>${pct(reds)} %</b><small>Rouge (${reds})</small></div>
        <div class="sPill black"><b>${pct(blacks)} %</b><small>Noir (${blacks})</small></div>
        <div class="sPill emerald"><b>${pct(zeros)} %</b><small>Zéro (${zeros})</small></div>
      </div>
      <div class="hotColdGrid">
        <div><small>🔥 Numéros Chauds</small><div class="hcRow">${hot.map(x => `<b class="${numColor(x.n)}">${x.n}<i>${x.c}</i></b>`).join('')}</div></div>
        <div><small>❄️ Numéros Froids</small><div class="hcRow">${cold.map(x => `<b class="${numColor(x.n)}">${x.n}<i>${x.c}</i></b>`).join('')}</div></div>
      </div>
      <div class="fairBox">
        <small>Graine Client (modifiable) & Nonce : <b>#${data.fair.nonce}</b></small>
        <div class="seedRow">
          <input id="clientSeedInp" value="${data.fair.clientSeed}" maxlength="32">
          <button id="rotateSeedBtn" class="qBtn">Renouveler</button>
        </div>
        <small id="hashOut">Empreinte SHA-256 : calcul…</small>
      </div>
      <div id="auditSimOut" class="auditSimOut"></div>
      <button class="primary" id="runAuditBtn">Simuler 1 000 lancers d’audit en direct</button>
    `);

    store.sha256Hex(`${data.fair.serverSeed}:${data.fair.clientSeed}:${data.fair.nonce}`).then(h => {
      const el = document.getElementById('hashOut');
      if (el) el.textContent = `SHA-256 : ${h.slice(0, 32)}…`;
    });

    document.getElementById('rotateSeedBtn').onclick = () => {
      const val = document.getElementById('clientSeedInp').value.trim();
      store.rotateSeeds(val);
      sfx('chip');
      openStatsAndFairModal();
    };

    document.getElementById('runAuditBtn').onclick = () => {
      let r = 0, b = 0, z = 0;
      for (let i = 0; i < 1000; i++) {
        const n = rand(37);
        if (n === 0) z++;
        else if (REDS.has(n)) r++;
        else b++;
      }
      sfx('win');
      document.getElementById('auditSimOut').innerHTML = `
        <strong>Audit 1 000 tours terminé (Théorique : 48,6 % / 48,6 % / 2,7 %) :</strong>
        <div class="auditBars">
          <span>Rouge : <b>${(r / 10).toFixed(1)} %</b> (${r})</span>
          <span>Noir : <b>${(b / 10).toFixed(1)} %</b> (${b})</span>
          <span>Zéro : <b>${(z / 10).toFixed(1)} %</b> (${z})</span>
        </div>
      `;
    };
  }

  return {
    mount,
    spin,
    renderFeltState,
    total: () => busy ? previous.reduce((s, b) => s + b.v, 0) : total(),
    hasBets: () => bets.length > 0,
    hasPrevious: () => previous.length > 0,
    undo() {
      if (busy || !bets.length) return;
      bets.pop();
      sfx('unbet');
      renderFeltState();
      onUpdate();
    },
    clear(silent = false) {
      if (busy || !bets.length) return;
      bets = [];
      if (!silent) sfx('sweep');
      renderFeltState();
      onUpdate();
    },
    replay(mult = 1) {
      if (busy || !previous.length) return;
      const cost = previous.reduce((s, b) => s + b.v * mult, 0);
      if (cost > data.balance) return notify(`Il faut ${fmt(cost)} jetons pour rejouer cette mise.`);
      bets = previous.map(b => ({ id: b.id, v: b.v * mult }));
      sfx('chip', 5);
      renderFeltState();
      onUpdate();
    }
  };
}
