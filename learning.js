/* Apprentissage du mois : un sujet par mois, les thèmes choisis à tour de rôle. Textes écrits à l'avance. */
const THEMES=[['ART_CULTURE','Art et culture'],['HISTOIRE','Histoire et civilisations'],['SCIENCES_NATURE','Sciences et nature'],['PSYCHOLOGIE','Psychologie et comportement'],['PHILOSOPHIE','Philosophie et réflexion'],['GEOGRAPHIE','Géographie et voyages'],['ECONOMIE_FINANCE','Économie et finance'],['TECH_INNOVATION','Technologie et innovation'],['SOCIETE_ACTU','Société et actualité'],['CINEMA_LITTERATURE','Cinéma et littérature'],['MUSIQUE','Musique'],['GASTRONOMIE','Cuisine et gastronomie'],['MODE_LIFESTYLE','Mode et art de vivre'],['BUSINESS','Business et entrepreneuriat'],['LANGUES','Langues et communication']];
const LEVELS=[['deb','Débutant','Je découvre le sujet ou j’en connais très peu.'],['int','Intermédiaire','Je connais les bases et veux approfondir.'],['conf','Confirmé','Je connais bien et veux aller plus loin.']];
const DURS=[5,15,30];
/* LESSONS['THEME|niveau'] = [{title:'…',5:'texte',15:'texte',30:'texte'}] ; un paragraphe par ligne, « ## » pour un intertitre */
const LESSONS={};
const themeName=id=>THEMES.find(x=>x[0]===id)?.[1]||id,levelName=id=>LEVELS.find(x=>x[0]===id)?.[1]||'';
const mlCfg=()=>D.work.ml??={topics:[],levels:{},dur:0,history:{}};
/* le mois en cours est figé à la première visite ; il ne change que si on modifie ses choix avant de l'avoir lu */
function mlEntry(k){const c=mlCfg();if(c.history[k])return c.history[k];
const prev=Object.keys(c.history).filter(x=>x<k).sort(),theme=c.topics[prev.length%c.topics.length],level=c.levels[theme],seen=prev.filter(x=>c.history[x].theme===theme&&c.history[x].level===level).length;
c.history[k]={theme,level,dur:c.dur,n:seen};save('work');return c.history[k]}
const mlLesson=e=>LESSONS[e.theme+'|'+e.level]?.[e.n];
const mlText=t=>t.split('\n').filter(Boolean).map(l=>l.startsWith('## ')?`<h3>${E(l.slice(3))}</h3>`:`<p>${E(l)}</p>`).join('');
const mlInit=()=>{const c=mlCfg();return{step:c.topics.length?1:0,topics:[...c.topics],levels:{...c.levels},dur:c.dur}};
function mlSetup(){const z=ui.ml??=mlInit(),n=z.step,chip=(on,act,attr,t,off)=>`<button class="chip ${on?'on':''}" data-act="${act}" ${attr} aria-pressed="${on}" ${off?'disabled':''}>${t}</button>`;
if(n===0)return`<section class="card wide setup"><h2>Apprendre, un peu chaque mois</h2><p>Un sujet par mois, choisi parmi tes thèmes, écrit pour ton niveau et le temps que tu as.</p><ol class="steps3"><li><b>Tes thèmes</b><span>Jusqu’à 4 sujets qui t’intriguent.</span></li><li><b>Ton niveau</b><span>Un par thème.</span></li><li><b>Ton temps</b><span>5, 15 ou 30 minutes par mois.</span></li></ol><button class="go full-btn" data-act="mlStep" data-v="1">Commencer</button><button class="ghost" data-act="mlLater">Plus tard</button></section>`;
const body=n===1?`<h2>Qu’as-tu envie d’apprendre ?</h2><p class="muted">Choisis jusqu’à 4 thèmes. ${z.topics.length} / 4</p><div class="row">${THEMES.map(([id,t])=>chip(z.topics.includes(id),'mlTopic',`data-v="${id}"`,E(t),z.topics.length>=4&&!z.topics.includes(id))).join('')}</div>`
:n===2?`<h2>Ton niveau pour chaque thème</h2><p class="muted">${LEVELS.map(l=>`<b>${l[1]}</b> : ${l[2]}`).join('<br>')}</p>${z.topics.map(id=>`<h3>${themeName(id)}</h3><div class="row">${LEVELS.map(([v,t])=>chip(z.levels[id]===v,'mlLevel',`data-k="${id}" data-v="${v}"`,t)).join('')}</div>`).join('')}`
:`<h2>Combien de temps par mois ?</h2><p class="muted">La durée de ta lecture mensuelle.</p><div class="row">${DURS.map(d=>chip(z.dur===d,'mlDur',`data-v="${d}"`,d+' minutes')).join('')}</div>`;
const ok=n===1?z.topics.length:n===2?z.topics.every(id=>z.levels[id]):z.dur;
return`<section class="card wide setup"><div class="row between"><span class="muted">Étape ${n} sur 3</span>${mlCfg().dur?'<button class="ghost" data-act="mlCancel">Annuler</button>':''}</div>${bar(pct(n,3))}${body}<div class="row between"><button class="ghost" data-act="mlStep" data-v="-1">Retour</button>${n<3?`<button class="go" data-act="mlStep" data-v="1" ${ok?'':'disabled'}>Continuer</button>`:`<button class="go" data-act="mlDone" ${ok?'':'disabled'}>Valider</button>`}</div></section>`}
function mlView(){const c=mlCfg();if(!c.dur&&ui.mlSkip)return card('Apprentissages','<p class="muted">Un sujet par mois, à ton niveau.</p><button class="go" data-act="mlResume">Commencer</button>','wide');if(ui.ml||!c.dur)return mlSetup();
const k=TODAY().slice(0,7),e=mlEntry(k),x=mlLesson(e),past=Object.keys(c.history).filter(m=>m<k).sort().reverse();
const lesson=(m,en,l)=>`<details class="reader" data-k="ml-${m}"><summary>Lire la leçon</summary><div class="lesson">${mlText(l[en.dur]||l[5]||'')}</div></details>`;
return`<section class="card wide"><div class="kicker">${mName(k,{month:'long'})} · ${themeName(e.theme)}</div><h2>${x?E(x.title):'Ton sujet est en préparation'}</h2><p class="muted">${levelName(e.level)} · ${x&&!x[e.dur]?'version 5 minutes':e.dur+' minutes'}</p>${x?lesson(k,e,x)+`<button class="${e.done?'ghost':'go'}" data-act="mlRead" data-v="${k}">${e.done?'✓ Lu':'Marquer comme lu'}</button>`:'<p class="muted">Le texte de ce thème n’est pas encore écrit.</p>'}</section>`
+card('Mes thèmes',c.topics.map(id=>`<div class="li"><span class="grow">${themeName(id)}</span><span class="muted">${levelName(c.levels[id])}</span></div>`).join('')+`<p><button class="ghost" data-act="mlEdit">Modifier mes choix</button></p>`,'wide')
+(past.length?card('Historique',past.map(m=>{const en=c.history[m],l=mlLesson(en);return`<div class="li"><span class="grow">${l?E(l.title):themeName(en.theme)}<br><span class="muted">${mName(m,{month:'long',year:'numeric'})} · ${en.done?'lu':'non lu'}</span></span></div>${l?lesson(m,en,l):''}`}).join(''),'wide'):'')}
const mlGo=s=>{ui.ml.step=s;setTimeout(()=>scrollTo(0,0))};
ACT.mlStep=d=>mlGo(Math.max(0,ui.ml.step+ +d.v));
ACT.mlTopic=d=>{const a=ui.ml.topics,i=a.indexOf(d.v);if(i>=0){a.splice(i,1);delete ui.ml.levels[d.v]}else if(a.length<4)a.push(d.v)};
ACT.mlLevel=d=>{ui.ml.levels[d.k]=d.v};
ACT.mlDur=d=>{ui.ml.dur=+d.v};
ACT.mlLater=()=>{ui.mlSkip=true;ui.ml=null};
ACT.mlResume=()=>{ui.mlSkip=false};
ACT.mlEdit=()=>{ui.ml=mlInit();mlGo(1)};
ACT.mlCancel=()=>{ui.ml=null};
ACT.mlDone=()=>{const z=ui.ml,c=mlCfg(),k=TODAY().slice(0,7);if(!c.history[k]?.done)delete c.history[k];Object.assign(c,{topics:z.topics,levels:z.levels,dur:z.dur});save('work');ui.ml=null;toast('C’est réglé ✓')};
ACT.mlRead=d=>{const e=mlCfg().history[d.v];e.done=!e.done;save('work')};
