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

/* rayon d’un article ajouté à la main : d’abord les ingrédients des recettes, puis des mots-clés (le premier qui correspond gagne) */
const aisleKey=t=>t.toLowerCase().replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,' ').split(/\s+/).filter(Boolean).map(w=>w.replace(/(?<=..)[sx]$/,'')).join(' ');
const AISLE_WORDS=[[4,'surgele|surgelee|glace|sorbet'],
[3,'lait de coco|creme de coco|lait de soja|lait d amande|lait d avoine|sauce|concentre|concassee|pulpe|coulis|conserve|boite|bouillon|beurre de cacahuete|pate|compote|confiture|pois chiche|haricot rouge|haricot blanc'],
[5,'eau|ju|soda|coca|limonade|cafe|the|vin|biere|cidre|tisane|sirop de grenadine|boisson|smoothie'],
[1,'poulet|boeuf|porc|veau|agneau|dinde|canard|jambon|lardon|saucisse|saucisson|steak|viande|merguez|chorizo|kebab|poisson|saumon|cabillaud|colin|thon|truite|crevette|moule|surimi'],
[2,'lait|yaourt|fromage|beurre|creme|oeuf|mozzarella|emmental|gruyere|parmesan|feta|cheddar|chevre|mascarpone|ricotta|comte|camembert|raclette|skyr|petit suisse'],
[0,'tomate|pomme|banane|salade|laitue|oignon|ail|echalote|carotte|courgette|concombre|poivron|citron|orange|clementine|mandarine|fraise|framboise|myrtille|cerise|kiwi|mangue|ananas|avocat|poire|peche|abricot|prune|raisin|melon|pasteque|champignon|haricot vert|patate|brocoli|chou|epinard|aubergine|courge|potimarron|poireau|radis|celeri|fenouil|betterave|gingembre|persil|coriandre|basilic|menthe|ciboulette|aneth|fruit|legume'],
[3,'riz|farine|sucre|sel|poivre|huile|vinaigre|moutarde|mayonnaise|ketchup|miel|chocolat|cacao|cereale|granola|flocon|biscuit|gateau|pain|baguette|brioche|biscotte|semoule|quinoa|lentille|haricot|mais|epice|curry|paprika|cumin|herbe|levure|amande|noix|noisette|houmous|tofu|nouille|spaghetti|tortilla|wrap|chip|graine|olive|cornichon|soupe|vanille']].map(([i,w])=>[i,new RegExp(`(^| )(${w})( |$)`)]);
function aisleOf(name){const k=aisleKey(name);for(const r of RECIPES)for(const[n,,,a]of r.ing)if(aisleKey(n)===k)return a;const hit=AISLE_WORDS.find(([,re])=>re.test(k));return hit?AISLES[hit[0]]:'Autres'}
/* un rayon choisi à la main (fixed) ou différent de « Autres » est gardé ; sinon on le devine */
const manualAisle=x=>AISLES.includes(x.cat)&&(x.fixed||x.cat!=='Autres')?x.cat:aisleOf(x.t);

