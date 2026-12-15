// LE ROYAL GOLD — Jeux Vidéo VIP débloqués par la fortune cumulée (25 K → 1 Milliard 🪙)
import { VIP_GAMES, fmt, fmtShort } from './state.js?v=rg7';

export function createVipGamesView({ store, sfx, notify, onUpdate }) {
  const { data, save } = store;
  let hostEl = null;
  let activeId = null;
  let stopGameFn = null;

  function stop() {
    if (stopGameFn) {
      try { stopGameFn(); } catch {}
      stopGameFn = null;
    }
  }

  function unlockGame(id) {
    const def = VIP_GAMES.find(g => g.id === id);
    if (!def || data.unlockedGames.includes(id)) return;
    if (data.balance < def.price) {
      sfx('unbet');
      return notify(`Il faut ${fmt(def.price)} jetons pour débloquer ${def.name}.`);
    }
    data.balance -= def.price;
    data.unlockedGames.push(id);
    store.addXp(Math.min(50000, Math.max(50, Math.round(Math.sqrt(def.price) * 0.4))));
    store.checkWealthAchievements();
    save();
    sfx('jackpot');
    notify(`🎮 ${def.name} débloqué ! Bon jeu !`);
    activeId = id;
    render();
    onUpdate();
  }

  function rewardRun(def, score, chipsEarned) {
    const gain = Math.max(0, Math.round(chipsEarned));
    const prev = data.arcadeBest[def.id] || 0;
    const isRecord = score > prev;
    if (isRecord) data.arcadeBest[def.id] = score;
    if (gain > 0) {
      data.balance += gain;
      store.checkWealthAchievements();
    }
    save();
    onUpdate();
    return { gain, isRecord };
  }

  function render() {
    if (!hostEl) return;
    stop();

    if (activeId) {
      const def = VIP_GAMES.find(g => g.id === activeId);
      if (def && data.unlockedGames.includes(def.id)) {
        renderCabinet(def);
        return;
      }
      activeId = null;
    }

    const unlockedCount = data.unlockedGames.length;
    hostEl.innerHTML = `
      <div class="vipArcadeIntro">
        <div>
          <b>Salle d’Arcade Privée (${unlockedCount} / ${VIP_GAMES.length})</b>
          <small>Investis ta fortune jusqu’au milliard pour débloquer les 5 bornes exclusives et rejouer à volonté.</small>
        </div>
      </div>
      <div class="marketGrid">
        ${VIP_GAMES.map(g => {
          const unlocked = data.unlockedGames.includes(g.id);
          const best = data.arcadeBest[g.id] || 0;
          const pct = unlocked ? 100 : Math.min(100, Math.round((data.balance / g.price) * 100));
          return `
            <div class="assetCard vipGameCard ${unlocked ? 'owned' : ''}">
              <div class="acHead">
                <span class="acIcon">${g.icon}</span>
                <div>
                  <small>${g.tier}${unlocked ? ' · <b>Débloqué</b>' : ''}</small>
                  <h3>${g.name}</h3>
                </div>
              </div>
              <p class="acDesc">${g.desc}</p>
              <div class="acMetrics">
                <div><small>${unlocked ? 'Statut' : 'Prix d’accès'}</small><strong class="goldTxt">${unlocked ? '✓ Ouvert' : `${fmtShort(g.price)} 🪙`}</strong></div>
                <div><small>Gains</small><strong class="green">${g.rewardUnit}</strong></div>
                <div><small>Record</small><strong>${best > 0 ? fmt(best) : '—'}</strong></div>
              </div>
              ${unlocked ? '' : `
                <div class="vgProgWrap" title="${pct}% du prix disponible">
                  <div class="vgProgTrack"><i style="width:${pct}%"></i></div>
                  <small>${fmt(g.price)} 🪙 requis (${pct}%)</small>
                </div>
              `}
              <div class="acActions">
                ${unlocked
                  ? `<button data-vplay="${g.id}" class="qBtn gold fullW">▶ Jouer maintenant</button>`
                  : `<button data-vunlock="${g.id}" class="qBtn gold fullW" ${data.balance < g.price ? 'disabled' : ''}>🔓 Débloquer (${fmtShort(g.price)} 🪙)</button>`
                }
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    hostEl.querySelectorAll('[data-vunlock]').forEach(b => {
      b.onclick = () => unlockGame(b.dataset.vunlock);
    });
    hostEl.querySelectorAll('[data-vplay]').forEach(b => {
      b.onclick = () => { activeId = b.dataset.vplay; sfx('chip'); render(); };
    });
  }

  function renderCabinet(def) {
    const best = data.arcadeBest[def.id] || 0;
    hostEl.innerHTML = `
      <div class="vipCab">
        <div class="vipCabTop">
          <button id="vgBackBtn" class="qBtn">← Bornes VIP</button>
          <div class="vipCabTitle">${def.icon} <b>${def.name}</b> <small>${def.tier}</small></div>
          <div class="vipCabStats">
            <span>Score <b id="vgScore">0</b></span>
            <span>Gains <b id="vgEarn" class="goldTxt">+0 🪙</b></span>
            <span>Record <b id="vgBest">${fmt(best)}</b></span>
          </div>
        </div>
        <div class="vipCanvasWrap">
          <canvas id="vgCanvas" width="560" height="340"></canvas>
          <div id="vgOverlay" class="vipOverlay hidden">
            <h3 id="vgOverTitle">Partie terminée</h3>
            <p id="vgOverSub"></p>
            <button id="vgRestartBtn" class="primary">Rejouer</button>
          </div>
        </div>
        <div id="vgControls" class="vipControls"></div>
      </div>
    `;

    document.getElementById('vgBackBtn').onclick = () => {
      stop();
      activeId = null;
      sfx('chip');
      render();
    };

    const canvas = document.getElementById('vgCanvas');
    const ctx = canvas.getContext('2d');
    const scoreEl = document.getElementById('vgScore');
    const earnEl = document.getElementById('vgEarn');
    const bestEl = document.getElementById('vgBest');
    const overlay = document.getElementById('vgOverlay');
    const overTitle = document.getElementById('vgOverTitle');
    const overSub = document.getElementById('vgOverSub');
    const restartBtn = document.getElementById('vgRestartBtn');
    const controlsEl = document.getElementById('vgControls');

    const W = 560, H = 340;
    let raf = 0;
    let ended = false;
    let cleanupExtra = null;

    const setHud = (sc, earn) => {
      scoreEl.textContent = fmt(sc);
      earnEl.textContent = `+${fmt(Math.round(earn))} 🪙`;
    };

    const endGame = (sc, earn, customTitle) => {
      if (ended) return;
      ended = true;
      cancelAnimationFrame(raf);
      const { gain, isRecord } = rewardRun(def, sc, earn);
      bestEl.textContent = fmt(data.arcadeBest[def.id] || 0);
      overTitle.textContent = customTitle || (isRecord ? '🏆 Nouveau Record !' : 'Partie terminée');
      overSub.innerHTML = `Score : <b>${fmt(sc)}</b> · Gain crédité : <b class="goldTxt">+${fmt(gain)} 🪙</b>`;
      overlay.classList.remove('hidden');
      sfx(gain > 0 ? 'cashout' : 'lose');
    };

    const launch = () => {
      cancelAnimationFrame(raf);
      if (cleanupExtra) { try { cleanupExtra(); } catch {} cleanupExtra = null; }
      ended = false;
      overlay.classList.add('hidden');
      controlsEl.innerHTML = '';
      setHud(0, 0);
      const runners = {
        gold_breaker: runGoldBreaker,
        serpent_royal: runSerpentRoyal,
        space_jackpot: runSpaceJackpot,
        monaco_drift: runMonacoDrift,
        jet_milliard: runJetMilliard
      };
      cleanupExtra = (runners[def.id] || runGoldBreaker)(ctx, canvas, controlsEl, W, H, setHud, endGame, sfx, r => { raf = r; });
    };

    const preventArrows = e => {
      if (e.key && e.key.startsWith('Arrow') && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) {
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', preventArrows, { passive: false });

    restartBtn.onclick = () => { sfx('chip'); launch(); };
    stopGameFn = () => {
      window.removeEventListener('keydown', preventArrows);
      cancelAnimationFrame(raf);
      if (cleanupExtra) { try { cleanupExtra(); } catch {} cleanupExtra = null; }
    };
    launch();
  }

  function mount(host) {
    hostEl = host;
    render();
  }

  return { mount, render, stop };
}

function canvasX(canvas, e, W) {
  const r = canvas.getBoundingClientRect();
  return Math.max(0, Math.min(W, ((e.clientX - r.left) / r.width) * W));
}
function canvasY(canvas, e, H) {
  const r = canvas.getBoundingClientRect();
  return Math.max(0, Math.min(H, ((e.clientY - r.top) / r.height) * H));
}

// 1) GOLD BREAKER (Casse-Briques Impérial)
function runGoldBreaker(ctx, canvas, controlsEl, W, H, setHud, endGame, sfx, setRaf) {
  controlsEl.innerHTML = '<small>Glisse sur l’écran ou utilise ← → pour diriger la raquette dorée.</small>';
  let px = W / 2 - 48, pw = 96, score = 0, earn = 0, lives = 3;
  let bx = W / 2, by = H - 46, vx = 3.2, vy = -3.6;
  const cols = 9, rows = 4, bw = 54, bh = 18, pad = 6, ox = 16, oy = 34;
  let bricks = [];
  const colors = ['#ffe59c', '#ebc472', '#4ce6a8', '#84e3ff'];
  const buildBricks = () => {
    bricks = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        bricks.push({ x: ox + c * (bw + pad), y: oy + r * (bh + pad), alive: true, color: colors[r] });
      }
    }
  };
  buildBricks();

  const keys = { left: false, right: false };
  const onMove = e => { px = Math.max(6, Math.min(W - pw - 6, canvasX(canvas, e, W) - pw / 2)); };
  const onKey = (v, e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = v;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = v;
  };
  const kd = onKey.bind(null, true), ku = onKey.bind(null, false);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerdown', onMove);
  window.addEventListener('keydown', kd);
  window.addEventListener('keyup', ku);

  function frame() {
    if (keys.left) px = Math.max(6, px - 6.5);
    if (keys.right) px = Math.min(W - pw - 6, px + 6.5);

    bx += vx; by += vy;
    if (bx < 7 || bx > W - 7) { vx = -vx; bx = Math.max(7, Math.min(W - 7, bx)); }
    if (by < 7) { vy = -vy; by = 7; }

    if (vy > 0 && by >= H - 26 && by <= H - 14 && bx >= px - 4 && bx <= px + pw + 4) {
      const hit = (bx - (px + pw / 2)) / (pw / 2);
      vx = hit * 4.8;
      vy = -Math.min(5.6, Math.abs(vy) * 1.02 + 0.05);
      sfx('chip');
    }

    let remaining = 0;
    for (const b of bricks) {
      if (!b.alive) continue;
      remaining++;
      if (bx + 6 > b.x && bx - 6 < b.x + bw && by + 6 > b.y && by - 6 < b.y + bh) {
        b.alive = false;
        remaining--;
        vy = -vy;
        score += 10;
        earn += 50;
        setHud(score, earn);
        sfx('coin');
        break;
      }
    }
    if (remaining === 0) {
      earn += 600;
      buildBricks();
      by = H - 56; vy = -Math.abs(vy);
      setHud(score, earn);
      sfx('relic');
    }

    if (by > H + 10) {
      lives--;
      if (lives <= 0) return endGame(score, earn);
      bx = px + pw / 2; by = H - 40; vx = (Math.random() < 0.5 ? -1 : 1) * 3; vy = -3.4;
    }

    ctx.fillStyle = '#090910';
    ctx.fillRect(0, 0, W, H);
    for (const b of bricks) {
      if (!b.alive) continue;
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, b.y, bw, bh);
      ctx.fillStyle = 'rgba(255,255,255,.22)';
      ctx.fillRect(b.x, b.y, bw, 4);
    }
    ctx.fillStyle = '#ebc472';
    ctx.fillRect(px, H - 22, pw, 10);
    ctx.beginPath();
    ctx.arc(bx, by, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.fillStyle = '#b8b4c4';
    ctx.font = 'bold 12px Inter, sans-serif';
    ctx.fillText(`Vies : ${'♥'.repeat(lives)}`, 14, 20);

    setRaf(requestAnimationFrame(frame));
  }
  setRaf(requestAnimationFrame(frame));

  return () => {
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerdown', onMove);
    window.removeEventListener('keydown', kd);
    window.removeEventListener('keyup', ku);
  };
}

