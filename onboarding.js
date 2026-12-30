/* Onboarding : 8 étapes + résumé. Les réponses vivent dans journal.ob (enregistrées au fil de la saisie).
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
const dated=(k,label)=>`<label class="dated full"><span>${label}</span><input type="date" id="${fid('journal.ob.'+k)}" data-b="journal.ob.${k}" value="${E(get('journal.ob.'+k)??'')}"></label>`;
const one=(k,label,list,hint)=>q(label,chips2(k,list,false)+(OB()[k]==='Autre'?field(k+'Other','Précise'):''),hint);
const many=(k,label,list,hint)=>q(label,chips2(k,list,true)+(has(k,'Autre')?field(k+'Other','Précise'):''),hint);
const text=(k,label,type,ph)=>q(label,field(k,label,type,ph));
const yn=(k,label)=>one(k,label,['Oui','Non']);
const why=t=>`<p class="why">${t}</p>`;
/* choix */
const SOURCES=SPL('Salaire|Titres-restaurant|Activité indépendante|Aides et allocations|Bourse|Pension|Revenus locatifs|Autre revenu');
const BCATS={'Logement':'Charges','Courses et alimentation':'Besoins','Transport':'Besoins','Abonnements':'Loisir','Santé':'Besoins','Beauté et soins':'Loisir','Shopping':'Loisir','Loisirs et sorties':'Loisir','Restaurants':'Loisir','Voyages':'Loisir','Épargne':'Épargne','Projets personnels':'Loisir'};
const catNames=()=>[...new Set([...Object.keys(BCATS),...D.budget.cats.filter(c=>!c.archived).map(c=>c.name),...(OB().cats||[])])];
const SITUATIONS=SPL('Salarié·e|Étudiant·e|Indépendant·e / Freelance|Entrepreneur·se|En recherche d’emploi|En reconversion|En pause professionnelle|Autre|Je préfère ne pas répondre');
const PRO={'Salarié·e':SPL('Obtenir une augmentation|Obtenir une promotion|Évoluer dans mon entreprise|Changer d’emploi'),
'Étudiant·e':SPL('Obtenir mon diplôme|Trouver un stage ou une alternance|Préparer mon entrée dans la vie active|Construire un portfolio'),
'Indépendant·e / Freelance':SPL('Développer mon activité|Trouver de nouveaux clients|Augmenter mon chiffre d’affaires|Construire un portfolio'),
'Entrepreneur·se':SPL('Développer mon entreprise|Lancer un nouveau projet|Augmenter mon chiffre d’affaires|Structurer mon organisation'),
'En recherche d’emploi':SPL('Trouver un emploi|Mettre à jour mon CV et mon profil|Développer mon réseau|Préparer mes entretiens'),
'En reconversion':SPL('Me reconvertir|Découvrir un nouveau métier|Trouver la bonne formation|Construire un portfolio'),
'En pause professionnelle':SPL('Préparer ma reprise|Lancer un projet personnel')};
const PRO_ALL=SPL('Développer mes compétences|Suivre une formation|Améliorer mon organisation|Trouver un meilleur équilibre|Autre');
const PROQ={'Salarié·e':[['proProjects','Quels projets souhaites-tu mener ?']],'Étudiant·e':[['diploma','Quel diplôme ou quelle formation prépares-tu ?'],['learnGoal','Tes objectifs d’apprentissage']],
'Indépendant·e / Freelance':[['revenueGoal','Ton objectif de développement ou de chiffre d’affaires'],['proProjects','Quels projets veux-tu lancer ?']],'Entrepreneur·se':[['revenueGoal','Ton objectif de développement ou de chiffre d’affaires'],['proProjects','Quels projets veux-tu lancer ?']],
'En recherche d’emploi':[['job','Quel type de poste ?'],['sector','Dans quel secteur ?'],['area','Dans quelle zone ?']],'En reconversion':[['sector','Quel domaine veux-tu découvrir ?'],['job','Quel métier envisages-tu ?']]};
const DOMAINS=SPL('Communication et langues|Management et organisation|Marketing et commerce|Design et création|Numérique et IA|Finance, droit et gestion|Santé et social|Beauté et bien-être|Métiers manuels et artisanat|Sciences et techniques|Éducation|Hôtellerie et restauration|Sport|Environnement|Développement personnel|Autre');
const CARE={'Skincare':['d',/skincare/i],'Soin des cheveux':['w',/cheveux|haircare/i],'Manucure':['m',/manucure|ongles/i],'Soins du corps':['w',/du corps/i],'Masques LED':['w',/\bled\b/i],'Épilation':['m',/épil/i],'Maquillage':['d',/^(routine )?maquillage/i],'Soins des mains et des pieds':['w',/mains|pieds/i],'Massages et soins relaxants':['m',/massage/i]};
const DAYNAMES=SPL('Lundi|Mardi|Mercredi|Jeudi|Vendredi|Samedi|Dimanche');
const dayChips=k=>chips2(k,DAYS.map((t,i)=>[String(i),t]),true);
const weekly=()=>[...(OB().lib||[]).filter(n=>libItem(n)?.f==='w').map(n=>[n,'ld'+LIB.w.findIndex(x=>x[0]===n)]),...(OB().care||[]).filter(h=>CARE[h]?.[0]==='w').map(h=>[h,'cd'+Object.keys(CARE).indexOf(h)])];
const weightGoal=()=>['Perdre du poids','Prendre de la masse musculaire','Réaliser une recomposition corporelle'].includes(OB().fitGoal);
const indicators=()=>[...(weightGoal()?['Poids','Mensurations']:['Mensurations']),'Performances sportives','Charges et répétitions','Nombre de séances','Temps d’activité','Progression physique','Aucun suivi particulier'];

