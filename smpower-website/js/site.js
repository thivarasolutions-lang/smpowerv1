(function(){
const ic={Call:['tel:+919840197005','M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z'],WhatsApp:['https://wa.me/919840197005','M4 20l1.4-4.2A8 8 0 1 1 8.3 18.6Z'],Menu:['menu.html','M4 7h16M4 12h16M4 17h16']};
function group(cls){const n=document.createElement('nav');n.className=cls;n.setAttribute('aria-label',cls==='utils'?'Header shortcuts':'Quick actions');
n.innerHTML=Object.entries(ic).map(([k,[h,d]])=>'<a href="'+h+'" aria-label="'+k+'" title="'+k+'"'+(k==='WhatsApp'?' target="_blank" rel="noopener"':'')+'><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg><span>'+k+'</span></a>').join('');return n;}
const head=document.querySelector('.header-wrap');if(head){head.append(group('utils'));document.body.append(group('float'));}
document.querySelectorAll('.service-card,.contact-detail,.contact-form-card,.menu-groups nav,.catalogue-grid .tile').forEach(el=>el.setAttribute('data-reveal',''));
document.querySelectorAll('.tiles,.svc,.catalogue-grid,.service-grid,.menu-groups').forEach(g=>[...g.children].forEach((el,i)=>el.style.transitionDelay=(i%3)*90+'ms'));
if('IntersectionObserver' in window){const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');o.unobserve(e.target);}}),{threshold:.1});document.querySelectorAll('[data-reveal]').forEach(el=>o.observe(el));}
else document.querySelectorAll('[data-reveal]').forEach(el=>el.classList.add('in'));
const top=document.getElementById('toTop');if(top){addEventListener('scroll',()=>top.classList.toggle('show',scrollY>400),{passive:true});top.addEventListener('click',()=>scrollTo({top:0}));}
})();
(function(){
const root=document.documentElement,head=document.querySelector('.header-wrap');
if(head){const b=document.createElement('button');b.type='button';b.className='theme';
const label=()=>{const d=root.dataset.theme==='dark';b.textContent=d?'☀':'☾';b.setAttribute('aria-label',d?'Switch to light mode':'Switch to dark mode');};
b.onclick=()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('smp.theme',root.dataset.theme)}catch(e){}label();};label();head.append(b);}
let bar=document.getElementById('progress');if(!bar){bar=document.createElement('div');bar.id='progress';document.body.append(bar);}
addEventListener('scroll',()=>bar.style.setProperty('--sp',scrollY/Math.max(1,root.scrollHeight-innerHeight)),{passive:true});
if(!matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches)return;
const card='.tile,.feature-card,.service-card,.point';
document.querySelectorAll(card).forEach(e=>e.classList.add('glow'));
addEventListener('pointermove',e=>{const c=e.target.closest&&e.target.closest(card);if(c){c.classList.add('glow');const r=c.getBoundingClientRect();c.style.setProperty('--x',e.clientX-r.left+'px');c.style.setProperty('--y',e.clientY-r.top+'px');}
const q=document.querySelector('.equip');if(q){q.style.setProperty('--px',(e.clientX/innerWidth-.5)*18+'px');q.style.setProperty('--py',(e.clientY/innerHeight-.5)*12+'px');}},{passive:true});
})();
(function(){
const paths=['M0 90H220L260 130H520L550 100H760','M1200 70H990L940 120V230L900 270H700','M0 420H160L220 360H430L470 400H640','M1200 390H1040L990 440H820'];
document.querySelectorAll('.hero,.subhero').forEach(h=>h.insertAdjacentHTML('afterbegin','<svg class="circuit" viewBox="0 0 1200 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+paths.map(d=>'<path class="t" d="'+d+'"/><path class="p" pathLength="1" d="'+d+'"/>').join('')+'</svg>'));
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
addEventListener('click',e=>{if(!e.clientX||!e.target.closest('.btn,.tile,.utils a,.float a,.theme'))return;
for(let i=0;i<8;i++){const s=document.createElement('i');s.className='spark';s.style.left=e.clientX+'px';s.style.top=e.clientY-7+'px';s.style.setProperty('--r',i*45+'deg');document.body.append(s);setTimeout(()=>s.remove(),500);}});
})();
