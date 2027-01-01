/* forme et santé : séances, repas à partir de recettes, liste de courses, eau */
const recipe=id=>RECIPES.find(r=>r.id===id);
/* une case garde le nom affiché (l, d) et, si c'est une recette, son identifiant (lr, dr) */
const slotRecipe=(m,k)=>{const r=recipe(m?.[k+'r']);return r&&r.name===m[k]?r:null};
const portions=()=>N(D.life.portions)||1;
/* créneaux d’une journée : matin, midi, soir, plus un dessert facultatif le midi (ls) et le soir (ds) */
const MEALS=['m','l','d'],SLOTKEYS=['m','l','ls','d','ds'];
const slotName=k=>({m:'Matin',l:'Midi',d:'Soir'}[k]||'Dessert');
const slotTitle=k=>k==='ls'?'dessert du midi':k==='ds'?'dessert du soir':slotName(k).toLowerCase();
const slotCat=k=>k==='m'?'petit':k.length>1?'dessert':'plat';
const fits=(r,k)=>r.cat.includes(slotCat(k));
const slotOf=s=>[+s[0],s.slice(1)];
function setSlot(wk,i,k,r,text=''){const w=mealWeeks()[wk]??={},m=w[i]??={};m[k]=r?r.name:text;m[k+'r']=r?r.id:'';save('life')}
const plate=(r,cls='')=>`<span class="rphoto ${cls}" style="--c:${r.color}">${r.photo?`<img src="${E(r.photo)}" alt="" loading="lazy">`:`<b aria-hidden="true">${E(r.name[0])}</b>`}</span>`;
const macros=r=>kcalOff()?'':`P ${r.p} · G ${r.c} · L ${r.f}`;

/* liste de courses : calculée depuis les repas prévus, plus les coches et retraits de la semaine */
const ckey=(n,u)=>(n+'|'+u).toLowerCase();
const courses=wk=>D.life.courses?.[wk]||{done:{},removed:{}};
/* quantités : par portion (base 1) ou pour la recette entière quand elle fait plusieurs parts */
const batches=(r,n)=>r.base?Math.ceil(n/r.base):n;
function generated(wk){const out=new Map,count=new Map;let meals=0;
for(const m of Object.values(mealsOf(wk)))for(const k of SLOTKEYS){const r=slotRecipe(m,k);if(!r)continue;meals++;count.set(r,(count.get(r)||0)+1)}
for(const[r,times]of count){const b=batches(r,times*portions());for(const[n,q,u,a]of r.ing){const key=ckey(n,u),x=out.get(key)||{key,n,u,a,q:0};x.q+=q*b;out.set(key,x)}}
const c=courses(wk),all=[...out.values()].map(x=>{const q=x.u?R(x.q):Math.ceil(x.q);return{...x,q,done:N(c.done?.[x.key])>=q}});
return{meals,items:all.filter(x=>!c.removed?.[x.key]),removed:all.filter(x=>c.removed?.[x.key]).length}}
const qty=(q,u)=>q.toLocaleString('fr-FR')+(u?' '+u:'');
const shopTodo=(wk=mealWk())=>[...generated(wk).items.filter(x=>!x.done).map(x=>x.n),...D.life.shop.filter(x=>!x.done).map(x=>x.t)];
function weekCourses(wk){const all=D.life.courses??={},c=all[wk]??={done:{},removed:{}};c.done??={};c.removed??={};return c}
ACT.course=d=>{const c=weekCourses(d.w),x=generated(d.w).items.find(x=>x.key===d.k);if(!x)return;if(x.done)delete c.done[d.k];else c.done[d.k]=x.q;save('life')};
ACT.courseRm=d=>{weekCourses(d.w).removed[d.k]=true;save('life')};
ACT.courseBack=d=>{weekCourses(d.w).removed={};save('life')};
ACT.portions=d=>set('life.portions',Math.min(8,Math.max(1,portions()+ +d.v)));
const portionsRow=()=>`<div class="portions"><span>Portions par repas</span><span class="step"><button data-act="portions" data-v="-1" aria-label="Une portion de moins">−</button><b>${portions()}</b><button data-act="portions" data-v="1" aria-label="Une portion de plus">+</button></span></div>`;

