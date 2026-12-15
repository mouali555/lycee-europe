// NOVA EMPIRE — Blackjack Royal Multi-Sièges (1 à 3 places), Piles de Pièces 3D, Assurance, Surrender, Split Côte-à-Côte, Side Bets (Perfect Pairs & 21+3) & Conseiller Pro
import { renderStackHTML, celebrateWin } from './chips3d.js';
import { fmt } from './state.js';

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

function isSoft(cards) {
  let total = 0, aces = 0;
  for (const c of cards) {
    const r = c % 13;
    total += Math.min(r + 1, 10);
    if (r === 0) aces++;
  }
  return aces > 0 && total + 10 <= 21;
}

// Évaluation Perfect Pairs (×6 Mixte, ×12 Colorée, ×25 Parfaite — avec un sabot de 6 jeux !)
function evalPerfectPairs(c1, c2) {
  if (c1 % 13 !== c2 % 13) return null;
  const s1 = Math.floor(c1 / 13), s2 = Math.floor(c2 / 13);
  if (s1 === s2) return { mult: 25, label: 'Paire Parfaite ×25' };
  const red1 = s1 === 1 || s1 === 2, red2 = s2 === 1 || s2 === 2;
  if (red1 === red2) return { mult: 12, label: 'Paire Colorée ×12' };
  return { mult: 6, label: 'Paire Mixte ×6' };
}

// Évaluation 21+3 (2 cartes joueur + carte visible croupier)
function eval21Plus3(c1, c2, up) {
  const cs = [c1, c2, up];
  const ranks = cs.map(c => c % 13).sort((a, b) => a - b);
  const suits = cs.map(c => Math.floor(c / 13));
  const flush = suits[0] === suits[1] && suits[1] === suits[2];
  const trips = ranks[0] === ranks[1] && ranks[1] === ranks[2];
  const straight =
    (ranks[1] === ranks[0] + 1 && ranks[2] === ranks[1] + 1) ||
    (ranks[0] === 0 && ranks[1] === 10 && ranks[2] === 12 ? false : (ranks[0] === 0 && ranks[1] === 11 && ranks[2] === 12)) ||
    (ranks[0] === 0 && ranks[1] === 10 && ranks[2] === 11 ? false : false);
  const aceHighStraight = ranks[0] === 0 && ranks[1] === 10 && ranks[2] === 11 ? false : (ranks[0] === 0 && ranks[1] === 10);
  // Couvre A-2-3 (0,1,2) et D-R-A (0,11,12) et 10-V-D (9,10,11) et V-D-R (10,11,12)
  const isSeq = (ranks[1] === ranks[0] + 1 && ranks[2] === ranks[1] + 1) || (ranks[0] === 0 && ranks[1] === 11 && ranks[2] === 12);
  void straight; void aceHighStraight;

  if (trips && flush) return { mult: 100, label: 'Brelan Parfait 21+3 ×100 !' };
  if (isSeq && flush) return { mult: 40, label: 'Quinte Flush 21+3 ×40 !' };
  if (trips) return { mult: 30, label: 'Brelan 21+3 ×30 !' };
  if (isSeq) return { mult: 10, label: 'Suite 21+3 ×10' };
  if (flush) return { mult: 5, label: 'Couleur 21+3 ×5' };
  return null;
}

