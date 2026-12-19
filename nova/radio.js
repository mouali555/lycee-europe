// Lecteur facultatif. Aucune requête audio avant une action sur le lecteur.
const LIVE_STREAM_URL = 'https://stream.radioparadise.com/rock-128';
const FALLBACK_INVIDIOUS = ['https://yt.chocolatemoo53.com'];

function parseSpotifyInput(raw) {
  const txt = String(raw || '').trim();
  const urlMatch = txt.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(artist|track|album|playlist)\/([a-zA-Z0-9]+)/);
  if (urlMatch) return `${urlMatch[1]}/${urlMatch[2]}`;
  const uriMatch = txt.match(/spotify:(artist|track|album|playlist):([a-zA-Z0-9]+)/);
  if (uriMatch) return `${uriMatch[1]}/${uriMatch[2]}`;
  return null;
}

function parseYouTubeId(raw) {
  const txt = String(raw || '').trim();
  const m = txt.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : null;
}

let ytApiPromise = null;
function loadYouTubeAPI() {
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;
  ytApiPromise = new Promise((resolve, reject) => {
    const timeout = setTimeout(() => { ytApiPromise = null; reject(new Error("YouTube indisponible")); }, 9000);
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      clearTimeout(timeout);
      prev?.();
      resolve(window.YT);
    };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.async = true;
    s.onerror = () => { clearTimeout(timeout); ytApiPromise = null; reject(new Error('YouTube indisponible')); };
    document.head.appendChild(s);
  });
  return ytApiPromise;
}

async function searchFullTracks(query) {
  // 1. Découverte dynamique d'instances Invidious CORS actives + fallback connu
  const nodes = [...FALLBACK_INVIDIOUS];
  try {
    const instRes = await fetch('https://api.invidious.io/instances.json?sort_by=health', { signal: AbortSignal.timeout(2500) });
    if (instRes.ok) {
      const list = await instRes.json();
      for (const [host, meta] of list) {
        if (meta && meta.api && meta.cors && meta.type === 'https') {
          const url = `https://${host}`;
          if (!nodes.includes(url)) nodes.push(url);
          if (nodes.length >= 5) break;
        }
      }
    }
  } catch {}

  for (const base of nodes) {
    try {
      const r = await fetch(`${base}/api/v1/search?q=${encodeURIComponent(query)}&type=video`, { signal: AbortSignal.timeout(4500) });
      if (!r.ok) continue;
      const items = await r.json();
      if (Array.isArray(items) && items.length) {
        return items.filter(v => v.videoId && v.lengthSeconds > 30 && v.lengthSeconds < 1200).slice(0, 6).map(v => ({
          kind: 'yt',
          id: v.videoId,
          title: v.title,
          artist: v.author || 'YouTube',
          duration: v.lengthSeconds || 210,
          thumb: (v.videoThumbnails && v.videoThumbnails[0]?.url) || `https://i.ytimg.com/vi/${v.videoId}/mqdefault.jpg`
        }));
      }
    } catch {}
  }

  // 2. Fallback complet Audius (titres complets MP3)
  try {
    const ar = await fetch(`https://discoveryprovider.audius.co/v1/tracks/search?query=${encodeURIComponent(query)}&app_name=royalgold`, { signal: AbortSignal.timeout(4500) });
    if (ar.ok) {
      const aj = await ar.json();
      const tracks = (aj.data || []).slice(0, 6);
      if (tracks.length) {
        return tracks.map(t => ({
          kind: 'audio',
          url: `https://discoveryprovider.audius.co/v1/tracks/${t.id}/stream?app_name=royalgold`,
          title: t.title,
          artist: t.user?.name || 'Audius',
          duration: t.duration || 210,
          thumb: t.artwork?.['150x150'] || ''
        }));
      }
    }
  } catch {}

  return [];
}

