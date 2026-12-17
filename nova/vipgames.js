import { VIP_GAMES, fmt, fmtShort } from './state.js?v=rg10';

const GAMES = {
  gold_breaker: { run: runGoldBreaker, goal: 'Brise les briques avec la balle.', hint: 'Glisse sur le jeu ou utilise les flèches ← et → pour déplacer la raquette.' },
  serpent_royal: { run: runSerpentRoyal, goal: 'Attrape les gemmes sans te mordre.', hint: 'Glisse ou utilise les flèches pour tourner. Évite les murs et ta queue.' },
  space_jackpot: { run: runSpaceJackpot, goal: 'Détruis les cibles et évite les météores.', hint: 'Glisse ou utilise ← et →. Le tir est automatique. Évite les météores gris.' },
  monaco_drift: { run: runMonacoDrift, goal: 'Évite les voitures et ramasse les pièces.', hint: 'Touche la voie voulue ou utilise les flèches ← et → pour changer de voie.' },
  jet_milliard: { run: runJetMilliard, goal: 'Pilote ton jet à travers les portes.', hint: 'Maintiens le doigt sur le jeu ou appuie sur ↑ pour monter. Relâche pour descendre.' }
};

// Les vignettes décrivent chaque jeu, sans lancer de boucle de jeu dans le catalogue.
function illustration(id) {
  const block = (x, y, w, h, color = '#efce83', r = 3) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" rx="${r}"/>`;
  const dot = (x, y, r, color = '#fff5d6') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const repeat = (n, fn) => Array.from({length: n}, (_, i) => fn(i)).join('');
  const car = (x, y, color) => block(x, y, 26, 42, color, 6) + block(x + 4, y + 9, 18, 12, '#11231f') +
    block(x + 4, y + 30, 18, 6, '#11231f') + block(x + 3, y + 2, 6, 3, '#fff3db') + block(x + 17, y + 2, 6, 3, '#fff3db');
  const scene = {
    gold_breaker: () => repeat(24, i => {
      const row = Math.floor(i / 8);
      return [13, 19, 20, 21].includes(i) ? '' : block(35 + i % 8 * 29, 11 + row * 14, 26, 11, ['#efce83','#d59e54','#58c69b'][row]);
    }) + block(89, 92, 75, 8) + dot(151, 66, 6) + dot(145, 73, 4, '#ffffff70') + dot(140, 80, 3, '#ffffff40'),
    serpent_royal: () => repeat(5, i => block(53 + i * 19, 77, 16, 16)) +
      repeat(2, i => block(129, 58 - i * 19, 16, 16)) +
      repeat(3, i => block(148 + 19 * i, 39, 16, 16, i === 2 ? '#fff3ca' : '#efce83')) + dot(197,44,2,'#19201d') +
      '<path d="M232 35l12 12-12 12-12-12Z" fill="#61deb1"/>',
    space_jackpot: () => repeat(6, i => dot(52 + i * 39, i % 2 ? 18 : 42, i === 4 ? 12 : 9, i === 4 ? '#96a6a8' : '#efce83')) +
      '<path d="M150 62l18 31-18-6-18 6Z" fill="#ffe19c"/>' + block(148,39,4,13,'#85def3') + block(148,16,4,13,'#85def3'),
    monaco_drift: () => block(55,-1,190,115,'#172a27') + repeat(2,i => repeat(5,j => block(117 + 63 * i, 7 + j*24, 2, 12, '#efdfaf77'))) +
      car(73,13,'#e87365') + car(137,59,'#efce83') + dot(150,28,8,'#ffde81') + dot(213,68,8,'#ffde81'),
    jet_milliard: () => block(185,-5,24,35,'#c79f52') + block(185,83,24,35,'#c79f52') +
      '<path d="M94 42l43 14-43 14 8-14Z" fill="#ffe19c"/><path d="M48 56h39m-20-9h13m-13 18h13" stroke="#61deb1" stroke-width="4" stroke-linecap="round"/>'
  };
  return `<svg class="vgArt" viewBox="0 0 300 112" aria-hidden="true">
    ${repeat(28,i => dot((i*71)%300,(13+i*97)%112,i%3 ? 1 : 1.5,'#fffada38'))}
    ${scene[id]()}
  </svg>`;
}

