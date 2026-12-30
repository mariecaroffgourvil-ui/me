/* Onboarding : 5 écrans courts + résumé. Chaque espace a ensuite son propre parcours. Les réponses vivent dans journal.ob (enregistrées au fil de la saisie).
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
const shown=k=>{const s=D.journal?.spaces;return!s||!SPACES.some(x=>x[0]===k)||s.includes(k)};
const spaceList=()=>`<div class="picks">${SPACES.map(([k,t,d])=>`<button type="button" class="pick ${shown(k)?'on':''}" data-act="space" data-k="${k}" aria-pressed="${shown(k)}"><b>${t}</b><span>${d}</span></button>`).join('')}</div>`;
ACT.space=d=>{const cur=D.journal.spaces??SPACES.map(x=>x[0]),next=cur.includes(d.k)?cur.filter(x=>x!==d.k):[...cur,d.k];if(!next.length){toast('Garde au moins un espace');return}set('journal.spaces',next)};
/* La Lettre ME : on enregistre l'inscription ; l'envoi des e-mails viendra ensuite */
const letter=()=>D.journal.letter??={freq:'',email:''};
const mailOk=v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v||'').trim());
function letterForm(){const l=letter();return`<div class="picks">${[['w','Hebdo','Le dimanche : ta semaine à venir.'],['m','Mensuelle','Le dernier jour du mois : tes stats du mois et la préparation du suivant (budget, routines…).'],['b','Les deux','La semaine et le mois.'],['','Pas maintenant','Tu pourras t’inscrire dans Réglages.']].map(([v,t,d])=>`<button type="button" class="pick ${l.freq===v?'on':''}" data-act="lfreq" data-v="${v}" aria-pressed="${l.freq===v}"><b>${t}</b><span>${d}</span></button>`).join('')}</div>`
+(l.freq?`<label class="mail"><span>Ton adresse e-mail</span><input type="email" class="full" id="letter-mail" data-b="journal.letter.email" value="${E(l.email||'')}" placeholder="prenom@exemple.fr" autocomplete="email" inputmode="email"></label>`:'')
+'<p class="muted">Les envois ne sont pas encore en service : ton choix est gardé pour leur lancement.</p>'}
ACT.lfreq=d=>{letter();set('journal.letter.freq',d.v)};
const STEPS=[
{t:'Ton année. Ton évolution.',s:'2027, à ta façon.',body:()=>'Deux minutes pour faire connaissance. Chaque espace te posera ensuite ses propres questions, quand tu l’ouvriras.'},
{t:'Faisons connaissance.',s:'Pour s’adresser à toi comme il faut.',body:()=>text('name','Comment veux-tu qu’on t’appelle ?')+one('pronoun','Comment veux-tu que ME t’accorde ?',SPL('Elle|Il|Iel'))},
{t:'Ton 2027.',s:'Deux repères, si tu en as envie.',body:()=>one('word','Ton mot de l’année',SPL('Renouveau|Discipline|Évolution|Confiance|Équilibre|Ambition|Amour de soi|Liberté|Autre'))+q('Comment veux-tu te sentir à la fin de l’année ?',chips2('feel',['Confiant·e et bien dans ma peau','Épanoui·e et fier·ère de moi','Serein·e et équilibré·e','Ambitieux·se et accompli·e','Libre et indépendant·e','En pleine transformation','Plus de bonheur au quotidien'],true))},
{t:'Tes espaces.',s:'Garde seulement ce qui te sert.',body:()=>why('Tu pourras changer d’avis dans Réglages.')+spaceList()},
{t:'La Lettre ME.',s:'Un rendez-vous avec toi-même, par e-mail.',body:()=>letterForm()}];
function summary(){const l=letter(),rows=[['Prénom',OB().name],['Mot de l’année',val('word')],['Tes espaces',SPACES.filter(x=>shown(x[0])).map(x=>x[1]).join(', ')],['La Lettre ME',l.freq?{w:'Hebdo',m:'Mensuelle',b:'Hebdo et mensuelle'}[l.freq]:'']].filter(r=>r[1]);
return rows.map(([a,b])=>`<div class="li"><span class="muted">${a}</span><b class="grow right">${E(b)}</b></div>`).join('')}
const FINAL={t:'Ton 2027 commence ici.',s:'Tout est prêt.',body:()=>`${summary()}<p>${gcal.cache()?'Google Agenda connecté ✓':'<button type="button" data-act="gcal">Connecter Google Agenda (facultatif)</button>'}</p>`};
/* « modifier mes réponses » repart de ce que ME sait déjà */
function obPrefill(){const o=D.journal.ob??={};o.name=o.name||firstName();o._init=true}
function onboarding(){if(!D.journal.ob?._init)obPrefill();const i=Math.min(N(D.journal.onbStep),STEPS.length),S=i===STEPS.length?FINAL:STEPS[i];
setTimeout(()=>ui.onbSeen=i,700);
return`<div class="onb"><div class="top">${i?`<button class="ghost" data-act="onb" data-v="${i-1}">Retour</button>`:'<img class="brand" src="logo.svg" alt="ME">'}<button class="ghost" data-act="obquit">Plus tard</button></div><div class="steps">${STEPS.map((_,k)=>`<button type="button" class="${k<=i?'on':''}" ${OB().done||k<i?`data-act="onb" data-v="${k}"`:'disabled'} aria-label="Étape ${k+1}"></button>`).join('')}</div><p class="muted">${i<STEPS.length?`Étape ${i+1} sur ${STEPS.length}`:'Résumé'}</p><h1 data-type="onb-t${i}" data-speed="45">${S.t}</h1><p data-type="onb-s${i}" data-delay="${S.t.length*45+150}" data-speed="18">${typeof S.s==='function'?S.s():S.s}</p>${i?`<section class="card ${ui.onbSeen===i?'':'rise'}">${S.body()}</section>`:`<p class="intro">${S.body()}</p>`}<button class="go" data-act="onb" data-v="${i+1}">${i===0?'C’est parti':i===STEPS.length?'Créer mon ME':'Continuer'}</button>${i?'':`<label class="btn white">J’ai déjà une sauvegarde<input type="file" accept=".json" data-restore></label>${ui.restore?'<div class="row"><button class="go" data-act="restore">Oui, remplacer mes données</button><button data-act="cancel">Annuler</button></div>':''}`}</div>`}

function apply(){const o=OB(),J=D.journal;regender();o.done=true;o.paused=false;J.onboarded=true;J.onbStep=0;save('journal')}
ACT.onb=d=>{const to=+d.v,l=letter();if(to===STEPS.length&&N(D.journal.onbStep)===STEPS.length-1&&l.freq&&!mailOk(l.email)){toast('Indique une adresse e-mail valide');return}
if(to>STEPS.length){apply();location.hash='dashboard';scrollTo(0,0)}else{set('journal.onbStep',to);scrollTo(0,0)}};
ACT.obquit=()=>{set('journal.ob.paused',true);set('journal.onboarded',true);location.hash='dashboard'};
ACT.obsel=d=>{const p='journal.ob.'+d.k,cur=get(p),solo=v=>/^(Aucun|Aucune|Je préfère|Non$)/.test(v);
if(!d.m)return set(p,cur===d.v?'':d.v);
let a=cur||[];a=a.includes(d.v)?a.filter(x=>x!==d.v):solo(d.v)?[d.v]:[...a.filter(x=>!solo(x)),d.v];set(p,a)};
