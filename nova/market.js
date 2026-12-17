import { LUXURY_ASSETS, fmt } from './state.js?v=rg10';
import { createVipGamesView } from './vipgames.js?v=rg10';

const defFor = id => LUXURY_ASSETS.find(a => a.id === id);
const redeemCost = item => Math.round(item.pawnDebt * 1.15);
const loanValue = price => Math.round(price * .6);
const minBid = price => Math.round(price * .55);
const pct = n => `${n > 0 ? '+' : ''}${n.toLocaleString('fr-FR', {maximumFractionDigits: 1})} %`;

const MOTIFS = {
  watch_chrono: 'M8 6l1-4h6l1 4M8 18l1 4h6l1-4 M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M12 8v4l3 2M19 11h2v2h-2',
  gold_bar: 'M9 5h6l2 6H7L9 5ZM4 13h6l2 6H2l2-6ZM14 13h6l2 6H12l2-6Z',
  tourbillon: 'M21 13a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v6l4-2M10 2h4M12 2v2M4 5l2 2M18 7l2-2',
  gt_car: 'M2 17v-6l3-1 3-5h8l3 5 3 1v6ZM5 10h14M5 13h3M16 13h3M5 17v2M19 17v2',
  masterpiece: 'M3 3h18v18H3z M6 6h12v12H6z M6 15l4-4 3 3 2-2 3 3M14 9h.1',
  diamond_raw: 'M6 4h12l4 6-10 11L2 10zM2 10h20M12 21 8 10l3-6M12 21l4-11-3-6',
  penthouse: 'M2 21h20M4 21V8h6v13M10 21V3h9v18M13 7h3M13 11h3M13 15h3M7 12v1M7 16v1',
  superyacht: 'M2 12h20l-5 6H6ZM5 12V8h8l4 4M8 8V5h3l2 3M9 5V2M3 21h18',
  private_jet: 'M12 2c1 0 2 2 2 4v3l8 5v2l-8-2v4l2 2v2l-4-1-4 1v-2l2-2v-4l-8 2v-2l8-5V6c0-2 1-4 2-4Z',
  private_island: 'M3 21h18M5 18c4-3 10-3 14 0M11 16c2-3 2-6 1-9M12 7c1-5 6-5 8-2-4-1-6 0-8 2-1-5-6-5-8-2 3-1 6 0 8 2ZM12 7c4-1 7 2 6 5-2-3-4-4-6-5-4-1-7 2-6 5 2-3 4-4 6-5Z'
};

function assetHead(def, caption) {
  return `<div class="acHead">
    <svg class="assetMark" viewBox="0 0 24 24" aria-hidden="true"><path d="${MOTIFS[def.id]}"/></svg>
    <div><small>${caption}</small><h3>${def.name}</h3></div>
  </div>`;
}

