let cart = store.get('smpower.cart') || {};
const find = id => catalog.find(p => p.id === id);

$('cats').innerHTML = Object.entries(CATS).map(([k, c]) =>
  `<a class="card cat reveal" href="#c/${k}"><img src="images/logo.png" alt=""><h3>${c[0]}</h3><p>${c[1]}</p><span>View range →</span></a>`).join('');

function showCategory(key, brand) {
  const [title, text, work] = CATS[key];
  const all = catalog.filter(p => p.cat === key);
  const brands = [...new Set(all.map(p => p.brand).filter(Boolean))];
  const list = brand ? all.filter(p => p.brand === brand) : all;
  $('category').innerHTML = `<a href="#products">← All categories</a><h2>${title}</h2><p>${text}</p>
  <div class="chips">${work.map(w => `<span>✓ ${w}</span>`).join('')}</div>
  <div class="chips">${brands.length > 1 ? ['', ...brands].map(b => `<button data-brand="${esc(b)}" class="${b === (brand || '') ? 'on' : ''}">${(x => x ? `<img class="mini" src="${esc(x.brandLogo)}" alt="">` : '')(all.find(p => b && p.brand === b && p.brandLogo))}${esc(b) || 'All brands'}</button>`).join('') : ''}</div>
  <div class="grid">${list.map(p => `<article class="card">${p.image ? `<img class="photo" src="${esc(p.image)}" alt="${esc(p.name)}">` : `<div class="photo ph">${title}</div>`}
    ${p.brandLogo ? `<img class="blogo" src="${esc(p.brandLogo)}" alt="${esc(p.brand)} logo">` : ''}<small>${esc(p.brand)}${p.demo ? ' · Sample price' : ''}</small><h3>${esc(p.name)}</h3><p>${esc(p.spec)}<br>${esc(p.desc)}</p><strong>${money(p.price)}</strong>
    <button class="btn sm" data-add="${esc(p.id)}">Add to cart</button></article>`).join('') || '<p>Products will be listed soon.</p>'}</div>
  <h3>Price list</h3><div class="scroll"><table><tr><th>Product</th><th>Brand</th><th>Capacity</th><th>Price</th></tr>${list.map(p =>
    `<tr><td>${esc(p.name)}</td><td>${esc(p.brand)}</td><td>${esc(p.spec)}</td><td>${money(p.price)}</td></tr>`).join('')}</table></div>
  <div class="row"><a class="btn" href="#quote">Request quotation</a></div>`;
  $('category').querySelectorAll('[data-brand]').forEach(b => b.onclick = () => showCategory(key, b.dataset.brand));
  $('category').querySelectorAll('[data-add]').forEach(b => b.onclick = () => {
    change(b.dataset.add, 1);
    $('toast').textContent = 'Added to cart';
    $('toast').classList.add('show');
    setTimeout(() => $('toast').classList.remove('show'), 1800);
  });
}

function change(id, d) {
  cart[id] = (cart[id] || 0) + d;
  if (cart[id] < 1) delete cart[id];
  store.set('smpower.cart', cart);
  renderCart();
}
const lines = () => Object.entries(cart).filter(([id]) => find(id)).map(([id, q]) => [find(id), q]);
function renderCart() {
  const l = lines();
  $('count').textContent = l.reduce((a, [, q]) => a + q, 0);
  const total = l.reduce((a, [p, q]) => a + p.price * q, 0);
  $('cart').innerHTML = l.length ? l.map(([p, q]) => `<div class="item"><span><b>${esc(p.name)}</b> ${esc(p.spec)}<br>${money(p.price)}</span>
    <span><button data-id="${esc(p.id)}" data-d="-1" aria-label="Reduce quantity">−</button> ${q} <button data-id="${esc(p.id)}" data-d="1" aria-label="Increase quantity">+</button></span></div>`).join('') +
    `<p class="total">Estimated total: <b>${money(total)}</b> <small>(taxes and installation may be extra)</small></p>` : '<p>Your cart is empty. You can still send an enquiry.</p>';
  $('cart').querySelectorAll('[data-d]').forEach(b => b.onclick = () => change(b.dataset.id, +b.dataset.d));
}

