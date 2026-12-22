/* S.M Power Engineers – site logic
   Change ADMIN_PASSWORD before going live.
   The catalogue is saved in the browser's localStorage (per device).
   Until an admin saves a change, the default catalogue from js/catalog.js is shown. */

const ADMIN_PASSWORD = 'change-me';
const KEY = 'smpower.catalog';
const SESSION_KEY = 'smpower.admin';
const CONSENT_KEY = 'smpower.consent';
const PHONE = '919840197005';
const EMAIL = 'smpowerengineers@gmail.com';
const CATEGORY_ORDER = ['UPS', 'Online UPS', 'Batteries', 'Inverters', 'Stabilizers'];
const REQ_MAP = { 'UPS': 'UPS', 'Online UPS': 'Online UPS', 'Batteries': 'Battery', 'Inverters': 'Inverter', 'Stabilizers': 'Stabilizer' };

const $ = id => document.getElementById(id);
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let items = [];
let eid = '';
let armed = '';
let resetArmed = false;
let activeCat = 'All';

/* ---------- icons (48px grid, stroked) ---------- */
const ICONS = {
  'ups': '<rect x="8" y="15" width="32" height="23" rx="5"/><path d="M14 23h9M14 28h13M14 33h7"/><path d="M32 22v10"/><path d="M21 15v-4h6v4"/>',
  'online-ups': '<rect x="13" y="6" width="22" height="36" rx="4"/><path d="M13 15h22"/><path d="M15 24c1.5-3.5 3-3.5 4.5 0s3 3.5 4.5 0 3-3.5 4.5 0 3 3.5 4.5 0"/><path d="M18 33h12"/>',
  'battery': '<rect x="6" y="14" width="34" height="20" rx="5"/><path d="M40 21h1.5a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5H40"/><path d="M25 17l-8 11h6l-2 7 9-12h-6l3-6z" fill="currentColor" stroke="none"/>',
  'inverter': '<rect x="8" y="11" width="32" height="26" rx="5"/><path d="M13 21c2-4 4-4 6 0s4 4 6 0 4-4 6 0"/><path d="M14 30h8M27 30h7"/>',
  'stabilizer': '<rect x="10" y="7" width="28" height="34" rx="5"/><circle cx="24" cy="19" r="6"/><path d="M24 19l2.5-2.5"/><path d="M15 33l4.5-2.5L24 33l4.5-2.5L33 33"/>',
  'survey': '<rect x="11" y="8" width="26" height="34" rx="4"/><path d="M18 6h12v5H18z"/><path d="M17 21l4 4 8-8"/><path d="M17 32h14"/>',
  'install': '<path d="M19 7v9M29 7v9"/><path d="M13 16h22v7a11 11 0 0 1-22 0z"/><path d="M24 34v8"/>',
  'shield': '<path d="M24 5 40 11v11c0 10-6.5 16.5-16 21-9.5-4.5-16-11-16-21V11z"/><path d="M17 24l5 5 9-10"/>',
  'wrench': '<path d="M38 10a8 8 0 0 1-10.6 10.6L12 36l-4-4 15.4-15.4A8 8 0 0 1 34 6l-5.5 5.5 4 4L38 10z"/>'
};
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

function svgIcon(key, cls) {
  const body = ICONS[key] || ICONS.ups;
  return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
}
function iconFor(it) {
  if (it.icon && ICONS[it.icon]) return it.icon;
  const c = (it.category || '').toLowerCase();
  if (c.includes('online')) return 'online-ups';
  if (c.includes('ups')) return 'ups';
  if (c.includes('batt')) return 'battery';
  if (c.includes('invert')) return 'inverter';
  if (c.includes('stab')) return 'stabilizer';
  return it.type === 'service' ? 'wrench' : 'ups';
}

/* ---------- helpers ---------- */
const money = n => '₹' + Number(n).toLocaleString('en-IN');
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

