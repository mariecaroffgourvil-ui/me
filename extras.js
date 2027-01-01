/* Culture : résumés des films, suggestions, genres de livres, couvertures, sorties près de chez toi. */
/* résumés sans spoiler, dans l'ordre de CLASSICS */
const FINFO=[
'Un vagabond se prend d’affection pour une fleuriste aveugle et se démène pour lui venir en aide.',
'Dans une ville allemande traquant un tueur d’enfants, la police et la pègre mènent chacune leur chasse.',
'Pendant la guerre de Sécession, une jeune femme du Sud au caractère entier lutte pour garder sa terre.',
'Lors d’une partie de campagne dans un château, maîtres et domestiques mêlent leurs intrigues amoureuses.',
'Après la mort d’un magnat de la presse, un journaliste cherche le sens de son dernier mot.',
'À Casablanca, en pleine guerre, le patron d’un café voit réapparaître une femme qu’il a aimée.',
'Dans le Paris du XIXe siècle, une femme libre fascine un mime, un acteur et d’autres hommes.',
'À Rome, un père se fait voler le vélo indispensable à son nouveau travail et part à sa recherche.',
'Un scénariste fauché se retrouve chez une ancienne star du muet qui rêve de son retour.',
'Un même crime dans la forêt est raconté de façons différentes par ceux qui disent l’avoir vécu.',
'À Hollywood, l’arrivée du cinéma parlant bouscule la carrière des vedettes du muet.',
'Des villageois menacés par des bandits engagent des samouraïs sans maître pour les défendre.',
'Un ancien policier sujet au vertige est chargé de suivre la femme d’une connaissance.',
'À Paris, un adolescent incompris à la maison comme à l’école cherche sa liberté.',
'Deux musiciens en fuite se déguisent en femmes pour rejoindre un orchestre féminin.',
'Un petit voyou en cavale retrouve à Paris une étudiante américaine.',
'À Rome, un journaliste mondain erre entre fêtes et célébrités à la recherche d’un sens.',
'Une employée en fuite s’arrête pour la nuit dans un motel isolé.',
'Un officier britannique se lie aux tribus arabes pendant la Première Guerre mondiale.',
'À Paris, une chanteuse attend un résultat médical et voit la ville autrement pendant deux heures.',
'De l’aube de l’humanité à un voyage vers Jupiter, une mission spatiale tourne à l’énigme.',
'Le fils d’un chef de la mafia, d’abord à l’écart, est entraîné dans les affaires de la famille.',
'Un grand requin menace une station balnéaire ; trois hommes prennent la mer pour l’arrêter.',
'Interné en hôpital psychiatrique, un homme rebelle défie l’autorité d’une infirmière.',
'Un chauffeur de taxi insomniaque sillonne New York la nuit et sombre dans l’obsession.',
'L’équipage d’un vaisseau répond à un signal et ramène à bord une présence hostile.',
'Pendant la guerre du Vietnam, un capitaine remonte un fleuve pour retrouver un colonel devenu incontrôlable.',
'Gardien d’un hôtel fermé pour l’hiver, un écrivain s’isole avec sa famille et perd pied.',
'Dans un futur pluvieux, un policier traque des êtres artificiels presque humains.',
'Un enfant se lie d’amitié avec un visiteur venu d’ailleurs et veut l’aider à rentrer chez lui.',
'Un lycéen est propulsé trente ans en arrière et croise ses parents adolescents.',
'Un cinéaste se souvient de son enfance et du projectionniste qui lui a fait aimer le cinéma.',
'Deux sœurs installées à la campagne découvrent les esprits de la forêt voisine.',
'Fasciné par les gangsters de son quartier, un jeune homme gravit les échelons du milieu.',
'Au XIXe siècle, une femme muette arrive en Nouvelle-Zélande avec sa fille et son piano.',
'Plusieurs histoires de malfrats de Los Angeles se croisent dans le désordre.',
'Après des émeutes, trois amis de banlieue passent vingt-quatre heures sous tension.',
'À Hong Kong, deux voisins délaissés se rapprochent avec une grande retenue.',
'À Montmartre, une serveuse rêveuse décide de changer discrètement la vie des autres.',
'Une famille sans ressources s’introduit peu à peu dans la vie d’une famille aisée.'];
const workInfo=f=>f.id[0]==='s'?sInfo(f)[1]:FINFO[CLASSICS.indexOf(f)]||'';
const workById=id=>(id[0]==='s'?SERIES:CLASSICS).find(f=>f.id===id);

