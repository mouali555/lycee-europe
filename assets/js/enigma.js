(function () {
  'use strict';

  const solved = new Set();
  const fragmentCountEl = document.getElementById('fragment-count');
  const dossierTitle = document.getElementById('dossier-title');
  const unlockBtn = document.getElementById('unlock-dossier-btn');
  const dossierReveal = document.getElementById('dossier-reveal');

  function markSolved(id, statusId, cardId, feedbackId, msg) {
    solved.add(id);
    const statusEl = document.getElementById(statusId);
    const cardEl = document.getElementById(cardId);
    const fbEl = document.getElementById(feedbackId);

    if (statusEl) statusEl.textContent = 'DÉBLOQUÉ';
    if (cardEl) cardEl.classList.add('is-solved');
    if (fbEl) {
      fbEl.textContent = msg;
      fbEl.className = 'feedback is-ok';
    }

    const count = solved.size;
    if (fragmentCountEl) fragmentCountEl.textContent = String(count);
    if (dossierTitle) {
      dossierTitle.textContent =
        count === 4
          ? 'DOSSIER PRÊT (4 / 4 FRAGMENTS)'
          : `DOSSIER VERROUILLÉ (${count} / 4 FRAGMENTS)`;
    }
    if (unlockBtn && count === 4) {
      unlockBtn.disabled = false;
    }
  }

  // ------------------------------------------------------------------------
  // ÉNIGME 1 : Décodeur César ("GXJNGUXK" avec décalage 6 -> "ARDHAORE"? Wait: let's encode "BLOCUS" with +6 -> "HRUIAY")
  // ------------------------------------------------------------------------
  const CIPHER_PLAIN = 'BLOCUS';
  const CIPHER_SHIFT = 6;

  function shiftText(str, shift) {
    return str.replace(/[A-Z]/g, (ch) => {
      const code = ((ch.charCodeAt(0) - 65 + shift) % 26 + 26) % 26;
      return String.fromCharCode(65 + code);
    });
  }

  const encodedWord = shiftText(CIPHER_PLAIN, CIPHER_SHIFT); // HRUIAY
  const cipherDisplay = document.getElementById('cipher-display');
  const shiftSlider = document.getElementById('caesar-shift');
  const shiftVal = document.getElementById('shift-val');
  const form1 = document.getElementById('form-1');
  const input1 = document.getElementById('input-1');
  const feedback1 = document.getElementById('feedback-1');

  if (cipherDisplay) cipherDisplay.textContent = encodedWord;

  if (shiftSlider && cipherDisplay && shiftVal) {
    shiftSlider.addEventListener('input', () => {
      const s = Number(shiftSlider.value);
      shiftVal.textContent = String(s);
      cipherDisplay.textContent = shiftText(encodedWord, -s);
    });
  }

  if (form1) {
    form1.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = (input1?.value || '').trim().toUpperCase();
      if (val === CIPHER_PLAIN) {
        markSolved(
          1,
          'status-1',
          'enigme-1',
          'feedback-1',
          'Fragment 1/4 : « Tu cherches un visage. Mais tu ne regardes pas au bon endroit. »'
        );
      } else if (feedback1) {
        feedback1.textContent = 'Incorrect. Utilise le curseur pour trouver le mot.';
        feedback1.className = 'feedback is-err';
      }
    });
  }

  // ------------------------------------------------------------------------
  // ÉNIGME 2 : La Ronde de Nuit (Séquence mémoire)
  // ------------------------------------------------------------------------
  const simonPads = Array.from(document.querySelectorAll('.simon-btn'));
  const simonStart = document.getElementById('simon-start');
  const simonStep = document.getElementById('simon-step');
  const feedback2 = document.getElementById('feedback-2');

  const sequence = [0, 2, 1, 3, 2];
  let userIndex = 0;
  let playing = false;
  let accepting = false;

  function flashPad(padIdx, duration = 420) {
    return new Promise((resolve) => {
      const btn = simonPads[padIdx];
      if (!btn) return resolve();
      btn.classList.add('is-lit');
      setTimeout(() => {
        btn.classList.remove('is-lit');
        setTimeout(resolve, 160);
      }, duration);
    });
  }

  if (simonStart) {
    simonStart.addEventListener('click', async () => {
      if (playing) return;
      playing = true;
      accepting = false;
      userIndex = 0;
      if (simonStep) simonStep.textContent = 'Observe...';
      if (feedback2) {
        feedback2.textContent = '';
        feedback2.className = 'feedback';
      }

      for (const pad of sequence) {
        await flashPad(pad);
      }

      playing = false;
      accepting = true;
      if (simonStep) simonStep.textContent = `À toi (0 / ${sequence.length})`;
    });
  }

  simonPads.forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!accepting) return;
      const padIdx = Number(btn.dataset.pad);
      await flashPad(padIdx, 200);

      if (padIdx === sequence[userIndex]) {
        userIndex += 1;
        if (simonStep) simonStep.textContent = `À toi (${userIndex} / ${sequence.length})`;
        if (userIndex === sequence.length) {
          accepting = false;
          markSolved(
            2,
            'status-2',
            'enigme-2',
            'feedback-2',
            'Fragment 2/4 : « Je suis passé devant toi ce matin. Tu ne m’as même pas remarqué. »'
          );
        }
      } else {
        accepting = false;
        userIndex = 0;
        if (simonStep) simonStep.textContent = 'Échec';
        if (feedback2) {
          feedback2.textContent = 'Mauvaise zone. Relance la séquence.';
          feedback2.className = 'feedback is-err';
        }
      }
    });
  });

  // ------------------------------------------------------------------------
  // ÉNIGME 3 : Déduction
  // ------------------------------------------------------------------------
  const quizBtns = Array.from(document.querySelectorAll('.quiz-btn'));
  const feedback3 = document.getElementById('feedback-3');

  quizBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.answer === 'correct') {
        markSolved(
          3,
          'status-3',
          'enigme-3',
          'feedback-3',
          'Fragment 3/4 : « Ni un prof, ni un seul élève. Juste une ombre avec du réseau. »'
        );
      } else if (feedback3) {
        feedback3.textContent = 'Faux. Cherche plus simple.';
        feedback3.className = 'feedback is-err';
      }
    });
  });

  // ------------------------------------------------------------------------
  // ÉNIGME 4 : Terminal
  // ------------------------------------------------------------------------
  const terminalForm = document.getElementById('terminal-form');
  const terminalInput = document.getElementById('terminal-input');
  const terminalLog = document.getElementById('terminal-log');

  function logLine(text) {
    if (!terminalLog) return;
    const div = document.createElement('div');
    div.textContent = text;
    terminalLog.appendChild(div);
    terminalLog.scrollTop = terminalLog.scrollHeight;
  }

  if (terminalForm && terminalInput) {
    terminalForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const raw = terminalInput.value.trim();
      if (!raw) return;
      const cmd = raw.toLowerCase();
      logLine(`> ${raw}`);
      terminalInput.value = '';

      if (cmd === 'help') {
        logLine('Commandes : who, scan, dunkerque, clear');
      } else if (cmd === 'who') {
        logLine('[ERR] Identité masquée. Essaie "scan".');
      } else if (cmd === 'scan') {
        logLine('[SCAN] Signal détecté : Lycée de l’Europe. Mot-clé requis : "dunkerque".');
      } else if (cmd === 'dunkerque') {
        logLine('[OK] Fragment 4/4 débloqué.');
        markSolved(
          4,
          'status-4',
          'enigme-4',
          'feedback-4',
          'Fragment 4/4 : « Tu peux fermer cette page. Tu ne trouveras rien. »'
        );
      } else if (cmd === 'clear') {
        if (terminalLog) terminalLog.innerHTML = '';
      } else {
        logLine(`[?] Commande inconnue : "${cmd}". Tape "help".`);
      }
    });
  }

  // ------------------------------------------------------------------------
  // DOSSIER FINAL
  // ------------------------------------------------------------------------
  if (unlockBtn && dossierReveal) {
    unlockBtn.addEventListener('click', () => {
      if (solved.size < 4) return;
      dossierReveal.hidden = false;
      unlockBtn.hidden = true;
    });
  }
})();