/* ---------- storage ---------- */
function defaultCatalog() {
  const src = Array.isArray(window.SM_CATALOG) ? window.SM_CATALOG : [];
  return src.map(o => Object.assign({ type: 'product', active: true, price: 0, offer: 0, image: '', spec: '', icon: '', desc: '' }, o));
}
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw !== null) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) return arr;
    }
  } catch (e) { /* ignore corrupt storage */ }
  return defaultCatalog();
}
function persist(next) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
    items = next;
    return true;
  } catch (e) {
    return false; // storage full (mostly from large photos)
  }
}

/* ---------- product cards ---------- */
function priceEl(it) {
  const pr = el('div', 'price');
  if (it.price > 0 && it.offer > 0) {
    pr.append(el('s', '', money(it.price)), el('b', '', money(it.price * (1 - it.offer / 100))), el('span', 'off', it.offer + '% OFF'));
  } else if (it.price > 0) {
    pr.append(el('b', '', money(it.price)));
  } else {
    pr.append(el('span', 'por', 'Price on request'));
  }
  return pr;
}
function quoteButton(it, cls, label) {
  const b = el('button', cls, label);
  b.type = 'button';
  b.dataset.quote = it.id;
  b.setAttribute('aria-label', (it.type === 'service' ? 'Request this service: ' : 'Request a quote for ') + it.name);
  return b;
}
function card(it, i) {
  const a = el('article', 'card');
  a.style.setProperty('--i', Math.min(i || 0, 11));
  const media = el('div', 'pmedia');
  if (it.image) {
    media.classList.add('has-img');
    const im = el('img'); im.src = it.image; im.alt = it.name; im.loading = 'lazy';
    media.append(im);
  } else {
    const pico = el('span', 'pico'); pico.innerHTML = svgIcon(iconFor(it));
    media.append(pico);
  }
  if (it.spec) media.append(el('span', 'pspec', it.spec));
  const body = el('div', 'pbody');
  body.append(el('span', 'tag', it.category || (it.type === 'service' ? 'Service' : 'Product')));
  body.append(el('h3', '', it.name), el('p', '', it.desc || ''));
  const foot = el('div', 'pfoot');
  foot.append(priceEl(it), quoteButton(it, 'btn primary sm quote-btn', 'Request a quote'));
  body.append(foot);
  a.append(media, body);
  return a;
}
function serviceCard(it, i) {
  const a = el('article', 'svc');
  a.style.setProperty('--i', i || 0);
  if (it.image) { const im = el('img', 'svc-img'); im.src = it.image; im.alt = it.name; im.loading = 'lazy'; a.append(im); }
  const tile = el('span', 'ic-tile'); tile.innerHTML = svgIcon(iconFor(it));
  a.append(tile, el('h3', '', it.name), el('p', '', it.desc || ''));
  const foot = el('div', 'svc-foot');
  foot.append(el('span', 'stag', it.category || 'Service'));
  const btn = quoteButton(it, 'svc-btn', 'Enquire ' + ARROW);
  btn.innerHTML = 'Enquire ' + ARROW;
  btn.setAttribute('aria-label', 'Request this service: ' + it.name);
  foot.append(btn);
  a.append(foot);
  return a;
}
function emptyBlock(msg, href, label) {
  const box = el('div', 'empty');
  const ic = el('span', 'empty-ic');
  ic.innerHTML = svgIcon('install');
  box.append(ic, el('b', '', msg));
  if (href && label) { const a = el('a', 'btn dark sm', label); a.href = href; box.append(a); }
  return box;
}