function fitCourses(){const wk=mealWk(),g=generated(wk),manual=D.life.shop;
const rows=[...g.items.map(x=>({a:x.a,n:x.n,q:qty(x.q,x.u),done:x.done,tick:`data-act="course" data-w="${wk}" data-k="${E(x.key)}"`,rm:`data-act="courseRm" data-w="${wk}" data-k="${E(x.key)}"`})),
...manual.map((x,i)=>({a:AISLES.includes(x.cat)?x.cat:'Autres',n:x.t,q:x.q||'',done:x.done,tick:`data-tog="life.shop.${i}.done"`,rm:`data-del="life.shop" data-i="${E(x.id)}"`}))];
const done=rows.filter(x=>x.done).length,tint=['sage','peach','cream'];
return`<div class="wide">${mealPick(wk)}</div>`
+`<section class="card wide"><div class="kicker">Semaine du ${fdate(wk)}</div><div class="big">${done} <small class="muted">/ ${rows.length} article${rows.length>1?'s':''}</small></div>${bar(pct(done,rows.length))}<p class="muted">${g.meals?`Générée à partir de ${g.meals} recette${g.meals>1?'s':''} prévue${g.meals>1?'s':''}.`:'Choisis des recettes dans « Repas » : la liste se remplit toute seule.'}</p></section>`
+`<form class="wide additem" data-course><input name="t" id="co-t" placeholder="Ajouter un article" aria-label="Article" required><input name="q" id="co-q" placeholder="Qté" aria-label="Quantité"><select name="cat" id="co-c" aria-label="Rayon">${AISLES.map(a=>`<option ${a==='Autres'?'selected':''}>${a}</option>`).join('')}</select><button class="go">Ajouter</button></form>`
+AISLES.map((a,n)=>{const l=rows.filter(x=>x.a===a);return l.length?`<section class="wide aisle ${tint[n%3]}"><h3>${a}<span>${l.length}</span></h3>${l.map(x=>`<div class="citem ${x.done?'on':''}"><button class="ctick" ${x.tick} aria-pressed="${!!x.done}"><i></i><span>${E(x.n)}</span><b>${E(x.q)}</b></button><button class="x" ${x.rm} aria-label="Retirer ${E(x.n)}">✕</button></div>`).join('')}</section>`:''}).join('')
+(g.removed?`<div class="wide center"><button class="ghost" data-act="courseBack" data-w="${wk}">Rétablir ${g.removed} article${g.removed>1?'s':''} retiré${g.removed>1?'s':''}</button></div>`:'')}

