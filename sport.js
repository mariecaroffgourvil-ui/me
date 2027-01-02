/* sport : séances proposées ou créées, semaine à la carte, séance guidée, suivi.
   Les écrans plein écran vivent dans #sport-ov, à part du rendu général (le chrono ne redessine pas la page). */
const SP_GROUPS=['Jambes','Fessiers','Dos','Pectoraux','Épaules','Bras','Abdos','Mobilité'];
/* exercices : [nom, groupe, séries, répétitions ou secondes, repos, unité] */
const SP_EX=[['Squat','Jambes',3,12,60],['Fentes','Jambes',3,10,60],['Presse à cuisses','Jambes',3,10,90],['Soulevé de terre jambes tendues','Jambes',3,10,90],['Mollets debout','Jambes',3,15,45],
['Hip thrust','Fessiers',4,10,90],['Pont fessier','Fessiers',3,15,45],['Kickback','Fessiers',3,12,45],['Abduction de hanche','Fessiers',3,15,45],
['Rowing','Dos',3,10,75],['Tirage vertical','Dos',3,10,75],['Superman','Dos',3,12,45],
['Pompes','Pectoraux',3,8,60],['Développé haltères','Pectoraux',3,10,90],['Écarté haltères','Pectoraux',3,12,60],
['Développé épaules','Épaules',3,10,75],['Élévations latérales','Épaules',3,12,60],
['Curl biceps','Bras',3,12,60],['Extension triceps','Bras',3,12,60],['Dips sur chaise','Bras',3,10,60],
['Gainage','Abdos',3,30,45,'s'],['Gainage latéral','Abdos',3,20,45,'s'],['Crunch','Abdos',3,15,45],['Relevé de jambes','Abdos',3,12,45],
['Chat-vache','Mobilité',2,45,15,'s'],['Posture de l’enfant','Mobilité',2,45,15,'s'],['Étirement des hanches','Mobilité',2,45,15,'s'],['Rotation du buste','Mobilité',2,45,15,'s'],['Étirement ischio-jambiers','Mobilité',2,45,15,'s'],['Ouverture des épaules','Mobilité',2,45,15,'s']];
const spEx=(n,o={})=>{const x=SP_EX.find(e=>e[0]===n)||[n,'',3,10,60];return{n:x[0],sets:x[2],reps:x[3],rest:x[4],unit:x[5]||'reps',...o}};
const spB=(id,name,type,place,dur,ex)=>({id,name,type,place,dur,ex:ex.map(n=>spEx(n)),built:true});
const SP_BUILT=[
spB('b-haut','Haut du corps','renfo','Salle',40,['Développé haltères','Rowing','Élévations latérales','Gainage']),
spB('b-bas','Jambes et fessiers','renfo','Salle',45,['Squat','Hip thrust','Fentes','Soulevé de terre jambes tendues','Mollets debout']),
spB('b-full','Full body express','renfo','Maison',20,['Squat','Pompes','Pont fessier','Gainage']),
spB('b-abdos','Abdos et gainage','renfo','Maison',15,['Gainage','Gainage latéral','Crunch','Relevé de jambes']),
spB('b-mob','Mobilité douce','mobilite','Mobilité',15,['Chat-vache','Posture de l’enfant','Étirement des hanches','Rotation du buste','Étirement ischio-jambiers','Ouverture des épaules']),
spB('b-footing','Footing','course','Course',30,[]),
spB('b-marche','Marche active','marche','Course',30,[])];
const spMine=()=>D.life.templates??=[];
const spTpl=id=>spMine().find(t=>t.id===id)||SP_BUILT.find(t=>t.id===id);
const spTypeName=t=>{syncSports();return typeInfo(t)[1]};
const spMeta=t=>[spTypeName(t.type),t.ex.length?`${t.ex.length} exercice${t.ex.length>1?'s':''}`:'',t.dur?t.dur+' min':''].filter(Boolean).join(' · ');
const spSets=x=>`${x.sets} × ${x.reps}${x.unit==='s'?' s':''}`;
/* repos entre deux exercices, en secondes (2 min par défaut) */
const spGap=t=>t?.between??120;
const spCopy=x=>JSON.parse(JSON.stringify(x));
/* icônes à deux tons, comme celles des thèmes d'« Apprendre » */
const SP_ICONS={
haut:'<rect x="7.5" y="10.5" width="9" height="3" rx="1" opacity=".35"/><rect x="4.5" y="5.5" width="4" height="13" rx="2"/><rect x="15.5" y="5.5" width="4" height="13" rx="2"/><rect x="1.5" y="8.5" width="2.5" height="7" rx="1.2" opacity=".35"/><rect x="20" y="8.5" width="2.5" height="7" rx="1.2" opacity=".35"/>',
bas:'<path d="M8 10V7a4 4 0 0 1 8 0v3h-2.5V7a1.5 1.5 0 0 0-3 0v3z" opacity=".35"/><path d="M12 8.500c4 0 7 2.900 7 6.800 0 2.400-1.100 4.500-2.700 5.700-.500.400-1 .500-1.600.500H9.300c-.600 0-1.100-.100-1.600-.500C6.100 19.800 5 17.700 5 15.300c0-3.900 3-6.800 7-6.800z"/>',
full:'<circle cx="12" cy="12" r="10" opacity=".35"/><path d="M13.500 4 6.500 13.500H11L10.500 20l7-9.500H13z"/>',
abdos:'<rect x="3" y="2" width="18" height="20" rx="6" opacity=".35"/><rect x="7" y="5.500" width="4" height="3.600" rx="1.2"/><rect x="13" y="5.500" width="4" height="3.600" rx="1.2"/><rect x="7" y="10.200" width="4" height="3.600" rx="1.2"/><rect x="13" y="10.200" width="4" height="3.600" rx="1.2"/><rect x="7" y="14.900" width="4" height="3.600" rx="1.2"/><rect x="13" y="14.900" width="4" height="3.600" rx="1.2"/>',
mobilite:'<path d="M12 20c-6 0-9.500-3-10-8 4 0 7 1.500 8.500 4zM12 20c6 0 9.500-3 10-8-4 0-7 1.500-8.500 4z" opacity=".35"/><path d="M12 4c3 2.500 4.500 5.500 4.500 8.500S15 18 12 20c-3-2-4.500-4.500-4.500-7.500S9 6.500 12 4z"/>',
course:'<path d="M3 6.500c1.800.9 3.400.9 5-.5l2.600 4.200c1.400 1.700 3.400 2.500 6 3 2.700.5 4.900 1.500 4.900 3.800H3c-.6 0-1-.4-1-1V8c0-.9.3-1.7 1-1.5z"/><rect x="2" y="18.500" width="19.500" height="2.500" rx="1.2" opacity=".35"/>',
marche:'<ellipse cx="8" cy="8" rx="3.500" ry="5"/><circle cx="8.300" cy="16.500" r="2.500"/><g opacity=".35"><ellipse cx="16.500" cy="11" rx="3.500" ry="5"/><circle cx="16.200" cy="19.500" r="2.500"/></g>',
cardio:'<path d="M12 21.500S2 15.600 2 8.800C2 5.600 4.400 3 7.500 3c1.900 0 3.600 1 4.500 2.600C12.900 4 14.600 3 16.500 3 19.600 3 22 5.600 22 8.800c0 6.800-10 12.700-10 12.700z" opacity=".35"/><path d="M4 11h4l2-4 3.500 8 2-4H20v2h-3.300l-3.400 6.500-3.400-7.800-.7 1.300H4z"/>',
repos:'<path d="M11 3a9 9 0 1 0 10 10.5A7.500 7.500 0 0 1 11 3z"/><g opacity=".35"><circle cx="17" cy="5" r="2"/><circle cx="21" cy="9.500" r="1.3"/></g>'};
const spKind=x=>{if(!x)return'repos';const n=x.name||'';
if(/footing|course|courir|running/i.test(n))return'course';if(/marche|rando/i.test(n))return'marche';
if(/abdo|gainage/i.test(n))return'abdos';if(/jambe|fessier|bas du/i.test(n))return'bas';if(/haut du|bras|dos|épaule|pector/i.test(n))return'haut';if(/full|complet|hiit/i.test(n))return'full';
const t=typeOf(x);return t==='mobilite'||t==='cardio'?t:t==='repos'?'repos':t==='course'||t==='marche'?t:'haut'};
const spIc=(x,cls='')=>{const k=spKind(x);return`<span class="sp-ic ${k} ${cls}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor">${SP_ICONS[k]}</svg></span>`};
const spRow=(act,title,sub,right='›',attrs='',ic='')=>`<button type="button" class="sp-row" data-sp="${act}" ${attrs}>${ic}<span><b>${title}</b>${sub?`<small>${sub}</small>`:''}</span><i>${right}</i></button>`;
const spChips=(act,list,on,extra='')=>`<div class="sp-chips">${list.map(([v,t])=>`<button type="button" class="sp-chip ${on.includes(v)?'on':''}" data-sp="${act}" data-v="${E(v)}" aria-pressed="${on.includes(v)}" ${extra}>${t}</button>`).join('')}</div>`;

