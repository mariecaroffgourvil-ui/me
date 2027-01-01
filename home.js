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
const all=[...list.map(x=>({g:x.f!=='d'?3:x.slot==='am'?0:x.slot==='pm'?2:1,done:habitDone(x,day),html:habit(x)})),...tasks.map(x=>({g:x.span==='j'?1:3,done:x.done,html:task(x)}))];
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
function mealCard(){const i=(dt(TODAY()).getDay()+6)%7,todo=D.life.shop.map((x,k)=>[x,k]).filter(([x])=>!x.done);
const m=mealsOf(weekOf(TODAY()))[i]||{},meal=(l,v)=>`<button class="mealtile ${v?'':'todo'}" data-act="seeMeals"><span>${l}</span><b>${E(v||'À prévoir')}</b>${v?'':'<i aria-hidden="true">+</i>'}</button>`;
return card('Repas du jour',`<div class="meals">${meal('Midi',m.l)}${meal('Soir',m.d)}</div><button class="shopline" data-act="seeMeals"><span>Courses</span><span>${todo.length?todo.length+' article'+(todo.length>1?'s':'')+' · '+E(todo.slice(0,3).map(([x])=>x.t).join(', ')):'Liste vide'} ›</span></button>`,'wide')}
/* prochains prélèvements : abonnements (jour du mois) et mensualités */
const onDay=(k,day)=>k+'-'+String(Math.min(N(day),monthDays(k).length)).padStart(2,'0');
function payments(t=TODAY(),end=weekDays(weekOf(t))[6]){const out=[],m=t.slice(0,7);
for(const s of D.budget.subs)if(s.day&&!s.to)for(const k of[m,addM(m,1)]){const d=onDay(k,s.day);if(d>=t&&d<=end){out.push({d,t:s.t,v:N(s.v),info:'Abonnement',k:'sub',id:s.id});break}}
const B=D.budget;for(const c of B.cats)if(c.day&&c.type==='Charges'&&!c.archived)for(const k of[m,addM(m,1)]){const d=onDay(k,c.day),v=N((B.months[k]||B.months[curBudget()])?.amt?.[c.id]);if(v&&d>=t&&d<=end){out.push({d,t:c.name,v,info:'Charge',k:'charge',id:c.id});break}}
for(const p of B.plans)if(p.annual&&!p.to)for(const y of[+t.slice(0,4),+t.slice(0,4)+1]){const d=y+p.due.slice(4);if(d>=p.due&&d>=t&&d<=end){out.push({d,t:p.t,v:N(p.total),info:'Dépense annuelle',k:'annual',id:p.id});break}}
for(const p of B.plans)if(p.day&&!p.annual)planMonths(p).forEach((k,i)=>{const d=onDay(k,p.day);if(d>=t&&d<=end)out.push({d,t:p.t,v:planPart(p,i),info:`Échéance ${i+1}/${p.n}`,k:'plan',id:p.id})});
return out.sort((a,b)=>a.d.localeCompare(b.d))}
function payCard(){const list=payments(),missing=[...D.budget.subs.filter(x=>!x.to),...D.budget.plans.filter(x=>!x.annual&&planMonths(x).length)].filter(x=>!x.day).length;
return card('Paiements de la semaine',(list.map(x=>`<div class="tl"><div class="when">${fdate(x.d)}</div><div class="what">${E(x.t)}<br><span class="muted">${x.info}</span></div><b class="amt">${eur(x.v)}</b></div>`).join('')||empty('Rien d’ici dimanche.'))+(missing?`<p><button class="ghost" data-act="payDates">Ajouter ${missing} date(s) de prélèvement</button></p>`:''),'wide')}
ACT.payDates=()=>{location.hash='finance';setTimeout(()=>{ui.filter.fin='Réglages';render()})};
ACT.addSport=()=>{ui.quick=true;ui.qk='sport';ui.more=false};
/* préparer ma semaine : le dimanche, la semaine qui vient ; sinon la semaine en cours */
const prepWeek=()=>{const t=TODAY();return dow(t)===6?dayPlus(t,1):weekOf(t)};
const DAYFULL=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'];
function prepView(){const wk=prepWeek(),mw=mealWk(),mp=`life.mealWeeks.${mw}`,last=dayPlus(wk,-7),[a,b]=weekScore(last),n=sessionGoal(),next=addM(TODAY().slice(0,7),1),tasks=D.journal.tasks.filter(x=>x.span==='s'&&x.key===wk);
return`<div class="wide row between"><button class="ghost" data-act="prepClose">‹ Accueil</button><h2>Ma semaine du ${fdate(wk)}</h2></div>`
+card('Le bilan de la semaine du '+fdate(last),`<div class="row between"><span>Routines tenues</span><b>${pct(a,b)} %</b></div>${bar(pct(a,b))}<div class="row between"><span>Séances de sport</span><b>${sessionsIn(last)} / ${n}</b></div>`,'wide')
+(!shown('fitness')?'':card('Mes séances',D.life.program.map((p,i)=>p.off?'':`<div class="li"><span class="grow">${E(p.name)}</span>${sel(`life.program.${i}.day`,DAYFULL,'Jour de '+p.name)}</div>`).join('')||empty('Aucune séance au programme.'),'wide')
+card('Mes menus',mealPick(mw)+DAYFULL.map((d,i)=>`<div class="prepday"><b>${d}</b>${inp(`${mp}.${i}.l`,'text',d+' midi','','Déjeuner')}${inp(`${mp}.${i}.d`,'text',d+' soir','','Dîner')}</div>`).join('')+'<h3>Courses</h3>'+D.life.shop.map((x,k)=>x.done?'':`<div class="li">${chk(`life.shop.${k}.done`,x.t)}<span class="grow">${E(x.t)}</span>${del('life.shop',x.id)}</div>`).join('')+addForm('life.shop',[['t','Article']]),'wide'))
+card('Mes priorités',tasks.map(x=>`<div class="li"><span class="grow">${E(x.t)}</span>${del('journal.tasks',x.id)}</div>`).join('')+'<form class="row" data-prep><input name="t" id="prep-t" class="grow" placeholder="Une chose à faire cette semaine-là" required><button class="go">Ajouter</button></form>','wide')
+(+TODAY().slice(8)>=25&&!D.budget.months[next]?card('Fin de mois',`<p>Le budget de ${mName(next)} n’est pas encore prêt.</p><button class="ghost" data-act="prepBudget">Le préparer</button>`,'wide'):'')
+'<div class="wide center"><button class="go full-btn" data-act="prepDone">Ma semaine est prête</button></div>'}
const prepCard=()=>{const d=dow(TODAY()),due=(d===6||d===0)&&D.journal.prep!==prepWeek();return due?card('Préparer ma semaine','<p class="muted">Bilan, séances, menus et priorités : cinq minutes.</p><button class="go full-btn" data-act="prep">Commencer</button>','wide'):''};
ACT.prep=()=>{ui.prep=true;ui.mw=null;setTimeout(()=>scrollTo(0,0))};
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
function hRoutineCard(){const day=viewDay(),[a,b]=spanCount(day),open=ui.hopen==='r';
return`<section class="hcard hc-rout wide"><button class="hrhead" data-ui="hopen" data-v="${open?'':'r'}" aria-expanded="${open}"><span class="row between"><b>${day<TODAY()?'Ma routine du '+fdate(day,{weekday:'long',day:'numeric'}):'Ma routine'}</b><strong>${a}/${b}</strong></span>${bar(pct(a,b))}</button>${open?`<div class="hbody">${routine(true)}</div>`:''}</section>`}
function hTiles(){const t=TODAY(),wk=weekOf(t),i=(dt(t).getDay()+6)%7,fit=shown('fitness');if(!fit)return'';
const l=litres(t),g=T('water')||2,n=sessionGoal(),d=sessionsIn(wk),p=progAt(wk).find(x=>x.day===DAYFULL[i]),m=mealsOf(wk)[i]||{},eve=new Date().getHours()>=14,v=eve?m.d:m.l;
return`<div class="htiles wide"><button class="htile water" data-act="drink" data-k="v" data-v="1"><span class="hnum">${litre(l)}</span><span class="hlab">Eau · + 1 verre</span>${bar(pct(l,g))}</button>
<div class="htile sport"><button class="hmain" data-act="addSport" aria-label="Noter une séance"><span class="hlab">Séance du jour</span><span class="hbig2">${E(progTitle(p))}</span></button><button class="hmore" data-act="seeSport">Voir plus</button>${bar(pct(d,n))}<span class="hnum">${d}/${n}</span></div>
<button class="htile hmeal" data-act="seeMeals"><span class="hlab">${eve?'Ce soir':'Ce midi'}</span><span class="hname">${E(v||'À prévoir')}</span></button></div>`}
ACT.seeSport=()=>{ui.hzSkip=true;ui.filter.fit='Séances';location.hash='fitness'};
function hRdv(){const day=ui.day||TODAY(),today=day===TODAY(),list=byTime(day),h=new Date().toTimeString().slice(0,5),open=ui.rdv==='1';
const next=today?list.find(e=>!e.time||e.time>=h):list[0];
const row=(e,dim)=>`<div class="rdv ${dim?'dim':''}" ${evColor(e)?`style="border-left:5px solid ${evColor(e)}"`:''}><span class="grow"><b>${E(e.t)}</b><small>${E(e.place||e.type||(e.g?'Google Agenda':'Événement'))}</small></span><strong>${E(e.time||'Journée')}</strong></div>`;
const none=t=>`<div class="rdv"><span class="grow"><b>${t}</b></span></div>`;
const tom=today?byTime(dayPlus(day,1)):[];
const body=open?(list.map(e=>row(e)).join('')||none('Rien de prévu'))+(today?`<div class="rlab">Demain</div>`+(tom.map(e=>row(e,true)).join('')||none('Rien de prévu')):''):next?row(next):none(list.length?'Plus rien à venir':'Rien de prévu');
return`<section class="hcard hc-rdv wide"><div class="rlab">${today?'Rendez-vous':'Rendez-vous du '+fdate(day,{weekday:'long',day:'numeric',month:'long'})}</div>${body}<div class="rfoot">${gcal.cache()?'':'<button class="rmore ghosty" data-act="gcal">Connecter Google Agenda</button>'}<button class="rmore" data-ui="rdv" data-v="${open?'':'1'}" aria-expanded="${open}">${open?'Voir moins':'Voir plus'}</button></div></section>`}
function hBottom(){const k=TODAY().slice(0,7),s=spendState(k),fin=shown('finance'),fit=shown('fitness'),todo=D.life.shop.filter(x=>!x.done).length;if(!fin&&!fit)return'';
return`<div class="hpair wide">${fin?`<button class="htile money" data-act="seeMoney"><span class="hlab">${!s.budget?'Dépensé':s.rest<0?'Au-dessus du prévu':'Reste à dépenser'}</span><span class="hbig3 ${s.budget&&s.rest<0?'spover':''}">${Math.round(Math.abs(s.budget?s.rest:s.spent)).toLocaleString('fr-FR')} €</span><span class="hlab">en ${mName(k,{month:'long'})}</span></button>`:''}${fit?`<button class="htile shop" data-act="seeMeals"><span class="hname">Ma liste<br>de course</span>${todo?`<span class="hlab">${todo} article${todo>1?'s':''}</span>`:''}</button>`:''}</div>`}
ACT.seeMoney=()=>{location.hash='finance'};
document.addEventListener('click',e=>{if(e.target.closest('.hc-rdv')&&!e.target.closest('button')){ui.rdv=ui.rdv==='1'?'':'1';render()}});
function home(){if(ui.prep)return prepView();return`<div class="col">${prepCard()}${D.journal.ob?.paused?card('','<div class="row between"><span>Ton onboarding n’est pas terminé.</span><button class="go" data-act="redo">Reprendre</button></div>','wide'):''}${weekStrip()}${shown('beauty')?hRoutineCard():''}${hTiles()}${rcHomeCard()}</div><div class="col">${hRdv()}${hBottom()}<button class="ghost full-btn" data-act="prep">Préparer ma semaine</button></div>`}
ACT.gotoDay=d=>{ui.day=ui.day===d.d?null:d.d;if(ui.day&&ui.day<TODAY())ui.hopen='r'};
ACT.habit=d=>{const h=D.habits.list.find(x=>x.id===d.id),t=viewDay();if(!h)return;if(h.auto==='sport'){location.hash='fitness';return}ui.pop=h.id;setTimeout(()=>ui.pop='',500);
if(h.f==='w'&&!h.days?.length){const k='habits.done.w'+weekOf(t)+'.'+h.id,c=N(get(k));set(k,c>=N(h.n)?0:c+1);return}
if(h.f==='m'){const k='habits.done.m'+t.slice(0,7)+'.'+h.id,on=!get(k);set(k,on&&t);if(on)toast('Fait pour ce mois ✓');return}
const k=`habits.done.${t}.${h.id}`;set(k,!get(k))};
const mark=(field,d,id)=>{((D.habits[field]??={})[d]??={})[id]=1;save('habits')};
ACT.skip=d=>{const h=D.habits.list.find(x=>x.id===d.id);mark('skip',skipKey(h,TODAY()),h.id);toast(h.f==='m'?'Passée pour ce mois-ci':h.f==='w'&&(h.auto||!h.days?.length)?'Passée pour cette semaine':'Passée pour aujourd’hui')};
ACT.postpone=d=>{mark('later',dayPlus(TODAY(),1),d.id);toast('Reportée à demain')};
ACT.unskip=d=>{const h=D.habits.list.find(x=>x.id===d.id);delete D.habits.skip?.[skipKey(h,TODAY())]?.[h.id];delete D.habits.later?.[dayPlus(TODAY(),1)]?.[h.id];save('habits');toast('Routine remise dans ta liste')};
ACT.seeMeals=()=>{ui.mw=weekOf(TODAY());ui.hzSkip=true;ui.filter.fit='Repas';location.hash='fitness'};
ACT.hday=d=>{const k=`habits.done.${d.d}.${d.id}`;set(k,!get(k))};
ACT.rec=d=>{const i=D.habits.list.findIndex(x=>x.id===d.id),h={...D.habits.list[i]},v=+d.v;
if(d.k==='f'){h.f=d.v;if(d.v==='d')h.slot=h.slot||'day';if(d.v==='w')h.n=h.days?.length||1;if(d.v==='m')h.wk=h.wk||1}
else if(d.k==='day'){const a=h.days||[];h.days=a.includes(v)?a.filter(x=>x!==v):[...a,v].sort();h.n=h.days.length||1}else h.wk=v;set(`habits.list.${i}`,h)};
ACT.task=d=>{const i=D.journal.tasks.findIndex(x=>x.id===d.id),x=D.journal.tasks[i];ui.pop=x.id;setTimeout(()=>ui.pop='',500);set(`journal.tasks.${i}`,{...x,done:!x.done,doneKey:!x.done?SPANS[x.span].key():''})};
/* ajout rapide */
const QUICK={task:'Tâche',spend:'Dépense',sport:'Séance',habit:'Habitude',event:'Événement',water:'Eau',weight:'Poids'};
function quickSheet(){const k=ui.qk||'task',sopt=a=>a.map(([v,t])=>`<option value="${v}">${t}</option>`).join('');
const fields={spend:`<input name="v" id="q-t" type="number" step="0.01" min="0.01" inputmode="decimal" placeholder="Montant €" aria-label="Montant" required><input name="t" id="q-l" placeholder="Libellé" aria-label="Libellé" required><select name="cat" aria-label="Catégorie">${sopt([...dailyCats().map(c=>[c.id,E(c.name)]),['','Autre']]).replace(`value="${ui.qcat}"`,`value="${ui.qcat}" selected`)}</select><select name="a" aria-label="Compte">${sopt(accs().map(a=>[E(a),E(a)]))}</select><label class="dated"><span>Date</span><input type="date" name="d" value="${TODAY()}" required></label>`,task:`<input name="t" id="q-t" placeholder="Qu’as-tu à faire ?" aria-label="Tâche" required><select name="span" aria-label="Pour quand">${sopt([['j','Aujourd’hui'],['s','Cette semaine'],['m','Ce mois-ci']])}</select>`,
habit:`<input name="t" id="q-t" placeholder="Nouvelle habitude" aria-label="Habitude" required><div class="opts" role="radiogroup" aria-label="Récurrence">${[['d','Chaque jour'],['w','Chaque semaine'],['m','Chaque mois']].map(([v,t])=>opt('radio','f',v,t,v===(ui.hf||'d'))).join('')}</div>${dayOpts2('only-w')}${wkOpts('only-m')}<select name="cat" aria-label="Catégorie"><option value="">Sans catégorie</option>${habTypes().map(c=>`<option>${c}</option>`).join('')}</select>`,
event:`<input name="t" id="q-t" placeholder="Titre" aria-label="Titre" required><label class="dated"><span>Date</span><input type="date" name="d" value="${TODAY()}" required></label>`,
water:waterCard('flat'),
sport:(()=>{const done=D.life.sessions[weekOf(TODAY())]||{};return`<div class="choices" role="radiogroup" aria-label="Séance">${progAt(weekOf(TODAY())).map((p,i)=>`<label><input type="radio" name="s" value="${p.id}" ${i===0?'checked':''}><span><b>${E(p.name)}</b><small>${E(p.day)}${done[p.id]?' · fait cette semaine':''}</small></span></label>`).join('')}<label><input type="radio" name="s" value=""><span><b>Autre</b><small>hors programme</small></span></label></div><label class="dated"><span>Date</span><input type="date" name="d" value="${TODAY()}" required></label><input name="dur" type="number" inputmode="numeric" min="0" placeholder="Durée en minutes" aria-label="Durée en minutes"><input name="feel" placeholder="Exercices, sensations (facultatif)" aria-label="Notes">`})(),
weight:`<input name="kg" id="q-t" type="number" step="0.1" inputmode="decimal" placeholder="Poids en kg" aria-label="Poids" required><label class="dated"><span>Date</span><input type="date" name="d" value="${TODAY()}" required></label>`}[k];
return`<div class="row between"><h2>Ajouter</h2><button class="x" data-act="quick" aria-label="Fermer">✕</button></div><div class="swipe">${Object.entries(QUICK).filter(([v])=>shown({sport:'fitness',water:'fitness',weight:'fitness',habit:'beauty',spend:'finance'}[v]||'')).map(([v,t])=>`<button class="chip ${v===k?'on':''}" data-ui="qk" data-v="${v}">${t}</button>`).join('')}</div>${k==='water'?fields:`<form data-quick="${k}" class="quickform">${k==='habit'?suggestions()+'<p class="muted">Ou crée la tienne :</p>':''}${fields}<button class="go">Ajouter</button></form>`}`}
const suggestions=()=>FREQ.map(([f])=>`<div class="sug sug-${f}"><p class="muted">Suggestions · un geste pour ajouter</p><div class="opts">${LIB[f].filter(x=>!inHabits(x[0])).map(([name,cat])=>`<button type="button" data-act="libadd" data-v="${E(name)}">+ ${E(name)} <small>${cat}</small></button>`).join('')||'<span class="muted">Tu les as toutes ajoutées.</span>'}</div></div>`).join('');
document.addEventListener('change',e=>{if(e.target.name==='f'&&e.target.closest('[data-quick=habit]'))ui.hf=e.target.value});
ACT.quick=()=>{ui.quick=!ui.quick;ui.more=false};
let toastTimer;
const toast=t=>{const e=$('toast');e.textContent=t;e.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.classList.remove('show'),1800)};
document.addEventListener('submit',e=>{const f=e.target,k=f.dataset.quick;if(!k)return;e.preventDefault();const o=Object.fromEntries(new FormData(f));
if(k==='spend')set('budget.spends',[...spends(),{id:uid(),t:o.t.trim(),v:N(o.v),cat:o.cat,a:o.a,d:o.d}]);
if(k==='task')set('journal.tasks',[...D.journal.tasks,{id:uid(),t:o.t,span:o.span,key:SPANS[o.span].key(),done:false}]);
if(k==='habit'){const fd=new FormData(f),rec=readRec(fd,o.f);if(!rec){toast('Choisis au moins un jour');return}set('habits.list',[...D.habits.list,{id:uid(),t:o.t,f:o.f,cat:o.cat,...(o.cat==='Beauté'?{tag:'beauty'}:{}),...(o.f==='d'?{slot:'day'}:rec)}])}
if(k==='event')set('journal.events',[...D.journal.events,{id:uid(),t:o.t,d:o.d,type:'Événement'}]);
if(k==='sport'){const pr=D.life.program.find(x=>x.id===o.s);if(pr)set(`life.sessions.${weekOf(o.d)}.${pr.id}`,true);set('life.log',[...D.life.log,{id:uid(),d:o.d,s:pr?pr.day+' · '+pr.name:'Autre',ex:'',dur:N(o.dur),feel:o.feel}])}
if(k==='weight')set('life.weights',[...D.life.weights,{id:uid(),d:o.d,kg:N(o.kg)}]);
ui.quick=false;document.activeElement?.blur();render();toast('Ajouté ✓')});
