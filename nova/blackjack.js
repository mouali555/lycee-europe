import { renderStackHTML, celebrateWin } from './chips3d.js?v=rg13';
import { SALONS, fmt } from './state.js?v=rg13';

const SUITS = ['♠', '♥', '♦', '♣'];
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'V', 'D', 'R'];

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

// Le même jeu de cartes est disponible avec et sans accélération graphique.
const cardFrontCache = new Map();
const cardBackCache = new Map();

export function getCardFrontTexture(code) {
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
  g.font = '800 64px Space, Arial, sans-serif';
  g.fillText(rank, 53, 74);
  g.font = '52px Arial, sans-serif';
  g.fillText(suit, 53, 125);

  // Coin inférieur droit retourné
  g.save();
  g.translate(320 - 50, 448 - 68);
  g.rotate(Math.PI);
  g.font = '800 64px Space, Arial, sans-serif';
  g.fillText(rank, 0, 0);
  g.font = '52px Arial, sans-serif';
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

  const tex = c.toDataURL();

  cardFrontCache.set(code, tex);
  return tex;
}

export function getCardBackTexture(skin = 'noir') {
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
  g.font = '52px Arial, sans-serif';
  g.fill(new Path2D('M130 190L147 202L160 182L173 202L190 190L184 220H136ZM137 225H183V230H137Z'));
  g.font = '800 18px Space, Arial, sans-serif';
  g.fillText('ROYAL GOLD', 160, 248);

  const tex = c.toDataURL();

  cardBackCache.set(skin, tex);
  return tex;
}

const suitsFr = ['pique', 'cœur', 'carreau', 'trèfle'];
const sum = bets => bets.reduce((s, b) => s + b.v, 0);
const betFor = (bets, key) => sum(bets.filter(b => b.key === key));
const natural = h => !h.split && h.cards.length === 2 && scoreHand(h.cards) === 21;
const cardCode = c => Number.isInteger(c) && c >= 0 && c < 52;
const stakeValid = v => Number.isSafeInteger(v) && v > 0 && v <= 5_000_000;

function validRound(r) {
  if (!r || !['insurance', 'playing', 'reveal'].includes(r.phase) || !stakeValid(r.totalStaked)) return false;
  if (!Array.isArray(r.bets) || !r.bets.every(b => b && ['main', 'pp', 'p213'].includes(b.key) && stakeValid(b.v))) return false;
  if (!Array.isArray(r.bank) || r.bank.length < 2 || !r.bank.every(cardCode)) return false;
  if (!Array.isArray(r.deck) || r.deck.length < 200 || !r.deck.every(cardCode)) return false;
  if (!Array.isArray(r.hands) || ![1, 2].includes(r.hands.length)) return false;
  if (!r.hands.every(h => h && stakeValid(h.bet) && Array.isArray(h.cards) && h.cards.length >= 2 && h.cards.every(cardCode))) return false;
  if (r.phase !== 'reveal' && (!Number.isInteger(r.idx) || !r.hands[r.idx])) return false;
  const total = betFor(r.bets, 'pp') + betFor(r.bets, 'p213') + r.insuranceBet +
    r.hands.reduce((a, h) => a + h.bet, 0);
  return total === r.totalStaked && Number.isSafeInteger(r.insuranceBet) && r.insuranceBet >= 0 &&
    r.deck.length + r.bank.length + r.hands.reduce((s, h) => s + h.cards.length, 0) === 312;
}

