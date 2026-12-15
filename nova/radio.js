// LE ROYAL GOLD — Lecteur Musical Persistant : Radio Direct 24/7 (Rock / Hard Rock / Lounge Casino) + Spotify Intégré (Ozzy Osbourne, Black Sabbath, AC/DC, etc.)
export const LIVE_STATIONS = [
  { id: 'metal',   name: 'Heavy Metal & Hard Rock Live', url: 'https://ice1.somafm.com/metal-128-mp3',       tag: 'LIVE · METAL' },
  { id: 'rock',    name: 'Classic Rock & Légendes Live', url: 'https://stream.radioparadise.com/rock-128',   tag: 'LIVE · ROCK' },
  { id: '70s',     name: 'Rock 70s & Vinyle Live',       url: 'https://ice1.somafm.com/seventies-128-mp3',   tag: 'LIVE · 70s' },
  { id: 'lounge',  name: 'Casino Espionnage & Jazz Live',url: 'https://ice1.somafm.com/secretagent-128-mp3', tag: 'LIVE · CASINO' }
];

export const SPOTIFY_PRESETS = [
  { label: '🦇 Ozzy Osbourne', uri: 'artist/6ZLTlhejhndI4Rh53vYhrY' },
  { label: '🤘 Black Sabbath', uri: 'artist/5M52tdBnJaKSvOpJGz8mfZ' },
  { label: '⚡ AC/DC',         uri: 'artist/711MCceyCBcFnzjGY4Q7Un' },
  { label: '🌹 Guns N’ Roses', uri: 'artist/3qm84nBOXUEQ2vnTfUTTFC' },
  { label: '🎸 Metallica',     uri: 'artist/2ye2Wgw4gimLv2eAKyk1NB' },
  { label: '🍸 Frank Sinatra', uri: 'artist/1Mxqyy3pSjf8kZZL4QVxS0' }
];

