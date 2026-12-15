// LE ROYAL GOLD — Patrimoine & Négoce de Luxe :
// Achat de biens prestigieux (3 500 à 28 000 000 🪙), Bourse dynamique, Vraie Négociation Acheteur/Vendeur, Prêt sur Gage & Jeux VIP
import { LUXURY_ASSETS, VIP_GAMES, fmt, fmtShort } from './state.js?v=rg7';
import { createVipGamesView } from './vipgames.js?v=rg7';

export function createMarketController({ store, sfx, notify, modal, onUpdate }) {
  const { data, save, rand } = store;
  let hostEl = null;
  let tab = 'market'; // 'market' | 'portfolio' | 'arcade'
  const vipGames = createVipGamesView({ store, sfx, notify, onUpdate });

  function isLockedOut(assetId) {
    const until = data.marketLockouts[assetId] || 0;
    return Date.now() < until ? Math.ceil((until - Date.now()) / 1000) : 0;
  }

  function mount(host) {
    hostEl = host;
    render();
  }

  function render() {
    if (!hostEl) return;
    const netVal = store.assetsNetValue();
    const totalYield = data.assets.reduce((s, item) => {
      if (item.pawnDebt) return s;
      const def = LUXURY_ASSETS.find(a => a.id === item.id);
      return s + (def ? def.yieldPerMin : 0);
    }, 0);

    hostEl.innerHTML = `
      <div class="marketArena">
        <div class="marketTopBar">
          <div class="marketStats">
            <div class="mStatBox">
              <small>Patrimoine Net Estimé</small>
              <strong class="goldTxt">${fmt(netVal)} 🪙</strong>
            </div>
            <div class="mStatBox">
              <small>Biens Détenus</small>
              <strong>${data.assets.length}</strong>
            </div>
            <div class="mStatBox">
              <small>Dividendes Passifs</small>
              <strong class="green">+${fmt(totalYield)} / min</strong>
            </div>
          </div>
          <div class="marketTabs">
            <button data-mtab="market" class="${tab === 'market' ? 'on' : ''}">🏛️ Enchères & Marché</button>
            <button data-mtab="portfolio" class="${tab === 'portfolio' ? 'on' : ''}">💼 Patrimoine (${data.assets.length})</button>
            <button data-mtab="arcade" class="${tab === 'arcade' ? 'on' : ''}">🕹️ Jeux VIP (${data.unlockedGames.length}/${VIP_GAMES.length})</button>
          </div>
        </div>

        ${tab === 'arcade' ? '<div id="marketArcadeHost"></div>' : tab === 'market' ? `
          <div class="marketGrid">
            ${LUXURY_ASSETS.map(a => {
              const cur = store.assetMarketPrice(a.id);
              const trend = store.assetTrendPct(a.id);
              const lockSec = isLockedOut(a.id);
              const ownedCount = data.assets.filter(x => x.id === a.id).length;
              return `
                <div class="assetCard ${ownedCount ? 'owned' : ''}">
                  <div class="acHead">
                    <span class="acIcon">${a.icon}</span>
                    <div>
                      <small>${a.cat}${ownedCount ? ` · <b>Possédé ×${ownedCount}</b>` : ''}</small>
                      <h3>${a.name}</h3>
                    </div>
                  </div>
                  <p>${a.desc}</p>
                  <div class="acMetrics">
                    <div>
                      <small>Cote actuelle</small>
                      <strong class="goldTxt">${fmt(cur)} 🪙</strong>
                    </div>
                    <div>
                      <small>Tendance</small>
                      <strong class="${trend >= 0 ? 'green' : 'dangerTxt'}">${trend >= 0 ? '▲ +' : '▼ '}${trend.toFixed(1)}%</strong>
                    </div>
                    <div>
                      <small>Revenu passif</small>
                      <strong>+${fmt(a.yieldPerMin)}/min</strong>
                    </div>
                  </div>
                  <div class="acActions">
                    <button data-buy-direct="${a.id}" class="qBtn" ${data.balance < cur ? 'disabled' : ''}>Acheter direct</button>
                    <button data-neg-buy="${a.id}" class="qBtn gold" ${lockSec > 0 ? 'disabled' : ''}>
                      ${lockSec > 0 ? `Vendeur vexé (${lockSec}s)` : '🤝 Négocier'}
                    </button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : `
          ${data.assets.length === 0 ? `
            <div class="emptyPortfolio">
              <span>🏛️</span>
              <h3>Aucun bien de luxe dans votre patrimoine</h3>
              <p>Gagnez des jetons aux tables du Royal Gold, négociez votre premier bien sur le marché et encaissez des dividendes passifs ou spéculez à la revente !</p>
              <button class="primary" id="goMarketBtn">Explorer le Marché</button>
            </div>
          ` : `
            <div class="marketGrid">
              ${data.assets.map(item => {
                const def = LUXURY_ASSETS.find(a => a.id === item.id);
                if (!def) return '';
                const cur = store.assetMarketPrice(item.id);
                const diff = cur - item.paidPrice;
                const pct = item.paidPrice > 0 ? (diff / item.paidPrice) * 100 : 0;
                const pawnLoan = Math.round(cur * 0.60);
                const redeemCost = item.pawnDebt ? Math.round(item.pawnDebt * 1.15) : 0;
                return `
                  <div class="assetCard owned ${item.pawnDebt ? 'pawned' : ''}">
                    <div class="acHead">
                      <span class="acIcon">${def.icon}</span>
                      <div>
                        <small>${def.cat} · Payé ${fmtShort(item.paidPrice)} 🪙</small>
                        <h3>${def.name}</h3>
                      </div>
                    </div>
                    <div class="acMetrics">
                      <div><small>Valeur marché</small><strong class="goldTxt">${fmt(cur)} 🪙</strong></div>
                      <div><small>Plus-value</small><strong class="${diff >= 0 ? 'green' : 'dangerTxt'}">${diff >= 0 ? '+' : ''}${pct.toFixed(1)}%</strong></div>
                      <div><small>Statut</small><strong>${item.pawnDebt ? `🔒 Gagée (${fmtShort(redeemCost)})` : `✓ +${fmt(def.yieldPerMin)}/min`}</strong></div>
                    </div>
                    <div class="acActions">
                      ${item.pawnDebt ? `
                        <button data-redeem="${item.uid}" class="qBtn gold" ${data.balance < redeemCost ? 'disabled' : ''}>Racheter (${fmt(redeemCost)} 🪙)</button>
                        <button data-forfeit="${item.uid}" class="qBtn">Abandonner</button>
                      ` : `
                        <button data-neg-sell="${item.uid}" class="qBtn gold">🤝 Négocier la vente</button>
                        <button data-pawn="${item.uid}" class="qBtn" title="Recevez 60 % en jetons tout de suite · Coût de rachat +15 %">🏦 Gager (+${fmtShort(pawnLoan)})</button>
                      `}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        `}
      </div>
    `;

    if (tab !== 'arcade') vipGames.stop();
    const arcadeHost = document.getElementById('marketArcadeHost');
    if (tab === 'arcade' && arcadeHost) vipGames.mount(arcadeHost);

    hostEl.querySelectorAll('[data-mtab]').forEach(b => {
      b.onclick = () => { tab = b.dataset.mtab; sfx('chip'); render(); };
    });
    const goBtn = document.getElementById('goMarketBtn');
    if (goBtn) goBtn.onclick = () => { tab = 'market'; sfx('chip'); render(); };

    hostEl.querySelectorAll('[data-buy-direct]').forEach(b => {
      b.onclick = () => buyDirect(b.dataset.buyDirect);
    });
    hostEl.querySelectorAll('[data-neg-buy]').forEach(b => {
      b.onclick = () => openNegotiateBuy(b.dataset.negBuy);
    });
    hostEl.querySelectorAll('[data-neg-sell]').forEach(b => {
      b.onclick = () => openNegotiateSell(b.dataset.negSell);
    });
    hostEl.querySelectorAll('[data-pawn]').forEach(b => {
      b.onclick = () => pawnAsset(b.dataset.pawn);
    });
    hostEl.querySelectorAll('[data-redeem]').forEach(b => {
      b.onclick = () => redeemAsset(b.dataset.redeem);
    });
    hostEl.querySelectorAll('[data-forfeit]').forEach(b => {
      b.onclick = () => forfeitAsset(b.dataset.forfeit);
    });
  }

  function addOwnedAsset(assetId, paidPrice) {
    const uid = 'as_' + Date.now().toString(36) + '_' + rand(99999);
    data.assets.unshift({ uid, id: assetId, paidPrice, boughtAt: Date.now(), pawnDebt: 0 });
    store.unlockAchievement('market_buy');
    store.addXp(Math.max(10, Math.round(Math.sqrt(paidPrice) * 1.4)));
    store.checkWealthAchievements();
    save();
  }

  function buyDirect(assetId) {
    const def = LUXURY_ASSETS.find(a => a.id === assetId);
    if (!def) return;
    const price = store.assetMarketPrice(assetId);
    if (data.balance < price) return notify('Solde insuffisant.');
    data.balance -= price;
    addOwnedAsset(assetId, price);
    sfx('cashout');
    notify(`Acquisition confirmée : ${def.name} pour ${fmt(price)} jetons !`);
    render();
    onUpdate();
  }

  // Vraie Négociation Interactive avec un Vendeur (Patience, contre-offres & risque de rupture !)
  function openNegotiateBuy(assetId) {
    const def = LUXURY_ASSETS.find(a => a.id === assetId);
    if (!def) return;
    const market = store.assetMarketPrice(assetId);
    let ask = market;
    let floor = Math.round(market * (0.76 + (rand(9) / 100))); // Prix plancher secret du vendeur (76 % – 84 %)
    let patience = 100;
    let dialogue = `« Ce ${def.name} vaut ${fmt(market)} jetons sur le marché. Faites-moi une offre sérieuse. »`;
    let roundNum = 0;

    function drawNeg() {
      const minOffer = Math.round(market * 0.55);
      const defaultOffer = Math.round(ask * 0.86);
      modal(`Négociation — ${def.icon} ${def.name}`, `
        <div class="negHeader">
          <div><small>Prix demandé</small><strong class="goldTxt">${fmt(ask)} 🪙</strong></div>
          <div><small>Votre solde</small><strong>${fmt(data.balance)} 🪙</strong></div>
          <div><small>Patience du vendeur</small><strong class="${patience <= 35 ? 'dangerTxt' : 'green'}">${patience} %</strong></div>
        </div>
        <div class="negPatienceBar"><i style="width:${patience}%;background:${patience > 50 ? '#4ce6a8' : patience > 25 ? '#ebc472' : '#f03e57'}"></i></div>
        <div class="negBubble">${dialogue}</div>
        <div class="negQuickRow">
          ${[0.75, 0.82, 0.88, 0.94].map(r => {
            const v = Math.round(ask * r);
            return `<button class="qBtn" data-qoffer="${v}">-${Math.round((1 - r) * 100)}% (${fmtShort(v)})</button>`;
          }).join('')}
        </div>
        <div class="negInputRow">
          <input type="number" id="negOfferInp" min="${minOffer}" max="${ask}" value="${defaultOffer}" step="${Math.max(10, Math.round(market / 100))}">
          <button class="primary" id="sendOfferBtn">Proposer cette offre</button>
        </div>
        <button class="qBtn fullW" id="acceptAskBtn" ${data.balance < ask ? 'disabled' : ''}>Accepter immédiatement à ${fmt(ask)} 🪙</button>
      `);

      document.querySelectorAll('[data-qoffer]').forEach(b => {
        b.onclick = () => {
          document.getElementById('negOfferInp').value = b.dataset.qoffer;
          sfx('chip');
        };
      });

      document.getElementById('acceptAskBtn').onclick = () => {
        if (data.balance < ask) return notify('Solde insuffisant.');
        data.balance -= ask;
        addOwnedAsset(assetId, ask);
        if (ask < market) store.unlockAchievement('market_neg');
        sfx('cashout');
        document.getElementById('modal').close();
        notify(`Accord conclu à ${fmt(ask)} jetons (économie : ${fmt(Math.max(0, market - ask))}) !`);
        render();
        onUpdate();
      };

      document.getElementById('sendOfferBtn').onclick = () => {
        const offer = Math.floor(Number(document.getElementById('negOfferInp').value) || 0);
        if (offer <= 0) return;
        if (offer > data.balance) return notify('Vous ne pouvez pas proposer plus que votre solde disponible.');
        roundNum++;

        if (offer >= floor) {
          // Affaire conclue au prix proposé par le joueur !
          data.balance -= offer;
          addOwnedAsset(assetId, offer);
          store.unlockAchievement('market_neg');
          sfx('cashout');
          document.getElementById('modal').close();
          notify(`🤝 Négociation réussie ! Acquis pour ${fmt(offer)} jetons (-${Math.round(((market - offer) / market) * 100)} %).`);
          render();
          onUpdate();
          return;
        }

        // L'offre est trop basse -> le vendeur perd de la patience et fait éventuellement une contre-offre
        const gapRatio = (floor - offer) / floor;
        const drop = gapRatio > 0.25 ? 45 : gapRatio > 0.12 ? 28 : 18;
        patience = Math.max(0, patience - drop);

        if (patience <= 0) {
          data.marketLockouts[assetId] = Date.now() + 90000;
          save();
          sfx('lose');
          document.getElementById('modal').close();
          notify(`Le vendeur s’est vexé et a rompu les négociations pendant 90s !`);
          render();
          return;
        }

        // Le vendeur descend légèrement son prix demandé sans dévoiler son vrai plancher
        const stepDown = Math.max(floor, Math.round((ask + Math.max(offer, floor)) / 2));
        ask = Math.min(ask, stepDown);
        sfx(gapRatio > 0.2 ? 'miss' : 'chip');
        dialogue = gapRatio > 0.22
          ? `« ${fmt(offer)} jetons ? C’est bien trop bas ! Je peux faire un effort jusqu’à <b>${fmt(ask)} jetons</b>, pas moins. »`
          : `« On se rapproche… Montez à <b>${fmt(ask)} jetons</b> et c’est à vous. »`;
        drawNeg();
      };
    }
    drawNeg();
  }

  // Négociation à la REVENTE avec un Acheteur fortuné !
  function openNegotiateSell(uid) {
    const item = data.assets.find(x => x.uid === uid);
    if (!item || item.pawnDebt) return;
    const def = LUXURY_ASSETS.find(a => a.id === item.id);
    const market = store.assetMarketPrice(item.id);
    let buyerOffer = Math.round(market * 0.94);
    const buyerMax = Math.round(market * (1.08 + rand(16) / 100)); // L'acheteur peut monter jusqu'à +8%..+23%
    let patience = 100;
    let dialogue = `« Je vous rachète ce ${def.name} comptant à <b>${fmt(buyerOffer)} jetons</b>. Qu’en dites-vous ? »`;

    function drawSell() {
      const defaultAsk = Math.round(market * 1.12);
      modal(`Revendre — ${def.icon} ${def.name}`, `
        <div class="negHeader">
          <div><small>Cote du marché</small><strong>${fmt(market)} 🪙</strong></div>
          <div><small>Offre de l’acheteur</small><strong class="goldTxt">${fmt(buyerOffer)} 🪙</strong></div>
          <div><small>Patience acheteur</small><strong class="${patience <= 35 ? 'dangerTxt' : 'green'}">${patience} %</strong></div>
        </div>
        <div class="negPatienceBar"><i style="width:${patience}%;background:${patience > 50 ? '#4ce6a8' : patience > 25 ? '#ebc472' : '#f03e57'}"></i></div>
        <div class="negBubble">${dialogue}</div>
        <div class="negInputRow">
          <input type="number" id="sellAskInp" min="${buyerOffer}" max="${Math.round(market * 1.6)}" value="${defaultAsk}" step="${Math.max(10, Math.round(market / 100))}">
          <button class="primary" id="askPriceBtn">Exiger ce prix</button>
        </div>
        <button class="qBtn gold fullW" id="acceptBuyerBtn">Vendre immédiatement à ${fmt(buyerOffer)} 🪙</button>
      `);

      document.getElementById('acceptBuyerBtn').onclick = () => {
        const idx = data.assets.findIndex(x => x.uid === uid);
        if (idx >= 0) data.assets.splice(idx, 1);
        data.balance += buyerOffer;
        if (buyerOffer > market) store.unlockAchievement('market_neg');
        store.checkWealthAchievements();
        save();
        sfx('cashout');
        document.getElementById('modal').close();
        notify(`Vendu à ${fmt(buyerOffer)} jetons !`);
        render();
        onUpdate();
      };

      document.getElementById('askPriceBtn').onclick = () => {
        const asked = Math.floor(Number(document.getElementById('sellAskInp').value) || 0);
        if (asked <= buyerMax) {
          const idx = data.assets.findIndex(x => x.uid === uid);
          if (idx >= 0) data.assets.splice(idx, 1);
          data.balance += asked;
          store.unlockAchievement('market_neg');
          store.checkWealthAchievements();
          save();
          sfx('cashout');
          document.getElementById('modal').close();
          notify(`🤝 Vente négociée avec brio : +${fmt(asked)} jetons !`);
          render();
          onUpdate();
          return;
        }
        const overRatio = (asked - buyerMax) / buyerMax;
        patience = Math.max(0, patience - (overRatio > 0.2 ? 45 : 26));
        if (patience <= 0) {
          sfx('lose');
          document.getElementById('modal').close();
          notify('L’acheteur a trouvé votre prix excessif et a quitté la salle.');
          return;
        }
        buyerOffer = Math.min(buyerMax, Math.round((buyerOffer + buyerMax) / 2));
        sfx('chip');
        dialogue = `« ${fmt(asked)} jetons est excessif… Mon offre maximale monte à <b>${fmt(buyerOffer)} jetons</b> ! »`;
        drawSell();
      };
    }
    drawSell();
  }

  function pawnAsset(uid) {
    const item = data.assets.find(x => x.uid === uid);
    if (!item || item.pawnDebt) return;
    const def = LUXURY_ASSETS.find(a => a.id === item.id);
    const loan = Math.round(store.assetMarketPrice(item.id) * 0.60);
    item.pawnDebt = loan;
    data.balance += loan;
    save();
    sfx('cashout');
    notify(`🏦 ${def.name} mis en gage : +${fmt(loan)} jetons reçus (rachat à ${fmt(Math.round(loan * 1.15))}).`);
    render();
    onUpdate();
  }

  function redeemAsset(uid) {
    const item = data.assets.find(x => x.uid === uid);
    if (!item || !item.pawnDebt) return;
    const cost = Math.round(item.pawnDebt * 1.15);
    if (data.balance < cost) return notify(`Il faut ${fmt(cost)} jetons pour lever le gage.`);
    data.balance -= cost;
    item.pawnDebt = 0;
    save();
    sfx('relic');
    notify('Bien dégagé et restitué dans votre patrimoine !');
    render();
    onUpdate();
  }

  function forfeitAsset(uid) {
    const idx = data.assets.findIndex(x => x.uid === uid);
    if (idx < 0) return;
    data.assets.splice(idx, 1);
    save();
    sfx('unbet');
    notify('Bien cédé au prêteur sur gage.');
    render();
    onUpdate();
  }

  return { mount, render, stop: () => vipGames.stop() };
}