// 2) SERPENT IMPÉRIAL
function runSerpentRoyal(ctx, canvas, controlsEl, W, H, setHud, endGame, sfx, setRaf) {
  controlsEl.innerHTML = `
    <div class="vgPad">
      <button type="button" class="qBtn" data-dir="0,-1">▲</button>
      <div>
        <button type="button" class="qBtn" data-dir="-1,0">◀</button>
        <button type="button" class="qBtn" data-dir="0,1">▼</button>
        <button type="button" class="qBtn" data-dir="1,0">▶</button>
      </div>
    </div>
  `;
  const cell = 20, cols = Math.floor(W / cell), rows = Math.floor(H / cell);
  let snake = [{ x: 10, y: 8 }, { x: 9, y: 8 }, { x: 8, y: 8 }];
  let dir = { x: 1, y: 0 }, nextDir = { x: 1, y: 0 };
  let score = 0, earn = 0, lastTick = 0;

  const spawnFood = () => {
    for (let i = 0; i < 40; i++) {
      const fx = Math.floor(Math.random() * cols);
      const fy = Math.floor(Math.random() * rows);
      if (!snake.some(s => s.x === fx && s.y === fy)) return { x: fx, y: fy };
    }
    return { x: 2, y: 2 };
  };
  let food = spawnFood();

  const setDir = (nx, ny) => {
    if (nx === -dir.x && ny === -dir.y) return;
    nextDir = { x: nx, y: ny };
  };

  controlsEl.querySelectorAll('[data-dir]').forEach(btn => {
    btn.onclick = () => {
      const [nx, ny] = btn.dataset.dir.split(',').map(Number);
      setDir(nx, ny);
    };
  });

  const onKey = e => {
    if (e.key === 'ArrowUp' || e.key === 'w') setDir(0, -1);
    else if (e.key === 'ArrowDown' || e.key === 's') setDir(0, 1);
    else if (e.key === 'ArrowLeft' || e.key === 'a') setDir(-1, 0);
    else if (e.key === 'ArrowRight' || e.key === 'd') setDir(1, 0);
  };
  let swipeStart = null;
  const onDown = e => { swipeStart = { x: e.clientX, y: e.clientY }; };
  const onUp = e => {
    if (!swipeStart) return;
    const dx = e.clientX - swipeStart.x, dy = e.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.hypot(dx, dy) < 18) return;
    if (Math.abs(dx) > Math.abs(dy)) setDir(dx > 0 ? 1 : -1, 0);
    else setDir(0, dy > 0 ? 1 : -1);
  };
  window.addEventListener('keydown', onKey);
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointerup', onUp);

  function frame(ts) {
    const stepMs = Math.max(75, 130 - Math.floor(score / 4));
    if (ts - lastTick >= stepMs) {
      lastTick = ts;
      dir = nextDir;
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      if (head.x < 0 || head.x >= cols || head.y < 0 || head.y >= rows || snake.some(s => s.x === head.x && s.y === head.y)) {
        return endGame(score, earn);
      }
      snake.unshift(head);
      if (head.x === food.x && head.y === food.y) {
        score += 1;
        earn += 400;
        setHud(score, earn);
        sfx('coin');
        food = spawnFood();
      } else {
        snake.pop();
      }
    }

    ctx.fillStyle = '#080910';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    for (let x = 0; x <= W; x += cell) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y <= H; y += cell) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    ctx.fillStyle = '#4ce6a8';
    ctx.beginPath();
    ctx.arc(food.x * cell + cell / 2, food.y * cell + cell / 2, cell * 0.36, 0, Math.PI * 2);
    ctx.fill();

    snake.forEach((s, i) => {
      ctx.fillStyle = i === 0 ? '#fff1b5' : '#d8a648';
      ctx.fillRect(s.x * cell + 2, s.y * cell + 2, cell - 4, cell - 4);
    });
    setRaf(requestAnimationFrame(frame));
  }
  setRaf(requestAnimationFrame(frame));

  return () => {
    window.removeEventListener('keydown', onKey);
    canvas.removeEventListener('pointerdown', onDown);
    canvas.removeEventListener('pointerup', onUp);
  };
}