/* nombre de saisons : pour les séries sans compte fixe, TVmaze donne les saisons déjà sorties */
const seasonCache=()=>{try{return JSON.parse(localStorage.getItem('me-seasons'))||{}}catch{return{}}};
let seasonBusy=false;
const seasonLabel=f=>{const t=sInfo(f)[0];if(/^(\d|mini)/.test(t)&&!/en cours/.test(t))return t;const n=seasonCache()[f.id]?.n;return n?n+' saison'+(n>1?'s':'')+(t?' · '+t:''):t};
async function loadSeasons(){if(seasonBusy)return;const c=seasonCache(),old=Date.now()-7*864e5,todo=SERIES.filter(f=>!/^(\d|mini)/.test(sInfo(f)[0])&&!(c[f.id]?.at>old));if(!todo.length)return;seasonBusy=true;let got=0;
for(const f of todo){try{const r=await fetch('https://api.tvmaze.com/singlesearch/shows?embed=seasons&q='+encodeURIComponent(f.o));if(r.status===429){await new Promise(done=>setTimeout(done,10000));continue}if(!r.ok)break;const s=(await r.json())._embedded?.seasons||[];c[f.id]={n:s.filter(x=>x.premiereDate&&x.premiereDate<=TODAY()).length,at:Date.now()};got++;localStorage.setItem('me-seasons',JSON.stringify(c))}catch{break}await new Promise(done=>setTimeout(done,600))}
seasonBusy=false;if(got)render()}

/* fiche d'un film ou d'une série */
function workFiche(f){const s=filmState(f.id),serie=f.id[0]==='s',n=+s.rating||0,ref=`data-k="${serie?'serie':'film'}" data-id="${E(f.id)}"`,img=localImg(f.id,f.t)||serie&&tvImg(f.o,f.y,f.t);
return`<button class="backlink wide" data-act="workBack">‹ ${serie?'Toutes les séries':'Tous les films'}</button><section class="card wide fiche"><span class="cov lg" style="background:${coverColor(f.t)}">${E(f.t)}${img||''}</span><div><h2>${E(f.t)}</h2><p class="muted">${E(f.d)} · ${f.y}</p><small class="muted">${E(genreNames(f))}</small>${serie&&seasonLabel(f)?`<p class="season">${seasonLabel(f)}</p>`:''}</div></section>`
+card(serie?'Résumé sans spoiler':'Résumé',`<p>${E(workInfo(f))}</p>`,'wide')
+(s.seen?card('',`<span class="flab">Ma note</span><div class="stars" role="group" aria-label="Ma note">${[1,2,3,4,5].map(v=>`<button class="${v<=n?'on':''}" data-act="myRate" ${ref} data-v="${v}" aria-label="${v} sur 5">★</button>`).join('')}</div>`,'wide'):'')
+`<div class="wide vstack"><button class="${s.seen?'soft':'go'}" data-act="filmSeen" data-v="${f.id}">${s.seen?(serie?'✓ Vue':'✓ Vu'):(serie?'Je l’ai vue':'Je l’ai vu')}</button>${s.seen?'':`<button class="soft" data-act="filmList" data-v="${f.id}">${s.list||s.cur?'✓ Dans ma liste':'Ajouter à ma liste'}</button>`}</div>`}
ACT.workOpen=d=>{ui.work=d.v;top0()};
ACT.workBack=()=>{ui.work=null;top0()};

/* « Ça devrait te plaire » : genres cochés + notes (4-5 étoiles font monter, 1-2 font descendre) */
const genreLabel=(kind,g)=>kind==='book'?g:GENRES.find(x=>x[0]===g)?.[1]||g;
function scored(kind){const book=kind==='book',all=book?BOOKS:kind==='serie'?SERIES:CLASSICS,gs=x=>book?[x.g]:x.g,who=x=>book?x.a:x.d,
rating=x=>+(book?D.work.books[myBook(x)]?.rating:filmState(x.id).rating)||0,taken=x=>{if(book)return myBook(x)>=0;const s=filmState(x.id);return!!(s.seen||s.list||s.cur)},
liked=D.work.tastes?.[kind]||[],rated=all.filter(x=>rating(x));
return all.filter(x=>!taken(x)).map(x=>{const taste=gs(x).find(g=>liked.includes(g));let score=taste?2:0,why=null,best=0;
for(const r of rated){const w=rating(r)-3,same=who(r)===who(x),near=gs(r).some(g=>gs(x).includes(g));if(!same&&!near)continue;score+=same?3*w:1.5*w;if(w>0&&w+(same?3:0)>best){best=w+(same?3:0);why=r}}
return{x,score,why:why?`Tu as noté ${why.t} ${'★'.repeat(rating(why))}`:taste?'Tu aimes : '+genreLabel(kind,taste):''}}).sort((a,b)=>b.score-a.score)}
function recoView(kind){const top=scored(kind).filter(r=>r.score>0&&r.why).slice(0,3);if(!top.length)return'';
return`<h2 class="wide sect">Ça devrait te plaire</h2><div class="wide recos">${top.map(({x,why})=>{const img=kind==='book'?coverImg(x):localImg(x.id,x.t)||kind==='serie'&&tvImg(x.o,x.y,x.t)||'';return`<button class="ccard" data-act="${kind==='book'?'bookOpen':'workOpen'}" data-v="${x.id}"><span class="cov" style="background:${coverColor(x.t)}">${E(x.t)}${img}</span><b>${E(x.t)}</b><small>${E(why)}</small></button>`}).join('')}</div>`}