function fitCourses(){const wk=mealWk(),g=generated(wk),manual=D.life.shop;
const rows=[...g.items.map(x=>({a:x.a,n:x.n,q:qty(x.q,x.u),done:x.done,tick:`data-act="course" data-w="${wk}" data-k="${E(x.key)}"`,rm:`data-act="courseRm" data-w="${wk}" data-k="${E(x.key)}"`})),
...manual.map((x,i)=>({a:manualAisle(x),n:x.t,q:x.q||'',done:x.done,tick:`data-tog="life.shop.${i}.done"`,rm:`data-del="life.shop" data-i="${E(x.id)}"`}))];
const done=rows.filter(x=>x.done).length,tint=['sage','peach','cream'];
return`<div class="wide">${mealPick(wk)}</div>`
+`<section class="card wide"><div class="kicker">Semaine du ${fdate(wk)}</div><div class="big">${done} <small class="muted">/ ${rows.length} article${rows.length>1?'s':''}</small></div>${bar(pct(done,rows.length))}<p class="muted">${g.meals?`Générée à partir de ${g.meals} recette${g.meals>1?'s':''} prévue${g.meals>1?'s':''}.`:'Choisis des recettes dans « Repas » : la liste se remplit toute seule.'}</p></section>`
+`<form class="wide additem" data-course><input name="t" id="co-t" placeholder="Ajouter un article" aria-label="Article" required><input name="q" id="co-q" placeholder="Qté" aria-label="Quantité"><select name="cat" id="co-c" aria-label="Rayon"><option value="">Rayon auto</option>${AISLES.map(a=>`<option>${a}</option>`).join('')}</select><button class="go">Ajouter</button></form>`
+AISLES.map((a,n)=>{const l=rows.filter(x=>x.a===a);return l.length?`<section class="wide aisle ${tint[n%3]}"><h3>${a}<span>${l.length}</span></h3>${l.map(x=>`<div class="citem ${x.done?'on':''}"><button class="ctick" ${x.tick} aria-pressed="${!!x.done}"><i></i><span>${E(x.n)}</span><b>${E(x.q)}</b></button><button class="x" ${x.rm} aria-label="Retirer ${E(x.n)}">✕</button></div>`).join('')}</section>`:''}).join('')
+(g.removed?`<div class="wide center"><button class="ghost" data-act="courseBack" data-w="${wk}">Rétablir ${g.removed} article${g.removed>1?'s':''} retiré${g.removed>1?'s':''}</button></div>`:'')}

