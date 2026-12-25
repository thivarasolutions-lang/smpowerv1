/* ==========================================================================
   S.M Power Engineers — Design 2 · Premium Landing Page
   App logic: product grid, category filter, quote modal
   ========================================================================== */

(function () {
  'use strict';

  // ------------------------------------------------- Elements
  const productGrid = document.getElementById('productGrid');
  const productNote = document.getElementById('productNote');
  const chips = document.querySelectorAll('.chip');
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
  const toast = document.getElementById('toast');
  const menuBtn = document.getElementById('menuBtn');
  const siteNav = document.getElementById('siteNav');
  const header = document.getElementById('siteHeader');
  const toTop = document.getElementById('toTop');

  // ------------------------------------------------- Category labels & icons
  const CAT_LABELS = {
    all: 'All Products',
    ups: 'UPS',
    'online-ups': 'Online UPS',
    batteries: 'Batteries',
    inverters: 'Inverters',
    stabilizers: 'Stabilizers',
    services: 'AMC & Service'
  };

  const CAT_ICONS = {
    ups: '#i-bolt',
    'online-ups': '#i-bolt',
    batteries: '#i-battery',
    inverters: '#i-bolt',
    stabilizers: '#i-survey',
    services: '#i-amc'
  };

  // ------------------------------------------------- Build product card HTML
  function buildCard(p) {
    const icon = CAT_ICONS[p.cat] || '#i-bolt';
    const price = !p.demo && p.price && p.price > 0
      ? '₹' + p.price.toLocaleString('en-IN')
      : 'Price on request';
    const specLine = [p.brand, p.spec].filter(Boolean).join(' · ');
    const imageHtml = p.image
      ? `<img src="${escapeHtml(p.image)}" alt="">`
      : `<svg class="ic" aria-hidden="true" width="64" height="64" style="color:#cbd5e1"><use href="${icon}"></use></svg>`;

    return `
      <article class="product-card" data-cat="${escapeHtml(p.cat)}" role="listitem">
        <div class="product-thumb">
          ${p.demo ? '<span class="product-badge">Demo</span>' : ''}
          ${imageHtml}
        </div>
        <div class="product-body">
          <div class="cat-tag">${escapeHtml(CAT_LABELS[p.cat] || p.cat)}</div>
          <h3>${escapeHtml(p.name)}</h3>
          <p>${escapeHtml(p.demo ? 'Illustrative sample listing. Contact us to confirm available models and specifications.' : p.desc)}</p>
        </div>
        <div class="product-foot">
          <span class="qprice">${price}</span>
          ${specLine ? `<span class="qprice" style="font-size:13px;font-weight:600;color:var(--muted-2);font-variant-numeric:tabular-nums">${escapeHtml(specLine)}</span>` : ''}
          <button class="quote-btn" type="button" data-id="${escapeHtml(p.id)}">
            Request Quote <svg class="ic" aria-hidden="true"><use href="#i-arrow"></use></svg>
          </button>
        </div>
      </article>
    `;
  }

  function escapeHtml(text) {
    if (text == null) return '';
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // ------------------------------------------------- Render products
  function render(cat) {
    const list = window.CATALOG || [];
    const filtered = cat === 'all' ? list : list.filter(p => p.cat === cat);

    productGrid.innerHTML = '';
    if (filtered.length === 0) {
      productGrid.innerHTML = `
        <div class="empty">
          <div class="empty-ic"><svg class="ic" aria-hidden="true"><use href="#i-search"></use></svg></div>
          <b>No products found</b>
          <p>Try selecting a different category.</p>
        </div>`;
      productNote.textContent = '';
      return;
    }

    filtered.forEach((p, i) => {
      productGrid.insertAdjacentHTML('beforeend', buildCard({ ...p, i }));
    });

    productNote.textContent = `Showing ${filtered.length} product${filtered.length !== 1 ? 's' : ''}`;
  }

  // Attach quote button delegation
  productGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('.quote-btn');
    if (!btn) return;
    openQuote(btn.getAttribute('data-id'));
  });

  // ------------------------------------------------- Category filter
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('on'));
      chip.classList.add('on');
      render(chip.getAttribute('data-cat'));
    });
  });

  // ------------------------------------------------- Quote modal
  function openQuote(id) {
    const p = (window.CATALOG || []).find(x => x.id === id);
    if (!p) return;

    qProductId.value = p.id;
    qThumb.innerHTML = p.image
      ? `<img src="${escapeHtml(p.image)}" alt="">`
      : `<svg class="ic" aria-hidden="true" width="40" height="40" style="color:var(--saffron-2)"><use href="${CAT_ICONS[p.cat] || '#i-bolt'}"></use></svg>`;
    qCat.textContent = CAT_LABELS[p.cat] || p.cat;
    qTitle.textContent = p.name;
    qSpec.textContent = [p.brand, p.spec].filter(Boolean).join(' · ') || 'Power backup product';
    qErr.textContent = '';
    qStatus.textContent = '';

    // Reset form
    quoteForm.reset();

    quoteModal.showModal();
    document.body.style.overflow = 'hidden';
  }

  function closeQuote() {
    quoteModal.close();
    document.body.style.overflow = '';
  }

  modalClose.addEventListener('click', closeQuote);
  quoteModal.addEventListener('click', (e) => {
    if (e.target === quoteModal) closeQuote();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && quoteModal.open) closeQuote();
  });

  // ------------------------------------------------- Form submit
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
      `*New Quote Request — S.M Power Engineers*`,
      ``,
      `*Product:* ${pName}`,
      `*Name:* ${name}`,
      `*Mobile:* ${mobile}`,
      company ? `*Company:* ${company}` : '',
      `*Quantity:* ${qty}`,
      message ? `*Message:* ${message}` : '',
      ``,
      `*Sent from:* smpower-engineers website`
    ].filter(Boolean).join('%0A');

    const waUrl = `https://wa.me/919840197005?text=${encodeURIComponent(body)}`;
    const mailto = `mailto:smpowerengineers@gmail.com?subject=Quote Request: ${encodeURIComponent(pName)}&body=${encodeURIComponent(body.replace(/\*g/g, '').replace(/%0A/g, '\n'))}`;

    // WhatsApp button
    qWaBtn.onclick = () => { window.open(waUrl, '_blank'); showToast('Opening WhatsApp…'); closeQuote(); };
    // Email button
    qMailBtn.onclick = () => { window.location.href = mailto; showToast('Opening email…'); closeQuote(); };
  });

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
  }

  // ------------------------------------------------- Header scroll + mobile menu
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY > 10;
    if (scrolled) header.classList.add('scrolled');
    else header.classList.remove('scrolled');

    if (toTop) {
      if (window.scrollY > 400) toTop.classList.add('show');
      else toTop.classList.remove('show');
    }
  });

  if (menuBtn && siteNav) {
    menuBtn.addEventListener('click', () => {
      const open = siteNav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open);
      document.body.classList.toggle('menu-open', open);
    });
    // Close menu when clicking a nav link
    siteNav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        siteNav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('menu-open');
      });
    });
  }

  if (toTop) {
    toTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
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

  // ------------------------------------------------- Init
  render('all');

})();