/* ——— la semaine : une séance (ou plusieurs) par jour ——— */
const spWeekList=wk=>progAt(wk).filter(p=>!p.from||wk>=p.from);
function spRemove(p,wk){const done=D.life.sessions[wk]?.[p.id],from=done?dayPlus(wk,7):wk;
if(!done&&p.from===wk)D.life.program=D.life.program.filter(x=>x!==p);else p.off=from}
function spAdd(tpl,day,wk){D.life.program.push({id:'p'+uid()+D.life.program.length,tpl:tpl.id,name:tpl.name,type:tpl.type,day,dur:tpl.dur||'',desc:'',from:wk})}
/* value : '' = repos, sinon identifiant de séance ; pid = séance remplacée */
function spSetDay(wk,day,pid,value){const old=D.life.program.find(p=>p.id===pid),tpl=value&&spTpl(value);if(value&&!tpl)return;
if(old)spRemove(old,wk);if(tpl)spAdd(tpl,day,wk);save('life');syncGoal()}
function spPlanner(wk){const list=spWeekList(wk).filter(p=>!p.off),mine=spMine();
const opts=p=>`<option value="">${p?'Repos (retirer)':'Repos'}</option>${p&&!spTpl(p.tpl)?`<option value="keep" selected>${E(p.name)}</option>`:''}${mine.length?`<optgroup label="Mes séances">${mine.map(t=>`<option value="${t.id}" ${p?.tpl===t.id?'selected':''}>${E(t.name)}</option>`).join('')}</optgroup>`:''}<optgroup label="Proposées par ME">${SP_BUILT.map(t=>`<option value="${t.id}" ${p?.tpl===t.id?'selected':''}>${E(t.name)}</option>`).join('')}</optgroup>`;
const select=(day,p,label)=>`<select data-spday="${day}" data-pid="${p?.id||''}" data-wk="${wk}" aria-label="${label}">${opts(p)}</select>`;
return`<div class="sp-plan">${FULLDAYS.map(d=>{const l=list.filter(p=>p.day===d),more=ui.spMore===d;return`<div class="sp-day ${l.length?'on':''}"><b>${d}</b><div>${l.map(p=>select(d,p,'Séance du '+d.toLowerCase())).join('')||select(d,null,'Séance du '+d.toLowerCase())}${l.length&&more?select(d,null,'Autre séance du '+d.toLowerCase()):''}${l.length&&!more?`<button type="button" class="sp-link" data-ui="spMore" data-v="${d}">+ une autre</button>`:''}</div></div>`}).join('')}</div>`}
document.addEventListener('change',e=>{const t=e.target;if(t.dataset?.spday===undefined||t.value==='keep')return;ui.spMore='';spSetDay(t.dataset.wk,t.dataset.spday,t.dataset.pid,t.value);t.blur();later()});
ACT.spView=d=>{ui.spv=d.v;ui.spMore='';ui.spDay='';setTimeout(()=>scrollTo(0,0))};
ACT.spPlan=()=>{ui.spv='today';ui.filter.fit='Séances';ui.spAll=false;ui.spAdd2=false;ui.spDay=FULLDAYS[dow(TODAY())];setTimeout(()=>document.querySelector('.sp-choose')?.scrollIntoView({block:'start'}),60)};