export function createBlackjackController({ store, sfx, notify, getUnit, setBusyState, onUpdate }) {
  const { data, rand } = store;
  let bets = [], previous = [];
  let round = null;
  let root = null;
  let timer = null;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const salon = () => SALONS.find(s => s.id === data.salon) || SALONS[0];
  const active = () => !!round && round.phase !== 'finished';
  const suggestedStake = () => round ? round.totalStaked : sum(bets) + (betFor(bets, 'main') ? 0 : getUnit());
  const canSpend = (cost, total) => data.balance >= cost && total <= salon().maxBet;
  const canAdd = cost => canSpend(cost, round.totalStaked + cost);
  function checkAmount(amt) {
    if (amt > salon().maxBet) return notify(`Maximum de la table · ${fmt(salon().maxBet)} jetons`);
    if (amt > data.balance) return notify('Solde insuffisant.');
    return true;
  }

  function mount(host) {
    host.innerHTML = `
      <section id="bjTable" aria-label="Table de blackjack">
        <div class="bjShoe" aria-hidden="true"><span></span><span></span><span></span></div>
        <div class="bjFeltSeal" aria-hidden="true">
          <strong>ROYAL GOLD</strong>
          <span>BLACKJACK PAYE 3 POUR 2</span>
          <small>Le croupier s’arrête à 17 · Assurance paie 2 pour 1</small>
        </div>
        <div class="bjDiscard" aria-hidden="true"></div>
        <div id="bjDealer"></div>
        <div id="bjStatusMsg" role="status"></div>
        <div id="bjPlayer"></div>
        <div id="bjControls"></div>
      </section>`;
    root = host.querySelector('#bjTable');
    root.onclick = e => {
      const btn = e.target.closest('button');
      if (!btn || btn.disabled || timer !== null) return;
      if (btn.dataset.add) {
        if (round || !checkAmount(sum(bets) + getUnit())) return;
        bets.push({ key: btn.dataset.add, v: getUnit() });
        sfx('chip', bets.length);
        update();
      } else {
        const action = actions[btn.id];
        if (action) action();
      }
    };
    if (data.pendingBlackjack) {
      if (validRound(data.pendingBlackjack)) {
        round = data.pendingBlackjack;
        previous = round.bets;
        bets = [];
        notify('Ta main reprend là où tu l’as laissée.');
      } else {
        delete data.pendingBlackjack;
        store.save();
      }
    }
    if (round?.phase === 'reveal') reveal();
    else if (active()) advance();
    else update();
  }

  function update() {
    render();
    onUpdate();
  }

  function checkpoint() {
    data.pendingBlackjack = round;
    store.save();
  }

  function pause(ms, resume, animation) {
    timer = setTimeout(() => {
      timer = null;
      resume();
    }, reduced.matches ? 0 : ms);
    setBusyState(true);
    render(animation);
  }

  function cards(list, hideSecond = false, animation = '') {
    const n = list.length;
    return `<div class="bjCards" style="--count:${n}">${list.map((c, i) => {
      const hidden = c === null || (i === 1 && hideSecond);
      const alt = hidden ? 'Carte cachée' : `${RANKS[c % 13]} de ${suitsFr[Math.floor(c / 13)]}`;
      const tex = hidden ? getCardBackTexture(data.cosmetics.cardBack) : getCardFrontTexture(c);
      const effect = animation === 'deal' ? 'bjDeal' : animation === 'hit' && i === n - 1 ? 'bjTake'
        : animation === 'flip' && i === 1 ? 'bjTurn' : '';
      return `<img class="bjCard ${effect}" draggable="false" alt="${alt}" src="${tex}" style="--i:${i}">`;
    }).join('')}</div>`;
  }

  function sideResult() {
    const { bets, hands, bank } = round;
    const c1 = hands[0].cards[0], c2 = hands.length === 2 ? hands[1].cards[0] : hands[0].cards[1];
    const edge = 1 + .05 * store.relicRank('bjEdge');
    let win = 0;
    const results = [];
    for (const [k, match] of [['pp', evalPerfectPairs(c1, c2)], ['p213', eval21Plus3(c1, c2, bank[0])]]) {
      const amount = betFor(bets, k);
      if (match && amount) {
        const w = Math.ceil(amount * (match.mult * edge + 1));
        win += w;
        results.push(`${match.label} (+${fmt(w)})`);
      }
    }
    return { win, text: results.join(' · ') };
  }

  function render(animation = '') {
    if (!root) return;
    const focused = root.contains(document.activeElement) ? document.activeElement.id : '';
    const dealer = root.querySelector('#bjDealer');
    const status = root.querySelector('#bjStatusMsg');
    const player = root.querySelector('#bjPlayer');
    const controls = root.querySelector('#bjControls');
    const unit = getUnit();
    root.dataset.phase = round?.phase || 'betting';
    let buttons = '';
    if (!round) {
      const total = sum(bets);

      const spot = (key, label, title) => {
        const amt = betFor(bets, key);
        const id = key === 'main' ? 'bjDropChipBtn' : key === 'pp' ? 'bjPair' : 'bjPlus3';
        return `<button id="${id}" data-add="${key}" title="${title}" aria-label="${label}, ${fmt(amt)} jetons. Ajouter ${fmt(unit)}">
          <span class="bjCircle">${amt ? renderStackHTML(amt, data.cosmetics.chipSkin) : '+'}</span>
          <b>${label}</b>
          <small>${amt ? fmt(amt) : key === 'main' ? fmt(unit) + ' par défaut' : 'Facultatif'}</small>
        </button>`;
      };
      dealer.innerHTML = cards([null, null]);
      status.innerHTML = `<span class="bjDealerTag">Placez vos mises</span>`;
      player.innerHTML = `<div class="bjSpots">
          ${spot('pp', 'Paires', 'Tes deux cartes doivent avoir le même rang.')}
          ${spot('main', 'Mise principale', 'Ajoute un jeton à ta mise principale.')}
          ${spot('p213', '21 + 3', 'Tes deux cartes et celle du croupier forment une suite, une couleur ou un brelan.')}
        </div>`;
      if (total) {
        buttons = `<button id="bjUndo">Annuler</button>
          <button id="bjDblStage" ${canSpend(total * 2, total * 2) ? '' : 'disabled'}>Mise ×2</button>
          <button id="bjClrStage">Effacer</button>`;
      } else {
        buttons = previous.length
          ? `<button id="bjRepStage">Reprendre ma mise · ${fmt(sum(previous))}</button>`
          : '<span>Choisis un jeton puis distribue les cartes.</span>';
      }
    } else {
      const { phase, bank, hands, idx } = round;
      const hidden = phase === 'playing' || phase === 'insurance';
      const dealerScore = scoreHand(hidden ? bank.slice(0, 1) : bank);
      dealer.innerHTML = `<div class="bjScore">Croupier <b>${dealerScore}${hidden ? ' + ?' : ''}</b></div>
        ${cards(bank, hidden, animation === 'bank' ? 'hit' : animation === 'hit' ? '' : animation)}`;
      const side = sideResult();
      let msg;
      if (phase === 'finished') {
        const net = round.returned - round.totalStaked;
        msg = net === 0 ? 'Mise remboursée' : net > 0 ? `Gagné · +${fmt(net)}` : `Perdu · −${fmt(-net)}`;
        if (round.insuranceBet && bank.length === 2 && dealerScore === 21) buttons = '<span>Assurance gagnée</span>';
      } else if (phase === 'insurance') {
        const cost = Math.ceil(hands[0].bet / 2);
        msg = 'Le croupier a un as. Prendre une assurance ?';
        buttons = `<button id="bjInsNo">Continuer sans</button>
          <button id="bjInsYes" ${canAdd(cost) ? '' : 'disabled'}>Assurer · ${fmt(cost)}</button>`;
      } else if (phase === 'playing') {
        const h = hands[idx];
        msg = hands.length === 1 ? 'À toi de jouer' : `À toi de jouer · Main ${idx + 1}`;
        if (h.cards.length === 2) {
          if (canAdd(h.bet)) {
            buttons += `<button id="bjDbl3d" title="Double ta mise et tire une dernière carte">Doubler · ${fmt(h.bet)}</button>`;
            if (canSplit(h)) buttons += `<button id="bjSpl3d">Séparer · ${fmt(h.bet)}</button>`;
          }
          if (!h.split) buttons += `<button id="bjSur3d" title="Récupérer ${fmt(Math.ceil(h.bet / 2))} jetons">Abandonner · +${fmt(Math.ceil(h.bet / 2))}</button>`;
        }
      } else msg = 'Tour du croupier';
      if (timer !== null && animation === 'deal') msg = 'Distribution…';
      status.innerHTML = `<strong class="${phase === 'finished' ? (round.returned > round.totalStaked ? 'isWin' : round.returned < round.totalStaked ? 'isLoss' : 'isPush') : ''}">${msg}</strong>${side.win ? `<small class="sideWinTag">${side.text}</small>` : ''}`;
      player.innerHTML = hands.map((h, i) => {
        const sc = scoreHand(h.cards);
        const current = i === idx && phase === 'playing';
        const outcomeCls = phase === 'finished'
          ? (h.tag === 'Blackjack' ? 'bjBlack' : h.tag === 'Gagné' ? 'bjWin' : h.tag === 'Égalité' ? 'bjPush' : 'bjLose')
          : '';
        return `<div class="bjHand ${current ? 'bjActive' : ''} ${outcomeCls}">
          ${cards(h.cards, false, animation === 'deal' ? 'deal' : animation === 'split' || (animation === 'hit' && i === idx) ? 'hit' : '')}
          <div class="bjScore ${sc > 21 ? 'bjBust' : ''}">${hands.length === 1 ? 'Toi' : 'Main ' + (i + 1)} <b>${sc}</b>
            ${phase === 'finished' ? `<span class="bjTag">${h.tag}</span>` : h.doubled ? '<span class="bjTag">×2</span>' : ''}</div>
          <div class="bjHandStake">${renderStackHTML(h.bet, data.cosmetics.chipSkin, { compact: true })}</div>
        </div>`;
      }).join('');
    }
    controls.innerHTML = timer === null ? buttons : '';
    if (focused) root.querySelector('#' + focused)?.focus({ preventScroll: true });
  }

  function deal() {
    if (round || !checkAmount(suggestedStake())) return;
    const added = betFor(bets, 'main') ? 0 : getUnit();
    const main = betFor(bets, 'main') + added;
    if (main < salon().minBet) return notify(`Mise principale minimale · ${fmt(salon().minBet)} jetons`);
    if (added) bets.push({ key: 'main', v: added });
    const deck = Array.from({ length: 312 }, (_, i) => i % 52);
    for (let i = deck.length - 1; i > 0; i--) {
      const j = rand(i + 1);
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    const p1 = deck.pop(), d1 = deck.pop(), p2 = deck.pop(), d2 = deck.pop();
    round = {
      bets, deck, bank: [d1, d2], hands: [{ cards: [p1, p2], bet: main }],
      totalStaked: sum(bets), insuranceBet: 0, idx: 0,
      phase: d1 % 13 === 0 ? 'insurance' : 'playing'
    };
    previous = bets;
    bets = [];
    data.balance -= round.totalStaked;
    checkpoint();
    sfx('card');
    pause(560, advance, 'deal');
  }

  function canSplit(h) {
    return h.cards.length === 2 && !h.split && h.cards[0] % 13 === h.cards[1] % 13;
  }

  function insurance(take) {
    if (round?.phase !== 'insurance' || timer !== null) return;
    if (take) {
      const cost = Math.ceil(round.hands[0].bet / 2);
      if (!canAdd(cost)) return notify('Cette assurance dépasse le solde ou le plafond de la table.');
      data.balance -= cost;
      round.totalStaked += cost;
      round.insuranceBet = cost;
      sfx('chip', 2);
    }
    round.phase = 'playing';
    advance();
  }

  function play(action) {
    if (timer !== null || round?.phase !== 'playing') return;
    const h = round.hands[round.idx];
    if (action === 'stand') {
      h.stood = true;
      return advance();
    }
    if (action === 'surrender') {
      if (h.split || h.cards.length !== 2) return;
      h.surrendered = true;
      sfx('unbet');
      return advance();
    }
    if (action === 'split' || action === 'double') {
      if (h.cards.length !== 2 || !canAdd(h.bet) || (action === 'split' && !canSplit(h))) return;
      data.balance -= h.bet;
      round.totalStaked += h.bet;
      if (action === 'split') {
        const second = h.cards.pop();
        h.split = true;
        h.cards.push(round.deck.pop());
        round.hands.push({ cards: [second, round.deck.pop()], split: true, bet: h.bet });
      } else {
        h.bet *= 2;
        h.doubled = true;
      }
    }
    if (action !== 'split') h.cards.push(round.deck.pop());
    checkpoint();
    sfx('card');
    pause(300, advance, action === 'split' ? 'split' : 'hit');
  }

  // Les actions sont validées et sauvegardées avant toute animation. Après un
  // rechargement, on reprend à partir des mêmes cartes sans redébiter la mise.
  function advance() {
    if (round.phase === 'playing') {
      while (round.idx < round.hands.length) {
        const h = round.hands[round.idx];
        if (h.surrendered || h.doubled || h.stood || (h.split && h.cards[0] % 13 === 0) || scoreHand(h.cards) >= 21) {
          round.idx++;
        } else break;
      }
      if (round.idx === round.hands.length || scoreHand(round.bank) === 21) {
        round.phase = 'reveal';
        checkpoint();
        sfx('flip');
        return pause(360, reveal, 'flip');
      }
    }
    checkpoint();
    setBusyState(false);
    update();
  }

  function reveal() {
    const need = round.hands.some(h => !h.surrendered && !natural(h) && scoreHand(h.cards) <= 21);
    if (need && scoreHand(round.bank) < 17) {
      round.bank.push(round.deck.pop());
      checkpoint();
      sfx('card');
      return pause(380, reveal, 'bank');
    }
    const dealer = scoreHand(round.bank);
    const bj = round.bank.length === 2 && dealer === 21;
    const side = sideResult();
    const wager = round.totalStaked;
    let returned = side.win;
    const outcomes = [];
    if (bj && round.insuranceBet) {
      returned += round.insuranceBet * 3;
      outcomes.push('Assurance gagnée');
    }
    for (const h of round.hands) {
      const sc = scoreHand(h.cards);
      let amount = 0;
      if (h.surrendered) {
        amount = Math.ceil(h.bet / 2);
        h.tag = 'Abandon';
      } else if (sc > 21) h.tag = 'Dépassé';
      else if (natural(h) && !bj) {
        amount = Math.ceil(h.bet * 2.5);
        h.tag = 'Blackjack';
      } else if (bj && !natural(h)) h.tag = 'Perdu';
      else if (dealer > 21 || sc > dealer) {
        amount = h.bet * 2;
        h.tag = 'Gagné';
      } else if (sc === dealer) {
        amount = h.bet;
        h.tag = 'Égalité';
      } else h.tag = 'Perdu';
      returned += amount;
      outcomes.push(`${h.tag} (${sc})`);
    }
    if (side.win) outcomes.push(side.text);
    round.phase = 'finished';
    round.returned = returned;
    delete data.pendingBlackjack;
    store.recordRound({ game: 'blackjack', bet: wager, win: returned, result: outcomes.join(' · ') });
    const gotNat = round.hands.some(natural);
    if (gotNat) store.unlockAchievement('bj_nat');
    sfx(returned > wager ? 'win' : returned === wager ? 'draw' : 'lose');
    setBusyState(false);
    update();
    if (returned >= wager * 2.4 && returned >= 10000) celebrateWin({
      amount: returned, mult: returned / wager, title: gotNat ? 'Blackjack' : 'Victoire au blackjack',
      subtitle: outcomes.join(' · '), sfx
    });
  }

  const actions = {
    bjInsNo: () => insurance(false),
    bjInsYes: () => insurance(true),
    bjDbl3d: () => play('double'),
    bjSpl3d: () => play('split'),
    bjSur3d: () => play('surrender'),
    bjClrStage() { bets = []; sfx('sweep'); update(); },
    bjUndo() { bets.pop(); sfx('unbet'); update(); },
    bjDblStage() {
      if (!checkAmount(sum(bets) * 2)) return;
      bets = bets.map(b => ({ ...b, v: b.v * 2 }));
      sfx('chip', 4);
      update();
    },
    bjRepStage() {
      if (!checkAmount(sum(previous))) return;
      bets = previous.slice();
      sfx('chip', 3);
      update();
    }
  };

  return {
    mount, render,
    stop() {
      if (active()) return;
      root = null;
      round = null;
      bets = [];
    },
    inActiveHand: active,
    isFinishedScreen: () => round?.phase === 'finished',
    isWaitingInsurance: () => round?.phase === 'insurance',
    stake: () => round ? round.totalStaked : sum(bets),
    suggestedStake,
    primaryAction() {
      if (timer !== null) return;
      if (!round) return deal();
      if (round.phase === 'finished') {
        round = null;
        bets = [];
        return update();
      }
      return play('hit');
    },
    secondaryAction: () => play('stand')
  };
}
