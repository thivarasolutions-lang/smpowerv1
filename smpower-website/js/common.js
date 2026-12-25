/* Shared helpers, category definitions and local catalogue state.
   Loaded by both the public website and the admin page. */
const CATS = {
  'ups': ['UPS', 'Line-interactive backup for desktops, billing counters and office workstations — sized to your actual load.', ['Load sizing', 'Supply', 'Battery backup planning']],
  'online-ups': ['Online UPS', 'Continuous, conditioned power for labs, servers and critical equipment where a transfer gap is not acceptable.', ['Site load study', 'Supply & commissioning', 'Battery bank setup']],
  'batteries': ['Batteries', 'Sealed maintenance-free and tubular batteries for UPS systems, inverters and long-backup installations.', ['Battery testing', 'Replacement', 'Bank sizing']],
  'inverters': ['Inverters', 'Pure sine wave backup power for homes, shops and small offices — with the right battery bank for your hours of use.', ['Capacity advice', 'Supply', 'Installation']],
  'stabilizers': ['Stabilizers', 'Servo and static voltage stabilisation that protects equipment from spikes, dips and wide voltage swings.', ['Voltage check', 'Supply', 'Installation']],
  'services': ['AMC & Installation', 'From the first site visit to annual maintenance — installation, testing and support for your power system.', ['Site survey', 'Installation & AMC', 'Battery care', 'Repairs']]
};
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const money = n => Number(n) > 0 ? '₹' + Math.round(Number(n)).toLocaleString('en-IN') : 'On request';
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};
let catalog = store.get('smpower.draft') || window.CATALOG || [];

/* Shared responsive navigation for public pages. */
(function(){
  'use strict';
  const btn=document.getElementById('menuBtn');
  const nav=document.getElementById('siteNav');
  const header=document.getElementById('siteHeader');
  if(btn&&nav){
    btn.addEventListener('click',()=>{
      const open=btn.getAttribute('aria-expanded')!=='true';
      btn.setAttribute('aria-expanded',String(open));
      btn.setAttribute('aria-label',open?'Close menu':'Open menu');
      nav.classList.toggle('open',open);
      document.body.classList.toggle('nav-open',open);
    });
    nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{
      btn.setAttribute('aria-expanded','false');
      btn.setAttribute('aria-label','Open menu');
      nav.classList.remove('open');
      document.body.classList.remove('nav-open');
    }));
  }
  window.addEventListener('scroll',()=>{if(header)header.classList.toggle('scrolled',window.scrollY>10);},{passive:true});
})();
