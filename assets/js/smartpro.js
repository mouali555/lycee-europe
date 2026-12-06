(function () {
  'use strict';

  // 1. Hero spawning devices rotation
  const spawnDevices = Array.from(document.querySelectorAll('.spawn-device'));
  let spawnIdx = 0;
  if (spawnDevices.length > 1) {
    setInterval(() => {
      spawnDevices[spawnIdx].classList.remove('is-active');
      spawnIdx = (spawnIdx + 1) % spawnDevices.length;
      spawnDevices[spawnIdx].classList.add('is-active');
    }, 3500);
  }

  // 2. Open / Closed status based on Dunkerque hours
  const statusEl = document.getElementById('open-status-text');
  if (statusEl) {
    const now = new Date();
    const day = now.getDay(); // 0=Dim, 1=Lun, 2=Mar, 3=Mer, 4=Jeu, 5=Ven, 6=Sam
    const mins = now.getHours() * 60 + now.getMinutes();
    let isOpen = false;
    if ([1, 2, 4, 5].includes(day)) {
      isOpen = (mins >= 600 && mins < 750) || (mins >= 840 && mins < 1110);
    } else if (day === 6) {
      isOpen = (mins >= 600 && mins < 750) || (mins >= 840 && mins < 1080);
    }
    statusEl.textContent = isOpen ? 'Ouvert' : 'Fermé';
    statusEl.classList.toggle('is-open', isOpen);
  }

  // 3. Hours toggle
  const toggleHoursBtn = document.getElementById('toggle-hours-btn');
  const hoursDropdown = document.getElementById('hours-dropdown');
  if (toggleHoursBtn && hoursDropdown) {
    toggleHoursBtn.addEventListener('click', () => {
      hoursDropdown.hidden = !hoursDropdown.hidden;
    });
  }

  // 4. Reviews carousel
  const reviews = [
    {
      initial: 'F',
      name: 'Fafa Bcw',
      text: "Pour effectuer un nettoyage et également un remplacement de liquide métal sur ma PlayStation 5 je me suis dirigé vers SmartPro. Pour ce genre de prestation c'est sans rendez-vous. Je tiens à souligner le professionnalisme de ce monsieur et son acolyte. Un nettoyage de qualité et de précision, je recommande très fortement cet endroit."
    },
    {
      initial: 'M',
      name: 'Maxime D.',
      text: "Écran d'iPhone remplacé en moins d'une heure, travail propre et accueil au top. Je recommande les yeux fermés à Dunkerque."
    },
    {
      initial: 'S',
      name: 'Sophie L.',
      text: "Port HDMI de PS5 ressoudé en micro-soudure alors qu'un autre magasin disait la console irréparable. Sauvegardes intactes !"
    }
  ];

  const rAvatar = document.getElementById('review-avatar');
  const rName = document.getElementById('review-name');
  const rText = document.getElementById('review-text');
  const rDots = document.getElementById('review-dots');
  let rIdx = 0;

  function renderReview(idx) {
    rIdx = idx;
    const item = reviews[idx];
    if (rAvatar) rAvatar.textContent = item.initial;
    if (rName) rName.textContent = item.name;
    if (rText) rText.textContent = item.text;
    if (rDots) {
      Array.from(rDots.children).forEach((d, i) => {
        d.classList.toggle('is-active', i === idx);
      });
    }
  }

  if (rDots) {
    reviews.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'review-dot' + (i === 0 ? ' is-active' : '');
      dot.setAttribute('aria-label', `Avis ${i + 1}`);
      dot.addEventListener('click', () => renderReview(i));
      rDots.appendChild(dot);
    });
    setInterval(() => renderReview((rIdx + 1) % reviews.length), 6000);
  }

  // 5. Modals (Contact, CGV, CGU)
  const contactModal = document.getElementById('contact-modal');
  const deviceSelect = document.getElementById('c-appareil');

  function openModal(modal) {
    if (!modal) return;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeAllModals() {
    document.querySelectorAll('.modal-backdrop.is-open').forEach((m) => {
      m.classList.remove('is-open');
      m.setAttribute('aria-hidden', 'true');
    });
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-contact]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dev = btn.getAttribute('data-device');
      if (dev && deviceSelect) deviceSelect.value = dev;
      openModal(contactModal);
    });
  });

  document.querySelectorAll('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-open-modal');
      openModal(document.getElementById(id));
    });
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeAllModals);
  });

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeAllModals();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllModals();
  });

  // 6. Contact form mailto
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nom = document.getElementById('c-nom')?.value.trim() || '';
      const tel = document.getElementById('c-tel')?.value.trim() || '';
      const app = deviceSelect?.value || '';
      const msg = document.getElementById('c-msg')?.value.trim() || '';
      const subject = encodeURIComponent(`[SMARTPRO] Demande de réparation — ${app}`);
      const body = encodeURIComponent(`Nom : ${nom}\nTéléphone : ${tel}\nAppareil : ${app}\n\nProblème :\n${msg}`);
      window.location.href = `mailto:contact@smartpro.fr?subject=${subject}&body=${body}`;
    });
  }
})();