/* pré-remplit ce que ME connaît déjà, pour que « modifier mes réponses » parte de la réalité */
function obPrefill(){const o=D.journal.ob??={},B=D.budget,J=D.journal,t=J.targets;
o.name=o.name||firstName();
if(N(D.life.start))o.weight=D.life.start;if(N(D.life.target))o.weightGoal=D.life.target;
if(N(t.books)){if([3,6,12,18,24].includes(N(t.books)))o.books=String(t.books);else{o.books='Autre';o.booksOther=t.books}}
if(N(t.sessions))o.sessions=N(t.sessions)<=2?'1 à 2':N(t.sessions)>=5?'5 ou plus':String(t.sessions);
if(!o.sportDays?.length)o.sportDays=[...new Set(D.life.program.filter(p=>!/bonus/i.test(p.name)).map(p=>String(DAYNAMES.indexOf(p.day))).filter(i=>i!=='-1'))];
if(N(B.cfg.base)){o.base=B.cfg.base;o.sources=[...new Set([...(o.sources||[]),'Salaire',...(N(B.cfg.ticket)?['Titres-restaurant']:[])])];o.ticket=B.cfg.ticket}
o.cats=[...new Set([...(o.cats||[]),...B.cats.filter(c=>!c.archived).map(c=>c.name)])];o._init=true}

