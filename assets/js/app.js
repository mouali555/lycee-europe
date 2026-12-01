/* ==========================================================================
   SMARTPRO — Interactions, filtrage, FAQ & générateur de fiche de demande
   ========================================================================== */

(function () {
  'use strict';

  const header = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  // ------------------------------------------------------------------------
  // 1. Sticky header shadow + Active section highlighting
  // ------------------------------------------------------------------------
  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  }

  function updateActiveNav() {
    const scrollPos = window.scrollY + 130;
    let currentId = 'accueil';

    for (const sec of sections) {
      if (sec.offsetTop <= scrollPos) {
        currentId = sec.id;
      }
    }

    navLinks.forEach((link) => {
      const target = link.getAttribute('href')?.replace('#', '');
      link.classList.toggle('is-active', target === currentId);
    });
  }

  window.addEventListener('scroll', () => {
    updateHeaderState();
    updateActiveNav();
  }, { passive: true });

  updateHeaderState();
  updateActiveNav();

  // ------------------------------------------------------------------------
  // 2. Mobile Navigation Drawer
  // ------------------------------------------------------------------------
  function setDrawerOpen(open) {
    if (!mobileDrawer || !menuToggle) return;
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    menuToggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.contains('is-open');
      setDrawerOpen(!isOpen);
    });

    mobileDrawer.addEventListener('click', (e) => {
      if (e.target === mobileDrawer || e.target.closest('.mobile-nav-link')) {
        setDrawerOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        setDrawerOpen(false);
        menuToggle.focus();
      }
    });
  }

  // ------------------------------------------------------------------------
  // 3. Repair Category Filtering + Quick Jump from Hero Pills
  // ------------------------------------------------------------------------
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const repairCards = Array.from(document.querySelectorAll('.repair-card'));
  const heroDeviceCards = Array.from(document.querySelectorAll('.device-pill-card'));

  function applyRepairFilter(category) {
    filterBtns.forEach((btn) => {
      const active = btn.dataset.filter === category;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    repairCards.forEach((card) => {
      const match = category === 'tous' || card.dataset.category === category;
      card.classList.toggle('is-hidden', !match);
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyRepairFilter(btn.dataset.filter || 'tous');
    });
  });

  heroDeviceCards.forEach((card) => {
    card.addEventListener('click', () => {
      const cat = card.dataset.category || 'tous';
      applyRepairFilter(cat);
      const targetSection = document.getElementById('reparations');
      if (targetSection) {
        targetSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // ------------------------------------------------------------------------
  // 4. Pre-fill Contact Form from Repair / Reconditioned / Symptom Actions
  // ------------------------------------------------------------------------
  const deviceSelect = document.getElementById('device-type');
  const modelInput = document.getElementById('device-model');
  const issueInput = document.getElementById('issue-desc');
  const contactSection = document.getElementById('contact');

  function prefillDiagnostic(deviceValue, issueText) {
    if (deviceSelect && deviceValue) {
      deviceSelect.value = deviceValue;
    }
    if (issueInput && issueText) {
      const current = issueInput.value.trim();
      if (!current) {
        issueInput.value = issueText;
      } else if (!current.toLowerCase().includes(issueText.toLowerCase())) {
        issueInput.value = `${current}. ${issueText}`;
      }
    }
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => {
        if (modelInput && !modelInput.value.trim()) {
          modelInput.focus({ preventScroll: true });
        } else if (issueInput) {
          issueInput.focus({ preventScroll: true });
        }
      }, 450);
    }
  }

  document.querySelectorAll('[data-prefill-device]').forEach((el) => {
    el.addEventListener('click', () => {
      const dev = el.getAttribute('data-prefill-device');
      const issue = el.getAttribute('data-prefill-issue') || '';
      prefillDiagnostic(dev, issue);
    });
  });

  document.querySelectorAll('.quick-tag').forEach((tag) => {
    tag.addEventListener('click', () => {
      const text = tag.getAttribute('data-tag') || tag.textContent.trim();
      if (!issueInput) return;
      const current = issueInput.value.trim();
      issueInput.value = current ? `${current} — ${text}` : text;
      issueInput.focus();
    });
  });

  // ------------------------------------------------------------------------
  // 5. FAQ Accordion
  // ------------------------------------------------------------------------
  const faqItems = Array.from(document.querySelectorAll('.faq-item'));

  faqItems.forEach((item) => {
    const btn = item.querySelector('.faq-trigger');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      faqItems.forEach((other) => {
        other.classList.remove('is-open');
        const otherBtn = other.querySelector('.faq-trigger');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // ------------------------------------------------------------------------
  // 6. Copy Atelier Address Button
  // ------------------------------------------------------------------------
  const copyAddressBtn = document.getElementById('copy-address-btn');
  if (copyAddressBtn) {
    copyAddressBtn.addEventListener('click', async () => {
      const address = 'SMARTPRO, 53 place Jean-Bart, 59140 Dunkerque';
      try {
        await navigator.clipboard.writeText(address);
        const orig = copyAddressBtn.textContent;
        copyAddressBtn.textContent = 'Adresse copiée';
        setTimeout(() => {
          copyAddressBtn.textContent = orig;
        }, 2200);
      } catch {
        copyAddressBtn.textContent = '53 place Jean-Bart, Dunkerque';
      }
    });
  }

  // ------------------------------------------------------------------------
  // 7. Diagnostic Ticket Form Submission, Copy & Print
  // ------------------------------------------------------------------------
  const repairForm = document.getElementById('repair-form');
  const formError = document.getElementById('form-error');
  const ticketResult = document.getElementById('ticket-result');
  const ticketRefEl = document.getElementById('ticket-ref');
  const ticketDeviceEl = document.getElementById('ticket-device');
  const ticketModelEl = document.getElementById('ticket-model');
  const ticketIssueEl = document.getElementById('ticket-issue');
  const ticketClientEl = document.getElementById('ticket-client');
  const ticketDateEl = document.getElementById('ticket-date');
  const copyTicketBtn = document.getElementById('copy-ticket-btn');
  const printTicketBtn = document.getElementById('print-ticket-btn');
  const resetTicketBtn = document.getElementById('reset-ticket-btn');

  let lastTicketSummary = '';

  function generateRefCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = 'SP-';
    for (let i = 0; i < 6; i += 1) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
  }

  if (repairForm) {
    repairForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const device = deviceSelect ? deviceSelect.value : '';
      const model = modelInput ? modelInput.value.trim() : '';
      const issue = issueInput ? issueInput.value.trim() : '';
      const clientName = document.getElementById('client-name')?.value.trim() || '';
      const clientContact = document.getElementById('client-contact')?.value.trim() || '';

      if (!issue || issue.length < 5) {
        if (formError) {
          formError.textContent = 'Merci de décrire brièvement le problème rencontré (au moins quelques mots).';
          formError.classList.add('is-visible');
        }
        issueInput?.focus();
        return;
      }

      if (formError) {
        formError.classList.remove('is-visible');
      }

      const ref = generateRefCode();
      const nowStr = new Intl.DateTimeFormat('fr-FR', {
        dateStyle: 'medium',
        timeStyle: 'short'
      }).format(new Date());

      const clientLabel = [clientName, clientContact].filter(Boolean).join(' • ') || 'Non renseigné';

      if (ticketRefEl) ticketRefEl.textContent = ref;
      if (ticketDeviceEl) ticketDeviceEl.textContent = device;
      if (ticketModelEl) ticketModelEl.textContent = model || 'Non précisé';
      if (ticketIssueEl) ticketIssueEl.textContent = issue;
      if (ticketClientEl) ticketClientEl.textContent = clientLabel;
      if (ticketDateEl) ticketDateEl.textContent = nowStr;

      lastTicketSummary = [
        `FICHE DE DEMANDE SMARTPRO (${ref})`,
        `Date : ${nowStr}`,
        `Atelier : 53 place Jean-Bart, 59140 Dunkerque`,
        `Appareil : ${device}`,
        `Modèle : ${model || 'Non précisé'}`,
        `Problème : ${issue}`,
        `Contact client : ${clientLabel}`
      ].join('\n');

      if (ticketResult) {
        ticketResult.classList.add('is-visible');
        ticketResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  if (copyTicketBtn) {
    copyTicketBtn.addEventListener('click', async () => {
      if (!lastTicketSummary) return;
      try {
        await navigator.clipboard.writeText(lastTicketSummary);
        const orig = copyTicketBtn.textContent;
        copyTicketBtn.textContent = 'Récapitulatif copié';
        setTimeout(() => {
          copyTicketBtn.textContent = orig;
        }, 2200);
      } catch {
        copyTicketBtn.textContent = 'Sélectionnez le texte ci-dessus';
      }
    });
  }

  if (printTicketBtn) {
    printTicketBtn.addEventListener('click', () => {
      window.print();
    });
  }

  if (resetTicketBtn && repairForm && ticketResult) {
    resetTicketBtn.addEventListener('click', () => {
      repairForm.reset();
      ticketResult.classList.remove('is-visible');
      deviceSelect?.focus();
    });
  }

  // ------------------------------------------------------------------------
  // 8. Legal Modal
  // ------------------------------------------------------------------------
  const legalModal = document.getElementById('legal-modal');
  const openLegalBtn = document.getElementById('open-legal-btn');
  const closeLegalBtn = document.getElementById('close-legal-btn');

  function setModalOpen(open) {
    if (!legalModal) return;
    legalModal.classList.toggle('is-open', open);
    legalModal.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (openLegalBtn && legalModal) {
    openLegalBtn.addEventListener('click', () => setModalOpen(true));
  }
  if (closeLegalBtn && legalModal) {
    closeLegalBtn.addEventListener('click', () => setModalOpen(false));
  }
  if (legalModal) {
    legalModal.addEventListener('click', (e) => {
      if (e.target === legalModal) setModalOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && legalModal.classList.contains('is-open')) {
        setModalOpen(false);
      }
    });
  }
})();