$('order').onsubmit = e => {
  e.preventDefault();
  const v = id => $(id).value.trim();
  if (!v('n') || !/^[0-9+ ]{8,15}$/.test(v('p')) || !$('agree').checked) {
    $('err').textContent = 'Enter your name, a valid mobile number and tick the consent box.';
    return;
  }
  $('err').textContent = '';
  const text = ['Order / quotation request', 'Name: ' + v('n'), 'Mobile: ' + v('p'), 'Company: ' + v('c'),
    ...lines().map(([p, q]) => `- ${p.name} ${p.spec} x ${q} (${money(p.price)})`), 'Payment (offline): ' + v('pay'), 'Message: ' + v('m')].join('\n');
  if (e.submitter && e.submitter.value === 'mail')
    location.href = 'mailto:smpowerengineers@gmail.com?subject=Order%20request&body=' + encodeURIComponent(text);
  else window.open('https://wa.me/919840197005?text=' + encodeURIComponent(text), '_blank');
};

function route() {
  const h = location.hash.slice(1);
  const key = h.startsWith('c/') && h.slice(2);
  const isCat = Boolean(CATS[key]);
  $('homeView').hidden = isCat;
  $('category').hidden = !isCat;
  document.querySelector('nav').classList.remove('open');
  if (isCat) { showCategory(key); scrollTo(0, 0); return; }
  const t = h && $(h);
  if (t) { if (t.tagName === 'DETAILS') t.open = true; t.scrollIntoView(); }
}
addEventListener('hashchange', route);
$('menu').onclick = () => $('menu').setAttribute('aria-expanded', document.querySelector('nav').classList.toggle('open'));
addEventListener('scroll', () => {
  $('progress').style.width = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight) * 100 + '%';
  document.querySelector('.top').classList.toggle('scrolled', scrollY > 20);
}, { passive: true });

const showConsent = v => $('consent').hidden = !v;
showConsent(!store.get('smpower.consent'));
document.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { store.set('smpower.consent', b.dataset.c); showConsent(false); });
const POLICIES = {
  privacy: ['Privacy', 'We use your name, mobile number and message only to reply to you. The site is hosted on Google Firebase. Your request is sent through WhatsApp or your email app and kept only as long as needed. To see, correct or delete them, or withdraw consent, email smpowerengineers@gmail.com.'],
  terms: ['Terms', 'Prices are indicative and the written quotation is final. Taxes and installation may be extra. Payment is offline. Brand names belong to their owners. Indian law applies.'],
  cookies: ['Cookie settings', 'No tracking cookies are used. Your cart and this choice are saved in your browser. Analytics, if added, run only if you allow.'],
  refund: ['Refunds', 'No online payment is taken. Cancellation and refund terms are stated in your quotation. Your rights under the Consumer Protection Act, 2019 are not affected.'],
  accessibility: ['Accessibility', 'We aim for readable text, keyboard access and reduced motion. If something is hard to use, call 98401 97005.']
};
document.querySelectorAll('[data-pol]').forEach(b => b.onclick = () => {
  const [title, text] = POLICIES[b.dataset.pol];
  $('polTitle').textContent = title;
  $('polText').textContent = text;
  $('polCookie').hidden = b.dataset.pol !== 'cookies';
  $('pol').showModal();
});

renderCart();
route();
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }));
document.querySelectorAll('.reveal').forEach(n => io.observe(n));

/* ---------- logo light ---------- */
const emblem = $('emblem');
function light(e) {
  const r = emblem.getBoundingClientRect();
  emblem.style.setProperty('--x', e.clientX - r.left + 'px');
  emblem.style.setProperty('--y', e.clientY - r.top + 'px');
  emblem.classList.add('hover');
}
emblem.addEventListener('pointermove', light);
emblem.addEventListener('pointerdown', light);
['pointerleave', 'pointercancel'].forEach(t => emblem.addEventListener(t, () => emblem.classList.remove('hover')));
const toggle = () => emblem.setAttribute('aria-pressed', emblem.classList.toggle('on'));
emblem.addEventListener('click', toggle);
emblem.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
const brandMark = document.querySelector('.brand');
brandMark.addEventListener('click', () => {
  brandMark.classList.add('on');
  setTimeout(() => brandMark.classList.remove('on'), 1600);
});

/* ---------- live products from Firebase ---------- */
if (db) db.collection('products').onSnapshot(s => {
  catalog = s.docs.map(d => d.data());
  renderCart();
  const h = location.hash.slice(1);
  if (h.startsWith('c/') && CATS[h.slice(2)]) showCategory(h.slice(2));
}, () => { $('toast').textContent = 'Products could not load.'; $('toast').classList.add('show'); });