// Conseiller Stratégie de Base Mathématique
function basicStrategyAdvice(cards, dealerUpCard, canDouble, canSplit) {
  const up = Math.min((dealerUpCard % 13) + 1, 10) === 1 ? 11 : Math.min((dealerUpCard % 13) + 1, 10);
  const s = scoreHand(cards);
  if (canSplit && cards.length === 2 && cards[0] % 13 === cards[1] % 13) {
    const r = Math.min((cards[0] % 13) + 1, 10);
    if (cards[0] % 13 === 0 || r === 8) return 'SÉPARER (Toujours séparer As et 8)';
    if (r === 10) return 'RESTER (Ne jamais séparer 20)';
    if (r === 9 && up !== 7 && up < 10) return 'SÉPARER';
    if ((r === 2 || r === 3 || r === 7) && up <= 7) return 'SÉPARER';
    if (r === 6 && up <= 6) return 'SÉPARER';
  }
  if (isSoft(cards)) {
    if (s >= 19) return 'RESTER (19+ souple)';
    if (s === 18) return (canDouble && up >= 3 && up <= 6) ? 'DOUBLER' : (up >= 9 ? 'TIRER' : 'RESTER');
    return (canDouble && up >= 4 && up <= 6) ? 'DOUBLER' : 'TIRER';
  }
  if (s >= 17) return 'RESTER';
  if (s >= 13 && s <= 16) return up <= 6 ? 'RESTER (Croupier fragile)' : (s === 16 && up >= 9 && cards.length === 2 ? 'TIRER / ABANDON' : 'TIRER');
  if (s === 12) return (up >= 4 && up <= 6) ? 'RESTER' : 'TIRER';
  if (s === 11) return canDouble ? 'DOUBLER (Main forte 11)' : 'TIRER';
  if (s === 10) return (canDouble && up <= 9) ? 'DOUBLER' : 'TIRER';
  if (s === 9) return (canDouble && up >= 3 && up <= 6) ? 'DOUBLER' : 'TIRER';
  return 'TIRER';
}

