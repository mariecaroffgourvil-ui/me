/* Culture et savoirs : livres, « Choisis pour moi », apprentissages et sorties (maquette V2). */
const COVERS=['#a9c08c','#e8a48e','#e8c27a','#9db4d6','#cbd59c','#f0b9a0'];
const coverColor=s=>COVERS[[...String(s)].reduce((a,c)=>a+c.charCodeAt(0),0)%COVERS.length];
const BOOK_GENRES=['Roman','Classique','Policier','Science-fiction','Fantasy','Romance','Essai','BD'];
const BOOKS=[
['petit-prince','Le Petit Prince','Antoine de Saint-Exupéry',1943,'Classique','Un aviateur tombé en panne dans le désert voit apparaître un enfant venu d’une minuscule planète. Une histoire courte sur l’amitié, l’enfance et ce qui compte vraiment.'],
['etranger','L’Étranger','Albert Camus',1942,'Classique','À Alger, Meursault traverse les événements avec un détachement qui déroute. Un drame va obliger la société à le juger, lui et sa façon d’être.'],
['orgueil','Orgueil et Préjugés','Jane Austen',1813,'Romance','Elizabeth Bennet a de l’esprit et peu de fortune. Sa première rencontre avec le réservé M. Darcy se passe mal, et les jugements rapides ont la vie dure.'],
['dune','Dune','Frank Herbert',1965,'Science-fiction','Une famille noble reçoit la charge d’une planète désertique, seule source d’une substance très convoitée. Le jeune Paul doit y apprendre à survivre.'],
['1984','1984','George Orwell',1949,'Science-fiction','Dans un État qui surveille tout et réécrit le passé, un employé ordinaire commence à penser par lui-même.'],
['jane-eyre','Jane Eyre','Charlotte Brontë',1847,'Romance','Orpheline et sans appui, Jane devient gouvernante dans un manoir. Elle y découvre un maître déroutant et des bruits inexpliqués.'],
['madame-bovary','Madame Bovary','Gustave Flaubert',1857,'Classique','Emma rêve d’une vie de roman et s’ennuie auprès de son mari, médecin de campagne.'],
['miserables','Les Misérables','Victor Hugo',1862,'Classique','Sorti du bagne, Jean Valjean tente de devenir un autre homme, tandis qu’un policier ne l’oublie pas.'],
['bel-ami','Bel-Ami','Guy de Maupassant',1885,'Classique','Un jeune homme sans le sou grimpe dans le Paris de la presse grâce à son charme et à son ambition.'],
['gatsby','Gatsby le Magnifique','F. Scott Fitzgerald',1925,'Roman','Un voisin observe les fêtes somptueuses d’un millionnaire mystérieux, tourné vers un amour d’autrefois.'],
['ecume','L’Écume des jours','Boris Vian',1947,'Roman','Dans un monde inventif et fantasque, une histoire d’amour se heurte à la maladie.'],
['solitude','Cent Ans de solitude','Gabriel García Márquez',1967,'Roman','Plusieurs générations d’une famille se succèdent dans un village où le merveilleux fait partie du quotidien.'],
['amie','L’Amie prodigieuse','Elena Ferrante',2011,'Roman','Dans un quartier pauvre de Naples, deux fillettes grandissent ensemble, entre admiration et rivalité.'],
['ackroyd','Le Meurtre de Roger Ackroyd','Agatha Christie',1926,'Policier','Dans un village anglais, un notable est retrouvé mort. Hercule Poirot, à la retraite, reprend du service.'],
['dix','Ils étaient dix','Agatha Christie',1939,'Policier','Dix inconnus sont invités sur une île. Une voix les accuse, et la peur s’installe.'],
['maigret','Le Chien jaune','Georges Simenon',1931,'Policier','À Concarneau, des incidents inquiétants s’enchaînent. Le commissaire Maigret observe la ville et ses habitudes.'],
['fondation','Fondation','Isaac Asimov',1951,'Science-fiction','Un savant prévoit la chute d’un empire galactique et imagine un plan pour raccourcir les siècles de chaos.'],
['fahrenheit','Fahrenheit 451','Ray Bradbury',1953,'Science-fiction','Dans une société où les pompiers brûlent les livres, l’un d’eux commence à se poser des questions.'],
['hobbit','Le Hobbit','J. R. R. Tolkien',1937,'Fantasy','Un hobbit casanier part avec des nains reprendre un trésor gardé par un dragon.'],
['sorcier','Harry Potter à l’école des sorciers','J. K. Rowling',1997,'Fantasy','Le jour de ses onze ans, un garçon apprend qu’il est sorcier et rejoint une école pas comme les autres.'],
['terremer','Le Sorcier de Terremer','Ursula K. Le Guin',1968,'Fantasy','Un jeune mage doué et orgueilleux libère une ombre qu’il devra affronter.'],
['persuasion','Persuasion','Jane Austen',1817,'Romance','Des années après avoir renoncé à un mariage, Anne retrouve celui qu’elle avait éconduit.'],
['sapiens','Sapiens','Yuval Noah Harari',2011,'Essai','Une grande histoire de l’espèce humaine, des premiers chasseurs-cueilleurs à nos sociétés.'],
['chambre','Une chambre à soi','Virginia Woolf',1929,'Essai','Pourquoi si peu de femmes dans l’histoire littéraire ? Une réflexion sur l’argent, le temps et un lieu à soi.'],
['persepolis','Persepolis','Marjane Satrapi',2000,'BD','L’enfance et la jeunesse de l’autrice en Iran puis en Europe, racontées en noir et blanc.'],
['maus','Maus','Art Spiegelman',1986,'BD','Un fils recueille le récit de son père, survivant de la Shoah. Les personnages sont dessinés en animaux.'],
['asterix','Astérix le Gaulois','René Goscinny et Albert Uderzo',1961,'BD','Un petit village résiste à l’occupant romain grâce à une potion et à beaucoup d’aplomb.']
].map(([id,t,a,y,g,r])=>({id,t,a,y,g,r}));
const bookHay=b=>plain([b.t,b.a,b.y].join(' '));
const myBook=b=>D.work.books.findIndex(x=>x.cat===b.id||plain(x.t)===plain(b.t));
const cover=(t,cls='')=>{const b=BOOKS.find(x=>x.t===t),f=!b&&SERIES.find(x=>x.t===t)||!b&&CLASSICS.find(x=>x.t===t);return`<span class="cov ${cls}" style="background:${coverColor(t)}">${E(t)}${b?coverImg(b):f?localImg(f.id,f.t)||f.id[0]==='s'&&tvImg(f.o,f.y,f.t)||'':''}</span>`};
const seg=(key,cur,opts)=>`<div class="wide"><div class="seg">${opts.map(([v,t])=>`<button class="${cur===v?'on':''}" data-filter="${key}" data-v="${v}" aria-pressed="${cur===v}">${t}</button>`).join('')}</div></div>`;
const pickBtn=kind=>`<button class="pickme wide" data-act="pick" data-k="${kind}">Choisis pour moi</button>`;
const gchips=(name,list)=>`<div class="gchips">${[['','Tous'],...list].map(([v,t])=>`<button class="chip ${(ui.filter[name]||'')===v?'on':''}" data-filter="${name}" data-v="${v}">${t}</button>`).join('')}</div>`;
function booksFind(){const q=ui.search?.book||'',g=ui.filter.gbook||'',ok=b=>matches(bookHay(b),[b.g],q,g);
setTimeout(loadCovers);return bookTasteCard()+pickBtn('book')+recoView('book')+`<h2 class="wide sect">Tout découvrir</h2><div class="wide finder"><input type="search" class="full" id="search-book" data-search="book" value="${E(q)}" placeholder="Rechercher un titre, un auteur" aria-label="Rechercher un livre">${gchips('gbook',BOOK_GENRES.map(x=>[x,x]))}</div>`
+`<div class="cgrid wide">${BOOKS.map(b=>`<button class="ccard" data-act="bookOpen" data-v="${b.id}" data-hay="${E(bookHay(b))}" data-genres="${b.g}" ${ok(b)?'':'hidden'}>${cover(b.t)}<b>${E(b.t)}</b><small>${E(b.a)} · ${b.y}</small></button>`).join('')}</div><p class="muted wide" id="nores" ${BOOKS.some(ok)?'hidden':''}>Aucun résultat.</p>`+(D.work.tastes?.book||ui.btSkip?'<div class="wide center"><button class="ghost" data-act="btOpen">Revoir mes goûts</button></div>':'')+'<p class="muted wide">Couvertures : <a href="https://openlibrary.org" target="_blank" rel="noopener">Open Library</a>.</p>'}
const fiche=(t,by,meta,extra='')=>`<section class="card wide fiche">${cover(t,'lg')}<div><h2>${E(t)}</h2><p class="muted">${E(by)}</p><small class="muted">${E(meta)}</small>${extra}</div></section>`;
function bookFiche(b){const i=myBook(b),x=D.work.books[i],n=+x?.rating||0;
return`<button class="backlink wide" data-act="bookBack">‹ Tous les livres</button>`+fiche(b.t,b.a,b.y+' · '+b.g)
+card('Résumé',`<p>${E(b.r)}</p>`,'wide')
+card('',`<span class="flab">Mon statut</span><div class="gchips">${['À lire','En cours','Terminé'].map(v=>`<button class="chip ${x?.status===v?'on':''}" data-act="catSt" data-v="${v}" data-b1="${b.id}" aria-pressed="${x?.status===v}">${v}</button>`).join('')}</div>`
+(x?`<span class="flab">Ma note</span><div class="stars" role="group" aria-label="Ma note">${[1,2,3,4,5].map(v=>`<button class="${v<=n?'on':''}" data-act="cycle" data-p="work.books.${i}.rating" data-v="${n===v?'':v}" aria-label="${v} sur 5">★</button>`).join('')}</div>${area(`work.books.${i}.review`,'Mon avis (facultatif)',3)}`:''),'wide')
+(x?'<p class="muted wide center">✓ Dans mes livres</p>':`<button class="go full-btn wide" data-act="bookAdd" data-v="${b.id}">Ajouter à mes livres</button>`)}
const addBook=(b,status='À lire')=>{let i=myBook(b);if(i<0){i=D.work.books.length;set('work.books',[...D.work.books,{id:uid(),cat:b.id,t:b.t,author:b.a,status:'À lire',start:'',end:'',rating:'',review:'',cover:''}])}set(`work.books.${i}.status`,status);if(status==='Terminé'&&!D.work.books[i].end)set(`work.books.${i}.end`,TODAY())};
const bookById=id=>BOOKS.find(b=>b.id===id);
ACT.bookOpen=d=>{ui.book=d.v;ui.filter.bk="find";top0()};
ACT.bookBack=()=>{ui.book=null;top0()};
ACT.bookAdd=d=>{addBook(bookById(d.v));toast('Ajouté à tes livres')};
ACT.catSt=d=>addBook(bookById(d.b1),d.v);
/* séries : saisons (seulement quand le compte est arrêté) et résumés sans spoiler, dans l’ordre de SERIES */
const SINFO=[
['5 saisons · terminée','Des histoires indépendantes où le quotidien bascule dans l’étrange, avec souvent une chute inattendue.'],
['6 saisons · terminée','Un agent britannique très élégant et ses partenaires déjouent des complots aussi farfelus que dangereux.'],
['terminée','Un inspecteur à l’imperméable froissé, faussement distrait, observe les détails que les coupables ont négligés.'],
['9 saisons · terminée','À New York, un humoriste et ses amis font des petits riens de la vie une source de complications.'],
['3 saisons','La mort d’une lycéenne bouleverse une petite ville forestière. L’agent Cooper découvre que tout le monde y cache quelque chose.'],
['11 saisons','Deux agents du FBI, l’un convaincu, l’autre sceptique, enquêtent sur des affaires inexpliquées.'],
['10 saisons · terminée','Six amis à New York partagent cafés, colocations, travail et histoires de cœur.'],
['15 saisons · terminée','Les urgences d’un hôpital de Chicago, entre gestes qui sauvent et vies personnelles malmenées.'],
['7 saisons · terminée','Une lycéenne choisie pour combattre les vampires essaie aussi d’avoir une vie normale.'],
['6 saisons · terminée','Quatre amies à New York parlent d’amour, de désir et d’amitié avec franchise.'],
['6 saisons · terminée','Un chef mafieux du New Jersey consulte une psychiatre, tiraillé entre sa famille et ses affaires.'],
['7 saisons · terminée','Dans les coulisses de la Maison-Blanche, une équipe gère crises et convictions à toute vitesse.'],
['5 saisons · terminée','Une famille qui tient des pompes funèbres à Los Angeles doit apprendre à vivre autrement après un deuil.'],
['5 saisons · terminée','À Baltimore, police et trafiquants sont suivis de près, et toute une ville avec eux.'],
['6 saisons · terminée','Les survivants d’un accident d’avion découvrent que leur île n’a rien d’ordinaire.'],
['8 saisons · terminée','Dans une banlieue impeccable, des voisines mènent leur vie tandis que des secrets remontent.'],
['6 livres','La légende du roi Arthur, avec des chevaliers bien moins héroïques que prévu.'],
['9 saisons · terminée','Le quotidien d’une entreprise de papier, filmé comme un documentaire, avec un patron très embarrassant.'],
['en cours','Des internes en chirurgie apprennent leur métier entre urgences, fatigue et relations compliquées.'],
['7 saisons · terminée','Dans la publicité des années 1960, un créatif brillant cache une grande part de lui-même.'],
['5 saisons · terminée','Un professeur de chimie discret, gravement malade, se lance dans la fabrication de drogue et découvre un côté de lui qu’il ne soupçonnait pas.'],
['4 saisons','Sherlock Holmes et le docteur Watson mènent leurs enquêtes dans le Londres d’aujourd’hui.'],
['6 saisons · terminée','La vie d’une grande famille anglaise et de ses domestiques, au début du XXe siècle.'],
['8 saisons · terminée','Des familles puissantes se disputent un trône pendant qu’une menace plus ancienne se réveille.'],
['','Des histoires indépendantes qui imaginent les dérives de nos technologies.'],
['6 saisons · terminée','À Washington, un élu prêt à tout manœuvre pour monter toujours plus haut.'],
['','Chaque saison raconte une nouvelle affaire criminelle dans l’Amérique des grands froids, entre noirceur et humour.'],
['','Chaque saison suit une enquête différente et les failles de celles et ceux qui la mènent.'],
['4 saisons','Dans une agence artistique parisienne, des agents jonglent avec les caprices des stars et leurs propres soucis.'],
['5 saisons · terminée','Un agent rentre d’une longue mission sous fausse identité et peine à quitter son personnage.'],
['5 saisons · terminée','Dans une petite ville des années 1980, la disparition d’un garçon révèle des phénomènes inquiétants.'],
['6 saisons · terminée','Le règne d’Elizabeth II, entre devoir public et vie privée.'],
['2 saisons','Une jeune Londonienne à l’humour féroce se confie directement au public, entre deuil et désordre.'],
['5 parties · terminée','Un mystérieux stratège réunit une équipe pour un braquage hors norme.'],
['6 saisons · terminée','Dans un régime totalitaire, une femme réduite au rôle de « servante » tente de tenir.'],
['3 saisons · terminée','La disparition d’enfants dans une ville allemande ouvre une énigme qui traverse le temps.'],
['4 saisons · terminée','Les héritiers d’un empire des médias se déchirent autour de la succession du père.'],
['mini-série','Le récit de la catastrophe nucléaire de 1986 et de celles et ceux qui ont dû y faire face.'],
['','Des lycéens traversent amours, dépendances et quête d’identité. Série destinée à un public averti.'],
['','Un chef de grande cuisine reprend la sandwicherie familiale à Chicago, avec une équipe à apprivoiser.']];
const sInfo=f=>SINFO[SERIES.indexOf(f)]||['',''];
const genreNames=f=>f.g.map(g=>GENRES.find(x=>x[0]===g)?.[1]).filter(Boolean).join(' · ');
/* « Choisis pour moi » : d’abord les genres aimés, jamais ce qui est déjà dans tes listes */
function pickPool(kind){const all=scored(kind),mine=all.filter(r=>r.score>0);return{list:(mine.length?mine:all).map(r=>r.x),liked:mine.length>0}}
function choose(kind){const{list}=pickPool(kind),others=list.filter(x=>x.id!==ui.pick?.id),a=others.length?others:list;ui.pick=a.length?{kind,id:a[Math.floor(Math.random()*a.length)].id}:{kind,id:null}}
ACT.pick=d=>{choose(d.k);top0()};
ACT.pickBack=()=>{ui.pick=null;top0()};
ACT.pickKeep=d=>{if(d.k==='book'){addBook(bookById(d.v));toast('Ajouté à tes livres')}else{putFilm(d.v,d.seen?{seen:true,date:TODAY()}:{list:true});toast(d.seen?'C’est noté':'Ajouté à ta liste')}choose(d.k)};
function pickView(){const{kind,id}=ui.pick,book=kind==='book',serie=kind==='serie',x=book?bookById(id):id&&workById(id),liked=pickPool(kind).liked,many=book?'livres':serie?'séries':'films';
const back=`<button class="backlink wide" data-act="pickBack">‹ ${serie?'Toutes les':'Tous les'} ${many}</button>`;
if(!x)return back+card('',empty('Tu as déjà tout dans tes listes.'),'wide');
return back+`<section class="pickhead wide"><b>Choisi pour toi</b><span>${liked?'D’après tes genres et tes notes.':'Une idée au hasard.'}</span></section>`
+(book?fiche(x.t,x.a+' · '+x.y,x.g):fiche(x.t,x.d+' · '+x.y,genreNames(x),serie&&seasonLabel(x)?`<p class="season">${seasonLabel(x)}</p>`:''))
+card(serie?'Résumé sans spoiler':'Résumé',`<p>${E(book?x.r:workInfo(x))}</p>`,'wide')
+`<div class="wide vstack"><button class="go" data-act="pickKeep" data-k="${kind}" data-v="${x.id}">Ajouter à mes ${many}</button>${book?'':`<button class="soft" data-act="pickKeep" data-k="${kind}" data-v="${x.id}" data-seen="1">${serie?'Je l’ai vue':'Je l’ai vu'}</button>`}<button class="soft" data-act="pick" data-k="${kind}">Une autre idée</button></div>`}
/* apprendre : les leçons écrites, leurs quiz, et ce qui est à rejouer un mois après */
const SHORT={ART_CULTURE:'Art et culture',HISTOIRE:'Histoire',SCIENCES_NATURE:'Sciences',PSYCHOLOGIE:'Psychologie',PHILOSOPHIE:'Philosophie',GEOGRAPHIE:'Géographie',ECONOMIE_FINANCE:'Économie',TECH_INNOVATION:'Technologie',SOCIETE_ACTU:'Société',CINEMA_LITTERATURE:'Cinéma et livres',MUSIQUE:'Musique',GASTRONOMIE:'Cuisine',MODE_LIFESTYLE:'Art de vivre',BUSINESS:'Business',LANGUES:'Langues'};
/* l’ancien « sujet du mois » déjà lu reste compté */
const readMap=()=>{const c=mlCfg(),out={};for(const[m,e]of Object.entries(c.history||{}))if(e.done)out[e.theme+'|'+e.level]={read:m+'-01'};return{...out,...(c.read||{})}};
const markRead=(key,more={})=>{const c=mlCfg();(c.read??={})[key]={read:TODAY(),...readMap()[key],...more};save('work')};
const lessonsAll=()=>THEMES.flatMap(([th])=>LEVELS.map(([lv])=>({key:th+'|'+lv,th,lv,x:LESSONS[th+'|'+lv]?.[0]})).filter(l=>l.x));
const lessonOf=key=>lessonsAll().find(l=>l.key===key);
function learnList(){const read=readMap(),mine=mlCfg().topics,q=ui.search?.lesson||'',th=ui.filter.glesson||'',lv=ui.filter.lvl||'';
const all=lessonsAll().filter(l=>!lv||l.lv===lv).sort((a,b)=>mine.includes(b.th)-mine.includes(a.th));
const due=Object.entries(read).filter(([k,r])=>r.quiz&&QUIZ[k]&&r.quiz<=dayPlus(TODAY(),-30)&&lessonOf(k)).sort((a,b)=>a[1].quiz.localeCompare(b[1].quiz))[0];
const hay=l=>plain(l.x.title+' '+themeName(l.th)),ok=l=>matches(hay(l),[l.th],q,th);
return(due?`<section class="replay wide"><small>À rejouer</small><h2>${E(lessonOf(due[0]).x.title)}</h2><p>3 questions, pour voir ce qu’il t’en reste un mois après.</p><button data-act="quizStart" data-v="${due[0]}">Rejouer le quiz</button></section>`:'')
+`<h2 class="wide sect">Pour toi</h2><div class="wide finder"><input type="search" class="full" id="search-lesson" data-search="lesson" value="${E(q)}" placeholder="Rechercher un sujet" aria-label="Rechercher un sujet">${gchips('glesson',THEMES.filter(([t])=>lessonsAll().some(l=>l.th===t)).map(([t])=>[t,SHORT[t]]))}<div class="gchips">${[['','Tous niveaux'],...LEVELS.map(l=>[l[0],l[1]])].map(([v,t])=>`<button class="chip ${lv===v?'on':''}" data-filter="lvl" data-v="${v}">${t}</button>`).join('')}</div></div>`
+`<div class="wide vstack">${all.map(l=>{const r=read[l.key];return`<button class="lcard" data-act="lessonOpen" data-v="${l.key}" data-hay="${E(hay(l))}" data-genres="${l.th}" ${ok(l)?'':'hidden'}><small>${themeName(l.th)} · ${levelName(l.lv)}</small><b>${E(l.x.title)}</b><small>${r?'✓ Lu'+(r.quiz?' · quiz fait':''):'5 min · quiz'}</small></button>`}).join('')}</div><p class="muted wide" id="nores" ${all.some(ok)?'hidden':''}>Aucun résultat.</p>`}
/* une leçon : un paragraphe par écran, sous le titre de sa partie */
const lessonPages=l=>{let h=l.x.title;return l.x[5].split('\n').filter(Boolean).reduce((out,s)=>{if(s.startsWith('## '))h=s.slice(3);else out.push({h,p:s});return out},[])};
function lessonView(l){const P=lessonPages(l),i=Math.min(ui.page||0,P.length-1),last=i===P.length-1;if(last&&!readMap()[l.key])markRead(l.key);
return`<button class="backlink wide" data-act="lessonBack">‹ Tous les sujets</button>`
+`<section class="card wide reading" aria-live="polite"><span class="flab">${i+1} sur ${P.length}</span>${bar(pct(i+1,P.length))}<h2>${E(P[i].h)}</h2><div class="lesson"><p>${E(P[i].p)}</p></div></section>`
+`<div class="wide vstack">${!last?'<button class="go" data-act="lessonPage" data-v="1">Suivant</button>':QUIZ[l.key]?`<button class="go" data-act="quizStart" data-v="${l.key}">Faire le quiz</button>`:'<button class="go" data-act="lessonBack">Terminer</button>'}${i?'<button class="backlink prev" data-act="lessonPage" data-v="-1">‹ Précédent</button>':''}</div>`}
const shuffle3=()=>{const a=[0,1,2];for(let i=2;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function quizView(){const z=ui.quiz,l=lessonOf(z.key),Q=QUIZ[z.key],title=E(l.x.title.split(' : ')[0]);
const back=`<button class="backlink wide" data-act="quizBack">‹ ${title}</button>`;
if(z.i>=Q.length)return back+`<section class="card wide center"><h2>Quiz terminé</h2><div class="big">${z.score} / ${Q.length}</div><p class="muted">Tu pourras le rejouer dans un mois.</p></section><button class="go full-btn wide" data-act="quizBack">Terminer</button>`;
const[q,opts,why]=Q[z.i],done=z.pick!=null;
return back+`<section class="card wide quiz"><span class="flab">Question ${z.i+1} sur ${Q.length}</span>${bar(pct(z.i+1,Q.length))}<h2>${E(q)}</h2>${z.order.map(k=>`<button class="qopt ${done&&k===0?'good':done&&k===z.pick?'picked':''}" data-act="quizPick" data-v="${k}" ${done?'disabled':''}>${done&&k===0?'✓  ':''}${E(opts[k])}</button>`).join('')}${done?`<div class="why2"><b>${z.pick===0?'Bien vu !':'La bonne réponse est en vert.'}</b><p>${E(why)}</p></div>`:''}</section>`
+(done?`<button class="go full-btn wide" data-act="quizNext">${z.i+1<Q.length?'Question suivante':'Voir le résultat'}</button>`:'')}
ACT.lessonOpen=d=>{ui.lesson=d.v;ui.page=0;top0()};
ACT.lessonPage=d=>{ui.page=Math.max(0,(ui.page||0)+ +d.v);top0()};
ACT.lessonBack=()=>{ui.lesson=null;top0()};
ACT.quizStart=d=>{ui.quiz={key:d.v,i:0,pick:null,score:0,order:shuffle3()};top0()};
ACT.quizPick=d=>{const z=ui.quiz;z.pick=+d.v;if(z.pick===0)z.score++};
ACT.quizNext=()=>{const z=ui.quiz;z.i++;z.pick=null;z.order=shuffle3();if(z.i>=QUIZ[z.key].length){markRead(z.key,{quiz:TODAY()});top0()}};
ACT.quizBack=()=>{ui.quiz=null;top0()};
function learnView(){if(ui.quiz)return quizView();const l=ui.lesson&&lessonOf(ui.lesson);return l?lessonView(l):learnList()}
/* sorties : les envies, puis ce qui est fait */
const OUT_TYPES=['Exposition','Musée','Spectacle','Autre'];
function outingsView(){const w=D.work,wishes=w.wishes||[],goal=T('outings'),year=w.outings.filter(o=>o.d?.startsWith('2027')).length;
return nearView()+`<h2 class="wide sect">Mes envies</h2>`+(wishes.length?wishes.map(x=>`<section class="card wide wish"><div class="row between"><b>${E(x.t)}</b>${del('work.wishes',x.id)}</div><small class="muted">${E(x.type)} · ${x.d?fdate(x.d):'date à choisir'}</small><button class="soft" data-act="wishDone" data-v="${x.id}">J’y suis ${gx('allé','allée','allé·e')}</button></section>`).join(''):card('',empty('Note ici ce que tu aimerais voir.'),'wide'))
+`<details class="wide wadd" data-k="add-wish"><summary>+ Ajouter une envie</summary><form class="card" data-form="work.wishes"><input name="t" id="wish-t" placeholder="Ton envie" aria-label="Ton envie" required><select name="type" aria-label="Type">${OUT_TYPES.map(o=>`<option>${o}</option>`).join('')}</select><label class="flab">Date (facultative)<input name="d" id="wish-d" type="date"></label><button class="go">Ajouter</button></form></details>`
+`<h2 class="wide sect">Mes sorties</h2><section class="card wide"><span class="flab">Objectif de l’année : ${goal?`${year} / ${goal}`:'à choisir'}</span>${goal?bar(pct(year,goal)):''}<details data-k="outgoal"><summary>Choisir mon objectif</summary>${inp('journal.targets.outings','number','Nombre de sorties')}</details>`
+(w.outings.length?[...w.outings].map((x,i)=>`<div class="li"><span class="grow">${E(x.t)}<br><span class="muted">${fdate(x.d)} · ${E(x.type)}</span>${inp(`work.outings.${i}.note`,'text','Mes impressions','full')}</span>${del('work.outings',x.id)}</div>`).join(''):empty('Tes sorties faites apparaîtront ici, avec tes impressions.'))+'</section>'}
ACT.wishDone=d=>{const x=(D.work.wishes||[]).find(w=>w.id===d.v);if(!x)return;set('work.outings',[...D.work.outings,{id:uid(),t:x.t,type:x.type,d:TODAY(),note:''}]);set('work.wishes',D.work.wishes.filter(w=>w!==x));toast('Ajouté à tes sorties')};