export function createVipGamesView({ store, sfx, notify, onUpdate }) {
  const { data, save } = store;
  let hostEl = null;
  let stopGameFn = null;

  function stop() {
    stopGameFn?.();
    stopGameFn = null;
  }

  function unlockGame(id) {
    const def = VIP_GAMES.find(g => g.id === id);
    if (!def || data.unlockedGames.includes(id)) return;
    if (data.balance < def.price) return notify(`Il te manque ${fmt(def.price - data.balance)} jetons.`);
    data.balance -= def.price;
    data.unlockedGames.push(id);
    store.addXp(Math.min(50000, Math.max(50, Math.round(Math.sqrt(def.price) * 0.4))));
    save();
    sfx('jackpot');
    notify(`${def.name} débloqué.`);
    onUpdate();
    renderCabinet(def);
  }

  function rewardRun(def, score, chipsEarned) {
    const gain = Math.max(0, Math.round(chipsEarned));
    const isRecord = score > (data.arcadeBest[def.id] || 0);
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
    hostEl.innerHTML = `
      ${data.unlockedGames.length < VIP_GAMES.length ? '<p class="vgIntro">Essaie gratuitement chaque jeu. Débloque-le une fois pour gagner des jetons et garder tes records.</p>' : ''}
      <div class="marketGrid arcadeGrid">
        ${VIP_GAMES.map(g => {
          const unlocked = data.unlockedGames.includes(g.id);
          const best = data.arcadeBest[g.id] || 0;
          return `
            <article class="assetCard vipGameCard">
              ${illustration(g.id)}
              <div class="vgDetails">
                <h3>${g.name}</h3>
                <p>${GAMES[g.id].goal}</p>
                <small>${g.rewardUnit.replace('🪙', 'jetons').replace('anneau','porte').replace('/ sec','/ s')}${unlocked ? ` · Record ${fmt(best)}` : ''}</small>
              </div>
              <div class="acActions">
                <button data-vplay="${g.id}" class="qBtn gold" aria-label="${unlocked ? 'Jouer à' : 'Essayer'} ${g.name}">${unlocked ? 'Jouer' : 'Essayer'}</button>
                ${unlocked ? '' : `<button data-vunlock="${g.id}" class="qBtn" aria-label="Débloquer ${g.name} pour ${fmt(g.price)} jetons" ${data.balance < g.price ? 'disabled' : ''}>Débloquer · ${fmtShort(g.price)}</button>`}
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;
    hostEl.querySelectorAll('[data-vunlock]').forEach(b => {
      b.onclick = () => unlockGame(b.dataset.vunlock);
    });
    hostEl.querySelectorAll('[data-vplay]').forEach(b => {
      b.onclick = () => {
        sfx('chip');
        renderCabinet(VIP_GAMES.find(g => g.id === b.dataset.vplay));
      };
    });
  }

  function renderCabinet(def) {
    stop();
    const demo = !data.unlockedGames.includes(def.id);
    const game = GAMES[def.id];
    hostEl.innerHTML = `
      <section class="vipCab">
        <div class="vipCabTop">
          <button id="vgBackBtn" class="qBtn">← Jeux</button>
          <h3 class="vipCabTitle">${def.name}</h3>
          <button id="vgPauseBtn" class="qBtn" disabled>Pause</button>
        </div>
        <div class="vipCabStats" aria-live="off">
          <span>Score <b id="vgScore">0</b></span>
          ${demo ? '<span>Essai gratuit · Sans gains</span>' : `<span>Jetons <b id="vgEarn" class="goldTxt">+0</b></span><span>Record <b id="vgBest">${fmt(data.arcadeBest[def.id])}</b></span>`}
        </div>
        <div class="vipCanvasWrap">
          <canvas id="vgCanvas" width="560" height="340" tabindex="0" aria-label="${def.name}" aria-describedby="vgHint"></canvas>
          <div id="vgOverlay" class="vipOverlay">
            <h3 id="vgOverTitle">${def.name}</h3>
            <p id="vgOverSub" role="status">${game.goal}</p>
            <button id="vgRestartBtn" class="primary">Démarrer</button>
          </div>
        </div>
        <div id="vgControls" class="vipControls"></div>
        <p id="vgHint">${game.hint}</p>
      </section>
    `;
    const $ = sel => hostEl.querySelector(sel);
    const canvas = $('#vgCanvas');
    const ctx = canvas.getContext('2d');
    const scoreEl = $('#vgScore'), earnEl = $('#vgEarn'), bestEl = $('#vgBest');
    const overlay = $('#vgOverlay'), overTitle = $('#vgOverTitle'), overSub = $('#vgOverSub');
    const restartBtn = $('#vgRestartBtn'), controlsEl = $('#vgControls'), pauseBtn = $('#vgPauseBtn');
    const W = 560, H = 340, scale = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * scale;
    canvas.height = H * scale;
    ctx.scale(scale, scale);

    let raf = 0, lastTime = 0, remainder = 0, gameTime = 0;
    let score = 0, earned = 0, state = 'ready';
    let engine;
    const setHud = (sc, earn) => {
      score = sc;
      earned = earn;
      scoreEl.textContent = fmt(sc);
      if (earnEl) earnEl.textContent = `+${fmt(earn)}`;
    };

    function showOverlay(title, subtitle, button) {
      overTitle.textContent = title;
      overSub.textContent = subtitle;
      restartBtn.textContent = button;
      overlay.hidden = false;
      controlsEl.inert = true;
      pauseBtn.disabled = true;
    }

    function endGame(sc, earn) {
      if (state !== 'running' && state !== 'paused') return;
      state = 'ended';
      setHud(sc, earn);
      cancelAnimationFrame(raf);
      engine.destroy();
      const result = demo ? null : rewardRun(def, score, earned);
      if (bestEl) bestEl.textContent = fmt(data.arcadeBest[def.id]);
      showOverlay(result?.isRecord ? 'Nouveau record' : 'Partie terminée',
        `Score ${fmt(score)} · ${demo ? 'Essai gratuit' : `+${fmt(result.gain)} jetons`}`, 'Rejouer');
      sfx(result?.gain ? 'cashout' : 'lose');
    }

    // Pas fixe à 60 Hz. La vitesse et la récompense ne dépendent pas de l'écran.
    function frame(ts) {
      if (state !== 'running') return;
      if (document.hidden || document.querySelector('dialog[open]')) return pause();
      remainder += Math.min(100, Math.max(0, ts - lastTime));
      lastTime = ts;
      const step = 1000 / 60;
      while (remainder >= step && state === 'running') {
        remainder -= step;
        gameTime += step;
        engine.frame(gameTime);
      }
      if (state === 'running') raf = requestAnimationFrame(frame);
    }

    function pause() {
      if (state !== 'running') return;
      state = 'paused';
      cancelAnimationFrame(raf);
      engine.release?.();
      showOverlay('Pause', game.goal, 'Reprendre');
    }

    function play() {
      if (state === 'running') return;
      if (state !== 'paused') {
        setHud(0, 0);
        gameTime = remainder = 0;
        controlsEl.innerHTML = '';
        engine = game.run(ctx, canvas, controlsEl, W, H, setHud, endGame, sfx);
      }
      state = 'running';
      overlay.hidden = true;
      controlsEl.inert = false;
      pauseBtn.disabled = false;
      canvas.focus({preventScroll: true});
      lastTime = performance.now();
      raf = requestAnimationFrame(frame);
    }

    function onKey(e) {
      if (state !== 'running' || document.querySelector('dialog[open]') ||
          e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.('input, textarea, select, [contenteditable]')) return;
      if (e.key === 'Escape' && e.type === 'keydown') return pause();
      const key = e.key.toLowerCase();
      const direction = {
        a: 'ArrowLeft', q: 'ArrowLeft', d: 'ArrowRight', s: 'ArrowDown', w: 'ArrowUp', z: 'ArrowUp'
      }[key] || e.key;
      if (!direction.startsWith('Arrow')) return;
      e.preventDefault();
      engine.key(e.type === 'keydown', direction, e.repeat);
    }

    $('#vgBackBtn').onclick = () => { render(); hostEl.querySelector(`[data-vplay="${def.id}"]`)?.focus(); };
    restartBtn.onclick = play;
    pauseBtn.onclick = pause;
    const events = new AbortController();
    const opts = {signal: events.signal};
    document.addEventListener('keydown', onKey, opts);
    document.addEventListener('keyup', onKey, opts);
    window.addEventListener('blur', pause, opts);
    window.addEventListener('pagehide', () => {
      if (!demo && earned > 0) endGame(score, earned);
    }, opts);
    document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }, opts);
    stopGameFn = () => {
      events.abort();
      cancelAnimationFrame(raf);
      if (state === 'running' || state === 'paused') {
        engine.destroy();
        if (!demo && earned > 0) rewardRun(def, score, earned);
      }
      state = 'ended';
    };
    restartBtn.focus({preventScroll: true});
    $('.vipCab').scrollIntoView({block: 'nearest'});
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

