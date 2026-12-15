// LE ROYAL GOLD — Musique En Direct Continue (reprise automatique + curseur temps réel sur rafraîchissement + Spotify persistant)
const LIVE_STREAM_URL = 'https://stream.radioparadise.com/rock-128';

function parseSpotifyInput(raw) {
  const txt = String(raw || '').trim();
  if (!txt) return null;
  const urlMatch = txt.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(artist|track|album|playlist)\/([a-zA-Z0-9]+)/);
  if (urlMatch) return `${urlMatch[1]}/${urlMatch[2]}`;
  const uriMatch = txt.match(/spotify:(artist|track|album|playlist):([a-zA-Z0-9]+)/);
  if (uriMatch) return `${uriMatch[1]}/${uriMatch[2]}`;
  return null;
}

export function initMusicDock({ store }) {
  const { data, save } = store;
  const rState = data.radio;

  const audio = new Audio();
  audio.crossOrigin = 'anonymous';
  audio.preload = 'none';
  audio.volume = Math.max(0, Math.min(1, (rState.volume ?? 45) / 100));

  let isPlaying = false;
  let hasGestured = false;
  let lastSpotifySrc = '';

  const dock = document.createElement('aside');
  dock.id = 'musicDock';
  dock.className = 'musicDock' + (rState.open ? ' expanded' : '');
  dock.innerHTML = `
    <div class="mdHeader">
      <button id="mdPlayBtn" class="mdPlayBtn" title="Lecture / Pause">▶</button>
      <div class="mdTitle" id="mdToggleExpand">
        <small id="mdSubTxt">EN DIRECT</small>
        <strong id="mdTitleTxt">Radio Casino</strong>
      </div>
      <button id="mdExpandBtn" class="mdExpandBtn" title="Ouvrir / Réduire">▴</button>
    </div>

    <div class="mdBody" id="mdBody">
      <form class="mdSearchRow" id="mdSearchForm">
        <input id="mdSearchInp" placeholder="Écris une musique ou colle un lien Spotify…" autocomplete="off">
        <button type="submit" class="qBtn gold">OK</button>
      </form>

      <div class="mdQuickActions">
        <button type="button" id="mdLiveBtn" class="qBtn on">📻 Direct</button>
        <div class="mdVolWrap">
          <span class="mdVolIcon">🔊</span>
          <input type="range" id="mdVolInp" class="rgSlider" min="0" max="100" value="${rState.volume ?? 45}" aria-label="Volume">
          <b id="mdVolPct">${rState.volume ?? 45}%</b>
        </div>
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
    expandBtn.textContent = rState.open ? '▾' : '▴';

    if (rState.mode === 'spotify') {
      playBtn.textContent = '🎵';
      playBtn.classList.add('playing');
      subEl.textContent = 'SPOTIFY';
      titleEl.textContent = 'Spotify en lecture';
      liveBtn.classList.remove('on');
      spotBox.hidden = false;
      resultsEl.hidden = true;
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

  function startPlayback(fromUserGesture = false) {
    if (rState.paused && !fromUserGesture) return;
    audio.volume = Math.max(0, Math.min(1, (rState.volume ?? 45) / 100));

    if (rState.mode === 'track' && rState.trackUrl) {
      audio.loop = true;
      if (audio.src !== rState.trackUrl) {
        audio.src = rState.trackUrl;
        audio.load();
      }
      const seekAndPlay = () => {
        // Reprend EXACTEMENT au temps écoulé comme si la musique avait tourné en continu pendant le rafraîchissement !
        const dur = audio.duration && isFinite(audio.duration) ? audio.duration : 29.5;
        const elapsed = Math.max(0, (Date.now() - (rState.trackStartedAt || Date.now())) / 1000);
        try { audio.currentTime = elapsed % dur; } catch {}
        audio.play().then(() => {
          isPlaying = true;
          syncUI();
        }).catch(() => {
          isPlaying = false;
          syncUI();
        });
      };
      if (audio.readyState >= 1) seekAndPlay();
      else {
        audio.onloadedmetadata = () => { audio.onloadedmetadata = null; seekAndPlay(); };
        audio.play().catch(() => {});
      }
      return;
    }

    // Mode Radio Direct 24/7 : URL avec cache-buster pour attraper le vrai flux en direct immédiat
    rState.mode = 'live';
    audio.loop = false;
    const liveUrl = `${LIVE_STREAM_URL}?live=${Math.floor(Date.now() / 5000)}`;
    if (!audio.src || !audio.src.startsWith(LIVE_STREAM_URL) || fromUserGesture) {
      audio.src = liveUrl;
      audio.load();
    }
    audio.play().then(() => {
      isPlaying = true;
      syncUI();
    }).catch(() => {
      isPlaying = false;
      syncUI();
    });
  }

  function pausePlayback() {
    rState.paused = true;
    save();
    audio.pause();
    isPlaying = false;
    syncUI();
  }

  function selectTrack(t) {
    rState.mode = 'track';
    rState.paused = false;
    rState.trackUrl = t.previewUrl;
    rState.trackTitle = t.trackName;
    rState.trackArtist = t.artistName;
    rState.trackStartedAt = Date.now();
    save();
    startPlayback(true);
  }

  function loadSpotify(uri) {
    audio.pause();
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
      rState.open = !rState.open;
      save();
      syncUI();
      return;
    }
    if (isPlaying) pausePlayback();
    else {
      rState.paused = false;
      save();
      startPlayback(true);
    }
  };

  expandBtn.onclick = document.getElementById('mdToggleExpand').onclick = () => {
    rState.open = !rState.open;
    save();
    syncUI();
  };

  liveBtn.onclick = () => {
    resultsEl.hidden = true;
    rState.mode = 'live';
    rState.paused = false;
    save();
    startPlayback(true);
  };

  volInp.oninput = () => {
    const v = Math.max(0, Math.min(100, Number(volInp.value) || 0));
    rState.volume = v;
    audio.volume = v / 100;
    volPct.textContent = v + '%';
    syncSlider(volInp);
    save();
  };

  searchForm.onsubmit = async e => {
    e.preventDefault();
    const q = searchInp.value.trim();
    if (!q) return;

    const sp = parseSpotifyInput(q);
    if (sp) { loadSpotify(sp); return; }

    resultsEl.hidden = false;
    resultsEl.innerHTML = '<div class="mdSearching">Recherche…</div>';
    try {
      const res = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(q)}&entity=song&limit=5`);
      const json = await res.json();
      const tracks = (json.results || []).filter(t => t.previewUrl);
      if (!tracks.length) {
        resultsEl.innerHTML = '<div class="mdSearching">Aucun résultat · Essaie un autre titre ou un lien Spotify.</div>';
        return;
      }
      resultsEl.innerHTML = tracks.map((t, idx) => `
        <button type="button" class="mdTrackItem" data-tr-idx="${idx}">
          <img src="${t.artworkUrl60 || ''}" alt="">
          <div><b>${escapeHTML(t.trackName)}</b><small>${escapeHTML(t.artistName)}</small></div>
          <span>▶</span>
        </button>
      `).join('');
      resultsEl.querySelectorAll('[data-tr-idx]').forEach(btn => {
        btn.onclick = () => selectTrack(tracks[+btn.dataset.trIdx]);
      });
    } catch {
      resultsEl.innerHTML = '<div class="mdSearching">Recherche indisponible.</div>';
    }
  };

  // Reprise automatique au chargement de la page (sans repartir à 0s) !
  if (rState.mode === 'spotify' && rState.spotifyUri) {
    loadSpotify(rState.spotifyUri);
  } else {
    syncUI();
    if (!rState.paused) {
      startPlayback(false); // Tente le direct immédiat ; si bloqué par le navigateur, reprend au 1er toucher
      document.addEventListener('pointerdown', () => {
        if (hasGestured) return;
        hasGestured = true;
        if (!rState.paused && rState.mode !== 'spotify' && !isPlaying) {
          startPlayback(true);
        }
      }, { once: true, capture: true, passive: true });
    }
  }

  return {
    openPanel() {
      rState.open = true;
      save();
      syncUI();
      setTimeout(() => searchInp?.focus(), 60);
    }
  };
}

function escapeHTML(v) {
  return String(v ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}
