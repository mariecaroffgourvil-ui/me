const L=(a,p)=>a.map((t,i)=>({id:p+i,t}));
const CAT=['Beauté et apparence','Santé et forme','Finances','Maison et quotidien','Carrière','Culture et savoirs'];
const OLD={'Beauty & Appearance':CAT[0],'Health & Fitness':CAT[1],'Finance':CAT[2],'Home & Lifestyle':CAT[3],'Career & Professional':CAT[4],'Culture & Knowledge':CAT[5],'Bas du corps':'Bas du corps','Haut du corps':'Haut du corps','Cardio en bonus':'Cardio en bonus','Glow Up':'Renouveau','Evolution':'Évolution','Confidence':'Confiance','Balance':'Équilibre','Self Love':'Amour de soi','Freedom':'Liberté','Ambition':'Ambition'};
SEED.goals=()=>({list:[]});
const H=(p,f,a,extra={})=>a.map(([t,beauty,more],i)=>({id:p+i,t,f,...extra,...(beauty?{tag:'beauty'}:{}),...more}));
const LEGACY_HABITS=()=>({list:[
...H('am','d',[['Me lever'],['Faire mon lit'],['Boire un verre d’eau'],['Skincare matin',1],['SPF',1],['Me préparer et me coiffer'],['Consulter mon planning']],{slot:'am'}),
...H('dj','d',[['Boire 2 L d’eau'],['7000 pas'],['Hydratation de la peau',1]],{slot:'day'}),
...H('pm','d',[['Ranger et nettoyer 20 minutes'],['Préparer mes affaires pour demain'],['Démaquillage',1],['Skincare soir',1],['Haircare',1],['Préparer ma tenue'],['Me coucher à une heure raisonnable']],{slot:'pm'}),
...H('w','w',[['Séances de sport à la salle',0,{n:4,auto:'sport'}],['Soin profond des cheveux',1,{n:2}],['Point organisation personnelle'],['Exfoliation selon tolérance',1],['Masque visage',1],['Entretien des ongles',1],['Soin du corps',1],['Entretien des sourcils si besoin',1]],{n:1}),
...H('m','m',[['Bilan budget'],['Bilan personnel'],['Point sur mes objectifs'],['Trier ou organiser une zone de l’appartement'],['Bilan de la peau',1],['Entretien beauté',1],['Tri des produits',1],['Produits terminés et à racheter',1]])],done:{}});
SEED.habits=()=>({list:[],done:{}});
SEED.life=()=>({start:'',target:'',weights:[],measures:[],
program:[['p1','Lundi','Bas du corps','Jambes, accent sur les quadriceps et les fessiers'],['p2','Mardi','Cardio','Cardio et endurance'],['p3','Jeudi','Haut du corps','Haut du corps'],['p4','Samedi','Bas du corps','Jambes, accent sur les fessiers et les ischio-jambiers'],['pb','Dimanche','Cardio en bonus','Facultatif']].map(([id,day,name,desc])=>({id,day,name,desc})),sessions:{},log:[],meals:{},ideas:[],shop:[],water:{},food:{},drink:{}});
const NAIL=['Rechercher et choisir une formation','Comparer les formations et leurs prix','Définir un budget matériel','Règles d’hygiène et de sécurité','Préparation de l’ongle','Semi-permanent','Pose de gel','Extensions','Nail art','S’entraîner régulièrement','Photographier mes réalisations','Constituer un portfolio de mes poses'];
SEED.work=()=>({skills:[],projects:[],wins:[],trainings:[],notes:'',q:{},nail:NAIL.map((t,i)=>({id:'n'+i,t,st:'À apprendre'})),schools:[],gearBudget:'',gallery:[],gear:[],books:[],films:[],learn:{},outings:[]});
const BUCKET={'Loisirs créatifs':['Apprendre le tricot et réaliser ma première écharpe','Réaliser un deuxième projet de tricot','Tester la poterie','Créer quelque chose de mes propres mains'],'Beauté':['Réaliser une manucure complète dont je suis fière','Tester un nouveau style de maquillage','Trouver mon parfum signature'],'Sorties & expériences':['Tester un restaurant qui me fait envie depuis longtemps','Organiser un dîner à thème chez moi','Aller seule au restaurant ou au cinéma','Une journée entière sans réseaux sociaux','Visiter un musée ou une exposition','Aller à un concert ou un spectacle'],'Voyages':['Un week-end dans une ville que je ne connais pas','Découvrir une nouvelle destination','Faire une escapade improvisée'],'Développement personnel':['Oser faire une activité seule','Apprendre une compétence complètement nouvelle','Sortir de ma zone de confort','Réaliser un projet que je repousse depuis longtemps']};
SEED.dream=()=>({vision:[],bucket:Object.entries(BUCKET).flatMap(([cat,a],c)=>a.map((t,i)=>({id:`b${c}-${i}`,cat,t,desc:'',done:false,date:'',img:''})))});
SEED.journal=()=>({onboarded:false,onbStep:0,focus:['Beauté et confiance en soi','Santé et transformation physique','Discipline et régularité'],targets:{books:12,films:12,outings:'',learn:12,sessions:4,water:2},events:[],tasks:[],filmPick:{},projects:[],annual:'',months:{},quarters:{},year:''});
FIX['journal.projects']=x=>x.saved=0;FIX['work.nail']=x=>x.st='À apprendre';FIX['work.gear']=x=>x.status='À acheter';FIX['work.books']=x=>Object.assign(x,{status:'À lire',start:'',end:'',rating:'',review:'',cover:''});FIX['work.films']=x=>Object.assign(x,{status:'À voir',rating:'',poster:''});FIX['dream.bucket']=x=>Object.assign(x,{desc:'',done:false,date:'',img:''});FIX['goals.list']=x=>Object.assign(x,{desc:'',due:'',prio:'Moyenne',status:'À faire',prog:0,notes:''});FIX['work.gallery']=x=>x.img='';
/* calculs */
const events=()=>[...(D.journal?.events||[]),...gcal.events()];
const T=k=>N(D.journal?.targets?.[k]);
const drink=d=>D.life.drink?.[d]||{v:N(D.life.water?.[d]),g:0};
const litres=d=>{const x=drink(d);return R(x.v*.25+x.g)};
const litre=n=>n.toLocaleString('fr-FR')+' L';
function waterCard(cls=''){const t=TODAY(),x=drink(t),goal=T('water')||2,l=litres(t);
const line=(k,name,size)=>`<div class="li"><span class="grow">${name}<br><span class="muted">${size}</span></span><button data-act="drink" data-k="${k}" data-v="-1" aria-label="Retirer : ${name}">−</button><b class="count">${x[k]}</b><button class="go" data-act="drink" data-k="${k}" data-v="1" aria-label="Ajouter : ${name}">+</button></div>`;
return card('Eau',`<div class="big">${litre(l)} <small class="muted">/ ${litre(goal)}</small></div>${bar(pct(l,goal))}${line('v','Verre','25 cl')}${line('g','Gourde','1 L')}`,cls)}
ACT.drink=d=>{const t=TODAY(),x={...drink(t)};x[d.k]=Math.max(0,x[d.k]+Number(d.v));set('life.drink.'+t,x);const h=D.habits.list.find(h=>h.id==='dj0');if(h)set(`habits.done.${t}.dj0`,litres(t)>=(T('water')||2))};
const habits=f=>D.habits.list.filter(h=>h.f===f);
const isDone=(k,id)=>!!D.habits.done[k]?.[id];
function dayScore(d){const h=habits('d').filter(x=>!skipped(x,d));return pct(h.filter(x=>isDone(d,x.id)).length,h.length)}
/* une séance retirée reste dans les semaines passées */
const progAt=wk=>D.life.program.filter(p=>!p.off||wk<p.off),isOpt=p=>p.opt??/bonus|facultatif/i.test(p.name+' '+(p.desc||''));
const sessionsIn=wk=>progAt(wk).filter(p=>!isOpt(p)&&D.life.sessions[wk]?.[p.id]).length;
/* objectif hebdo = nombre de séances prévues */
const sessionGoal=(wk=weekOf(TODAY()))=>progAt(wk).filter(p=>!isOpt(p)).length||T('sessions')||4;
/* récurrence : hebdo = jours choisis (0 = lundi), mensuelle = semaine 1 à 4 */
const DAYS=['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'],dow=d=>(dt(d).getDay()+6)%7,weekNum=d=>Math.min(4,Math.ceil(+d.slice(8)/7));
const mDates=(h,wk)=>weekDays(wk).filter(d=>weekNum(d)===(h.wk||1));
const weekCount=(h,wk)=>{if(h.auto==='sport')return sessionsIn(wk);if(h.days?.length){const c=weekDays(wk).filter((d,i)=>(h.days.includes(i)||movedTo(h,d))&&isDone(d,h.id)).length;if(c||wk>=weekOf(TODAY()))return c}return N(D.habits.done['w'+wk]?.[h.id])};
/* liste unique : le quotidien, les hebdos du jour (ou sans jour fixé) et les mensuelles de la semaine, tant qu'elles ne sont pas cochées (visibles encore le jour où on les coche) */
/* passée : ne compte pas comme ratée. Hebdo sans jour fixé : la semaine ; mensuelle : le mois */
const skipKey=(h,d)=>h.f==='m'?'m'+d.slice(0,7):h.f==='w'&&(h.auto||!h.days?.length)?'w'+weekOf(d):d;
const skipped=(h,d=TODAY())=>!!D.habits.skip?.[skipKey(h,d)]?.[h.id];
const movedTo=(h,d)=>!!D.habits.later?.[d]?.[h.id];
const listFor=(t=TODAY())=>{return D.habits.list.filter(h=>{if(skipped(h,t)||movedTo(h,dayPlus(t,1)))return false;if(movedTo(h,t)||h.f==='d')return true;if(h.f==='w')return!!h.auto||!h.days?.length||h.days.includes(dow(t));const v=D.habits.done['m'+t.slice(0,7)]?.[h.id];return weekNum(t)===(h.wk||1)&&(!v||v===t)})};
const allTasks=()=>Object.keys(SPANS).flatMap(tasksFor);
const recLabel=h=>h.f==='d'?'Chaque jour':h.f==='m'?'Semaine '+(h.wk||1):h.auto?h.n+' séances':h.days?.length?h.days.map(i=>DAYS[i]).join(' · '):'Jours à choisir';
const opt=(type,name,v,t,on)=>`<label><input type="${type}" name="${name}" value="${v}" ${on?'checked':''}><span>${t}</span></label>`;
const dayOpts2=cls=>`<div class="opts ${cls}" role="group" aria-label="Jours">${DAYS.map((t,i)=>opt('checkbox','day',i,t)).join('')}</div>`;
const wkOpts=cls=>`<div class="opts ${cls}" role="group" aria-label="Semaine du mois">${[1,2,3,4].map(v=>opt('radio','wk',v,'Sem. '+v,v===1)).join('')}</div>`;
const readRec=(fd,f)=>{if(f==='w'){const days=fd.getAll('day').map(Number).sort();return days.length?{days,n:days.length}:null}return f==='m'?{wk:+fd.get('wk')||1}:{}};
function weekScore(wk){let a=0,b=0;for(const d of weekDays(wk))for(const h of habits('d')){if(skipped(h,d))continue;b++;a+=isDone(d,h.id)}for(const h of habits('w')){b+=N(h.n);a+=Math.min(N(h.n),weekCount(h,wk))}return[a,b]}
function streaks(){const days=Object.keys(D.habits.done).filter(k=>/^\d/.test(k)&&dayScore(k)>=50).sort(),has=new Set(days);let d=dt(TODAY()),cur=0,best=0,run=0,prev;if(!has.has(iso(d)))d.setDate(d.getDate()-1);while(has.has(iso(d))){cur++;d.setDate(d.getDate()-1)}for(const x of days){const y=dt(x);y.setDate(y.getDate()-1);run=prev===iso(y)?run+1:1;prev=x;best=Math.max(best,run)}return{cur,best,total:days.length}}
const goalAvg=l=>l.length?Math.round(l.reduce((a,g)=>a+(g.status==='Terminé'?100:N(g.prog)),0)/l.length):0;
const sportTotal=prefix=>Object.entries(D.life.sessions).reduce((a,[wk,s])=>a+Object.entries(s).filter(([,v])=>v).filter(([id])=>{if(!prefix)return true;const p=D.life.program.find(x=>x.id===id),n=['lundi','mardi','mercredi','jeudi','vendredi','samedi','dimanche'].indexOf(p?.day.toLowerCase());return weekDays(wk)[Math.max(0,n)].startsWith(prefix)}).length,0);
const booksDone=()=>D.work.books.filter(b=>b.status==='Terminé'),filmsDone=()=>[...D.work.films.filter(b=>b.status==='Vu'),...Object.entries(D.work.classics||{}).filter(([id,s])=>id[0]==='f'&&s.seen&&s.date).map(([,s])=>s)];
const bucketDone=()=>D.dream.bucket.filter(b=>b.done);
const saved=()=>R(savingsNow()+D.journal.projects.reduce((a,x)=>a+N(x.saved),0));
const lastWeight=()=>[...D.life.weights].sort((a,b)=>a.d.localeCompare(b.d)).at(-1);
const upcoming=(type,n=6)=>[...events()].filter(e=>e.d>=TODAY()&&(!type||e.type===type)).sort((a,b)=>(a.d+(a.time||'')).localeCompare(b.d+(b.time||''))).slice(0,n);
const evList=(a,canDel)=>a.map(e=>`<div class="tl"><div class="when">${fdate(e.d,{day:'numeric',month:'short'})}<br><span class="muted">${e.time||''}</span></div><div class="what" ${evColor(e)?`style="border-left-color:${evColor(e)}"`:''}>${E(e.t)}<br><span class="muted">${e.g?E(calList().find(c=>c.id===e.cal)?.name||'Google'):E(e.type||'')}</span></div>${canDel&&!e.g?del('journal.events',e.id):'<span></span>'}</div>`).join('')||empty('Rien de prévu pour l’instant.');
const checklist=(base,items,path,key)=>items.map((x,i)=>`<div class="li">${chk(`${base}.${key}.${x.id}`,x.t)}<input class="grow" data-b="${path}.${i}.t" id="${fid(path+i)}" value="${E(x.t)}" aria-label="Libellé">${del(path,x.id)}</div>`).join('');
const stat=(href,label,value,sub,p,cls='')=>`<a class="card stat ${cls}" href="#${href}"><div>${label}</div><div class="big">${value}</div><div class="muted">${sub}</div>${p==null?'':bar(p)}</a>`;
const chips=(name,opts,cur)=>`<div class="row">${opts.map(o=>{const[v,t]=Array.isArray(o)?o:[o,o];return`<button class="chip ${v===cur?'on':''}" data-filter="${name}" data-v="${E(v)}">${E(t)}</button>`}).join('')}</div>`;
const listCard=(title,path,ph)=>card(title,(get(path)||[]).map((x,i)=>`<div class="li"><input class="grow" data-b="${path}.${i}.t" id="${fid(path+i)}" value="${E(x.t)}" aria-label="${title}">${del(path,x.id)}</div>`).join('')+addForm(path,[['t',ph]]));
const monthNav=(key,def)=>{const k=ui[key]||def;return`<div class="row"><button data-ui="${key}" data-v="${addM(k,-1)}" aria-label="Mois précédent">‹</button><span>${mName(k)}</span><button data-ui="${key}" data-v="${addM(k,1)}" aria-label="Mois suivant">›</button></div>`};
const QUOTES=['Un pas régulier vaut mieux qu’un élan parfait.','La discipline est une forme de douceur envers soi.','Ce que tu fais souvent compte plus que ce que tu fais parfois.','Recommencer fait partie du chemin.','Prends soin de la personne que tu deviens.','La constance construit la confiance.','Petit aujourd’hui, visible dans un an.'];
const thisMonth=()=>TODAY().slice(0,7),mg=k=>D.journal.months[k]||{};
const SPANS={j:{f:'d',name:'Aujourd’hui',task:'Tâche du jour',key:()=>TODAY()},s:{f:'w',name:'Cette semaine',task:'Tâche de la semaine',key:()=>weekOf(TODAY())},m:{f:'m',name:'Ce mois-ci',task:'Tâche du mois',key:()=>TODAY().slice(0,7)}};
const SLOTS={am:'Matin',day:'Dans la journée',pm:'Soir'};
const tasksFor=sp=>{const k=SPANS[sp].key();return D.journal.tasks.filter(x=>x.span===sp&&(x.key===k||(x.key<k&&!x.done)||x.doneKey===k))};
const habitDone=(h,t=TODAY())=>{if(h.f==='m')return isDone('m'+t.slice(0,7),h.id);return h.f==='w'&&(h.auto||!h.days?.length)?weekCount(h,weekOf(t))>=N(h.n):isDone(t,h.id)};
/* un jour passé ne montre que les tâches de ce jour-là */
const tasksOn=d=>d===TODAY()?allTasks():D.journal.tasks.filter(x=>x.span==='j'&&x.key===d);
function spanCount(d=TODAY()){const h=listFor(d),t=tasksOn(d);return[h.filter(x=>habitDone(x,d)).length+t.filter(x=>x.done).length,h.length+t.length]}
const plur=(n,one,more)=>n>1?more:one,goalLine=(n,k,one,more)=>T(k)?`${bar(pct(n,T(k)))}<p class="muted">${n} ${plur(n,one,more)} · objectif ${T(k)}</p>`:'';
/* bibliothèque d'habitudes : [nom, catégorie, motif pour reconnaître une habitude déjà présente] */
const HCATS=['Maison','Beauté','Santé','Sport','Culture','Bien-être','Organisation','Nutrition','Développement personnel','Art de vivre','Finance','Carrière'];
const STEPHAB='Atteindre son objectif de pas quotidien';
const LIB={d:[['Faire son lit','Maison',/\blit\b/i],['Faire sa skincare du matin','Beauté',/skincare (du )?matin/i],['Faire sa skincare du soir','Beauté',/skincare (du )?soir/i],['Se brosser les dents matin et soir','Santé',/dents/i],[STEPHAB,'Sport',/\d[\d\s]*pas\b|objectif de pas/i],['Lire 10 pages','Culture',/10 pages/i],['Prendre du temps pour soi','Bien-être',/temps pour (soi|moi)/i],['Méditer 5 à 10 minutes','Bien-être',/médit/i],['Faire 10 minutes de rangement','Maison',/10 minutes de rangement|ranger .*minutes/i],['Planifier ses priorités de la journée','Organisation',/priorités de la journée/i]],
w:[['Faire le ménage complet','Maison',/ménage/i],['Changer les draps','Maison',/draps/i],['Faire les lessives','Maison',/lessive/i],['Faire les courses','Organisation',/faire les courses/i],['Préparer les repas de la semaine','Nutrition',/repas de la semaine/i],['Planifier la semaine à venir','Organisation',/semaine à venir/i],['Faire le point sur ses objectifs','Développement personnel',/point sur (ses|mes) objectifs/i],['Faire un soin cheveux','Beauté',/cheveux/i],['Faire une manucure','Beauté',/manucure/i],['Consacrer du temps à un loisir','Art de vivre',/loisir/i]],
m:[['Faire son budget du mois','Finance',/budget du mois|bilan budget/i],['Répartir son budget par catégorie','Finance',/répartir/i],['Alimenter son épargne','Finance',/alimenter.*épargne/i],['Définir ses objectifs du mois','Organisation',/objectifs du mois/i],['Faire un bilan de ses habitudes','Développement personnel',/bilan de ses habitudes/i],['Faire un grand rangement','Maison',/grand rangement/i],['Trier ses vêtements','Maison',/vêtements/i],['Nettoyer ses pinceaux de maquillage','Beauté',/pinceaux/i],['Faire le point sur ses produits de beauté','Beauté',/produits de beauté|tri des produits/i],['Faire le point sur ses projets professionnels','Carrière',/projets professionnels/i]]};
const FREQ=[['d','Quotidien'],['w','Hebdomadaire'],['m','Mensuel']];
const libItem=name=>{for(const[f]of FREQ){const x=LIB[f].find(a=>a[0]===name);if(x)return{f,cat:x[1],re:x[2]}}};
const inHabits=name=>{const x=libItem(name);return D.habits.list.some(h=>h.f===x.f&&x.re.test(h.t))};
const stepsName=n=>`Atteindre ${Math.round(n).toLocaleString('fr-FR')} pas`;
function makeHabit(t,f,cat,{days,steps}={}){const h={id:uid()+D.habits.list.length,t,f,cat};if(cat==='Beauté')h.tag='beauty';if(f==='d')h.slot='day';if(f==='w'){h.days=days?.length?days.map(Number).sort():[6];h.n=h.days.length}if(f==='m')h.wk=1;if(steps){h.steps=steps;h.t=stepsName(steps)}D.habits.list.push(h);return h}
const libList=(on,act)=>FREQ.map(([f,n])=>`<h3>${n}</h3><div class="opts">${LIB[f].map(([name,cat])=>{const there=inHabits(name),sel=on(name);return`<button type="button" class="${sel?'on':''}" ${there?'disabled':`data-act="${act}" data-v="${E(name)}"`} aria-pressed="${sel}">${there?'✓ ':''}${E(name)} <small>${cat}</small></button>`}).join('')}</div>`).join('');
/* textes enregistrés avant la traduction, et accords des envies proposées au départ */
function localize(rows){const J=D.journal,fr=v=>OLD[v]||v;
if(!rows.length)J.newAccount=true;else if(!rows.some(r=>r.doc==='habits')&&!J.newAccount)D.habits=LEGACY_HABITS();
for(const g of D.goals.list)g.cat=fr(g.cat);
for(const x of D.life.program)x.name=fr(x.name);
for(const x of D.life.log)x.s=String(x.s||'').replace(/Lower body|Upper body|Cardio bonus/g,fr);
if(J.ob?.word)J.ob.word=fr(J.ob.word);
regender()}
function regender(){for(const b of D.dream.bucket)b.t=b.t.replace(/dont je suis fi(ère|er·ère|er)(?![a-zà-ÿ])/,'dont je suis '+gx('fier','fière','fier·ère')).replace(/^Aller seul(e|·e)? au /,'Aller '+gx('seul','seule','seul·e')+' au ')}
/* pages */
const showTrack=k=>{const o=D.journal.ob;return!o?.done||(o.track||[]).includes(k)||(k==='Poids'&&(o.fitGoal==='Perdre du poids'||o.trackWeight==='Oui'))||(k==='Mensurations'&&o.trackMeas==='Oui')};
/* Forme et santé : configuration guidée, puis des cartes modifiables au toucher */
const STYPES=[['renfo','Renfo','charges'],['cardio','Cardio','loisir'],['mobilite','Mobilité','besoins'],['repos','Repos actif','epargne']],STYPEOPTS=STYPES.map(t=>[t[0],t[1]]);
const FULLDAYS=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'];
const typeOf=p=>p.type||(/cardio/i.test(p.name)?'cardio':/mobilit|yoga|étirement|pilates/i.test(p.name)?'mobilite':'renfo'),typeInfo=t=>STYPES.find(x=>x[0]===t)||STYPES[0];
/* garde l'habitude « sport » et l'objectif alignés sur les séances prévues */
function syncGoal(){const n=sessionGoal();D.journal.targets.sessions=n;const h=D.habits.list.find(h=>h.auto==='sport');if(h){h.n=n;save('habits')}save('journal')}
function hzInit(){const l=D.life,c=l.cfg||{};return{step:0,list:progAt(weekOf(TODAY())).map(p=>({id:p.id,name:p.name,type:typeOf(p),day:p.day,dur:p.dur||'',opt:isOpt(p)})),water:T('water')||2,meals:c.meals??true,weight:c.weight??!!(l.weights.length||N(l.start)),meas:c.meas??!!l.measures.length}}
const fitNeedSetup=()=>!ui.hzSkip&&(ui.hz||!D.life.cfg?.setup);
function fitSetup(){const z=ui.hz??=hzInit(),n=z.step;
const opts=(a,cur)=>a.map(o=>{const[v,t]=Array.isArray(o)?o:[o,o];return`<option value="${v}" ${v===cur?'selected':''}>${t}</option>`}).join('');
if(n===0)return`<section class="card wide setup"><h2>Ta forme, à ton rythme</h2><p>Ici, la <b>régularité</b> compte plus que la performance. Tu prévois tes séances, ME te montre où tu en es.</p><ol class="steps3"><li><b>Tes séances</b><span>Type, jour et durée.</span></li><li><b>Ton eau</b><span>Un objectif simple par jour.</span></li><li><b>Tes repas et ton suivi</b><span>Seulement ce que tu veux.</span></li></ol><button class="go full-btn" data-act="hzStep" data-v="1">Configurer</button>${D.life.cfg?.setup||D.life.program.length?'<button class="ghost" data-act="hzClose">Plus tard</button>':''}</section>`;
const row=(x,i)=>`<div class="pcard open ${typeInfo(x.type)[2]}"><div class="pgrid"><label class="pfield"><span>Nom</span><input id="hz-n${i}" data-hz="list.${i}.name" value="${E(x.name)}"></label><label class="pfield"><span>Type</span><select id="hz-t${i}" data-hz="list.${i}.type">${opts(STYPEOPTS,x.type)}</select></label><label class="pfield"><span>Jour</span><select id="hz-d${i}" data-hz="list.${i}.day">${opts(FULLDAYS,x.day)}</select></label><label class="pfield"><span>Durée (min)</span><input type="number" min="0" inputmode="numeric" id="hz-m${i}" data-hz="list.${i}.dur" value="${E(x.dur)}"></label></div><button class="ghost" data-act="hzRm" data-i="${i}">Retirer</button></div>`;
const check=(k,label)=>`<label class="li"><input type="checkbox" id="hz-${k}" data-hz="${k}" ${z[k]?'checked':''}><span class="grow">${label}</span></label>`;
const pg=[['Tes séances','Garde, modifie ou ajoute. Ton objectif de la semaine sera leur nombre.',z.list.map(row).join('')+'<button class="ghost full-btn" data-act="hzAdd">+ Ajouter une séance</button>'],
['Ton eau','Combien de litres par jour ?',`<div class="row">${[1.5,2,2.5,3].map(v=>`<button class="chip ${N(z.water)===v?'on':''}" data-act="hzWater" data-v="${v}">${String(v).replace('.',',')} L</button>`).join('')}</div>`],
['Repas et suivi','Coche ce que tu veux voir. Tout reste facultatif.',check('meals','Prévoir mes repas de la semaine')+check('weight','Suivre mon poids')+check('meas','Suivre mes mensurations')]][n-1];
return`<section class="card wide setup"><div class="row between"><span class="muted">Étape ${n} sur 3</span><button class="ghost" data-act="hzClose">Plus tard</button></div>${bar(pct(n,3))}<h2>${pg[0]}</h2><p class="muted">${pg[1]}</p>${pg[2]}<div class="row between"><button class="ghost" data-act="hzStep" data-v="-1">Retour</button>${n<3?'<button class="go" data-act="hzStep" data-v="1">Continuer</button>':'<button class="go" data-act="hzDone">Valider</button>'}</div></section>`}
function hzDone(){const z=ui.hz,l=D.life,wk=weekOf(TODAY()),keep=new Set;
for(const x of z.list){let p=l.program.find(p=>p.id===x.id);if(!p){p={id:'p'+uid()+l.program.length,desc:''};l.program.push(p)}Object.assign(p,{name:x.name.trim()||'Séance',type:x.type,day:x.day,dur:N(x.dur)||'',opt:!!x.opt});keep.add(p.id)}
for(const p of progAt(wk))if(!keep.has(p.id))p.off=wk;
l.cfg={setup:true,meals:!!z.meals,weight:!!z.weight,meas:!!z.meas};D.journal.targets.water=N(z.water)||2;save('life');syncGoal();ui.hz=null;ui.filter.fit='Semaine';toast('C’est réglé ✓')}
function fitWeek(){const l=D.life,now=weekOf(TODAY()),wk=ui.wk||now,shift=n=>{const d=dt(wk);d.setDate(d.getDate()+7*n);return iso(d)},n=sessionGoal(wk),done=sessionsIn(wk),list=[...progAt(wk)].sort((a,b)=>FULLDAYS.indexOf(a.day)-FULLDAYS.indexOf(b.day));
const one=p=>{const i=l.program.indexOf(p),ok=!!l.sessions[wk]?.[p.id],[,label,cls]=typeInfo(typeOf(p)),log=l.log.find(x=>x.sid===p.id&&x.wk===wk),field=(t,h)=>`<label class="pfield"><span>${t}</span>${h}</label>`;
if(ui.ed===p.id)return`<div class="pcard open ${cls}">${ui.delp===p.id?`<p>Retirer « ${E(p.name)} » à partir de cette semaine ?</p><div class="pactions"><button class="red" data-act="sessRm" data-id="${p.id}">Oui, retirer</button><button data-ui="delp" data-v="">Annuler</button></div>`:`<div class="pgrid">${field('Nom',`<input id="${fid('sn'+p.id)}" data-b="life.program.${i}.name" value="${E(p.name)}">`)}${field('Type',`<select id="st-${p.id}" data-stype="${p.id}">${STYPES.map(t=>`<option value="${t[0]}" ${t[0]===typeOf(p)?'selected':''}>${t[1]}</option>`).join('')}</select>`)}${field('Jour',sel(`life.program.${i}.day`,FULLDAYS,'Jour'))}${field('Durée (min)',inp(`life.program.${i}.dur`,'number','Durée en minutes','','0'))}${field('Contenu',`<input id="${fid('sd'+p.id)}" data-b="life.program.${i}.desc" value="${E(p.desc||'')}" placeholder="Exercices, objectif…">`)}${field('Facultative',chk(`life.program.${i}.opt`,'Facultative'))}</div><div class="pactions"><button class="red" data-ui="delp" data-v="${p.id}">Supprimer</button><button class="go" data-ui="ed" data-v="">OK</button></div>`}</div>`;
return`<div class="pcard scard ${ok?'revenu':cls}"><button class="sbody" data-ui="ed" data-v="${p.id}" aria-label="Modifier ${E(p.name)}"><span class="pnote">${E(p.day)} · ${label}${isOpt(p)?' · facultative':''}</span><span class="stitle">${E(p.name)}</span><span class="pnote">${[p.dur?p.dur+' min':'',E(p.desc||'')].filter(Boolean).join(' · ')}</span></button><button class="sdone" data-act="sess" data-id="${p.id}" aria-pressed="${ok}">${ok?'✓ Faite':'Fait'}</button>${ok&&log?`<div class="feel"><span class="pnote">Ressenti</span>${['Facile','Bien','Difficile'].map(f=>`<button class="${log.feel===f?'on':''}" data-act="feel" data-id="${p.id}" data-v="${f}">${f}</button>`).join('')}</div>`:''}</div>`};
return`<div class="wide row between"><button data-ui="wk" data-v="${shift(-1)}" aria-label="Semaine précédente">‹</button><b>${wk===now?'Cette semaine':'Semaine du '+fdate(wk)}</b><button data-ui="wk" data-v="${shift(1)}" aria-label="Semaine suivante">›</button></div>`
+`<section class="card wide"><div class="kicker">Tes séances</div><div class="big">${done} <small class="muted">/ ${n}</small></div>${bar(pct(done,n))}<p class="muted">${done>=n?'Semaine complète, bravo.':'Une séance à la fois.'}</p></section>`
+`<div class="pcards wide">${list.map(one).join('')}<details data-k="add-sess" class="pcard add"><summary><span class="plus">+</span>Ajouter une séance</summary><form data-sess><input name="name" id="ns-n" placeholder="Nom" aria-label="Nom" required><select name="type" aria-label="Type">${STYPES.map(t=>`<option value="${t[0]}">${t[1]}</option>`).join('')}</select><select name="day" aria-label="Jour">${FULLDAYS.map(d=>`<option>${d}</option>`).join('')}</select><input name="dur" type="number" min="0" inputmode="numeric" placeholder="Durée en minutes" aria-label="Durée en minutes"><button class="go">Ajouter</button></form></details></div>`
+'<div class="wide center"><button class="ghost" data-act="hzOpen">Refaire la configuration</button></div>'}
/* des repas par semaine ; l'ancienne grille unique devient celle de la semaine en cours */
function mealWeeks(){const l=D.life;if(!l.mealWeeks){const old=Object.values(l.meals||{}).some(m=>m?.l||m?.d);l.mealWeeks=old?{[weekOf(TODAY())]:l.meals}:{};l.meals={};save('life')}return l.mealWeeks}
const mealsOf=wk=>mealWeeks()[wk]||{};
/* à partir du vendredi, on prépare la semaine suivante */
function mealWk(){const now=weekOf(TODAY()),next=dayPlus(now,7);return ui.mw===now||ui.mw===next?ui.mw:dow(TODAY())>=4?next:now}
const hasMeals=wk=>Object.values(mealsOf(wk)).some(m=>m?.l||m?.d);
function mealPick(wk){const now=weekOf(TODAY()),prev=dayPlus(wk,-7);
return`<div class="seg mealseg">${[[now,'Cette semaine'],[dayPlus(now,7),'Semaine prochaine']].map(([k,t])=>`<button class="${k===wk?'on':''}" data-ui="mw" data-v="${k}" aria-pressed="${k===wk}">${t}</button>`).join('')}</div><p class="muted">Repas du ${fdate(wk)} au ${fdate(dayPlus(wk,6))}</p>${hasMeals(prev)?`<button class="ghost" data-act="mealCopy" data-v="${wk}">Reprendre la semaine précédente</button>`:''}`}
/* ne remplit que les cases vides */
ACT.mealCopy=d=>{const src=mealsOf(dayPlus(d.v,-7)),dst=mealWeeks()[d.v]??={};for(const[i,m]of Object.entries(src)){const x=dst[i]??={};for(const k of['l','d'])if(!x[k]&&m[k])x[k]=m[k]}save('life');toast('Repas repris ✓')};
function fitMeals(){const l=D.life,t=TODAY(),today=dow(t);
const wk=mealWk(),p=`life.mealWeeks.${wk}`,cur=wk===weekOf(t);mealWeeks();
const day=(d,i)=>{const m=mealsOf(wk)[i]||{};if(ui.ed==='meal'+i)return`<div class="pcard open besoins"><b>${d}</b><div class="pgrid"><label class="pfield"><span>Midi</span>${inp(`${p}.${i}.l`,'text','Déjeuner '+d,'','Déjeuner')}</label><label class="pfield"><span>Soir</span>${inp(`${p}.${i}.d`,'text','Dîner '+d,'','Dîner')}</label></div><div class="pactions"><span></span><button class="go" data-ui="ed" data-v="">OK</button></div></div>`;
return`<button class="pcard ${cur&&i===today?'epargne':''}" data-ui="ed" data-v="meal${i}" aria-label="Modifier les repas de ${d}"><span class="pname"><b>${d}</b></span><span class="pnote">Midi · ${E(m.l||'à prévoir')}</span><span class="pnote">Soir · ${E(m.d||'à prévoir')}</span></button>`};
return (l.cfg?.meals===false?'':`<div class="wide">${mealPick(wk)}</div><div class="pcards wide">${FULLDAYS.map(day).join('')}</div>`)
+card('Courses',l.shop.map((x,i)=>`<div class="li">${chk(`life.shop.${i}.done`,x.t)}<span class="grow ${x.done?'done':''}">${E(x.t)}</span>${del('life.shop',x.id)}</div>`).join('')+addForm('life.shop',[['t','Article']]),'wide')
+listCard('Idées de repas','life.ideas','Une idée de repas')
}
function fitProgress(){const l=D.life,t=TODAY(),now=weekOf(t),w=[...l.weights].sort((a,b)=>a.d.localeCompare(b.d)),cur=w.at(-1)?.kg??l.start,names=progAt(now).map(p=>p.day+' · '+p.name),c=l.cfg||{};
const weeks=[...Array(8)].map((_,i)=>{const d=dt(now);d.setDate(d.getDate()-7*(7-i));return iso(d)}),days=[...Array(14)].map((_,i)=>{const d=dt(t);d.setDate(d.getDate()-13+i);return iso(d)});
return card('Séances sur 8 semaines',chart(weeks.map(sessionsIn),weeks.map(d=>fdate(d,{day:'numeric',month:'short'})),''),'wide')
+waterCard('wide')+card('Eau sur 14 jours',chart(days.map(litres),days.map(d=>+d.slice(8)),' L'),'wide')
+(c.weight?card('Suivi du poids',`<div class="big">${cur?cur+' kg':'—'}</div><div class="row muted">Départ ${inp('life.start','number','Poids de départ')} Objectif ${inp('life.target','number','Objectif')}</div>${chart(w.map(x=>x.kg),w.map(x=>fdate(x.d)),' kg')}${addForm('life.weights',[['d','Date','date'],['kg','kg','number']],'Noter')}<details data-k="w"><summary>Historique</summary>${w.map(x=>`<div class="li"><span class="grow">${fdate(x.d)}</span><span>${x.kg} kg</span>${del('life.weights',x.id)}</div>`).join('')}</details>`,'wide'):'')
+(c.meas?card('Mensurations',l.measures.map(x=>`<div class="li"><span class="grow">${fdate(x.d)}<br><span class="muted">Taille ${x.taille||'–'} · Hanches ${x.hanches||'–'} · Cuisses ${x.cuisses||'–'} · Bras ${x.bras||'–'}</span></span>${del('life.measures',x.id)}</div>`).join('')+addForm('life.measures',[['d','Date','date'],['taille','Taille cm','number'],['hanches','Hanches cm','number'],['cuisses','Cuisses cm','number'],['bras','Bras cm','number']],'Noter'),'wide'):'')
+card('Carnet d’entraînement',addForm('life.log',[['d','Date','date'],['s','Séance','text',names.length?names:['Séance']],['ex','Exercice'],['sets','Séries','number'],['reps','Répétitions','number'],['load','Charge kg','number'],['dur','Durée min','number'],['feel','Sensations']],'Noter un exercice')+([...l.log].reverse().slice(0,30).map(x=>`<div class="li"><span class="grow">${E(x.ex||x.s)}<br><span class="muted">${[fdate(x.d),x.ex?E(x.s):'',x.sets||x.reps?`${x.sets||0} × ${x.reps||0} à ${x.load||0} kg`:'',x.dur?x.dur+' min':'',x.feel?E(x.feel):''].filter(Boolean).join(' · ')}</span></span>${del('life.log',x.id)}</div>`).join('')||empty('Tes séances faites apparaîtront ici.')),'wide')}
ACT.hzOpen=()=>{ui.hzSkip=false;ui.hz=hzInit();ui.hz.step=1;setTimeout(()=>scrollTo(0,0))};
ACT.hzClose=()=>{ui.hz=null;ui.hzSkip=true};
ACT.hzStep=d=>{ui.hz.step=Math.max(0,ui.hz.step+ +d.v);setTimeout(()=>scrollTo(0,0))};
ACT.hzAdd=()=>{ui.hz.list.push({name:'Séance',type:'renfo',day:'Lundi',dur:'',opt:false})};
ACT.hzRm=d=>{ui.hz.list.splice(+d.i,1)};
ACT.hzWater=d=>{ui.hz.water=+d.v};
ACT.hzDone=()=>{hzDone();setTimeout(()=>scrollTo(0,0))};
ACT.sess=d=>{const l=D.life,wk=ui.wk||weekOf(TODAY()),p=l.program.find(x=>x.id===d.id),ok=!l.sessions[wk]?.[p.id];(l.sessions[wk]??={})[p.id]=ok;
if(ok){let day=weekDays(wk)[Math.max(0,FULLDAYS.indexOf(p.day))];if(day>TODAY())day=TODAY();l.log.push({id:uid(),d:day,s:p.day+' · '+p.name,sid:p.id,wk,dur:N(p.dur),ex:'',feel:''})}else l.log=l.log.filter(x=>!(x.sid===p.id&&x.wk===wk));save('life')};
ACT.feel=d=>{const x=D.life.log.find(x=>x.sid===d.id&&x.wk===(ui.wk||weekOf(TODAY())));if(x){x.feel=d.v;save('life')}};
ACT.sessRm=d=>{const p=D.life.program.find(x=>x.id===d.id);p.off=ui.wk||weekOf(TODAY());ui.ed=ui.delp='';save('life');syncGoal();toast('Retirée')};
const hzSet=e=>{const k=e.target.dataset?.hz;if(!k||!ui.hz)return;const a=k.split('.'),v=e.target.type==='checkbox'?e.target.checked:e.target.value;if(a.length===1)ui.hz[a[0]]=v;else ui.hz[a[0]][+a[1]][a[2]]=v};
document.addEventListener('input',hzSet);
document.addEventListener('change',e=>{hzSet(e);if(/\.type$/.test(e.target.dataset?.hz||''))later();const id=e.target.dataset?.stype;if(id){D.life.program.find(x=>x.id===id).type=e.target.value;save('life');later()}
if(/^life\.program\.\d+\.(opt|day)$/.test(e.target.dataset?.b||''))setTimeout(syncGoal)});
document.addEventListener('submit',e=>{const f=e.target;if(f.dataset.sess===undefined)return;e.preventDefault();const o=Object.fromEntries(new FormData(f));D.life.program.push({id:'p'+uid()+D.life.program.length,name:o.name,type:o.type,day:o.day,dur:N(o.dur)||'',desc:'',opt:false,...(ui.wk&&ui.wk>weekOf(TODAY())?{}:{})});ui.open.delete('add-sess');save('life');syncGoal();document.activeElement?.blur();render()});
/* Routines : une carte par habitude, rangées par type ; la première visite propose des suggestions par type */
const BASETYPES=['Beauté','Maison','Administratif','Santé','Bien-être','Travail et études','Culture'];
const htype=h=>h.cat||(h.auto==='sport'?'Santé':h.tag==='beauty'?'Beauté':'Autre');
const habTypes=()=>[...new Set([...BASETYPES,...(D.habits.types||[]),...D.habits.list.map(htype).filter(t=>t!=='Autre')])];
const TINTS=['loisir','charges','besoins','epargne','lin','brume','sable'];
const tint=t=>{const i=habTypes().indexOf(t);return i<0?'brume':TINTS[i%TINTS.length]};
const HSUG={'Beauté':[['Skincare du matin','d'],['Skincare du soir','d'],['Mettre un SPF','d'],['Soin des cheveux','w'],['Masque visage','w'],['Entretien des ongles','w']],
'Maison':[['Faire mon lit','d'],['Ranger 15 minutes','d'],['Faire les lessives','w'],['Changer les draps','w'],['Grand ménage','m'],['Trier un placard','m']],
'Administratif':[['Lire mes mails perso','w'],['Faire mes comptes','m'],['Répartir mon budget','m'],['Classer mes papiers','m'],['Vérifier mes abonnements','m']],
'Santé':[['Boire 2 L d’eau','d'],['Marcher 30 minutes','d'],['Me coucher à heure fixe','d'],['Préparer mes repas','w']],
'Bien-être':[['Méditer 5 minutes','d'],['Écrire 3 gratitudes','d'],['Moment sans écran','d'],['Prendre du temps pour moi','w']],
'Travail et études':[['Planifier ma journée','d'],['Avancer ma formation','w'],['Faire le point sur ma semaine','w'],['Mettre à jour mon CV','m']],
'Culture':[['Lire 10 pages','d'],['Voir un film','w'],['Faire une sortie','m']]};
const recFields=(f='d')=>`<div class="opts" role="radiogroup" aria-label="Récurrence">${[['d','Chaque jour'],['w','Semaine'],['m','Mois']].map(([v,t])=>opt('radio','f',v,t,v===f)).join('')}</div>${dayOpts2('only-w')}${wkOpts('only-m')}`;
const simple=t=>t.toLowerCase().replace(/(^|\s)(du|des|de|la|le|les|mon|mes|ma|un|une|mettre|faire)(?=\s)/g,' ').replace(/\s+/g,' ').trim();
const hzName=t=>D.habits.list.some(h=>simple(h.t)===simple(t));
const routNeedSetup=()=>!ui.rzSkip&&(ui.rz||!D.habits.setup);
const rzInit=()=>({step:0,types:[...new Set(D.habits.list.map(htype).filter(t=>t!=='Autre'))],picks:[]});
function routSetup(){const z=ui.rz??=rzInit(),n=z.step;
if(n===0)return`<section class="card wide setup"><h2>Tes routines, à ta façon</h2><p>Une routine, c’est un petit geste que tu répètes. Tu n’as plus à y penser : ME te le rappelle au bon moment.</p><ol class="steps3"><li><b>Choisis tes types</b><span>Beauté, maison, administratif… ou les tiens.</span></li><li><b>Pioche des idées</b><span>Seulement celles qui te parlent.</span></li><li><b>Coche au fil des jours</b><span>Chaque jour, chaque semaine ou chaque mois.</span></li></ol><button class="go full-btn" data-act="rzStep" data-v="1">Commencer</button><button class="ghost" data-act="rzClose">Plus tard</button></section>`;
const chip=(on,act,v,t)=>`<button type="button" class="chip ${on?'on':''}" data-act="${act}" data-v="${E(v)}" aria-pressed="${on}">${t}</button>`;
const body=n===1?`<h2>Qu’aimerais-tu organiser ?</h2><p class="muted">Choisis un ou plusieurs types.</p><div class="row">${[...new Set([...habTypes(),...z.types])].map(t=>chip(z.types.includes(t),'rzType',t,E(t))).join('')}</div><details data-k="rz-own"><summary>+ Créer un type</summary><form class="row" data-newtype><input name="t" id="rz-type" class="grow" placeholder="Nom du type" required><button class="go">Ajouter</button></form></details>`
:`<h2>Des idées pour toi</h2><p class="muted">Touche celles que tu veux ajouter. Tu pourras tout modifier ensuite.</p>${z.types.map(t=>{const a=(HSUG[t]||[]).filter(([x])=>!hzName(x));return`<h3>${E(t)}</h3><div class="row">${a.map(([x,f])=>chip(z.picks.includes(t+'|'+x),'rzPick',t+'|'+x,`${E(x)} <small>${f==='d'?'jour':f==='w'?'semaine':'mois'}</small>`)).join('')||'<span class="muted">Pas de suggestion : ajoute les tiennes avec « + ».</span>'}</div>`}).join('')||'<p class="muted">Aucun type choisi.</p>'}`;
return`<section class="card wide setup"><div class="row between"><span class="muted">Étape ${n} sur 2</span><button class="ghost" data-act="rzClose">Plus tard</button></div>${bar(n*50)}${body}<div class="row between"><button class="ghost" data-act="rzStep" data-v="-1">Retour</button>${n<2?'<button class="go" data-act="rzStep" data-v="1">Continuer</button>':`<button class="go" data-act="rzDone">Valider${z.picks.length?' ('+z.picks.length+')':''}</button>`}</div></section>`}
function routView(){const list=D.habits.list,types=habTypes(),used=types.concat('Autre').filter(t=>list.some(h=>htype(h)===t)||(D.habits.types||[]).includes(t)),f=ui.filter.rt&&(ui.filter.rt==='Tous'||types.includes(ui.filter.rt)||ui.filter.rt==='Autre')?ui.filter.rt:'Tous';
const due=listFor(),done=due.filter(h=>habitDone(h)).length;
const card1=h=>{const i=list.indexOf(h),t=htype(h),cls=tint(t),field=(l,x)=>`<label class="pfield"><span>${l}</span>${x}</label>`;
if(ui.ed===h.id){const b=(k,v,l,on)=>`<button type="button" class="chip ${on?'on':''}" data-act="rec" data-id="${h.id}" data-k="${k}" data-v="${v}" aria-pressed="${!!on}">${l}</button>`;
return`<div class="pcard open ${cls}">${ui.delp===h.id?`<p>Supprimer « ${E(h.t)} » ?</p><div class="pactions"><button class="red" data-act="habRm" data-id="${h.id}">Oui, supprimer</button><button data-ui="delp" data-v="">Annuler</button></div>`:`<div class="pgrid">${field('Nom',`<input id="${fid('rn'+h.id)}" data-b="habits.list.${i}.t" value="${E(h.t)}">`)}${h.auto?'':field('Type',`<select data-htype="${h.id}" id="ht-${h.id}">${[...types,'Autre'].map(x=>`<option ${x===t?'selected':''}>${E(x)}</option>`).join('')}</select>`)}</div>${h.auto?'<p class="muted">Suit tes séances de sport.</p>':`<div class="opts">${b('f','d','Chaque jour',h.f==='d')}${b('f','w','Semaine',h.f==='w')}${b('f','m','Mois',h.f==='m')}</div>${h.f==='w'?`<div class="opts">${DAYS.map((x,k)=>b('day',k,x,h.days?.includes(k))).join('')}</div>`:''}${h.f==='m'?`<div class="opts">${[1,2,3,4].map(v=>b('wk',v,'Sem. '+v,(h.wk||1)===v)).join('')}</div>`:''}${h.f==='d'?field('Moment',sel(`habits.list.${i}.slot`,Object.entries(SLOTS),'Moment')):''}`}<div class="pactions">${h.auto?'<span></span>':`<button class="red" data-ui="delp" data-v="${h.id}">Supprimer</button>`}<button class="go" data-ui="ed" data-v="">OK</button></div>`}</div>`}
const ok=habitDone(h),can=ok||due.includes(h);
return`<div class="pcard scard ${ok?'revenu':cls}"><button class="sbody" data-ui="ed" data-v="${h.id}" aria-label="Modifier ${E(h.t)}"><span class="stitle">${E(h.t)}</span><span class="pnote">${h.f==='d'?SLOTS[h.slot||'day']:h.f==='w'&&!h.days?.length?(h.n||1)+' fois par semaine':recLabel(h)}</span></button>${can?`<button class="sdone" data-act="habit" data-id="${h.id}" aria-pressed="${ok}">${ok?'✓ Faite':h.auto?'Voir':'Fait'}</button>`:'<span class="pnote">Pas aujourd’hui</span>'}</div>`};
const addCard=t=>{const n=types.indexOf(t);return`<details data-k="add-hab-${E(t)}" class="pcard add"><summary><span class="plus">+</span>Ajouter une habitude</summary><form data-hab><input name="t" id="hb-n${n}" placeholder="Nom" aria-label="Nom" required><input type="hidden" name="cat" value="${E(t)}">${recFields()}<button class="go">Ajouter</button></form></details>`};
const order={d:0,w:1,m:2},groups=(f==='Tous'?(used.length?used:types):[f]).map(t=>{const a=list.filter(h=>htype(h)===t).sort((x,y)=>order[x.f]-order[y.f]||(x.f==='d'?['am','day','pm'].indexOf(x.slot||'day')-['am','day','pm'].indexOf(y.slot||'day'):0));
return`<div class="wide ptitle"><i class="${tint(t)}"></i><span>${E(t)}</span><b>${a.length}</b></div><div class="prow wide" data-row="${E(t)}">${a.map(card1).join('')}${t==='Autre'?'':addCard(t)}</div>`}).join('');
return`<div class="wide">${chips('rt',['Tous',...used],f).replace('class="row"','class="swipe tabs"')}</div>`
+`<section class="card wide"><div class="kicker">Aujourd’hui</div><div class="big">${done} <small class="muted">/ ${due.length}</small></div>${bar(pct(done,due.length))}</section>`
+groups
+`<div class="wide ptitle"><span>Nouveau type</span></div><div class="pcards wide"><details data-k="add-type" class="pcard add"><summary><span class="plus">+</span>Ajouter un type</summary><form data-newtype><input name="t" id="hb-type" placeholder="Nom du type" aria-label="Nom du type" required><button class="go">Ajouter</button></form></details></div>`
+(f==='Beauté'||(f==='Tous'&&D.work.products?.length)?listCard('Produits beauté utilisés','work.products','Produit'):'')
+'<div class="wide center"><button class="ghost" data-act="rzOpen">Voir des idées par type</button></div>'}
ACT.rzOpen=()=>{ui.rzSkip=false;ui.rz=rzInit();ui.rz.step=1;setTimeout(()=>scrollTo(0,0))};
ACT.rzClose=()=>{ui.rz=null;ui.rzSkip=true};
ACT.rzStep=d=>{ui.rz.step=Math.max(0,ui.rz.step+ +d.v);setTimeout(()=>scrollTo(0,0))};
const toggleIn=(a,v)=>{const i=a.indexOf(v);i<0?a.push(v):a.splice(i,1)};
ACT.rzType=d=>toggleIn(ui.rz.types,d.v);
ACT.rzPick=d=>toggleIn(ui.rz.picks,d.v);
ACT.rzDone=()=>{const z=ui.rz;for(const p of z.picks){const[t,name]=p.split('|');if(!z.types.includes(t)||hzName(name))continue;const f=HSUG[t].find(x=>x[0]===name)[1];makeHabit(name,f,t)}D.habits.setup=true;save('habits');ui.rz=null;ui.filter.rt='Tous';toast('Tes routines sont prêtes ✓');setTimeout(()=>scrollTo(0,0))};
ACT.habRm=d=>{D.habits.list=D.habits.list.filter(h=>h.id!==d.id);ui.ed=ui.delp='';save('habits')};
document.addEventListener('change',e=>{const id=e.target.dataset?.htype;if(!id)return;const h=D.habits.list.find(x=>x.id===id);h.cat=e.target.value==='Autre'?'':e.target.value;h.tag=h.cat==='Beauté'?'beauty':'';save('habits');later()});
document.addEventListener('submit',e=>{const f=e.target;
if(f.dataset.newtype!==undefined){e.preventDefault();const t=new FormData(f).get('t').trim();if(t&&!habTypes().includes(t))(D.habits.types??=[]).push(t);if(t&&ui.rz&&!ui.rz.types.includes(t))ui.rz.types.push(t);save('habits');ui.open.delete('add-type');ui.open.delete('rz-own');f.reset();document.activeElement?.blur();render();return}
if(f.dataset.hab===undefined)return;e.preventDefault();const fd=new FormData(f),o=Object.fromEntries(fd),rec=readRec(fd,o.f);if(!rec){toast('Choisis au moins un jour');return}
D.habits.list.push({id:uid()+D.habits.list.length,t:o.t,f:o.f,cat:o.cat,...(o.cat==='Beauté'?{tag:'beauty'}:{}),...(o.f==='d'?{slot:'day'}:rec)});save('habits');ui.open.delete('add-hab-'+o.cat);document.activeElement?.blur();render()});
/* Bilan : un seul écran, au mois, au trimestre ou à l'année, une carte par onglet */
const bilanPeriod=()=>{const t=ui.bp||'m',a=ui.ba||thisMonth(),y=a.slice(0,4);if(t==='m')return{t,a,step:1,months:[a],label:mName(a)};
if(t==='t'){const q=Math.floor((+a.slice(5)-1)/3),first=y+'-'+String(q*3+1).padStart(2,'0');return{t,a,step:3,months:[0,1,2].map(i=>addM(first,i)),label:`T${q+1} ${y}`}}
return{t,a,step:12,months:[...Array(12)].map((_,i)=>y+'-'+String(i+1).padStart(2,'0')),label:y}};
function bilanView(){const P=bilanPeriod(),today=TODAY(),inP=d=>!!d&&P.months.includes(String(d).slice(0,7)),days=P.months.flatMap(monthDays).filter(d=>d<=today),h=habits('d');
const rate=(ids,ds)=>pct(ds.reduce((x,d)=>x+ids.filter(y=>isDone(d,y.id)).length,0),ds.reduce((x,d)=>x+ids.filter(y=>!skipped(y,d)).length,0));
const stat=(l,v)=>`<div class="li"><span class="grow">${l}</span><b>${v}</b></div>`,goal=(n,g,txt)=>g?`${bar(pct(n,g))}<p class="muted">${txt}</p>`:'';
const block=(title,cls,big,sub,body)=>`<section class="card"><div class="ptitle"><i class="${cls}"></i><span>${title}</span></div><div class="big">${big}</div><div class="muted">${sub}</div>${body}</section>`;
/* routines */
const perDay=P.t==='m',pts=perDay?days:P.months.filter(m=>m<=today.slice(0,7)),vals=perDay?days.map(d=>rate(h,[d])):pts.map(m=>rate(h,monthDays(m).filter(d=>d<=today))),s=streaks();
const rout=block('Routines','loisir',days.length?rate(h,days)+' %':'—','des routines quotidiennes faites',(vals.some(v=>v>0)?chart(vals,pts.map(x=>perDay?+x.slice(8):mName(x,{month:'short'})),' %'):'')+stat('Série en cours',s.cur+' j')+stat('Record',s.best+' j')+(h.length&&days.length?`<details data-k="bl-hab"><summary>Détail par habitude</summary>${h.map(x=>`<div class="row between"><span>${E(x.t)}</span><span>${rate([x],days)} %</span></div>${bar(rate([x],days))}`).join('')}</details>`:'')+(P.t==='m'&&days.length?`<details data-k="bl-fix"><summary>Corriger un jour passé</summary><div class="scroll"><table><tr><th>Habitude</th>${days.map(d=>`<th>${+d.slice(8)}</th>`).join('')}</tr>${h.map(x=>`<tr><td>${E(x.t)}</td>${days.map(d=>`<td><button class="dot ${isDone(d,x.id)?'on':''}" data-tog="habits.done.${d}.${x.id}" aria-label="${E(x.t)} ${d}" aria-pressed="${isDone(d,x.id)}"></button></td>`).join('')}</tr>`).join('')}</table></div></details>`:''));
/* sport et eau */
const sessions=P.months.reduce((a,m)=>a+sportTotal(m),0),drunk=days.map(litres).filter(v=>v>0),water=drunk.length?R(drunk.reduce((a,b)=>a+b,0)/drunk.length):0,w=D.life.weights.filter(x=>inP(x.d)).sort((a,b)=>a.d.localeCompare(b.d));
const sport=block('Sport et santé','epargne',sessions,plur(sessions,'séance validée','séances validées'),stat('Objectif',sessionGoal()+' par semaine')+stat('Eau en moyenne',water?litre(water):'—')+(w.length?stat('Poids',`${w[0].kg} → ${w.at(-1).kg} kg`):''));
/* finances */
const mk=P.months.filter(m=>D.budget.months[m]),cs=mk.map(calc),saved=R(cs.reduce((a,c)=>a+c.saved,0)),year=yearGoal(),target=R(year*P.step/12),last=cs.at(-1);
const fin=block('Finances','charges',mk.length?eur(saved):'—','mis de côté',mk.length?goal(saved,target,`Objectif de la période : ${eur(target)}`)+stat('Revenus',eur(R(cs.reduce((a,c)=>a+c.inc,0))))+stat('Dépenses saisies',eur(sumV(P.months.flatMap(monthSpends))))+stat('Reste à répartir',eur(R(cs.reduce((a,c)=>a+c.inc-c.out,0))))+stat('Épargne totale',eur(R(Object.values(last.now).reduce((a,b)=>a+b,0)))):'<p class="muted">Pas de budget sur cette période.</p>');
/* culture */
const books=booksDone().filter(b=>inP(b.end)).length,films=filmsDone().filter(f=>inP(f.date)).length,learned=Object.entries(D.work.ml?.history||{}).filter(([k,e])=>e.done&&P.months.includes(k)).length,outs=D.work.outings.filter(o=>inP(o.d)).length,bg=T('books');
const cult=block('Culture','besoins',books,plur(books,'livre terminé','livres terminés'),(P.t==='a'?goal(books,bg,`Objectif : ${bg} livres`):bg?`<p class="muted">Objectif de l’année : ${bg} livres</p>`:'')+stat('Films vus',films)+stat('Sujets appris',learned)+stat('Sorties',outs));
const note=(k,l)=>`<h3>${l}</h3>${area(`journal.months.${P.a}.${k}`,l,2)}`;
const o=D.journal.ob,cap=P.t==='a'&&o?.done?[['Mot de l’année',val('word')],['Objectif principal',gd(val('goal'))],['Domaines',list('areas').join(', ')],['Me sentir',list('feel').map(gd).join(', ')]].filter(r=>r[1]).map(([x,y])=>stat(x,E(y))).join(''):'';
return`<div class="wide"><div class="seg">${[['m','Mois'],['t','Trimestre'],['a','Année']].map(([v,l])=>`<button class="${P.t===v?'on':''}" data-ui="bp" data-v="${v}" aria-pressed="${P.t===v}">${l}</button>`).join('')}</div><div class="row between"><button data-ui="ba" data-v="${addM(P.a,-P.step)}" aria-label="Période précédente">‹</button><b>${P.label}</b><button data-ui="ba" data-v="${addM(P.a,P.step)}" aria-label="Période suivante">›</button></div></div>`
+(cap?card('Mon cap',cap,'wide'):'')+(shown('beauty')?rout:'')+(shown('fitness')?sport:'')+(shown('finance')?fin:'')+(shown('culture')?cult:'')
+(P.t==='m'?card('En quelques mots',note('wins','Ma fierté')+note('q5','Ma priorité pour la suite'),'wide'):'')}
/* lecture : une seule question, l'objectif de l'année */
function readSetup(){const n=ui.rdN??(T('books')||12);return`<section class="card wide setup"><h2>Combien de livres veux-tu lire en 2027 ?</h2><p class="muted">Un repère, pas une obligation.</p><div class="row">${[3,6,12,18,24].map(v=>`<button class="chip ${n===v?'on':''}" data-act="rdPick" data-v="${v}" aria-pressed="${n===v}">${v}</button>`).join('')}</div><label class="li"><span class="grow">Un autre nombre</span><input type="number" min="1" max="500" inputmode="numeric" id="rd-n" class="money" data-rd value="${n}"></label><button class="go full-btn" data-act="rdDone">Valider</button><button class="ghost" data-act="rdLater">Plus tard</button></section>`}
const needRead=()=>ui.rd||(!T('books')&&!D.work.readingSetup&&!ui.rdSkip);
ACT.rdPick=d=>{ui.rdN=+d.v};
ACT.rdOpen=()=>{ui.rd=true;ui.rdN=null};
ACT.rdLater=()=>{ui.rd=false;ui.rdSkip=true};
ACT.rdDone=()=>{const v=Math.round(ui.rdN??(T('books')||12));if(!(v>0)){toast('Indique un nombre');return}(D.journal.targets??={}).books=v;save('journal');D.work.readingSetup=true;save('work');ui.rd=false;ui.rdN=null;toast('Objectif enregistré ✓')};
document.addEventListener('input',e=>{if(e.target.dataset?.rd!==undefined)ui.rdN=+e.target.value});
const cycle=(p,o)=>{const i=Math.max(0,o.indexOf(get(p)));return`<button class="cycle s${i?(i===o.length-1?2:1):0}" data-act="cycle" data-p="${p}" data-v="${o[(i+1)%o.length]}" title="Toucher pour changer">${o[i]}</button>`};
ACT.cycle=d=>set(d.p,d.v);
ACT.bookSt=d=>{const bp='work.books.'+d.i;set(bp+'.status',d.v);if(d.v==='Terminé'&&!get(bp+'.end'))set(bp+'.end',TODAY())};
const PAGES={
dashboard:{nav:'Accueil',get title(){return'Bonjour'+(firstName()?' '+firstName():'')},phrase:'',eyebrow:()=>fdate(TODAY(),{weekday:'long',day:'numeric',month:'long'}),view:()=>home()},
fitness:{nav:'Forme et santé',title:'Forme et santé',phrase:'Ton corps mérite de la patience et du soin.',view(){if(fitNeedSetup())return fitSetup();const f=ui.filter.fit||'Semaine';return`<div class="wide">${chips('fit',['Semaine','Repas','Progrès'],f).replace('class="row"','class="swipe tabs"')}</div>`+(f==='Repas'?fitMeals():f==='Progrès'?fitProgress():fitWeek())}},
beauty:{nav:'Routines',title:'Routines',phrase:'De petits gestes, réguliers.',view(){return routNeedSetup()?routSetup():routView()}},
finance:{nav:'Finance',title:'Finance',phrase:'Chaque euro a sa place.',view(){if(needSetup())return setupView();const f=ui.filter.fin||'Aperçu';return`<div class="wide">${chips('fin',['Aperçu','Mois','Épargne','Réglages'],f).replace('class="row"','class="swipe tabs"')}</div>`+(f==='Aperçu'?financeOverview():f==='Mois'?monthlyBudget():f==='Épargne'?savingsGoals()+annualBudget():budgetSettings())}},
career:{nav:'Carrière et projets',title:'Carrière et projets',phrase:'Une compétence à la fois.',pills:()=>D.work?[crG(CR_SIT.find(x=>x[0]===D.work.car?.sit)?.[1]||'Ma carrière'),`${D.work.wins.length} réussites`]:[],view:()=>careerView()},
culture:{nav:'Culture et savoirs',title:'Culture et savoirs',phrase:'Nourrir sa curiosité.',view(){const w=D.work,f=ui.filter.cul||'Livres',head=`<div class="wide">${chips('cul',['Livres','Cinéma','Séries',['Learning','Apprendre'],'Sorties'],f).replace('class="row"','class="swipe tabs" data-row="cul"')}</div>`;
if(f==='Livres')return needRead()?head+readSetup():head+card('Bibliothèque',goalLine(booksDone().length,'books','livre lu','livres lus')+'<p><button class="ghost" data-act="rdOpen">Modifier mon objectif</button></p>'+addForm('work.books',[['t','Titre'],['author','Auteur']])+`<div class="cards">${w.books.map((x,i)=>{const bp=`work.books.${i}`,n=+x.rating||0;return`<div class="tile book">${pic(bp+'.cover','Couverture')}<div class="film-h"><span><b>${E(x.t)}</b><br><span class="muted">${E(x.author)}</span></span>${del('work.books',x.id)}</div><div class="fst" role="group" aria-label="Statut">${['À lire','En cours','Terminé'].map(v=>`<button class="${x.status===v?'on':''}" data-act="bookSt" data-i="${i}" data-v="${v}" aria-pressed="${x.status===v}">${v}</button>`).join('')}</div>${x.status==='Terminé'?`<div class="rate" role="group" aria-label="Note">${[1,2,3,4,5].map(v=>`<button class="${v<=n?'on':''}" data-act="cycle" data-p="${bp}.rating" data-v="${n===v?'':v}" aria-label="${v} sur 5">★</button>`).join('')}</div>`:''}<details data-k="bk-${E(x.id)}"><summary>Dates et avis</summary><label class="li">Début ${inp(bp+'.start','date','Début')}</label><label class="li">Fin ${inp(bp+'.end','date','Fin')}</label>${area(bp+'.review','Mon avis',3)}</details></div>`}).join('')}</div>`,'wide');
if(f==='Séries')return head+(needTaste('serie')?tasteSetup('serie'):screenView('serie'));
if(f==='Cinéma')return head+(needTaste('film')?tasteSetup('film'):screenView('film'));
if(f==='Learning')return head+mlView();
return head+card('Expositions, musées et sorties',goalLine(w.outings.length,'outings','sortie faite','sorties faites')+w.outings.map(x=>`<div class="li"><span class="grow">${E(x.t)}<br><span class="muted">${fdate(x.d)} · ${E(x.type)}${x.note?' · '+E(x.note):''}</span></span>${del('work.outings',x.id)}</div>`).join('')+addForm('work.outings',[['t','Sortie'],['d','Date','date'],['type','Type','text',['Exposition','Musée','Spectacle','Autre']],['note','Impressions']]),'wide')}},
bilan:{nav:'Bilan',title:'Bilan',phrase:'Le chemin parcouru, en un coup d’œil.',view:()=>bilanView()},
recaps:{nav:'Mes récaps',title:'Mes récaps',phrase:'Ta semaine et ton mois, en un coup d’œil.',view:()=>recapView()},
reglages:{nav:'Réglages',title:'Réglages',phrase:'',view(){const c=gcal.cache();return'<div class="wide settings">'+card('Apparence',themeSeg())+card('Mes récaps',rcPicks())+card('Mes espaces','<p class="muted">Le menu n’affiche que ceux que tu gardes.</p>'+spaceList())+card('Onboarding','<p class="muted">Revois ou modifie tes réponses. Tes saisies sont conservées.</p><button class="go" data-act="redo">Modifier mes réponses</button>')
+card('Google Agenda',(c?`<p class="muted">Actualisé le ${new Date(c.at).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}.</p><div class="row"><button class="go" data-act="gcal">Actualiser</button><button data-act="gcaloff">Déconnecter</button></div>${calPicker()}`:'<p class="muted">Affiche tes événements Google, en lecture seule.</p><button class="go" data-act="gcal">Connecter Google Agenda</button>')+(gcal.msg?`<p>${E(gcal.msg)}</p>`:''))+card('Mes données',`<p class="muted">Enregistrées automatiquement et synchronisées entre tes appareils.</p><div class="row">${downloads?'<button class="go" data-act="export">Exporter une sauvegarde</button>':''}<label class="btn">Restaurer<input type="file" accept=".json" data-restore></label><button data-act="signout">Se déconnecter</button></div>${ui.restore?'<p>Remplacer toutes les données actuelles par ce fichier ?</p><div class="row"><button class="go" data-act="restore">Oui, remplacer</button><button data-act="cancel">Annuler</button></div>':''}`)+dangerCards()+'</div>'}}};
ACT.redo=()=>{if(!D.journal.ob?.paused){set('journal.onbStep',D.journal.ob?.done?1:0);obPrefill()}set('journal.onboarded',false);scrollTo(0,0)};
const PHASES=[['RESET','Installer les routines, reprendre le sport, organiser les finances et l’appartement.'],['TRANSFORMATION','Développer les compétences, progresser physiquement, enrichir son style et son quotidien.'],['BLOOM','Profiter de l’été, voyager, découvrir de nouvelles activités et consolider les habitudes.'],['FINAL GLOW UP','Faire le bilan, finaliser les objectifs et célébrer les réussites.']];
const stars=[['','Note'],['1','★'],['2','★★'],['3','★★★'],['4','★★★★'],['5','★★★★★']];
const link=u=>/^https:\/\//.test(u||'')?`<a href="${E(u)}" target="_blank" rel="noopener">Voir</a>`:'';
ACT.week=d=>{const k='habits.done.w'+weekOf(TODAY())+'.'+d.id;set(k,N(get(k))===+d.v?+d.v-1:+d.v)};
ACT.export=exportData;ACT.signout=signOut;ACT.cancel=()=>ui.restore=null;ACT.restore=async()=>{await photos.restore(ui.restore.photos||{});for(const n of DOCS){D[n]={...SEED[n](),...ui.restore[n]};save(n)}ui.restore=null;migrate();save('budget');render()};
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.pick!==undefined&&t.files[0])t.previousElementSibling.textContent='Affiche choisie ✓'});
document.addEventListener('submit',async e=>{const f=e.target,bf=f.dataset.beauty,film=f.dataset.film!==undefined;if(!bf&&!film)return;e.preventDefault();const o=Object.fromEntries(new FormData(f));
if(bf){const rec=readRec(new FormData(f),bf);if(!rec){toast('Choisis au moins un jour');return}const h={id:uid(),t:o.t,f:bf,tag:'beauty',...rec};if(bf==='d')h.slot=o.slot;set('habits.list',[...D.habits.list,h])}
else{const file=o.poster;let poster='';f.querySelector('button').disabled=true;if(file?.size&&assets){$('status').textContent='Envoi de l’affiche…';try{poster=await storeImage(file)}catch(err){$('status').textContent='Affiche non envoyée';}}set('work.films',[...D.work.films,{id:uid(),t:o.t,year:o.year,dir:o.dir,status:'À voir',rating:'',poster}])}
render()});
