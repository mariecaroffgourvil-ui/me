/* Accueil : résumé du jour, tuiles, routines à toucher, frise, ajout rapide. */
const firstName=()=>D.journal?.ob?.name||(user?.user_metadata?.given_name||user?.user_metadata?.full_name||'').trim().split(' ')[0];
const slotNow=()=>{const h=new Date().getHours();return h<12?'am':h<18?'day':'pm'};
const ring=(v,label)=>`<div class="ring" style="--v:${v}"><b>${label}</b></div>`;
/* jour affiché sur l'accueil : un jour passé choisi dans la frise, sinon aujourd'hui */
const viewDay=()=>tab==='dashboard'&&ui.day&&ui.day<TODAY()?ui.day:TODAY();
function weekStrip(){const t=TODAY(),ev=new Set(events().map(e=>e.d));const wo=Math.min(0,ui.wo||0);return`<div class="week">${weekDays(dayPlus(weekOf(t),7*wo)).map(d=>`<button class="${d===t?'on':''} ${d===ui.day?'sel':''} ${ev.has(d)?'has':''}" data-act="gotoDay" data-d="${d}" aria-label="${fdate(d,{weekday:'long',day:'numeric',month:'long'})}"><b>${+d.slice(8)}</b><span>${dt(d).toLocaleDateString('fr-FR',{weekday:'short'}).replace('.','')}</span><i></i></button>`).join('')}</div><div class="weeknav"><button class="ghost" data-act="weekShift" data-v="-1">‹ Semaine précédente</button>${wo?'<button class="ghost" data-act="weekShift" data-v="1">Semaine suivante ›</button>':''}</div>`}
ACT.weekShift=d=>{ui.wo=Math.min(0,(ui.wo||0)+Number(d.v));ui.day=null};
ACT.backToday=()=>{ui.day=null;ui.wo=0;setTimeout(()=>scrollTo(0,0))};
function rings(){const day=viewDay(),past=day<TODAY(),t=TODAY(),wk=weekOf(t),out=[];
const one=(cls,p,v,label,attr='')=>`<${attr?'button':'div'} class="rg ${cls}" ${attr} style="--v:${Math.min(100,p)}"><span class="rgc"><b>${v}</b></span><span>${label}</span></${attr?'button':'div'}>`;
if(shown('fitness')){const l=litres(t),g=T('water')||2,n=sessionGoal(),d=sessionsIn(wk);out.push(one('r2',pct(l,g),litre(l),'Eau · + 1 verre','data-act="drink" data-k="v" data-v="1"'),one('r3',pct(d,n),`${d}/${n}`,'Sport · noter','data-act="addSport"'))}
return out.length?`<div class="rings wide">${out.join('')}</div>`:''}
function pill(id,label,done,extra='',act='habit'){return`<button class="pillbox ${done?'done':''} ${ui.pop===id?'pop':''}" data-act="${act}" data-id="${id}" aria-pressed="${done}"><i></i><span>${E(label)}</span>${extra}</button>`}
function routine(flat){const day=viewDay(),past=day<TODAY(),edit=!past&&ui.edit==='1',list=listFor(day),tasks=tasksOn(day),[done,count]=spanCount(day);
const habit=h=>{const flex=h.f==='w'&&(h.auto||!h.days?.length),extra=h.f==='m'?'<small>Mois</small>':h.f==='w'&&flex?`<small>${weekCount(h,weekOf(day))}/${h.n}</small>`:'';const ok=habitDone(h,day),p=pill(h.id,h.t,ok,extra);if(ok||past)return p;
return`<div class="taskrow">${p}<button class="skip" data-act="skip" data-id="${h.id}" aria-label="Passer ${E(h.t)}">Passer</button>${h.f==='d'?'':`<button class="skip" data-act="postpone" data-id="${h.id}" aria-label="Reporter ${E(h.t)} à demain">Demain</button>`}</div>`};
const task=x=>`<div class="taskrow">${pill(x.id,x.t+(!past&&x.key<SPANS[x.span].key()&&!x.done?' · reportée':''),x.done,'<small>Tâche</small>','task')}${del('journal.tasks',x.id)}</div>`;
const all=[...list.map(x=>({g:x.f!=='d'&&!x.ob?3:x.slot==='am'?0:x.slot==='pm'?2:1,done:habitDone(x,day),html:habit(x)})),...tasks.map(x=>({task:true,g:x.span==='j'?1:3,done:x.done,html:task(x)}))];
/* accueil : la semaine et le mois sont mélangés aux choses du jour */
if(flat){all.forEach(x=>{if(x.g===3)x.g=1});all.sort((a,b)=>!!b.task-!!a.task)}
const open=all.filter(x=>!x.done),fait=all.filter(x=>x.done),box=a=>`<div class="pills-grid one">${a.map(x=>x.html).join('')}</div>`;
/* le moment de la journée est ouvert, les autres se déplient */
const now={am:0,day:1,pm:2}[slotNow()],cur=open.some(x=>x.g===now)?now:open[0]?.g;
const groups=['Matin','Dans la journée','Soir',past?'Cette semaine-là':'Cette semaine'].map((t,g)=>{const a=open.filter(x=>x.g===g);return!a.length?'':past||g===cur||(flat&&g<3)?`<h3>${t}</h3>${box(a)}`:`<details data-k="g${g}" class="grp"><summary><span>${t}</span><span>${a.length}</span></summary>${box(a)}</details>`}).join('')
+(fait.length?`<details data-k="fait" class="fait"><summary>Fait (${fait.length})</summary>${box(fait)}</details>`:'')||empty(past?'Rien de prévu ce jour-là.':'Rien pour aujourd’hui. Touche + pour ajouter.');
const off=past?[]:D.habits.list.filter(h=>skipped(h)||movedTo(h,dayPlus(TODAY(),1)));
const offBox=off.length?`<details data-k="passed" class="fait"><summary>Passées (${off.length})</summary>${off.map(h=>`<div class="li"><span class="grow">${E(h.t)}<br><span class="muted">${skipped(h)?'Passée':'Reportée à demain'}</span></span><button class="skip" data-act="unskip" data-id="${h.id}">Annuler</button></div>`).join('')}</details>`:'';
const editRow=h=>{const i=D.habits.list.indexOf(h),b=(k,v,t,on)=>`<button class="${on?'on':''}" data-act="rec" data-id="${h.id}" data-k="${k}" data-v="${v}" aria-pressed="${!!on}">${t}</button>`;
const pas=h.steps||+(h.t.match(/(\d[\d\s]*)pas\b/)?.[1]||'').replace(/\D/g,'');
return`<div class="hedit"><div class="li"><input class="grow" data-b="habits.list.${i}.t" id="${fid('h'+h.id)}" value="${E(h.t)}" aria-label="Habitude">${h.auto?'':del('habits.list',h.id)}</div>${pas?`<label class="row muted">Objectif de pas <input type="number" min="500" step="500" inputmode="numeric" data-steps="${h.id}" id="steps-${h.id}" value="${pas}"></label>`:''}${h.auto?'':sel(`habits.list.${i}.cat`,[['','Sans catégorie'],...habTypes()],'Catégorie')}${h.auto?'<p class="muted">Suit tes séances de sport.</p>':`<div class="opts">${[['d','Chaque jour'],['w','Semaine'],['m','Mois']].map(([v,t])=>b('f',v,t,h.f===v)).join('')}</div>${h.f==='w'?`<div class="opts">${DAYS.map((t,n)=>b('day',n,t,h.days?.includes(n))).join('')}</div>`:h.f==='m'?`<div class="opts">${[1,2,3,4].map(n=>b('wk',n,'Sem. '+n,(h.wk||1)===n)).join('')}</div>`:''}`}</div>`};
return`<section class="card wide"><div class="row between"><h2>${past?'Routines du '+fdate(day,{weekday:'long',day:'numeric'}):'Mes routines'}</h2><span class="muted">${done} / ${count}</span></div>
${edit?`<div>${D.habits.list.map(editRow).join('')}</div>`:groups+offBox}
${edit?(ui.lib?libList(()=>false,'libadd'):'')+`<p><button class="ghost" data-ui="lib" data-v="${ui.lib?'':'1'}">${ui.lib?'Fermer la bibliothèque':'Bibliothèque d’habitudes'}</button></p>`:''}<p>${past?'<button class="go full-btn" data-act="backToday">Revenir à aujourd’hui</button>':`<button class="ghost" data-ui="edit" data-v="${edit?'':'1'}">${edit?'Terminé':'Modifier les habitudes'}</button>`}</p></section>`}
ACT.libadd=d=>{const x=libItem(d.v);makeHabit(d.v,x.f,x.cat,d.v===STEPHAB?{steps:8000}:{});save('habits');toast('Habitude ajoutée')};
document.addEventListener('change',e=>{const t=e.target,id=t.dataset.steps,v=+t.value;if(t.dataset.b?.endsWith('.cat')){const h=get(t.dataset.b.slice(0,-4));h.tag=h.cat==='Beauté'?'beauty':'';save('habits')}if(!id||!(v>0))return;const h=D.habits.list.find(x=>x.id===id);if(!h)return;h.steps=v;h.t=/\d[\d\s]*pas\b/.test(h.t)?h.t.replace(/\d[\d\s]*pas\b/,Math.round(v).toLocaleString('fr-FR')+' pas'):stepsName(v);save('habits');later()});
const dayPlus=(d,n)=>{const x=dt(d);x.setDate(x.getDate()+n);return iso(x)};
const byTime=d=>events().filter(e=>e.d===d).sort((a,b)=>(a.time||'').localeCompare(b.time||''));
function todayCard(){const t=TODAY(),next=byTime(dayPlus(t,1));
return card('Aujourd’hui',evList(byTime(t),false)+`<h3>Demain</h3>${next.slice(0,3).map(e=>`<div class="li mini"><span class="muted">${e.time||'Journée'}</span><span class="grow">${evColor(e)?calDot(evColor(e)):''}${E(e.t)}</span></div>`).join('')||empty('Rien de prévu.')}${next.length>3?`<p class="muted">+ ${next.length-3} autre(s)</p>`:''}<details data-k="avenir"><summary>Événements à venir</summary>${evList(upcoming(null,15),true)}</details>${gcal.cache()?'':'<p><button class="ghost" data-act="gcal">Connecter Google Agenda</button></p>'}`,'wide')}
/* prochains prélèvements : abonnements (jour du mois) et mensualités */
const onDay=(k,day)=>k+'-'+String(Math.min(N(day),monthDays(k).length)).padStart(2,'0');
function payments(t=TODAY(),end=weekDays(weekOf(t))[6]){const out=[],m=t.slice(0,7);
for(const s of D.budget.subs)if(s.day&&!s.to)for(const k of[m,addM(m,1)]){const d=onDay(k,s.day);if(d>=t&&d<=end){out.push({d,t:s.t,v:subV(s,k),info:'Abonnement',k:'sub',id:s.id});break}}
const B=D.budget;for(const c of B.cats)if(c.day&&c.type==='Charges'&&!c.archived)for(const k of[m,addM(m,1)]){const d=onDay(k,c.day),v=N((B.months[k]||B.months[curBudget()])?.amt?.[c.id]);if(v&&d>=t&&d<=end){out.push({d,t:c.name,v,info:'Charge',k:'charge',id:c.id});break}}
for(const p of B.plans)if(p.annual&&!p.to)for(const y of[+t.slice(0,4),+t.slice(0,4)+1]){const d=y+p.due.slice(4);if(d>=p.due&&d>=t&&d<=end){out.push({d,t:p.t,v:N(p.total),info:'Dépense annuelle',k:'annual',id:p.id});break}}
for(const p of B.plans)if(p.day&&!p.annual)planMonths(p).forEach((k,i)=>{const d=onDay(k,p.day);if(d>=t&&d<=end)out.push({d,t:p.t,v:planPart(p,i),info:`Échéance ${i+1}/${p.n}`,k:'plan',id:p.id})});
return out.sort((a,b)=>a.d.localeCompare(b.d))}
function payCard(){const list=payments(),missing=[...D.budget.subs.filter(x=>!x.to),...D.budget.plans.filter(x=>!x.annual&&planMonths(x).length)].filter(x=>!x.day).length;
return card('Paiements de la semaine',(list.map(x=>`<div class="tl"><div class="when">${fdate(x.d)}</div><div class="what">${E(x.t)}<br><span class="muted">${x.info}</span></div><b class="amt">${eur(x.v)}</b></div>`).join('')||empty('Rien d’ici dimanche.'))+(missing?`<p><button class="ghost" data-act="payDates">Ajouter ${missing} date(s) de prélèvement</button></p>`:''),'wide')}
ACT.payDates=()=>{location.hash='finance';setTimeout(()=>{ui.filter.fin='Réglages';ui.fs='pay';ui.fp='sub';ui.fe='';render()})};
ACT.addSport=()=>{ui.quick=true;ui.qk='sport';ui.more=false};
/* préparer ma semaine : le dimanche, la semaine qui vient ; sinon la semaine en cours */
const prepWeek=()=>{const t=TODAY();return dow(t)===6?dayPlus(t,1):weekOf(t)};
const DAYFULL=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'];
function prepView(){const wk=prepWeek(),mw=mealWk(),mp=`life.mealWeeks.${mw}`,last=dayPlus(wk,-7),[a,b]=weekScore(last),n=sessionGoal(),next=addM(TODAY().slice(0,7),1),tasks=D.journal.tasks.filter(x=>x.span==='s'&&x.key===wk);
return`<div class="wide row between"><button class="ghost" data-act="prepClose">‹ Accueil</button><h2>Ma semaine du ${fdate(wk)}</h2></div>`
+card('Le bilan de la semaine du '+fdate(last),`<div class="row between"><span>Routines tenues</span><b>${pct(a,b)} %</b></div>${bar(pct(a,b))}<div class="row between"><span>Séances de sport</span><b>${sessionsIn(last)} / ${n}</b></div>`,'wide')
+(!shown('fitness')?'':card('Mes séances',spPlanner(wk),'wide')
+card('Mes menus',mealPick(mw)+DAYFULL.map((d,i)=>`<div class="prepday"><b>${d}</b>${inp(`${mp}.${i}.m`,'text',d+' matin','','Petit-déjeuner')}${inp(`${mp}.${i}.l`,'text',d+' midi','','Déjeuner')}${inp(`${mp}.${i}.d`,'text',d+' soir','','Dîner')}</div>`).join('')+'<button class="ghost full-btn" data-act="seeShop">Voir ma liste de courses</button>','wide'))
+card('Mes priorités',tasks.map(x=>`<div class="li"><span class="grow">${E(x.t)}</span>${del('journal.tasks',x.id)}</div>`).join('')+'<form class="row" data-prep><input name="t" id="prep-t" class="grow" placeholder="Une chose à faire cette semaine-là" required><button class="go">Ajouter</button></form>','wide')
+(+TODAY().slice(8)>=25&&!D.budget.months[next]?card('Fin de mois',`<p>Le budget de ${mName(next)} n’est pas encore prêt.</p><button class="ghost" data-act="prepBudget">Le préparer</button>`,'wide'):'')
+'<div class="wide center"><button class="go full-btn" data-act="prepDone">Ma semaine est prête</button></div>'}
ACT.prep=()=>{ui.prep=true;ui.rc=null;ui.mw=null;setTimeout(()=>scrollTo(0,0))};
ACT.prepClose=()=>{ui.prep=false;setTimeout(()=>scrollTo(0,0))};
ACT.prepDone=()=>{ui.prep=false;set('journal.prep',prepWeek());toast('Belle semaine ✓');setTimeout(()=>scrollTo(0,0))};
ACT.prepBudget=()=>{ui.prep=false;location.hash='finance';setTimeout(()=>{ui.filter.fin='Mois';ui.mopen=false;render()})};
addEventListener('hashchange',()=>ui.prep=false);
document.addEventListener('submit',e=>{const f=e.target;if(f.dataset.prep===undefined)return;e.preventDefault();set('journal.tasks',[...D.journal.tasks,{id:uid(),t:new FormData(f).get('t'),span:'s',key:prepWeek(),done:false}]);f.reset();render()});
/* blocs de l'accueil : un seul ouvert, choisi selon l'heure tant qu'on n'a rien touché */
const hNow=()=>{const h=new Date().getHours();return h<11?'r':h<14?'m':h<19?'a':'r'};
function hblock(id,label,big,sub,body){const open=ui.hopen===id;
return`<section class="hblock h-${id} wide"><button class="hhead" data-ui="hopen" data-v="${open?'':id}" aria-expanded="${open}"><span class="heye">${label}</span><span class="hbig">${big}</span><span class="hsub">${sub}</span></button>${open?`<div class="hbody">${body}</div>`:''}</section>`}
function hRoutine(){const day=viewDay(),[a,b]=spanCount(day);return`<section class="hblock h-r wide"><div class="hhead row between"><span class="heye">${day<TODAY()?'Mes habitudes du '+fdate(day,{weekday:'long',day:'numeric'}):'Mes habitudes du jour'}</span><b>${a}/${b}</b></div><div class="hbody">${routine(true)}</div></section>`}
/* accueil : les cartes de la maquette */
const progTitle=p=>p?p.name:'Repos';
/* « Aujourd’hui » : jour, semaine et mois mélangés, à cocher sur place */
const TD_MAX=6;
function hRoutineCard(){const day=viewDay(),past=day<TODAY(),[a,b]=spanCount(day);
const when={am:'Matin',day:'Dans la journée',pm:'Soir'},ORD={am:0,day:1,pm:2};
const habits=listFor(day).map(h=>{const flex=h.f==='w'&&(h.auto||!h.days?.length);return{id:h.id,t:h.t,act:'habit',done:habitDone(h,day),tag:h.f==='m'?'Mois':flex?`${weekCount(h,weekOf(day))}/${h.n}`:when[h.slot||'day'],o:h.f==='d'||h.ob||!(flex||h.f==='m')?ORD[h.slot||'day']:h.f==='w'?3:4,h}});
const tasks=tasksOn(day).map(x=>({id:x.id,t:x.t+(!past&&x.key<SPANS[x.span].key()&&!x.done?' · reportée':''),act:'task',done:x.done,tag:x.span==='j'?'Tâche':x.span==='s'?'Semaine':'Mois'}));
const open=[...tasks,...habits.sort((x,y)=>x.o-y.o)].filter(x=>!x.done),done=[...tasks,...habits].filter(x=>x.done),all=!!ui.tdall;
const row=x=>{const more=!past&&!x.done,on=ui.tdm===x.id;
return`<div class="tdrow ${x.done?'done':''}"><button class="tdmain" data-act="${x.act}" data-id="${x.id}" aria-pressed="${!!x.done}"><i class="tdbox" aria-hidden="true">${x.done?'✓':''}</i><span class="tdt">${E(x.t)}</span><small>${x.tag}</small></button>${more?`<button class="tdmore" data-ui="tdm" data-v="${on?'':x.id}" aria-expanded="${on}" aria-label="Options pour ${E(x.t)}">⋯</button>`:''}</div>`+(more&&on?`<div class="tdacts">${x.act==='task'?del('journal.tasks',x.id):`<button class="skip" data-act="skip" data-id="${x.id}">Passer</button>${x.h.f==='d'?'':`<button class="skip" data-act="postpone" data-id="${x.id}">Demain</button>`}`}</div>`:'')};
const list=all?[...open,...done]:open.slice(0,TD_MAX),hidden=open.length+done.length-list.length;
return`<section class="hcard hc-rout wide"><div class="row between tdhead"><b>${past?'Le '+fdate(day,{weekday:'long',day:'numeric'}):'Aujourd’hui'}</b><span>${a} sur ${b}</span></div>${bar(pct(a,b))}
${list.map(row).join('')||`<p class="muted">${b?'Tout est fait ✓':past?'Rien de prévu ce jour-là.':'Rien pour aujourd’hui. Touche + pour ajouter.'}</p>`}
${hidden||all?`<button class="tdall" data-ui="tdall" data-v="${all?'':'1'}" aria-expanded="${all}">${all?'Réduire la liste':`Voir tout (${hidden} de plus)`}</button>`:''}
${all?'<button class="tdall" data-act="goPage" data-v="beauty">Gérer mes routines ›</button>':''}${past?'<button class="go full-btn" data-act="backToday">Revenir à aujourd’hui</button>':''}</section>`}
function hTiles(){const t=TODAY(),wk=weekOf(t),i=(dt(t).getDay()+6)%7,fit=shown('fitness');if(!fit)return'';
const l=litres(t),g=T('water')||2,p=progAt(wk).find(x=>dayOf(x,wk)===DAYFULL[i]),m=mealsOf(wk)[i]||{},hr=new Date().getHours(),k=hr<10?'m':hr<14?'l':'d',v=m[k],r=slotRecipe(m,k);
return`<div class="htiles wide"><button class="htile water" data-act="drink" data-k="v" data-v="1"><span class="hnum">${litre(l)}</span><span class="hlab">Eau · + 1 verre</span>${bar(pct(l,g))}</button>
<div class="htile sport"><button class="hmain" data-act="addSport" aria-label="Noter une séance"><span class="hlab">Séance du jour</span><span class="hbig2">${E(progTitle(p))}</span>${p?.dur?`<span class="hdur">${p.dur} min</span>`:''}</button><button class="hmore" data-act="seeSport">Voir plus</button></div>
<button class="htile hmeal" data-act="${r?'homeRecipe':'seeMeals'}" ${r?`data-id="${r.id}"`:''}><span class="hlab">${{m:'Ce matin',l:'Ce midi',d:'Ce soir'}[k]}</span><span class="hname">${E(v||'À prévoir')}</span>${r?'<span class="hlink">Voir la recette →</span>':''}</button></div>`}
ACT.homeRecipe=d=>{ui.mw=weekOf(TODAY());ui.hzSkip=true;ui.filter.fit='Repas';addEventListener('hashchange',()=>{ui.rc={...rc0(),direct:true,view:d.id};render();top0()},{once:true});location.hash='food'};
/* « Apprendre » : le quiz à rejouer, sinon la leçon du jour. La lecture ou la série en cours tient sur une petite ligne. */
function forYou(){const read=readMap();
const due=Object.entries(read).filter(([k,r])=>r.quiz&&QUIZ[k]&&r.quiz<=dayPlus(TODAY(),-30)&&lessonOf(k)).sort((a,b)=>a[1].quiz.localeCompare(b[1].quiz))[0];
if(due){const x=lessonOf(due[0]);return{k:'quiz',id:due[0],th:x.th,tag:'à rejouer',t:x.x.title.split(' : ')[0],sub:'3 questions, un mois après ta lecture',btn:'Rejouer le quiz'}}
const mine=mlCfg().topics||[],all=lessonsAll().filter(l=>!read[l.key]),pool=all.filter(l=>mine.includes(l.th)),list=pool.length?pool:all,l=list[dt(TODAY()).getDate()%(list.length||1)];
return l?{k:'lesson',id:l.key,th:l.th,tag:'leçon du jour',t:l.x.title,sub:SHORT[l.th]+' · 5 min · quiz',btn:'Lire'}:null}
function nowLine(){const book=D.work.books.find(b=>b.status==='En cours');if(book)return{k:'book',tag:'Ta lecture',t:book.t};
const serie=myItems('serie').find(x=>x.st==='now');return serie?{k:'serie',tag:'Ta série',t:serie.t}:null}
function hForYou(){if(!shown('culture'))return'';const x=forYou(),n=nowLine();if(!x&&!n)return'';
return`<section class="hcard hfor wide">${x?`<div class="hfrow"><span class="hficon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor">${THEME_ICONS[x.th]||''}</svg></span><span class="hftxt"><small>Apprendre · ${x.tag}</small><b>${E(x.t)}</b><small>${E(x.sub)}</small></span></div><button class="hfgo" data-act="forGo" data-k="${x.k}" data-v="${E(x.id||'')}">${x.btn}</button>`:''}${n?`<button class="hfline ${x?'':'alone'}" data-act="forGo" data-k="${n.k}"><span>${n.tag}</span><b>${E(n.t)}</b><i aria-hidden="true">›</i></button>`:''}</section>`}
ACT.forGo=d=>{const k=d.k;ui.quiz=null;ui.lesson=null;ui.book=null;ui.pick=null;
ui.filter.cul={quiz:'Learning',lesson:'Learning',book:'Livres',serie:'Séries'}[k];
if(k==='quiz')ACT.quizStart(d);if(k==='lesson')ACT.lessonOpen(d);if(k==='book')ui.filter.bk='mine';if(k==='serie')ui.filter.ser='mine';
location.hash='culture';top0()};
/* un paiement n'apparaît que s'il arrive dans les 3 jours */
function hPay(){if(!shown('finance'))return'';const list=payments(TODAY(),dayPlus(TODAY(),3)),x=list[0];if(!x)return'';
const n=Math.round((dt(x.d)-dt(TODAY()))/864e5),when=n<=0?'aujourd’hui':n===1?'demain':'dans '+n+' jours';
return`<button class="hcard hpay wide" data-act="seeMoney"><span>${E(x.t)} · ${when}${list.length>1?` (+${list.length-1})`:''}</span><b>${eur(x.v)}</b></button>`}
ACT.seeSport=()=>{ui.hzSkip=true;ui.filter.fit='Séances';location.hash='fitness'};
function hRdv(){const day=ui.day||TODAY(),today=day===TODAY(),list=byTime(day),h=new Date().toTimeString().slice(0,5),open=ui.rdv==='1';
const next=today?list.find(e=>!e.time||e.time>=h):list[0];
const row=(e,dim)=>`<div class="rdv ${dim?'dim':''} ${evColor(e)?'ev':''}" ${evColor(e)?`style="--ev:${evColor(e)}"`:''}><span class="grow"><b>${E(e.t)}</b><small>${E(e.place||e.type||(e.g?'Google Agenda':'Événement'))}</small></span><strong>${E(e.time||'Journée')}</strong></div>`;
const none=t=>`<div class="rdv"><span class="grow"><b>${t}</b></span></div>`;
const tom=today?byTime(dayPlus(day,1)):[];
const body=open?(list.map(e=>row(e)).join('')||none('Rien de prévu'))+(today?`<div class="rlab">Demain</div>`+(tom.map(e=>row(e,true)).join('')||none('Rien de prévu')):''):next?row(next):today&&tom.length?'<div class="rlab">Demain</div>'+row(tom[0]):none(list.length?'Plus rien à venir':'Rien de prévu');
/* rien à montrer : une seule ligne, la carte se déplie au toucher */
if(!open&&!list.length&&!tom.length)return`<section class="hcard hc-rdv wide lite"><span class="rlab">Rendez-vous</span><span class="rnone">Rien de prévu</span><button class="radd" data-act="addEvent">+ Ajouter</button></section>`;
return`<section class="hcard hc-rdv wide"><div class="rlab">${today?'Rendez-vous':'Rendez-vous du '+fdate(day,{weekday:'long',day:'numeric',month:'long'})}</div>${body}<div class="rfoot">${gcal.cache()?'':'<button class="rmore ghosty" data-act="gcal">Connecter Google Agenda</button>'}<button class="rmore" data-ui="rdv" data-v="${open?'':'1'}" aria-expanded="${open}">${open?'Voir moins':'Voir plus'}</button></div></section>`}
function hBottom(){const k=TODAY().slice(0,7),s=spendState(k),fin=shown('finance'),fit=shown('fitness'),todo=fit?shopTodo().length:0;if(!fin&&!fit)return'';
return`<div class="hpair wide">${fin?`<button class="htile money" data-act="seeMoney"><span class="hlab">${!s.budget?'Dépensé':s.rest<0?'Au-dessus du prévu':'Reste à dépenser'}</span><span class="hbig3 ${s.budget&&s.rest<0?'spover':''}">${Math.round(Math.abs(s.budget?s.rest:s.spent)).toLocaleString('fr-FR')} €</span><span class="hlab">en ${mName(k,{month:'long'})}</span></button>`:''}${fit?`<button class="htile shop" data-act="seeShop"><span class="hname">Ma liste<br>de course</span>${todo?`<span class="hlab">${todo} article${todo>1?'s':''}</span>`:''}</button>`:''}</div>`}
ACT.seeMoney=()=>{location.hash='finance'};
document.addEventListener('click',e=>{if(e.target.closest('.hc-rdv')&&!e.target.closest('button')){ui.rdv=ui.rdv==='1'?'':'1';render()}});
function home(){if(ui.prep)return prepView();const we=dow(TODAY())>=5&&D.journal.prep!==prepWeek();
return`<div class="col">${rcHomeCard()}${D.journal.ob?.paused?card('','<div class="row between"><span>Ton onboarding n’est pas terminé.</span><button class="go" data-act="redo">Reprendre</button></div>','wide'):''}${weekStrip()}${hRdv()}${shown('beauty')?hRoutineCard():''}${hTiles()}</div><div class="col">${hForYou()}${hBottom()}${hPay()}${we?'<button class="hprep full-btn wide" data-act="prep">Préparer ma semaine</button>':''}</div>`}
ACT.gotoDay=d=>{ui.day=ui.day===d.d?null:d.d;if(ui.day&&ui.day<TODAY())ui.hopen='r'};
ACT.habit=d=>{const h=D.habits.list.find(x=>x.id===d.id),t=viewDay();if(!h)return;if(h.auto==='sport'){location.hash='fitness';return}ui.pop=h.id;setTimeout(()=>ui.pop='',500);
if(h.f==='w'&&!h.days?.length){const k='habits.done.w'+weekOf(t)+'.'+h.id,c=N(get(k));set(k,c>=N(h.n)?0:c+1);return}
if(h.f==='m'){const k='habits.done.m'+t.slice(0,7)+'.'+h.id,on=!get(k);set(k,on&&t);if(on)toast('Fait pour ce mois ✓');return}
const k=`habits.done.${t}.${h.id}`;set(k,!get(k))};
const mark=(field,d,id)=>{((D.habits[field]??={})[d]??={})[id]=1;save('habits')};
ACT.skip=d=>{const h=D.habits.list.find(x=>x.id===d.id);mark('skip',skipKey(h,TODAY()),h.id);toast(h.f==='m'?'Passée pour ce mois-ci':h.f==='w'&&(h.auto||!h.days?.length)?'Passée pour cette semaine':'Passée pour aujourd’hui')};
ACT.postpone=d=>{mark('later',dayPlus(TODAY(),1),d.id);toast('Reportée à demain')};
ACT.unskip=d=>{const h=D.habits.list.find(x=>x.id===d.id);delete D.habits.skip?.[skipKey(h,TODAY())]?.[h.id];delete D.habits.later?.[dayPlus(TODAY(),1)]?.[h.id];save('habits');toast('Routine remise dans ta liste')};
ACT.seeShop=()=>{ui.mw=null;ui.rc=null;ui.hzSkip=true;ui.filter.fit='Courses';location.hash='food'};
ACT.seeMeals=()=>{ui.rc=null;ui.mw=weekOf(TODAY());ui.hzSkip=true;ui.filter.fit='Repas';location.hash='food'};
ACT.hday=d=>{const k=`habits.done.${d.d}.${d.id}`;set(k,!get(k))};
ACT.rec=d=>{const i=D.habits.list.findIndex(x=>x.id===d.id),h={...D.habits.list[i]},v=+d.v;
if(d.k==='f'){h.f=d.v;if(d.v==='d')h.slot=h.slot||'day';if(d.v==='w')h.n=h.days?.length||1;if(d.v==='m')h.wk=h.wk||1}
else if(d.k==='day'){const a=h.days||[];h.days=a.includes(v)?a.filter(x=>x!==v):[...a,v].sort();h.n=h.days.length||1}else h.wk=v;set(`habits.list.${i}`,h)};
ACT.task=d=>{const i=D.journal.tasks.findIndex(x=>x.id===d.id),x=D.journal.tasks[i];ui.pop=x.id;setTimeout(()=>ui.pop='',500);set(`journal.tasks.${i}`,{...x,done:!x.done,doneKey:!x.done?SPANS[x.span].key():''})};
/* ajout rapide */
const QUICK={spend:'Dépense',meal:'Repas',task:'Tâche',event:'Rendez-vous',sport:'Séance',habit:'Habitude',weight:'Poids'};
const qSvg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const QICON={spend:'M3 7h18v11H3zM3 11h18',meal:'M7 3v7a2 2 0 0 0 4 0V3M9 12v9M18 3c-2 2-3 5-3 8h3v10',task:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12l3 3 5-6',event:'M4 5h16v15H4zM4 10h16M8 3v4M16 3v4',sport:'M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12',habit:'M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2M20 4v5h-5M4 20v-5h5',weight:'M4 4h16v16H4zM8.5 9a5 5 0 0 1 7 0M12 11l1.5-2',water:'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z'};
const QSUB={spend:'Montant et catégorie',meal:'Prévoir mes repas',task:'À faire',event:'Date et heure',sport:'Noter mon sport',habit:'Une nouvelle'};
const qOk=k=>shown({sport:'fitness',meal:'fitness',water:'fitness',weight:'fitness',habit:'beauty',spend:'finance'}[k]||'')&&!(k==='meal'&&D.life.cfg?.meals===false)&&!(k==='weight'&&D.life.cfg?.weight===false);
const qHead=t=>`<div class="row between qhead">${t}<button class="x" data-act="quick" aria-label="Fermer">✕</button></div>`;
const qPick=(label,name,list,cur)=>list.length?`<fieldset class="qpick"><legend>${label}</legend><div class="opts">${list.map(([v,t])=>opt('radio',name,v,t,v===cur)).join('')}</div></fieldset>`:'';
function quickSheet(){let k=ui.qk||'';if(!QUICK[k]||!qOk(k))k='';
if(!k)return qHead('<h2>Ajouter</h2>')+(qOk('water')?`<button class="qwater" data-act="qWater" data-k="v" data-v="1">${qSvg(QICON.water)}<span>Un verre d’eau</span><b>+ 1</b></button>`:'')
+`<div class="qgrid">${Object.keys(QUICK).filter(v=>v!=='weight'&&qOk(v)).map(v=>`<button class="qtile" ${v==='meal'?'data-act="qMeals"':`data-ui="qk" data-v="${v}"`}>${qSvg(QICON[v])}<b>${QUICK[v]}</b><small>${QSUB[v]}</small></button>`).join('')}${qOk('weight')?`<button class="qtile slim" data-ui="qk" data-v="weight">${qSvg(QICON.weight)}<b>Poids</b></button>`:''}</div>`;
const date=`<label class="dated"><span>Date</span><input type="date" name="d" value="${TODAY()}" required></label>`,cats=[...dailyCats().map(c=>[c.id,E(c.name)]),['','Autre']],acc=accs().map(a=>[E(a),E(a)]);
const fields={spend:()=>`<input name="v" id="q-t" class="qamount" type="number" step="0.01" min="0.01" inputmode="decimal" placeholder="Montant €" aria-label="Montant" required><input name="t" id="q-l" placeholder="Libellé" aria-label="Libellé" required>${qPick('Catégorie','cat',cats,cats.some(c=>c[0]===ui.qcat&&ui.qcat)?ui.qcat:cats[0][0])}${qPick('Compte','a',acc,acc[0]?.[0])}${date}`,
task:()=>`<input name="t" id="q-t" placeholder="Qu’as-tu à faire ?" aria-label="Tâche" required>${qPick('Pour quand','span',[['j','Aujourd’hui'],['s','Cette semaine'],['m','Ce mois-ci']],'j')}`,
habit:()=>`<input name="t" id="q-t" placeholder="Nouvelle habitude" aria-label="Habitude" required><div class="opts" role="radiogroup" aria-label="Récurrence">${[['d','Chaque jour'],['w','Chaque semaine'],['m','Chaque mois']].map(([v,t])=>opt('radio','f',v,t,v===(ui.hf||'d'))).join('')}</div>${dayOpts2('only-w')}${wkOpts('only-m')}<select name="cat" aria-label="Catégorie"><option value="">Sans catégorie</option>${habTypes().map(c=>`<option>${c}</option>`).join('')}</select>`,
event:()=>`<input name="t" id="q-t" placeholder="Titre" aria-label="Titre" required>${date}<label class="dated"><span>Heure (facultatif)</span><input type="time" name="time"></label>`,
sport:()=>{const done=D.life.sessions[weekOf(TODAY())]||{};return`<div class="choices" role="radiogroup" aria-label="Séance">${progAt(weekOf(TODAY())).map((p,i)=>`<label><input type="radio" name="s" value="${p.id}" ${i===0?'checked':''}><span><b>${E(p.name)}</b><small>${E(p.day)}${done[p.id]?' · fait cette semaine':''}</small></span></label>`).join('')}<label><input type="radio" name="s" value=""><span><b>Autre</b><small>hors programme</small></span></label></div>${date}<input name="dur" type="number" inputmode="numeric" min="0" placeholder="Durée en minutes" aria-label="Durée en minutes"><input name="feel" placeholder="Exercices, sensations (facultatif)" aria-label="Notes">`},
weight:()=>`<input name="kg" id="q-t" type="number" step="0.1" inputmode="decimal" placeholder="Poids en kg" aria-label="Poids" required>${date}`}[k];
return qHead(`<button class="qback" data-ui="qk" data-v="" aria-label="Retour aux choix">‹ ${QUICK[k]}</button>`)+`<form data-quick="${k}" class="quickform">${k==='habit'?suggestions()+'<p class="muted">Ou crée la tienne :</p>':''}${fields()}<button class="go">Ajouter</button></form>`}
ACT.qWater=d=>{ACT.drink(d);ui.quick=false;toast('+ 1 verre ✓')};
ACT.qMeals=()=>{ui.quick=false;ACT.seeMeals()};
const suggestions=()=>FREQ.map(([f])=>`<div class="sug sug-${f}"><p class="muted">Suggestions · un geste pour ajouter</p><div class="opts">${LIB[f].filter(x=>!inHabits(x[0])).map(([name,cat])=>`<button type="button" data-act="libadd" data-v="${E(name)}">+ ${E(name)} <small>${cat}</small></button>`).join('')||'<span class="muted">Tu les as toutes ajoutées.</span>'}</div></div>`).join('');
document.addEventListener('change',e=>{if(e.target.name==='f'&&e.target.closest('[data-quick=habit]'))ui.hf=e.target.value});
ACT.quick=()=>{ui.quick=!ui.quick;ui.qk='';ui.qcat='';ui.more=false};
ACT.addEvent=()=>{ui.quick=true;ui.qk='event';ui.qcat='';ui.more=false};
let toastTimer;
const toast=t=>{const e=$('toast');e.textContent=t;e.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.classList.remove('show'),1800)};
document.addEventListener('submit',e=>{const f=e.target,k=f.dataset.quick;if(!k)return;e.preventDefault();const o=Object.fromEntries(new FormData(f));
if(k==='spend')set('budget.spends',[...spends(),{id:uid(),t:o.t.trim(),v:N(o.v),cat:o.cat,a:o.a,d:o.d}]);
if(k==='task')set('journal.tasks',[...D.journal.tasks,{id:uid(),t:o.t,span:o.span,key:SPANS[o.span].key(),done:false}]);
if(k==='habit'){const fd=new FormData(f),rec=readRec(fd,o.f);if(!rec){toast('Choisis au moins un jour');return}set('habits.list',[...D.habits.list,{id:uid(),t:o.t,f:o.f,cat:o.cat,...(o.cat==='Beauté'?{tag:'beauty'}:{}),...(o.f==='d'?{slot:'day'}:rec)}])}
if(k==='event')set('journal.events',[...D.journal.events,{id:uid(),t:o.t,d:o.d,...(o.time?{time:o.time}:{}),type:'Événement'}]);
if(k==='sport'){const pr=D.life.program.find(x=>x.id===o.s);if(pr)set(`life.sessions.${weekOf(o.d)}.${pr.id}`,true);set('life.log',[...D.life.log,{id:uid(),d:o.d,s:pr?pr.day+' · '+pr.name:'Autre',ex:'',dur:N(o.dur),feel:o.feel}])}
if(k==='weight')set('life.weights',[...D.life.weights,{id:uid(),d:o.d,kg:N(o.kg)}]);
ui.quick=false;document.activeElement?.blur();render();toast('Ajouté ✓')});