/* ——— repas ——— */
function fitMeals(){if(ui.rc)return ui.rc.view?recipeCard(recipe(ui.rc.view)):recipePick();
const t=TODAY(),wk=mealWk(),cur=wk===weekOf(t),w=mealsOf(wk);let n=0;for(const m of Object.values(w))n+=!!m?.m+!!m?.l+!!m?.d;const arts=shopTodo(wk).length;
const slot=(i,k)=>{const m=w[i]||{},r=slotRecipe(m,k),v=m[k],id=i+k,ds=k.length>1?' dess':'';
if(!v)return ds?`<button class="mslot empty dess" data-act="rcOpen" data-s="${id}" aria-label="Ajouter un ${slotTitle(k)}"><span>+ Dessert</span></button>`:`<button class="mslot empty" data-act="rcOpen" data-s="${id}"><span><small>${slotName(k)}</small>+ Choisir une recette</span></button>`;
return`<div class="mslot${ds}"><button class="mmain" data-ui="ed" data-v="meal${id}" aria-expanded="${ui.ed==='meal'+id}">${r?plate(r,'sm'):''}<span><small>${slotName(k)}</small>${E(v)}</span>${r?`<em>${r.time} min</em>`:''}</button>${ui.ed==='meal'+id?`<div class="mactions">${r?`<button data-act="rcView" data-id="${r.id}">Voir la fiche</button>`:''}<button data-act="rcOpen" data-s="${id}">Changer</button><button data-act="slotRm" data-s="${id}">Retirer</button></div>`:''}</div>`};
return`<div class="wide">${mealPick(wk)}</div>`
+`<section class="card wide"><div class="kicker">Repas prévus</div><div class="big">${n} <small class="muted">/ 21</small></div>${bar(pct(n,21))}<button class="go full-btn" data-act="rcOpen">Choisir des recettes</button><button class="ghost full-btn" data-act="seeCourses">Voir la liste de courses${arts?` (${arts})`:''}</button></section>`
+`<div class="wide days">${FULLDAYS.map((d,i)=>`<section class="mday ${cur&&i===dow(t)?'now':''}"><h3>${d} ${+dayPlus(wk,i).slice(8)}</h3>${SLOTKEYS.map(k=>slot(i,k)).join('')}</section>`).join('')}</div>`
+'<div class="wide center"><button class="ghost" data-act="ckOpen">Modifier mes goûts</button></div>'
+(D.life.ideas.length?listCard('Idées de repas','life.ideas','Une idée de repas'):'')}
function recipePick(){const s=ui.rc.slot,sel=ui.rc.sel,f=ui.rc.tag||'Toutes',q=(ui.rc.q||'').toLowerCase();
const pool=s?RECIPES.filter(r=>fits(r,slotOf(s)[1])):RECIPES,tags=['Toutes','Rapide',...new Set(pool.flatMap(r=>r.tags))],mine=suited().filter(r=>pool.includes(r)),hid=pool.length-mine.length;
const list=mine.filter(r=>f==='Toutes'||(f==='Rapide'?r.time<=20:r.tags.includes(f)));
const text=r=>[r.name,...r.ing.map(x=>x[0])].join(' ').toLowerCase();
return`<div class="wide"><button class="ghost" data-act="rcClose">‹ Repas de la semaine</button><h2>${s?`${FULLDAYS[+s[0]]} · ${slotTitle(slotOf(s)[1])}`:'Mes recettes'}</h2><p class="muted">${s?'Touche une recette pour la placer.':'Sélectionne celles que tu veux cuisiner.'}</p>
${hid?`<p class="muted">${hid} recette${hid>1?'s':''} masquée${hid>1?'s':''} par tes critères.</p>`:''}<button class="ghost" data-act="ckOpen">Modifier mes goûts</button>
<input type="search" class="rsearch" id="rc-q" data-rq value="${E(ui.rc.q||'')}" placeholder="Chercher une recette ou un ingrédient" aria-label="Chercher">
<div class="swipe">${tags.map(x=>`<button class="chip ${x===f?'on':''}" data-act="rcTag" data-v="${E(x)}">${E(x)}</button>`).join('')}</div></div>`
+`<div class="wide rgrid">${list.map(r=>{const on=sel.includes(r.id);return`<article class="rcard ${on?'on':''}" data-text="${E(text(r))}" ${q&&!text(r).includes(q)?'hidden':''}><button class="rbody" data-act="rcPick" data-id="${r.id}" aria-pressed="${on}">${plate(r)}<b>${E(r.name)}</b><small>${r.time} min${kcalOff()?'':` · ${r.kcal} kcal`}</small><small>${macros(r)}</small></button><div class="rfoot2"><button class="link" data-act="rcView" data-id="${r.id}">Voir la fiche</button>${s?'':`<button class="rdot" data-act="rcPick" data-id="${r.id}" aria-label="Sélectionner ${E(r.name)}" aria-pressed="${on}"></button>`}</div></article>`}).join('')}</div>`
+(s?`<form class="wide additem" data-free><input name="t" id="free-t" placeholder="Ou un repas libre (resto, reste…)" aria-label="Repas libre" required><button class="go">Placer</button></form>`
:`<div class="wide center"><button class="go full-btn" data-act="rcAdd" ${sel.length?'':'disabled'}>${sel.length?`Ajouter ${sel.length} recette${sel.length>1?'s':''} à ma semaine`:'Sélectionne des recettes'}</button></div>`)
+(list.length?'':'<p class="wide muted center">Aucune recette ne correspond pour l’instant.</p>')
+`<p class="wide muted center">D’autres recettes arrivent.</p>`}
function recipeCard(r){if(!r){ui.rc.view='';return recipePick()}const n=batches(r,portions()),on=ui.rc.sel.includes(r.id);
return`<div class="wide"><button class="ghost" data-act="rcBack">‹ Retour</button>${plate(r,'big2')}<h2>${E(r.name)}</h2><p class="muted">${r.time} min${r.rest?` + ${r.rest}`:''}</p>
${kcalOff()?'':`<div class="macros">${[[r.kcal,'kcal'],[r.p+' g','Protéines'],[r.c+' g','Glucides'],[r.f+' g','Lipides']].map(([v,t])=>`<div><b>${v}</b><small>${t}</small></div>`).join('')}</div><p class="muted">Par portion, à titre indicatif.</p>`}${suits(r)?'':'<p class="why">Cette recette ne correspond pas à tes critères.</p>'}${portionsRow()}${r.note?`<p class="why">${E(r.note)}</p>`:''}</div>`
+card(r.base?`Ingrédients · ${r.base*n} parts`:'Ingrédients',r.ing.map(([t,q,u])=>`<div class="li"><span class="grow">${E(t)}</span><b>${qty(R(q*n),u)}</b></div>`).join(''),'wide')
+card('Préparation',`<ol class="steps">${r.steps.map(x=>`<li>${E(x)}</li>`).join('')}</ol>`,'wide')
+`<div class="wide center"><button class="go full-btn" data-act="rcUse" data-id="${r.id}">${ui.rc.slot?'Placer ce repas':on?'Sélectionnée ✓':'Sélectionner'}</button></div>`}
const top0=()=>setTimeout(()=>scrollTo(0,0));
const rc0=()=>({slot:'',sel:[],view:'',q:'',tag:'Toutes'});
ACT.rcOpen=d=>{ui.rc={...rc0(),slot:d.s||''};ui.ed='';top0()};
ACT.rcClose=()=>{ui.rc=null;top0()};
ACT.rcView=d=>{ui.rc??={...rc0(),direct:true};ui.rc.view=d.id;ui.ed='';top0()};
ACT.rcBack=()=>{if(ui.rc.direct)ui.rc=null;else ui.rc.view='';top0()};
ACT.rcTag=d=>{ui.rc.tag=d.v};
ACT.rcPick=d=>{const s=ui.rc.slot;if(s){setSlot(mealWk(),...slotOf(s),recipe(d.id));ui.rc=null;toast('Repas ajouté ✓');top0();return}
const i=ui.rc.sel.indexOf(d.id);if(i<0)ui.rc.sel.push(d.id);else ui.rc.sel.splice(i,1)};
ACT.rcUse=d=>{if(ui.rc.slot){ACT.rcPick(d);return}if(ui.rc.direct){ui.rc=null;top0();return}if(!ui.rc.sel.includes(d.id))ui.rc.sel.push(d.id);ui.rc.view='';top0()};
/* remplit les cases vides, à partir d'aujourd'hui pour la semaine en cours */
ACT.rcAdd=()=>{const wk=mealWk(),w=mealsOf(wk),from=wk===weekOf(TODAY())?dow(TODAY()):0,taken=new Set;let left=0;
/* petit-déj → matins, plats → midis et soirs, desserts → cases dessert */
for(const id of ui.rc.sel){const r=recipe(id),keys=r.cat[0]==='petit'?['m']:r.cat[0]==='dessert'?['ls','ds']:['l','d'];let put=false;
for(let i=from;i<7&&!put;i++)for(const k of keys)if(!put&&!w[i]?.[k]&&!taken.has(i+k)){taken.add(i+k);setSlot(wk,i,k,r);put=true}
if(!put)left++}
ui.rc=null;toast(left?`Semaine pleine : ${left} non placée${left>1?'s':''}`:'Ajouté à ta semaine ✓');top0()};
ACT.slotRm=d=>{setSlot(mealWk(),...slotOf(d.s),null);ui.ed=''};
ACT.seeCourses=()=>{ui.filter.fit='Courses';top0()};
/* ne remplit que les cases vides */
ACT.mealCopy=d=>{const src=mealsOf(dayPlus(d.v,-7)),dst=mealWeeks()[d.v]??={};for(const[i,m]of Object.entries(src)){const x=dst[i]??={};for(const k of SLOTKEYS)if(!x[k]&&m[k]){x[k]=m[k];x[k+'r']=m[k+'r']||''}}save('life');toast('Repas repris ✓')};
document.addEventListener('input',e=>{if(e.target.dataset?.rq===undefined||!ui.rc)return;const q=ui.rc.q=e.target.value;for(const c of document.querySelectorAll('.rcard'))c.hidden=!c.dataset.text.includes(q.toLowerCase())});
document.addEventListener('submit',e=>{const f=e.target;if(f.dataset.course===undefined&&f.dataset.free===undefined)return;e.preventDefault();const o=Object.fromEntries(new FormData(f)),t=o.t.trim();if(!t)return;document.activeElement?.blur();
if(f.dataset.free!==undefined){const s=ui.rc?.slot;if(!s)return;setSlot(mealWk(),...slotOf(s),null,t);ui.rc=null;top0()}else{D.life.shop.push({id:uid(),t,q:o.q.trim(),cat:o.cat,done:false});save('life')}render()});