/* ——— onglet Séances ——— */
/* une séance du programme sans modèle retrouve ses exercices par son nom */
const SP_ALIAS={'Bas du corps':'b-bas'};
const spFind=p=>!p?null:p.tpl?spTpl(p.tpl):spMine().find(t=>t.name===p.name)||SP_BUILT.find(t=>t.name===p.name)||spTpl(SP_ALIAS[p.name])||null;
const spDayOpen=d=>{ui.spDay=d;ui.spAll=false;ui.spAdd2=false};
function spChooser(wk,list){const d=ui.spDay;if(!d)return'';const cur=list.filter(x=>dayOf(x,wk)===d),all=[...spMine(),...SP_BUILT],show=ui.spAll?all:all.slice(0,Math.max(4,spMine().length));
const opt=(v,t,sub,on,x)=>`<button type="button" class="sp-opt ${on?'on':''}" data-act="spPickDay" data-v="${v}">${spIc(x)}<span><b>${t}</b>${sub?`<small>${sub}</small>`:''}</span><i>${on?'✓':'+'}</i></button>`;
return`<section class="wide card sp-choose"><div class="row between"><h2>${d}</h2><button type="button" class="x" data-ui="spDay" data-v="" aria-label="Fermer">✕</button></div>
${cur.map(x=>`<div class="sp-planned">${spIc(x)}<span><small>Prévu</small><b>${E(x.name)}</b></span><button type="button" data-act="spUnday" data-id="${x.id}">Retirer</button></div>`).join('')}
${show.map(t=>opt(t.id,E(t.name),spMeta(t),cur.some(x=>spFind(x)?.id===t.id),t)).join('')}${opt('','Repos','',!cur.length)}
<div class="sp-more">${show.length<all.length?'<button type="button" data-ui="spAll" data-v="1">Toutes les séances</button>':''}<button type="button" data-sp="new">+ Créer ma séance</button>${cur.length&&!ui.spAdd2?'<button type="button" data-ui="spAdd2" data-v="1">Ajouter une 2e séance</button>':''}<button type="button" data-act="spView" data-v="lib">Mes séances ›</button></div></section>`}
ACT.spPickDay=d=>{const wk=weekOf(TODAY()),day=ui.spDay,cur=spWeekList(wk).filter(p=>!p.off&&dayOf(p,wk)===day),old=ui.spAdd2?null:cur[0];
const same=cur.find(p=>d.v&&spFind(p)?.id===d.v);if(same){ACT.spUnday({id:same.id});return}
if(!d.v){for(const p of cur)spRemove(p,wk);save('life');syncGoal()}else if(!cur.some(p=>spFind(p)?.id===d.v))spSetDay(wk,day,old?.id,d.v);
ui.spDay='';setTimeout(()=>scrollTo(0,0))};
ACT.spUnday=d=>{const wk=weekOf(TODAY()),p=D.life.program.find(x=>x.id===d.id);if(!p)return;spRemove(p,wk);save('life');syncGoal();toast('Séance retirée')};
function fitWeek(){syncSports();const l=D.life,t=TODAY(),wk=weekOf(t),list=[...spWeekList(wk)].filter(p=>!p.off).sort((a,b)=>FULLDAYS.indexOf(dayOf(a,wk))-FULLDAYS.indexOf(dayOf(b,wk))),ok=p=>!!l.sessions[wk]?.[p.id];
if(ui.spv==='lib'){const f=ui.spf||'Tout',built=SP_BUILT.filter(t=>f==='Tout'||t.place===f);
return`<div class="wide sp-list"><button type="button" class="sp-link sp-back" data-act="spView" data-v="today">‹ Ma séance</button><button type="button" class="sp-btn" data-sp="new">+ Créer ma séance</button><h3>Les miennes</h3>${spMine().map(x=>spRow('detail',E(x.name),spMeta(x),'›',`data-id="${x.id}"`,spIc(x))).join('')||'<p class="muted">Tes séances enregistrées apparaîtront ici.</p>'}<h3>Proposées par ME</h3><div class="sp-chips">${['Tout','Salle','Maison','Course','Mobilité'].map(v=>`<button class="sp-chip ${f===v?'on':''}" data-ui="spf" data-v="${v}">${v}</button>`).join('')}</div>${built.map(x=>spRow('detail',x.name,spMeta(x),'›',`data-id="${x.id}"`,spIc(x))).join('')}</div>`}
const day=FULLDAYS[dow(t)],todays=list.filter(p=>dayOf(p,wk)===day),p=todays.find(x=>!ok(x))||todays[0],tp=spFind(p),next=list.find(x=>FULLDAYS.indexOf(dayOf(x,wk))>dow(t)&&!ok(x));
const top=`<div class="wide sp-top"><button type="button" data-filter="fit" data-v="Progrès">Progrès ›</button></div>`;
let main;
if(p){const log=l.log.find(x=>x.sid===p.id&&x.wk===wk),done=ok(p),hasEx=!!tp?.ex.length;
const meta=tp?[tp.ex.length?`${tp.ex.length} exercice${tp.ex.length>1?'s':''}`:spTypeName(tp.type),tp.dur?tp.dur+' min':''].filter(Boolean).join(' · '):[typeInfo(typeOf(p))[1],p.dur?p.dur+' min':''].filter(Boolean).join(' · ');
const feel=log?`<div class="sp-feel"><span>Ressenti</span>${['Facile','Bien','Difficile'].map(f=>`<button class="${log.feel===f?'on':''}" data-act="feel" data-id="${p.id}" data-v="${f}">${f}</button>`).join('')}</div>`:'';
main=`<section class="wide sp-hero sp-now"><div class="sp-dayhead">${spIc(p,'big')}<div><small>${done?'Séance faite ✓':'Ta séance du jour'}</small><h2>${E(p.name)}</h2><p>${meta}</p></div></div>${!tp&&p.desc?`<p>${E(p.desc)}</p>`:''}
${done?feel:`<button type="button" class="sp-btn lime" data-sp="start" data-pid="${p.id}">${hasEx?'Commencer la séance':'Lancer le chrono'}</button>`}
<div class="sp-more">${tp?`<button type="button" data-sp="detail" data-id="${tp.id}">Voir la fiche</button>`:''}${done?`<button type="button" data-sp="start" data-pid="${p.id}">Refaire</button><button type="button" data-act="sess" data-id="${p.id}">Annuler « faite »</button>`:`<button type="button" data-act="spPlan">Changer</button>${dow(t)<6?`<button type="button" data-act="sessMove" data-id="${p.id}" data-w="${wk}">Décaler</button>`:''}<button type="button" data-act="sess" data-id="${p.id}">Déjà faite</button>`}</div></section>`}
else main=`<section class="wide sp-hero sp-now">${spIc(null,'big')}<small>Aujourd’hui</small><h2>${list.length?'Repos':'Ta semaine est vide'}</h2><p>${list.length?next?`Prochaine séance : ${E(next.name)}, ${dayOf(next,wk).toLowerCase()}.`:'Aucune autre séance prévue cette semaine.':'Touche un jour pour choisir tes séances.'}</p><button type="button" class="sp-btn lime" data-act="spPlan">${list.length?'Faire une séance quand même':'Choisir ma séance'}</button></section>`;
const done=sessionsIn(wk),n=list.length?sessionGoal(wk):0,others=todays.filter(x=>x!==p);
const week=`<section class="wide card sp-wk"><div class="row between"><b>Cette semaine</b>${n?`<span class="muted">${done} sur ${n}</span>`:''}</div><div class="sp-days">${FULLDAYS.map((d,i)=>{const s=list.filter(x=>dayOf(x,wk)===d),all=s.length&&s.every(ok);
return`<button type="button" class="${i===dow(t)?'now':''} ${all?'done':s.length?'plan':''} ${ui.spDay===d?'sel':''}" data-act="spDayOpen" data-v="${d}" aria-label="${d} : ${s.length?s.map(x=>E(x.name)).join(', ')+(all?', faite':''):'repos'}"><i aria-hidden="true">${all?'✓':''}</i><span>${d.slice(0,3)}</span></button>`}).join('')}</div><p class="muted">Touche un jour pour voir, changer ou retirer sa séance.</p></section>`;
const todayId=tp?.id,offer=[...spMine(),...SP_BUILT].filter(x=>x.id!==todayId).slice(0,Math.max(4,spMine().length));
const shelf=`<div class="wide sp-shelf"><div class="row between"><h2>Séances à planifier</h2><button type="button" class="sp-all" data-act="spView" data-v="lib">Tout voir ›</button></div>${offer.map(x=>`<div class="sp-offer"><button type="button" data-sp="detail" data-id="${x.id}">${spIc(x)}<span><b>${E(x.name)}</b><small>${[spTypeName(x.type),x.dur?x.dur+' min':''].filter(Boolean).join(' · ')}</small></span></button><button type="button" class="sp-planbtn" data-sp="plan" data-id="${x.id}" aria-label="Planifier ${E(x.name)}">Planifier</button></div>`).join('')}</div>`;
return top+main+(others.length?`<div class="wide sp-list">${others.map(x=>spRow('start',E(x.name),'Aussi aujourd’hui',ok(x)?'✓':'›',`data-pid="${x.id}"`,spIc(x))).join('')}</div>`:'')+week+spChooser(wk,list)+shelf}
ACT.spDayOpen=d=>{spDayOpen(ui.spDay===d.v?'':d.v);if(ui.spDay)setTimeout(()=>document.querySelector('.sp-choose')?.scrollIntoView({behavior:'smooth',block:'nearest'}),60)};

