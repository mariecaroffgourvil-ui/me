/* Accueil : résumé du jour, tuiles, routines à toucher, frise, ajout rapide. */
const firstName=()=>(user?.user_metadata?.given_name||user?.user_metadata?.full_name||'').trim().split(' ')[0];
const slotNow=()=>{const h=new Date().getHours();return h<12?'am':h<18?'day':'pm'};
const ring=(v,label)=>`<div class="ring" style="--v:${v}"><b>${label}</b></div>`;
function weekStrip(){const t=TODAY(),ev=new Set(events().map(e=>e.d));return`<div class="week">${weekDays(weekOf(t)).map(d=>`<button class="${d===t?'on':''} ${ev.has(d)?'has':''}" data-act="gotoDay" data-d="${d}" aria-label="${fdate(d,{weekday:'long',day:'numeric',month:'long'})}"><b>${+d.slice(8)}</b><span>${dt(d).toLocaleDateString('fr-FR',{weekday:'short'}).replace('.','')}</span><i></i></button>`).join('')}</div>`}
function hero(){const[a,b]=spanCount('j'),next=events().filter(e=>e.d===TODAY()).sort((x,y)=>(x.time||'').localeCompare(y.time||''))[0];
return`<section class="card hero wide"><div><div class="kicker">Aujourd’hui</div><div class="big">${a}<small> / ${b}</small></div><div>${a===b&&b?'Journée complète':'faits'}</div>${next?`<div class="next">${next.time?next.time+' · ':''}${E(next.t)}</div>`:''}</div>${ring(pct(a,b),pct(a,b)+' %')}</section>`}
function tiles(){const t=TODAY(),wk=weekOf(t),n=T('sessions')||4,goal=T('water')||2,l=litres(t),g=N(D.budget.cfg.goals.p),p=curBudget()?calc(curBudget()).now.p:0;
const tile=(cls,label,value,sub,v,attr)=>`<${attr.startsWith('href')?'a':'button'} class="stile ${cls}" ${attr} style="--v:${v}"><span class="kicker">${label}</span><span class="val">${value}</span><span class="sub">${sub}</span></${attr.startsWith('href')?'a':'button'}>`;
return`<div class="tiles wide">${tile('water','Eau',litre(l),`sur ${litre(goal)} · toucher = 1 verre`,pct(l,goal),'data-act="drink" data-k="v" data-v="1"')}${tile('sport','Sport',`${sessionsIn(wk)} / ${n}`,'séances cette semaine',pct(sessionsIn(wk),n),'href="#fitness"')}${tile('money','Précaution',Math.round(p).toLocaleString('fr-FR')+' €',g?`objectif ${g.toLocaleString('fr-FR')} €`:'sans objectif',pct(p,g),'href="#finance"')}${tile('books','Lecture',booksDone().length,'livres lus en 2027',pct(booksDone().length,T('books')),'href="#culture"')}</div>`}
function pill(id,label,done,extra='',act='habit'){return`<button class="pillbox ${done?'done':''} ${ui.pop===id?'pop':''}" data-act="${act}" data-id="${id}" aria-pressed="${done}"><i></i><span>${E(label)}</span>${extra}</button>`}
function routine(){const sp=ui.span||'j',S=SPANS[sp],edit=ui.edit==='1',slot=ui.slot||slotNow(),list=habits(S.f),shown=sp==='j'?list.filter(h=>(h.slot||'day')===slot):list,tasks=tasksFor(sp);
const seg=(key,opts,cur)=>`<div class="seg">${opts.map(([k,t])=>`<button class="${k===cur?'on':''}" data-ui="${key}" data-v="${k}" aria-pressed="${k===cur}">${t}</button>`).join('')}</div>`;
const habit=h=>{if(edit){const i=D.habits.list.indexOf(h);return`<div class="li"><input class="grow" data-b="habits.list.${i}.t" id="${fid('h'+h.id)}" value="${E(h.t)}" aria-label="Habitude">${h.auto?'':del('habits.list',h.id)}</div>`}
const c=sp==='s'?weekCount(h,weekOf(TODAY())):0,count=sp==='s'&&(h.auto||N(h.n)>1)?`<small>${c}/${h.n}</small>`:'';return pill(h.id,h.t,habitDone(h,sp),count)};
const done=list.filter(h=>habitDone(h,sp)).length+tasks.filter(x=>x.done).length;
return`<section class="card wide"><div class="row between"><h2>Mes routines</h2><span class="muted">${done} / ${list.length+tasks.length}</span></div>${seg('span',[['j','Jour'],['s','Semaine'],['m','Mois']],sp)}${sp==='j'?seg('slot',Object.entries({am:'Matin',day:'Journée',pm:'Soir'}),slot):''}
<div class="${edit?'':'pills-grid'}">${shown.map(habit).join('')||empty('Rien ici.')}</div>
<h3>Mes tâches</h3>${tasks.length?`<div class="pills-grid one">${tasks.map(x=>`<div class="taskrow">${pill(x.id,x.t+(x.key<S.key()&&!x.done?' · reportée':''),x.done,'','task')}${del('journal.tasks',x.id)}</div>`).join('')}</div>`:empty('Aucune tâche. Touchez + pour en ajouter.')}
<p><button class="ghost" data-ui="edit" data-v="${edit?'':'1'}">${edit?'Terminé':'Modifier les habitudes'}</button></p></section>`}
function home(){const up=upcoming(null,4),f=D.journal.focus.filter(Boolean);
return weekStrip()+hero()+tiles()+routine()
+card('À venir',evList(up,false)+(gcal.cache()?'':'<p><button class="ghost" data-act="gcal">Connecter Google Agenda</button></p>'),'wide')
+(f.length?card('Mes priorités',`<div class="tags">${f.map(t=>`<span>${E(t)}</span>`).join('')}</div>`,'wide'):'')}
ACT.gotoDay=d=>{ui.cm=d.d.slice(0,7);ui.day=d.d;location.hash='calendrier'};
ACT.habit=d=>{const h=D.habits.list.find(x=>x.id===d.id),sp=ui.span||'j';if(!h)return;if(h.auto==='sport'){location.hash='fitness';return}ui.pop=h.id;setTimeout(()=>ui.pop='',500);
if(sp==='s'){const k='habits.done.w'+weekOf(TODAY())+'.'+h.id,c=N(get(k));set(k,c>=N(h.n)?0:c+1)}else{const k=`habits.done.${sp==='j'?TODAY():'m'+TODAY().slice(0,7)}.${h.id}`;set(k,!get(k))}};
ACT.task=d=>{const i=D.journal.tasks.findIndex(x=>x.id===d.id),x=D.journal.tasks[i];ui.pop=x.id;setTimeout(()=>ui.pop='',500);set(`journal.tasks.${i}`,{...x,done:!x.done,doneKey:!x.done?SPANS[x.span].key():''})};
/* ajout rapide */
const QUICK={task:'Tâche',habit:'Habitude',event:'Événement',water:'Eau',weight:'Poids'};
function quickSheet(){const k=ui.qk||'task',opt=a=>a.map(([v,t])=>`<option value="${v}">${t}</option>`).join('');
const fields={task:`<input name="t" id="q-t" placeholder="Qu’avez-vous à faire ?" aria-label="Tâche" required><select name="span" aria-label="Pour quand">${opt([['j','Aujourd’hui'],['s','Cette semaine'],['m','Ce mois-ci']])}</select>`,
habit:`<input name="t" id="q-t" placeholder="Nouvelle habitude" aria-label="Habitude" required><select name="when" aria-label="Fréquence">${opt([['am','Chaque matin'],['day','Dans la journée'],['pm','Chaque soir'],['w','Chaque semaine'],['m','Chaque mois']])}</select>`,
event:`<input name="t" id="q-t" placeholder="Titre" aria-label="Titre" required><label class="dated"><span>Date</span><input type="date" name="d" value="${TODAY()}" required></label>`,
water:waterCard('flat'),
weight:`<input name="kg" id="q-t" type="number" step="0.1" inputmode="decimal" placeholder="Poids en kg" aria-label="Poids" required><label class="dated"><span>Date</span><input type="date" name="d" value="${TODAY()}" required></label>`}[k];
return`<div class="row between"><h2>Ajouter</h2><button class="x" data-act="quick" aria-label="Fermer">✕</button></div><div class="swipe">${Object.entries(QUICK).map(([v,t])=>`<button class="chip ${v===k?'on':''}" data-ui="qk" data-v="${v}">${t}</button>`).join('')}</div>${k==='water'?fields:`<form data-quick="${k}" class="quickform">${fields}<button class="go">Ajouter</button></form>`}`}
ACT.quick=()=>{ui.quick=!ui.quick;ui.more=false};
let toastTimer;
const toast=t=>{const e=$('toast');e.textContent=t;e.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.classList.remove('show'),1800)};
document.addEventListener('submit',e=>{const f=e.target,k=f.dataset.quick;if(!k)return;e.preventDefault();const o=Object.fromEntries(new FormData(f));
if(k==='task')set('journal.tasks',[...D.journal.tasks,{id:uid(),t:o.t,span:o.span,key:SPANS[o.span].key(),done:false}]);
if(k==='habit'){const day=['am','day','pm'].includes(o.when),h={id:uid(),t:o.t,f:day?'d':o.when};if(day)h.slot=o.when;if(h.f==='w')h.n=1;set('habits.list',[...D.habits.list,h])}
if(k==='event')set('journal.events',[...D.journal.events,{id:uid(),t:o.t,d:o.d,type:'Événement'}]);
if(k==='weight')set('life.weights',[...D.life.weights,{id:uid(),d:o.d,kg:N(o.kg)}]);
ui.quick=false;document.activeElement?.blur();render();toast('Ajouté ✓')});
