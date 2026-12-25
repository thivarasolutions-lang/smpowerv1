const PASSWORD = 'change-me';   // change before going live
let editing = '', armed = '';
$('cat').innerHTML = Object.entries(CATS).map(([k, c]) => `<option value="${k}">${c[0]}</option>`).join('');
$('login').onsubmit = e => {
  e.preventDefault();
  if (cloud) {
    if (!db) { $('lerr').textContent = 'Cannot reach Firebase. Check your internet.'; return; }
    firebase.auth().signInWithEmailAndPassword($('email').value.trim(), $('pw').value).catch(() => $('lerr').textContent = 'Sign-in failed.');
    return;
  }
  if ($('pw').value !== PASSWORD) { $('lerr').textContent = 'Incorrect password.'; return; }
  $('login').hidden = true; $('box').hidden = false; render();
};
async function commit(next) {
  if (db) {
    try {
      const batch = db.batch(), col = db.collection('products');
      catalog.filter(p => !next.some(n => n.id === p.id)).forEach(p => batch.delete(col.doc(p.id)));
      next.filter(n => !catalog.includes(n)).forEach(n => batch.set(col.doc(n.id), n));
      await batch.commit();
      return true;
    } catch (e) { $('msg').textContent = 'Save failed. Check the admin UID in the rules.'; return false; }
  }
  if (!store.set('smpower.draft', next)) { $('msg').textContent = 'Storage full. Use smaller photos.'; return false; }
  catalog = next; render(); return true;
}
function render() {
  $('list').innerHTML = Object.entries(CATS).map(([k, c]) => `<h3>${c[0]}</h3>` + catalog.filter(p => p.cat === k).map(p =>
    `<div class="item"><span><b>${esc(p.name)}</b> ${esc(p.brand)} ${esc(p.spec)} · ${money(p.price)}</span><span><button data-e="${esc(p.id)}">Edit</button> <button data-x="${esc(p.id)}">Delete</button></span></div>`).join('')).join('');
  $('list').querySelectorAll('[data-e]').forEach(b => b.onclick = () => {
    const p = catalog.find(x => x.id === b.dataset.e);
    editing = p.id;
    ['cat', 'brand', 'name', 'spec', 'price', 'desc'].forEach(f => $(f).value = p[f]);
    $('f').scrollIntoView();
  });
  $('list').querySelectorAll('[data-x]').forEach(b => b.onclick = () => {
    if (armed !== b.dataset.x) { armed = b.dataset.x; b.textContent = 'Confirm?'; return; }
    commit(catalog.filter(p => p.id !== armed));
  });
}
const shrink = async (file, max = 500, type = 'image/webp') => {
  const img = await createImageBitmap(file), s = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = img.width * s; c.height = img.height * s;
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  const out = c.toDataURL(type, 0.75);
  return type === 'image/webp' && !out.startsWith('data:image/webp') ? c.toDataURL('image/jpeg', 0.75) : out;
};
$('f').onreset = () => editing = '';
$('f').onsubmit = async e => {
  e.preventDefault();
  const old = catalog.find(p => p.id === editing);
  let image = old ? old.image : '';
  try { if ($('img').files[0]) image = await shrink($('img').files[0]); }
  catch (err) { $('msg').textContent = 'Could not read that photo.'; return; }
  const brand = $('brand').value.trim();
  const same = catalog.find(p => brand && p.brand === brand && p.brandLogo);
  let brandLogo = old && old.brand === brand ? old.brandLogo || '' : same ? same.brandLogo : '';
  try { if ($('blogo').files[0]) brandLogo = await shrink($('blogo').files[0], 240, 'image/png'); }
  catch (err) { $('msg').textContent = 'Could not read that logo.'; return; }
  const item = { id: editing || 'p' + Date.now(), cat: $('cat').value, brand, brandLogo, name: $('name').value.trim(),
    spec: $('spec').value.trim(), price: Math.max(0, +$('price').value || 0), desc: $('desc').value.trim(), image };
  const list = old ? catalog.map(p => p.id === editing ? item : p) : [...catalog, item];
  if (await commit(brandLogo ? list.map(p => p.brand === brand ? { ...p, brandLogo } : p) : list)) { $('f').reset(); $('msg').textContent = 'Saved.'; }
};
$('dl').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['window.CATALOG = ' + JSON.stringify(catalog) + ';'], { type: 'text/javascript' }));
  a.download = 'catalog.js'; a.click();
};

/* ---------- Firebase sign-in ---------- */
if (cloud) { $('emailRow').hidden = false; $('dl').hidden = true; }
if (db) {
  let stop = null;
  $('out').hidden = false;
  $('out').onclick = () => firebase.auth().signOut();
  firebase.auth().onAuthStateChanged(user => {
    $('login').hidden = Boolean(user);
    $('box').hidden = !user;
    if (stop) { stop(); stop = null; }
    if (user) stop = db.collection('products').onSnapshot(s => { catalog = s.docs.map(d => d.data()); render(); });
  });
}