function horizontalControls(canvas, move, keys) {
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerdown', move);
  return {
    key(down, key) {
      if (key === 'ArrowLeft') keys.left = down;
      if (key === 'ArrowRight') keys.right = down;
    },
    release() { keys.left = keys.right = false; },
    destroy() {
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerdown', move);
    }
  };
}

// 1) GOLD BREAKER (Casse-Briques Impérial)
function runGoldBreaker(ctx, canvas, controlsEl, W, H, setHud, endGame, sfx) {
  let px = W / 2 - 48, pw = 96, score = 0, earn = 0, lives = 3;
  let bx = W / 2, by = H - 46, vx = 3.2, vy = -3.6;
  const cols = 9, rows = 4, bw = 54, bh = 18, pad = 6, ox = 16, oy = 34;
  let bricks = [], remaining = 0;
  const colors = ['#ffe59c', '#ebc472', '#4ce6a8', '#84e3ff'];
  const buildBricks = () => {
    bricks = [];
    remaining = cols * rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        bricks.push({ x: ox + c * (bw + pad), y: oy + r * (bh + pad), alive: true, color: colors[r] });
      }
    }
  };
  buildBricks();

  const keys = { left: false, right: false };
  const onMove = e => { px = Math.max(6, Math.min(W - pw - 6, canvasX(canvas, e, W) - pw / 2)); };
  function frame() {
    if (keys.left) px = Math.max(6, px - 6.5);
    if (keys.right) px = Math.min(W - pw - 6, px + 6.5);

    bx += vx; by += vy;
    if (bx < 7 || bx > W - 7) { vx = -vx; bx = Math.max(7, Math.min(W - 7, bx)); }
    if (by < 7) { vy = -vy; by = 7; }

    if (vy > 0 && by >= H - 26 && by <= H - 14 && bx >= px - 4 && bx <= px + pw + 4) {
      const hit = (bx - (px + pw / 2)) / (pw / 2);
      vx = Math.abs(hit) < 0.06 ? Math.sign(vx || 1) * 0.4 : hit * 4.8;
      vy = -Math.min(5.6, Math.abs(vy) * 1.02 + 0.05);
      sfx('chip');
    }

    for (const b of bricks) {
      if (!b.alive) continue;
      if (bx + 6 > b.x && bx - 6 < b.x + bw && by + 6 > b.y && by - 6 < b.y + bh) {
        b.alive = false;
        remaining--;
        if (bx - vx + 6 <= b.x || bx - vx - 6 >= b.x + bw) vx = -vx;
        else vy = -vy;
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

    ctx.fillStyle = '#091916';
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
    ctx.font = 'bold 15px Manrope, sans-serif';
    ctx.fillText(`Vies  ${'♥'.repeat(lives)}`, 14, 20);

  }

  return { frame, ...horizontalControls(canvas, onMove, keys) };
}

// 2) SERPENT IMPÉRIAL
function runSerpentRoyal(ctx, canvas, controlsEl, W, H, setHud, endGame, sfx) {
  controlsEl.innerHTML = `
    <div class="vgPad">
      <button type="button" class="qBtn" aria-label="Haut" data-dir="0,-1">▲</button>
      <div>
        <button type="button" class="qBtn" aria-label="Gauche" data-dir="-1,0">◀</button>
        <button type="button" class="qBtn" aria-label="Bas" data-dir="0,1">▼</button>
        <button type="button" class="qBtn" aria-label="Droite" data-dir="1,0">▶</button>
      </div>
    </div>
  `;
  const cell = 20, cols = Math.floor(W / cell), rows = Math.floor(H / cell);
  const snake = [{ x: 10, y: 8 }, { x: 9, y: 8 }, { x: 8, y: 8 }];
  let dir = { x: 1, y: 0 }, nextDir = { x: 1, y: 0 };
  let score = 0, earn = 0, lastTick = 0;

  const spawnFood = () => {
    const taken = new Set(snake.map(s => s.y * cols + s.x));
    let target = Math.floor(Math.random() * (cols * rows - taken.size));
    for (let i = 0; i < cols * rows; i++) {
      if (!taken.has(i) && target-- === 0) return { x: i % cols, y: Math.floor(i / cols) };
    }
    return null;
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

  const key = (down, direction) => {
    if (!down) return;
    if (direction === 'ArrowUp') setDir(0, -1);
    else if (direction === 'ArrowDown') setDir(0, 1);
    else if (direction === 'ArrowLeft') setDir(-1, 0);
    else if (direction === 'ArrowRight') setDir(1, 0);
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
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointerup', onUp);

  function frame(ts) {
    const stepMs = Math.max(75, 130 - Math.floor(score / 4));
    if (ts - lastTick >= stepMs) {
      lastTick = ts;
      dir = nextDir;
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      const eating = head.x === food.x && head.y === food.y;
      // La queue libère sa case au moment où la tête avance.
      if (!eating) snake.pop();
      if (head.x < 0 || head.x >= cols || head.y < 0 || head.y >= rows || snake.some(s => s.x === head.x && s.y === head.y)) {
        return endGame(score, earn);
      }
      snake.unshift(head);
      if (eating) {
        score += 1;
        earn += 400;
        setHud(score, earn);
        sfx('coin');
        food = spawnFood();
        if (!food) return endGame(score, earn);
      }
    }

    ctx.fillStyle = '#091916';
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
  }

  return { frame, key, destroy() {
    canvas.removeEventListener('pointerdown', onDown);
    canvas.removeEventListener('pointerup', onUp);
  }};
}

// 3) SPACE JACKPOT (Shooter Galactique)
function runSpaceJackpot(ctx, canvas, controlsEl, W, H, setHud, endGame, sfx) {
  let sx = W / 2, sy = H - 34, score = 0, earn = 0, tick = 0;
  const bullets = [], foes = [];
  const keys = { left: false, right: false };

  const onMove = e => { sx = Math.max(20, Math.min(W - 20, canvasX(canvas, e, W))); };
  function frame() {
    tick++;
    if (keys.left) sx = Math.max(20, sx - 6);
    if (keys.right) sx = Math.min(W - 20, sx + 6);
    if (tick % 10 === 0) bullets.push({ x: sx, y: sy - 14 });
    const spawnEvery = Math.max(14, 34 - Math.floor(score / 5));
    if (tick % spawnEvery === 0) {
      const meteor = Math.random() < 0.28;
      foes.push({ x: 24 + Math.random() * (W - 48), y: -16, vy: Math.min(12, 2 + Math.random() * 2 + score * 0.02), meteor });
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

    ctx.fillStyle = '#091916';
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
    ctx.lineTo(sx, sy + 7);
    ctx.lineTo(sx + 14, sy + 12);
    ctx.closePath();
    ctx.fill();
  }

  return { frame, ...horizontalControls(canvas, onMove, keys) };
}

// 4) MONACO DRIFT (Course Nocturne 3 Voies)
function runMonacoDrift(ctx, canvas, controlsEl, W, H, setHud, endGame, sfx) {
  controlsEl.innerHTML = `
    <div class="vgPad">
      <div>
        <button type="button" class="qBtn" id="mdLeft">← Gauche</button>
        <button type="button" class="qBtn" id="mdRight">Droite →</button>
      </div>
    </div>
  `;
  const lanes = [W * 0.30, W * 0.50, W * 0.70];
  let lane = 1, tick = 0, score = 0, earn = 0, distance = 0;
  const items = []; // { lane, y, isCoin }

  const steer = d => {
    const next = Math.max(0, Math.min(2, lane + d));
    if (next !== lane) { lane = next; sfx('chip'); }
  };
  document.getElementById('mdLeft').onclick = () => steer(-1);
  document.getElementById('mdRight').onclick = () => steer(1);
  const onDown = e => steer(Math.round((canvasX(canvas, e, W) - lanes[0]) / (W * .2)) - lane);
  const key = (down, direction, repeat) => {
    if (!down || repeat) return;
    if (direction === 'ArrowLeft') steer(-1);
    if (direction === 'ArrowRight') steer(1);
  };
  canvas.addEventListener('pointerdown', onDown);

  function frame() {
    tick++;
    if (tick % 60 === 0) {
      score += 1;
      earn += 15000;
      setHud(score, earn);
    }
    const speed = Math.min(8.5, 4.2 + tick * 0.0025);
    distance += speed;
    if (tick % 32 === 0) {
      items.push({ lane: Math.floor(Math.random() * 3), y: -30, isCoin: Math.random() < 0.35 });
    }

    const carY = H - 56;
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.y += speed;
      if (it.lane === lane && Math.abs(it.y - carY) < (it.isCoin ? 34 : 44)) {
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

    ctx.fillStyle = '#091916';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#162b27';
    ctx.fillRect(W * 0.16, 0, W * 0.68, H);
    ctx.fillStyle = '#acc7bb55';
    for (const edge of [W * .16, W * .84]) {
      ctx.fillRect(edge - 1, 0, 2, H);
      for (let i=0; i<8; i++) ctx.fillRect(edge - 2, (i*48 + distance) % 384 - 22, 4, 20);
    }
    ctx.strokeStyle = '#ebc47266';
    ctx.setLineDash([18, 16]);
    ctx.lineDashOffset = -distance;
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
        ctx.fillRect(x - 11, it.y + 10, 22, 7);
        ctx.fillStyle = '#ffd8bc';
        ctx.fillRect(x - 13, it.y - 20, 7, 3);
        ctx.fillRect(x + 6, it.y - 20, 7, 3);
      }
    });

    const px = lanes[lane];
    ctx.fillStyle = '#ebc472';
    ctx.fillRect(px - 16, carY - 22, 32, 46);
    ctx.fillStyle = '#091916';
    ctx.fillRect(px - 12, carY - 12, 24, 15);
    ctx.fillRect(px - 11, carY + 10, 22, 8);
    ctx.fillStyle = '#fff8d8';
    ctx.fillRect(px - 13, carY - 20, 7, 4);
    ctx.fillRect(px + 6, carY - 20, 7, 4);
  }

  return { frame, key, destroy() { canvas.removeEventListener('pointerdown', onDown); } };
}

// 5) JET DU MILLIARDAIRE (Exclusivité 1 Milliard)
function runJetMilliard(ctx, canvas, controlsEl, W, H, setHud, endGame, sfx) {
  let py = H / 2, vy = 0, thrust = false, tick = 0, score = 0, earn = 0;
  const gates = [];

  const button = document.createElement('button');
  button.id = 'vgThrust';
  button.className = 'qBtn';
  button.textContent = 'Maintenir pour monter';
  controlsEl.append(button);
  let started = false;
  const pd = e => {
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
    started = thrust = true;
  };
  const release = () => { thrust = false; };
  const key = (down, direction) => {
    if (direction === 'ArrowUp') {
      started = started || down;
      thrust = down;
    }
  };
  const listeners = new AbortController();
  for (const target of [canvas, button]) {
    target.addEventListener('pointerdown', pd, {signal:listeners.signal});
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      target.addEventListener(event, release, {signal:listeners.signal});
    }
  }

  function frame() {
    if (started) tick++;
    if (started) vy += thrust ? -0.45 : 0.28;
    vy = Math.max(-5.5, Math.min(5.5, vy));
    py += vy;
    if (py < 14 || py > H - 14) return endGame(score, earn);

    if (tick > 0 && tick % 62 === 0) {
      const gapY = 65 + Math.random() * (H - 130);
      gates.push({ x: W + 24, gapY, gapH: 98, passed: false });
    }

    for (let i = gates.length - 1; i >= 0; i--) {
      const g = gates[i];
      g.x -= 3.6;
      if (!g.passed && g.x < 110 - 28) {
        g.passed = true;
        score += 1;
        earn += 80000;
        setHud(score, earn);
        sfx('coin');
      }
      if (Math.abs(g.x - 110) < 28 && Math.abs(py - g.gapY) > g.gapH / 2 - 10) {
        return endGame(score, earn);
      }
      if (g.x < -30) gates.splice(i, 1);
    }

    ctx.fillStyle = '#091916';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#a1cdba66';
    for (let i=0; i<50; i++) {
      const x = W - (i * 43 + tick * (1 + i % 3) * .5) % W;
      ctx.fillRect(x, (i * 97) % H, i % 3 + 1, 1.5);
    }
    if (!started) {
      ctx.fillStyle = '#f9e1aa';
      ctx.font = 'bold 18px Manrope, sans-serif';
      ctx.fillText('Maintiens pour décoller', 175, H / 2 + 5);
    }
    gates.forEach(g => {
      ctx.fillStyle = '#203835';
      ctx.fillRect(g.x - 14, 0, 28, g.gapY - g.gapH / 2);
      ctx.fillRect(g.x - 14, g.gapY + g.gapH / 2, 28, H);
      ctx.fillStyle = '#ffd56a';
      ctx.fillRect(g.x - 14, g.gapY - g.gapH / 2 - 4, 28, 4);
      ctx.fillRect(g.x - 14, g.gapY + g.gapH / 2, 28, 4);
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

  }

  return { frame, key, release, destroy() { listeners.abort(); } };
}
