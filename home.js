/* Accueil : résumé du jour, tuiles, routines à toucher, frise, ajout rapide. */
const firstName=()=>D.journal?.ob?.name||(user?.user_metadata?.given_name||user?.user_metadata?.full_name||'').trim().split(' ')[0];
const slotNow=()=>{const h=new Date().getHours();return h<12?'am':h<18?'day':'pm'};
const ring=(v,label)=>`<div class="ring" style="--v:${v}"><b>${label}</b></div>`;
function weekStrip(){const t=TODAY(),ev=new Set(events().map(e=>e.d));return`<div class="week">${weekDays(weekOf(t)).map(d=>`<button class="${d===t?'on':''} ${ev.has(d)?'has':''}" data-act="gotoDay" data-d="${d}" aria-label="${fdate(d,{weekday:'long',day:'numeric',month:'long'})}"><b>${+d.slice(8)}</b><span>${dt(d).toLocaleDateString('fr-FR',{weekday:'short'}).replace('.','')}</span><i></i></button>`).join('')}</div>`}
function hero(){const[a,b]=spanCount('j');
return`<section class="card hero wide"><div><div class="kicker">Mes routines du jour</div><div class="big">${a}<small> / ${b}</small></div><div>${a===b&&b?'Journée complète':'faites'}</div></div>${ring(pct(a,b),pct(a,b)+' %')}</section>`}
function tiles(){const t=TODAY(),wk=weekOf(t),n=T('sessions')||4,goal=T('water')||2,l=litres(t);
const tile=(cls,label,value,sub,v,attr)=>`<button class="stile ${cls}" ${attr} style="--v:${v}"><span class="kicker">${label}</span><span class="val">${value}</span><span class="sub">${sub}</span></button>`;
return`<div class="tiles wide">${tile('water','Eau',litre(l),`sur ${litre(goal)} · toucher = 1 verre`,pct(l,goal),'data-act="drink" data-k="v" data-v="1"')}${tile('sport','Sport',`${sessionsIn(wk)} / ${n}`,'toucher = noter une séance',pct(sessionsIn(wk),n),'data-act="addSport"')}</div>`}
function pill(id,label,done,extra='',act='habit'){return`<button class="pillbox ${done?'done':''} ${ui.pop===id?'pop':''}" data-act="${act}" data-id="${id}" aria-pressed="${done}"><i></i><span>${E(label)}</span>${extra}</button>`}
function routine(){const sp=ui.span||'j',S=SPANS[sp],edit=ui.edit==='1',list=listFor(sp),tasks=tasksFor(sp);
const seg=(key,opts,cur)=>`<div class="seg">${opts.map(([k,t])=>`<button class="${k===cur?'on':''}" data-ui="${key}" data-v="${k}" aria-pressed="${k===cur}">${t}</button>`).join('')}</div>`;
const habit=h=>{const t=TODAY(),wk=weekOf(t);if(sp==='s'&&h.f==='w'&&!h.auto&&h.days?.length)return`<div class="hrow"><span>${E(h.t)}</span><div class="opts">${weekDays(wk).map((d,i)=>h.days.includes(i)?`<button class="${isDone(d,h.id)?'on':''}" data-act="hday" data-id="${h.id}" data-d="${d}" aria-pressed="${isDone(d,h.id)}" aria-label="${E(h.t)} ${DAYS[i]}">${isDone(d,h.id)?'✓ ':''}${DAYS[i]}</button>`:'').join('')}</div></div>`;
const extra=h.f==='w'&&sp==='s'?`<small>${weekCount(h,wk)}/${h.n}${h.auto?'':' · jours à choisir'}</small>`:h.f==='m'&&sp!=='j'?`<small>S${h.wk||1}</small>`:'';return pill(h.id,h.t,habitDone(h,sp),extra)};
const editRow=h=>{const i=D.habits.list.indexOf(h),b=(k,v,t,on)=>`<button class="${on?'on':''}" data-act="rec" data-id="${h.id}" data-k="${k}" data-v="${v}" aria-pressed="${!!on}">${t}</button>`;
const pas=h.steps||+(h.t.match(/(\d[\d\s]*)pas\b/)?.[1]||'').replace(/\D/g,'');
return`<div class="hedit"><div class="li"><input class="grow" data-b="habits.list.${i}.t" id="${fid('h'+h.id)}" value="${E(h.t)}" aria-label="Habitude">${h.auto?'':del('habits.list',h.id)}</div>${pas?`<label class="row muted">Objectif de pas <input type="number" min="500" step="500" inputmode="numeric" data-steps="${h.id}" id="steps-${h.id}" value="${pas}"></label>`:''}${h.auto?'':sel(`habits.list.${i}.cat`,[['','Sans catégorie'],...HCATS],'Catégorie')}${h.auto?'<p class="muted">Suit tes séances de sport.</p>':`<div class="opts">${[['d','Chaque jour'],['w','Semaine'],['m','Mois']].map(([v,t])=>b('f',v,t,h.f===v)).join('')}</div>${h.f==='w'?`<div class="opts">${DAYS.map((t,n)=>b('day',n,t,h.days?.includes(n))).join('')}</div>`:h.f==='m'?`<div class="opts">${[1,2,3,4].map(n=>b('wk',n,'Sem. '+n,(h.wk||1)===n)).join('')}</div>`:''}`}</div>`};
const done=list.filter(h=>habitDone(h,sp)).length+tasks.filter(x=>x.done).length;
return`<section class="card wide"><div class="row between"><h2>Mes routines</h2><span class="muted">${done} / ${list.length+tasks.length}</span></div>${seg('span',[['j','Jour'],['s','Semaine'],['m','Mois']],sp)}
<div class="${edit?'':sp==='s'?'pills-grid one':'pills-grid'}">${(edit?D.habits.list.map(editRow):list.map(habit)).join('')||empty('Rien ici.')}</div>
<h3>Mes tâches</h3>${tasks.length?`<div class="pills-grid one">${tasks.map(x=>`<div class="taskrow">${pill(x.id,x.t+(x.key<S.key()&&!x.done?' · reportée':''),x.done,'','task')}${del('journal.tasks',x.id)}</div>`).join('')}</div>`:empty('Aucune tâche. Touche + pour en ajouter.')}
${edit?(ui.lib?libList(()=>false,'libadd'):'')+`<p><button class="ghost" data-ui="lib" data-v="${ui.lib?'':'1'}">${ui.lib?'Fermer la bibliothèque':'Bibliothèque d’habitudes'}</button></p>`:''}<p><button class="ghost" data-ui="edit" data-v="${edit?'':'1'}">${edit?'Terminé':'Modifier les habitudes'}</button></p></section>`}
ACT.libadd=d=>{const x=libItem(d.v);makeHabit(d.v,x.f,x.cat,d.v===STEPHAB?{steps:8000}:{});save('habits');toast('Habitude ajoutée')};
document.addEventListener('change',e=>{const t=e.target,id=t.dataset.steps,v=+t.value;if(t.dataset.b?.endsWith('.cat')){const h=get(t.dataset.b.slice(0,-4));h.tag=h.cat==='Beauté'?'beauty':'';save('habits')}if(!id||!(v>0))return;const h=D.habits.list.find(x=>x.id===id);if(!h)return;h.steps=v;h.t=/\d[\d\s]*pas\b/.test(h.t)?h.t.replace(/\d[\d\s]*pas\b/,Math.round(v).toLocaleString('fr-FR')+' pas'):stepsName(v);save('habits');later()});
const dayPlus=(d,n)=>{const x=dt(d);x.setDate(x.getDate()+n);return iso(x)};
const byTime=d=>events().filter(e=>e.d===d).sort((a,b)=>(a.time||'').localeCompare(b.time||''));
function todayCard(){const t=TODAY(),next=byTime(dayPlus(t,1));
return card('Aujourd’hui',evList(byTime(t),false)+`<h3>Demain</h3>${next.slice(0,3).map(e=>`<div class="li mini"><span class="muted">${e.time||'Journée'}</span><span class="grow">${E(e.t)}</span></div>`).join('')||empty('Rien de prévu.')}${next.length>3?`<p class="muted">+ ${next.length-3} autre(s)</p>`:''}${gcal.cache()?'':'<p><button class="ghost" data-act="gcal">Connecter Google Agenda</button></p>'}`,'wide')}
function mealCard(){const i=(dt(TODAY()).getDay()+6)%7,todo=D.life.shop.map((x,k)=>[x,k]).filter(([x])=>!x.done);
return card('Repas du jour',`<label class="meal"><span>Déjeuner</span>${inp(`life.meals.${i}.l`,'text','Déjeuner','','à prévoir')}</label><label class="meal"><span>Dîner</span>${inp(`life.meals.${i}.d`,'text','Dîner','','à prévoir')}</label><h3>Courses</h3>${todo.map(([x,k])=>`<div class="li">${chk(`life.shop.${k}.done`,x.t)}<span class="grow">${E(x.t)}</span>${del('life.shop',x.id)}</div>`).join('')||empty('Liste vide.')}${addForm('life.shop',[['t','Article']])}`,'wide')}
/* prochains prélèvements : abonnements (jour du mois) et mensualités */
const onDay=(k,day)=>k+'-'+String(Math.min(N(day),monthDays(k).length)).padStart(2,'0');
function payments(){const t=TODAY(),end=weekDays(weekOf(t))[6],out=[],m=t.slice(0,7);
for(const s of D.budget.subs)if(s.day)for(const k of[m,addM(m,1)]){const d=onDay(k,s.day);if(d>=t&&d<=end){out.push({d,t:s.t,v:N(s.v),info:'Abonnement'});break}}
for(const p of D.budget.plans)if(p.day)planMonths(p).forEach((k,i)=>{const d=onDay(k,p.day);if(d>=t&&d<=end)out.push({d,t:p.t,v:planPart(p,i),info:`Échéance ${i+1}/${p.n}`})});
return out.sort((a,b)=>a.d.localeCompare(b.d))}
function payCard(){const list=payments(),missing=[...D.budget.subs,...D.budget.plans].filter(x=>!x.day).length;
return card('Paiements de la semaine',(list.map(x=>`<div class="tl"><div class="when">${fdate(x.d)}</div><div class="what">${E(x.t)}<br><span class="muted">${x.info}</span></div><b class="amt">${eur(x.v)}</b></div>`).join('')||empty('Rien d’ici dimanche.'))+(missing?`<p><button class="ghost" data-act="payDates">Ajouter ${missing} date(s) de prélèvement</button></p>`:''),'wide')}
ACT.payDates=()=>{location.hash='finance';setTimeout(()=>{ui.filter.fin='Paramétrage';render()})};
ACT.addSport=()=>{ui.quick=true;ui.qk='sport';ui.more=false};
function home(){return`<div class="col">${D.journal.ob?.paused?card('','<div class="row between"><span>Ton onboarding n’est pas terminé.</span><button class="go" data-act="redo">Reprendre</button></div>','wide'):''}${weekStrip()}${hero()}${tiles()}${routine()}</div><div class="col">${todayCard()}${mealCard()}${payCard()}</div>`}
ACT.gotoDay=d=>{ui.cm=d.d.slice(0,7);ui.day=d.d;location.hash='calendrier'};
ACT.habit=d=>{const h=D.habits.list.find(x=>x.id===d.id),sp=ui.span||'j',t=TODAY();if(!h)return;if(h.auto==='sport'){location.hash='fitness';return}ui.pop=h.id;setTimeout(()=>ui.pop='',500);
if(h.f==='w'&&sp==='s'&&!h.days?.length){const k='habits.done.w'+weekOf(t)+'.'+h.id,c=N(get(k));set(k,c>=N(h.n)?0:c+1);return}
const day=h.f==='m'?'m'+((sp==='s'&&mDates(h,weekOf(t))[0])||t).slice(0,7):t,k=`habits.done.${day}.${h.id}`;set(k,!get(k));if(h.f==='m'&&sp==='j')toast('Fait pour ce mois-ci ✓')};
ACT.hday=d=>{const k=`habits.done.${d.d}.${d.id}`;set(k,!get(k))};
ACT.rec=d=>{const i=D.habits.list.findIndex(x=>x.id===d.id),h={...D.habits.list[i]},v=+d.v;
if(d.k==='f'){h.f=d.v;if(d.v==='d')h.slot=h.slot||'day';if(d.v==='w')h.n=h.days?.length||1;if(d.v==='m')h.wk=h.wk||1}
else if(d.k==='day'){const a=h.days||[];h.days=a.includes(v)?a.filter(x=>x!==v):[...a,v].sort();h.n=h.days.length||1}else h.wk=v;set(`habits.list.${i}`,h)};
ACT.task=d=>{const i=D.journal.tasks.findIndex(x=>x.id===d.id),x=D.journal.tasks[i];ui.pop=x.id;setTimeout(()=>ui.pop='',500);set(`journal.tasks.${i}`,{...x,done:!x.done,doneKey:!x.done?SPANS[x.span].key():''})};
/* ajout rapide */
const QUICK={task:'Tâche',sport:'Séance',habit:'Habitude',event:'Événement',water:'Eau',weight:'Poids'};
function quickSheet(){const k=ui.qk||'task',sopt=a=>a.map(([v,t])=>`<option value="${v}">${t}</option>`).join('');
const fields={task:`<input name="t" id="q-t" placeholder="Qu’as-tu à faire ?" aria-label="Tâche" required><select name="span" aria-label="Pour quand">${sopt([['j','Aujourd’hui'],['s','Cette semaine'],['m','Ce mois-ci']])}</select>`,
habit:`<input name="t" id="q-t" placeholder="Nouvelle habitude" aria-label="Habitude" required><div class="opts" role="radiogroup" aria-label="Récurrence">${[['d','Chaque jour'],['w','Chaque semaine'],['m','Chaque mois']].map(([v,t])=>opt('radio','f',v,t,v==='d')).join('')}</div>${dayOpts2('only-w')}${wkOpts('only-m')}<select name="cat" aria-label="Catégorie"><option value="">Sans catégorie</option>${HCATS.map(c=>`<option>${c}</option>`).join('')}</select>`,
event:`<input name="t" id="q-t" placeholder="Titre" aria-label="Titre" required><label class="dated"><span>Date</span><input type="date" name="d" value="${TODAY()}" required></label>`,
water:waterCard('flat'),
sport:(()=>{const done=D.life.sessions[weekOf(TODAY())]||{};return`<div class="choices" role="radiogroup" aria-label="Séance">${D.life.program.map((p,i)=>`<label><input type="radio" name="s" value="${p.id}" ${i===0?'checked':''}><span><b>${E(p.name)}</b><small>${E(p.day)}${done[p.id]?' · fait cette semaine':''}</small></span></label>`).join('')}<label><input type="radio" name="s" value=""><span><b>Autre</b><small>hors programme</small></span></label></div><label class="dated"><span>Date</span><input type="date" name="d" value="${TODAY()}" required></label><input name="dur" type="number" inputmode="numeric" min="0" placeholder="Durée en minutes" aria-label="Durée en minutes"><input name="feel" placeholder="Exercices, sensations (facultatif)" aria-label="Notes">`})(),
weight:`<input name="kg" id="q-t" type="number" step="0.1" inputmode="decimal" placeholder="Poids en kg" aria-label="Poids" required><label class="dated"><span>Date</span><input type="date" name="d" value="${TODAY()}" required></label>`}[k];
return`<div class="row between"><h2>Ajouter</h2><button class="x" data-act="quick" aria-label="Fermer">✕</button></div><div class="swipe">${Object.entries(QUICK).map(([v,t])=>`<button class="chip ${v===k?'on':''}" data-ui="qk" data-v="${v}">${t}</button>`).join('')}</div>${k==='water'?fields:`<form data-quick="${k}" class="quickform">${fields}<button class="go">Ajouter</button></form>`}`}
ACT.quick=()=>{ui.quick=!ui.quick;ui.more=false};
let toastTimer;
const toast=t=>{const e=$('toast');e.textContent=t;e.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.classList.remove('show'),1800)};
document.addEventListener('submit',e=>{const f=e.target,k=f.dataset.quick;if(!k)return;e.preventDefault();const o=Object.fromEntries(new FormData(f));
if(k==='task')set('journal.tasks',[...D.journal.tasks,{id:uid(),t:o.t,span:o.span,key:SPANS[o.span].key(),done:false}]);
if(k==='habit'){const fd=new FormData(f),rec=readRec(fd,o.f);if(!rec){toast('Choisis au moins un jour');return}set('habits.list',[...D.habits.list,{id:uid(),t:o.t,f:o.f,cat:o.cat,...(o.cat==='Beauté'?{tag:'beauty'}:{}),...(o.f==='d'?{slot:'day'}:rec)}])}
if(k==='event')set('journal.events',[...D.journal.events,{id:uid(),t:o.t,d:o.d,type:'Événement'}]);
if(k==='sport'){const pr=D.life.program.find(x=>x.id===o.s);if(pr)set(`life.sessions.${weekOf(o.d)}.${pr.id}`,true);set('life.log',[...D.life.log,{id:uid(),d:o.d,s:pr?pr.day+' · '+pr.name:'Autre',ex:'',dur:N(o.dur),feel:o.feel}])}
if(k==='weight')set('life.weights',[...D.life.weights,{id:uid(),d:o.d,kg:N(o.kg)}]);
ui.quick=false;document.activeElement?.blur();render();toast('Ajouté ✓')});