// 3) SPACE JACKPOT (Shooter Galactique)
function runSpaceJackpot(ctx, canvas, controlsEl, W, H, setHud, endGame, sfx, setRaf) {
  controlsEl.innerHTML = '<small>Déplace le vaisseau au doigt ou à la souris — tir laser automatique !</small>';
  let sx = W / 2, sy = H - 34, score = 0, earn = 0, tick = 0;
  const bullets = [], foes = [];
  const keys = { l: false, r: false };

  const onMove = e => { sx = Math.max(20, Math.min(W - 20, canvasX(canvas, e, W))); };
  const onKey = (v, e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a') keys.l = v;
    if (e.key === 'ArrowRight' || e.key === 'd') keys.r = v;
  };
  const kd = onKey.bind(null, true), ku = onKey.bind(null, false);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerdown', onMove);
  window.addEventListener('keydown', kd);
  window.addEventListener('keyup', ku);

  function frame() {
    tick++;
    if (keys.l) sx = Math.max(20, sx - 6);
    if (keys.r) sx = Math.min(W - 20, sx + 6);
    if (tick % 10 === 0) bullets.push({ x: sx, y: sy - 14 });
    const spawnEvery = Math.max(14, 34 - Math.floor(score / 5));
    if (tick % spawnEvery === 0) {
      const meteor = Math.random() < 0.28;
      foes.push({ x: 24 + Math.random() * (W - 48), y: -16, vy: 2 + Math.random() * 2 + score * 0.02, meteor });
    }

    for (let i = bullets.length - 1; i >= 0; i--) {
      bullets[i].y -= 7;
      if (bullets[i].y < -10) bullets.splice(i, 1);
    }

    for (let i = foes.length - 1; i >= 0; i--) {
      const f = foes[i];
      f.y += f.vy;
      if (Math.hypot(f.x - sx, f.y - sy) < 20) return endGame(score, earn);
      if (!f.meteor) {
        for (let b = bullets.length - 1; b >= 0; b--) {
          if (Math.hypot(f.x - bullets[b].x, f.y - bullets[b].y) < 16) {
            bullets.splice(b, 1);
            foes.splice(i, 1);
            score += 1;
            earn += 2500;
            setHud(score, earn);
            sfx('coin');
            break;
          }
        }
      }
      if (foes[i] && foes[i].y > H + 20) foes.splice(i, 1);
    }

    ctx.fillStyle = '#060712';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff44';
    for (let i = 0; i < 24; i++) ctx.fillRect((i * 73) % W, (i * 51 + tick * 2) % H, 2, 2);

    ctx.fillStyle = '#84e3ff';
    bullets.forEach(b => ctx.fillRect(b.x - 2, b.y - 6, 4, 12));

    foes.forEach(f => {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.meteor ? 13 : 11, 0, Math.PI * 2);
      ctx.fillStyle = f.meteor ? '#7a7582' : '#ebc472';
      ctx.fill();
      ctx.strokeStyle = f.meteor ? '#3b3742' : '#fff';
      ctx.stroke();
    });

    ctx.fillStyle = '#ffd670';
    ctx.beginPath();
    ctx.moveTo(sx, sy - 16);
    ctx.lineTo(sx - 14, sy + 12);
    ctx.lineTo(sx + 14, sy + 12);
    ctx.closePath();
    ctx.fill();

    setRaf(requestAnimationFrame(frame));
  }
  setRaf(requestAnimationFrame(frame));

  return () => {
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerdown', onMove);
    window.removeEventListener('keydown', kd);
    window.removeEventListener('keyup', ku);
  };
}