export function initMusicDock({ store }) {
  const { data, save } = store;
  const rState = data.radio;

  const audio = new Audio();
  audio.crossOrigin = 'anonymous';
  audio.preload = 'none';
  audio.volume = Math.max(0, Math.min(1, (rState.volume ?? 45) / 100));

  let ytPlayer = null;
  let isPlaying = false;
  let request = 0;
  let playToken = 0;
  let lastSpotifySrc = '';

  const dock = document.createElement('aside');
  dock.id = 'musicDock';
  dock.setAttribute('aria-label','Musique');
  dock.className = 'musicDock' + (rState.open ? ' expanded' : '');
  dock.innerHTML = `
    <div class="mdHeader">
      <button id="mdPlayBtn" class="mdPlayBtn" title="Lecture / Pause">▶</button>
      <div class="mdTitle" id="mdToggleExpand">
        <small id="mdSubTxt">EN DIRECT</small>
        <strong id="mdTitleTxt">Radio Casino</strong>
      </div>
      <button id="mdExpandBtn" class="mdExpandBtn" title="Fermer le lecteur" aria-label="Fermer le lecteur">×</button>
    </div>

    <div class="mdVolBar">
      <div class="mdVolWrap">
        <span class="mdVolIcon"><svg class="icon" aria-hidden="true"><use href="/nova/icons.svg?v=rg13#volume-2"/></svg></span>
        <input type="range" id="mdVolInp" class="rgSlider" min="0" max="100" value="${rState.volume ?? 45}" aria-label="Volume">
        <b id="mdVolPct">${rState.volume ?? 45}%</b>
      </div>
    </div>

    <div class="mdBody" id="mdBody">
      <form class="mdSearchRow" id="mdSearchForm">
        <input id="mdSearchInp" placeholder="Titre ou lien YouTube / Spotify" aria-label="Titre ou lien YouTube ou Spotify" autocomplete="off">
        <button type="submit" class="qBtn gold">OK</button>
      </form>

      <div class="mdQuickActions">
        <button type="button" id="mdLiveBtn" class="qBtn on">Radio en direct</button>
      </div>

      <div id="mdResults" class="mdResults" hidden></div>

      <div id="mdSpotBox" class="mdSpotBox" hidden>
        <iframe
          id="mdSpotFrame"
          class="mdSpotFrame"
          width="100%"
          height="152"
          frameBorder="0"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy">
        </iframe>
      </div>
    </div>
  `;
  document.body.appendChild(dock);

  const ytBox = document.createElement('div');
  ytBox.id = 'mdYtBox';
  ytBox.className = 'mdYtBox';
  ytBox.setAttribute('aria-hidden', 'true');
  ytBox.innerHTML = '<div id="mdYtHost"></div>';
  document.body.appendChild(ytBox);

  const playBtn = document.getElementById('mdPlayBtn');
  const subEl = document.getElementById('mdSubTxt');
  const titleEl = document.getElementById('mdTitleTxt');
  const expandBtn = document.getElementById('mdExpandBtn');
  const searchForm = document.getElementById('mdSearchForm');
  const searchInp = document.getElementById('mdSearchInp');
  const liveBtn = document.getElementById('mdLiveBtn');
  const volInp = document.getElementById('mdVolInp');
  const volPct = document.getElementById('mdVolPct');
  const resultsEl = document.getElementById('mdResults');
  const spotBox = document.getElementById('mdSpotBox');
  const spotFrame = document.getElementById('mdSpotFrame');

  const syncSlider = el => el.style.setProperty('--pct', (Number(el.value) || 0) + '%');
  syncSlider(volInp);

  function syncUI() {
    dock.classList.toggle('expanded', !!rState.open);
    dock.inert = !rState.open;

    if (rState.mode === 'spotify') {
      playBtn.textContent = lastSpotifySrc ? '■' : '▶';
      playBtn.classList.add('playing');
      subEl.textContent = 'SPOTIFY';
      titleEl.textContent = 'Lecteur Spotify';
      liveBtn.classList.remove('on');
      spotBox.hidden = !lastSpotifySrc;
      resultsEl.hidden = true;
    } else if (rState.mode === 'yt') {
      playBtn.textContent = isPlaying ? '❚❚' : '▶';
      playBtn.classList.toggle('playing', isPlaying);
      subEl.textContent = isPlaying ? (rState.trackArtist || 'MUSIQUE COMPLÈTE') : 'EN PAUSE';
      titleEl.textContent = rState.trackTitle || 'Musique YouTube';
      liveBtn.classList.remove('on');
      spotBox.hidden = true;
    } else {
      playBtn.textContent = isPlaying ? '❚❚' : '▶';
      playBtn.classList.toggle('playing', isPlaying);
      const label = rState.mode === 'track' && rState.trackTitle ? rState.trackTitle : 'Radio En Direct';
      const sub = rState.mode === 'track' && rState.trackArtist ? rState.trackArtist : 'DIRECT 24/7';
      subEl.textContent = isPlaying ? sub : `${sub} · Pause`;
      titleEl.textContent = label;
      liveBtn.classList.toggle('on', rState.mode === 'live');
      spotBox.hidden = true;
    }
  }

  function stopYT() {
    try { ytPlayer?.pauseVideo?.(); } catch {}
  }

  async function playYouTubeTrack(track, fromRestore = false) {
    const token = ++playToken;
    audio.pause();
    audio.onloadedmetadata = null;
    clearSpotify();
    rState.mode = 'yt';
    rState.paused = false;
    rState.trackVideoId = track.id;
    rState.trackTitle = track.title;
    rState.trackArtist = track.artist;
    rState.trackDuration = track.duration || 210;
    if (!fromRestore) rState.trackStartedAt = Date.now();
    save();

    const offsetSec = fromRestore
      ? Math.floor(Math.max(0, (Date.now() - (rState.trackStartedAt || Date.now())) / 1000)) % Math.max(30, rState.trackDuration)
      : 0;

    spotBox.hidden = true;
    isPlaying = true;
    syncUI();

    try {
      const YT = await loadYouTubeAPI();
      if (token !== playToken || rState.mode !== 'yt' || rState.paused) return;
      if (ytPlayer && typeof ytPlayer.loadVideoById === 'function') {
        ytPlayer.loadVideoById({ videoId: track.id, startSeconds: offsetSec });
        ytPlayer.setVolume(rState.volume ?? 45);
      } else {
        ytPlayer = new YT.Player('mdYtHost', {
          height: '200',
          width: '200',
          videoId: track.id,
          playerVars: { autoplay: 1, start: offsetSec, loop: 1, playlist: track.id, modestbranding: 1, rel: 0 },
          events: {
            onReady(ev) {
              ev.target.setVolume(rState.volume ?? 45);
              if (rState.mode === 'yt' && !rState.paused) ev.target.playVideo();
              else ev.target.pauseVideo();
            },
            onStateChange(ev) {
              if (rState.mode !== 'yt') return;
              if (ev.data === YT.PlayerState.PLAYING) { isPlaying = true; syncUI(); }
              else if (ev.data === YT.PlayerState.PAUSED) { isPlaying = false; syncUI(); }
              else if (ev.data === YT.PlayerState.ENDED) { ev.target.seekTo(0); ev.target.playVideo(); }
            },
            onError() {
              if (rState.mode === 'yt') unavailable();
            }
          }
        });
      }
    } catch {
      if (token === playToken) unavailable();
    }
  }

  function unavailable() {
    pauseAll();
    subEl.textContent = 'Lecture indisponible';
  }

  function clearSpotify() {
    if (!lastSpotifySrc) return;
    spotFrame.removeAttribute('src');
    lastSpotifySrc = '';
  }
  audio.addEventListener('error', () => {
    if (['live', 'track'].includes(rState.mode) && !rState.paused) unavailable();
  });

  function startAudioPlayback(fromUserGesture = false) {
    if (rState.paused && !fromUserGesture) return;
    const token = ++playToken;
    clearSpotify();
    stopYT();
    audio.onloadedmetadata = null;
    audio.volume = Math.max(0, Math.min(1, (rState.volume ?? 45) / 100));

    if (rState.mode === 'track' && rState.trackUrl) {
      audio.loop = true;
      if (audio.src !== rState.trackUrl) {
        audio.src = rState.trackUrl;
        audio.load();
      }
      const seekAndPlay = () => {
        const dur = audio.duration && isFinite(audio.duration) ? audio.duration : (rState.trackDuration || 210);
        const elapsed = Math.max(0, (Date.now() - (rState.trackStartedAt || Date.now())) / 1000);
        try { audio.currentTime = elapsed % dur; } catch {}
        audio.play().then(() => { if (token === playToken) { isPlaying = true; syncUI(); } }).catch(() => { if (token === playToken) unavailable(); });
      };
      if (audio.readyState >= 1) seekAndPlay();
      else {
        audio.onloadedmetadata = () => { audio.onloadedmetadata = null; seekAndPlay(); };
        audio.play().catch(() => { if (token === playToken) unavailable(); });
      }
      return;
    }

    rState.mode = 'live';
    audio.loop = false;
    const liveUrl = `${LIVE_STREAM_URL}?live=${Math.floor(Date.now() / 5000)}`;
    if (!audio.src || !audio.src.startsWith(LIVE_STREAM_URL) || fromUserGesture) {
      audio.src = liveUrl;
      audio.load();
    }
    audio.play().then(() => { if (token === playToken) { isPlaying = true; syncUI(); } }).catch(() => { if (token === playToken) unavailable(); });
  }

  function pauseAll() {
    ++playToken;
    audio.onloadedmetadata = null;
    rState.paused = true;
    save();
    audio.pause();
    stopYT();
    isPlaying = false;
    syncUI();
  }

  function loadSpotify(uri) {
    ++playToken;
    audio.onloadedmetadata = null;
    audio.pause();
    stopYT();
    isPlaying = false;
    rState.mode = 'spotify';
    rState.paused = false;
    rState.spotifyUri = uri;
    save();
    const targetSrc = `https://open.spotify.com/embed/${uri}?utm_source=generator&theme=0`;
    if (lastSpotifySrc !== targetSrc) {
      lastSpotifySrc = targetSrc;
      spotFrame.src = targetSrc;
    }
    syncUI();
  }

  playBtn.onclick = () => {
    if (rState.mode === 'spotify') {
      if (!lastSpotifySrc) loadSpotify(rState.spotifyUri);
      else {
        clearSpotify();
        rState.mode = 'live';
        pauseAll();
      }
      return;
    }
    if (rState.mode === 'yt') {
      if (isPlaying) pauseAll();
      else {
        rState.paused = false;
        save();
        if (!ytPlayer?.playVideo) return playYouTubeTrack({ id: rState.trackVideoId, title: rState.trackTitle, artist: rState.trackArtist, duration: rState.trackDuration }, true);
        try { ytPlayer.playVideo(); isPlaying = true; syncUI(); }
        catch { playYouTubeTrack({ id: rState.trackVideoId, title: rState.trackTitle, artist: rState.trackArtist, duration: rState.trackDuration }, true); }
      }
      return;
    }
    if (isPlaying) pauseAll();
    else { rState.paused = false; save(); startAudioPlayback(true); }
  };

  function closePanel() {
    const focused = dock.contains(document.activeElement);
    rState.open = false;
    syncUI();
    if (focused) document.getElementById('menuBtn').focus({preventScroll:true});
  }
  expandBtn.onclick = closePanel;
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && rState.open) closePanel();
  });
  document.addEventListener('pointerdown', e => {
    if (rState.open && !dock.contains(e.target)) closePanel();
  }, true);

  liveBtn.onclick = () => {
    request++;
    resultsEl.hidden = true;
    rState.mode = 'live';
    rState.paused = false;
    save();
    startAudioPlayback(true);
  };

  volInp.oninput = () => {
    const v = Math.max(0, Math.min(100, Number(volInp.value) || 0));
    rState.volume = v;
    audio.volume = v / 100;
    try { ytPlayer?.setVolume?.(v); } catch {}
    volPct.textContent = v + '%';
    syncSlider(volInp);
    save();
  };

  searchForm.onsubmit = async e => {
    e.preventDefault();
    const q = searchInp.value.trim();
    if (!q) return;

    const requestId = ++request;
    const sp = parseSpotifyInput(q);
    if (sp) { loadSpotify(sp); return; }

    const ytId = parseYouTubeId(q);
    if (ytId) {
      resultsEl.hidden = true;
      playYouTubeTrack({ id: ytId, title: 'Lien YouTube', artist: 'Musique complète', duration: 240 }, false);
      return;
    }

    resultsEl.hidden = false;
    resultsEl.innerHTML = '<div class="mdSearching">Recherche du titre complet…</div>';

    const tracks = await searchFullTracks(q);
    if (requestId !== request) return;
    if (!tracks.length) {
      resultsEl.innerHTML = '<div class="mdSearching">Aucun résultat · Colle un lien YouTube ou Spotify.</div>';
      return;
    }

    resultsEl.innerHTML = tracks.map((t, idx) => {
      const mins = Math.floor((t.duration || 0) / 60);
      const secs = String((t.duration || 0) % 60).padStart(2, '0');
      return `
        <button type="button" class="mdTrackItem" data-tr-idx="${idx}">
          <img src="${escapeHTML(String(t.thumb).startsWith('https://') ? t.thumb : '')}" alt="">
          <div>
            <b>${escapeHTML(t.title)}</b>
            <small>${escapeHTML(t.artist)} · ${mins}:${secs}</small>
          </div>
          <span>▶</span>
        </button>`;
    }).join('');

    resultsEl.querySelectorAll('[data-tr-idx]').forEach(btn => {
      btn.onclick = () => {
        const t = tracks[+btn.dataset.trIdx];
        if (t.kind === 'yt') {
          playYouTubeTrack(t, false);
        } else {
          rState.mode = 'track';
          rState.paused = false;
          rState.trackUrl = t.url;
          rState.trackTitle = t.title;
          rState.trackArtist = t.artist;
          rState.trackDuration = t.duration || 210;
          rState.trackStartedAt = Date.now();
          save();
          startAudioPlayback(true);
        }
      };
    });
  };

  if (rState.mode === 'spotify' && !/^(artist|track|album|playlist)\/[a-zA-Z0-9]+$/.test(rState.spotifyUri)) rState.mode = 'live';
  if (rState.mode === 'yt' && !/^[a-zA-Z0-9_-]{11}$/.test(rState.trackVideoId)) rState.mode = 'live';
  if (rState.mode === 'track' && !String(rState.trackUrl).startsWith('https://')) rState.mode = 'live';
  syncUI();

  return {
    closePanel,
    openPanel() {
      rState.open = true;
      syncUI();
      searchInp.focus({preventScroll:true});
    }
  };
}

function escapeHTML(v) {
  return String(v ?? '').replaceAll('&', '&amp;').replaceAll('"','&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}