const STEPS=[
{t:'Ton année. Ton évolution.',s:'2027 est ton année pour devenir la meilleure version de toi-même.',body:()=>`<div class="photo"><img src="welcome.jpg" alt="" onerror="this.remove()"></div><p>Une nouvelle année, de nouvelles ambitions et surtout une nouvelle façon de prendre soin de toi. Définis tes objectifs, construis tes habitudes et crée une année qui te ressemble.</p><label class="btn">J’ai déjà une sauvegarde<input type="file" accept=".json" data-restore></label>${ui.restore?'<div class="row"><button class="go" data-act="restore">Oui, remplacer mes données</button><button data-act="cancel">Annuler</button></div>':''}`},
{t:'Faisons connaissance.',s:'Quelques informations pour personnaliser ton expérience.',body:()=>why('Tout est facultatif.')+text('name','Comment veux-tu qu’on t’appelle ?')+text('age','Quel âge as-tu ?','number','Âge')+q('Ta date de naissance',dated('birth','Date'))+one('gender','Ton genre',SPL('Femme|Homme|Non-binaire|Autre|Je préfère ne pas répondre'))+one('pronoun','Tes pronoms',SPL('Elle|Il|Iel|Autre|Je préfère ne pas préciser'))+one('time','Combien de temps par jour pour tes objectifs ?',SPL('15 minutes|30 minutes|1 heure|2 heures ou plus|Cela dépend des jours'))},
{t:'Imagine ta meilleure année.',s:'Quelle personne souhaites-tu devenir ?',body:()=>why('Tes grandes intentions pour l’année. Tu les retrouves dans Mes objectifs.')+many('feel','Comment veux-tu te sentir à la fin de 2027 ?',['Confiant·e et bien dans ma peau','Épanoui·e et fier·ère de moi','Serein·e et équilibré·e','Ambitieux·se et accompli·e','Libre et indépendant·e','En pleine transformation','Plus de bonheur au quotidien','Autre'])+many('areas','Tes domaines prioritaires',SPL('Beauté & apparence|Santé & sport|Finances|Maison & quotidien|Carrière & professionnel|Culture & connaissances|Art de vivre & habitudes|Vie sociale & relations|Voyages & découvertes|Développement personnel|Loisirs & passions|Expériences & envies'))+one('goal','Ton principal objectif',['Me sentir mieux dans mon corps','Améliorer mon apparence','Devenir plus discipliné·e et régulier·ère','Améliorer ma situation financière','Évoluer professionnellement','Développer ma confiance en moi','Trouver un meilleur équilibre de vie','Développer de nouvelles passions','Autre'])+one('word','Ton mot de l’année',SPL('Renouveau|Discipline|Évolution|Confiance|Équilibre|Ambition|Amour de soi|Liberté|Autre'))+text('wish','Ta plus grande envie pour 2027','text','En quelques mots')},
{t:'Investis dans ta santé.',s:'Des objectifs adaptés à ton corps, à ton rythme et à ton mode de vie.',body:()=>why('Trois onglets : Santé (programme de la semaine, carnet de séances, suivi facultatif), Repas (repas et courses) et Eau.')+one('fitGoal','Ton objectif principal',SPL('Perdre du poids|Prendre de la masse musculaire|Réaliser une recomposition corporelle|Me tonifier|Améliorer mon endurance|Améliorer ma condition physique générale|Améliorer ma mobilité et ma souplesse|Me sentir mieux dans mon corps|Maintenir ma condition actuelle|Autre'))
+(OB().fitGoal==='Perdre du poids'?text('weight','Ton poids actuel (kg), facultatif','number','kg')+text('weightGoal','Ton poids objectif (kg), facultatif','number','kg')+one('evolution','Quelle évolution veux-tu suivre ?',SPL('Poids|Mensurations|Les deux|Mon ressenti')):'')
+(OB().fitGoal==='Prendre de la masse musculaire'?text('weight','Ton poids actuel (kg), facultatif','number','kg')+many('muscles','Quels groupes musculaires ?',SPL('Fessiers|Jambes|Dos|Épaules|Bras|Pectoraux|Abdos'))+one('evolution','Comment suivre ton évolution ?',SPL('Poids|Mensurations|Autrement')):'')
+(OB().fitGoal==='Réaliser une recomposition corporelle'?yn('trackWeight','Souhaites-tu suivre ton poids ?')+(OB().trackWeight==='Oui'?text('weight','Ton poids actuel (kg), facultatif','number','kg'):'')+yn('trackMeas','Souhaites-tu suivre tes mensurations ?')+text('body','Tes principaux objectifs physiques'):'')
+many('activities','Quelles activités ?',SPL('Musculation|Cardio|Pilates|Yoga|Course à pied|Natation|Vélo|Sports collectifs|Danse|Marche|Autre|Aucune actuellement'))+one('sessions','Séances par semaine',SPL('1 à 2|3|4|5 ou plus|Pas encore défini'))+q('Quels jours ?',dayChips('sportDays'))+one('place','Où t’entraîner ?',SPL('Salle de sport|À la maison|En extérieur|Plusieurs endroits|Autre'))+many('food','Tes habitudes alimentaires',SPL('Je cuisine régulièrement|Je fais du batch cooking|Je mange souvent à l’extérieur|Je manque de temps pour cuisiner|Mieux organiser mes repas|Équilibrer davantage mon alimentation|Découvrir de nouvelles recettes|Autre'))+(OB().fitGoal?many('track','Que veux-tu suivre ?',indicators()):'')},
{t:'Le temps de prendre soin de toi.',s:'Des soins à ton rythme, qui te font du bien.',body:()=>why('Tes soins deviennent des habitudes (chaque jour, semaine ou mois) que tu coches sur l’accueil.')+many('beauty','Que veux-tu améliorer ou entretenir ?',SPL('Peau|Cheveux|Ongles|Maquillage|Style vestimentaire|Soins du corps|Sourcils et cils|Bien-être général|Autre'))+one('level','Ta routine actuelle',[['Débutant','Je débute'],['Intermédiaire','J’ai quelques habitudes'],['Avancé','Ma routine est complète']])+one('beautyTime','Temps pour ta routine beauté',SPL('10 minutes par jour|20 minutes par jour|30 minutes par jour|Plus de 30 minutes|Cela dépend des jours'))+many('care','Quels soins intégrer ?',[...Object.keys(CARE),'Autre'])+one('products','Suivre tes produits beauté ?',SPL('Une liste de souhaits|Les produits utilisés|Les deux|Non'))},
{t:'Construis ton avenir.',s:'Organise tes finances et donne une direction à tes projets.',body:()=>{const o=OB(),months=bKeys().length;return why('<b>Finance</b> : au début de chaque mois, tu répartis tes revenus entre des catégories fixes. Aucune dépense à saisir au jour le jour.')
+one('money','Ta priorité financière',SPL('Constituer une épargne de sécurité|Épargner pour un projet précis|Mieux répartir mon budget|Augmenter ma capacité d’épargne|Réduire certaines dépenses|Financer un voyage|Préparer un achat important|Autre'))
+many('sources','Tes sources de revenus',SOURCES,'Facultatif.')
+(has('sources','Salaire')?text('base','Salaire de base par mois (€)','number','€'):'')
+(has('sources','Titres-restaurant')?text('ticket','Valeur d’un titre-restaurant (€)','number','€'):'')
+SOURCES.slice(2).map((s,i)=>has('sources',s)?text('inc'+(i+2),s+' : montant par mois (€)','number','€'):'').join('')
+one('save','Combien épargner chaque mois ?',[['50','50 €'],['100','100 €'],['150','150 €'],['200','200 €'],['300','300 €'],['500','500 € ou plus'],['Autre','Montant personnalisé'],['?','Je ne sais pas encore']])
+q('Tes catégories de budget',chips2('cats',catNames(),true)+`<div class="row">${field('newCat','Autre catégorie')}<button type="button" data-act="obcat">Ajouter</button></div>`)
+(months?'<p class="muted">Tes montants par catégorie se règlent dans Finance.</p>':(o.cats||[]).length?q('Enveloppe par mois, facultatif',(o.cats||[]).filter(c=>c!=='Abonnements').map(c=>`<label class="field"><span>${E(c)}</span>${field('env.'+c.replace(/\./g,' '),c,'number','€')}</label>`).join('')):'')
+yn('project','Créer un objectif d’épargne précis ?')+(o.project==='Oui'?q('Ton projet',field('pName','Nom du projet')+field('pGoal','Montant à atteindre (€)','number')+dated('pDate','Date cible')+field('pSaved','Déjà épargné (€), facultatif','number')):'')
+why('<b>Carrière et projets</b> : objectifs avec progression, compétences, projets, réussites, formations et bilan trimestriel.')
+one('situation','Ta situation actuelle',SITUATIONS)
+many('pro','Tes objectifs professionnels',[...(PRO[o.situation]||[]),...PRO_ALL])
+(PROQ[o.situation]||[]).map(([k,l])=>text(k,l)).join('')
+many('skills','Compétences à développer',DOMAINS)+q('Ajoute les tiennes',field('skillsMine','Compétences, séparées par des virgules'))
+one('training','Suivre des formations ?',SPL('Oui|Non|Je ne sais pas encore'))
+(o.training==='Oui'?q('Tes formations',(o.trainings||[]).map((x,i)=>`<div class="hedit">${field(`trainings.${i}.name`,'Nom de la formation')}${field(`trainings.${i}.domain`,'Domaine')}${dated(`trainings.${i}.start`,'Début')}${dated(`trainings.${i}.end`,'Fin')}<div class="opts">${SPL('À venir|En cours|Terminée').map(v=>`<button type="button" class="${x.st===v?'on':''}" data-act="obst" data-i="${i}" data-v="${v}">${v}</button>`).join('')}</div></div>`).join('')+'<button type="button" data-act="obtrain">+ Ajouter une formation</button>'):'')}},
{t:'Crée la vie que tu aimes.',s:'Découvre de nouvelles passions et enrichis ton quotidien.',body:()=>why('Culture et savoirs (livres, films, un sujet par mois, sorties) et Mes envies.')+one('books','Livres à lire en 2027',[['3','3'],['6','6'],['12','12'],['18','18'],['24','24'],['Autre','Autre'],['0','Pas d’objectif']])+many('culture','Domaines culturels à découvrir',SPL('Cinéma|Littérature|Histoire|Art|Sciences|Actualité et société|Musique|Philosophie|Géographie et voyages|Autre'))+many('hobbies','Loisirs à développer',SPL('Tricot|Crochet|Poterie|Peinture|Photographie|Cuisine|Jardinage|Couture|Musique|Écriture|Bricolage|Autre'))+one('experiences','Nouvelles expériences à vivre cette année',[['5','5'],['10','10'],['15','15'],['20','20'],['30','30 ou plus'],['0','Sans nombre']])},
{t:'Construis tes habitudes',s:()=>'Choisis les habitudes que tu veux construire. Commence petit, reste '+gx('régulier','régulière','régulier·ère')+' et crée une routine qui fonctionne pour toi.',body:()=>{const x=OB();return why('Aucune n’est obligatoire. Chaque habitude se coche sur l’accueil, et tu pourras la modifier ou la supprimer à tout moment.')
+libList(n=>has('lib',n),'oblib')
+(has('lib',STEPHAB)?text('steps','Ton objectif de pas par jour','number','8000')+chips2('steps',[['6000','6 000'],['8000','8 000'],['10000','10 000']]):'')
+weekly().map(([name,k])=>q(`« ${name} » : quels jours ?`,dayChips(k),'Sans choix : le dimanche.')).join('')
+q('Créer ta propre habitude',(x.custom||[]).map((c,i)=>`<div class="li"><span class="grow">${E(c.t)}<br><span class="muted">${E(c.cat||'Sans catégorie')} · ${FREQ.find(f=>f[0]===c.f)[1]}</span></span><button type="button" class="x" data-act="obrm" data-i="${i}" aria-label="Retirer">✕</button></div>`).join('')+field('newName','Nom de l’habitude')+chips2('newF',FREQ)+chips2('newCat2',HCATS)+'<p><button type="button" data-act="obadd">+ Ajouter</button></p>')
+one('morning','Durée de ta routine du matin',SPL('10 minutes|20 minutes|30 minutes|45 minutes|1 heure'))+one('evening','Durée de ta routine du soir',SPL('15 minutes|20 minutes|30 minutes|45 minutes|1 heure'))+one('block','Ton principal obstacle à la régularité',SPL('Je procrastine|Je manque de motivation|Je manque de temps|Je commence sans terminer|Mes objectifs sont trop ambitieux|J’ai du mal à m’organiser|J’ai du mal à tenir dans la durée|Mes journées sont trop irrégulières|Autre'))}}];