/* ---------- category tabs ---------- */
function syncTabs(instant) {
  const box = $('catTabs');
  if (!box) return;
  box.querySelectorAll('.tab').forEach(t => {
    const on = t.dataset.cat === activeCat;
    t.classList.toggle('on', on);
    t.setAttribute('aria-selected', on ? 'true' : 'false');
    t.tabIndex = on ? 0 : -1;
  });
  moveIndicator(instant);
}
function moveIndicator(instant) {
  const box = $('catTabs'), ind = $('tabInd');
  if (!box || !ind) return;
  const on = box.querySelector('.tab.on');
  if (!on || !on.offsetWidth) return;
  if (instant) ind.style.transition = 'none';
  ind.style.width = on.offsetWidth + 'px';
  ind.style.height = on.offsetHeight + 'px';
  ind.style.transform = 'translate(' + on.offsetLeft + 'px,' + on.offsetTop + 'px)';
  box.classList.add('ready');
  if (instant) { void ind.offsetWidth; ind.style.transition = ''; }
}
function renderTabs(cats, prods) {
  const box = $('catTabs');
  if (!box) return;
  let ind = $('tabInd');
  if (!ind) { ind = el('span', 'tab-ind'); ind.id = 'tabInd'; ind.setAttribute('aria-hidden', 'true'); box.append(ind); }
  box.querySelectorAll('.tab').forEach(n => n.remove());
  const defs = [['All', prods.length]].concat(cats.map(c => [c, prods.filter(p => p.category === c).length]));
  defs.forEach(([name, n]) => {
    const b = el('button', 'tab');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.dataset.cat = name;
    b.append(document.createTextNode(name), el('span', 'cnt', String(n)));
    b.addEventListener('click', () => {
      if (activeCat === name) return;
      activeCat = name;
      syncTabs();
      renderProducts(prods);
    });
    b.addEventListener('keydown', e => {
      const tabs = [...box.querySelectorAll('.tab')];
      const idx = tabs.indexOf(b);
      let n = null;
      if (e.key === 'ArrowRight') n = (idx + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') n = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') n = 0;
      else if (e.key === 'End') n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); tabs[n].focus(); tabs[n].click(); }
    });
    box.append(b);
  });
  syncTabs(true);
}
function renderProducts(prods) {
  const pl = $('plist');
  if (!pl) return;
  const list = activeCat === 'All' ? prods : prods.filter(p => p.category === activeCat);
  if (!list.length) pl.replaceChildren(emptyBlock('No products listed yet.'));
  else pl.replaceChildren(...list.map((it, i) => card(it, i)));
  pl.setAttribute('aria-label', activeCat === 'All' ? 'All products' : activeCat + ' products');
  const note = $('plistNote');
  if (note) note.textContent = !prods.length ? '' : (activeCat === 'All' ? 'Showing all ' + list.length + ' products' : 'Showing ' + list.length + ' of ' + prods.length + ' products');
}

/* ---------- public pages ---------- */
function renderPublic() {
  const act = items.filter(i => i.active);
  const prods = act.filter(i => i.type !== 'service');
  const services = act.filter(i => i.type === 'service');

  const present = [...new Set(prods.map(i => i.category).filter(Boolean))];
  const cats = CATEGORY_ORDER.filter(c => present.includes(c)).concat(present.filter(c => !CATEGORY_ORDER.includes(c)));
  if (activeCat !== 'All' && !cats.includes(activeCat)) activeCat = 'All';
  renderTabs(cats, prods);
  renderProducts(prods);

  const sl = $('slist');
  if (sl) {
    if (services.length) sl.replaceChildren(...services.map((it, i) => serviceCard(it, i)));
    else sl.replaceChildren(emptyBlock('No services listed yet.'));
  }

  const offers = act.filter(i => i.offer > 0 && i.price > 0);
  const ol = $('olist');
  if (ol) {
    if (offers.length) ol.replaceChildren(...offers.map((it, i) => card(it, i)));
    else ol.replaceChildren(emptyBlock('No offers at the moment. Please check back soon.', '#products', 'Browse products'));
  }
}
function setCategory(name) {
  activeCat = name;
  renderPublic();
}