// 4) MONACO DRIFT (Course Nocturne 3 Voies)
function runMonacoDrift(ctx, canvas, controlsEl, W, H, setHud, endGame, sfx, setRaf) {
  controlsEl.innerHTML = `
    <div class="vgPad">
      <div>
        <button type="button" class="qBtn" id="mdLeft">◀ Voie gauche</button>
        <button type="button" class="qBtn" id="mdRight">Voie droite ▶</button>
      </div>
    </div>
  `;
  const lanes = [W * 0.30, W * 0.50, W * 0.70];
  let lane = 1, tick = 0, score = 0, earn = 0;
  const items = []; // { lane, y, isCoin }

  const steer = d => {
    const next = Math.max(0, Math.min(2, lane + d));
    if (next !== lane) { lane = next; sfx('chip'); }
  };
  document.getElementById('mdLeft').onclick = () => steer(-1);
  document.getElementById('mdRight').onclick = () => steer(1);
  const onDown = e => steer(canvasX(canvas, e, W) < lanes[lane] ? -1 : 1);
  const onKey = e => {
    if (e.key === 'ArrowLeft' || e.key === 'a') steer(-1);
    if (e.key === 'ArrowRight' || e.key === 'd') steer(1);
  };
  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('keydown', onKey);

  function frame() {
    tick++;
    if (tick % 30 === 0) {
      score += 1;
      earn += 15000;
      setHud(score, earn);
    }
    const speed = Math.min(8.5, 4.2 + tick * 0.0025);
    if (tick % 32 === 0) {
      items.push({ lane: Math.floor(Math.random() * 3), y: -30, isCoin: Math.random() < 0.35 });
    }

    const carY = H - 56;
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.y += speed;
      if (it.lane === lane && Math.abs(it.y - carY) < 34) {
        if (it.isCoin) {
          earn += 50000;
          score += 5;
          setHud(score, earn);
          sfx('coin');
          items.splice(i, 1);
          continue;
        }
        return endGame(score, earn);
      }
      if (it.y > H + 40) items.splice(i, 1);
    }

    ctx.fillStyle = '#0d0d16';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#181926';
    ctx.fillRect(W * 0.16, 0, W * 0.68, H);
    ctx.strokeStyle = '#ebc47266';
    ctx.setLineDash([18, 16]);
    ctx.lineDashOffset = -(tick * speed);
    [W * 0.40, W * 0.60].forEach(lx => { ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, H); ctx.stroke(); });
    ctx.setLineDash([]);

    items.forEach(it => {
      const x = lanes[it.lane];
      if (it.isCoin) {
        ctx.beginPath(); ctx.arc(x, it.y, 12, 0, Math.PI * 2);
        ctx.fillStyle = '#ffd56a'; ctx.fill();
      } else {
        ctx.fillStyle = '#f03e57';
        ctx.fillRect(x - 16, it.y - 22, 32, 44);
        ctx.fillStyle = '#14141d';
        ctx.fillRect(x - 12, it.y - 10, 24, 14);
      }
    });

    const px = lanes[lane];
    ctx.fillStyle = '#ebc472';
    ctx.fillRect(px - 16, carY - 22, 32, 46);
    ctx.fillStyle = '#090910';
    ctx.fillRect(px - 12, carY - 12, 24, 15);

    setRaf(requestAnimationFrame(frame));
  }
  setRaf(requestAnimationFrame(frame));

  return () => {
    canvas.removeEventListener('pointerdown', onDown);
    window.removeEventListener('keydown', onKey);
  };
}