function parseSpotifyInput(raw) {
  const txt = String(raw || '').trim();
  if (!txt) return null;
  // Supporte https://open.spotify.com/artist/..., /track/..., /playlist/..., /album/... ou spotify:artist:...
  const urlMatch = txt.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(artist|track|album|playlist)\/([a-zA-Z0-9]+)/);
  if (urlMatch) return `${urlMatch[1]}/${urlMatch[2]}`;
  const uriMatch = txt.match(/spotify:(artist|track|album|playlist):([a-zA-Z0-9]+)/);
  if (uriMatch) return `${uriMatch[1]}/${uriMatch[2]}`;
  if (/^(artist|track|album|playlist)\/[a-zA-Z0-9]+$/.test(txt)) return txt;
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
  let userWantedLive = true; // Auto-démarre la radio live dès le 1er clic si en mode radio !
  let hasAutoStarted = false;

  const dock = document.createElement('aside');
  dock.id = 'musicDock';
  dock.className = 'musicDock';
  document.body.appendChild(dock);

  function currentStation() {
    return LIVE_STATIONS.find(s => s.id === rState.station) || LIVE_STATIONS[0];
  }

  function startRadioStream() {
    const st = currentStation();
    const targetSrc = st.url;
    if (audio.src !== targetSrc) {
      audio.src = targetSrc;
      audio.load();
    }
    audio.volume = Math.max(0, Math.min(1, (rState.volume ?? 45) / 100));
    audio.play().then(() => {
      isPlaying = true;
      renderDock();
    }).catch(() => {
      isPlaying = false;
      renderDock();
    });
  }

  function stopRadioStream() {
    audio.pause();
    isPlaying = false;
    renderDock();
  }

  function togglePlay() {
    if (rState.mode === 'spotify') {
      rState.open = !rState.open;
      save();
      renderDock();
      return;
    }
    if (isPlaying) {
      userWantedLive = false;
      stopRadioStream();
    } else {
      userWantedLive = true;
      startRadioStream();
    }
  }

  // Démarre la radio en direct proprement au premier geste utilisateur sur le casino
  const firstGesture = () => {
    if (hasAutoStarted) return;
    hasAutoStarted = true;
    if (rState.mode === 'radio' && userWantedLive && !isPlaying) {
      startRadioStream();
    }
  };
  document.addEventListener('pointerdown', firstGesture, { once: true, capture: true, passive: true });

  function renderDock() {
    const st = currentStation();
    const isSpotify = rState.mode === 'spotify';
    dock.classList.toggle('expanded', !!rState.open);

    dock.innerHTML = `
      <div class="mdHeader">
        <button id="mdPlayBtn" class="mdPlayBtn ${isPlaying ? 'playing' : ''}" title="${isSpotify ? 'Ouvrir / Fermer Spotify' : (isPlaying ? 'Mettre en pause la radio en direct' : 'Écouter la radio en direct')}">
          ${isSpotify ? '🎵' : (isPlaying ? '❚❚' : '▶')}
        </button>
        <div class="mdTitle" id="mdToggleExpand">
          <small>${isSpotify ? 'SPOTIFY INTÉGRÉ' : `${st.tag}${isPlaying ? ' ●' : ' (En pause)'}`}</small>
          <strong>${isSpotify ? (SPOTIFY_PRESETS.find(p => p.uri === rState.spotifyUri)?.label || 'Lecteur Spotify') : st.name}</strong>
        </div>
        <button id="mdExpandBtn" class="mdExpandBtn" title="Ouvrir Radio Live & Spotify">${rState.open ? '▾' : '▴'}</button>
      </div>

      ${rState.open ? `
        <div class="mdBody">
          <div class="mdModeTabs">
            <button id="mdTabRadio" class="${!isSpotify ? 'on' : ''}">📻 Radio Direct 24/7</button>
            <button id="mdTabSpot" class="${isSpotify ? 'on' : ''}">🎧 Spotify (Ozzy & Rock)</button>
          </div>

          ${!isSpotify ? `
            <div class="mdStations">
              ${LIVE_STATIONS.map(s => `
                <button data-station="${s.id}" class="${s.id === rState.station ? 'on' : ''}">
                  <span>${s.tag}</span>
                  <b>${s.name}</b>
                </button>
              `).join('')}
            </div>
            <label class="mdVol">
              <small>Volume Radio (${rState.volume}%)</small>
              <input type="range" id="mdVolInp" min="0" max="100" value="${rState.volume}">
            </label>
          ` : `
            <div class="mdSpotPresets">
              ${SPOTIFY_PRESETS.map(p => `
                <button data-sp-uri="${p.uri}" class="${p.uri === rState.spotifyUri ? 'on' : ''}">${p.label}</button>
              `).join('')}
            </div>
            <div class="mdSpotCustom">
              <input id="mdSpotInput" placeholder="Coller un lien Spotify (titre, artiste, playlist)…">
              <button id="mdSpotLoad" class="qBtn gold">Lire</button>
            </div>
            <iframe
              class="mdSpotFrame"
              src="https://open.spotify.com/embed/${rState.spotifyUri}?utm_source=generator&theme=0"
              width="100%"
              height="152"
              frameBorder="0"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy">
            </iframe>
          `}
        </div>
      ` : ''}
    `;

    document.getElementById('mdPlayBtn').onclick = togglePlay;
    document.getElementById('mdExpandBtn').onclick = document.getElementById('mdToggleExpand').onclick = () => {
      rState.open = !rState.open;
      save();
      renderDock();
    };

    if (rState.open) {
      document.getElementById('mdTabRadio').onclick = () => {
        rState.mode = 'radio';
        save();
        startRadioStream();
      };
      document.getElementById('mdTabSpot').onclick = () => {
        rState.mode = 'spotify';
        save();
        stopRadioStream();
      };

      if (!isSpotify) {
        dock.querySelectorAll('[data-station]').forEach(b => {
          b.onclick = () => {
            rState.station = b.dataset.station;
            save();
            userWantedLive = true;
            startRadioStream();
          };
        });
        const vol = document.getElementById('mdVolInp');
        vol.oninput = () => {
          rState.volume = +vol.value;
          audio.volume = rState.volume / 100;
          vol.previousElementSibling.textContent = `Volume Radio (${rState.volume}%)`;
          save();
        };
      } else {
        dock.querySelectorAll('[data-sp-uri]').forEach(b => {
          b.onclick = () => {
            rState.spotifyUri = b.dataset.spUri;
            save();
            renderDock();
          };
        });
        document.getElementById('mdSpotLoad').onclick = () => {
          const parsed = parseSpotifyInput(document.getElementById('mdSpotInput').value);
          if (!parsed) return notify('Lien Spotify invalide (colle un lien artiste, titre, album ou playlist Spotify).');
          rState.spotifyUri = parsed;
          save();
          renderDock();
        };
      }
    }
  }

  renderDock();

  return {
    openPanel(tab = null) {
      if (tab) rState.mode = tab;
      rState.open = true;
      save();
      renderDock();
    }
  };
}
