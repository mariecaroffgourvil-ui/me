/* Onboarding : 7 écrans courts + résumé, centrés sur un seul objectif. Chaque espace a ensuite son propre parcours. Les réponses vivent dans journal.ob (enregistrées au fil de la saisie).
   À la validation, apply() complète les rubriques : il ajoute, il n'efface jamais. */
const OB=()=>D.journal.ob||{};
const has=(k,v)=>(OB()[k]||[]).includes(v);
/* les réponses sont enregistrées en forme neutre et affichées accordées */
const ACCORD={'Confiant·e et bien dans ma peau':['Beau, confiant et bien dans ma peau','Belle, confiante et bien dans ma peau'],'Épanoui·e et fier·ère de moi':['Épanoui et fier de moi','Épanouie et fière de moi'],'Serein·e et équilibré·e':['Serein et équilibré','Sereine et équilibrée'],'Ambitieux·se et accompli·e':['Ambitieux et accompli','Ambitieuse et accomplie'],'Libre et indépendant·e':['Libre et indépendant','Libre et indépendante'],'Devenir plus discipliné·e et régulier·ère':['Devenir plus discipliné et régulier','Devenir plus disciplinée et régulière'],'Salarié·e':['Salarié','Salariée'],'Étudiant·e':['Étudiant','Étudiante'],'Indépendant·e / Freelance':['Indépendant / Freelance','Indépendante / Freelance'],'Entrepreneur·se':['Entrepreneur','Entrepreneuse'],'Débutant':['Je débute','Je débute']};
const gd=v=>ACCORD[v]?gx(ACCORD[v][0],ACCORD[v][1],v):v;
const SPL=s=>s.split('|');
/* composants */
const q=(label,body,hint='')=>`<fieldset class="q"><legend>${label}</legend>${hint?`<p class="muted">${hint}</p>`:''}${body}</fieldset>`;
const chips2=(k,list,multi)=>`<div class="opts">${list.map(o=>{const[v,t]=Array.isArray(o)?o:[o,o],on=multi?has(k,v):OB()[k]===v;return`<button type="button" class="${on?'on':''}" data-act="obsel" data-k="${k}" data-v="${E(v)}" data-m="${multi?1:''}" aria-pressed="${on}">${E(gd(t))}</button>`}).join('')}</div>`;
const field=(k,label,type='text',ph='')=>`<input type="${type}" class="full" id="${fid('journal.ob.'+k)}" data-b="journal.ob.${k}" value="${E(get('journal.ob.'+k)??'')}" aria-label="${E(label)}" placeholder="${E(ph||label)}"${type==='number'?' min="0" step="any" inputmode="decimal"':''}>`;
const one=(k,label,list,hint)=>q(label,chips2(k,list,false)+(OB()[k]==='Autre'?field(k+'Other','Précise'):''),hint);
const text=(k,label,type,ph)=>q(label,field(k,label,type,ph));
const why=t=>`<p class="why">${t}</p>`;
const val=k=>OB()[k]==='Autre'?OB()[k+'Other']||'':OB()[k]||'';
const list=k=>(OB()[k]||[]).map(v=>v==='Autre'?OB()[k+'Other']||'':v).filter(Boolean);
/* les espaces que l'on peut masquer ; tant que rien n'est choisi, tout est affiché */
const SPACES=[['fitness','Santé','Séances, repas et eau'],['beauty','Routines','Tes habitudes'],['finance','Finance','Budget et épargne'],['career','Carrière','Objectifs et projets'],['culture','Culture','Livres, films, séries et savoirs']];
const shown=k=>{if(k==='food')k='fitness';const s=D.journal?.spaces;return!s||!SPACES.some(x=>x[0]===k)||s.includes(k)};
const spaceList=()=>`<div class="picks">${SPACES.map(([k,t,d])=>`<button type="button" class="pick ${shown(k)?'on':''}" data-act="space" data-k="${k}" aria-pressed="${shown(k)}"><b>${t}</b><span>${d}</span></button>`).join('')}</div>`;
ACT.space=d=>{const cur=D.journal.spaces??SPACES.map(x=>x[0]),next=cur.includes(d.k)?cur.filter(x=>x!==d.k):[...cur,d.k];if(!next.length){toast('Garde au moins un espace');return}if(!D.journal.onboarded)(D.journal.ob??={}).spacesTouched=true;set('journal.spaces',next)};
/* objectifs proposés : [intitulé, espace suggéré, habitudes [nom, type de routine]] */
const GOALS=[
['Gagner en confiance en moi','',[['Noter une réussite','Développement personnel'],['Oser une petite chose','Développement personnel'],['Me dire une chose positive','Bien-être']]],
['Me discipliner','',[['Me lever à heure fixe','Organisation'],['Préparer ma journée la veille','Organisation'],['Faire mon lit','Maison']]],
['Prendre soin de ma santé','fitness',[['Boire un verre d’eau au réveil','Santé'],['Me coucher à heure fixe','Santé'],['Prendre l’air','Bien-être']]],
['Bouger plus','fitness',[['Marcher','Santé'],['Faire une séance de sport','Santé'],['M’étirer','Santé']]],
['Mieux gérer mon argent','finance',[['Noter mes dépenses','Finance'],['Faire un point budget','Finance'],['Attendre un jour avant un achat','Finance']]],
['Mettre de l’argent de côté','finance',[['Vérifier mon épargne','Finance'],['Noter mes dépenses','Finance'],['Faire un point budget','Finance']]],
['M’organiser','',[['Noter mes priorités du jour','Organisation'],['Ranger 10 minutes','Maison'],['Préparer ma journée la veille','Organisation']]],
['Avancer dans mes études ou mon travail','career',[['Me concentrer 25 minutes','Travail et études'],['Noter ma priorité du jour','Travail et études'],['Faire le point sur ma semaine','Travail et études']]],
['Lancer un projet qui me tient à cœur','career',[['Avancer 15 minutes sur mon projet','Travail et études'],['Noter une idée','Travail et études'],['Faire le point sur mon projet','Travail et études']]],
['Prendre du temps pour moi','',[['Prendre 15 minutes pour moi','Bien-être'],['Lire quelques pages','Culture'],['Couper les écrans le soir','Bien-être']]],
['Apprendre quelque chose de nouveau','culture',[['Apprendre 5 minutes','Culture'],['Lire quelques pages','Culture'],['Regarder un documentaire','Culture']]]];
const OWN=[['Avancer 10 minutes vers mon objectif','Développement personnel'],['Noter une réussite','Développement personnel']];
const goalRow=()=>GOALS.find(g=>g[0]===OB().goal);
const ideasFor=()=>goalRow()?.[2]||OWN;
const goalName=()=>gd(val('goal'));
const habitName=()=>{const h=OB().habit;return h==='Autre'?(OB().habitOther||'').trim():ideasFor().some(x=>x[0]===h)?h:''};
const DAYL=['L','M','M','J','V','S','D'],DAYS3=['lun.','mar.','mer.','jeu.','ven.','sam.','dim.'],ALLDAYS=['0','1','2','3','4','5','6'];
const obDays=()=>OB().days?.length?OB().days:ALLDAYS;
const whenText=()=>{const d=obDays(),k=d.join(''),days=d.length===7?'Tous les jours':k==='01234'?'Lun. au ven.':d.map(i=>DAYS3[i]).join(' '),m={am:'le matin',day:'le midi',pm:'le soir'}[OB().moment];const t=days+(m?', '+m:'');return t[0].toUpperCase()+t.slice(1)};
const dueText=()=>OB().due==='Choisir une date'?fdate(OB().dueDate,{day:'numeric',month:'long',year:'numeric'}):OB().due||'';
ACT.obday=d=>{const cur=obDays(),next=cur.includes(d.v)?cur.filter(x=>x!==d.v):[...cur,d.v].sort();if(!next.length){toast('Garde au moins un jour');return}set('journal.ob.days',next)};
const qa=(k,label,ph,rows)=>q(label,`<textarea id="${fid('journal.ob.'+k)}" data-b="journal.ob.${k}" rows="${rows}" aria-label="${E(label)}" placeholder="${E(ph)}">${E(OB()[k]||'')}</textarea>`);
const box=(...a)=>`<section class="card">${a.join('')}</section>`;
const pick=(k,v,label)=>`<button type="button" class="pick ${OB()[k]===v?'on':''}" data-act="obsel" data-k="${k}" data-v="${E(v)}" aria-pressed="${OB()[k]===v}"><b>${E(label)}</b></button>`;
const STEPS=[
{t:'Ton année.\nTon évolution.',s:'2027, à ta façon.',body:()=>box('<p class="intro">Quelques minutes pour faire connaissance. Chaque espace te posera ensuite ses propres questions, quand tu l’ouvriras.</p>')},
{t:'Faisons connaissance.',s:'Pour s’adresser à toi comme il faut.',body:()=>box(text('name','Comment veux-tu qu’on t’appelle ?','text','Ton prénom ou surnom'),one('pronoun','Comment veux-tu que ME t’accorde ?',SPL('Elle|Il|Iel')))},
{t:'Ton objectif.',s:'Un seul pour commencer.',body:()=>`<div class="picks goals">${GOALS.map(([g])=>pick('goal',g,g)).join('')}${pick('goal','Autre','+ Écrire le mien')}</div>${OB().goal==='Autre'?field('goalOther','Mon objectif','text','Écris ton objectif'):''}`},
{t:'Pourquoi il compte pour toi\u00a0?',s:'Facultatif. ME pourra te le rappeler.',skip:1,body:()=>box(qa('why','Avec tes mots','Écris ce qui te motive…',5))},
{t:'Comment sauras-tu que c’est atteint\u00a0?',s:'Un repère simple, que tu pourras changer.',skip:1,body:()=>box(qa('success','Je saurai que j’y suis quand…','Ex. : je tiens mon habitude depuis 3 mois',3),one('due','Pour quand ?',['Dans 3 mois','Dans 6 mois','Fin 2027','Choisir une date']),OB().due==='Choisir une date'?field('dueDate','Date visée','date'):'')},
{t:'Ta première habitude.',s:'Petite, et à ton rythme.',skip:1,body:()=>box(q(goalName()?`Pour « ${E(goalName())} »`:'Des idées',`<div class="picks">${ideasFor().map(([h])=>pick('habit',h,h)).join('')}${pick('habit','Autre','+ Écrire la mienne')}</div>${OB().habit==='Autre'?field('habitOther','Mon habitude','text','Écris ton habitude'):''}`))
+box(q('Quels jours ?',`<div class="odays">${DAYL.map((l,i)=>{const on=obDays().includes(String(i));return`<button type="button" class="${on?'on':''}" data-act="obday" data-v="${i}" aria-label="${DAYS3[i]}" aria-pressed="${on}">${l}</button>`}).join('')}</div>`),one('moment','À quel moment ?',[['am','Matin'],['day','Midi'],['pm','Soir']]))},
{t:'Tes espaces.',s:'Garde seulement ce qui te sert.',body:()=>why(`${habitName()&&shown('beauty')?'Routines est activé pour ton habitude. ':''}Tu pourras changer d’avis dans Réglages.`)+spaceList()}];
function summary(){const rows=[['Prénom',OB().name],['Mon objectif',goalName()],['Pourquoi',OB().why],['Réussite',OB().success],['Échéance',dueText()],['Mon habitude',habitName()],['Quand',habitName()?whenText():''],['Mes espaces',SPACES.filter(x=>shown(x[0])).map(x=>x[1]).join(', ')]].filter(r=>r[1]);
return rows.map(([a,b])=>`<div class="li"><span class="muted">${a}</span><b class="grow right">${E(b)}</b></div>`).join('')}
const FINAL={t:'Ton 2027 commence ici.',s:'Tout est prêt.',body:()=>box(summary())+(gcal.cache()?'<p>Google Agenda connecté ✓</p>':'<button type="button" class="obwide" data-act="gcal">Connecter Google Agenda (facultatif)</button>')};
/* les espaces proposés découlent de l'objectif, tant qu'on ne les a pas choisis soi-même */
function suggestSpaces(){const o=OB();if(o.done||o.spacesTouched)return;const s=[goalRow()?.[1],habitName()?'beauty':''].filter(Boolean);if(s.length)D.journal.spaces=s;else delete D.journal.spaces}
/* « modifier mes réponses » repart de ce que ME sait déjà */
function obPrefill(){const o=D.journal.ob??={};o.name=o.name||firstName();o._init=true}
function onboarding(){if(!D.journal.ob?._init)obPrefill();const i=Math.min(N(D.journal.onbStep),STEPS.length),S=i===STEPS.length?FINAL:STEPS[i];
setTimeout(()=>ui.onbSeen=i,700);
return`<div class="onb"><div class="top">${i?`<button class="ghost" data-act="onb" data-v="${i-1}">‹ Retour</button>`:'<img class="brand" src="logo.svg" alt="ME">'}<button class="ghost" data-act="obquit">Plus tard</button></div><div class="steps">${STEPS.map((_,k)=>`<button type="button" class="${k<=i?'on':''}" ${OB().done||k<i?`data-act="onb" data-v="${k}"`:'disabled'} aria-label="Étape ${k+1}"></button>`).join('')}</div><p class="muted obnum">${i<STEPS.length?`Étape ${i+1} sur ${STEPS.length}`:'Résumé'}</p><h1 data-type="onb-t${i}" data-speed="45">${S.t}</h1><p data-type="onb-s${i}" data-delay="${S.t.length*45+150}" data-speed="18">${S.s}</p><div class="obody ${ui.onbSeen===i?'':'rise'}">${S.body()}</div><button class="go" data-act="onb" data-v="${i+1}">${i===0?'C’est parti':i===STEPS.length?'Créer mon ME':'Continuer'}</button>${S.skip?`<button class="ghost obskip" data-act="obskip" data-v="${i}">Passer cette étape</button>`:''}${i?'':`<label class="btn white">J’ai déjà une sauvegarde<input type="file" accept=".json" data-restore></label>${ui.restore?'<div class="row"><button class="go" data-act="restore">Oui, remplacer mes données</button><button data-act="cancel">Annuler</button></div>':''}`}</div>`}