/* ---------- quotation form ---------- */
function quoteText() {
  const g = id => $(id).value.trim();
  return [
    'New quotation request – S.M Power Engineers',
    'Name: ' + g('n'), 'Mobile: ' + g('p'), 'Company: ' + g('c'),
    'Requirement: ' + g('t'), 'Capacity/model: ' + g('s'), 'Quantity: ' + g('q'), 'Message: ' + g('m')
  ].join('\n');
}
function quoteValid() {
  if (!$('n').value.trim() || !/^[0-9+ ]{8,15}$/.test($('p').value.trim())) {
    $('err').textContent = 'Please enter your name and a valid mobile number.';
    return false;
  }
  if (!$('agree').checked) {
    $('err').textContent = 'Please tick the consent box to continue.';
    return false;
  }
  $('err').textContent = '';
  return true;
}
$('waBtn').addEventListener('click', () => {
  if (quoteValid()) window.open('https://wa.me/' + PHONE + '?text=' + encodeURIComponent(quoteText()), '_blank', 'noopener');
});
$('mailBtn').addEventListener('click', () => {
  if (quoteValid()) location.href = 'mailto:' + EMAIL +
    '?subject=' + encodeURIComponent('Quotation request – ' + $('n').value.trim()) +
    '&body=' + encodeURIComponent(quoteText());
});
function setSelectByText(sel, text) {
  const o = [...sel.options].find(o => o.value === text || o.text === text);
  if (o) sel.value = o.value;
}

/* ---------- quote prefill from cards ---------- */
document.addEventListener('click', e => {
  const btn = e.target.closest('[data-quote]');
  if (!btn) return;
  const it = items.find(i => i.id === btn.dataset.quote);
  if (!it) return;
  const sel = $('t');
  const req = it.type === 'service' ? 'Installation / AMC / Service' : (REQ_MAP[it.category] || 'Other');
  setSelectByText(sel, req);
  $('s').value = it.spec || '';
  $('m').value = 'Hello, I would like a quote for ' + it.name + (it.spec ? ' (' + it.spec + ')' : '') + '.';
  const form = document.querySelector('.quote-form');
  if (form) { form.classList.remove('flash'); void form.offsetWidth; form.classList.add('flash'); }
  if (location.hash === '#quote') route(); else location.hash = 'quote';
});

/* ---------- routing & anchors ---------- */
function closeMenu() {
  if (!document.body.classList.contains('menu-open')) return;
  document.body.classList.remove('menu-open');
  $('menuBtn').setAttribute('aria-expanded', 'false');
  $('menuBtn').setAttribute('aria-label', 'Open menu');
}
function route() {
  const id = location.hash.slice(1);
  const admin = id === 'admin';
  document.body.classList.toggle('admin-mode', admin);
  $('admin').hidden = !admin;
  closeMenu();
  if (admin) { document.querySelectorAll('#nav a.on').forEach(a => a.classList.remove('on')); showAdmin(); window.scrollTo(0, 0); return; }
  requestAnimationFrame(() => { moveIndicator(true); });
  const target = id && document.getElementById(id);
  if (!target) return;
  if (target.tagName === 'DETAILS') target.open = true;
  const smooth = !reduceMotion();
  requestAnimationFrame(() => {
    if (id === 'home' || target.id === 'main') window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
    else target.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  });
}
addEventListener('hashchange', route);

document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const href = a.getAttribute('href');
  const id = href.slice(1);
  const target = id && document.getElementById(id);
  if (!target) return;
  e.preventDefault();
  if (a.dataset.cat) setCategory(a.dataset.cat);
  if (a.classList.contains('skip')) target.focus({ preventScroll: true });
  if (location.hash === href) route(); else location.hash = id;
});