const val=k=>OB()[k]==='Autre'?OB()[k+'Other']||'':OB()[k]||'';
const list=k=>(OB()[k]||[]).map(v=>v==='Autre'?OB()[k+'Other']||'':v).filter(Boolean);
function summary(){const o=OB(),money=[val('money'),o.project==='Oui'&&o.pName?`${o.pName}${N(o.pGoal)?' : '+eur(N(o.pGoal)):''}`:''].filter(Boolean).join(' · ');
const rows=[['Prénom',o.name],['Mot de l’année',val('word')],['Objectif principal',gd(val('goal'))],['Domaines prioritaires',list('areas').join(', ')],['Objectif sportif',val('fitGoal')],['Objectif financier',money],['Objectifs professionnels',list('pro').join(', ')],['Livres à lire',N(val('books'))||'']].filter(r=>r[1]);
return rows.map(([a,b])=>`<div class="li"><span class="muted">${a}</span><b class="grow right">${E(b)}</b></div>`).join('')||'<p class="muted">Tu pourras compléter tes réponses dans Réglages.</p>'}
const FINAL={t:'Ton 2027 commence aujourd’hui.',s:'Tu as défini tes envies, tes priorités et tes ambitions.',body:()=>`<p>Il est maintenant temps de passer à l’action. Chaque petite habitude compte. À toi de jouer.</p>${summary()}<p>${gcal.cache()?'Google Agenda connecté ✓':'<button type="button" data-act="gcal">Connecter Google Agenda (facultatif)</button>'}</p>`};