/* la première habitude rejoint Routines : on ajoute ou on ajuste la sienne, sans toucher aux autres */
function obHabit(){const o=OB(),t=habitName();if(!t)return;const days=obDays(),daily=days.length===7,list=D.habits.list;
let h=list.find(x=>x.id===o.habitId&&x.t===t);
if(!h){if(list.some(x=>simple(x.t)===simple(t)))return;h={id:uid(),t,cat:ideasFor().find(x=>x[0]===t)?.[1]||'',ob:1};list.push(h);o.habitId=h.id}
delete h.days;delete h.n;h.f=daily?'d':'w';h.slot=o.moment||'day';if(!daily){h.days=days.map(Number);h.n=h.days.length}
save('habits');const s=D.journal.spaces;if(s&&!s.includes('beauty'))s.push('beauty')}
function apply(){const o=OB(),J=D.journal;regender();obHabit();if(!o.done&&!J.recapFreq&&!J.letter?.freq)J.recapFreq='w';o.done=true;o.paused=false;J.onboarded=true;J.onbStep=0;save('journal')}
ACT.onb=d=>{const to=+d.v;
if(to>STEPS.length){apply();location.hash='dashboard';scrollTo(0,0)}else{if(to===STEPS.length-1)suggestSpaces();set('journal.onbStep',to);scrollTo(0,0)}};
ACT.obskip=d=>{if(STEPS[+d.v]===STEPS[5])set('journal.ob.habit','');ACT.onb({v:+d.v+1})};
ACT.obquit=()=>{set('journal.ob.paused',true);set('journal.onboarded',true);location.hash='dashboard'};
ACT.obsel=d=>{const p='journal.ob.'+d.k,cur=get(p),solo=v=>/^(Aucun|Aucune|Je préfère|Non$)/.test(v);
if(!d.m)return set(p,cur===d.v?'':d.v);
let a=cur||[];a=a.includes(d.v)?a.filter(x=>x!==d.v):solo(d.v)?[d.v]:[...a.filter(x=>!solo(x)),d.v];set(p,a)};