/* ---------- mobile menu ---------- */
$('menuBtn').addEventListener('click', () => {
  const open = document.body.classList.toggle('menu-open');
  $('menuBtn').setAttribute('aria-expanded', String(open));
  $('menuBtn').setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
document.addEventListener('click', e => {
  if (document.body.classList.contains('menu-open') && !e.target.closest('.site-header')) closeMenu();
});

/* ---------- header state, progress bar, scroll spy ---------- */
const header = $('siteHeader');
const NAV_IDS = ['home', 'about', 'products', 'services', 'offers', 'quote', 'contact'];
function spy() {
  if (document.body.classList.contains('admin-mode')) return;
  const probe = (window.scrollY || 0) + window.innerHeight * 0.4;
  let current = 'home';
  for (const id of NAV_IDS) {
    const s = document.getElementById(id);
    if (s && s.getBoundingClientRect().top + window.scrollY <= probe) current = id;
  }
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + current));
}
function onScroll() {
  const y = window.scrollY || 0;
  header.classList.toggle('scrolled', y > 24);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  $('progress').style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + '%';
  spy();
}
let ticking = false;
addEventListener('scroll', () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { ticking = false; onScroll(); });
}, { passive: true });
addEventListener('resize', () => { moveIndicator(true); onScroll(); });

/* ---------- reveal on scroll ---------- */
(function initReveal() {
  const nodes = document.querySelectorAll('[data-reveal]');
  if (!('IntersectionObserver' in window)) { nodes.forEach(n => n.classList.add('in')); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -7% 0px', threshold: 0.08 });
  nodes.forEach(n => io.observe(n));
})();

/* ---------- hero art tilt ---------- */
(function initTilt() {
  const art = $('heroArt');
  if (!art || reduceMotion() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const stage = art.querySelector('.art-stage');
  if (!stage) return;
  art.addEventListener('pointermove', e => {
    const r = art.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    stage.style.setProperty('--ry', (px * 12).toFixed(2) + 'deg');
    stage.style.setProperty('--rx', (-py * 10).toFixed(2) + 'deg');
  });
  art.addEventListener('pointerleave', () => {
    stage.style.setProperty('--ry', '0deg');
    stage.style.setProperty('--rx', '0deg');
  });
})();

/* ---------- admin ---------- */
function showAdmin() {
  const signed = sessionStorage.getItem(SESSION_KEY) === '1';
  $('login').hidden = signed;
  $('adminBox').hidden = !signed;
  if (signed) renderAdmin();
}
$('loginBtn').addEventListener('click', () => {
  if ($('pw').value === ADMIN_PASSWORD) {
    sessionStorage.setItem(SESSION_KEY, '1');
    $('pw').value = '';
    $('loginErr').textContent = '';
    showAdmin();
  } else {
    $('loginErr').textContent = 'Incorrect password.';
  }
});
$('pw').addEventListener('keydown', e => { if (e.key === 'Enter') $('loginBtn').click(); });
$('logoutBtn').addEventListener('click', () => { sessionStorage.removeItem(SESSION_KEY); location.hash = 'home'; });
$('clearBtn').addEventListener('click', () => resetForm());

function renderAdmin() {
  const list = $('alist');
  if (!items.length) { list.replaceChildren(el('p', 'note', 'No items yet. Add your first product or service above.')); return; }
  list.replaceChildren(...items.map(it => {
    const row = el('div', 'item');
    const info = el('div');
    info.append(el('b', '', it.name));
    const meta = el('div', 'meta', (it.type === 'service' ? 'Service' : 'Product') + ' · ' +
      (it.category || '—') + ' · ' + (it.price > 0 ? money(it.price) : 'On request') +
      (it.offer > 0 ? ' · ' + it.offer + '% off' : '') + ' · ');
    meta.append(el('b', '', it.active ? 'Visible' : 'Hidden'));
    info.append(meta);
    const btns = el('div', 'btns');
    const ed = el('button', 'ghostbtn', 'Edit'); ed.type = 'button';
    ed.onclick = () => editItem(it);
    const del = el('button', 'ghostbtn danger', 'Delete'); del.type = 'button';
    del.onclick = () => {
      if (armed !== it.id) { armed = it.id; del.textContent = 'Click again to delete'; return; }
      removeItem(it.id);
    };
    ed.setAttribute('aria-label', 'Edit ' + it.name);
    del.title = 'Delete ' + it.name;
    btns.append(ed, del);
    row.append(info, btns);
    return row;
  }));
}
function editItem(it) {
  eid = it.id; armed = '';
  $('ftype').value = it.type;
  $('fact').value = it.active ? '1' : '0';
  $('fname').value = it.name;
  $('fcat').value = it.category || '';
  $('fspec').value = it.spec || '';
  $('fprice').value = it.price || '';
  $('foffer').value = it.offer || 0;
  $('fdesc').value = it.desc || '';
  $('fimg').value = '';
  $('fmsg').className = 'msg';
  $('fmsg').textContent = 'Editing: ' + it.name;
  window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' });
}
function resetForm() {
  eid = ''; armed = '';
  ['fname', 'fcat', 'fspec', 'fprice', 'fdesc'].forEach(i => { $(i).value = ''; });
  $('foffer').value = 0;
  $('fact').value = '1';
  $('ftype').value = 'product';
  $('fimg').value = '';
}

/* Resize photos before saving so browser storage does not fill up */
function readImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const max = 900;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.85));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

