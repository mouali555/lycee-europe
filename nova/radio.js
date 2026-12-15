// LE ROYAL GOLD — Lecteur Musical Simplifié & Persistant :
// - Ne coupe JAMAIS la musique (ni Radio, ni Spotify, ni Recherche) quand on réduit avec la flèche !
// - Zéro playlist imposée : un champ simple pour écrire ta musique et la jouer sur le site, ou coller un lien Spotify, ou écouter le Direct.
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

export function initMusicDock({ store, notify }) {
  const { data, save } = store;
  const rState = data.radio;

  const audio = new Audio();
  audio.crossOrigin = 'anonymous';
  audio.preload = 'none';
  audio.volume = Math.max(0, Math.min(1, (rState.volume ?? 45) / 100));

  let isPlaying = false;
  let currentLabel = 'Musique En Direct';
  let currentSub = 'RADIO LIVE';
  let hasAutoStarted = false;
  let userPaused = false;
  let lastSpotifySrc = '';

  const dock = document.createElement('aside');
  dock.id = 'musicDock';
  dock.className = 'musicDock' + (rState.open ? ' expanded' : '');
  dock.innerHTML = `
    <div class="mdHeader">
      <button id="mdPlayBtn" class="mdPlayBtn" title="Lecture / Pause">▶</button>
      <div class="mdTitle" id="mdToggleExpand">
        <small id="mdSubTxt">RADIO LIVE</small>
        <strong id="mdTitleTxt">Musique En Direct</strong>
      </div>
      <button id="mdExpandBtn" class="mdExpandBtn" title="Ouvrir / Réduire">▴</button>
    </div>

    <div class="mdBody" id="mdBody">
      <form class="mdSearchRow" id="mdSearchForm">
        <input id="mdSearchInp" placeholder="Écris une musique ou colle un lien Spotify…" autocomplete="off">
        <button type="submit" class="qBtn gold">Chercher</button>
      </form>

      <div class="mdQuickActions">
        <button type="button" id="mdLiveBtn" class="qBtn on">📻 Radio Direct</button>
        <div class="mdVolWrap">
          <span class="mdVolIcon">🔊</span>
          <input type="range" id="mdVolInp" class="rgSlider" min="0" max="100" value="${rState.volume ?? 45}" aria-label="Volume musique">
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

  function syncSliderVisual(el) {
    const val = Number(el.value) || 0;
    el.style.setProperty('--pct', val + '%');
  }
  syncSliderVisual(volInp);

  function syncUI() {
    dock.classList.toggle('expanded', !!rState.open);
    expandBtn.textContent = rState.open ? '▾' : '▴';

    if (rState.mode === 'spotify') {
      playBtn.textContent = '🎵';
      playBtn.classList.add('playing');
      subEl.textContent = 'SPOTIFY ACTIF';
      titleEl.textContent = 'Lecteur Spotify intégré';
      liveBtn.classList.remove('on');
      spotBox.hidden = false;
      resultsEl.hidden = true;
    } else {
      playBtn.textContent = isPlaying ? '❚❚' : '▶';
      playBtn.classList.toggle('playing', isPlaying);
      subEl.textContent = isPlaying ? currentSub : `${currentSub} · En pause`;
      titleEl.textContent = currentLabel;
      liveBtn.classList.toggle('on', rState.mode === 'live');
      spotBox.hidden = true;
    }
  }

  function playStream(url, label, sub, loopTrack = false) {
    rState.mode = loopTrack ? 'track' : 'live';
    currentLabel = label;
    currentSub = sub;
    userPaused = false;
    save();

    audio.loop = loopTrack;
    if (audio.src !== url) {
      audio.src = url;
      audio.load();
    }
    audio.volume = Math.max(0, Math.min(1, (rState.volume ?? 45) / 100));
    audio.play().then(() => {
      isPlaying = true;
      syncUI();
    }).catch(() => {
      isPlaying = false;
      syncUI();
    });
  }

  function pauseAudio() {
    userPaused = true;
    audio.pause();
    isPlaying = false;
    syncUI();
  }

  function loadSpotify(uri) {
    pauseAudio();
    rState.mode = 'spotify';
    rState.spotifyUri = uri;
    save();
    const targetSrc = `https://open.spotify.com/embed/${uri}?utm_source=generator&theme=0`;
    // On ne recharge l'iframe QUE si l'URI change vraiment — jamais lorsqu'on réduit avec la flèche !
    if (lastSpotifySrc !== targetSrc) {
      lastSpotifySrc = targetSrc;
      spotFrame.src = targetSrc;
    }
    syncUI();
  }

  // Auto-démarrage doux de la musique en direct au premier clic si l'utilisateur n'a pas mis pause
  document.addEventListener('pointerdown', () => {
    if (hasAutoStarted) return;
    hasAutoStarted = true;
    if (!userPaused && rState.mode === 'live' && !isPlaying) {
      playStream(LIVE_STREAM_URL, 'Musique En Direct', 'RADIO LIVE', false);
    }
  }, { once: true, capture: true, passive: true });

  playBtn.onclick = () => {
    if (rState.mode === 'spotify') {
      rState.open = !rState.open;
      save();
      syncUI();
      return;
    }
    if (isPlaying) pauseAudio();
    else playStream(audio.src || LIVE_STREAM_URL, currentLabel, currentSub, rState.mode === 'track');
  };

  expandBtn.onclick = document.getElementById('mdToggleExpand').onclick = () => {
    rState.open = !rState.open;
    save();
    syncUI();
  };

  liveBtn.onclick = () => {
    resultsEl.hidden = true;
    playStream(LIVE_STREAM_URL, 'Musique En Direct', 'RADIO LIVE', false);
  };

  volInp.oninput = () => {
    const v = Math.max(0, Math.min(100, Number(volInp.value) || 0));
    rState.volume = v;
    audio.volume = v / 100;
    volPct.textContent = v + '%';
    syncSliderVisual(volInp);
    save();
  };

  // Recherche directe de musique par titre/artiste OU collage d'un lien Spotify
  searchForm.onsubmit = async e => {
    e.preventDefault();
    const q = searchInp.value.trim();
    if (!q) return;

    const sp = parseSpotifyInput(q);
    if (sp) {
      loadSpotify(sp);
      return;
    }

    resultsEl.hidden = false;
    resultsEl.innerHTML = '<div class="mdSearching">Recherche en cours…</div>';

    try {
      const res = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(q)}&entity=song&limit=5`);
      const json = await res.json();
      const tracks = (json.results || []).filter(t => t.previewUrl);

      if (!tracks.length) {
        resultsEl.innerHTML = '<div class="mdSearching">Aucun titre trouvé. Essaie un autre nom ou colle un lien Spotify.</div>';
        return;
      }

      resultsEl.innerHTML = tracks.map((t, idx) => `
        <button type="button" class="mdTrackItem" data-tr-idx="${idx}">
          <img src="${t.artworkUrl60 || ''}" alt="">
          <div>
            <b>${escapeHTML(t.trackName)}</b>
            <small>${escapeHTML(t.artistName)}</small>
          </div>
          <span>▶</span>
        </button>
      `).join('');

      resultsEl.querySelectorAll('[data-tr-idx]').forEach(btn => {
        btn.onclick = () => {
          const t = tracks[+btn.dataset.trIdx];
          playStream(t.previewUrl, t.trackName, t.artistName.toUpperCase(), true);
        };
      });
    } catch {
      resultsEl.innerHTML = '<div class="mdSearching">Recherche indisponible · Colle un lien Spotify ou utilise la Radio Direct.</div>';
    }
  };

  // Restaure un lecteur Spotify déjà enregistré sans tout réinitialiser
  if (rState.mode === 'spotify' && rState.spotifyUri) {
    loadSpotify(rState.spotifyUri);
  } else {
    syncUI();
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
