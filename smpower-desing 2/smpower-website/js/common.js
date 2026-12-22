const CATS = {
  'ups': ['UPS', 'Backup for desktops, billing counters and offices.', ['Load sizing', 'Supply', 'Battery backup planning']],
  'online-ups': ['Online UPS', 'Continuous conditioned power for labs, servers and critical equipment.', ['Site load study', 'Supply and commissioning', 'Battery bank setup']],
  'batteries': ['Batteries', 'Tubular and SMF batteries across brands.', ['Battery testing', 'Replacement', 'Price quotation']],
  'inverters': ['Inverters', 'Backup power for homes and shops.', ['Capacity advice', 'Supply', 'Installation']],
  'services': ['AMC & Installation', 'Installation and annual maintenance.', ['UPS installation', 'Preventive maintenance', 'Annual contracts']]
};
const $ = id => document.getElementById(id);
const esc = s => String(s || '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const money = n => n > 0 ? '₹' + Number(n).toLocaleString('en-IN') : 'On request';
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};
let catalog = store.get('smpower.draft') || window.CATALOG || [];