/* genres de livres aimés */
function bookTasteCard(){if(ui.bt===undefined&&(D.work.tastes?.book||ui.btSkip))return'';const z=ui.bt??=[...(D.work.tastes?.book||[])];
return`<section class="card wide"><h2>Quels genres aimes-tu lire ?</h2><p class="muted">Choisis-en autant que tu veux. Ça sert à tes suggestions.</p><div class="gchips">${BOOK_GENRES.map(g=>`<button class="chip ${z.includes(g)?'on':''}" data-act="btPick" data-v="${g}" aria-pressed="${z.includes(g)}">${g}</button>`).join('')}</div><div class="vstack"><button class="go" data-act="btDone" ${z.length?'':'disabled'}>Valider</button><button class="soft" data-act="btSkip">Plus tard</button></div></section>`}
ACT.btPick=d=>{const a=ui.bt,i=a.indexOf(d.v);i<0?a.push(d.v):a.splice(i,1)};
ACT.btDone=()=>{(D.work.tastes??={}).book=[...ui.bt];ui.bt=undefined;save('work')};
ACT.btSkip=()=>{ui.btSkip=true;ui.bt=undefined};
ACT.btOpen=()=>{ui.bt=[...(D.work.tastes?.book||[])];top0()};

/* couvertures : Open Library. Seuls le titre et l'auteur sont envoyés ; le numéro d'image reste sur l'appareil. */
const coverCache=()=>{try{return JSON.parse(localStorage.getItem('me-covers'))||{}}catch{return{}}};
let coverBusy=false;
const coverImg=b=>{const n=+coverCache()[b.id];return n?`<img src="https://covers.openlibrary.org/b/id/${n}-M.jpg" alt="" loading="lazy">`:''};
async function loadCovers(){if(coverBusy)return;const c=coverCache(),todo=BOOKS.filter(b=>c[b.id]===undefined);if(!todo.length)return;coverBusy=true;let got=0;
for(const b of todo){try{const r=await fetch('https://openlibrary.org/search.json?'+new URLSearchParams({q:b.t+' '+b.a.split(' et ')[0],lang:'fr',limit:1,fields:'cover_i,editions,editions.cover_i'}));if(!r.ok)break;const d=(await r.json()).docs?.[0];c[b.id]=d?.editions?.docs?.[0]?.cover_i||d?.cover_i||0;localStorage.setItem('me-covers',JSON.stringify(c));if(c[b.id]&&++got%6===0)render()}catch{break}await new Promise(done=>setTimeout(done,600))}
coverBusy=false;if(got)render()}