/* ——— suivi (en tête de l'onglet Progrès) ——— */
function spStats(){const l=D.life,t=TODAY(),m=t.slice(0,7),wk=weekOf(t),mins=l.log.filter(x=>x.d?.startsWith(m)).reduce((a,x)=>a+N(x.dur),0),ses=sportTotal(m),
weeks=[...Array(6)].map((_,i)=>dayPlus(wk,-7*(5-i))),counts=weeks.map(sessionsIn),max=Math.max(1,...counts),best=new Map;
for(const e of [...l.log].sort((a,b)=>a.d.localeCompare(b.d)))for(const x of e.x||[]){const v=Math.max(0,...x.sets.map(s=>x.unit==='s'?N(s.reps):N(s.kg)||0)),r=Math.max(0,...x.sets.map(s=>N(s.reps))),key=x.n,cur=best.get(key),val=v||r,unit=x.unit==='s'?'s':v?'kg':'rép.';
if(!cur||cur.unit!==unit)best.set(key,{first:val,best:val,unit});else cur.best=Math.max(cur.best,val)}
return`<div class="wide sp-stats"><div class="lime"><b>${ses}</b><span>séance${ses>1?'s':''} ce mois-ci</span></div><div><b>${mins>=60?Math.floor(mins/60)+' h '+String(mins%60).padStart(2,'0'):mins+' min'}</b><span>d’activité</span></div></div>`
+card('Mes 6 dernières semaines',`<div class="regul">${weeks.map((w,i)=>`<div class="${i===5?'now':''}"><b>${counts[i]}</b><i style="height:${Math.round(counts[i]/max*64)+10}px"></i><span>S${isoWeek(w)}</span></div>`).join('')}</div>`,'wide regcard')
+card('Par exercice',[...best].map(([n,b])=>`<div class="li"><span class="grow">${E(n)}<br><span class="muted">Meilleur : ${String(b.best).replace('.',',')} ${b.unit}</span></span>${b.best>b.first?`<b>+ ${String(R(b.best-b.first)).replace('.',',')} ${b.unit}</b>`:''}</div>`).join('')||empty('Tes progrès apparaîtront après ta première séance guidée.'),'wide')}
const spOldProgress=fitProgress;fitProgress=()=>spStats()+spOldProgress();