function onboarding(){if(!D.journal.ob?._init)obPrefill();const i=Math.min(N(D.journal.onbStep),STEPS.length),S=i===STEPS.length?FINAL:STEPS[i];
setTimeout(()=>ui.onbSeen=i,700);
return`<div class="onb"><div class="top">${i?`<button class="ghost" data-act="onb" data-v="${i-1}">Retour</button>`:'<img class="brand" src="logo.svg" alt="ME">'}<button class="ghost" data-act="obquit">Plus tard</button></div><div class="steps">${STEPS.map((_,k)=>`<button type="button" class="${k<=i?'on':''}" ${OB().done||k<i?`data-act="onb" data-v="${k}"`:'disabled'} aria-label="Étape ${k+1}"></button>`).join('')}</div><p class="muted">${i<STEPS.length?`Étape ${i+1} sur ${STEPS.length}`:'Résumé'}</p><h1 data-type="onb-t${i}" data-speed="45">${S.t}</h1><p data-type="onb-s${i}" data-delay="${S.t.length*45+150}" data-speed="18">${typeof S.s==='function'?S.s():S.s}</p><section class="card ${ui.onbSeen===i?'':'rise'}">${S.body()}</section><button class="go" data-act="onb" data-v="${i+1}">${i===0?'C’est parti':i===STEPS.length?'Créer mon ME':'Continuer'}</button></div>`}

