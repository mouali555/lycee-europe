// NOVA EMPIRE — Studio Audio Web Procédural Multi-Pistes (Lounge Noir, High-Roller Electro, Boss Épique) + 24 SFX Casino & RPG
export function studio(data, save, modal, icon) {
  let ctx, fx, music, noise, next = 0, beat = 0, timerId = null;
  const settings = (data.mix ??= { music: 26, fx: 70, track: 'auto' });
  let activeMood = 'lounge'; // 'lounge' | 'highroller' | 'boss'

  function currentTrack() {
    return settings.track === 'auto' ? activeMood : settings.track;
  }

  function mix() {
    const btn = document.querySelector('#sound');
    if (btn) btn.innerHTML = icon(settings.music || settings.fx ? 'volume-2' : 'volume-x');
    if (!ctx) return;
    music.gain.setTargetAtTime(settings.music / 100, ctx.currentTime, 0.025);
    fx.gain.setTargetAtTime(settings.fx / 100, ctx.currentTime, 0.02);
  }

  function init() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) {
      ctx = new AC();
      fx = ctx.createGain();
      music = ctx.createGain();
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.ratio.value = 6;
      comp.connect(ctx.destination);
      music.connect(comp);
      fx.connect(comp);
      noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const ch = noise.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = 2 * Math.random() - 1;
      music.gain.value = settings.music / 100;
      fx.gain.value = settings.fx / 100;
      next = ctx.currentTime + 0.05;
      timerId = setInterval(sequence, 75);
      sequence();
    }
    if (ctx.state === 'suspended' && !document.hidden) ctx.resume().catch(() => {});
  }

  function note(bus, f, t, d, v, type = 'sine', end = f, attack = 0.006) {
    if (!ctx || f <= 15) return;
    const g = ctx.createGain(), o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (end !== f) o.frequency.exponentialRampToValueAtTime(Math.max(16, end), t + d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, v), t + attack);
    g.gain.exponentialRampToValueAtTime(0.00001, t + d);
    o.connect(g).connect(bus);
    o.start(t);
    o.stop(t + d + 0.025);
  }

  function brush(bus, t, d, f, v, end = f, q = 1.6) {
    if (!ctx) return;
    const o = ctx.createBufferSource(), g = ctx.createGain(), filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(Math.max(40, f), t);
    if (end !== f) filter.frequency.exponentialRampToValueAtTime(Math.max(40, end), t + d);
    filter.Q.value = q;
    o.buffer = noise;
    o.loop = true;
    o.connect(filter).connect(g).connect(bus);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, v), t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.00001, t + d);
    o.start(t);
    o.stop(t + d + 0.02);
  }

  const loungeChords = [
    [38, 53, 57, 60, 64], [43, 53, 59, 62, 69], [36, 52, 55, 59, 62], [41, 52, 57, 60, 67],
    [35, 53, 57, 62, 65], [40, 50, 56, 60, 65], [33, 52, 55, 60, 71], [33, 49, 55, 59, 64]
  ];
  const highChords = [
    [36, 48, 55, 58, 63], [34, 46, 53, 58, 62], [32, 44, 51, 56, 60], [31, 43, 50, 55, 59]
  ];
  const bossChords = [
    [38, 45, 50, 53, 57], [34, 41, 46, 50, 53], [36, 43, 48, 52, 55], [33, 40, 45, 49, 52]
  ];
  const hz = n => 440 * 2 ** ((n - 69) / 12);

  function sequence() {
    if (!ctx || ctx.state !== 'running') return;
    next = Math.max(next, ctx.currentTime);
    const mode = currentTrack();
    const bpm = mode === 'boss' ? 124 : mode === 'highroller' ? 106 : 84;
    const stepDur = 30 / bpm;

    while (next < ctx.currentTime + 0.24) {
      if (settings.music > 0) {
        const i = beat % 8, b = Math.floor(beat / 8);
        if (mode === 'lounge') {
          const ch = loungeChords[b % 8], t = next + (i % 2 ? 0.024 : 0);
          if (i === 0 || i === 5) {
            ch.slice(1).forEach((n, j) => {
              note(music, hz(n), t + 0.019 * j, 2.5, i ? 0.036 : 0.07, 'sine', hz(n), 0.025);
              note(music, hz(n + 12), t + 0.019 * j, 0.45, 0.011);
            });
          }
          if ([0, 3, 6].includes(i)) note(music, hz(ch[0] + (i === 3 ? 7 : 0)), t, 1.05, i === 0 ? 0.18 : 0.11, 'triangle');
          if (i === 0 || i === 4) note(music, 108, t, 0.3, 0.15, 'sine', 38);
          if (i % 2) brush(music, t, 0.12, 6800, 0.044);
          if (i === 2 || i === 6) brush(music, t, 0.2, 1800, 0.052, 700);
          const mel = [0, 0, 3, 0, 4, 0, 0, 2, 0, 4, 0, 1, 0, 0, 3, 0][(beat + Math.floor(b / 8) * 3) % 16];
          if (mel) {
            const p = hz(ch[mel] + 12);
            note(music, p, t, 1.25, 0.048);
            note(music, p, t + 0.52, 1.0, 0.013);
          }
        } else if (mode === 'highroller') {
          const ch = highChords[b % 4], t = next;
          if (i === 0 || i === 4) {
            note(music, 98, t, 0.24, 0.2, 'sine', 34);
            note(music, hz(ch[0]), t, 0.45, 0.14, 'sawtooth', hz(ch[0]), 0.012);
          }
          if (i === 2 || i === 6) brush(music, t, 0.14, 2400, 0.065, 850);
          brush(music, t, 0.065, 8200, i % 2 ? 0.048 : 0.026);
          const arp = ch[1 + (beat % 4)];
          note(music, hz(arp + (i % 3 === 0 ? 12 : 0)), t, 0.36, 0.042, 'triangle', hz(arp), 0.01);
          if (i === 0) ch.slice(2).forEach((n, j) => note(music, hz(n), t + j * 0.012, 1.8, 0.032, 'sine', hz(n), 0.04));
        } else {
          // Boss RPG Epic Track
          const ch = bossChords[b % 4], t = next;
          if (i === 0 || i === 3 || i === 6) note(music, 130, t, 0.28, i === 0 ? 0.24 : 0.16, 'sine', 36);
          if (i === 4) { brush(music, t, 0.22, 1600, 0.11, 420, 1.1); note(music, 180, t, 0.16, 0.09, 'triangle', 75); }
          if (i % 2 === 1) brush(music, t, 0.07, 5400, 0.045);
          note(music, hz(ch[0]), t, 0.26, 0.1, 'sawtooth', hz(ch[0]), 0.01);
          if (i === 0 || i === 4) {
            ch.slice(2).forEach(n => note(music, hz(n + (i === 4 ? 12 : 0)), t, 0.95, 0.038, 'sawtooth', hz(n), 0.035));
          }
          const motif = [4, 0, 3, 2, 4, 0, 2, 3][i];
          if (motif) note(music, hz(ch[motif] + 12), t, 0.34, 0.045, 'triangle');
        }
      }
      next += stepDur;
      beat++;
    }
  }

  for (const evt of ['pointerdown', 'keydown', 'click']) {
    document.addEventListener(evt, init, { capture: true, passive: true });
  }
  document.addEventListener('visibilitychange', () => {
    if (ctx) document.hidden ? ctx.suspend() : ctx.resume().catch(() => {});
  });
  mix();

  const btn = document.querySelector('#sound');
  if (btn) {
    btn.setAttribute('aria-label', 'Studio Audio & Ambiance');
    btn.title = 'Musique & Effets sonores';
    btn.onclick = () => {
      const tracks = [
        ['auto', 'Dynamique Auto (selon la table / Boss)'],
        ['lounge', 'Jazz Lounge Minuit (Monte-Carlo)'],
        ['highroller', 'Électro Luxe High-Roller'],
        ['boss', 'Thème Épique Chroniques & Boss']
      ];
      modal('Ambiance Sonore — Le Royal Gold', `
        <p>Synthèse Web Audio temps réel multi-pistes et bruitages physiques de table.</p>
        <label class="fieldlabel">Ambiance musicale
          <select id="trackPick">${tracks.map(([k, lbl]) => `<option value="${k}" ${settings.track === k ? 'selected' : ''}>${lbl}</option>`).join('')}</select>
        </label>
        ${[['music', 'Ambiance'], ['fx', 'Effets de table']].map(([k, lbl]) => `
          <label class="volume"><span>${lbl}</span>
            <input type="range" class="rgSlider" style="--pct:${settings[k]}%" min="0" max="100" value="${settings[k]}" id="vol_${k}">
            <output>${settings[k]} %</output>
          </label>`).join('')}
        <button class="primary" id="muteBtn">${settings.fx || settings.music ? 'Tout couper' : 'Réactiver le son'}</button>
      `);
      document.getElementById('trackPick').onchange = e => {
        settings.track = e.target.value;
        save();
        sfx('chip');
      };
      for (const k of ['music', 'fx']) {
        const el = document.getElementById('vol_' + k);
        el.oninput = () => {
          settings[k] = +el.value;
          el.style.setProperty('--pct', el.value + '%');
          el.nextElementSibling.textContent = el.value + ' %';
          mix();
          save();
          document.getElementById('muteBtn').textContent = settings.fx || settings.music ? 'Tout couper' : 'Réactiver le son';
        };
        el.onchange = () => sfx('chip');
      }
      document.getElementById('muteBtn').onclick = () => {
        const on = settings.fx || settings.music;
        settings.fx = on ? 0 : 70;
        settings.music = on ? 0 : 26;
        mix();
        save();
        document.getElementById('modal').close();
      };
    };
  }

  function sfx(kind, n = 1) {
    if (kind === 'mood') { activeMood = n || 'lounge'; return; }
    if (!ctx || !settings.fx) return;
    const t = ctx.currentTime;
    const ping = (f, delay = 0, d = 0.14, v = 0.09, type = 'sine', end = f) => note(fx, f, t + delay, d, v, type, end);

    if (kind === 'chip') {
      const pitch = Math.min(18, Math.max(0, Number(n) || 1));
      const base = 1620 + pitch * 52;
      ping(base, 0, 0.09, 0.085);
      ping(base * 1.41, 0.016, 0.075, 0.048);
      brush(fx, t, 0.048, 3300 + pitch * 80, 0.21);
      return;
    }
    if (kind === 'unbet') {
      ping(1240, 0, 0.08, 0.06, 'sine', 880);
      brush(fx, t, 0.045, 2200, 0.14);
      return;
    }
    if (kind === 'sweep') {
      brush(fx, t, 0.34, 1900, 0.22, 620, 1.1);
      for (let i = 0; i < 4; i++) ping(1450 + i * 110, i * 0.045, 0.06, 0.035);
      return;
    }
    if (kind === 'wheel') {
      const d = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.35 : 4.9;
      brush(fx, t, d * 0.95, 1320, 0.26, 230);
      brush(fx, t + d * 0.38, d * 0.5, 760, 0.14, 260);
      for (let a = 0; a < d * 0.78; a += 0.038 + 0.17 * (a / d) ** 2.6) {
        const p = a / d;
        brush(fx, t + a, 0.036, 2500 - p * 1300, 0.15);
        ping(1400 - 580 * p, a, 0.03, 0.03);
      }
      return;
    }
    if (kind === 'deflector') {
      ping(2950, 0, 0.11, 0.12, 'triangle', 2600);
      ping(4420, 0.008, 0.08, 0.07);
      brush(fx, t, 0.045, 5200, 0.25);
      return;
    }
    if (kind === 'pocket') {
      const strength = Math.max(0.25, Math.min(1.2, Number(n) || 0.8));
      ping(680 + strength * 240, 0, 0.085, 0.095 * strength, 'triangle', 420);
      brush(fx, t, 0.055, 1850, 0.22 * strength, 900);
      return;
    }
    if (kind === 'lightning') {
      brush(fx, t, 0.65, 3600, 0.38, 190, 0.8);
      ping(160, 0, 0.52, 0.24, 'sawtooth', 42);
      for (let i = 0; i < 5; i++) ping(1800 + Math.random() * 1800, i * 0.045, 0.07, 0.065, 'square');
      return;
    }
    if (kind === 'card' || kind === 'flip') {
      const count = Math.max(1, Math.min(8, Number(n) || 1));
      for (let i = 0; i < count; i++) {
        brush(fx, t + i * 0.095, 0.15, kind === 'flip' ? 5200 : 4400, 0.2, 700);
        ping(kind === 'flip' ? 240 : 185, i * 0.095 + 0.05, 0.065, 0.065);
      }
      return;
    }
    if (kind === 'reel') {
      brush(fx, t, 0.11, 780, 0.42);
      ping(250 + 85 * n, 0, 0.14, 0.09);
      ping(500 + 170 * n, 0.02, 0.17, 0.065);
      return;
    }
    if (kind === 'scatter') {
      [784, 1047, 1568].forEach((f, i) => ping(f, i * 0.055, 0.32, 0.1, 'triangle'));
      return;
    }
    if (kind === 'roll') {
      brush(fx, t, 1.35, 900, 0.16, 2500);
      for (let i = 0; i < 16; i++) ping(210 + i * 11, i * 0.07, 0.04, 0.045);
      return;
    }
    if (kind === 'peg') {
      const f = 1150 + ((Number(n) || 0) % 12) * 95;
      ping(f, 0, 0.065, 0.055, 'sine');
      return;
    }
    if (kind === 'bucket') {
      const m = Number(n) || 1;
      if (m >= 10) [587, 880, 1175, 1760].forEach((f, i) => ping(f, i * 0.055, 0.35, 0.11, 'triangle'));
      else if (m >= 1) [523, 659, 784].forEach((f, i) => ping(f, i * 0.05, 0.22, 0.08));
      else ping(240, 0, 0.16, 0.07, 'sine', 175);
      return;
    }
    if (kind === 'crashTick') {
      const m = Math.min(40, Math.max(1, Number(n) || 1));
      ping(320 + m * 28, 0, 0.09, 0.038, 'triangle');
      return;
    }
    if (kind === 'boom') {
      brush(fx, t, 0.85, 620, 0.45, 70, 0.7);
      ping(135, 0, 0.65, 0.28, 'sawtooth', 32);
      return;
    }
    if (kind === 'cashout') {
      [659, 880, 1175, 1568].forEach((f, i) => ping(f, i * 0.055, 0.34, 0.11, 'triangle'));
      brush(fx, t + 0.08, 0.25, 4800, 0.14);
      return;
    }
    if (kind === 'dice') {
      for (let i = 0; i < 4; i++) {
        brush(fx, t + i * 0.055, 0.045, 2900 + i * 320, 0.2);
        ping(920 + i * 190, i * 0.055, 0.05, 0.065);
      }
      return;
    }
    if (kind === 'sword' || kind === 'crit') {
      brush(fx, t, 0.18, 4200, 0.34, 800);
      ping(kind === 'crit' ? 280 : 190, 0, 0.24, 0.2, 'sawtooth', 65);
      if (kind === 'crit') [880, 1319, 1760].forEach((f, i) => ping(f, i * 0.04, 0.28, 0.11, 'triangle'));
      return;
    }
    if (kind === 'shield') {
      [440, 659, 880].forEach((f, i) => ping(f, i * 0.04, 0.28, 0.085, 'sine'));
      return;
    }
    if (kind === 'coinRain' || kind === 'bigwin' || kind === 'jackpot') {
      const notes = kind === 'jackpot'
        ? [523, 659, 784, 1047, 1319, 1568, 2093]
        : [523, 659, 784, 1047, 1319];
      notes.forEach((f, i) => {
        ping(f, i * 0.08, 0.55, 0.12, 'triangle');
        ping(f * 0.5, i * 0.08, 0.5, 0.07, 'sine');
      });
      for (let i = 0; i < (kind === 'jackpot' ? 18 : 10); i++) {
        ping(1900 + (i % 5) * 260, 0.18 + i * 0.065, 0.09, 0.055);
      }
      return;
    }
    const phrase = ({
      win: [523, 659, 784, 1047],
      up: [392, 494, 587, 784, 988, 1175],
      levelup: [440, 554, 659, 880, 1109, 1319],
      relic: [587, 740, 880, 1175, 1480],
      hit: [660, 988],
      miss: [220, 165],
      draw: [330, 392],
      lose: [247, 196]
    })[kind] || [440];
    phrase.forEach((f, i) => ping(f, 0.08 * i, 0.42, 0.09));
  }

  return sfx;
}