/* ——— écrans plein écran ——— */
let sp=null,spTick=0;
/* repères d'exécution, affichés dans le mode guidé */
/* repères d’exécution, affichés dans le mode guidé (trois consignes séparées par |) */
const SP_HOW={'Squat':'Pieds à la largeur des épaules.|Descends comme pour t’asseoir.|Garde le dos droit.','Fentes':'Fais un grand pas en avant.|Descends à la verticale.|Genou avant au-dessus du pied.','Presse à cuisses':'Dos collé au dossier.|Pousse avec les talons.|Ne verrouille pas les genoux.','Soulevé de terre jambes tendues':'Jambes presque tendues.|Garde le dos plat.|Pousse les hanches vers l’arrière.','Mollets debout':'Monte sur la pointe des pieds.|Marque un temps en haut.|Redescends lentement.','Hip thrust':'Haut du dos posé sur le banc.|Pousse dans les talons.|Serre les fessiers en haut.','Pont fessier':'Dos au sol, pieds à plat.|Monte les hanches.|Serre les fessiers en haut.','Kickback':'Serre les abdos.|Pousse la jambe vers l’arrière.|Ne cambre pas.','Abduction de hanche':'Écarte la jambe sur le côté.|Garde le bassin stable.|Reviens lentement.','Rowing':'Garde le dos plat.|Tire les coudes vers l’arrière.|Serre les omoplates.','Tirage vertical':'Buste droit.|Amène la barre vers la poitrine.|Remonte en contrôlant.','Superman':'À plat ventre.|Décolle bras et jambes.|Regarde vers le sol.','Pompes':'Corps bien aligné.|Coudes proches du buste.|Sur les genoux, ça compte aussi.','Développé haltères':'Dos stable sur le banc.|Pousse au-dessus de la poitrine.|Redescends en contrôlant.','Écarté haltères':'Bras légèrement fléchis.|Ouvre puis referme.|Contrôle le mouvement.','Développé épaules':'Serre les abdos.|Pousse au-dessus de la tête.|Ne cambre pas.','Élévations latérales':'Monte les bras sur les côtés.|Arrête-toi aux épaules.|Sans élan.','Curl biceps':'Coudes près du corps.|Monte les avant-bras.|Ne balance pas le buste.','Extension triceps':'Garde les coudes fixes.|Tends les bras.|Reviens lentement.','Dips sur chaise':'Mains au bord d’une chaise stable.|Plie les coudes vers l’arrière.|Remonte en poussant.','Gainage':'Sur les avant-bras.|Corps bien aligné.|Respire calmement.','Gainage latéral':'Sur un avant-bras.|Hanches hautes.|Change de côté à chaque série.','Crunch':'Bas du dos au sol.|Décolle les épaules.|Souffle en montant.','Relevé de jambes':'Bas du dos collé au sol.|Monte les jambes.|Redescends lentement.','Chat-vache':'À quatre pattes.|Arrondis puis creuse le dos.|Suis ton souffle.','Posture de l’enfant':'Fesses vers les talons.|Bras devant.|Relâche.','Étirement des hanches':'Un genou au sol.|Avance doucement le bassin.|Respire.','Rotation du buste':'Bassin fixe.|Tourne le haut du corps.|Change de côté.','Étirement ischio-jambiers':'Jambe tendue.|Penche le buste, dos droit.|Sans forcer.','Ouverture des épaules':'Mains jointes dans le dos.|Ouvre la poitrine.|En douceur.'};
const spGroup=n=>SP_EX.find(e=>e[0]===n)?.[1]||'';
const spExIc=(n,cls)=>{const g=spGroup(n),k={Jambes:'bas',Fessiers:'bas',Dos:'haut',Pectoraux:'haut','Épaules':'haut',Bras:'haut',Abdos:'abdos','Mobilité':'mobilite'}[g]||'full';
return`<span class="sp-ic ${k} ${cls}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor">${SP_ICONS[k]}</svg></span>`};
const spPlace=t=>({Salle:'En salle',Maison:'À la maison',Course:'Dehors','Mobilité':'Partout'}[t.place]||'');
const spBox=(()=>{const e=document.createElement('div');e.id='sport-ov';e.hidden=true;e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');document.body.appendChild(e);return e})();
const spStore=()=>{try{sp?.screen==='run'||sp?.screen==='free'?localStorage.setItem('me-sport-run',JSON.stringify(sp)):0}catch(e){}};
const spForget=()=>{try{localStorage.removeItem('me-sport-run')}catch(e){}};
const spHead=(left,right='',act='close')=>`<div class="sp-head"><button type="button" data-sp="${act}">${left}</button><span>${right}</span></div>`;
const spTitle=(t,s='')=>`<h1>${t}</h1>${s?`<p class="muted">${s}</p>`:''}`;
const spStep=(k,label,v,i=-1)=>`<div class="sp-step"><span>${label}</span><div><button type="button" data-sp="step" data-k="${k}" data-v="-1" data-i="${i}" aria-label="Moins : ${label}">−</button><b>${v}</b><button type="button" data-sp="step" data-k="${k}" data-v="1" data-i="${i}" aria-label="Plus : ${label}">+</button></div></div>`;
const spClock=s=>{s=Math.max(0,Math.round(s));const h=Math.floor(s/3600);return(h?h+':'+String(Math.floor(s/60)%60).padStart(2,'0'):Math.floor(s/60))+':'+String(s%60).padStart(2,'0')};
const spElapsed=()=>(Date.now()-sp.t0)/1000;
const spRunSecs=()=>sp.acc+(sp.since?(Date.now()-sp.since)/1000:0);
const spBars=(n,on)=>`<div class="sp-prog">${[...Array(n)].map((_,i)=>`<i class="${i<on?'on':''}"></i>`).join('')}</div>`;
const spQty=x=>`${x.sets[0].reps} ${x.unit==='s'?'secondes':'répétitions'}`;
function spRest(){const x=sp.ex[sp.i],k=x.sets.findIndex(s=>!s.done),n=sp.trans&&sp.ex[sp.i+1],kg=n&&n.sets[0].kg;
const next=n?`<small>Exercice suivant · ${sp.i+2} sur ${sp.ex.length}</small><strong>${E(n.n)}</strong><span>${n.sets.length} série${n.sets.length>1?'s':''} × ${E(spQty(n))}${kg?` · dernière charge : ${E(kg)} kg`:''}</span>`
:k<0?'':`<small>Ensuite</small><strong>${E(x.n)}</strong><span>Série ${k+1} sur ${x.sets.length} · ${E(x.sets[k].reps)} ${x.unit==='s'?'secondes':'répétitions'}</span>`;
return`<div class="sp-rest"><div class="sp-restin">${spHead('‹ Quitter',`<span data-clock>${spClock(spElapsed())}</span>`,'quit')}${spBars(x.sets.length,x.sets.filter(s=>s.done).length)}
<div class="sp-timer"><small>${n?'Repos avant la suite':'Repos'}</small><b data-rest>${spClock((sp.restEnd-Date.now())/1000)}</b><p>Respire, tu as le temps.</p></div>
${next?`<div class="sp-next">${next}</div>`:''}<div class="sp-two"><button data-sp="more">+ 15 s</button><button class="lime" data-sp="skip">Passer</button></div>${n?'<button type="button" class="sp-link" data-sp="stay">Revenir à l’exercice</button>':''}</div></div>`}
/* fin d’un repos : après un changement d’exercice, on avance tout seul */
function spRestDone(){const move=sp.trans;sp.restEnd=0;sp.trans=false;if(move){sp.i++;spBox.scrollTop=0}spStore();spPaint();if(move)spBox.scrollTop=0}
function spChange(){const gap=sp.gap??120;sp.trans=true;if(!gap){spRestDone();return}sp.restEnd=Date.now()+gap*1000;spStore();spPaint()}
const SP_SCREENS={
detail(){const t=spTpl(sp.id);const stat=(v,l)=>v?`<div><b>${v}</b><span>${l}</span></div>`:'';
return spHead('‹ Retour')+`<div class="sp-card sp-intro"><div class="sp-dayhead">${spIc(t,'big')}<div><h1>${E(t.name)}</h1><p class="muted">${[spTypeName(t.type),spPlace(t)].filter(Boolean).join(' · ')}</p></div></div><div class="sp-figs">${stat(t.dur,'minutes')}${stat(t.ex.length,'exercice'+(t.ex.length>1?'s':''))}${stat(t.ex.reduce((a,x)=>a+x.sets,0),'séries')}</div></div>`
+(t.ex.length?`<h2 class="sp-h">Programme</h2><div class="sp-list">${t.ex.map((x,i)=>`<div class="sp-prow"><i>${i+1}</i><span><b>${E(x.n)}</b><small>${[spSets(x),spGroup(x.n).toLowerCase(),x.rest?'repos '+x.rest+' s':''].filter(Boolean).join(' · ')}</small></span></div>`).join('')}</div>`:'')
+(t.ex.length>1?`<p class="muted">Repos entre deux exercices : ${spGap(t)?spClock(spGap(t)):'aucun'}</p>`:'')
+`<div class="sp-foot"><button class="sp-btn" data-sp="start" data-id="${t.id}">${t.ex.length?'▶ Lancer la séance':'▶ Lancer le chrono'}</button><button class="sp-btn soft" data-sp="plan" data-id="${t.id}">Planifier</button><button class="sp-link" data-sp="edit" data-id="${t.id}">${t.built?'Personnaliser':'Modifier'}</button>${t.built?'':`<button class="sp-link" data-sp="del" data-id="${t.id}">${sp.sure?'Toucher encore pour supprimer':'Supprimer'}</button>`}</div>`},
plan(){const t=spTpl(sp.id),wk=weekOf(TODAY()),list=spWeekList(wk).filter(p=>!p.off),on=d=>list.filter(p=>dayOf(p,wk)===d),day=sp.day,cur=on(day),same=cur.find(p=>spFind(p)?.id===t.id),low=day.toLowerCase();
return spHead(sp.back?'‹ Retour':'✕ Fermer','',sp.back?'toBack':'close')+`<div class="sp-card"><h1>Planifier</h1><div class="sp-dayhead">${spIc(t)}<div><b>${E(t.name)}</b><p class="muted">${[spTypeName(t.type),t.dur?t.dur+' min':''].filter(Boolean).join(' · ')}</p></div></div><b>Quel jour ?</b><div class="sp-week7">${FULLDAYS.map(d=>`<button type="button" class="${d===day?'on':''} ${on(d).length?'busy':''}" data-sp="planDay" data-v="${d}" aria-pressed="${d===day}" aria-label="${d}">${d[0]}</button>`).join('')}</div>
<p class="muted">${same?`Déjà prévue ${low}.`:cur.length?`${day} : ${cur.map(p=>E(p.name)).join(', ')} déjà prévu.`:`${day} est libre.`} Les séances reviennent chaque semaine.</p>
${same?`<button class="sp-btn soft" data-sp="planOff" data-id="${same.id}">Retirer de ${low}</button>`:cur.length?`<button class="sp-btn" data-sp="planSwap">Remplacer</button><button class="sp-btn soft" data-sp="planAdd">Ajouter en plus</button>`:`<button class="sp-btn" data-sp="planAdd">Ajouter à ${low}</button>`}</div>`},
edit(){const d=sp.draft;syncSports();return spHead('‹ Retour','',sp.back?'toBack':'close')+spTitle('Ma séance.','Compose-la, puis garde-la pour la refaire.')
+`<div class="sp-card"><label>Nom<input data-spk="name" value="${E(d.name)}" placeholder="Ex. : Fessiers à la maison" maxlength="60"></label><label>Sport<select data-spk="type">${STYPES.filter(t=>t[0]!=='repos').map(t=>`<option value="${t[0]}" ${t[0]===d.type?'selected':''}>${t[1]}</option>`).join('')}</select></label><label>Durée en minutes (facultatif)<input data-spk="dur" inputmode="numeric" value="${E(d.dur||'')}"></label>${spStep('between','Repos entre deux exercices',spClock(d.between))}</div>`
+`<h3>Exercices</h3><div class="sp-list">${d.ex.map((x,i)=>sp.openEx===i?`<div class="sp-card"><b>${E(x.n)}</b>${spStep('sets','Séries',x.sets,i)}${spStep('reps',x.unit==='s'?'Secondes':'Répétitions',x.reps,i)}${spStep('rest','Repos',x.rest+' s',i)}<div class="sp-two"><button data-sp="up" data-i="${i}" ${i?'':'disabled'}>Monter</button><button data-sp="rm" data-i="${i}">Retirer</button></div><button class="sp-link" data-sp="openEx" data-i="-1">OK</button></div>`:spRow('openEx',E(x.n),`${spSets(x)} · repos ${x.rest} s`,'Modifier',`data-i="${i}"`)).join('')||'<p class="muted">Ajoute tes exercices. Pour la course ou la marche, tu peux laisser vide.</p>'}</div><button class="sp-btn sage" data-sp="pick">+ Ajouter un exercice</button>`
+`<div class="sp-field"><b>Jours (facultatif)</b>${spChips('draftDay',FULLDAYS.map(d=>[d,d.slice(0,3)]),sp.days)}</div><div class="sp-foot"><button class="sp-btn" data-sp="saveTpl">Enregistrer ma séance</button></div>`},
pick(){const q=(sp.q||'').toLowerCase(),g=sp.g||'';return spHead('‹ Ma séance','','toEdit')+spTitle('Ajouter un exercice.')
+`<input class="sp-search" data-spk="q" value="${E(sp.q||'')}" placeholder="Chercher, ou écrire le tien" aria-label="Chercher un exercice">`+spChips('group',SP_GROUPS.map(x=>[x,x]),[g])
+`<div class="sp-list">${SP_EX.filter(x=>(!g||x[1]===g)&&(!q||x[0].toLowerCase().includes(q))).map(x=>spRow('addEx',x[0],x[1],sp.draft.ex.some(e=>e.n===x[0])?'✓':'+',`data-v="${E(x[0])}"`)).join('')}</div><button class="sp-btn sage sp-own" data-sp="addOwn" ${q?'':'hidden'}>Ajouter « <span>${E(sp.q||'')}</span> »</button><div class="sp-foot"><button class="sp-btn" data-sp="toEdit">Terminé</button></div>`},
run(){const x=sp.ex[sp.i],k=x.sets.findIndex(s=>!s.done),last=sp.i===sp.ex.length-1,sec=x.unit==='s',s=x.sets[k];
const tile=(key,label,mode)=>`<label><input data-spk="${key}" data-i="${k}" inputmode="${mode}" value="${E(s[key])}" placeholder="—"><span>${label}</span></label>`;
return spHead('‹ Quitter',`<span data-clock>${spClock(spElapsed())}</span>`,'quit')+spBars(x.sets.length,k<0?x.sets.length:k+1)
+`<div class="sp-media">${spExIc(x.n,'huge')}</div>`
+`<div class="sp-exo"><h1>${E(x.n)}</h1><b>${k<0?'Toutes les séries sont faites ✓':`Série ${k+1} sur ${x.sets.length}`}</b><small>Exercice ${sp.i+1} sur ${sp.ex.length} · ${E(sp.name)}</small></div>`
+(SP_HOW[x.n]?`<ul class="sp-tips">${SP_HOW[x.n].split('|').map(t=>`<li>${t}</li>`).join('')}</ul>`:'')
+(k<0?'':`<div class="sp-tiles">${tile('reps',sec?'secondes':'répétitions','numeric')}${sec?'':tile('kg','charge en kg','decimal')}</div>`)
+(x.sets.some(v=>v.done)?`<div class="sp-dones">${x.sets.map((v,j)=>v.done?`<button type="button" data-sp="check" data-i="${j}" aria-label="Annuler la série ${j+1}">✓ ${E(v.reps)}${sec?' s':''}${v.kg&&!sec?' · '+E(v.kg)+' kg':''}</button>`:'').join('')}</div>`:'')
+(x.last?`<small class="muted sp-lastline">La dernière fois : ${E(x.last)}</small>`:'')
+`<div class="sp-foot"><button class="sp-btn" data-sp="${k<0?'nextEx':'check'}" data-i="${k}">${k<0?(last?'Terminer la séance':'Exercice suivant'):'Série faite'}</button><div class="sp-more">${sp.i?'<button data-sp="prevEx">Précédent</button>':''}<button data-sp="addSet">+ une série</button>${k<0?'':`<button data-sp="passEx">${last?'Terminer':'Passer l’exercice'}</button>`}</div></div>`
+(sp.restEnd?spRest():'')},
free(){return spHead('✕ Quitter','','quit')+spTitle(E(sp.name),'Note ce que tu veux, tout est facultatif.')
+`<div class="sp-chrono"><small>Chrono</small><b data-chrono>${spClock(spRunSecs())}</b><button class="sp-btn lime" data-sp="chrono">${sp.since?'Pause':sp.acc?'Reprendre':'Démarrer'}</button></div>`
+`<div class="sp-two sp-fields"><label>Durée (min)<input data-spk="min" inputmode="numeric" value="${E(sp.min)}" placeholder="${spRunSecs()>=60?Math.round(spRunSecs()/60):'—'}"></label><label>Distance (km)<input data-spk="km" inputmode="decimal" value="${E(sp.km)}" placeholder="—"></label></div>`
+`<div class="sp-field"><b>Ressenti</b>${spChips('freeFeel',['Facile','Bien','Difficile'].map(f=>[f,f]),[sp.feel])}</div><div class="sp-foot"><button class="sp-btn" data-sp="finishFree">Enregistrer</button></div>`},
end(){return`<div class="sp-mid">${spTitle('Séance terminée.','Bravo, c’est noté.')}<div class="sp-stats three">${sp.stats.map(([v,t],i)=>`<div class="${['lime','sage',''][i]}"><b>${v}</b><span>${t}</span></div>`).join('')}</div><div class="sp-field"><b>Comment c’était ?</b>${spChips('endFeel',['Facile','Bien','Difficile'].map(f=>[f,f]),[sp.feel])}</div>`
+(sp.keep?`<div class="sp-card"><b>${sp.saved?'Enregistrée dans « Les miennes » ✓':'Garder cette séance ?'}</b>${sp.saved?'':`<label>Nom<input data-spk="keepName" value="${E(sp.keep.name)}" maxlength="60"></label><button class="sp-btn sage" data-sp="keep">Enregistrer comme ma séance</button>`}</div>`:'')+`</div><div class="sp-foot"><button class="sp-btn" data-sp="close">Terminer</button></div>`}};
function spPaint(){if(!sp){spBox.hidden=true;spBox.innerHTML='';document.body.classList.remove('sp-on');return}
const y=spBox.dataset.screen===sp.screen?spBox.scrollTop:0;spBox.dataset.screen=sp.screen;spBox.hidden=false;document.body.classList.add('sp-on');spBox.innerHTML=`<div class="sp-in">${SP_SCREENS[sp.screen]()}</div>`;spBox.scrollTop=y}
function spClose(){sp=null;clearInterval(spTick);spTick=0;spForget();spPaint();render()}
function spClockOn(){if(spTick)return;spTick=setInterval(()=>{if(!sp)return;if(sp.screen==='run'){spBox.querySelectorAll('[data-clock]').forEach(c=>c.textContent=spClock(spElapsed()));
if(sp.restEnd){const left=(sp.restEnd-Date.now())/1000;if(left<=0){navigator.vibrate?.(200);spRestDone()}else{const r=spBox.querySelector('[data-rest]');if(r)r.textContent=spClock(left)}}}
else if(sp.screen==='free'&&sp.since){const c=spBox.querySelector('[data-chrono]');if(c)c.textContent=spClock(spRunSecs())}},500)}
/* charges et répétitions notées la dernière fois */
function spLast(name){const l=[...D.life.log].sort((a,b)=>a.d.localeCompare(b.d));for(let i=l.length-1;i>=0;i--){const x=l[i].x?.find(x=>x.n===name);if(x&&x.sets.length)return x}return null}
function spStart(tpl,prog){const name=prog?.name||tpl.name,base={pid:prog?.id||'',tid:tpl?.id||'',name,type:tpl?.type||typeOf(prog),feel:''};
if(!tpl||!tpl.ex.length)sp={...base,screen:'free',acc:0,since:0,min:'',km:''};
else sp={...base,screen:'run',i:0,gap:spGap(tpl),trans:false,t0:Date.now(),restEnd:0,built:!!tpl.built,changed:false,ex:tpl.ex.map(x=>{const last=spLast(x.n),unit=x.unit||'reps';
return{n:x.n,rest:x.rest,unit,plan:{sets:x.sets,reps:x.reps},last:last?last.sets.map(s=>(s.kg?s.kg+' kg × ':'')+s.reps+(unit==='s'?' s':'')).join(' · '):'',sets:[...Array(x.sets)].map((_,i)=>({kg:last?.sets[i]?.kg??last?.sets.at(-1)?.kg??'',reps:x.reps,done:false}))}})};
spStore();spClockOn();spPaint()}
/* coche la séance prévue ; hors programme, elle compte quand même comme une séance */
function spRecord(extra){const t=TODAY(),wk=weekOf(t);let p=D.life.program.find(x=>x.id===sp.pid);
p??=spWeekList(wk).find(x=>x.tpl&&x.tpl===sp.tid&&dayOf(x,wk)===FULLDAYS[dow(t)]&&!D.life.sessions[wk]?.[x.id]);
const e={id:uid(),d:t,s:sp.name,wk,feel:'',...extra};
if(p){(D.life.sessions[wk]??={})[p.id]=true;e.sid=p.id;e.s=p.day+' · '+p.name;D.life.log=D.life.log.filter(x=>!(x.sid===p.id&&x.wk===wk&&!x.x&&!x.km))}else e.extra=true;
D.life.log.push(e);save('life');syncGoal();return e.id}
function spFinish(){const done=sp.ex.map(x=>({n:x.n,unit:x.unit,rest:x.rest,sets:x.sets.filter(s=>s.done).map(s=>({kg:String(s.kg).trim(),reps:N(s.reps)}))})).filter(x=>x.sets.length);
if(!done.length){spClose();toast('Aucune série cochée : rien n’a été noté');return}
const mins=Math.max(1,Math.round(spElapsed()/60)),series=done.reduce((a,x)=>a+x.sets.length,0),changed=sp.changed||sp.ex.some(x=>x.sets.length!==x.plan.sets||x.sets.some(s=>N(s.reps)!==x.plan.reps));
const id=spRecord({dur:mins,x:done});
const keep=sp.built||changed?{name:sp.built?sp.name:sp.name+' (variante)',type:sp.type,dur:mins,between:sp.gap,ex:sp.ex.map(x=>({n:x.n,unit:x.unit,rest:x.rest,sets:x.sets.length,reps:N(x.sets[0].reps)||x.plan.reps}))}:null;
sp={screen:'end',log:id,feel:'',keep,saved:false,stats:[[mins,'minutes'],[done.length,'exercice'+(done.length>1?'s':'')],[series,'série'+(series>1?'s':'')]]};spForget();spPaint()}
const spDraft=t=>({id:t&&!t.built?t.id:'',name:t?.name||'',type:t?.type||'renfo',dur:t?.dur||'',between:spGap(t),ex:spCopy(t?.ex||[])});
const spEdit=(t,back)=>{const wk=weekOf(TODAY());sp={screen:'edit',back,id:t?.id,draft:spDraft(t),days:t&&!t.built?spWeekList(wk).filter(p=>p.tpl===t.id).map(p=>p.day):[],openEx:-1};spPaint()};
function spToggleDay(tpl,day){const wk=weekOf(TODAY()),cur=spWeekList(wk).find(p=>p.day===day&&p.tpl===tpl.id);if(cur)spRemove(cur,wk);else spAdd(tpl,day,wk);save('life');syncGoal()}
const SPA={
close:()=>spClose(),
detail:d=>{sp={screen:'detail',id:d.id};spPaint()},
new:()=>spEdit(null),
edit:d=>spEdit(spTpl(d.id),true),
toBack:()=>{sp={screen:'detail',id:sp.id};spPaint()},
plan:d=>{const wk=weekOf(TODAY()),busy=spWeekList(wk).filter(p=>!p.off).map(p=>dayOf(p,wk)),day=FULLDAYS.find((x,i)=>i>=dow(TODAY())&&!busy.includes(x))||FULLDAYS[dow(TODAY())];
sp={screen:'plan',id:d.id,day,back:sp?.screen==='detail'};spPaint()},
planDay:d=>{sp.day=d.v;spPaint()},
planAdd:()=>{const day=sp.day;spAdd(spTpl(sp.id),day,weekOf(TODAY()));save('life');syncGoal();spClose();toast('Ajoutée à '+day.toLowerCase())},
planSwap:()=>{const day=sp.day,wk=weekOf(TODAY());for(const p of spWeekList(wk).filter(p=>!p.off&&dayOf(p,wk)===day))spRemove(p,wk);spAdd(spTpl(sp.id),day,wk);save('life');syncGoal();spClose();toast('Séance remplacée')},
planOff:d=>{const p=D.life.program.find(x=>x.id===d.id);if(p)spRemove(p,weekOf(TODAY()));save('life');syncGoal();spClose();toast('Séance retirée')},
start:d=>{const p=d.pid&&D.life.program.find(x=>x.id===d.pid);spStart(p?spFind(p):spTpl(d.id),p||null)},
toDay:d=>{spToggleDay(spTpl(sp.id),d.v);spPaint()},
del:d=>{if(!sp.sure){sp.sure=true;spPaint();return}const wk=weekOf(TODAY());for(const p of spWeekList(wk).filter(p=>p.tpl===d.id))spRemove(p,wk);D.life.templates=spMine().filter(t=>t.id!==d.id);save('life');syncGoal();spClose();toast('Séance supprimée')},
openEx:d=>{sp.openEx=+d.i;spPaint()},
step:d=>{if(d.k==='between'){sp.draft.between=Math.min(600,Math.max(0,sp.draft.between+15*+d.v));spPaint();return}const x=sp.draft.ex[+d.i],k=d.k,s=k==='rest'?15:k==='reps'&&x.unit==='s'?5:1,min={sets:1,reps:1,rest:0}[k],max={sets:12,reps:600,rest:600}[k];x[k]=Math.min(max,Math.max(min,x[k]+s*+d.v));spPaint()},
up:d=>{const i=+d.i,a=sp.draft.ex;[a[i-1],a[i]]=[a[i],a[i-1]];sp.openEx=i-1;spPaint()},
rm:d=>{sp.draft.ex.splice(+d.i,1);sp.openEx=-1;spPaint()},
pick:()=>{sp.screen='pick';sp.q='';spPaint()},
toEdit:()=>{sp.screen='edit';sp.openEx=-1;spPaint()},
group:d=>{sp.g=sp.g===d.v?'':d.v;spPaint()},
addEx:d=>{const a=sp.draft.ex,i=a.findIndex(x=>x.n===d.v);if(i<0)a.push(spEx(d.v));else a.splice(i,1);spPaint()},
addOwn:()=>{const n=sp.q.trim();if(!n)return;sp.draft.ex.push(spEx(n));sp.screen='edit';sp.openEx=sp.draft.ex.length-1;spPaint()},
draftDay:d=>{const i=sp.days.indexOf(d.v);if(i<0)sp.days.push(d.v);else sp.days.splice(i,1);spPaint()},
saveTpl:()=>{const d=sp.draft,wk=weekOf(TODAY());if(!d.name.trim()){toast('Donne un nom à ta séance');spBox.querySelector('[data-spk=name]').focus();return}
const t={id:d.id||'t'+uid(),name:d.name.trim(),type:d.type,dur:N(d.dur)||'',between:d.between,ex:d.ex},list=spMine(),i=list.findIndex(x=>x.id===t.id);if(i<0)list.push(t);else list[i]=t;
for(const p of spWeekList(wk).filter(p=>p.tpl===t.id)){Object.assign(p,{name:t.name,type:t.type,dur:t.dur});if(!sp.days.includes(p.day))spRemove(p,wk)}
const has=spWeekList(wk).filter(p=>p.tpl===t.id).map(p=>p.day);for(const day of sp.days)if(!has.includes(day))spAdd(t,day,wk);
save('life');syncGoal();ui.spv='lib';spClose();toast('Séance enregistrée ✓')},
check:d=>{const x=sp.ex[sp.i],s=x.sets[+d.i];s.done=!s.done;if(s.done)for(const v of x.sets.slice(+d.i+1))if(!v.done&&s.kg!=='')v.kg=s.kg;const left=x.sets.some(s=>!s.done);sp.trans=false;sp.restEnd=0;if(s.done&&!left&&sp.i<sp.ex.length-1){spChange();return}if(s.done&&left&&x.rest)sp.restEnd=Date.now()+x.rest*1000;spStore();spPaint()},
addSet:()=>{const x=sp.ex[sp.i],l=x.sets.at(-1);x.sets.push({kg:l.kg,reps:l.reps,done:false});spStore();spPaint()},
more:()=>{sp.restEnd+=15000;spStore();spPaint()},
skip:()=>spRestDone(),
stay:()=>{sp.restEnd=0;sp.trans=false;spStore();spPaint()},
passEx:()=>{if(sp.i<sp.ex.length-1)spChange();else spFinish()},
nextEx:()=>{if(sp.i<sp.ex.length-1){sp.i++;sp.restEnd=0;spBox.scrollTop=0;spStore();spPaint()}else spFinish()},
prevEx:()=>{sp.i--;sp.restEnd=0;sp.trans=false;spStore();spPaint()},
quit:(d,b)=>{const started=sp.screen==='run'?sp.ex.some(x=>x.sets.some(s=>s.done)):spRunSecs()>0||sp.km||sp.min;if(!started){spClose();return}
if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Toucher encore : quitter sans noter';return}spClose()},
chrono:()=>{if(sp.since){sp.acc=spRunSecs();sp.since=0}else sp.since=Date.now();spStore();spPaint()},
freeFeel:d=>{sp.feel=sp.feel===d.v?'':d.v;spStore();spPaint()},
finishFree:()=>{const mins=N(sp.min)||Math.round(spRunSecs()/60),km=N(sp.km);spRecord({dur:mins||'',km:km||'',feel:sp.feel});spClose();toast('Séance notée ✓')},
endFeel:d=>{sp.feel=d.v;const e=D.life.log.find(x=>x.id===sp.log);if(e){e.feel=d.v;save('life')}spPaint()},
keep:()=>{const k=sp.keep,t={id:'t'+uid(),...k,name:k.name.trim()||'Ma séance'};spMine().push(t);
/* les jours prévus passent à la séance gardée */
const e=D.life.log.find(x=>x.id===sp.log),p=e&&D.life.program.find(x=>x.id===e.sid);if(p)Object.assign(p,{tpl:t.id,name:t.name});save('life');sp.saved=true;spPaint()}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-sp]');if(!b)return;SPA[b.dataset.sp]?.(b.dataset,b)});
document.addEventListener('input',e=>{const t=e.target,k=t.dataset?.spk;if(!k||!sp)return;
if(k==='kg'||k==='reps'){sp.ex[sp.i].sets[+t.dataset.i][k]=t.value;spStore()}
else if(k==='min'||k==='km'){sp[k]=t.value;spStore()}
else if(k==='keepName')sp.keep.name=t.value;
else if(k==='q'){sp.q=t.value;const pos=t.selectionStart;spPaint();const i=spBox.querySelector('[data-spk=q]');i.focus();i.setSelectionRange(pos,pos)}
else sp.draft[k]=t.value});
addEventListener('hashchange',()=>{if(sp&&sp.screen!=='run'&&sp.screen!=='free')spClose();else if(sp)spBox.hidden=!location.hash.includes('fitness')});
/* une séance commencée survit à un rechargement de la page */
function spResume(){let s;try{s=JSON.parse(localStorage.getItem('me-sport-run'))}catch(e){}if(s&&!sp&&Date.now()-(s.t0||s.since||Date.now())<432e5){sp=s;spClockOn();spPaint()}}
const spOldView=PAGES.fitness.view;PAGES.fitness.view=function(){if(!ui.spResumed){ui.spResumed=true;setTimeout(spResume)}return spOldView.call(this)};
