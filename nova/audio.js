// LE ROYAL GOLD — Moteur d'Effets Sonores de Table Uniquement (Aucune musique synthé en conflit avec le lecteur Radio/Spotify !)
export function studio(data) {
  let ctx, fx, noise;
  const settings = (data.mix ??= { fx: 70 });
  settings.music = 0; // Garantit zéro superposition musicale avec la Radio/Spotify

  function init() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) {
      ctx = new AC();
      fx = ctx.createGain();
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.ratio.value = 6;
      comp.connect(ctx.destination);
      fx.connect(comp);
      noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const ch = noise.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = 2 * Math.random() - 1;
      fx.gain.value = (settings.fx ?? 70) / 100;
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

  for (const evt of ['pointerdown', 'keydown', 'click']) {
    document.addEventListener(evt, init, { capture: true, passive: true });
  }
  document.addEventListener('visibilitychange', () => {
    if (ctx) document.hidden ? ctx.suspend() : ctx.resume().catch(() => {});
  });

  function sfx(kind, n = 1) {
    if (kind === 'mood') return;
    if (!ctx || !settings.fx) return;
    fx.gain.setTargetAtTime((settings.fx ?? 70) / 100, ctx.currentTime, 0.02);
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
      brush(fx, t, 0.32, 1900, 0.2, 620, 1.1);
      for (let i = 0; i < 4; i++) ping(1450 + i * 110, i * 0.045, 0.06, 0.035);
      return;
    }
    if (kind === 'wheel') {
      const d = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.35 : 5.2;
      brush(fx, t, d * 0.9, 1320, 0.24, 230);
      for (let a = 0; a < d * 0.72; a += 0.042 + 0.17 * (a / d) ** 2.6) {
        const p = a / d;
        brush(fx, t + a, 0.035, 2400 - p * 1200, 0.13);
      }
      return;
    }
    if (kind === 'deflector') {
      ping(2950, 0, 0.11, 0.12, 'triangle', 2600);
      brush(fx, t, 0.045, 5200, 0.22);
      return;
    }
    if (kind === 'pocket') {
      const strength = Math.max(0.25, Math.min(1.2, Number(n) || 0.8));
      ping(680 + strength * 240, 0, 0.085, 0.095 * strength, 'triangle', 420);
      brush(fx, t, 0.055, 1850, 0.2 * strength, 900);
      return;
    }
    if (kind === 'lightning') {
      brush(fx, t, 0.6, 3600, 0.34, 190, 0.8);
      ping(160, 0, 0.45, 0.22, 'sawtooth', 42);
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
      brush(fx, t, 0.11, 780, 0.4);
      ping(250 + 85 * n, 0, 0.14, 0.09);
      return;
    }
    if (kind === 'scatter') {
      [784, 1047, 1568].forEach((f, i) => ping(f, i * 0.055, 0.32, 0.1, 'triangle'));
      return;
    }
    if (kind === 'roll') {
      brush(fx, t, 1.25, 900, 0.15, 2500);
      return;
    }
    if (kind === 'peg') {
      ping(1150 + ((Number(n) || 0) % 12) * 95, 0, 0.06, 0.05, 'sine');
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
      ping(320 + Math.min(40, Math.max(1, Number(n) || 1)) * 28, 0, 0.09, 0.038, 'triangle');
      return;
    }
    if (kind === 'boom') {
      brush(fx, t, 0.8, 620, 0.4, 70, 0.7);
      ping(135, 0, 0.6, 0.26, 'sawtooth', 32);
      return;
    }
    if (kind === 'cashout') {
      [659, 880, 1175, 1568].forEach((f, i) => ping(f, i * 0.055, 0.34, 0.11, 'triangle'));
      return;
    }
    if (kind === 'dice') {
      for (let i = 0; i < 3; i++) ping(920 + i * 190, i * 0.055, 0.05, 0.065);
      return;
    }
    if (kind === 'sword' || kind === 'crit') {
      brush(fx, t, 0.16, 4200, 0.32, 800);
      ping(kind === 'crit' ? 280 : 190, 0, 0.22, 0.19, 'sawtooth', 65);
      return;
    }
    if (kind === 'shield') {
      [440, 659, 880].forEach((f, i) => ping(f, i * 0.04, 0.26, 0.085, 'sine'));
      return;
    }
    if (kind === 'coinRain' || kind === 'bigwin' || kind === 'jackpot') {
      [523, 659, 784, 1047, 1319].forEach((f, i) => ping(f, i * 0.08, 0.5, 0.11, 'triangle'));
      return;
    }
    const phrase = ({
      win: [523, 659, 784, 1047],
      up: [392, 494, 587, 784, 988],
      levelup: [440, 554, 659, 880, 1109],
      relic: [587, 740, 880, 1175],
      hit: [660, 988],
      miss: [220, 165],
      draw: [330, 392],
      lose: [247, 196]
    })[kind] || [440];
    phrase.forEach((f, i) => ping(f, 0.08 * i, 0.4, 0.085));
  }

  return sfx;
}