export function createMarketController({store, sfx, notify, modal, onUpdate}) {
  const {data, save, rand} = store;
  const vipGames = createVipGamesView({store, sfx, notify, onUpdate});
  let hostEl, refreshTimer;
  let tab = 'market';
  let lastBalance, lastSlot;
  const dialog = () => document.getElementById('modal');
  const lockSeconds = id => Math.max(0, Math.ceil(((data.marketLockouts[id] || 0) - Date.now()) / 1000));

  function mount(host, route = 'market') {
    stop();
    hostEl = host;
    tab = route === 'arcade' ? 'arcade' : 'market';
    render();
    refreshTimer = setInterval(refresh, 1000);
  }

  function stop() {
    clearInterval(refreshTimer);
    vipGames.stop();
    hostEl = null;
  }

  function refresh() {
    if (!hostEl || document.hidden || dialog()?.open || hostEl.querySelector('.vipCab')) return;
    if (lastBalance !== data.balance || (tab !== 'arcade' && lastSlot !== Math.floor(Date.now() / 180000))) {
      return render();
    }
    hostEl.querySelectorAll('[data-lock]').forEach(button => {
      const remaining = lockSeconds(button.dataset.negBuy);
      button.textContent = remaining ? `Attendre ${remaining} s` : 'Négocier';
      if (!remaining) {
        button.disabled = data.balance < minBid(store.assetMarketPrice(button.dataset.negBuy));
        delete button.dataset.lock;
      }
    });
  }

  function marketCard(a) {
    const price = store.assetMarketPrice(a.id);
    const trend = store.assetTrendPct(a.id);
    const lock = lockSeconds(a.id);
    const count = data.assets.filter(x => x.id === a.id).length;
    return `<article class="assetCard">
      ${assetHead(a, count ? `${a.cat} · ${count} en stock` : a.cat)}
      <div class="acMetrics">
        <div><small>Prix en jetons</small><strong class="goldTxt">${fmt(price)}</strong></div>
        <div><small>Écart au prix initial</small><strong class="${trend >= 0 ? 'green' : 'dangerTxt'}">${pct(trend)}</strong></div>
        <div><small>Par minute</small><strong>+${fmt(a.yieldPerMin)}</strong></div>
      </div>
      <div class="acActions">
        <button data-buy-direct="${a.id}" data-price="${price}" class="qBtn gold" ${data.balance < price ? 'disabled' : ''}>Acheter</button>
        <button data-neg-buy="${a.id}" class="qBtn" ${lock ? 'disabled data-lock' : data.balance < minBid(price) ? 'disabled' : ''}>${lock ? `Attendre ${lock} s` : 'Négocier'}</button>
      </div>
    </article>`;
  }

  function ownedCard(item, index) {
    const def = defFor(item.id);
    if (!def) return '';
    const price = store.assetMarketPrice(item.id);
    const gain = price - item.paidPrice;
    const cost = redeemCost(item);
    return `<article class="assetCard owned ${cost ? 'pawned' : ''}">
      ${assetHead(def, cost ? 'En gage · Revenus suspendus' : `${def.cat} · Acheté ${fmt(item.paidPrice)}`)}
      <div class="acMetrics">
        <div><small>Valeur</small><strong class="goldTxt">${fmt(price)}</strong></div>
        <div><small>Évolution</small><strong class="${gain >= 0 ? 'green' : 'dangerTxt'}">${item.paidPrice ? pct(gain / item.paidPrice * 100) : '—'}</strong></div>
        <div><small>${cost ? 'Rachat' : 'Par minute'}</small><strong>${cost ? fmt(cost) : '+' + fmt(def.yieldPerMin)}</strong></div>
      </div>
      <div class="acActions">
        ${cost ? `
          <button data-redeem="${index}" class="qBtn gold" ${data.balance < cost ? 'disabled' : ''}>Racheter</button>
          <button data-forfeit="${index}" class="qBtn">Abandonner</button>
        ` : `
          <button data-neg-sell="${index}" class="qBtn gold">Vendre</button>
          <button data-pawn="${index}" class="qBtn">Mettre en gage</button>
        `}
      </div>
    </article>`;
  }

  function render() {
    if (!hostEl) return;
    lastBalance = data.balance;
    lastSlot = Math.floor(Date.now() / 180000);
    if (tab === 'arcade') {
      hostEl.innerHTML = '<div class="marketArena"><div id="marketArcadeHost"></div></div>';
      vipGames.mount(hostEl.querySelector('#marketArcadeHost'));
      return;
    }

    const totalYield = data.assets.reduce((s, item) => s + (item.pawnDebt ? 0 : defFor(item.id)?.yieldPerMin || 0), 0);
    const held = tab === 'portfolio';
    const minMarketOffer = minBid(store.assetMarketPrice(LUXURY_ASSETS[0].id));
    hostEl.innerHTML = `
      <div class="marketArena">
        <div class="marketTopBar">
          <div class="marketTabs" role="group" aria-label="Marché">
            <button data-mtab="market" aria-pressed="${!held}" class="${!held ? 'on' : ''}">Marché</button>
            <button data-mtab="portfolio" aria-pressed="${held}" class="${held ? 'on' : ''}">Mes biens (${data.assets.length})</button>
          </div>
          <a class="toArcade" href="#arcade">Jeux VIP →</a>
        </div>
        ${held && data.assets.length ? `
          <div class="marketStats">
            <span>Valeur nette <strong class="goldTxt">${fmt(store.assetsNetValue())} jetons</strong></span>
            <span>Revenus <strong>+${fmt(totalYield)} / min</strong></span>
          </div>` : ''}
        ${!held ? `<p class="marketHint">${data.balance < minMarketOffer
          ? `Les offres commencent à ${fmt(minMarketOffer)} jetons. Les prix changent toutes les 3 minutes.`
          : 'Les prix changent toutes les 3 minutes. Récupère tes revenus dans Mes jetons.'}</p>` : ''}
        ${held && !data.assets.length ? `
          <div class="emptyPortfolio">
            <h3>Tu ne possèdes encore aucun bien.</h3>
            <button class="primary" data-mtab="market" id="goMarketBtn">Voir le marché</button>
          </div>
        ` : `<div class="marketGrid">${held ? data.assets.map(ownedCard).join('') : LUXURY_ASSETS.map(marketCard).join('')}</div>`}
      </div>`;

    hostEl.querySelectorAll('[data-mtab]').forEach(b => {
      b.onclick = () => { tab = b.dataset.mtab; sfx('chip'); render(); };
    });
    hostEl.querySelectorAll('[data-buy-direct]').forEach(b => {
      b.onclick = () => {
        if (!b.isConnected) return;
        const id = b.dataset.buyDirect;
        if (+b.dataset.price === store.assetMarketPrice(id)) return buy(id, +b.dataset.price);
        render();
        notify('Le prix vient de changer. Vérifie le nouveau montant.');
      };
    });
    hostEl.querySelectorAll('[data-neg-buy]').forEach(b => {
      b.onclick = () => negotiate(b.dataset.negBuy);
    });
    hostEl.querySelectorAll('[data-neg-sell],[data-pawn],[data-redeem],[data-forfeit]').forEach(b => {
      const action = Object.keys(b.dataset)[0];
      const item = data.assets[Number(b.dataset[action])];
      b.onclick = () => {
        if (!b.isConnected || !data.assets.includes(item)) return;
        if (action === 'negSell') return negotiate(item.id, item);
        if (action === 'redeem') return redeem(item);
        confirmPledge(item, action === 'forfeit');
      };
    });
  }

  function finish(msg, sound = 'cashout') {
    save();
    if (dialog()?.open) dialog().close();
    sfx(sound);
    notify(msg);
    render();
    onUpdate();
  }

  function buy(id, price) {
    if (data.balance < price || price <= 0 || !Number.isSafeInteger(price)) return notify('Solde insuffisant.');
    data.balance -= price;
    const uid = 'as_' + Date.now().toString(36) + '_' + rand(99999);
    data.assets.unshift({uid, id, paidPrice: price, boughtAt: Date.now(), pawnDebt: 0});
    store.unlockAchievement('market_buy');
    store.addXp(Math.max(10, Math.round(Math.sqrt(price) * 1.4)));
    finish(`${defFor(id).name} acheté pour ${fmt(price)} jetons.`);
  }

  function sell(item, price) {
    const index = data.assets.indexOf(item);
    if (index < 0 || item.pawnDebt || price <= 0 || !Number.isSafeInteger(price)) return;
    data.assets.splice(index, 1);
    data.balance += price;
    store.checkWealthAchievements();
    finish(`Vente conclue pour ${fmt(price)} jetons.`);
  }

  // La cote de départ reste valable le temps du dialogue.
  function negotiate(id, item = null) {
    const selling = Boolean(item);
    const def = defFor(id);
    if (!def || item?.pawnDebt || (!selling && lockSeconds(id))) return;
    const price = store.assetMarketPrice(id);
    const limit = Math.round(price * (selling ? 1.08 + rand(16) / 100 : .76 + rand(9) / 100));
    let quote = selling ? Math.round(price * .94) : price;
    let patience = 100;
    let settled = false;

    function agree(amount) {
      if (settled || !dialog()?.open) return;
      settled = true;
      if (selling) sell(item, amount);
      else buy(id, amount);
    }

    function draw() {
      const min = selling ? quote : minBid(price);
      const max = selling ? Math.round(price * 1.6) : Math.min(quote, data.balance);
      const suggestion = Math.min(max, Math.max(min, Math.round(selling ? price * 1.12 : quote * .86)));
      modal(`${selling ? 'Vendre' : 'Négocier'} · ${def.name}`, `
        <div class="negHeader">
          <div><small>${selling ? 'Prix du marché' : 'Solde'}</small><strong>${fmt(selling ? price : data.balance)}</strong></div>
          <div><small>${selling ? 'Offre reçue' : 'Prix demandé'}</small><strong class="goldTxt">${fmt(quote)}</strong></div>
        </div>
        <form id="negForm" novalidate>
          <label class="fieldlabel" for="${selling ? 'sellAskInp' : 'negOfferInp'}">${selling ? 'Ton prix' : 'Ton offre'} en jetons</label>
          <div class="negInputRow">
            <input id="${selling ? 'sellAskInp' : 'negOfferInp'}" required type="number" inputmode="numeric" min="${min}" max="${max}" step="1" value="${suggestion}" aria-describedby="negHelp">
            <button class="primary" id="${selling ? 'askPriceBtn' : 'sendOfferBtn'}">Proposer</button>
          </div>
          <p id="negHelp" role="status">${patience < 100 ? 'Offre refusée. ' : ''}Entre ${fmt(min)} et ${fmt(max)} jetons.</p>
        </form>
        <button class="qBtn fullW" id="${selling ? 'acceptBuyerBtn' : 'acceptAskBtn'}" ${!selling && data.balance < quote ? 'disabled' : ''}>
          ${selling ? 'Vendre' : 'Acheter'} pour ${fmt(quote)} jetons
        </button>
        <p class="negPatience">Patience ${selling ? 'de l’acheteur' : 'du vendeur'} · ${patience} %</p>
        <div class="negPatienceBar"><i style="width:${patience}%;background:var(--gold)"></i></div>`);

      const form = dialog().querySelector('#negForm');
      const input = form.querySelector('input');
      dialog().querySelector(selling ? '#acceptBuyerBtn' : '#acceptAskBtn').onclick = () => agree(quote);
      form.onsubmit = e => {
        e.preventDefault();
        if (settled || !form.isConnected) return;
        const amount = input.valueAsNumber;
        if (!Number.isSafeInteger(amount) || amount < min || amount > max || (!selling && amount > data.balance)) {
          form.querySelector('#negHelp').textContent = `Saisis un montant entier entre ${fmt(min)} et ${fmt(max)}.`;
          input.setAttribute('aria-invalid', 'true');
          input.focus();
          return;
        }
        if (selling ? amount <= limit : amount >= limit) return agree(amount);
        const gap = Math.abs(limit - amount) / limit;
        patience = Math.max(0, patience - (selling ? (gap > .2 ? 45 : 26) : (gap > .25 ? 45 : gap > .12 ? 28 : 18)));
        if (!patience) {
          settled = true;
          if (!selling) data.marketLockouts[id] = Date.now() + 90000;
          return finish(selling ? 'L’acheteur a refusé la vente.' : 'Nouvelle négociation possible dans 90 secondes.', 'lose');
        }
        quote = Math.round((quote + limit) / 2);
        sfx('chip');
        draw();
      };
    }
    draw();
  }

  function confirmPledge(item, abandon) {
    const loan = loanValue(store.assetMarketPrice(item.id));
    if (abandon !== Boolean(item.pawnDebt)) return;
    modal(defFor(item.id).name, `
      <p>${abandon ? 'Si tu abandonnes ce bien, tu ne pourras plus le récupérer.' :
        `Tu reçois ${fmt(loan)} jetons et les revenus du bien sont suspendus. Son rachat coûte ${fmt(Math.round(loan * 1.15))} jetons, frais de 15 % compris.`}</p>
      <button id="confirmPledge" class="primary">${abandon ? 'Abandonner définitivement' : 'Mettre en gage'}</button>`);
    dialog().querySelector('#confirmPledge').onclick = () => {
      if (!dialog().open || !data.assets.includes(item) || abandon !== Boolean(item.pawnDebt)) return;
      if (abandon) {
        data.assets.splice(data.assets.indexOf(item), 1);
        return finish('Bien cédé au prêteur.', 'unbet');
      }
      item.pawnDebt = loan;
      data.balance += loan;
      finish(`Bien mis en gage. +${fmt(loan)} jetons.`);
    };
  }

  function redeem(item) {
    const cost = redeemCost(item);
    if (!cost || cost > data.balance) return;
    data.balance -= cost;
    item.pawnDebt = 0;
    finish('Bien récupéré. Les revenus ont repris.', 'relic');
  }

  return {mount, render, stop};
}
