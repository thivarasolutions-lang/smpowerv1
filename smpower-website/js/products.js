/* ==========================================================================
   S.M Power Engineers — Products Page
   Product grid, category filtering, search, and quote modal
   ========================================================================== */

(function () {
  'use strict';

  // ------------------------------------------------- Elements
  const productGrid = document.getElementById('productGrid');
  const productNote = document.getElementById('productNote');
  const chips = document.querySelectorAll('.filter-chip');
  const searchInput = document.getElementById('productSearch');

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

  // ------------------------------------------------- Escape helper
  function escapeHtml(text) {
    if (text == null) return '';
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // ------------------------------------------------- Build product card HTML
  function buildCard(p) {
    const icon = CAT_ICONS[p.cat] || '#i-bolt';
    const price = p.price && p.price > 0
      ? '₹' + p.price.toLocaleString('en-IN')
      : 'Price on request';
    const specLine = [p.brand, p.spec].filter(Boolean).join(' · ');
    const imageHtml = p.image
      ? `<img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}">`
      : `<svg class="ic" aria-hidden="true" width="64" height="64" style="color:var(--grey)"><use href="${icon}"></use></svg>`;

    return `
      <article class="product-card" data-cat="${escapeHtml(p.cat)}" role="listitem">
        <div class="product-thumb">
          ${imageHtml}
        </div>
        <div class="product-body">
          <div class="card-tag">${escapeHtml(CAT_LABELS[p.cat] || p.cat)}</div>
          <h3>${escapeHtml(p.name)}</h3>
          <p>${escapeHtml(p.desc)}</p>
        </div>
        <div class="card-foot">
          <span class="qprice">${price}</span>
          ${specLine ? `<span style="font-size:13px;font-weight:600;color:var(--muted-2);font-variant-numeric:tabular-nums">${escapeHtml(specLine)}</span>` : ''}
          <button class="btn primary sm" type="button" data-id="${escapeHtml(p.id)}">
            Request Quote <svg class="ic" aria-hidden="true"><use href="#i-arrow"></use></svg>
          </button>
        </div>
      </article>
    `;
  }

  // ------------------------------------------------- Render products (filtered by category + search)
  function render(cat, query) {
    const list = window.CATALOG || [];
    let filtered = cat === 'all' ? list : list.filter(p => p.cat === cat);

    if (query) {
      const q = query.toLowerCase();
      filtered = filtered.filter(p =>
        (p.name || '').toLowerCase().includes(q) ||
        (p.spec || '').toLowerCase().includes(q) ||
        (p.brand || '').toLowerCase().includes(q) ||
        (p.desc || '').toLowerCase().includes(q)
      );
    }

    productGrid.innerHTML = '';
    if (filtered.length === 0) {
      productGrid.innerHTML = `
        <div class="empty-state">
          <div class="empty-ic"><svg class="ic" aria-hidden="true"><use href="#i-search"></use></svg></div>
          <b>No products found</b>
          <p>Try a different category or search term.</p>
        </div>`;
      productNote.textContent = '';
      return;
    }

    filtered.forEach((p, i) => {
      productGrid.insertAdjacentHTML('beforeend', buildCard({ ...p, i }));
    });

    const label = CAT_LABELS[cat] || cat;
    productNote.textContent = query
      ? `Showing ${filtered.length} result${filtered.length !== 1 ? 's' : ''} for "${escapeHtml(query)}" in ${label}`
      : `Showing ${filtered.length} product${filtered.length !== 1 ? 's' : ''} in ${label}`;
  }

  // ------------------------------------------------- Quote button delegation
  productGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-id]');
    if (!btn) return;
    window.openQuote(btn.getAttribute('data-id'));
  });

  // ------------------------------------------------- Category filter
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('on'));
      chip.classList.add('on');
      render(chip.getAttribute('data-cat'), searchInput.value.trim());
    });
  });

  // ------------------------------------------------- Search
  if (searchInput) {
    let timer = null;
    searchInput.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const active = document.querySelector('.filter-chip.on');
        render(active.getAttribute('data-cat'), searchInput.value.trim());
      }, 250);
    });
  }

  // ------------------------------------------------- URL category param on load
  const params = new URLSearchParams(window.location.search);
  const catParam = params.get('cat');
  if (catParam) {
    const match = document.querySelector('.filter-chip[data-cat="' + catParam + '"]');
    if (match) {
      chips.forEach(c => c.classList.remove('on'));
      match.classList.add('on');
    }
    render(catParam, '');
  } else {
    render('all', '');
  }

})();