/* Sorties près de chez toi : événements publics d'OpenAgenda (jeu de données ouvert, sans clé) */
const NEAR_CATS=[['','Tout'],['exposition','Expositions'],['spectacle','Spectacles'],['concert','Concerts']];
const RADII=[10,30,50,100];
const dayPlus90=()=>dayPlus(TODAY(),90);
const nearKey=()=>{const c=D.work.city;return c?[c.lat,c.lon,D.work.radius||30,ui.filter.nearcat||'',TODAY()].join('|'):''};
async function loadNear(){const key=nearKey(),c=D.work.city;if(!key||ui.near?.key===key)return;ui.near={key,loading:true};render();
const cat=ui.filter.nearcat,words=cat?`search("${cat}")`:'(search("exposition") or search("spectacle") or search("concert"))';
const where=`within_distance(location_coordinates, geom'POINT(${+c.lon} ${+c.lat})', ${+D.work.radius||30}km) and lastdate_end>=date'${TODAY()}' and firstdate_begin<=date'${dayPlus90()}' and ${words}`;
let res;try{const r=await fetch('https://public.opendatasoft.com/api/explore/v2.1/catalog/datasets/evenements-publics-openagenda/records?'+new URLSearchParams({where,order_by:'lastdate_end',limit:20}));if(!r.ok)throw 0;res={key,list:(await r.json()).results||[]}}catch{res={key,error:true}}
if(ui.near?.key===key){ui.near=res;render()}}
const evType=e=>{const t=plain((e.title_fr||'')+' '+(e.description_fr||''));return/expo/.test(t)?'Exposition':/spectacle|theatre|concert|danse/.test(t)?'Spectacle':'Autre'};
const safeUrl=(u,re)=>typeof u==='string'&&re.test(u)?u:'';
function nearView(){const c=D.work.city,r=+D.work.radius||30,n=ui.near;if(c)setTimeout(loadNear);
let h=`<h2 class="wide sect">Près de chez toi</h2><form class="wide cityform" data-city><input name="city" id="city-in" value="${E(c?.name||'')}" placeholder="Ta ville" aria-label="Ta ville" autocomplete="off" required><select id="near-radius" data-radius aria-label="Rayon">${RADII.map(v=>`<option value="${v}" ${v===r?'selected':''}>${v} km</option>`).join('')}</select><button class="go">OK</button></form>`;
if(!c)return h+`<p class="muted wide">${E(ui.cityMsg||'Indique ta ville pour voir les expos et spectacles autour de toi. Elle sert uniquement à cette recherche.')}</p>`;
h+=(ui.cityMsg?`<p class="muted wide">${E(ui.cityMsg)}</p>`:'')+`<div class="wide gchips">${NEAR_CATS.map(([v,t])=>`<button class="chip ${(ui.filter.nearcat||'')===v?'on':''}" data-filter="nearcat" data-v="${v}">${t}</button>`).join('')}</div>`;
if(!n||n.loading||n.key!==nearKey())return h+'<p class="muted wide">Recherche en cours…</p>';
if(n.error)return h+card('',empty('Les sorties ne sont pas disponibles pour le moment.')+'<button class="soft" data-act="nearRetry">Réessayer</button>','wide');
if(!n.list.length)return h+card('',empty('Rien trouvé ici. Essaie un rayon plus large.'),'wide');
const soon=dayPlus(TODAY(),30);
return h+n.list.map((e,i)=>{const end=String(e.lastdate_end||'').slice(0,10),img=safeUrl(e.thumbnail||e.image,/^https:\/\/[^"'<> ]+$/),url=safeUrl(e.canonicalurl,/^https:\/\/openagenda\.com\/[^"'<> ]+$/),kept=(D.work.wishes||[]).some(w=>w.t===e.title_fr);
return`<section class="card wide ev"><div class="evh">${img?`<img src="${E(img)}" alt="" loading="lazy">`:''}<div>${end&&end<=soon?'<span class="soon">Bientôt fini</span>':''}<b>${E(e.title_fr)}</b><small class="muted">${E([e.location_name,e.location_city].filter(Boolean).join(', '))}</small><small>${end?'Jusqu’au '+fdate(end,{day:'numeric',month:'long'}):''}</small>${url?`<a href="${E(url)}" target="_blank" rel="noopener">En savoir plus</a>`:''}</div></div><button class="soft" data-act="nearAdd" data-v="${i}" ${kept?'disabled':''}>${kept?'✓ Dans mes envies':'Ajouter à mes envies'}</button></section>`}).join('')
+'<p class="muted wide">Événements : <a href="https://openagenda.com" target="_blank" rel="noopener">OpenAgenda</a>, via Opendatasoft. Vérifie les dates avant d’y aller.</p>'}
ACT.nearRetry=()=>{ui.near=null};
ACT.nearAdd=d=>{const e=ui.near.list[+d.v];set('work.wishes',[...(D.work.wishes||[]),{id:uid(),t:e.title_fr,type:evType(e),d:''}]);toast('Ajouté à tes envies')};
document.addEventListener('change',e=>{if(e.target.matches?.('[data-radius]')){set('work.radius',+e.target.value);render()}});
document.addEventListener('submit',async e=>{const f=e.target;if(!f.matches?.('[data-city]'))return;e.preventDefault();const q=f.elements.city.value.trim();if(!q)return;
ui.cityMsg='';try{const r=await fetch('https://geo.api.gouv.fr/communes?'+new URLSearchParams({nom:q,fields:'nom,centre',boost:'population',limit:1}));const[hit]=await r.json();
if(!hit?.centre)ui.cityMsg='Ville introuvable. Vérifie l’orthographe.';else{const[lon,lat]=hit.centre.coordinates;set('work.city',{name:hit.nom,lat,lon});ui.near=null}}catch{ui.cityMsg='Recherche de ville indisponible pour le moment.'}
document.activeElement?.blur();render()});
/* mes livres venus de « Découvrir » : la couverture d'Open Library, tant qu'aucune photo n'est ajoutée */
function bookPic(x,p){const h=pic(p,'Couverture'),b=x.cat&&bookById(x.cat);if(!b||x.cover)return h;setTimeout(loadCovers);const img=coverImg(b);return img?h.replace('<div class="pic">','<div class="pic booked">'+img):h}