/* ——— repas ——— */
/* page Repas : la semaine en grille (jours en colonnes) sur grand écran, un jour à la fois sur téléphone */
function fitMeals(){if(ui.rc)return ui.rc.view?recipeCard(recipe(ui.rc.view)):recipePick();
const t=TODAY(),wk=mealWk(),now=weekOf(t),cur=wk===now,w=mealsOf(wk),sel=ui.mday??(cur?dow(t):0);let n=0;for(const m of Object.values(w))n+=!!m?.m+!!m?.l+!!m?.d;
const arts=shopTodo(wk).length,num=i=>+dayPlus(wk,i).slice(8);
const menu=(id,r)=>ui.ed==='meal'+id?`<div class="mactions">${r?`<button data-act="rcView" data-id="${r.id}">Voir la fiche</button>`:''}<button data-act="rcOpen" data-s="${id}">Changer</button><button data-act="slotRm" data-s="${id}">Retirer</button></div>`:'';
const filled=(id,r,v,cls)=>`<button class="${cls}" data-ui="ed" data-v="meal${id}" aria-expanded="${ui.ed==='meal'+id}">${cls==='wmain'&&r?plate(r):''}<span>${E(v)}${cls==='wmain'&&r?`<small>${r.time} min</small>`:''}</span></button>`;
const dess=(i,k,main)=>{const m=w[i]||{},v=m[k],id=i+k;
return v?filled(id,slotRecipe(m,k),v,'wdess')+menu(id,slotRecipe(m,k)):`<button class="wadd ${main?'':'solo'}" data-act="rcOpen" data-s="${id}" aria-label="Ajouter un ${slotTitle(k)}, ${FULLDAYS[i]}">+ dessert</button>`};
const cell=(i,k)=>{const m=w[i]||{},v=m[k],id=i+k,r=slotRecipe(m,k);
return`<div class="wcell"><small class="wlab">${slotName(k)}</small><div class="wbox ${v?'full':''}">${v?filled(id,r,v,'wmain')+menu(id,r):`<button class="wempty" data-act="rcOpen" data-s="${id}" aria-label="Choisir une recette, ${FULLDAYS[i]} ${slotTitle(k)}"><i aria-hidden="true">+</i><span>Choisir un plat</span></button>`}${k==='m'?'':dess(i,k+'s',!!v)}</div></div>`};
return`<div class="wide wkwrap"><div class="wtop"><div class="seg mealseg">${[[now,'Cette semaine'],[dayPlus(now,7),'Semaine prochaine']].map(([k,x])=>`<button class="${k===wk?'on':''}" data-ui="mw" data-v="${k}" aria-pressed="${k===wk}">${x}</button>`).join('')}</div><span class="wdates">${fdate(wk)} – ${fdate(dayPlus(wk,6))}</span><div class="wbtns"><button class="wbtn" data-act="seeCourses">Courses${arts?` (${arts})`:''}</button><button class="wbtn dark" data-act="rcOpen">Choisir des recettes</button></div></div>
<div class="wprog"><span><b>${n}</b> repas sur 21</span>${bar(pct(n,21))}</div>${hasMeals(dayPlus(wk,-7))?`<button class="ghost" data-act="mealCopy" data-v="${wk}">Reprendre la semaine précédente</button>`:''}
<div class="wstrip">${FULLDAYS.map((d,i)=>{const m=w[i]||{};return`<button class="${i===sel?'on':''}" data-act="mday" data-v="${i}" aria-pressed="${i===sel}" aria-label="${d} ${num(i)}"><small>${d.slice(0,3)}</small><b>${num(i)}</b><span>${MEALS.map(k=>m[k]?'<i></i>':'').join('')}</span></button>`}).join('')}</div>
<div class="wk"><div class="wlabels" aria-hidden="true"><span></span><span>Matin</span><span>Midi</span><span>Soir</span></div>${FULLDAYS.map((d,i)=>`<section class="wday ${i===sel?'sel':''} ${cur&&i===dow(t)?'now':''}"><h3><span class="long">${d} ${num(i)}</span><span class="short">${d.slice(0,3)} ${num(i)}</span></h3>${MEALS.map(k=>cell(i,k)).join('')}</section>`).join('')}</div></div>`
+'<div class="wide center"><button class="ghost" data-act="ckOpen">Modifier mes goûts</button></div>'
+(D.life.ideas.length?listCard('Idées de repas','life.ideas','Une idée de repas'):'')}
ACT.mday=d=>{ui.mday=+d.v;ui.ed=''};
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
/* recette « entière » (cake, gratin…) : on choisit le nombre de parts, les quantités suivent */
const partsOf=r=>ui.rc.parts?.id===r.id?ui.rc.parts.n:Math.max(r.base,portions());
const qRound=x=>x>=10?Math.round(x):Math.max(.25,Math.round(x*4)/4);
ACT.parts=d=>{ui.rc.parts={id:d.id,n:Math.min(24,Math.max(1,+d.n+ +d.v))}};
const partsRow=(r,k)=>`<div class="portions"><span>Nombre de parts</span><span class="step"><button data-act="parts" data-id="${r.id}" data-n="${k}" data-v="-1" aria-label="Une part de moins">−</button><b>${k}</b><button data-act="parts" data-id="${r.id}" data-n="${k}" data-v="1" aria-label="Une part de plus">+</button></span></div>`;
function recipeCard(r){if(!r){ui.rc.view='';return recipePick()}const n=batches(r,portions()),on=ui.rc.sel.includes(r.id),k=r.base?partsOf(r):0;
return`<div class="wide"><button class="ghost" data-act="rcBack">‹ Retour</button>${plate(r,'big2')}<h2>${E(r.name)}</h2><p class="muted">${r.time} min${r.rest?` + ${r.rest}`:''}</p>
${kcalOff()?'':`<div class="macros">${[[r.kcal,'kcal'],[r.p+' g','Protéines'],[r.c+' g','Glucides'],[r.f+' g','Lipides']].map(([v,t])=>`<div><b>${v}</b><small>${t}</small></div>`).join('')}</div><p class="muted">Par portion, à titre indicatif.</p>`}${suits(r)?'':'<p class="why">Cette recette ne correspond pas à tes critères.</p>'}${r.base?partsRow(r,k):portionsRow()}${r.note?`<p class="why">${E(r.note)}</p>`:''}</div>`
+card(r.base?`Ingrédients · ${k} part${k>1?'s':''}`:'Ingrédients',r.ing.map(([t,q,u])=>`<div class="li"><span class="grow">${E(t)}</span><b>${qty(r.base?qRound(q*k/r.base):R(q*n),u)}</b></div>`).join(''),'wide')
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
if(f.dataset.free!==undefined){const s=ui.rc?.slot;if(!s)return;setSlot(mealWk(),...slotOf(s),null,t);ui.rc=null;top0()}else{D.life.shop.push({id:uid(),t,q:o.q.trim(),cat:o.cat,fixed:!!o.cat,done:false});save('life')}render()});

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
