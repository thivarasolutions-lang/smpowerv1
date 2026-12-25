/* ==========================================================================
   S.M Power Engineers — Core UI
   Shared header, mobile nav, toast, and quote modal behaviour
   ========================================================================== */

(function () {
  'use strict';

  // ------------------------------------------------- Page load animation
  const pageLoad = document.getElementById('pageLoad');
  if (pageLoad) {
    window.addEventListener('load', () => {
      setTimeout(() => {
        pageLoad.classList.add('fade-out');
        setTimeout(() => { pageLoad.remove(); }, 600);
      }, 700);
    });
  }

  // ------------------------------------------------- Elements
  const header = document.getElementById('siteHeader');
  const menuBtn = document.getElementById('menuBtn');
  const siteNav = document.getElementById('siteNav');
  const toTop = document.getElementById('toTop');
  const toast = document.getElementById('toast');

  // ------------------------------------------------- Quote modal
  const quoteModal = document.getElementById('quoteModal');
  const quoteForm = document.getElementById('quoteForm');
  const modalClose = document.querySelector('.modal-close');
  const qThumb = document.getElementById('qThumb');
  const qCat = document.getElementById('qCat');
  const qTitle = document.getElementById('quoteModalTitle');
  const qSpec = document.getElementById('qSpec');
  const qProductId = document.getElementById('qProductId');
  const qErr = document.getElementById('qErr');
  const qStatus = document.getElementById('qStatus');
  const qWaBtn = document.getElementById('qWaBtn');
  const qMailBtn = document.getElementById('qMailBtn');

  const CAT_ICONS = {
    ups: '#i-bolt',
    'online-ups': '#i-bolt',
    batteries: '#i-battery',
    inverters: '#i-bolt',
    stabilizers: '#i-survey',
    services: '#i-amc'
  };

  const CAT_LABELS = {
    ups: 'UPS',
    'online-ups': 'Online UPS',
    batteries: 'Batteries',
    inverters: 'Inverters',
    stabilizers: 'Stabilizers',
    services: 'AMC & Service'
  };

  function escapeHtml(text) {
    if (text == null) return '';
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function openQuote(id) {
    const p = (window.CATALOG || []).find(x => x.id === id);
    if (!p) return;

    qProductId.value = p.id;
    qThumb.innerHTML = p.image
      ? `<img src="${escapeHtml(p.image)}" alt="">`
      : `<svg class="ic" aria-hidden="true" width="40" height="40" style="color:var(--gold)"><use href="${CAT_ICONS[p.cat] || '#i-bolt'}"></use></svg>`;
    qCat.textContent = CAT_LABELS[p.cat] || p.cat;
    qTitle.textContent = p.name;
    qSpec.textContent = [p.brand, p.spec].filter(Boolean).join(' · ') || 'Power backup product';
    qErr.textContent = '';
    qStatus.textContent = '';

    quoteForm.reset();
    quoteModal.showModal();
    document.body.style.overflow = 'hidden';
  }

  function closeQuote() {
    quoteModal.close();
    document.body.style.overflow = '';
  }

  if (modalClose) modalClose.addEventListener('click', closeQuote);
  if (quoteModal) {
    quoteModal.addEventListener('click', (e) => {
      if (e.target === quoteModal) closeQuote();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && quoteModal.open) closeQuote();
    });
  }

  // Quote form submit — WhatsApp / Email
  if (quoteForm) {
    quoteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      qErr.textContent = '';
      qStatus.textContent = '';

      const name = document.getElementById('qName').value.trim();
      const mobile = document.getElementById('qMobile').value.trim();
      const company = document.getElementById('qCompany').value.trim();
      const qty = document.getElementById('qQty').value || 1;
      const message = document.getElementById('qMessage').value.trim();
      const productId = qProductId.value;

      const p = (window.CATALOG || []).find(x => x.id === productId);
      const pName = p ? p.name : 'Product';

      const body = [
        '*New Quote Request — S.M Power Engineers*',
        '',
        '*Product:* ' + pName,
        '*Name:* ' + name,
        '*Mobile:* ' + mobile,
        company ? '*Company:* ' + company : '',
        '*Quantity:* ' + qty,
        message ? '*Message:* ' + message : '',
        '',
        '*Sent from:* smpower-engineers website'
      ].filter(Boolean).join('%0A');

      const waUrl = 'https://wa.me/919840197005?text=' + encodeURIComponent(body);
      const plainBody = [
        'New Quote Request — S.M Power Engineers',
        '',
        'Product: ' + pName,
        'Name: ' + name,
        'Mobile: ' + mobile,
        company ? 'Company: ' + company : '',
        'Quantity: ' + qty,
        message ? 'Message: ' + message : '',
        '',
        'Sent from: smpower-engineers website'
      ].filter(Boolean).join('\n');
      const mailto = 'mailto:smpowerengineers@gmail.com?subject=' + encodeURIComponent('Quote Request: ' + pName) + '&body=' + encodeURIComponent(plainBody);

      qWaBtn.onclick = () => { window.open(waUrl, '_blank'); showToast('Opening WhatsApp…'); closeQuote(); };
      qMailBtn.onclick = () => { window.location.href = mailto; showToast('Opening email…'); closeQuote(); };
    });
  }

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
  }

  // ------------------------------------------------- Header scroll state
  let lastScrollY = 0;
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY > 10;
    if (header) {
      if (scrolled) header.classList.add('scrolled');
      else header.classList.remove('scrolled');
    }
    if (toTop) {
      if (window.scrollY > 400) toTop.classList.add('show');
      else toTop.classList.remove('show');
    }
    lastScrollY = window.scrollY;
  });

  if (toTop) {
    toTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ------------------------------------------------- Mobile menu
  if (menuBtn && siteNav) {
    menuBtn.addEventListener('click', () => {
      const open = siteNav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open);
      document.body.classList.toggle('menu-open', open);
    });
    siteNav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        siteNav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('menu-open');
      });
    });
  }

  // ------------------------------------------------- Intersection reveal
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('[data-reveal]').forEach(el => observer.observe(el));

  // ------------------------------------------------- Expose openQuote globally
  window.openQuote = openQuote;

})();