async function saveItem() {
  const msg = $('fmsg');
  const name = $('fname').value.trim();
  if (!name) { msg.className = 'msg err'; msg.textContent = 'Name is required.'; return; }

  msg.className = 'msg';
  msg.textContent = 'Saving…';
  const prev = eid ? items.find(i => i.id === eid) : null;
  let image = prev ? (prev.image || '') : '';
  const file = $('fimg').files[0];
  if (file) {
    try { image = await readImage(file); }
    catch (e) { msg.className = 'msg err'; msg.textContent = 'Photo could not be read. Try another image.'; return; }
  }

  const obj = {
    id: eid || Date.now().toString(36),
    type: $('ftype').value,
    active: $('fact').value === '1',
    name,
    category: $('fcat').value.trim(),
    spec: $('fspec').value.trim(),
    price: Math.max(0, Number($('fprice').value) || 0),
    offer: Math.min(100, Math.max(0, Number($('foffer').value) || 0)),
    desc: $('fdesc').value.trim(),
    image,
    icon: prev ? (prev.icon || '') : ''
  };
  const next = eid ? items.map(i => i.id === eid ? obj : i) : [...items, obj];
  if (persist(next)) {
    resetForm();
    msg.className = 'msg';
    msg.textContent = 'Saved. The website is updated.';
    renderPublic();
    renderAdmin();
  } else {
    msg.className = 'msg err';
    msg.textContent = 'Could not save: browser storage is full. Use smaller photos or remove old items.';
  }
}
$('saveBtn').addEventListener('click', saveItem);

function removeItem(id) {
  persist(items.filter(i => i.id !== id));
  armed = '';
  renderPublic();
  renderAdmin();
}

$('resetBtn').addEventListener('click', () => {
  const btn = $('resetBtn');
  if (!resetArmed) { resetArmed = true; btn.textContent = 'Click again to reset'; return; }
  try { localStorage.removeItem(KEY); } catch (e) {}
  items = defaultCatalog();
  resetArmed = false;
  btn.textContent = 'Reset catalogue';
  resetForm();
  $('fmsg').className = 'msg';
  $('fmsg').textContent = 'Catalogue reset to the default list.';
  renderPublic();
  renderAdmin();
});

/* ---------- consent ---------- */
function loadAnalytics() { /* add analytics code here; it runs only after consent */ }
let choice = null;
try { choice = localStorage.getItem(CONSENT_KEY); } catch (e) {}
$('consent').hidden = !!choice;
if (choice === 'all') loadAnalytics();
document.querySelectorAll('#consent [data-c]').forEach(btn => btn.addEventListener('click', () => {
  try { localStorage.setItem(CONSENT_KEY, btn.dataset.c); } catch (e) {}
  $('consent').hidden = true;
  if (btn.dataset.c === 'all') loadAnalytics();
}));
$('cookieSettings').addEventListener('click', () => { $('consent').hidden = false; });

/* ---------- start ---------- */
items = load();
renderPublic();
route();
onScroll();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => moveIndicator(true));
