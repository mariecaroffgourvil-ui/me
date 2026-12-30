/* Accueil : résumé du jour, tuiles, routines à toucher, frise, ajout rapide. */
const firstName=()=>(user?.user_metadata?.given_name||user?.user_metadata?.full_name||'').trim().split(' ')[0];
const slotNow=()=>{const h=new Date().getHours();return h<12?'am':h<18?'day':'pm'};
const ring=(v,label)=>`<div class="ring" style="--v:${v}"><b>${label}</b></div>`;
function weekStrip(){const t=TODAY(),ev=new Set(events().map(e=>e.d));return`<div class="week">${weekDays(weekOf(t)).map(d=>`<button class="${d===t?'on':''} ${ev.has(d)?'has':''}" data-act="gotoDay" data-d="${d}" aria-label="${fdate(d,{weekday:'long',day:'numeric',month:'long'})}"><b>${+d.slice(8)}</b><span>${dt(d).toLocaleDateString('fr-FR',{weekday:'short'}).replace('.','')}</span><i></i></button>`).join('')}</div>`}
function hero(){const[a,b]=spanCount('j');
return`<section class="card hero wide"><div><div class="kicker">Mes routines du jour</div><div class="big">${a}<small> / ${b}</small></div><div>${a===b&&b?'Journée complète':'faites'}</div></div>${ring(pct(a,b),pct(a,b)+' %')}</section>`}
function tiles(){const t=TODAY(),wk=weekOf(t),n=T('sessions')||4,goal=T('water')||2,l=litres(t);
const tile=(cls,label,value,sub,v,attr)=>`<button class="stile ${cls}" ${attr} style="--v:${v}"><span class="kicker">${label}</span><span class="val">${value}</span><span class="sub">${sub}</span></button>`;
return`<div class="tiles wide">${tile('water','Eau',litre(l),`sur ${litre(goal)} · toucher = 1 verre`,pct(l,goal),'data-act="drink" data-k="v" data-v="1"')}${tile('sport','Sport',`${sessionsIn(wk)} / ${n}`,'toucher = noter une séance',pct(sessionsIn(wk),n),'data-act="addSport"')}</div>`}
function pill(id,label,done,extra='',act='habit'){return`<button class="pillbox ${done?'done':''} ${ui.pop===id?'pop':''}" data-act="${act}" data-id="${id}" aria-pressed="${done}"><i></i><span>${E(label)}</span>${extra}</button>`}
function routine(){const sp=ui.span||'j',S=SPANS[sp],edit=ui.edit==='1',list=habits(S.f),tasks=tasksFor(sp);
const seg=(key,opts,cur)=>`<div class="seg">${opts.map(([k,t])=>`<button class="${k===cur?'on':''}" data-ui="${key}" data-v="${k}" aria-pressed="${k===cur}">${t}</button>`).join('')}</div>`;
const habit=h=>{if(edit){const i=D.habits.list.indexOf(h);return`<div class="li"><input class="grow" data-b="habits.list.${i}.t" id="${fid('h'+h.id)}" value="${E(h.t)}" aria-label="Habitude">${h.auto?'':del('habits.list',h.id)}</div>`}
const c=sp==='s'?weekCount(h,weekOf(TODAY())):0,count=sp==='s'&&(h.auto||N(h.n)>1)?`<small>${c}/${h.n}</small>`:'';return pill(h.id,h.t,habitDone(h,sp),count)};
const done=list.filter(h=>habitDone(h,sp)).length+tasks.filter(x=>x.done).length;
return`<section class="card wide"><div class="row between"><h2>Mes routines</h2><span class="muted">${done} / ${list.length+tasks.length}</span></div>${seg('span',[['j','Jour'],['s','Semaine'],['m','Mois']],sp)}
<div class="${edit?'':'pills-grid'}">${list.map(habit).join('')||empty('Rien ici.')}</div>
<h3>Mes tâches</h3>${tasks.length?`<div class="pills-grid one">${tasks.map(x=>`<div class="taskrow">${pill(x.id,x.t+(x.key<S.key()&&!x.done?' · reportée':''),x.done,'','task')}${del('journal.tasks',x.id)}</div>`).join('')}</div>`:empty('Aucune tâche. Touchez + pour en ajouter.')}
<p><button class="ghost" data-ui="edit" data-v="${edit?'':'1'}">${edit?'Terminé':'Modifier les habitudes'}</button></p></section>`}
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
function home(){return`<div class="col">${weekStrip()}${hero()}${tiles()}${routine()}</div><div class="col">${todayCard()}${mealCard()}${payCard()}</div>`}
ACT.gotoDay=d=>{ui.cm=d.d.slice(0,7);ui.day=d.d;location.hash='calendrier'};
ACT.habit=d=>{const h=D.habits.list.find(x=>x.id===d.id),sp=ui.span||'j';if(!h)return;if(h.auto==='sport'){location.hash='fitness';return}ui.pop=h.id;setTimeout(()=>ui.pop='',500);
if(sp==='s'){const k='habits.done.w'+weekOf(TODAY())+'.'+h.id,c=N(get(k));set(k,c>=N(h.n)?0:c+1)}else{const k=`habits.done.${sp==='j'?TODAY():'m'+TODAY().slice(0,7)}.${h.id}`;set(k,!get(k))}};
ACT.task=d=>{const i=D.journal.tasks.findIndex(x=>x.id===d.id),x=D.journal.tasks[i];ui.pop=x.id;setTimeout(()=>ui.pop='',500);set(`journal.tasks.${i}`,{...x,done:!x.done,doneKey:!x.done?SPANS[x.span].key():''})};
/* ajout rapide */
const QUICK={task:'Tâche',sport:'Séance',habit:'Habitude',event:'Événement',water:'Eau',weight:'Poids'};
function quickSheet(){const k=ui.qk||'task',opt=a=>a.map(([v,t])=>`<option value="${v}">${t}</option>`).join('');
const fields={task:`<input name="t" id="q-t" placeholder="Qu’avez-vous à faire ?" aria-label="Tâche" required><select name="span" aria-label="Pour quand">${opt([['j','Aujourd’hui'],['s','Cette semaine'],['m','Ce mois-ci']])}</select>`,
habit:`<input name="t" id="q-t" placeholder="Nouvelle habitude" aria-label="Habitude" required><select name="when" aria-label="Fréquence">${opt([['am','Chaque matin'],['day','Dans la journée'],['pm','Chaque soir'],['w','Chaque semaine'],['m','Chaque mois']])}</select>`,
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
if(k==='habit'){const day=['am','day','pm'].includes(o.when),h={id:uid(),t:o.t,f:day?'d':o.when};if(day)h.slot=o.when;if(h.f==='w')h.n=1;set('habits.list',[...D.habits.list,h])}
if(k==='event')set('journal.events',[...D.journal.events,{id:uid(),t:o.t,d:o.d,type:'Événement'}]);
if(k==='sport'){const pr=D.life.program.find(x=>x.id===o.s);if(pr)set(`life.sessions.${weekOf(o.d)}.${pr.id}`,true);set('life.log',[...D.life.log,{id:uid(),d:o.d,s:pr?pr.day+' · '+pr.name:'Autre',ex:'',dur:N(o.dur),feel:o.feel}])}
if(k==='weight')set('life.weights',[...D.life.weights,{id:uid(),d:o.d,kg:N(o.kg)}]);
ui.quick=false;document.activeElement?.blur();render();toast('Ajouté ✓')});