function apply(){const o=OB(),J=D.journal,B=D.budget,W=D.work,norm=s=>String(s).trim().toLowerCase();
const addOnce=(arr,key,item)=>{if(item[key]&&!arr.some(x=>norm(x[key])===norm(item[key])))arr.push({id:uid()+arr.length,...item})};
const event=(t,d,type)=>{if(d&&!J.events.some(e=>e.t===t&&e.d===d))J.events.push({id:uid(),t,d,type})};
const goal=(t,cat)=>addOnce(D.goals.list,'t',{t,cat,desc:'',due:'',prio:'Moyenne',status:'À faire',prog:0,notes:''});
if(list('areas').length)J.focus=list('areas').slice(0,3);
if(val('goal'))goal(val('goal'),CAT[3]);
/* sport */
if(N(o.weight)>0)D.life.start=N(o.weight);if(o.fitGoal==='Perdre du poids'&&N(o.weightGoal)>0)D.life.target=N(o.weightGoal);
const n={'1 à 2':2,'3':3,'4':4,'5 ou plus':5}[o.sessions];
const activity=(o.activities||[]).find(a=>!['Autre','Aucune actuellement'].includes(a));
if(n)J.targets.sessions=n;
if(n||activity)for(const d of o.sportDays||[])if(!D.life.program.some(p=>p.day===DAYNAMES[d]))D.life.program.push({id:'p'+uid(),day:DAYNAMES[d],name:activity||'Séance',desc:''});
/* habitudes */
const habit=(t,f,re,days,tag)=>{if(!t||D.habits.list.some(h=>re?re.test(h.t):norm(h.t)===norm(t)))return;const h={id:uid()+D.habits.list.length,t,f};if(tag){h.tag=tag;h.cat='Beauté'}if(f==='d')h.slot='day';if(f==='w'){h.days=days?.length?days.map(Number).sort():[6];h.n=h.days.length}if(f==='m')h.wk=1;D.habits.list.push(h)};
for(const name of o.lib||[]){const x=libItem(name);if(x&&!inHabits(name))makeHabit(name,x.f,x.cat,{days:o['ld'+LIB.w.findIndex(y=>y[0]===name)],steps:name===STEPHAB?N(o.steps)||8000:0})}
for(const c of o.custom||[])if(!D.habits.list.some(h=>norm(h.t)===norm(c.t)))makeHabit(c.t,c.f,c.cat);
Object.entries(CARE).forEach(([name,[f,re]],i)=>{if(has('care',name))habit(name,f,re,o['cd'+i],'beauty')});
if(has('care','Autre'))habit(o.careOther,'w',null,null,'beauty');
let sport=D.habits.list.find(h=>h.auto==='sport');if(!sport&&n)D.habits.list.push(sport={id:'w0'+uid(),t:'Séances de sport',f:'w',auto:'sport',n});if(sport&&n)sport.n=n;
/* budget : on complète sans toucher aux montants déjà saisis */
const fresh=!Object.keys(B.months).length;
if(has('sources','Salaire')&&N(o.base)>0)B.cfg.base=N(o.base);
if(has('sources','Titres-restaurant')){if(N(o.ticket)>0)B.cfg.ticket=N(o.ticket)}else if(fresh&&(o.sources||[]).length)B.cfg.ticket=0;
if(fresh)B.cfg.incomes=SOURCES.slice(2).map((s,i)=>({t:s,v:N(o['inc'+(i+2)])})).filter((x,i)=>has('sources',x.t)&&x.v>0);
const names=[...(o.cats||[])];if(N(o.save==='Autre'?o.saveOther:o.save)>0&&!names.includes('Épargne'))names.push('Épargne');
for(const name of names){let c=B.cats.find(x=>norm(x.name)===norm(name)||(name==='Abonnements'&&x.subs));if(!c){c={id:uid()+B.cats.length,name,type:BCATS[name]||'Loisir',a:accs()[0],p:''};if(name==='Abonnements')c.subs=true;B.cats.push(c)}
else if(c.archived)c.archived=false;
if(fresh){const v=N((o.env||{})[name.replace(/\./g,' ')])||(c.type==='Épargne'?N(o.save==='Autre'?o.saveOther:o.save):0);if(v>0)(B.cfg.defaults??={})[c.id]=v}}
const monthly=N(o.save==='Autre'?o.saveOther:o.save);if(monthly>0&&!N(J.annual))J.annual=monthly*12;
if(o.project==='Oui'&&o.pName){addOnce(J.projects,'t',{t:o.pName,goal:N(o.pGoal),saved:N(o.pSaved),date:o.pDate||''});event('Objectif : '+o.pName,o.pDate,'Échéance')}
/* carrière */
for(const t of list('pro'))goal(t,CAT[4]);
for(const k of['proProjects','revenueGoal','learnGoal'])if((PROQ[o.situation]||[]).some(x=>x[0]===k)&&o[k])goal(o[k],CAT[4]);
for(const t of[...list('skills'),...String(o.skillsMine||'').split(',').map(s=>s.trim())])addOnce(W.skills,'t',{t});
if(o.training==='Oui')for(const x of o.trainings||[]){if(!x.name)continue;addOnce(W.trainings,'t',{t:[x.name,x.domain,x.st].filter(Boolean).join(' · '),domain:x.domain||'',start:x.start||'',end:x.end||'',st:x.st||''});event('Fin de formation : '+x.name,x.end,'Échéance')}
/* lifestyle */
if(o.books)J.targets.books=N(val('books'))||'';
if(o.experiences)J.targets.experiences=N(o.experiences)||'';
for(const h of list('hobbies'))if(!D.dream.bucket.some(b=>norm(b.t).includes(norm(h))))D.dream.bucket.push({id:'b'+uid()+D.dream.bucket.length,cat:'Loisirs créatifs',t:'Découvrir : '+h,desc:'',done:false,date:'',img:''});
regender();o.done=true;o.paused=false;J.onboarded=true;J.onbStep=0;
for(const d of['habits','goals','life','work','dream','budget','journal'])save(d)}