/* ——— séances ——— */
const SPORTS=[['renfo','Renforcement','charges'],['course','Course','loisir'],['marche','Marche / rando','besoins'],['velo','Vélo','epargne'],['natation','Natation','charges'],['cardio','Cardio','loisir'],['yoga','Yoga','besoins'],['pilates','Pilates','epargne'],['mobilite','Mobilité','besoins'],['danse','Danse','loisir'],['boxe','Boxe','charges'],['raquette','Raquettes','epargne'],['collectif','Sport collectif','charges'],['escalade','Escalade','loisir']];
const REST=['repos','Repos actif','epargne'];
/* la liste des sports = ceux proposés + ceux ajoutés à la main */
function syncSports(){const all=[...SPORTS,...(D.life.myOwn||[]).map(x=>[x.id,E(x.t),'besoins']),REST];STYPES.splice(0,STYPES.length,...all);STYPEOPTS.splice(0,STYPEOPTS.length,...all.map(t=>[t[0],t[1]]))}
const mySports=()=>{syncSports();return D.life.sports??[...new Set(D.life.program.filter(p=>!p.off).map(typeOf))]};
const sportOpts=cur=>{const m=mySports(),l=STYPES.filter(t=>m.includes(t[0])||t[0]===cur);return l.length?l:STYPES.filter(t=>t[0]!=='repos')};
const sportName=id=>{syncSports();return typeInfo(id)[1]};
function sportPicker(){const m=mySports();return`<div class="sports">${STYPES.filter(t=>t[0]!=='repos'||m.includes('repos')).map(([id,t])=>`<button type="button" class="chip ${m.includes(id)?'on':''}" data-act="sport" data-id="${id}" aria-pressed="${m.includes(id)}">${t}</button>`).join('')}</div><form class="additem" data-newsport><input name="t" id="sp-new" placeholder="Un autre sport" aria-label="Un autre sport" required><button class="go">Ajouter</button></form>`}
ACT.sport=d=>{const m=[...mySports()],i=m.indexOf(d.id);if(i<0)m.push(d.id);else m.splice(i,1);D.life.sports=m;save('life')};
document.addEventListener('submit',e=>{const f=e.target;if(f.dataset.newsport===undefined)return;e.preventDefault();const t=new FormData(f).get('t').trim();if(!t)return;const m=[...mySports()],known=STYPES.find(x=>x[1].toLowerCase()===t.toLowerCase()),id=known?known[0]:'s'+uid();
if(!known)(D.life.myOwn??=[]).push({id,t});if(!m.includes(id))m.push(id);D.life.sports=m;save('life');document.activeElement?.blur();syncSports();render()});
const dayOf=(p,wk)=>D.life.moves?.[wk]?.[p.id]||p.day;
ACT.sessMove=d=>{const wk=d.w,p=D.life.program.find(x=>x.id===d.id),next=FULLDAYS[FULLDAYS.indexOf(dayOf(p,wk))+1];if(!next)return;((D.life.moves??={})[wk]??={})[p.id]=next;save('life');toast('Décalée à '+next.toLowerCase())};
function sessForm(p){const l=D.life,i=l.program.indexOf(p),field=(t,h)=>`<label class="pfield"><span>${t}</span>${h}</label>`;
return`<div class="pcard open wide ${typeInfo(typeOf(p))[2]}">${ui.delp===p.id?`<p>Retirer « ${E(p.name)} » à partir de cette semaine ?</p><div class="pactions"><button class="red" data-act="sessRm" data-id="${p.id}">Oui, retirer</button><button data-ui="delp" data-v="">Annuler</button></div>`:`<div class="pgrid">${field('Nom',`<input id="${fid('sn'+p.id)}" data-b="life.program.${i}.name" value="${E(p.name)}">`)}${field('Sport',`<select id="st-${p.id}" data-stype="${p.id}">${sportOpts(typeOf(p)).map(t=>`<option value="${t[0]}" ${t[0]===typeOf(p)?'selected':''}>${t[1]}</option>`).join('')}</select>`)}${field('Jour',sel(`life.program.${i}.day`,FULLDAYS,'Jour'))}${field('Durée (min)',inp(`life.program.${i}.dur`,'number','Durée en minutes','','0'))}${field('Contenu',`<input id="${fid('sd'+p.id)}" data-b="life.program.${i}.desc" value="${E(p.desc||'')}" placeholder="Exercices, objectif…">`)}${field('Facultative',chk(`life.program.${i}.opt`,'Facultative'))}</div><div class="pactions"><button class="red" data-ui="delp" data-v="${p.id}">Supprimer</button><button class="go" data-ui="ed" data-v="">OK</button></div>`}</div>`}
function fitWeek(){syncSports();const l=D.life,t=TODAY(),now=weekOf(t),wk=ui.wk||now,n=sessionGoal(wk),done=sessionsIn(wk),
list=[...progAt(wk)].sort((a,b)=>FULLDAYS.indexOf(dayOf(a,wk))-FULLDAYS.indexOf(dayOf(b,wk))),ok=p=>!!l.sessions[wk]?.[p.id];
const feel=p=>{const log=l.log.find(x=>x.sid===p.id&&x.wk===wk);return ok(p)&&log?`<div class="feel"><span>Ressenti</span>${['Facile','Bien','Difficile'].map(f=>`<button class="${log.feel===f?'on':''}" data-act="feel" data-id="${p.id}" data-v="${f}">${f}</button>`).join('')}</div>`:''};
const info=p=>[typeInfo(typeOf(p))[1],p.dur?p.dur+' min':'',isOpt(p)?'facultative':''].filter(Boolean).join(' · ');
const today=wk===now?list.find(p=>dayOf(p,wk)===FULLDAYS[dow(t)]&&!ok(p))||list.find(p=>dayOf(p,wk)===FULLDAYS[dow(t)]):null;
const next=list.find(p=>FULLDAYS.indexOf(dayOf(p,wk))>dow(t)&&!ok(p));
const strip=`<div class="wide wstrip">${FULLDAYS.map((d,i)=>{const s=list.filter(p=>dayOf(p,wk)===d),all=s.length&&s.every(ok),isNow=wk===now&&i===dow(t);return`<div class="${isNow?'now':all?'ok':s.length?'plan':''}" aria-label="${d} : ${all?'faite':s.length?'prévue':'repos'}"><span>${d[0]}</span><b>${all?'✓':s.length?'•':'–'}</b></div>`}).join('')}</div>`;
const hero=today?(ui.ed===today.id?sessForm(today):`<section class="wide shero"><small>Séance du jour</small><button class="sname" data-ui="ed" data-v="${today.id}">${E(today.name)}</button><p>${[info(today),E(today.desc||'')].filter(Boolean).join(' · ')}</p><div class="sacts"><button class="sgo" data-act="sess" data-id="${today.id}" aria-pressed="${ok(today)}">${ok(today)?'✓ Faite':'Séance faite'}</button>${!ok(today)&&dow(t)<6?`<button data-act="sessMove" data-id="${today.id}" data-w="${wk}">Décaler</button>`:''}</div>${feel(today)}</section>`):wk===now?`<section class="wide shero"><small>Aujourd’hui</small><span class="sname">Repos</span><p>${next?`Prochaine séance : ${E(next.name)}, ${dayOf(next,wk).toLowerCase()}.`:'Aucune autre séance prévue cette semaine.'}</p></section>`:'';
const row=p=>ui.ed===p.id?sessForm(p):`<div class="srow ${typeInfo(typeOf(p))[2]}"><button class="sbody" data-ui="ed" data-v="${p.id}" aria-label="Modifier ${E(p.name)}"><small>${dayOf(p,wk)}${info(p)?' · '+info(p):''}</small><b>${E(p.name)}</b></button><button class="rdot" data-act="sess" data-id="${p.id}" aria-pressed="${ok(p)}" aria-label="${E(p.name)} faite"></button>${feel(p)}</div>`;
const rest=list.filter(p=>p!==today),weeks=[...Array(8)].map((_,i)=>dayPlus(now,-7*(7-i))),counts=weeks.map(sessionsIn),max=Math.max(1,...counts);
return`<div class="wide wknav"><button data-ui="wk" data-v="${dayPlus(wk,-7)}" aria-label="Semaine précédente">‹</button><b>${wk===now?'Cette semaine':'Semaine du '+fdate(wk)}</b><button data-ui="wk" data-v="${dayPlus(wk,7)}" aria-label="Semaine suivante">›</button></div>`
+`<section class="card wide"><div class="kicker">Tes séances</div><div class="big">${done} <small class="muted">/ ${n}</small></div>${bar(pct(done,n))}<p class="muted">${done>=n?'Semaine complète, bravo.':'Une séance à la fois.'}</p></section>`
+strip+hero+(rest.length?`<div class="wide slist"><h3>${today?'Le reste de la semaine':wk===now?'Ma semaine':'Les séances'}</h3>${rest.map(row).join('')}</div>`:'')
+`<details data-k="add-sess" class="wide addsess"><summary>+ Ajouter une séance</summary><form data-sess><select name="type" aria-label="Sport">${sportOpts().map(t=>`<option value="${t[0]}">${t[1]}</option>`).join('')}</select><input name="name" id="ns-n" placeholder="Nom (facultatif)" aria-label="Nom"><select name="day" aria-label="Jour">${FULLDAYS.map(d=>`<option>${d}</option>`).join('')}</select><input name="dur" type="number" min="0" inputmode="numeric" placeholder="Durée en minutes" aria-label="Durée en minutes"><button class="go">Ajouter</button></form></details>`
+`<details data-k="sports" class="wide addsess"><summary>Mes sports (${mySports().length})</summary><p class="muted">Choisis tout ce que tu pratiques : ils te sont proposés quand tu ajoutes une séance.</p>${sportPicker()}</details>`
+card('Ma régularité · 8 semaines',`<div class="regul">${weeks.map((w,i)=>`<div class="${i===7?'now':''}"><b>${counts[i]}</b><i style="height:${Math.round(counts[i]/max*64)+10}px"></i><span>${'S'+isoWeek(w)}</span></div>`).join('')}</div>`,'wide regcard')
+'<div class="wide center"><button class="ghost" data-act="hzOpen">Refaire la configuration</button></div>'}

