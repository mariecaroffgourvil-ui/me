/* Effet machine à écrire. Le temps écoulé est mémorisé : un nouvel affichage ne relance pas la frappe. */
const TW={starts:new Map(),raf:0,reset(){TW.starts.clear()}};
function typewrite(){cancelAnimationFrame(TW.raf);if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;let more=false;
for(const el of document.querySelectorAll('[data-type]')){if(el.closest('[hidden]'))continue;const full=el.dataset.full??=el.textContent,key=el.dataset.type+'|'+full;
if(!TW.starts.has(key))TW.starts.set(key,performance.now()+Number(el.dataset.delay||0));
const n=Math.max(0,Math.floor((performance.now()-TW.starts.get(key))/(Number(el.dataset.speed)||45)));
if(n>=full.length){el.textContent=full;el.classList.remove('typing');continue}
more=true;el.setAttribute('aria-label',full);el.classList.toggle('typing',n>0||!el.dataset.delay);
/* le reste du texte est présent mais invisible : la mise en page ne bouge pas */
const a=document.createElement('span'),b=document.createElement('span');a.textContent=full.slice(0,n);b.textContent=full.slice(n);a.className='typed';b.style.visibility='hidden';el.replaceChildren(a,b)}
if(more)TW.raf=requestAnimationFrame(typewrite)}