ACT.onb=d=>{if(+d.v>STEPS.length){apply();location.hash='dashboard';scrollTo(0,0)}else{set('journal.onbStep',+d.v);scrollTo(0,0)}};
ACT.obquit=()=>{set('journal.ob.paused',true);set('journal.onboarded',true);location.hash='dashboard'};
ACT.obsel=d=>{const p='journal.ob.'+d.k,cur=get(p),solo=v=>/^(Aucun|Aucune|Je préfère|Non$)/.test(v);
if(!d.m)return set(p,cur===d.v?'':d.v);
let a=cur||[];a=a.includes(d.v)?a.filter(x=>x!==d.v):solo(d.v)?[d.v]:[...a.filter(x=>!solo(x)),d.v];set(p,a)};
ACT.obcat=()=>{const t=String(OB().newCat||'').replace(/\./g,' ').trim();if(!t)return;set('journal.ob.cats',[...new Set([...(OB().cats||[]),t])]);set('journal.ob.newCat','')};
ACT.oblib=d=>{const a=OB().lib||[];set('journal.ob.lib',a.includes(d.v)?a.filter(x=>x!==d.v):[...a,d.v])};
ACT.obadd=()=>{const t=String(OB().newName||'').trim();if(!t)return toast('Donne un nom à ton habitude');set('journal.ob.custom',[...(OB().custom||[]),{t,f:OB().newF||'d',cat:OB().newCat2||''}]);set('journal.ob.newName','')};
ACT.obrm=d=>set('journal.ob.custom',OB().custom.filter((_,i)=>i!==+d.i));
ACT.obtrain=()=>set('journal.ob.trainings',[...(OB().trainings||[]),{name:'',domain:'',start:'',end:'',st:'À venir'}]);
ACT.obst=d=>set(`journal.ob.trainings.${d.i}.st`,d.v);