const isoWeek=d=>{const x=dt(d);x.setDate(x.getDate()+3);const y=new Date(x.getFullYear(),0,4);return 1+Math.round(((x-y)/864e5-3+(y.getDay()+6)%7)/7)};

/* ——— eau ——— */
/* journal des prises du jour, limité aux deux dernières semaines */
function logDrink(ml){const t=TODAY(),all=D.life.drinkLog??={},h=new Date().toTimeString().slice(0,5);(all[t]??=[]).push({h,ml});for(const k of Object.keys(all))if(k<dayPlus(t,-14))delete all[k]}
function putWater(d,x){set('life.drink.'+d,x);if(D.habits.list.some(h=>h.id==='dj0'))set(`habits.done.${d}.dj0`,litres(d)>=(T('water')||2))}
ACT.drink=d=>{const t=TODAY(),x={...drink(t)},before=x[d.k];x[d.k]=Math.max(0,x[d.k]+Number(d.v));const ml=R(x[d.k]-before)*(d.k==='v'?250:1000);
if(ml>0)logDrink(ml);else if(ml<0){const l=D.life.drinkLog?.[t]||[],i=l.map(e=>e.ml).lastIndexOf(-ml);if(i>=0)l.splice(i,1)}putWater(t,x);save('life')};
ACT.sip=d=>{const t=TODAY(),x={...drink(t)};x.v+=+d.v/250;logDrink(+d.v);putWater(t,x);save('life')};
ACT.unsip=()=>{const t=TODAY(),last=(D.life.drinkLog?.[t]||[]).pop(),l=Math.max(0,R(litres(t)-(last?last.ml:250)/1000));putWater(t,{v:l*4,g:0});save('life')};
const cl=ml=>(ml/10).toLocaleString('fr-FR')+' cl';
function waterChart(vals,goal){const top=Math.max(goal,...vals.map(v=>v||0))*1.15,X=i=>22+i*46,Y=v=>132-v/top*116,pts=vals.map((v,i)=>v==null?null:[X(i),Y(v),v]).filter(Boolean);
return`<svg class="wchart" viewBox="0 0 320 158" role="img" aria-label="Eau bue cette semaine, objectif ${litre(goal)}"><path class="axis" d="M8 132H312"/><path class="goal" d="M8 ${Y(goal)}H312"/><polyline class="drunk" points="${pts.map(p=>p[0]+','+p[1]).join(' ')}"/>${pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="4.5"><title>${litre(p[2])}</title></circle>`).join('')}${['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'].map((d,i)=>`<text x="${X(i)}" y="150">${d}</text>`).join('')}</svg>`}
function fitWater(){const t=TODAY(),goal=T('water')||2,l=litres(t),rest=R(Math.max(0,goal-l)),glasses=Math.ceil(rest/.25),days=weekDays(weekOf(t)),
vals=days.map(d=>d<=t?litres(d):null),past=vals.filter(v=>v!=null),avg=R(past.reduce((a,b)=>a+b,0)/past.length),hit=past.filter(v=>v>=goal).length,log=D.life.drinkLog?.[t]||[];
return`<section class="card wide watercard"><div class="kicker">Objectif du jour : ${litre(goal)}</div><div class="big">${litre(l)}</div>${bar(pct(l,goal))}<p class="muted">${rest?`Encore ${litre(rest)}, soit ${glasses} verre${glasses>1?'s':''}.`:'Objectif atteint, bravo.'}</p><div class="sips"><button class="go" data-act="sip" data-v="250">+ 25 cl</button><button data-act="sip" data-v="500">+ 50 cl</button><button class="ghost" data-act="unsip" ${l?'':'disabled'}>Annuler</button></div></section>`
+card('Ma semaine',waterChart(vals,goal)+`<p class="wlegend"><i class="dash"></i>Objectif ${litre(goal)}<i class="dotk"></i>Bu</p>`,'wide')
+`<div class="wide wstats"><div class="peach"><b>${litre(avg)}</b><span>en moyenne par jour</span></div><div class="cream"><b>${hit} / ${past.length}</b><span>jour${past.length>1?'s':''} à l’objectif</span></div></div>`
+(log.length?card('Aujourd’hui',log.map(e=>`<div class="li"><span class="grow muted">${e.h}</span><b>${cl(e.ml)}</b></div>`).join(''),'wide'):'')
+`<div class="wide goalrow">${ui.ed==='goal'?`<label>Objectif par jour (litres) ${inp('journal.targets.water','number','Objectif en litres')}</label><button class="go" data-ui="ed" data-v="">OK</button>`:`<span>Mon objectif : ${litre(goal)} par jour</span><button data-ui="ed" data-v="goal">Modifier</button>`}</div>`}
