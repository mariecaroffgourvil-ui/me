const $=id=>document.getElementById(id),E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const TODAY=()=>iso(new Date()),dt=d=>new Date(d+'T12:00'),R=n=>Math.round(n*100)/100,N=x=>+String(x??'').replace(',','.')||0;
const pct=(a,b)=>b?Math.round(Math.min(1,Math.max(0,a/b))*100):0;
const eur=n=>Number(n||0).toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
const fdate=(d,o={day:'numeric',month:'short'})=>d?dt(d).toLocaleDateString('fr-FR',o):'';
const mName=(k,o={month:'long',year:'numeric'})=>dt(k+'-15').toLocaleDateString('fr-FR',o);
const addM=(k,n)=>{const[y,m]=k.split('-').map(Number);return iso(new Date(y,m-1+n,1)).slice(0,7)};
const weekOf=d=>{const x=dt(d);x.setDate(x.getDate()-(x.getDay()+6)%7);return iso(x)};
const weekDays=k=>[...Array(7)].map((_,i)=>{const x=dt(k);x.setDate(x.getDate()+i);return iso(x)});
const monthDays=k=>{const[y,m]=k.split('-').map(Number);return[...Array(new Date(y,m,0).getDate())].map((_,i)=>k+'-'+String(i+1).padStart(2,'0'))};
const M27=[...Array(12)].map((_,i)=>'2027-'+String(i+1).padStart(2,'0'));
/* état */
const ACT={},FIX={};
const DOCS=['budget','goals','habits','life','work','dream','journal'],D={},SEED={},ref={},state={},ui={open:new Set(),filter:{}};
let assets=null,downloads=null,tab='dashboard';
/* accords : le pronom (Elle / Il) prime, puis le genre, sinon formule neutre */
const sexe=()=>{const o=D.journal?.ob||{};return o.pronoun==='Il'?'m':o.pronoun==='Elle'?'f':o.pronoun==='Iel'||o.pronoun==='Autre'?'x':o.gender==='Homme'?'m':o.gender==='Femme'?'f':'x'};
const gx=(m,f,x)=>({m,f,x})[sexe()];
const get=p=>p.split('.').reduce((o,k)=>o?.[k],D);
function set(p,v){const a=p.split('.'),last=a.pop();let o=D;for(const k of a)o=o[k]??={};o[last]=v;save(a[0]||last)}
function save(n){const s=state[n];if(!s?.loaded)return;s.dirty=true;s.rev++;$('status').textContent='Enregistrement…';clearTimeout(s.timer);s.timer=setTimeout(()=>flush(n),600)}
/* une seule écriture à la fois par document ; en cas d'échec, nouvel essai */
function flush(n){const s=state[n];if(!s?.dirty)return s?.busy;if(s.busy)return s.busy.then(()=>flush(n));clearTimeout(s.timer);const rev=s.rev;
return s.busy=cloud.write(n,D[n],s.version).then(async saved=>{s.busy=null;if(!saved){s.dirty=false;await pull(true);$('status').textContent='Modifié sur un autre appareil : rechargé, refais la dernière saisie';return}
s.version++;if(s.rev===rev){s.dirty=false;if(!DOCS.some(k=>state[k].dirty))$('status').textContent='Enregistré'}else return flush(n)},
()=>{s.busy=null;$('status').textContent='Non enregistré : vérifie la connexion';clearTimeout(s.timer);s.timer=setTimeout(()=>flush(n),5000)})}
/* relit la base sans toucher aux documents en attente d'enregistrement */
async function pull(force){const rows=await cloud.read();let changed=false;for(const n of DOCS){const s=state[n]??={dirty:false,rev:0},row=rows.find(r=>r.doc===n),version=row?.version||0;
if(s.dirty||(s.loaded&&s.version===version))continue;D[n]={...SEED[n](),...(row?.data||{})};s.version=version;s.loaded=true;changed=true}
if(changed)localize(rows);
if(changed&&migrate())save('budget');
if(changed||force){await photos.load().catch(()=>{});render()}}
/* composants */
const fid=p=>'f-'+p.replace(/\W/g,'_');
const inp=(p,type='text',label='',cls='',ph=label)=>`<input type="${type}" id="${fid(p)}" data-b="${p}" value="${E(get(p)??'')}" class="${cls}" aria-label="${E(label)}" placeholder="${E(ph)}"${type==='number'?' step="0.01" inputmode="decimal"':''}>`;
const area=(p,label,rows=3)=>`<textarea id="${fid(p)}" data-b="${p}" rows="${rows}" aria-label="${E(label)}" placeholder="${E(label)}">${E(get(p)??'')}</textarea>`;
const sel=(p,opts,label)=>`<select id="${fid(p)}" data-b="${p}" aria-label="${E(label)}">${opts.map(o=>{const[v,t]=Array.isArray(o)?o:[o,o];return`<option value="${E(v)}" ${String(get(p)??'')===String(v)?'selected':''}>${E(t)}</option>`}).join('')}</select>`;
const chk=(p,label)=>`<input type="checkbox" id="${fid(p)}" data-b="${p}" ${get(p)?'checked':''} aria-label="${E(label)}">`;
const del=(p,i)=>`<button class="x" data-del="${p}" data-i="${E(i)}" aria-label="Supprimer">✕</button>`;
const addForm=(p,fields,label='Ajouter')=>`<details data-k="add-${p}"><summary>+ ${label}</summary><form class="row" data-form="${p}">${fields.map(([n,ph,type='text',opts])=>opts?`<select name="${n}" aria-label="${ph}">${opts.map(o=>`<option>${o}</option>`).join('')}</select>`:type==='date'?`<label class="dated"><span>${ph}</span><input name="${n}" id="${fid(p+n)}" type="date" value="${TODAY()}" ${n===fields[0][0]?'required':''}></label>`:`<input name="${n}" id="${fid(p+n)}" type="${type}" placeholder="${ph}" aria-label="${ph}" class="${type==='text'?'grow':''}" ${n===fields[0][0]?'required':''}${type==='number'?' step="0.01"':''}>`).join('')}<button class="go">${label}</button></form></details>`;
const bar=v=>`<div class="bar"><i style="width:${v}%"></i></div>`;
const card=(title,body,cls='')=>`<section class="card ${cls}">${title?`<h2>${title}</h2>`:''}${body}</section>`;
const empty=t=>`<p class="muted">${t}</p>`;
function chart(vals,labels,unit=''){const v=vals.filter(x=>x!=null);if(!v.length)return empty('Le graphique apparaîtra avec tes premières données.');let lo=Math.min(...v),hi=Math.max(...v);if(lo===hi){lo-=1;hi+=1}const X=i=>30+i*(540/Math.max(1,vals.length-1)),Y=x=>130-(x-lo)/(hi-lo)*105;const pts=vals.map((x,i)=>x==null?null:[X(i),Y(x),x,i]).filter(Boolean),l=pts.at(-1),step=Math.ceil(vals.length/8);
return`<svg class="chart" viewBox="0 0 600 165" role="img" aria-label="Évolution"><polyline fill="none" stroke="#111" stroke-width="1.5" points="${pts.map(p=>p[0]+','+p[1]).join(' ')}"/>${pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3"><title>${E(labels[p[3]])} : ${p[2]}${unit}</title></circle>`).join('')}<circle cx="${l[0]}" cy="${l[1]}" r="9" fill="#dcff3c"/><circle cx="${l[0]}" cy="${l[1]}" r="3"/><text x="${Math.min(560,l[0])}" y="${l[1]-14}" text-anchor="middle" font-size="12">${l[2].toLocaleString('fr-FR')}${unit}</text>${labels.map((t,i)=>i%step?'':`<text x="${X(i)}" y="157" font-size="11" fill="#7e7e85" text-anchor="middle">${E(t)}</text>`).join('')}</svg>`}
function pic(p,label){const id=get(p);return`<div class="pic">${id?`<img src="${E(photos.url(id))}" alt="${E(label)}">`:''}<div class="${id?'tools':''}">${assets?`<label class="btn">${id?'Remplacer':'＋ '+E(label)}<input type="file" accept="image/*" data-img="${p}"></label>`:`<span class="muted">${E(label)}</span>`}${id&&assets?`<button data-unimg="${p}" aria-label="Retirer la photo">✕</button>`:''}</div></div>`}
function calendar(k,mini,sel){const days=monthDays(k),off=(dt(days[0]).getDay()+6)%7;return`<div class="cal ${mini?'mini':''}">${['L','M','M','J','V','S','D'].map(x=>`<b>${x}</b>`).join('')}${'<div></div>'.repeat(off)}${days.map(d=>{const ev=events().filter(e=>e.d===d),t=d===TODAY()?'today':'';if(mini)return sel?`<button class="day ${t} ${ev.length?'ev':''} ${d===sel?'sel':''}" data-ui="day" data-v="${d}" aria-label="${fdate(d)}">${+d.slice(8)}<span class="dots">${[...new Set(ev.map(evColor).filter(Boolean))].slice(0,3).map(calDot).join('')}</span></button>`:`<div class="day ${t} ${ev.length?'ev':''}" title="${E(ev.map(e=>e.t).join(', '))}">${+d.slice(8)}</div>`;const s=dayScore(d);return`<div class="day ${t} ${s>=50?'good':''}">${+d.slice(8)}${s?`<span class="muted"> ${s}%</span>`:''}${ev.map(e=>`<em>${E(e.t)}</em>`).join('')}</div>`}).join('')}</div>`}
/* rendu et interactions */
let down=false,pending=false;
const ICONS={food:'M7 3v7a2 2 0 0 0 4 0V3M9 12v9M18 3c-2 2-3 5-3 8h3v10',dashboard:'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',fitness:'M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z',finance:'M3 7h18v12H3zM3 11h18M7 15h3',recaps:'M5 3h14v18H5zM8 8h8M8 12h8M8 16h5',beauty:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12l3 3 5-6',plus:'M12 5v14M5 12h14',menu:'M4 7h16M4 12h16M4 17h16'};
const TABS={dashboard:'Accueil',finance:'Finance',food:'Alimentation'};
const MENU=['dashboard','beauty','fitness','food','finance','career','culture','bilan','reglages'];
const icon=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[k]}"/></svg>`;
function render(){const a=document.activeElement?.id,pg=PAGES[tab],y=scrollY,ready=DOCS.every(n=>D[n]),onb=ready&&!D.journal.onboarded;document.body.classList.toggle('onb-on',!!onb);document.body.classList.remove('ck-on');
const news=ready&&!onb?rcCount():0,badge=k=>k==='bilan'&&news?`<b class="badge" aria-label="${news} nouveau">${news}</b>`:'';
const here=tab==='recaps'?'bilan':tab,links=[...MENU,...Object.keys(PAGES).filter(k=>!MENU.includes(k)&&k!=='recaps')].filter(k=>PAGES[k]&&(!ready||shown(k))).map(k=>`<a href="#${k}" ${k===here?'aria-current="page"':''}>${PAGES[k].nav}${badge(k)}</a>`).join('');
$('nav').innerHTML=links;
const bar_=Object.entries(TABS).filter(([k])=>!ready||shown(k)).map(([k,t])=>`<a href="#${k}" aria-label="${t}" ${k===tab?'aria-current="page"':''}>${icon(k)}<span>${t}</span></a>`);
bar_.splice(Math.min(2,bar_.length),0,`<button class="plus" data-act="quick" aria-label="Ajouter" aria-expanded="${!!ui.quick}">${icon('plus')}</button>`);
bar_.push(`<button class="more ${TABS[tab]?'':'on'}" data-act="more" aria-expanded="${!!ui.more}">${icon('menu')}<span>Menu</span>${news?`<b class="badge" aria-label="${news} nouveau">${news}</b>`:''}</button>`);$('tabbar').innerHTML=bar_.join('');
document.body.dataset.tab=tab;
$('menu').innerHTML=icon('menu');$('menu').setAttribute('aria-expanded',!!ui.more);$('sheet').hidden=!ui.more;$('sheet').innerHTML=links;
$('quick').hidden=!ui.quick||onb||!ready;$('quick').innerHTML=$('quick').hidden?'':quickSheet();$('backdrop').hidden=!(ui.quick||ui.more);
const pills=ready&&!onb?pg.pills?.()||[]:[];
$('head').innerHTML=onb?'':`${pg.eyebrow?`<div class="eyebrow">${pg.eyebrow()}</div>`:''}<h1 data-type="t-${tab}" data-speed="70">${pg.title}</h1><div class="pills">${pills.map(x=>`<span class="pill">${x}</span>`).join('')}</div>`;
const rows=ui.last===tab?[...document.querySelectorAll('[data-row]')].map(e=>[e.dataset.row,e.scrollLeft]):[];
$('view').innerHTML=!ready?'<p class="muted">Chargement de ton espace…</p>':onb?onboarding():`<div class="grid" style="${ui.last===tab?'animation:none':''}">${pg.view()}</div>`;
ui.last=tab;document.querySelectorAll('details[data-k]').forEach(d=>{d.open=ui.open.has(d.dataset.k)});for(const[k,x]of rows){const e=document.querySelector(`[data-row="${CSS.escape(k)}"]`);if(e)e.scrollLeft=x}if(a)$(a)?.focus({preventScroll:true});scrollTo(0,y);typewrite()}
ACT.theme=d=>{try{localStorage.setItem('me-theme',d.v)}catch(e){}themeApply()};
ACT.more=()=>{ui.more=!ui.more;ui.quick=false};
ACT.close=()=>{ui.more=ui.quick=false};
const later=()=>{if(down)pending=true;else setTimeout(render)};
addEventListener('pointerdown',()=>down=true,true);addEventListener('pointerup',()=>setTimeout(()=>{down=false;if(pending){pending=false;render()}},30),true);addEventListener('pointercancel',()=>down=false,true);
function go(){const h=location.hash.slice(1);tab=PAGES[h]&&(!D.journal||shown(h))?h:'dashboard';ui.more=ui.quick=false;ui.danger='';ui.filter.fin='';ui.rc=null;TW.reset();render();scrollTo(0,0)}
document.addEventListener('click',e=>{if(ui.more&&e.target.closest('#sheet a,#tabbar a')){ui.more=false;render()}});
document.addEventListener('toggle',e=>{const k=e.target.dataset?.k;if(k)ui.open[e.target.open?'add':'delete'](k)},true);
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.b&&(t.tagName==='TEXTAREA'||t.type==='text'))set(t.dataset.b,t.value)});
document.addEventListener('change',async e=>{const t=e.target;if(t.dataset.img)return upload(t);if(t.dataset.restore!==undefined)return restore(t);const p=t.dataset.b;if(!p)return;set(p,t.type==='checkbox'?t.checked:t.type==='number'&&t.value!==''?+t.value:t.value);if(t.tagName!=='TEXTAREA')later()});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,p=f.dataset.form;if(!p)return;const o=Object.fromEntries(new FormData(f));for(const i of f.querySelectorAll('[type=number]'))o[i.name]=N(o[i.name]);const list=get(p)||[];const item={id:uid(),...o};FIX[p.split('.').slice(0,2).join('.')]?.(item);set(p,[...list,item]);render()});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
if(d.del){const l=get(d.del);set(d.del,l.filter(x=>x.id!==d.i))}
else if(d.tog)set(d.tog,!get(d.tog));
else if(d.ui){ui[d.ui]=d.v}
else if(d.filter){ui.filter[d.filter]=d.v}
else if(d.unimg){const id=get(d.unimg);set(d.unimg,'');assets?.delete(id).catch(()=>{})}
else if(d.act)ACT[d.act](d);else return;render()});
async function storeImage(f){let blob=f;try{const img=await createImageBitmap(f),s=Math.min(1,1400/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=img.width*s;c.height=img.height*s;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.85))}catch(e){}return(await assets.upload(blob)).id}
async function upload(input){const f=input.files[0],p=input.dataset.img;if(!f||!assets)return;$('status').textContent='Envoi de la photo…';try{const old=get(p);set(p,await storeImage(f));if(old)assets.delete(old).catch(()=>{});$('status').textContent='Photo ajoutée';render()}catch(e){$('status').textContent='Photo non envoyée : '+(e.message||'erreur')}}
async function exportData(){await downloads.save({filename:'me-sauvegarde-'+TODAY()+'.json',data:JSON.stringify({...D,photos:await photos.dump()})})}
async function restore(input){try{const j=JSON.parse(await input.files[0].text());if(!DOCS.every(n=>j[n]&&typeof j[n]==='object'))throw 0;ui.restore=j;render()}catch(e){$('status').textContent='Fichier non reconnu'}}
let started=false;
async function start(){if(started)return;started=true;$('gate').hidden=true;document.querySelector('.shell').hidden=false;
addEventListener('hashchange',go);go();
try{await pull()}catch(e){started=false;return gate('Impossible de charger tes données. Vérifie la connexion (et que le script SQL a été exécuté).','Réessayer',start)}
assets=photos;downloads=files;$('status').textContent='Synchronisé';render();gcal.sync();
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')DOCS.forEach(flush);else{pull().catch(()=>{});if(Date.now()-(gcal.cache()?.at||0)>6e5)gcal.sync()}});
addEventListener('beforeunload',e=>{if(DOCS.some(n=>state[n]?.dirty))e.preventDefault()})}
async function boot(){if(!sb)return gate('Connexion impossible : vérifie ton réseau puis recharge la page.','Recharger',()=>location.reload());
const{data}=await sb.auth.getSession();if(location.search.includes('code='))history.replaceState(null,'',location.pathname+location.hash);
user=data.session?.user;gcal.capture(data.session);if(user)return start();gate('Ton espace personnel.','Connexion avec Google',signIn)}

/* apparence : propre à chaque appareil (auto suit le réglage du système) */
const themeGet=()=>{try{return localStorage.getItem('me-theme')||'auto'}catch(e){return'auto'}};
const themeDark=matchMedia('(prefers-color-scheme: dark)');
function themeApply(){const t=themeGet(),d=t==='dark'||(t==='auto'&&themeDark.matches);document.documentElement.dataset.theme='light';document.documentElement.dataset.frame=d?'dark':'light';document.querySelector('meta[name=theme-color]').content=d?'#121310':'#f6f6f2'}
themeDark.addEventListener('change',themeApply);
const themeSeg=()=>`<div class="seg">${[['auto','Auto'],['light','Clair'],['dark','Sombre']].map(([v,t])=>`<button class="${themeGet()===v?'on':''}" data-act="theme" data-v="${v}" aria-pressed="${themeGet()===v}">${t}</button>`).join('')}</div><p class="muted">Auto suit le réglage de cet appareil.</p>`;
document.addEventListener('click',e=>{if(!e.target.closest('a.home'))return;ui.prep=false;ui.more=ui.quick=false;if(location.hash.slice(1)==='dashboard'){render();scrollTo(0,0)}});