/* « Annuler » après un geste : on garde une copie de ce qui change, quelques secondes */
addEventListener('DOMContentLoaded',()=>{let busy=false,timer,back=null;
const bar_=document.createElement('div');bar_.id='undo';bar_.hidden=true;bar_.setAttribute('role','status');bar_.innerHTML='<span></span><button type="button">Annuler</button>';document.body.append(bar_);
const hide=()=>{bar_.hidden=true;back=null};
bar_.querySelector('button').addEventListener('click',()=>{if(!back)return;for(const[n,v]of back){D[n]=JSON.parse(v);save(n)}hide();render()});
addEventListener('hashchange',hide);
const wrap=(name,label)=>{const f=ACT[name];if(!f)return;ACT[name]=d=>{if(busy)return f(d);busy=true;const snap=['habits','journal','life'].filter(n=>D[n]).map(n=>[n,JSON.stringify(D[n])]);
try{f(d)}finally{busy=false}
const changed=snap.filter(([n,v])=>JSON.stringify(D[n])!==v);if(!changed.length)return;
back=changed;bar_.querySelector('span').textContent=label(d);$('toast').classList.remove('show');bar_.hidden=false;clearTimeout(timer);timer=setTimeout(hide,5000)}};
const tick=(d,w)=>{const x=d.id&&D.journal.tasks.find(t=>t.id===d.id);if(w==='Tâche')return x?.done?'Tâche cochée':'Tâche décochée';const h=D.habits.list.find(h=>h.id===d.id);return h&&habitDone(h,viewDay())?'Habitude cochée':'Habitude mise à jour'};
wrap('habit',d=>tick(d,'Habitude'));wrap('task',d=>tick(d,'Tâche'));wrap('skip',()=>'Habitude passée');wrap('postpone',()=>'Reportée à demain');
wrap('drink',d=>+d.v>0?'Eau ajoutée':'Eau retirée');wrap('sip',()=>'Eau ajoutée');wrap('qWater',()=>'+ 1 verre');
/* les croix « supprimer » passent par data-del */
document.addEventListener('click',e=>{const x=e.target.closest('[data-del]');if(!x)return;const n=x.dataset.del.split('.')[0];if(!D[n])return;const v=JSON.stringify(D[n]);
setTimeout(()=>{if(JSON.stringify(D[n])===v)return;back=[[n,v]];bar_.querySelector('span').textContent='Supprimé';bar_.hidden=false;clearTimeout(timer);timer=setTimeout(hide,5000)})},true);});