export function createBlackjackController({ store, sfx, notify, getUnit, setBusyState, onUpdate }) {
  const { data, save, rand } = store;
  let seatStacks = [[], [], []]; // jetons posés par siège (0, 1, 2)
  let sideStacks = { pp: [], p213: [] };
  let prevBets = null;
  let round = null; // { deck, bank, hideHole, hands: [...], idx, animating, insurancePrompt, msg, sideLog }

  function seatCount() {
    return Math.max(1, Math.min(3, data.bjSeats || 1));
  }

  function sumArr(arr) {
    return arr.reduce((s, v) => s + v, 0);
  }

  function stagedTotal() {
    let t = 0;
    for (let i = 0; i < seatCount(); i++) t += sumArr(seatStacks[i]);
    t += sumArr(sideStacks.pp) + sumArr(sideStacks.p213);
    return t;
  }

  function activeTotal() {
    if (!round) return stagedTotal();
    return round.totalStaked;
  }

  function cardHTML(c, backSkin = 'noir') {
    if (c === -1) return `<div class="card back back-${backSkin}"></div>`;
    const suit = SUITS[Math.floor(c / 13)];
    const rank = RANKS[c % 13];
    const red = suit === '♥' || suit === '♦';
    return `<div class="card ${red ? 'pink' : ''}"><b>${rank}</b><span>${suit}</span><b>${rank}</b></div>`;
  }

  function mount(host) {
    host.innerHTML = `
      <div class="bjArena">
        <div class="bjToolbar">
          <div class="seatPicker">
            <small>Sièges actifs :</small>
            ${[1, 2, 3].map(n => `<button data-seats="${n}" class="${seatCount() === n ? 'on' : ''}">${n} ${n > 1 ? 'Mains' : 'Main'}</button>`).join('')}
          </div>
          <div class="bjOpts">
            <button id="bjAdvisorBtn" class="pillBtn ${data.bjHelper ? 'on' : ''}">🧠 Conseiller Pro ${data.bjHelper ? 'ON' : 'OFF'}</button>
            <button id="bjClearBtn" class="qBtn">Vider</button>
            <button id="bjDoubleStageBtn" class="qBtn">×2</button>
            <button id="bjReplayBtn" class="qBtn">Rejouer</button>
          </div>
        </div>

        <div class="bjDealerZone" id="bjDealerZone"></div>
        <div class="bjBanner" id="bjBanner"></div>
        <div class="bjHandsZone" id="bjHandsZone"></div>
        <div class="bjDecisionBar" id="bjDecisionBar"></div>
      </div>
    `;

    host.querySelectorAll('[data-seats]').forEach(b => {
      b.onclick = () => {
        if (round) return notify('Termine la donne en cours avant de changer le nombre de sièges.');
        data.bjSeats = +b.dataset.seats;
        for (let i = data.bjSeats; i < 3; i++) seatStacks[i] = [];
        save();
        sfx('chip');
        mount(host);
        onUpdate();
      };
    });

    document.getElementById('bjAdvisorBtn').onclick = () => {
      data.bjHelper = !data.bjHelper;
      save();
      sfx('chip');
      render();
    };
    document.getElementById('bjClearBtn').onclick = () => {
      if (round) return;
      seatStacks = [[], [], []];
      sideStacks = { pp: [], p213: [] };
      sfx('sweep');
      render();
      onUpdate();
    };
    document.getElementById('bjDoubleStageBtn').onclick = () => {
      if (round) return;
      const cur = stagedTotal();
      if (!cur) return notify('Pose d’abord une pièce 3D sur un cercle de mise.');
      if (cur * 2 > data.balance) return notify('Solde insuffisant pour doubler les mises.');
      for (let i = 0; i < seatCount(); i++) seatStacks[i] = seatStacks[i].map(v => v * 2);
      sideStacks.pp = sideStacks.pp.map(v => v * 2);
      sideStacks.p213 = sideStacks.p213.map(v => v * 2);
      sfx('chip', 7);
      render();
      onUpdate();
    };
    document.getElementById('bjReplayBtn').onclick = () => {
      if (round || !prevBets) return;
      const cost = prevBets.seats.slice(0, seatCount()).reduce((a, s) => a + sumArr(s), 0) + sumArr(prevBets.pp) + sumArr(prevBets.p213);
      if (cost > data.balance) return notify(`Il faut ${fmt(cost)} jetons pour rejouer.`);
      seatStacks = prevBets.seats.map(s => [...s]);
      sideStacks = { pp: [...prevBets.pp], p213: [...prevBets.p213] };
      sfx('chip', 5);
      render();
      onUpdate();
    };

    render();
  }

  function addChipToTarget(target) {
    if (round) return;
    const u = getUnit();
    if (stagedTotal() + u > data.balance) return notify('Solde insuffisant.');
    if ((target === 'pp' || target === 'p213') && sumArr(seatStacks[0]) === 0) {
      // S'assure que le Siège 1 a une mise si on pose un Side Bet, ou informe
    }
    const arr = target === 'pp' ? sideStacks.pp : target === 'p213' ? sideStacks.p213 : seatStacks[+target];
    arr.push(u);
    sfx('chip', arr.length);
    render();
    onUpdate();
  }

  function removeChipFromTarget(target) {
    if (round) return;
    const arr = target === 'pp' ? sideStacks.pp : target === 'p213' ? sideStacks.p213 : seatStacks[+target];
    if (arr.length) {
      arr.pop();
      sfx('unbet');
      render();
      onUpdate();
    }
  }

  function render() {
    const dealerEl = document.getElementById('bjDealerZone');
    const bannerEl = document.getElementById('bjBanner');
    const handsEl = document.getElementById('bjHandsZone');
    const decEl = document.getElementById('bjDecisionBar');
    if (!dealerEl) return;

    const chipSkin = data.cosmetics.chipSkin;
    const cardSkin = data.cosmetics.cardBack;

    if (!round) {
      // Phase de mise : Sabot + Cercles de mise 3D + Side Bets Perfect Pairs & 21+3
      dealerEl.innerHTML = `
        <div class="fan">${[11, 0, 25].map(c => cardHTML(c, cardSkin)).join('')}</div>
        <div class="dealerRule">Sabot 6 jeux · Blackjack paie 3:2 · Croupier reste sur 17 · Assurance 2:1</div>
      `;
      bannerEl.innerHTML = `<div class="message">Empile tes pièces 3D sur 1 à ${seatCount()} siège(s) (clic droit pour retirer), puis clique sur <b>Distribuer</b>.</div>`;

      const sc = seatCount();
      handsEl.innerHTML = `
        <div class="bjStageGrid seats-${sc}">
          ${Array.from({ length: sc }, (_, i) => {
            const amt = sumArr(seatStacks[i]);
            return `
              <div class="bjBetCircle ${amt > 0 ? 'funded' : ''}" data-bjspot="${i}">
                <small>SIÈGE ${i + 1}</small>
                <div class="circleFelt">${amt > 0 ? renderStackHTML(amt, chipSkin) : '<span class="tapHint">+ Miser</span>'}</div>
                <strong>${amt > 0 ? fmt(amt) + ' jetons' : 'Vide'}</strong>
              </div>`;
          }).join('')}
        </div>
        <div class="sideBetsRow">
          <div class="sideCircle ${sideStacks.pp.length ? 'funded' : ''}" data-bjspot="pp" title="Paire Mixte ×6 · Colorée ×12 · Parfaite ×25 (sur le 1er siège actif)">
            <small>PERFECT PAIRS <span>×25</span></small>
            <div class="miniStack">${sumArr(sideStacks.pp) ? renderStackHTML(sumArr(sideStacks.pp), chipSkin, { compact: true }) : '+'}</div>
          </div>
          <div class="sideCircle ${sideStacks.p213.length ? 'funded' : ''}" data-bjspot="p213" title="Poker 3 cartes (2 cartes joueur + carte croupier) : Couleur ×5 à Brelan Parfait ×100">
            <small>21 + 3 POKER <span>×100</span></small>
            <div class="miniStack">${sumArr(sideStacks.p213) ? renderStackHTML(sumArr(sideStacks.p213), chipSkin, { compact: true }) : '+'}</div>
          </div>
        </div>
      `;
      decEl.innerHTML = '';

      handsEl.querySelectorAll('[data-bjspot]').forEach(el => {
        const key = el.dataset.bjspot;
        el.onclick = () => addChipToTarget(key);
        el.oncontextmenu = e => { e.preventDefault(); removeChipFromTarget(key); };
      });
      return;
    }

    // Phase de jeu active / Résultat
    const shownBank = round.hideHole ? [round.bank[0], -1] : round.bank;
    const bankScore = round.hideHole ? (round.bank.length ? scoreHand([round.bank[0]]) + ' + ?' : '…') : scoreHand(round.bank);
    dealerEl.innerHTML = `
      <div class="hand bankHand" style="--cards:${Math.max(1, shownBank.length)}">
        <strong>Croupier <b>${bankScore}</b></strong>
        <div>${shownBank.map(c => cardHTML(c, cardSkin)).join('')}</div>
      </div>
    `;

    const activeHand = round.hands[round.idx];
    let adviceHTML = '';
    if (data.bjHelper && activeHand && !round.finished && !round.animating && !round.insurancePrompt) {
      const canDbl = activeHand.cards.length === 2 && data.balance >= activeHand.bet;
      const canSpl = activeHand.cards.length === 2 && !activeHand.fromSplit && activeHand.cards[0] % 13 === activeHand.cards[1] % 13 && data.balance >= activeHand.bet;
      adviceHTML = `<div class="proAdvice">🧠 Conseil Stratégique : <b>${basicStrategyAdvice(activeHand.cards, round.bank[0], canDbl, canSpl)}</b></div>`;
    }

    bannerEl.innerHTML = `
      ${round.sideBanner ? `<div class="sideWinTag">${round.sideBanner}</div>` : ''}
      <div class="message">${round.msg}</div>
      ${adviceHTML}
    `;

    handsEl.innerHTML = `
      <div class="bjLiveHands count-${round.hands.length}">
        ${round.hands.map((h, idx) => {
          const isTurn = !round.finished && !round.insurancePrompt && idx === round.idx;
          const sc = scoreHand(h.cards);
          return `
            <div class="liveHandCard ${isTurn ? 'activeTurn' : ''} ${h.outcomeCls || ''}">
              <div class="lhTop">
                <small>${h.title}</small>
                <span class="lhScore ${sc > 21 ? 'bust' : sc === 21 ? 'gold' : ''}">${h.cards.length ? sc : '…'}</span>
              </div>
              <div class="hand" style="--cards:${Math.max(1, h.cards.length)}">
                <div>${h.cards.map(c => cardHTML(c, cardSkin)).join('')}</div>
              </div>
              <div class="lhFoot">
                <div class="lhChip">${renderStackHTML(h.bet, chipSkin, { compact: true })}</div>
                ${h.outcome ? `<strong class="lhResult">${h.outcome}</strong>` : `<span>Mise ${fmt(h.bet)}</span>`}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    if (round.animating || round.finished) {
      decEl.innerHTML = '';
    } else if (round.insurancePrompt) {
      const insCost = Math.ceil(round.mainBetSum / 2);
      const canAfford = data.balance >= insCost;
      decEl.innerHTML = `
        <div class="insPrompt">
          <span>Le Croupier montre un <b>As</b> ! Prendre l’Assurance (2:1 · coût ${fmt(insCost)}) ?</span>
          <button id="insYes" class="qBtn gold" ${canAfford ? '' : 'disabled'}>Assurer (${fmt(insCost)})</button>
          <button id="insNo" class="qBtn">Refuser</button>
        </div>
      `;
      document.getElementById('insYes').onclick = () => resolveInsurance(true);
      document.getElementById('insNo').onclick = () => resolveInsurance(false);
    } else if (activeHand) {
      const pair = activeHand.cards.length === 2;
      const funds = data.balance >= activeHand.bet;
      const canSplit = pair && !activeHand.fromSplit && activeHand.cards[0] % 13 === activeHand.cards[1] % 13 && funds;
      const canDouble = pair && funds;
      const canSurrender = pair && !activeHand.fromSplit;
      decEl.innerHTML = `
        <div class="bjExtraBtns">
          <button id="bjDoubleBtn" ${canDouble ? '' : 'disabled'}>Doubler (×2)</button>
          <button id="bjSplitBtn" ${canSplit ? '' : 'disabled'}>Séparer</button>
          <button id="bjSurrenderBtn" ${canSurrender ? '' : 'disabled'}>Abandon (50 %)</button>
        </div>
      `;
      if (canDouble) document.getElementById('bjDoubleBtn').onclick = doDouble;
      if (canSplit) document.getElementById('bjSplitBtn').onclick = doSplit;
      if (canSurrender) document.getElementById('bjSurrenderBtn').onclick = doSurrender;
    }
  }

  async function deal() {
    if (round) return;
    // Si le joueur clique directement sur Distribuer sans avoir posé de pièce, on pose automatiquement 1 jeton `unit` sur les sièges actifs !
    let activeSeats = [];
    for (let i = 0; i < seatCount(); i++) {
      if (sumArr(seatStacks[i]) > 0) activeSeats.push(i);
    }
    if (!activeSeats.length) {
      const u = getUnit();
      const needed = u * seatCount();
      if (needed > data.balance) return notify('Solde insuffisant pour distribuer.');
      for (let i = 0; i < seatCount(); i++) seatStacks[i] = [u];
      activeSeats = Array.from({ length: seatCount() }, (_, i) => i);
    }

    const totalCost = stagedTotal();
    if (totalCost > data.balance) return notify('Solde insuffisant.');

    prevBets = {
      seats: seatStacks.map(s => [...s]),
      pp: [...sideStacks.pp],
      p213: [...sideStacks.p213]
    };

    const ppBet = sumArr(sideStacks.pp);
    const p213Bet = sumArr(sideStacks.p213);

    data.balance -= totalCost;
    setBusyState(true);

    // Sabot 6 jeux mélangé cryptographiquement en mémoire privée (0 fuite localStorage !)
    const deck = Array.from({ length: 312 }, (_, i) => i % 52);
    for (let i = deck.length - 1; i > 0; i--) {
      const j = rand(i + 1);
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    const hands = activeSeats.map((sIdx, k) => ({
      seat: sIdx,
      title: activeSeats.length > 1 ? `Siège ${sIdx + 1}` : 'Ta Main',
      cards: [],
      bet: sumArr(seatStacks[sIdx]),
      fromSplit: false,
      surrendered: false,
      splitAces: false,
      idxKey: k
    }));

    round = {
      deck,
      bank: [],
      hideHole: true,
      hands,
      idx: 0,
      animating: true,
      finished: false,
      insurancePrompt: false,
      insuranceBet: 0,
      mainBetSum: hands.reduce((s, h) => s + h.bet, 0),
      totalStaked: totalCost,
      sideWin: 0,
      sideBanner: '',
      msg: 'Distribution des cartes…',
      multiSeat3: hands.length === 3
    };

    seatStacks = [[], [], []];
    sideStacks = { pp: [], p213: [] };
    render();
    onUpdate();

    // Distribution animée carte par carte comme au casino !
    for (let pass = 0; pass < 2; pass++) {
      for (const h of hands) {
        await wait(155);
        h.cards.push(deck.pop());
        sfx('card');
        render();
      }
      await wait(155);
      round.bank.push(deck.pop());
      sfx(pass === 0 ? 'flip' : 'card');
      render();
    }

    // Résolution immédiate des Side Bets Perfect Pairs & 21+3 sur la 1re main active !
    const h0 = hands[0];
    const edgeBonus = 1 + 0.1 * store.relicRank('bjEdge');
    const sideMsgs = [];
    if (ppBet > 0) {
      const res = evalPerfectPairs(h0.cards[0], h0.cards[1]);
      if (res) {
        const w = Math.ceil(ppBet * (res.mult * edgeBonus + 1));
        round.sideWin += w;
        sideMsgs.push(`✨ ${res.label} (+${fmt(w)})`);
      }
    }
    if (p213Bet > 0) {
      const res = eval21Plus3(h0.cards[0], h0.cards[1], round.bank[0]);
      if (res) {
        const w = Math.ceil(p213Bet * (res.mult * edgeBonus + 1));
        round.sideWin += w;
        sideMsgs.push(`🔥 ${res.label} (+${fmt(w)})`);
      }
    }
    if (round.sideWin > 0) {
      round.sideBanner = sideMsgs.join(' · ');
      sfx('win');
      store.unlockAchievement('bj_side');
    }

    round.animating = false;

    // Si le croupier montre un As -> proposer l'Assurance !
    if (round.bank[0] % 13 === 0) {
      round.insurancePrompt = true;
      round.msg = 'Le Croupier dévoile un As · Assurance disponible.';
      setBusyState(false);
      render();
      onUpdate();
      return;
    }

    await checkEarlyPeekAndAdvance();
  }

  async function resolveInsurance(takeIt) {
    if (!round || !round.insurancePrompt) return;
    round.insurancePrompt = false;
    if (takeIt) {
      const cost = Math.ceil(round.mainBetSum / 2);
      if (data.balance >= cost) {
        data.balance -= cost;
        round.insuranceBet = cost;
        round.totalStaked += cost;
        sfx('chip', 3);
      }
    }
    await checkEarlyPeekAndAdvance();
  }

  async function checkEarlyPeekAndAdvance() {
    const dealerNatural = scoreHand(round.bank) === 21;
    if (dealerNatural) {
      await finishDealerAndSettle();
      return;
    }
    // Passer automatiquement les mains qui ont un Blackjack naturel 21 !
    round.idx = 0;
    await advanceToNextPlayableHand();
  }

  async function advanceToNextPlayableHand() {
    while (round.idx < round.hands.length) {
      const h = round.hands[round.idx];
      const sc = scoreHand(h.cards);
      if (h.surrendered || h.splitAces || sc >= 21) {
        if (sc === 21 && h.cards.length === 2 && !h.fromSplit) {
          h.outcome = 'BLACKJACK !';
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
      round.msg = `${round.hands[round.idx].title} (${scoreHand(round.hands[round.idx].cards)}) · Tirer, Rester ou Doubler ?`;
      render();
      onUpdate();
    }
  }

  async function hit() {
    if (!round || round.animating || round.finished || round.insurancePrompt) return;
    const h = round.hands[round.idx];
    if (!h) return;
    h.cards.push(round.deck.pop());
    sfx('card');
    if (scoreHand(h.cards) >= 21) {
      round.idx++;
      await advanceToNextPlayableHand();
    } else {
      render();
      onUpdate();
    }
  }

  async function stand() {
    if (!round || round.animating || round.finished || round.insurancePrompt) return;
    round.idx++;
    await advanceToNextPlayableHand();
  }

  async function doDouble() {
    if (!round || round.animating || round.finished) return;
    const h = round.hands[round.idx];
    if (!h || h.cards.length !== 2 || data.balance < h.bet) return;
    data.balance -= h.bet;
    round.totalStaked += h.bet;
    h.bet *= 2;
    sfx('chip', 4);
    h.cards.push(round.deck.pop());
    sfx('card');
    round.idx++;
    await advanceToNextPlayableHand();
  }

  async function doSplit() {
    if (!round || round.animating || round.finished) return;
    const h = round.hands[round.idx];
    if (!h || h.cards.length !== 2 || h.fromSplit || data.balance < h.bet) return;
    data.balance -= h.bet;
    round.totalStaked += h.bet;
    const isAce = h.cards[0] % 13 === 0;
    const secondCard = h.cards.pop();
    h.fromSplit = true;
    h.splitAces = isAce;
    const baseTitle = h.title;
    h.title = `${baseTitle} · A`;
    h.cards.push(round.deck.pop());

    const twin = {
      seat: h.seat,
      title: `${baseTitle} · B`,
      cards: [secondCard, round.deck.pop()],
      bet: h.bet,
      fromSplit: true,
      surrendered: false,
      splitAces: isAce
    };
    round.hands.splice(round.idx + 1, 0, twin);
    round.hadSplit = true;
    sfx('card', 2);
    await advanceToNextPlayableHand();
  }

  async function doSurrender() {
    if (!round || round.animating || round.finished) return;
    const h = round.hands[round.idx];
    if (!h || h.cards.length !== 2 || h.fromSplit) return;
    h.surrendered = true;
    h.outcome = 'Abandon (50 %)';
    sfx('unbet');
    round.idx++;
    await advanceToNextPlayableHand();
  }

  async function finishDealerAndSettle() {
    round.animating = true;
    setBusyState(true);
    round.hideHole = false;
    round.msg = 'Le Croupier retourne sa carte cachée…';
    sfx('flip');
    render();
    await wait(480);

    const dealerNatural = scoreHand(round.bank) === 21 && round.bank.length === 2;
    const anyAlive = round.hands.some(h => !h.surrendered && scoreHand(h.cards) <= 21 && !(h.cards.length === 2 && !h.fromSplit && scoreHand(h.cards) === 21));

    // Tirage dramatique carte par carte du croupier toutes les 520 ms !
    if (!dealerNatural && anyAlive) {
      while (scoreHand(round.bank) < 17) {
        round.msg = `Croupier à ${scoreHand(round.bank)} · Il tire une carte…`;
        render();
        await wait(520);
        round.bank.push(round.deck.pop());
        sfx('card');
        render();
      }
      await wait(280);
    }

    const dScore = scoreHand(round.bank);
    let totalReturn = round.sideWin;
    let gotNatBJ = false;
    let splitWon = false;
    const labels = [];

    if (round.insuranceBet > 0 && dealerNatural) {
      const insReturn = round.insuranceBet * 3; // Mise rendue + gain 2:1
      totalReturn += insReturn;
      labels.push(`Assurance payée +${fmt(insReturn)}`);
    }

    for (const h of round.hands) {
      const p = scoreHand(h.cards);
      const natural = !h.fromSplit && h.cards.length === 2 && p === 21;
      let ret = 0;
      if (h.surrendered) {
        ret = Math.ceil(h.bet * 0.5);
        h.outcome = `Abandon (+${fmt(ret)})`;
        h.outcomeCls = 'push';
      } else if (p > 21) {
        ret = 0;
        h.outcome = 'Dépassé';
        h.outcomeCls = 'lose';
      } else if (natural) {
        if (dealerNatural) {
          ret = h.bet;
          h.outcome = 'Égalité 21';
          h.outcomeCls = 'push';
        } else {
          gotNatBJ = true;
          ret = Math.ceil(h.bet * 2.5);
          h.outcome = `BLACKJACK +${fmt(ret)}`;
          h.outcomeCls = 'win';
        }
      } else if (dealerNatural) {
        ret = 0;
        h.outcome = 'Battu par Blackjack';
        h.outcomeCls = 'lose';
      } else if (dScore > 21 || p > dScore) {
        ret = h.bet * 2;
        h.outcome = `Victoire +${fmt(ret)}`;
        h.outcomeCls = 'win';
        if (h.fromSplit) splitWon = true;
      } else if (p === dScore) {
        ret = h.bet;
        h.outcome = 'Égalité';
        h.outcomeCls = 'push';
      } else {
        ret = 0;
        h.outcome = 'Perdu';
        h.outcomeCls = 'lose';
      }
      totalReturn += ret;
      labels.push(`${h.title}: ${h.outcome.split(' +')[0]}`);
    }

    const wager = round.totalStaked;
    store.recordRound({
      game: 'blackjack',
      bet: wager,
      win: totalReturn,
      result: labels.join(' / ')
    });

    if (gotNatBJ) store.unlockAchievement('bj_nat');
    if (splitWon) store.unlockAchievement('bj_split_win');
    if (round.multiSeat3 && totalReturn > wager) store.unlockAchievement('bj_triple');

    sfx(totalReturn > wager ? 'win' : totalReturn === wager ? 'draw' : 'lose');
    round.finished = true;
    round.animating = false;
    round.msg = (dScore > 21 ? `Le Croupier saute à ${dScore} ! ` : `Croupier : ${dScore} · `) +
      (totalReturn > 0 ? `Retour total : +${fmt(totalReturn)} jetons` : 'La banque l’emporte');

    setBusyState(false);
    render();
    onUpdate();

    if (totalReturn >= wager * 2.4 && totalReturn >= 25000) {
      celebrateWin({
        amount: totalReturn,
        mult: wager > 0 ? totalReturn / wager : 0,
        title: gotNatBJ ? 'BLACKJACK ROYAL !' : 'TRIOMPHE AU BLACKJACK',
        subtitle: labels.join(' · '),
        sfx
      });
    }

    // Réarme automatiquement pour pouvoir re-miser dès qu'on clique sur Distribuer / Nouveau tour
    const settledRound = round;
    void settledRound;
  }

  function resetTableForNextBet() {
    if (round && round.finished) {
      round = null;
      if (prevBets) {
        const cost = prevBets.seats.slice(0, seatCount()).reduce((a, s) => a + sumArr(s), 0) + sumArr(prevBets.pp) + sumArr(prevBets.p213);
        if (cost <= data.balance) {
          seatStacks = prevBets.seats.map(s => [...s]);
          sideStacks = { pp: [...prevBets.pp], p213: [...prevBets.p213] };
        }
      }
      render();
      onUpdate();
    }
  }

  return {
    mount,
    render,
    inActiveHand: () => !!(round && !round.finished),
    isFinishedScreen: () => !!(round && round.finished),
    isWaitingInsurance: () => !!(round && round.insurancePrompt),
    stake: activeTotal,
    async primaryAction() {
      if (!round) return deal();
      if (round.finished) {
        resetTableForNextBet();
        return;
      }
      if (round.insurancePrompt) return resolveInsurance(false);
      return hit();
    },
    async secondaryAction() {
      if (round && !round.finished && !round.insurancePrompt) return stand();
    }
  };
}