// 5) JET DU MILLIARDAIRE (Exclusivité 1 Milliard)
function runJetMilliard(ctx, canvas, controlsEl, W, H, setHud, endGame, sfx, setRaf) {
  controlsEl.innerHTML = '<small>Touchez ou maintenez le bouton / la touche ↑ pour piloter le jet privé royal.</small>';
  let py = H / 2, vy = 0, thrust = false, tick = 0, score = 0, earn = 0;
  const gates = [];

  const setThrust = (v, e) => { if (e && e.cancelable) e.preventDefault(); thrust = v; };
  const onKey = (v, e) => { if (e.key === 'ArrowUp' || e.key === 'w') thrust = v; };
  const pd = setThrust.bind(null, true), pu = setThrust.bind(null, false);
  const kd = onKey.bind(null, true), ku = onKey.bind(null, false);
  canvas.addEventListener('pointerdown', pd);
  window.addEventListener('pointerup', pu);
  window.addEventListener('keydown', kd);
  window.addEventListener('keyup', ku);

  function frame() {
    tick++;
    vy += thrust ? -0.45 : 0.28;
    vy = Math.max(-5.5, Math.min(5.5, vy));
    py += vy;
    if (py < 14 || py > H - 14) return endGame(score, earn);

    if (tick % 62 === 0) {
      const gapY = 65 + Math.random() * (H - 130);
      gates.push({ x: W + 24, gapY, gapH: 98, passed: false });
    }

    for (let i = gates.length - 1; i >= 0; i--) {
      const g = gates[i];
      g.x -= 3.6;
      if (!g.passed && g.x < 110) {
        g.passed = true;
        score += 1;
        earn += 80000;
        setHud(score, earn);
        sfx('coin');
      }
      if (Math.abs(g.x - 110) < 16 && Math.abs(py - g.gapY) > g.gapH / 2 - 8) {
        return endGame(score, earn);
      }
      if (g.x < -30) gates.splice(i, 1);
    }

    ctx.fillStyle = '#070812';
    ctx.fillRect(0, 0, W, H);
    gates.forEach(g => {
      ctx.fillStyle = '#252130';
      ctx.fillRect(g.x - 14, 0, 28, g.gapY - g.gapH / 2);
      ctx.fillRect(g.x - 14, g.gapY + g.gapH / 2, 28, H);
      ctx.strokeStyle = '#ffd56a';
      ctx.lineWidth = 2;
      ctx.strokeRect(g.x - 14, g.gapY - g.gapH / 2, 28, g.gapH);
    });

    ctx.fillStyle = '#ffd670';
    ctx.beginPath();
    ctx.moveTo(126, py);
    ctx.lineTo(96, py - 10);
    ctx.lineTo(102, py);
    ctx.lineTo(96, py + 10);
    ctx.closePath();
    ctx.fill();
    if (thrust) {
      ctx.fillStyle = '#4ce6a8';
      ctx.fillRect(86, py - 3, 12, 6);
    }

    setRaf(requestAnimationFrame(frame));
  }
  setRaf(requestAnimationFrame(frame));

  return () => {
    canvas.removeEventListener('pointerdown', pd);
    window.removeEventListener('pointerup', pu);
    window.removeEventListener('keydown', kd);
    window.removeEventListener('keyup', ku);
  };
}
