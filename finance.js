const potKeys=()=>['p','v','c',...(D.budget.cfg.pots||[])],CATS=['Charges','Besoins','Loisir','Épargne'];
const accs=()=>D.budget.cfg.accounts||['Compte 1','Compte 2'];
const saveCats=()=>D.budget.cats.filter(c=>c.type==='Épargne'&&!c.archived&&!c.subs);
const potName=p=>saveCats().find(c=>c.p===p)?.name||D.budget.cfg.potNames?.[p]||{p:'Précaution',v:'Voyage',c:'Cadeaux'}[p]||'Épargne';
/* seules les enveloppes qui servent sont affichées */
const shownPots=()=>{const B=D.budget;return potKeys().filter(p=>N(B.start[p])||N(B.cfg.goals[p])||B.cats.some(c=>c.p===p&&!c.archived)||Object.values(B.months).some(M=>N(M.real?.[p])||M.inc.some(l=>l.p===p)))};
/* objectif annuel = postes d'épargne du prochain mois saisi × 12 */
function yearGoal(){const keys=bKeys();if(!keys.length)return N(D.journal.annual);const now=TODAY().slice(0,7),k=keys.find(x=>x>now)||curBudget();return R(lines(k).filter(l=>l.type==='Épargne').reduce((a,l)=>a+l.v,0)*12)}
/* chaque poste d'épargne alimente sa propre enveloppe */
function potFor(name){const B=D.budget,known=/secours|précaution|urgence/i.test(name)?'p':/voyage|vacances/i.test(name)?'v':/cadeau/i.test(name)?'c':'';if(known&&!B.cats.some(c=>c.p===known&&!c.archived)){(B.cfg.potNames??={})[known]=name;return known}const p='e'+uid()+(B.cfg.pots?.length||0);(B.cfg.pots??=[]).push(p);(B.cfg.potNames??={})[p]=name;return p}
/* un solde par poste d'épargne : on en crée un à ceux qui n'en ont pas ou qui le partagent */
function ensurePots(){const used=new Set();let changed=false;for(const c of saveCats()){if(!c.p||used.has(c.p)){c.p='';c.p=potFor(c.name);changed=true}used.add(c.p)}return changed}
const ACCTYPES=['Courant','Livret A','LDDS','PEL','Assurance vie','Autre'];
const accInfo=n=>D.budget.cfg.acc?.[n]||{type:/livret a/i.test(n)?'Livret A':/ldds/i.test(n)?'LDDS':/\bpel\b/i.test(n)?'PEL':'Courant',free:''};
const saveAcc=()=>accs().find(n=>accInfo(n).type!=='Courant')||accs()[0];
/* corriger le montant de départ décale aussi les soldes réels déjà notés */
function setStart(p,v){const B=D.budget,d=v-N(B.start[p]);if(!d)return;B.start[p]=v;for(const M of Object.values(B.months)){const r=M.real?.[p];if(r!==''&&r!=null)M.real[p]=R(N(r)+d)}}
const potBal=p=>{const k=curBudget();return N(k?calc(k).now[p]:D.budget.start[p])};
/* « free » : l'argent d'un compte qui n'est rattaché à aucun objectif */
const accSum=n=>R(saveCats().filter(c=>c.a===n).reduce((a,c)=>a+potBal(c.p),0));
const accTotal=n=>{const f=accInfo(n).free;return f===''||f==null?'':R(accSum(n)+N(f))};
/* saisir le montant actuel d'un objectif : la carte affiche exactement ce montant */
function setBal(p,v,fromFree=true){const B=D.budget,d=R(v-potBal(p));if(!d)return;setStart(p,R(N(B.start[p])+d));const n=saveCats().find(c=>c.p===p)?.a,x=B.cfg.acc?.[n];if(fromFree&&x&&x.free!==''&&x.free!=null)x.free=Math.max(0,R(N(x.free)-d))}
const fromNow=()=>{const k=bKeys(),n=TODAY().slice(0,7),from=k.length&&k.at(-1)<n?k.at(-1):n;return k.filter(x=>x>=from)};
const monthly=c=>{const B=D.budget,n=TODAY().slice(0,7),k=bKeys().find(x=>x>n)||curBudget();return N(B.cfg.defaults?.[c.id]??(k&&B.months[k].amt?.[c.id]))};
function setMonthly(c,v){const C=D.budget.cfg;(C.defaults??={})[c.id]=v;if(c.type==='Épargne'){C.own??={};if(v>0)C.own[c.id]=true;else delete C.own[c.id]}for(const k of fromNow())D.budget.months[k].amt[c.id]=v}
/* montant d'un abonnement pour un mois : celui saisi pour ce mois, sinon l'habituel */
const subV=(x,k)=>{const o=D.budget.months[k]?.amt?.[x.id];return o===''||o==null?N(x.v):N(o)};
/* conseil d'épargne : ce qui manque pour l'objectif, réparti sur les mois jusqu'à l'échéance */
const dueOf=p=>D.budget.cfg.due?.[p]||'2027-12';
function advice(c,k){const B=D.budget,g=N(B.cfg.goals?.[c.p]),now=TODAY().slice(0,7);if(c.type!=='Épargne'||c.archived||!c.p||!g||k<now||!B.months[k])return null;
let have=N(calc(k).open[c.p]);if(k>now&&B.months[now]&&!B.months[now].ok?.[c.id])have+=N(B.months[now].amt?.[c.id]);
return Math.ceil(Math.max(0,R(g-have))/Math.max(1,mDiff(k,dueOf(c.p))+1))}
/* montant habituel d'un poste ; un objectif d'épargne suit le conseil tant qu'aucun montant fixe n'est choisi */
const usual=(c,k)=>{const a=D.budget.cfg.own?.[c.id]?null:advice(c,k);return a??D.budget.cfg.defaults?.[c.id]};
SEED.budget=()=>({cfg:{usual:true,base:0,ret:0,ticket:9,goals:{p:0,v:0,c:0}},start:{p:0,v:0,c:0},subs:[],cats:[],plans:[],months:{}});
/* ancien format (lignes recopiées chaque mois) -> catégories fixes + montants par mois */
function migrate(){const B=D.budget;let changed=false;B.cats??=[];B.plans??=[];B.subs??=[];
B.subs.forEach((x,i)=>{if(!x.id){x.id=uid()+'a'+i;changed=true}});
for(const k of Object.keys(B.months).sort()){const M=B.months[k];if(!M.out){M.amt??={};M.ok??={};continue}changed=true;M.amt={};M.ok={};const seen={};
for(const l of M.out){const n=(seen[l.t]=(seen[l.t]||0)+1),name=n>1?`${l.t} (${n})`:l.t;let c=B.cats.find(x=>x.name===name);if(!c){c={id:uid()+B.cats.length,name};B.cats.push(c)}
Object.assign(c,{type:l.c,a:l.a,p:l.p||'',subs:!!l.subs});if(!l.subs)M.amt[c.id]=N(l.v);if(l.ok)M.ok[c.id]=true}delete M.out}
if(B.cfg.byDays===undefined){const by=N(B.cfg.base)>0&&Object.values(B.months).some(M=>N(M.days)>0);
if(!by&&N(B.cfg.base)>0&&!B.cfg.incomes?.length)B.cfg.incomes=[{t:'Salaire',v:N(B.cfg.base)}];B.cfg.byDays=by;changed=true}
/* plus de jours travaillés : le salaire déjà calculé devient un revenu saisi, les soldes ne bougent pas */
if(B.cfg.byDays){const C=B.cfg;let last=0;for(const k of Object.keys(B.months).sort()){const M=B.months[k];if(M.days===''||M.days==null||!N(C.base))continue;last=R(N(C.base)-N(M.days)*N(C.ticket)/2);M.inc.unshift({id:uid()+k,t:'Salaire',v:last});M.days=''}
if(!C.incomes?.length&&(last||N(C.base)))C.incomes=[{t:'Salaire',v:last||N(C.base)}];C.byDays=false;changed=true}
if(ensurePots())changed=true;
if(dropGhosts())changed=true;
if(dropSeedPots())changed=true;
if(!B.cfg.ticked){tickSavings();B.cfg.ticked=true;changed=true}
B.cfg.due??={};
/* montants habituels : repris du dernier mois saisi, une seule fois */
if(!B.cfg.usual){const last=B.months[Object.keys(B.months).sort().at(-1)];B.cfg.defaults??={};for(const c of B.cats)if(!c.subs&&!c.once&&!c.archived&&last?.amt?.[c.id]!==undefined)B.cfg.defaults[c.id]=last.amt[c.id];B.cfg.usual=true;changed=true}
return changed}
/* catégories supprimées mais encore recopiées jusqu'au dernier mois : on les retire des mois à venir */
function dropGhosts(){const B=D.budget,now=TODAY().slice(0,7),keys=Object.keys(B.months).sort(),last=B.months[keys.at(-1)];let changed=false;
for(const c of B.cats){if(!c.archived||c.subs||!N(last?.amt?.[c.id]))continue;for(const k of keys.filter(k=>k>now))if(B.months[k].amt&&c.id in B.months[k].amt){delete B.months[k].amt[c.id];changed=true}}
return changed}
/* passage aux cases « Versé » : les mois passés sont cochés, un solde réel noté ce mois-ci est conservé dans le départ */
function tickSavings(){const B=D.budget,cur=TODAY().slice(0,7),keys=Object.keys(B.months).sort();
for(const k of keys){const M=B.months[k];M.ok??={};M.real??={};if(k<cur)for(const l of lines(k))if(l.type==='Épargne')M.ok[l.id]??=true}
const now=keys.filter(k=>k<=cur).at(-1),noted={};for(const k of keys.filter(k=>k>=cur)){if(k===now)Object.assign(noted,B.months[k].real);B.months[k].real={}}
for(const[p,v]of Object.entries(noted))if(v!==''&&v!=null)setStart(p,R(N(B.start[p])+N(v)-N(calc(now).now[p])))}
/* « Précaution », « Voyage » et « Cadeaux » étaient préparés d'office : sans poste d'épargne ni nom choisi, on retire leur solde */
function dropSeedPots(){const B=D.budget;let changed=false;for(const p of['p','v','c']){
if(saveCats().some(c=>c.p===p)||B.cfg.potNames?.[p])continue;
if(N(B.start[p])){B.start[p]=0;changed=true}
if(N(B.cfg.goals?.[p])){B.cfg.goals[p]=0;changed=true}
for(const M of Object.values(B.months)){if(M.real&&p in M.real){delete M.real[p];changed=true}
for(const l of M.inc||[])if(l.p===p){delete l.p;changed=true}}}
return changed}
const planMonths=p=>[...Array(Math.max(1,N(p.n)))].map((_,i)=>addM(p.start,i)).filter(k=>!p.to||k<p.to);
/* mensualités au centime : la dernière absorbe l'arrondi */
const planPart=(p,i)=>{const n=Math.max(1,N(p.n)),base=Math.floor(N(p.total)*100/n)/100;return i===n-1?R(N(p.total)-base*(n-1)):base};
const mDiff=(a,b)=>(+b.slice(0,4)-+a.slice(0,4))*12+ +b.slice(5,7)- +a.slice(5,7);
/* dépense annuelle : mise de côté jusqu'à l'échéance, puis un douzième chaque mois pour l'année suivante */
function planAt(p,k){if(!p.annual){const i=planMonths(p).indexOf(k);return i<0?null:{v:planPart(p,i),info:`paiement ${i+1}/${p.n}`}}
if(k<p.start||(p.to&&k>=p.to))return null;let due=p.due.slice(0,7),v;
if(k<=due)v=planPart(p,mDiff(p.start,k));else{const c=mDiff(due,k)-1;due=addM(due,12*(Math.floor(c/12)+1));v=planPart({total:p.total,n:12},c%12)}
return{v,info:'à mettre de côté · échéance '+mName(due,{month:'short',year:'numeric'})}}
/* un abonnement ou un poste retiré reste dans les mois passés */
const subsAt=k=>D.budget.subs.filter(x=>(!x.from||k>=x.from)&&(!x.to||k<x.to));
function lines(k){const B=D.budget,M=B.months[k],box=B.cats.find(c=>c.subs);
const fixed=B.cats.filter(c=>!c.subs&&(!c.archived||N(M.amt?.[c.id]))).map(c=>({id:c.id,t:c.name,type:c.type,a:c.a,p:c.type==='Épargne'?c.p:'',v:N(M.amt?.[c.id])}));
const subs=box?.archived?[]:subsAt(k).map(x=>({id:x.id,t:x.t,type:x.type||box?.type||'Loisir',a:x.a||box?.a||accs()[0],p:'',v:subV(x,k),sub:x,info:'abonnement'}));
const split=B.plans.map(p=>{const r=planAt(p,k);return r&&{id:p.id,t:p.t,type:p.type,a:p.a,p:'',v:r.v,plan:p,info:r.info}}).filter(Boolean);
return[...fixed,...subs,...split]}
function calc(key){const B=D.budget;let open={...B.start};
for(const k of Object.keys(B.months).sort()){const M=B.months[k],ls=lines(k);
const inc=R(M.inc.reduce((a,l)=>a+N(l.v),0)),out=R(ls.reduce((a,l)=>a+l.v,0)),close={},now={},counts=l=>l.type!=='Épargne'||k>TODAY().slice(0,7)||!!M.ok?.[l.id];
for(const p of potKeys()){close[p]=R(N(open[p])+ls.filter(l=>l.p===p&&counts(l)).reduce((a,l)=>a+l.v,0)-M.inc.filter(l=>l.p===p).reduce((a,l)=>a+N(l.v),0));const r=M.real?.[p];now[p]=r===''||r==null?close[p]:N(r)}
const sumS=a=>R(a.reduce((x,l)=>x+l.v,0)),sl=ls.filter(l=>l.type==='Épargne'),saved=sumS(sl.filter(counts)),planned=sumS(sl);
if(k===key)return{M,inc,out,open,close,now,lines:ls,saved,planned};open=now}}
const bKeys=()=>Object.keys(D.budget.months).sort();
const curBudget=()=>{const k=bKeys(),n=TODAY().slice(0,7);return k.filter(x=>x<=n).at(-1)||k[0]};
const savingsNow=()=>{const k=curBudget();return k?R(Object.values(calc(k).now).reduce((a,b)=>a+b,0)):0};
/* comble d'abord un mois supprimé au milieu, sinon ajoute le suivant */
const ensureSubs=()=>{const B=D.budget;if(!B.cats.some(c=>c.subs))B.cats.push({id:uid()+'s',name:'Abonnements',type:'Loisir',a:accs()[0],p:'',subs:true})};
const newMonth=()=>{const B=D.budget,keys=bKeys();let k=keys[0]||TODAY().slice(0,7);while(B.months[k])k=addM(k,1);const src=B.months[keys.filter(x=>x<k).at(-1)];
ensureSubs();
ui.mopen=true;ui.filter.fin='Mois';B.months[k]={days:'',inc:src?src.inc.filter(l=>!l.p).map(l=>({...l})):(B.cfg.incomes||[]).map((l,i)=>({id:uid()+i,t:l.t,v:l.v})),amt:{},ok:{},real:{}};
/* chaque nouveau mois repart des montants habituels : un changement ponctuel ne se recopie pas */
const amt=B.months[k].amt;for(const c of B.cats){if(c.subs||c.once||c.archived)continue;const v=B.cfg.defaults?.[c.id]??src?.amt?.[c.id];if(v!==undefined)amt[c.id]=v}
for(const c of B.cats){if(c.once||B.cfg.own?.[c.id])continue;const a=advice(c,k);if(a!==null)amt[c.id]=a}
ui.bm=k;save('budget')};
const opts=a=>a.map(o=>{const[v,t]=Array.isArray(o)?o:[o,o];return`<option value="${E(v)}">${E(t)}</option>`}).join('');
/* répartition 70 / 15 / 15 : les charges d'abord ; si elles dépassent 70 %, on prend sur les loisirs puis l'épargne */
const POOLS=[['Besoins','Charges et besoins',70],['Loisir','Loisirs',15],['Épargne','Épargne',15]];
function split(total,charges,fixed={}){const need=R(charges+(fixed.Besoins||0));let over=Math.max(0,need-total*.7);
const besoins=Math.max(0,total*.7-need);let loisir=total*.15-(fixed.Loisir||0)-over;over=Math.max(0,-loisir);loisir=Math.max(0,loisir);
return{Besoins:Math.floor(besoins),Loisir:Math.floor(loisir),'Épargne':Math.floor(Math.max(0,total*.15-over))}}
function suggestion(k){const c=calc(k),auto=new Set(D.budget.cats.filter(x=>!x.subs).map(x=>x.id));
const charges=R(c.lines.filter(l=>l.type==='Charges').reduce((a,l)=>a+l.v,0)),fixed={};for(const l of c.lines)if(!auto.has(l.id)&&l.type!=='Charges')fixed[l.type]=R((fixed[l.type]||0)+l.v);
const kept=R(c.lines.filter(l=>l.type==='Épargne'&&auto.has(l.id)).reduce((a,l)=>a+l.v,0)),pools=split(c.inc,charges,fixed);
if(kept){const left=Math.max(0,c.inc-charges-(fixed.Besoins||0)-(fixed.Loisir||0)-kept-(fixed['Épargne']||0)),loisir=Math.min(left,Math.max(0,c.inc*.15-(fixed.Loisir||0)));pools.Loisir=Math.floor(loisir);pools.Besoins=Math.floor(left-pools.Loisir);pools['Épargne']=null}
return{total:c.inc,charges,fixed,pools}}
const DEFCAT={Besoins:'Courses',Loisir:'Loisirs','Épargne':'Épargne'};
const newCat=(name,type)=>{const c={id:uid()+D.budget.cats.length,name,type,a:type==='Épargne'?saveAcc():accs()[0],p:type==='Épargne'?potFor(name):''};D.budget.cats.push(c);return c};
ACT.suggest=()=>{const k=ui.bm,M=D.budget.months[k],s=suggestion(k);
for(const[type]of POOLS){if(s.pools[type]===null)continue;let cats=D.budget.cats.filter(c=>c.type===type&&!c.archived&&!c.subs);if(!cats.length){if(!s.pools[type])continue;cats=[newCat(DEFCAT[type],type)]}
const before=cats.reduce((a,c)=>a+N(M.amt[c.id]),0);let left=s.pools[type];
cats.forEach((c,i)=>{const v=i===cats.length-1?left:Math.floor(before?s.pools[type]*N(M.amt[c.id])/before:s.pools[type]/cats.length);M.amt[c.id]=v;left-=v})}
save('budget');toast('Répartition appliquée')};
ACT.openMonth=d=>{ui.ed=ui.delp=ui.post='';ui.bm=d.v;ui.mopen=true;scrollTo(0,0)};
ACT.allMonths=()=>{ui.mopen=false;ui.post='';scrollTo(0,0)};
ACT.addInc=d=>{D.budget.months[ui.bm].inc.push({id:uid(),t:d.v,v:''});save('budget')};
const introCard=(act,later)=>`<section class="card wide setup"><h2>Ton budget, en trois temps</h2><p>Faire ta répartition, c’est décider où va ton argent <b>avant</b> de le dépenser. ME s’inspire de la <b>méthode des enveloppes</b> : au début du mois, chaque dépense reçoit sa somme, et tu t’y tiens.</p><ol class="steps3"><li><b>Ce que tu gagnes</b><span>Ton salaire et tes autres revenus.</span></li><li><b>Ce que tu paies</b><span>Charges, abonnements, paiements : plus de mauvaises surprises.</span></li><li><b>Ce que tu gardes</b><span>Ton épargne a sa place et ton objectif avance.</span></li></ol><button class="go full-btn" ${act}>Configurer mon budget</button>${later?'<button class="ghost" data-act="fzClose">Plus tard</button>':''}</section>`;
const firstMonth=()=>introCard('data-act="finSetup"');
function monthList(){const keys=bKeys(),now=TODAY().slice(0,7);if(!keys.length)return firstMonth();
return`<div class="months wide">${[...keys].reverse().map(k=>{const c=calc(k),rest=R(c.inc-c.out);return`<button class="monthcard ${k===now?'now':''}" data-act="openMonth" data-v="${k}"><span class="kicker">${k===now?'Ce mois-ci':k.slice(0,4)}</span><b>${mName(k,{month:'long'})}</b><span class="val">${eur(rest)}</span><span class="muted">${rest<0?'manquants':'à répartir'}</span><span class="row between"><small>Revenus</small><small>${eur(c.inc)}</small></span><span class="row between"><small>Épargne</small><small>${eur(c.planned)}</small></span>${monthSpends(k).length?`<span class="row between"><small>Saisi</small><small>${eur(sumV(monthSpends(k)))}</small></span>`:''}</button>`}).join('')}<button class="monthcard add" data-act="newMonth"><span>+ Nouveau mois</span></button></div>`}
/* icônes des enveloppes : deux tons, comme les thèmes d'« Apprendre » ; choisies d'après le nom du poste */
const ENV_ICONS={
maison:'<path d="M5 10.5 12 5l7 5.500V19a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" opacity=".35"/><path d="M12 2.500 22 10.300l-1.500 1.900L12 5.600l-8.500 6.600L2 10.300z"/><rect x="9.500" y="13.500" width="5" height="7.500" rx="1.200"/>',
energie:'<circle cx="12" cy="12" r="10" opacity=".35"/><path d="M13.500 4 6.500 13.500H11L10.500 20l7-9.500H13z"/>',
internet:'<path d="M12 4C7.700 4 4 5.600 1.500 8.300L12 20 22.500 8.300C20 5.600 16.300 4 12 4z" opacity=".35"/><path d="M12 11c-2.100 0-4 .800-5.400 2.100L12 19.500l5.400-6.400C16 11.800 14.100 11 12 11z"/>',
telephone:'<rect x="5.500" y="2" width="13" height="20" rx="3.500" opacity=".35"/><rect x="9" y="4" width="6" height="1.800" rx=".9"/><circle cx="12" cy="18" r="1.800"/><rect x="8" y="7.500" width="8" height="8" rx="1.500"/>',
transport:'<path d="M6.500 5h11l2.300 6H4.2z" opacity=".35"/><path d="M3 13a2.500 2.500 0 0 1 2.500-2.500h13A2.500 2.500 0 0 1 21 13v4.500H3z"/><rect x="4" y="18" width="3.500" height="3" rx="1.200"/><rect x="16.500" y="18" width="3.500" height="3" rx="1.200"/>',
assurance:'<path d="M12 2 20.500 5v6.500c0 5.200-3.600 8.900-8.500 10.500-4.900-1.600-8.500-5.300-8.500-10.500V5z" opacity=".35"/><path d="m7.500 12 2-2 1.800 1.800 4.200-4.300 2 2-6.200 6.300z"/>',
sante:'<rect x="3" y="3" width="18" height="18" rx="6" opacity=".35"/><path d="M10 6.500h4V10h3.500v4H14v3.500h-4V14H6.500v-4H10z"/>',
courses:'<path d="M3 10h18l-1.800 9a2.500 2.500 0 0 1-2.400 2H7.200a2.500 2.500 0 0 1-2.400-2z" opacity=".35"/><rect x="1.800" y="8.500" width="20.400" height="3" rx="1.500"/><path d="m6.200 8.500 4-6 2 1.300-3.100 4.700zM17.8 8.5l-4-6-2 1.3 3.100 4.7z"/>',
resto:'<circle cx="12" cy="12" r="10" opacity=".35"/><path d="M7 5h1.300v4H9V5h1.3v4.500c0 1-.5 1.700-1.100 2V19H7.800v-7.500c-.6-.3-1.100-1-1.100-2V5zM16.800 5v14h-1.900v-5h-1.700V9.500C13.200 7 14.700 5 16.800 5z"/>',
loisirs:'<circle cx="12" cy="12" r="10" opacity=".35"/><path d="m12 5 2.100 4.4 4.8.6-3.500 3.3.9 4.800L12 15.800l-4.3 2.3.9-4.8L5.100 10l4.8-.6z"/>',
shopping:'<path d="M4.500 8h15l1 12a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" opacity=".35"/><path d="M8 10V6.500a4 4 0 0 1 8 0V10h-2V6.500a2 2 0 0 0-4 0V10z"/>',
sport:'<rect x="7.500" y="10.500" width="9" height="3" rx="1" opacity=".35"/><rect x="4.500" y="5.500" width="4" height="13" rx="2"/><rect x="15.500" y="5.500" width="4" height="13" rx="2"/><rect x="1.500" y="8.500" width="2.500" height="7" rx="1.200" opacity=".35"/><rect x="20" y="8.500" width="2.500" height="7" rx="1.200" opacity=".35"/>',
voyage:'<circle cx="12" cy="12" r="10" opacity=".35"/><path d="m21 3-7 18-2.800-7.2L4 11z"/>',
cadeau:'<rect x="4" y="11" width="16" height="10.500" rx="2" opacity=".35"/><rect x="2.500" y="7" width="19" height="4.500" rx="1.500"/><rect x="10.500" y="7" width="3" height="14.500"/><path d="M12 7C8 7 6.500 5.500 7 4s3-1.500 5 3c2-4.500 4.500-4.500 5-3s-1 3-5 3z"/>',
secours:'<path d="M12 3c-5.500 0-10 4-10 9h20c0-5-4.500-9-10-9z" opacity=".35"/><path d="M11 12h2v7a3 3 0 0 1-6 0h2a1 1 0 0 0 2 0z"/><rect x="11" y="1.500" width="2" height="2.500" rx="1"/>',
abo:'<circle cx="12" cy="12" r="10" opacity=".35"/><path d="M9 7.800c0-.9 1-1.500 1.8-1l6.2 4.200c.7.500.7 1.500 0 2l-6.2 4.200c-.8.500-1.8-.1-1.8-1z"/>',
facture:'<path d="M5 2h14v20l-2.300-1.500L14.300 22 12 20.500 9.700 22l-2.400-1.500L5 22z" opacity=".35"/><rect x="8" y="6.500" width="8" height="2" rx="1"/><rect x="8" y="10.500" width="8" height="2" rx="1"/><rect x="8" y="14.500" width="5" height="2" rx="1"/>',
animaux:'<path d="M12 11c3.500 0 6.500 3.800 6.500 6.500 0 3-3.500 3-6.500 2-3 1-6.500 1-6.500-2C5.500 14.800 8.500 11 12 11z"/><g opacity=".35"><circle cx="4.500" cy="10" r="2.500"/><circle cx="8.800" cy="5.500" r="2.500"/><circle cx="15.200" cy="5.500" r="2.500"/><circle cx="19.500" cy="10" r="2.500"/></g>',
projet:'<circle cx="12" cy="12" r="10" opacity=".35"/><circle cx="12" cy="12" r="6" opacity=".35"/><circle cx="12" cy="12" r="2.800"/>',
tirelire:'<path d="M12 6c5 0 9 2.900 9 6.500 0 2-1.200 3.800-3 5V21h-3v-2h-6v2H6v-3.500c-1-.7-1.800-1.600-2.300-2.700H2v-4h1.700C5 8 8.200 6 12 6z" opacity=".35"/><rect x="9" y="8.500" width="6" height="2" rx="1"/><circle cx="16.500" cy="12" r="1.400"/><circle cx="12" cy="3.500" r="2"/>',
enveloppe:'<rect x="2" y="5" width="20" height="14.500" rx="3.500" opacity=".35"/><path d="M3 6.500 4.500 5h15L21 6.500l-9 7.500z"/>'};
const ENV_WORDS=[['assurance',/assur|mutuelle/],['maison',/loyer|logement|maison|appart|credit immo|charges de copro|meuble|deco/],['energie',/elec|energie|gaz|chauffage|\beau\b/],['internet',/internet|\bbox\b|wifi|fibre/],['telephone',/phone|mobile|forfait|portable/],['transport',/transport|voiture|essence|carburant|auto|metro|navigo|train|velo|parking|peage/],['sante',/sante|medec|pharma|dentiste|psy|lunette|soin/],['resto',/resto|restaurant|dejeuner|cafe|\bbar\b/],['courses',/course|aliment|nourriture|supermarche|marche/],['sport',/sport|fitness|gym/],['voyage',/voyage|vacance|week.?end/],['cadeau',/cadeau|noel|anniversaire/],['secours',/secours|precaution|urgence|imprevu/],['animaux',/chat\b|chien|animal|animaux|veto/],['shopping',/shopping|vetement|habit|mode|beaute|coiff/],['facture',/impot|taxe|frais|banque|facture/],['abo',/abonnement|netflix|spotify|deezer|canal|disney|prime|streaming/],['loisirs',/loisir|sortie|cine|concert|jeu|livre|culture/],['projet',/projet|apport|achat|mariage|permis|etude/]];
const envKind=(name,type,sub)=>{const n=String(name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();return ENV_WORDS.find(([,r])=>r.test(n))?.[0]||(sub?'abo':{Charges:'facture',Loisir:'loisirs','Épargne':'tirelire'}[type]||'enveloppe')};
const envIc=(name,type,sub)=>`<span class="envic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor">${ENV_ICONS[envKind(name,type,sub)]}</svg></span>`;
const TYPES=[['Charges','Charges','charges'],['Besoins','Besoins','besoins'],['Loisir','Loisirs','loisir'],['Épargne','Épargne','epargne']];
const TYPEOPTS=TYPES.map(t=>[t[0],t[1]]),kind=t=>TYPES.find(x=>x[0]===t)?.[2]||'besoins';
/* suivi d'un poste variable : réel comparé au budget */
const track=(used,budget,cls='')=>{const p=budget?Math.round(used/budget*100):0;return`<span class="track ${p>100?'over':''} ${cls}"><small>atteint à ${p} % · ${eur(used)}</small>${bar(Math.min(100,p))}</span>`};
const isVar=l=>isDaily(l)&&!l.sub&&!l.plan;
function monthSplit(c){const sum=f=>R(c.lines.filter(f).reduce((s,l)=>s+l.v,0)),parts=[['Besoins et charges',sum(l=>l.type==='Charges'||l.type==='Besoins'),'#4a5520'],['Loisirs',sum(l=>l.type==='Loisir'),'#f0c9a0'],['Épargne',sum(l=>l.type==='Épargne'),'#cfe56a']],tot=parts.reduce((a,p)=>a+p[1],0);if(!tot)return'';
let acc=0;const stops=parts.map(([,v,col])=>{const from=acc;acc+=v/tot*100;return`${col} ${from}% ${acc}%`}).join(',');
return card('Répartition du mois',`<div class="donutrow"><div class="donut" style="background:conic-gradient(${stops})" role="img" aria-label="Répartition"></div><div class="legend">${parts.map(([t,v,col])=>`<div><i style="background:${col}"></i><span>${t}</span><b>${pct(v,tot)} %</b></div>`).join('')}</div></div>`,'wide msplit')}
const lastSpends=(list,key,add=true)=>card('Tes dernières dépenses',(list.slice(0,5).map(spendRow).join('')||empty('Aucune dépense saisie.'))+(list.length>5?`<details data-k="last-${key}"><summary>Voir les ${list.length-5} autres</summary>${list.slice(5).map(spendRow).join('')}</details>`:'')+(add?spendAdd:''),'wide lastsp');
/* fiche d'un poste : suivi, réglages, dépenses rattachées */
function postView(){const B=D.budget,k=ui.bm,i=B.cats.findIndex(x=>x.id===ui.post),cat=B.cats[i],l=calc(k).lines.find(x=>x.id===ui.post),m=`budget.months.${k}`;
const list=monthSpends(k).filter(x=>x.cat===cat.id),used=sumV(list),variable=isDaily(cat),rest=R(l.v-used),field=(lab,h)=>`<label class="pfield"><span>${lab}</span>${h}</label>`;
return`<div class="wide fstop fssub"><button class="fsback" data-act="postClose">‹ ${mName(k)[0].toUpperCase()+mName(k).slice(1)}</button><h2 class="envh">${envIc(cat.name,cat.type)}<span>${E(cat.name)}</span></h2><p>${TYPES.find(t=>t[0]===cat.type)?.[1]||''}</p></div>`
+(variable?`<section class="fhero wide ${rest<0?'neg':''}"><div class="fk">${rest<0?'Dépassé de':'Il te reste'}</div><div class="fbig">${eur(Math.abs(rest))}</div>${bar(l.v?Math.min(100,pct(used,l.v)):0)}<p>${eur(used)} sur ${eur(l.v)} · atteint à ${l.v?Math.round(used/l.v*100):0} %</p><button class="fgo" data-act="addSpend" data-v="${cat.id}">+ Dépense</button></section>`:'')
+(variable?card('Dépenses associées',list.map(spendRow).join('')||empty('Aucune dépense sur ce poste ce mois-ci.'),'wide lastsp'):'')
+`<section class="card wide postform"><h2>Modifier le poste</h2>${field('Montant pour '+mName(k),inp(`${m}.amt.${cat.id}`,'number','Montant du mois','money','0 €'))}${amountHint(cat,k,l.v)}${field('Nom du poste',`<input id="${fid('pn'+cat.id)}" data-b="budget.cats.${i}.name" value="${E(cat.name)}">`)}${field('Catégorie',sel(`budget.cats.${i}.type`,TYPEOPTS,'Catégorie'))}${field('Compte',sel(`budget.cats.${i}.a`,accs(),'Compte'))}${cat.type==='Charges'?field('Prélevé',daySel(`budget.cats.${i}.day`,cat.day,'Jour de prélèvement')):''}<button class="switch ${cat.once?'':'on'}" data-act="postRepeat" aria-pressed="${!cat.once}"><span>Reprendre chaque mois</span><i></i></button><button class="go full-btn fdark" data-act="postSave">Enregistrer</button></section>`
+`<div class="wide fsdel">${ui.delp===cat.id?`<p>Retirer « ${E(cat.name)} » de ce mois et des suivants ?</p><div class="row"><button class="red" data-act="postRm" data-v="${cat.id}">Oui, retirer</button><button data-ui="delp" data-v="">Annuler</button></div>`:`<button class="fsdelbtn" data-ui="delp" data-v="${cat.id}">Supprimer ce poste</button>`}</div>`}
/* sous le montant : le conseil d'épargne, et ce qui ne vaut que pour ce mois */
function amountHint(c,k,v){if(k<TODAY().slice(0,7))return'';const month=mName(k),a=advice(c,k),u=usual(c,k),own=D.budget.cfg.own?.[c.id],follows=a!==null&&!own;let h='';
if(a!==null)h+=`<div class="fhint advice"><p>${a?`Conseillé : <b>${eur(a)}</b> pour avoir ${eur(D.budget.cfg.goals[c.p])} en ${mName(dueOf(c.p),{month:'long',year:'numeric'})}.`:'Ton objectif est atteint.'}</p>${a!==v?`<button type="button" data-act="amtSet" data-v="${a}">Mettre ${eur(a)}</button>`:''}</div>`;
if(!c.once&&u!==undefined&&N(u)!==v)h+=`<div class="fhint"><p>Juste pour ${month}. ${follows?'Les mois suivants suivent le conseil.':`D’habitude : <b>${eur(N(u))}</b>.`}</p><div class="row"><button type="button" data-act="amtKeep">Garder pour la suite</button>${follows?'':`<button type="button" data-act="amtSet" data-v="${N(u)}">Revenir à ${eur(N(u))}</button>`}</div></div>`;
else if(own&&a!==null)h+=`<div class="fhint"><p>Tu as choisi un montant fixe.</p><button type="button" data-act="amtFollow">Suivre le conseil chaque mois</button></div>`;
return h}
const postCat=()=>D.budget.cats.find(x=>x.id===ui.post);
ACT.amtSet=d=>{D.budget.months[ui.bm].amt[ui.post]=+d.v;save('budget')};
ACT.amtKeep=()=>{const B=D.budget,c=postCat(),v=N(B.months[ui.bm].amt[c.id]);(B.cfg.defaults??={})[c.id]=v;if(c.type==='Épargne')(B.cfg.own??={})[c.id]=true;for(const k of bKeys().filter(k=>k>ui.bm))B.months[k].amt[c.id]=v;save('budget');toast('Gardé pour les mois suivants')};
function followAdvice(c){const B=D.budget;delete B.cfg.own?.[c.id];for(const k of bKeys()){const a=advice(c,k);if(a!==null)B.months[k].amt[c.id]=a}save('budget')}
ACT.amtFollow=()=>{followAdvice(postCat());toast('Montants conseillés appliqués')};
ACT.goalFollow=d=>{followAdvice(D.budget.cats.find(x=>x.id===d.v));toast('Montants conseillés appliqués')};
ACT.tickSave=d=>{const M=D.budget.months[ui.bm];M.ok??={};M.ok[d.v]=!M.ok[d.v];save('budget')};
ACT.openPost=d=>{ui.post=d.v;ui.delp=ui.ed='';scrollTo(0,0)};
ACT.postClose=()=>{ui.post=ui.delp='';scrollTo(0,0)};
ACT.postSave=()=>{const B=D.budget,c=postCat();if(c&&B.cfg.defaults?.[c.id]===undefined&&B.months[ui.bm].amt[c.id]!==undefined)(B.cfg.defaults??={})[c.id]=B.months[ui.bm].amt[c.id];ui.post='';save('budget');toast('Enregistré ✓');scrollTo(0,0)};
ACT.postRepeat=()=>{const c=D.budget.cats.find(x=>x.id===ui.post);c.once=!c.once;save('budget')};
ACT.postRm=d=>{ui.post='';ACT.rmpost({k:'cat',v:d.v})};
function monthlyBudget(){if(ensurePots())save('budget');const B=D.budget,keys=bKeys();if(!ui.mopen||!B.months[ui.bm])return monthList();
if(ui.post&&calc(ui.bm).lines.some(l=>l.id===ui.post&&!l.sub&&!l.plan))return postView();
const c=calc(ui.bm),M=c.M,m=`budget.months.${ui.bm}`,rest=R(c.inc-c.out),prev=keys.filter(x=>x<ui.bm).at(-1),sum=f=>R(c.lines.filter(f).reduce((a,l)=>a+l.v,0));
const field=(label,html)=>`<label class="pfield"><span>${label}</span>${html}</label>`;
const card2=(cls,id,kindOf,name,v,note,fields)=>ui.ed!==id?`<button class="pcard ${cls}" data-ui="ed" data-v="${id}" aria-label="Modifier ${E(name)}">${cls==='revenu'?'':envIc(name,({charges:'Charges',loisir:'Loisir',epargne:'Épargne'})[cls],kindOf==='sub')}<span class="pname">${E(name)}</span><span class="val">${eur(v)}</span>${note?`<span class="pnote">${note}</span>`:''}</button>`
:`<div class="pcard open ${cls}">${ui.delp===id?`<p>Retirer « ${E(name)} » de ce mois et des suivants ?</p><div class="pactions"><button class="red" data-act="rmpost" data-k="${kindOf}" data-v="${id}">Oui, retirer</button><button data-ui="delp" data-v="">Annuler</button></div>`:`<div class="pgrid">${fields}</div><div class="pactions"><button class="red" data-ui="delp" data-v="${id}">Supprimer</button><button class="go" data-ui="ed" data-v="">OK</button></div>`}</div>`;
const text=(p,label)=>`<input id="${fid(p)}" data-b="${p}" value="${E(get(p)??'')}" aria-label="${label}">`;
const income=(l,i)=>{const id=l.id||'inc'+i;return card2('revenu',id,'inc',l.t,N(l.v),l.p?'retrait '+E(potName(l.p)):'',field('Nom',text(`${m}.inc.${i}.t`,'Nom'))+field('Montant',inp(`${m}.inc.${i}.v`,'number',l.t,'money','0 €')))};
const post=l=>{const cls=kind(l.type);
if(l.sub){const i=B.subs.indexOf(l.sub),d=l.sub.day,once=l.v!==N(l.sub.v);return card2(cls,l.id,'sub',l.t,l.v,once?'ce mois seulement':'abonnement'+(d?' · le '+d:''),field('Nom',text(`budget.subs.${i}.t`,'Nom'))+field('Montant pour '+mName(ui.bm),`<input type="number" step="0.01" min="0" inputmode="decimal" id="sm-${l.id}" data-sm="${l.id}" value="${l.v}" class="money" aria-label="Montant ${E(l.t)}">`)+(once?`<p class="pnote">D’habitude : ${eur(N(l.sub.v))}</p>`:'')+field('Type',sel(`budget.subs.${i}.type`,TYPEOPTS,'Type').replace(/<option value="Loisir" /,l.sub.type?'$&':'<option value="Loisir" selected '))+field('Prélevé',daySel(`budget.subs.${i}.day`,d,'Jour de prélèvement de '+l.t)))}
if(l.plan){const i=B.plans.indexOf(l.plan);return card2(cls,l.id,'plan',l.t,l.v,l.info,field('Nom',text(`budget.plans.${i}.t`,'Nom'))+(l.plan.annual?field('Total par an',inp(`budget.plans.${i}.total`,'number','Montant annuel','money','0 €')):field('Prélevé',daySel(`budget.plans.${i}.day`,l.plan.day,'Jour de prélèvement de '+l.t))))}
const cat=B.cats.find(x=>x.id===l.id),used=sumV(monthSpends(ui.bm).filter(x=>x.cat===l.id));
const adv=ui.bm>=TODAY().slice(0,7)?advice(cat,ui.bm):null,note=isVar(l)&&l.v?`${bar(Math.min(100,pct(used,l.v)))}<span class="pnote">${used>l.v?'dépassé de '+eur(R(used-l.v)):'atteint à '+Math.round(used/l.v*100)+' %'}</span>`:adv!==null&&adv!==l.v?`<span class="pnote strong">conseillé ${eur(adv)}</span>`:cat.type==='Charges'&&cat.day?`<span class="pnote">le ${cat.day} du mois</span>`:cat.type==='Épargne'?`<span class="pnote">${E(cat.a)}</span>`:'';
return`<button class="pcard ${cls} ${isVar(l)&&used>l.v?'over':''}" data-act="openPost" data-v="${l.id}" aria-label="Ouvrir ${E(l.t)}">${envIc(l.t,l.type)}<span class="pname">${E(l.t)}</span><span class="val ${l.v?'':'zero'}">${eur(l.v)}</span>${note}</button>`};
const savCard=l=>ui.bm>TODAY().slice(0,7)?post(l):`<div class="savbox ${M.ok?.[l.id]?'on':''}">${post(l)}<button class="tick" data-act="tickSave" data-v="${l.id}" aria-pressed="${!!M.ok?.[l.id]}" aria-label="Versé : ${E(l.t)}">${M.ok?.[l.id]?'✓':''}</button></div>`;
const adder=(k,cls,label,body)=>`<details data-k="${k}" class="pcard add ${cls}"><summary><span class="plus">+</span>${label}</summary>${body}</details>`;
const nameIn=(id,ph)=>`<input name="t" id="${id}" placeholder="${ph}" aria-label="Nom" required>`,amount=(name,ph)=>`<input type="number" step="0.01" inputmode="decimal" min="0" name="${name}" placeholder="${ph}" aria-label="${ph}" required>`,typeSel=def=>`<select name="type" aria-label="Type">${TYPEOPTS.map(([v,t])=>`<option value="${v}" ${v===def?'selected':''}>${t}</option>`).join('')}</select>`;
const used=c.inc>0?Math.min(100,pct(c.out,c.inc)):0,tab=ui.mt==='inc'?'inc':'out',seg=(v,t)=>`<button class="${tab===v?'on':''}" data-ui="mt" data-v="${v}" aria-pressed="${tab===v}">${t}</button>`;
const head=`<div class="wide fstop fssub"><button class="fsback" data-act="allMonths">‹ Tous les mois</button><h2 class="fmonth">${mName(ui.bm,{month:'long',year:'numeric'})}</h2></div>`
+`<section class="fhero wide ${rest<0?'neg':''}"><div class="fk">${rest<0?'Il te manque':'Il te reste à répartir'}</div><div class="fbig">${eur(Math.abs(rest))}</div>${bar(used)}<p>${eur(c.out)} répartis sur ${eur(c.inc)} de revenus</p><button class="fgo" data-act="suggest" ${c.inc>0?'':'disabled'}>Répartir pour moi</button><small>Règle 70 / 15 / 15, tes charges d’abord. Ton épargne prévue est gardée.</small></section>`
+`<div class="wide fseg">${seg('out','Dépenses')}${seg('inc','Revenus')}</div>`;
const foot=`<div class="wide center">${ui.delm===ui.bm?`<p>Supprimer ${mName(ui.bm)} ? Ses montants sont effacés et les soldes suivants recalculés.</p><div class="row"><button class="red" data-act="rmMonth">Oui, supprimer</button><button data-ui="delm" data-v="">Annuler</button></div>`:`<button class="ghost" data-ui="delm" data-v="${ui.bm}">Supprimer ce mois</button>`}</div>`;
if(tab==='inc')return head+`<div class="wide fslabel"><span>Revenus</span><b>${eur(c.inc)}</b></div><div class="pcards wide">${M.inc.map(income).join('')}${adder('inc','revenu','Ajouter un revenu',`<form data-bf="inc">${nameIn('bi-t','Nom')}${amount('v','Montant €')}<select name="p" aria-label="Origine"><option value="">Revenu</option>${opts(shownPots().map(p=>[p,'Retrait '+potName(p)]))}</select><button class="go">Ajouter</button></form>`)}</div>`+foot;
return head
+TYPES.map(([t,label])=>{const a=c.lines.filter(l=>l.type===t);return a.length?`<div class="wide fslabel"><span>${label}</span><b>${t==='Épargne'&&ui.bm<=TODAY().slice(0,7)?`<small>${eur(c.saved)} versés sur </small>`:''}${eur(sum(l=>l.type===t))}</b></div><div class="pcards wide">${a.map(t==='Épargne'?savCard:post).join('')}</div>`:''}).join('')
+`<details class="wide fadd" data-k="add"><summary>+ Ajouter un poste</summary><div class="pcards">`
+adder('add-post','new','Un poste',`<form data-bf="line">${nameIn('ln-t','Loyer, courses…')}${typeSel('Besoins')}${amount('v','Montant €')}<button class="go">Ajouter</button></form>`)
+adder('add-sub','new','Un abonnement',`<form data-bf="subs">${nameIn('bs-t','Abonnement')}${typeSel('Loisir')}${amount('v','Montant par mois €')}<select name="day" aria-label="Jour de prélèvement">${dayOpts('')}</select><button class="go">Ajouter</button></form>`)
+adder('plan','new','Un paiement en plusieurs fois',planForm())
+adder('annual','new','Une dépense annuelle',annualForm())+'</div></details>'
+lastSpends(monthSpends(ui.bm),ui.bm)+foot}
/* première visite : configuration guidée */
const CHARGE_IDEAS=['Loyer','Électricité','Internet','Téléphone','Transport','Assurance'];
function fzInit(){const B=D.budget,k=curBudget(),M=k&&B.months[k],inc=(M?M.inc.filter(l=>!l.p):B.cfg.incomes||[]).map(l=>({t:l.t,v:N(l.v)||''}));
if(!inc.some(l=>l.t==='Salaire'))inc.unshift({t:'Salaire',v:''});
const accounts=accs().map((n,i)=>({k:'a'+i,old:n,t:n,type:accInfo(n).type,v:accTotal(n),v0:accTotal(n)}));
return{step:0,inc,accounts,save:B.cats.filter(c=>c.type==='Épargne'&&!c.archived&&!c.subs).map(c=>{const S=B.months[bKeys().find(x=>x>TODAY().slice(0,7))]||M;return{id:c.id,t:c.name,v:N(S?S.amt?.[c.id]:B.cfg.defaults?.[c.id])||'',start:potBal(c.p)||'',start0:potBal(c.p)||'',acc:accounts.find(a=>a.t===c.a)?.k}}),charges:B.cats.filter(c=>c.type==='Charges'&&!c.archived&&!c.subs).map(c=>({id:c.id,t:c.name,v:N(M?M.amt?.[c.id]:B.cfg.defaults?.[c.id])||''}))}}
function setupView(){const z=ui.fz??=fzInit(),B=D.budget,n=z.step,total=a=>R(a.reduce((x,l)=>x+N(l.v),0));
if(n===0)return introCard('data-act="fzStep" data-v="1"',bKeys().length>0);
const field=(path,v,ph,label)=>`<input type="number" step="0.01" min="0" inputmode="decimal" id="fz-${path}" data-fz="${path}" value="${E(v)}" placeholder="${ph}" aria-label="${E(label)}" class="money">`;
const rows=key=>z[key].map((l,i)=>`<div class="li"><span class="grow">${E(l.t)}</span>${field(`${key}.${i}.v`,l.v,'0 €',l.t)}${l.t==='Salaire'||l.id?'':`<button class="x" data-act="fzRm" data-k="${key}" data-i="${i}" aria-label="Retirer">✕</button>`}</div>`).join('');
const ideas=(key,list)=>{const left=list.filter(t=>!z[key].some(l=>l.t===t));return`<div class="row">${left.map(t=>`<button class="chip" data-act="fzAdd" data-k="${key}" data-v="${t}">+ ${t}</button>`).join('')}</div><details data-k="fz-${key}"><summary>+ Autre</summary><form class="row" data-fzform="${key}"><input name="t" id="fz-new-${key}" class="grow" placeholder="Nom" required><button class="go">Ajouter</button></form></details>`};
const inc=total(z.inc),ch=total(z.charges),at=bKeys().length?addM(TODAY().slice(0,7),1):TODAY().slice(0,7),due={},add=(t,v)=>due[t]=R((due[t]||0)+v);for(const x of subsAt(at))add(x.type||'Loisir',N(x.v));for(const p of B.plans){const r=planAt(p,at);if(r)add(p.type,r.v)}
const plans=R(Object.values(due).reduce((a,b)=>a+b,0)),ep=total(z.save),sp=split(inc,R(ch+(due.Charges||0)),{Besoins:due.Besoins||0,Loisir:due.Loisir||0});
if(ep){const left=Math.max(0,inc-ch-plans-ep),loisir=Math.min(left,Math.max(0,inc*.15-(due.Loisir||0)));sp.Loisir=Math.floor(loisir);sp.Besoins=Math.floor(left-sp.Loisir);sp['Épargne']=ep}
const short=R(ch+plans+ep-inc);
const defAcc=(z.accounts.find(a=>a.type!=='Courant')||z.accounts[0])?.k;
const accRows=z.accounts.map((a,i)=>`<div class="fzbox"><div class="row"><input class="grow" id="fz-acc-t${i}" data-fz="accounts.${i}.t" value="${E(a.t)}" aria-label="Nom du compte">${z.accounts.length>1?`<button class="x" data-act="fzRm" data-k="accounts" data-i="${i}" aria-label="Retirer">✕</button>`:''}</div><div class="row"><select id="fz-acc-y${i}" data-fz="accounts.${i}.type" aria-label="Type de compte">${ACCTYPES.map(t=>`<option ${t===a.type?'selected':''}>${t}</option>`).join('')}</select>${field(`accounts.${i}.v`,a.v,'Solde actuel €','Solde de '+a.t)}</div></div>`).join('')+`<div class="row">${['Compte courant','Livret A','LDDS','PEL','Assurance vie'].filter(t=>!z.accounts.some(a=>a.t===t)).map(t=>`<button class="chip" data-act="fzAdd" data-k="accounts" data-v="${t}">+ ${t}</button>`).join('')}</div><details data-k="fz-accounts"><summary>+ Autre</summary><form class="row" data-fzform="accounts"><input name="t" id="fz-new-accounts" class="grow" placeholder="Nom (banque, livret…)" required><button class="go">Ajouter</button></form></details>`;
const saveRows=z.save.map((l,i)=>`<div class="fzbox"><div class="row between"><b>${E(l.t)}</b>${l.id?'':`<button class="x" data-act="fzRm" data-k="save" data-i="${i}" aria-label="Retirer">✕</button>`}</div><label class="li"><span class="grow">Par mois</span>${field(`save.${i}.v`,l.v,'0 €',l.t)}</label><label class="li"><span class="grow">Déjà dessus</span>${field(`save.${i}.start`,l.start??'','0 €','Déjà sur '+l.t)}</label><label class="li"><span class="grow">Compte</span><select id="fz-save-a${i}" data-fz="save.${i}.acc">${z.accounts.map(a=>`<option value="${a.k}" ${a.k===(l.acc||defAcc)?'selected':''}>${E(a.t)}</option>`).join('')}</select></label></div>`).join('');
const pages=[
['Ton salaire','Le montant net que tu reçois chaque mois. Ajoute tes autres revenus si tu en as.',rows('inc')+ideas('inc',['Titres-restaurant','Prime d’activité','Aides','Activité indépendante'])],
['Tes comptes','As-tu plusieurs comptes ? Ajoute-les avec leur solde. Aucun numéro n’est demandé.',accRows],
['Tes postes d’épargne','Pour quoi veux-tu mettre de côté, et combien chaque mois ?',saveRows+ideas('save',['Secours','Voyage','Cadeaux','Projet','Maison','Retraite'])+`<div class="total"><span>Objectif annuel</span><b data-goal>${eur(total(z.save)*12)}</b></div>`],
['Tes charges fixes','Ce que tu dois payer tous les mois.',rows('charges')+ideas('charges',CHARGE_IDEAS)],
['Tes abonnements','Avec leur jour de prélèvement, pour les voir arriver sur l’accueil.',subsBody()],
['Paiements en plusieurs fois et dépenses annuelles','Un achat en 3 ou 4 fois, une assurance payée une fois par an ? Note-les ici. Sinon, passe.',plansBody()+annualBody()],
['Ton budget est prêt','Voici la répartition proposée.',`<div class="total"><span>Revenus</span><b>${eur(inc)}</b></div><div class="li"><span class="grow">Charges fixes</span><b>${eur(ch)}</b></div><div class="li"><span class="grow">Abonnements et paiements</span><b>${eur(plans)}</b></div><div class="li"><span class="grow">Courses et besoins</span><b>${eur(sp.Besoins)}</b></div><div class="li"><span class="grow">Loisirs</span><b>${eur(sp.Loisir)}</b></div><div class="li"><span class="grow">Épargne</span><b>${eur(sp['Épargne'])}</b></div>${short>0?`<p class="muted">Il manque ${eur(short)} : réduis tes charges ou tes postes d’épargne.</p>`:''}<p class="muted">Tu pourras tout ajuster mois par mois.</p>`]][n-1];
return`<section class="card wide setup"><div class="row between"><span class="muted">Étape ${n} sur 7</span>${bKeys().length||n>1?'<button class="ghost" data-act="fzClose">Plus tard</button>':''}</div>${bar(pct(n,7))}<h2>${pages[0]}</h2><p class="muted">${pages[1]}</p>${pages[2]}<div class="row between">${n>1?'<button class="ghost" data-act="fzStep" data-v="-1">Retour</button>':'<span></span>'}${n<7?`<button class="go" data-act="fzStep" data-v="1">Continuer</button>`:'<button class="go" data-act="fzDone">Valider mon budget</button>'}</div></section>`}
function fzDone(){const z=ui.fz,B=D.budget,month=TODAY().slice(0,7),fresh=!bKeys().length;
ensureSubs();
const names=[],keyName={},info={},renamed={};for(const a of z.accounts){let n=a.t.trim()||a.old;if(!n)continue;while(names.includes(n))n+=' 2';names.push(n);keyName[a.k]=n;info[n]={type:a.type,free:a.old?accInfo(a.old).free??'':''};if(a.old)renamed[a.old]=n}
for(const x of[...B.cats,...B.plans,...B.subs.filter(s=>s.a),...(B.spends||[])])x.a=renamed[x.a]||(names.includes(x.a)?x.a:names[0]);B.cfg.accounts=names;B.cfg.acc=info;
const inc=z.inc.filter(l=>N(l.v)>0).map((l,i)=>({id:uid()+i,t:l.t,v:N(l.v)}));B.cfg.incomes=inc.map(l=>({t:l.t,v:l.v}));B.cfg.defaults??={};
const ch=z.charges.map(l=>{let c=B.cats.find(x=>x.id===l.id)||B.cats.find(x=>x.name===l.t&&x.type==='Charges'&&!x.archived);if(!c)c=newCat(l.t,'Charges');B.cfg.defaults[c.id]=N(l.v);return{c,v:N(l.v),touched:l.touched||!l.id}});
const ep=z.save.map(l=>{let c=B.cats.find(x=>x.id===l.id)||B.cats.find(x=>x.name===l.t&&x.type==='Épargne'&&!x.archived);if(!c)c=newCat(l.t,'Épargne');B.cfg.defaults[c.id]=N(l.v);c.a=keyName[l.acc]||saveAcc();if(!c.p)c.p=potFor(c.name);if(String(l.start??'')!==String(l.start0??''))setBal(c.p,N(l.start),false);return{c,v:N(l.v),touched:l.touched||!l.id}});
for(const a of z.accounts){const n=keyName[a.k];if(n&&String(a.v)!==String(a.v0??''))info[n].free=a.v===''?'':Math.max(0,R(N(a.v)-accSum(n)))}
if(fresh){newMonth();const M=B.months[ui.bm];M.inc=inc;ACT.suggest();for(const c of B.cats)if(!c.subs&&!c.once&&!c.archived&&M.amt[c.id]!==undefined)B.cfg.defaults[c.id]=M.amt[c.id]}
/* mois déjà saisis : on ne touche qu'aux mois à venir, et seulement à ce qui vient d'être modifié */
else for(const k of bKeys().filter(k=>k>month)){const M=B.months[k];for(const x of[...ch,...ep])if(x.touched)M.amt[x.c.id]=x.v;
for(const l of z.inc.filter(l=>l.touched||l.added)){const cur=M.inc.find(y=>y.t===l.t&&!y.p);if(cur)cur.v=N(l.v);else if(N(l.v))M.inc.push({id:uid()+l.t,t:l.t,v:N(l.v)})}}
B.cfg.setup=true;save('budget');D.journal.annual=R(ep.reduce((a,x)=>a+x.v,0)*12)||'';save('journal');ui.fz=null;ui.mopen=fresh;ui.filter.fin=fresh?'Mois':'Aperçu';toast('Budget enregistré ✓')}
const needSetup=()=>!ui.fzSkip&&(ui.fz||!D.budget.cfg.setup);
ACT.finSetup=()=>{ui.fzSkip=false;ui.fz=fzInit();if(!bKeys().length)ui.fz.step=1;setTimeout(()=>scrollTo(0,0))};
ACT.fzClose=()=>{ui.fz=null;ui.fzSkip=true};
ACT.fzStep=d=>{ui.fz.step+=+d.v;setTimeout(()=>scrollTo(0,0))};
ACT.fzDone=()=>{fzDone();setTimeout(()=>scrollTo(0,0))};
const fzItem=(k,t)=>k==='accounts'?{k:'n'+uid()+ui.fz.accounts.length,t,v:'',type:ACCTYPES.includes(t)?t:t==='Compte courant'?'Courant':'Autre'}:{t,v:'',added:true};
ACT.fzAdd=d=>{ui.fz[d.k].push(fzItem(d.k,d.v))};
ACT.fzRm=d=>{ui.fz[d.k].splice(+d.i,1)};
document.addEventListener('input',e=>{const p=e.target.dataset?.fz;if(!p||!ui.fz)return;const a=p.split('.');if(a.length===1)ui.fz[a[0]]=e.target.value;else{const l=ui.fz[a[0]][+a[1]];l[a[2]]=e.target.value;l.touched=true;const g=a[0]==='save'&&document.querySelector('[data-goal]');if(g)g.textContent=eur(R(ui.fz.save.reduce((x,y)=>x+N(y.v),0)*12))}});
document.addEventListener('submit',e=>{const k=e.target.dataset?.fzform;if(!k)return;e.preventDefault();const t=new FormData(e.target).get('t').trim();if(t&&!ui.fz[k].some(l=>l.t===t))ui.fz[k].push(fzItem(k,t));e.target.reset();document.activeElement?.blur();render()});
const dayOpts=cur=>`<option value="">Date ?</option>`+[...Array(31)].map((_,i)=>`<option value="${i+1}" ${N(cur)===i+1?'selected':''}>le ${i+1}</option>`).join('');
const daySel=(p,cur,label)=>`<select id="${fid(p)}" data-b="${p}" aria-label="${E(label)}">${dayOpts(cur)}</select>`;
const dateIn=(label,name)=>`<label class="dated"><span>${label}</span><input type="date" name="${name}" value="${TODAY()}" required></label>`;
const planForm=()=>`<form class="row" data-bf="plan"><input name="t" id="pl-t" class="grow" placeholder="Achat" required><input name="total" type="number" step="0.01" inputmode="decimal" min="0.01" placeholder="Total €" aria-label="Montant total" required><input name="n" type="number" min="2" max="60" inputmode="numeric" placeholder="Nb de fois" aria-label="Nombre de mensualités" required>${dateIn('1ʳᵉ échéance','first')}<select name="type" aria-label="Type">${opts(['Besoins','Charges','Loisir'])}</select><select name="a" aria-label="Compte">${opts(accs())}</select><button class="go">Ajouter</button></form>`;
const annualForm=()=>`<form class="row" data-bf="annual"><input name="t" id="an-t" class="grow" placeholder="Assurance, impôts, cadeaux…" required><input name="total" type="number" step="0.01" inputmode="decimal" min="0.01" placeholder="Total par an €" aria-label="Montant annuel" required>${dateIn('À payer le','due')}<button class="go">Ajouter</button></form>`;
const planList=annual=>D.budget.plans.filter(p=>!!p.annual===annual&&(annual?!p.to:planMonths(p).length));
function plansBody(){const B=D.budget;return planList(false).map(p=>{const ms=planMonths(p);return`<div class="li"><span class="grow">${E(p.t)}<br><span class="muted">${eur(p.total)} en ${p.n} fois · ${eur(planPart(p,0))}/mois · ${mName(ms[0],{month:'short',year:'2-digit'})} → ${mName(ms.at(-1),{month:'short',year:'2-digit'})}</span></span>${daySel(`budget.plans.${B.plans.indexOf(p)}.day`,p.day,'Jour de prélèvement de '+p.t)}${del('budget.plans',p.id)}</div>`}).join('')+`<details data-k="plan"><summary>+ Nouveau paiement</summary>${planForm()}</details>`}
function annualBody(){return planList(true).map(p=>`<div class="li"><span class="grow">${E(p.t)}<br><span class="muted">${eur(p.total)} par an · le ${fdate(p.due,{day:'numeric',month:'long'})}</span></span>${del('budget.plans',p.id)}</div>`).join('')+`<details data-k="annual"><summary>+ Dépense annuelle</summary>${annualForm()}</details>`}
/* réglages : une liste courte, un sujet par écran, une fiche par élément */
const fsRow=(screen,id,title,sub,right)=>`<button class="fsrow" data-act="fsGo" data-v="${screen}" data-id="${E(id)}"><span class="grow"><b>${E(title)}</b>${sub?`<small>${E(sub)}</small>`:''}</span>${right!==undefined&&right!==''?`<strong>${right}</strong>`:''}<i aria-hidden="true">›</i></button>`;
const fsCard=h=>`<div class="fscard wide">${h}</div>`,fsLabel=(t,r='')=>`<div class="fslabel wide"><span>${t}</span><b>${r}</b></div>`;
const fsHead=(back,screen,title,intro='')=>`<div class="fstop wide fssub"><button class="fsback" data-act="fsGo" data-v="${screen}">‹ ${back}</button><h2>${title}</h2>${intro?`<p>${intro}</p>`:''}</div>`;
const fsAdd=(screen,label)=>`<button class="go full-btn wide" data-act="fsGo" data-v="${screen}" data-id="new">+ ${label}</button>`;
const FSPAY=[['sub','Abonnements'],['plan','En plusieurs fois'],['annual','Annuels']];
const FSONE={sub:'un abonnement',plan:'un paiement en plusieurs fois',annual:'une dépense annuelle'},FSDEL={acc:'ce compte',cat:'cette catégorie',sub:'cet abonnement',plan:'ce paiement',annual:'cette dépense'};
const fsCats=()=>D.budget.cats.filter(c=>!c.archived&&!c.subs);
const fsSubs=()=>D.budget.subs.filter(x=>!x.to),fsPlans=annual=>planList(annual).filter(p=>!p.to);
const subAcc=x=>x.a||D.budget.cats.find(c=>c.subs)?.a||accs()[0];
function budgetSettings(){if(ui.fe)return fsForm();const sc=ui.fs||'';
if(sc==='acc')return fsHead('Réglages','','Mes comptes','Aucun numéro de compte n’est demandé.')+fsCard(accs().map(n=>{const t=accTotal(n);return fsRow('acc',n,n,accInfo(n).type,t===''?'':eur(t))}).join(''))+fsAdd('acc','Ajouter un compte');
if(sc==='cat'){const list=fsCats();return fsHead('Réglages','','Mes catégories','Les mêmes chaque mois. Seuls les montants changent.')+TYPES.map(([t,label])=>{const a=list.filter(c=>c.type===t);return a.length?fsLabel(label)+fsCard(a.map(c=>fsRow('cat',c.id,c.name,c.a)).join('')):''}).join('')+(list.length?'':`<div class="wide">${empty('Aucune catégorie pour le moment.')}</div>`)+fsAdd('cat','Ajouter une catégorie')}
if(sc==='pay'){const f=ui.fp||'sub';let head='',rows;
if(f==='sub'){const l=fsSubs();head=fsLabel('Par mois',eur(R(l.reduce((a,x)=>a+N(x.v),0))));rows=l.map(x=>fsRow('pay',x.id,x.t,(x.day?'le '+x.day:'jour à renseigner')+' · '+subAcc(x),eur(x.v)))}
else if(f==='plan'){const l=fsPlans(false);head=fsLabel('Reste à payer',eur(R(l.reduce((a,p)=>a+planState(p).rest,0))));rows=l.map(p=>{const st=planState(p);return fsRow('pay',p.id,p.t,`${st.paid} / ${st.n} payés · ${p.a}`,eur(st.rest))})}
else{const l=fsPlans(true);head=fsLabel('Par an',eur(R(l.reduce((a,p)=>a+N(p.total),0))));rows=l.map(p=>fsRow('pay',p.id,p.t,'échéance le '+fdate(p.due,{day:'numeric',month:'long'}),eur(p.total)))}
return fsHead('Réglages','','Paiements réguliers')+`<div class="fsfilters wide">${FSPAY.map(([v,t])=>`<button class="${f===v?'on':''}" data-ui="fp" data-v="${v}" aria-pressed="${f===v}">${t}</button>`).join('')}</div>`+head+(rows.length?fsCard(rows.join('')):`<div class="wide">${empty('Rien pour le moment.')}</div>`)+fsAdd('pay','Ajouter '+FSONE[f])}
const tots=accs().map(accTotal).filter(x=>x!=='');
return fsLabel('Mon budget')+fsCard(fsRow('acc','','Comptes',accs().length+(accs().length>1?' comptes':' compte'),tots.length?eur(R(tots.reduce((a,x)=>a+x,0))):'')+fsRow('cat','','Catégories','Loyer, courses, loisirs…',fsCats().length)+fsRow('pay','','Paiements réguliers','Abonnements, plusieurs fois, annuels',eur(R(fsSubs().reduce((a,x)=>a+N(x.v),0)))+'/mois'))
+fsLabel('Aide')+fsCard('<button class="fsrow" data-act="finSetup"><span class="grow"><b>Refaire la configuration</b><small>Revenus, épargne, charges : pas à pas</small></span><i aria-hidden="true">›</i></button>')}
/* fiche : rien n'est modifié avant « Enregistrer » */
function fsItem(){const id=ui.fe,B=D.budget,sc=ui.fs;if(sc==='acc')return{kind:'acc',x:accs().includes(id)?id:null};if(sc==='cat')return{kind:'cat',x:B.cats.find(c=>c.id===id)};
const sub=B.subs.find(s=>s.id===id),plan=B.plans.find(p=>p.id===id);return sub?{kind:'sub',x:sub}:plan?{kind:plan.annual?'annual':'plan',x:plan}:{kind:ui.fp||'sub',x:null}}
function fsForm(){const{kind,x}=fsItem(),isNew=ui.fe==='new';if(!isNew&&!x){ui.fe='';return budgetSettings()}
const field=(label,h,cls='')=>`<label class="fsfield ${cls}"><span>${label}</span>${h}</label>`;
const input=(name,v,attr='')=>`<input name="${name}" id="fs-${name}" value="${E(v??'')}" ${attr}>`,money=(name,v,attr='')=>input(name,v,'type="number" step="0.01" min="0" inputmode="decimal" placeholder="0 €" '+attr);
const pick=(name,list,cur)=>`<select name="${name}" id="fs-${name}">${list.map(o=>{const[v,t]=Array.isArray(o)?o:[o,o];return`<option value="${E(v)}" ${String(v)===String(cur??'')?'selected':''}>${E(t)}</option>`}).join('')}</select>`;
const day=(name,v)=>`<select name="${name}" id="fs-${name}">${dayOpts(v)}</select>`;
let title,body;
if(kind==='acc'){title=x||'Nouveau compte';body=field('Nom',input('t',x||'','required'))+field('Type',pick('type',ACCTYPES,x?accInfo(x).type:'Courant'))+field('Solde actuel',money('bal',x?accTotal(x):''))}
else if(kind==='cat'){title=x?x.name:'Nouvelle catégorie';body=field('Nom',input('t',x?.name,'required'))+field('Catégorie',pick('type',TYPEOPTS,x?.type||'Besoins'))+field('Compte',pick('a',accs(),x?.a||accs()[0]))+field('Prélevé le (charges)',day('day',x?.day),'fsday')}
else if(kind==='sub'){title=x?x.t:'Nouvel abonnement';body=field('Nom',input('t',x?.t,'required'))+field('Montant par mois',money('v',x?.v,'required'))+field('Prélevé le',day('day',x?.day))+field('Compte',pick('a',accs(),x?subAcc(x):accs()[0]))+field('Catégorie',pick('type',TYPEOPTS,x?.type||'Loisir'))}
else if(kind==='plan'){title=x?x.t:'Nouveau paiement';body=field('Nom',input('t',x?.t,'required'))+field('Montant total',money('total',x?.total,'required'))+field('Nombre de fois',input('n',x?.n||'','type="number" min="2" max="60" inputmode="numeric" required'))+field('1ʳᵉ échéance',input('first',x?onDay(x.start,x.day||1):TODAY(),'type="date" required'))+field('Compte',pick('a',accs(),x?.a||accs()[0]))+field('Catégorie',pick('type',TYPEOPTS.filter(o=>o[0]!=='Épargne'),x?.type||'Loisir'))}
else{title=x?x.t:'Nouvelle dépense annuelle';body=field('Nom',input('t',x?.t,'required'))+field('Total par an',money('total',x?.total,'required'))+field('À payer le',input('due',x?.due||TODAY(),'type="date" required'))+field('Compte',pick('a',accs(),x?.a||accs()[0]))}
const back=ui.fs==='acc'?'Mes comptes':ui.fs==='cat'?'Mes catégories':'Paiements réguliers',canDel=!isNew&&(kind!=='acc'||accs().length>1);
const ask={acc:'Ses catégories et paiements passeront sur un autre compte.',cat:'Elle sera retirée de ce mois et des suivants. Les mois passés restent.',sub:'Il sera retiré de ce mois et des suivants.',plan:'Il sera retiré de ce mois et des suivants.',annual:'Elle sera retirée de ce mois et des suivants.'}[kind];
return fsHead(back,ui.fs,E(title))+`<form class="fsform wide ${kind==='cat'?'fscatform':''}" data-fsform>${body}<button class="go full-btn">${isNew?'Ajouter':'Enregistrer'}</button></form>`
+(canDel?`<div class="fsdel wide">${ui.delp==='fs'?`<p>${ask}</p><div class="row"><button class="red" data-act="fsDel">Oui, supprimer</button><button data-ui="delp" data-v="">Annuler</button></div>`:`<button class="fsdelbtn" data-ui="delp" data-v="fs">Supprimer ${FSDEL[kind]}</button>`}</div>`:'')}
const fsReset=()=>{ui.fs=ui.fe=ui.delp=''};
ACT.fsGo=d=>{ui.fs=d.v;ui.fe=d.id||'';ui.delp='';scrollTo(0,0)};
const accLinks=()=>{const B=D.budget;return[...B.cats,...B.plans,...B.subs.filter(s=>s.a),...(B.spends||[])]};
function removeCat(c){const B=D.budget,n=TODAY().slice(0,7);if(c.type==='Épargne'&&c.p)(B.cfg.potNames??={})[c.p]=c.name;c.archived=true;delete B.cfg.defaults?.[c.id];for(const k of bKeys().filter(k=>k>=n))delete B.months[k].amt?.[c.id]}
ACT.fsDel=()=>{const{kind,x}=fsItem(),B=D.budget;if(!x)return;
if(kind==='acc'){if(accs().length<2)return;const a=accs().filter(n=>n!==x),links=accLinks();B.cfg.accounts=a;delete B.cfg.acc?.[x];for(const y of links)if(y.a===x)y.a=a[0]}
else if(kind==='cat')removeCat(x);
else if(kind==='sub')x.to=TODAY().slice(0,7);
else{const m=TODAY().slice(0,7);x.to=m;if(x.start>=m)B.plans.splice(B.plans.indexOf(x),1)}
ui.fe=ui.delp='';save('budget');toast('Supprimé');scrollTo(0,0)};
document.addEventListener('submit',e=>{const f=e.target;if(f.dataset.fsform===undefined)return;e.preventDefault();const{kind,x}=fsItem(),B=D.budget,o=Object.fromEntries(new FormData(f)),t=o.t.trim();if(!t)return;
if(kind==='acc'){let list=[...accs()];if(t!==x&&list.includes(t)){toast('Ce compte existe déjà');return}
const info={...(x?accInfo(x):{free:''}),type:o.type},shown=x?String(accTotal(x)):'';
if(x&&t!==x){for(const y of accLinks())if(y.a===x)y.a=t;delete B.cfg.acc?.[x];list[list.indexOf(x)]=t}else if(!x)list.push(t);
B.cfg.accounts=list;(B.cfg.acc??={})[t]=info;if(o.bal!==shown)info.free=o.bal===''?'':Math.max(0,R(N(o.bal)-accSum(t)))}
else if(kind==='cat'){let c=x;if(!c){c={id:uid()+B.cats.length,name:t,type:o.type,a:o.a,p:''};B.cats.push(c)}Object.assign(c,{name:t,type:o.type,a:o.a,day:o.type==='Charges'?N(o.day)||'':''});if(c.type==='Épargne'&&!c.p)c.p=potFor(t)}
else if(kind==='sub'){ensureSubs();B.cats.find(c=>c.subs).archived=false;const v={t,v:N(o.v),day:N(o.day)||'',a:o.a,type:o.type};if(x)Object.assign(x,v);else B.subs.push({id:uid(),...v})}
else if(kind==='plan'){const v={t,total:N(o.total),n:Math.max(2,Math.round(N(o.n))),start:o.first.slice(0,7),day:N(o.first.slice(8)),a:o.a,type:o.type};if(x)Object.assign(x,v);else B.plans.push({id:uid(),...v})}
else{const start=x?x.start:TODAY().slice(0,7);let due=o.due;if(!x||due!==x.due)while(due.slice(0,7)<start)due=(+due.slice(0,4)+1)+due.slice(4);
const v={t,total:N(o.total),a:o.a,...(!x||due!==x.due?{due,n:Math.max(1,mDiff(start,due.slice(0,7))+1)}:{})};if(x)Object.assign(x,v);else B.plans.push({id:uid(),annual:true,start,type:'Charges',...v})}
ui.fe=ui.delp='';save('budget');document.activeElement?.blur();toast(x?'Enregistré ✓':'Ajouté ✓');render();scrollTo(0,0)});
addEventListener('hashchange',fsReset);
document.addEventListener('click',e=>{if(e.target.closest('[data-filter=fin]'))fsReset()},true);
function subsBody(){const B=D.budget;return B.subs.map((s,i)=>s.to?'':`<div class="li"><input class="grow" data-b="budget.subs.${i}.t" id="sub-${i}" value="${E(s.t)}" aria-label="Nom">${inp(`budget.subs.${i}.v`,'number',s.t)}${daySel(`budget.subs.${i}.day`,s.day,'Jour de prélèvement de '+s.t)}<button class="x" data-act="rmsub" data-i="${i}" aria-label="Supprimer">✕</button></div>`).join('')+'<form class="row" data-bf="subs"><input name="t" id="bs-t" class="grow" placeholder="Abonnement" required><input type="number" step="0.01" inputmode="decimal" name="v" placeholder="€" aria-label="Montant" required><select name="day" aria-label="Jour de prélèvement">'+dayOpts('')+'</select><button class="go">Ajouter</button></form>'}
function annualBudget(){const keys=bKeys();if(!keys.length)return'';const now=TODAY().slice(0,7),ks=keys.slice(-6),v=ks.map(k=>calc(k).saved),hi=Math.max(...v,1),num=x=>Math.round(x).toLocaleString('fr-FR')+' €',tot=k=>R(Object.values(calc(k).now).reduce((a,b)=>a+b,0));
return card('Versé chaque mois',`<div class="cols">${ks.map((k,i)=>`<div class="${k===now?'cnow':k>now?'cfut':''}"><b>${num(v[i])}</b><i style="height:${Math.max(4,Math.round(v[i]/hi*90))}px"></i><span>${mName(k,{month:'short'})}</span></div>`).join('')}</div><p class="muted center">Mois en cours en foncé, mois planifiés en citron</p>`,'wide')
+card('Évolution de l’épargne totale',chart(keys.map(tot),keys.map(k=>mName(k,{month:'short'})),' €'),'wide')
+`<div class="wide fslabel"><span>Vue annuelle 2027</span></div>`+fsCard(M27.filter(k=>D.budget.months[k]).map(k=>{const c=calc(k);return`<button class="fsrow" data-act="savMonth" data-v="${k}"><span class="grow"><b class="fmonth">${mName(k,{month:'long'})}</b><small>Entrées ${num(c.inc)} · Dépenses ${num(c.out)} · Reste ${num(R(c.inc-c.out))}</small></span><strong>${num(c.saved)}</strong><i aria-hidden="true">›</i></button>`}).join('')||'<p class="muted">Aucun mois de 2027 pour le moment.</p>')}
ACT.savMonth=d=>{ui.filter.fin='Mois';ACT.openMonth(d)};
function savHero(){const y=M27.filter(k=>D.budget.months[k]),saved=R(y.reduce((a,k)=>a+calc(k).saved,0)),goal=yearGoal();
return`<section class="fhero wide"><div class="fk">Objectif d’épargne 2027</div><div class="fbig">${eur(saved)}</div>${bar(Math.min(100,pct(saved,goal)))}<p>versés sur ${eur(goal)} · atteint à ${pct(saved,goal)} %</p><small>L’objectif annuel : tes postes d’épargne × 12.</small></section>`}
const dueOpts=p=>{const a=[...Array(37)].map((_,i)=>addM(TODAY().slice(0,7),i)),d=dueOf(p);if(!a.includes(d))a.unshift(d);return a.map(k=>[k,mName(k,{month:'short',year:'numeric'})])};
function savingsGoals(){if(ensurePots())save('budget');const B=D.budget,k=curBudget(),c=k&&calc(k),bal=p=>N(c?c.now[p]:B.start[p]);
const cats=saveCats(),pots=cats.map(x=>x.p);for(const p of pots)(B.cfg.due??={})[p]??='2027-12';const orphans=potKeys().filter(p=>!pots.includes(p)&&Math.abs(bal(p))>0);
const field=(l,h)=>`<label class="pfield"><span>${l}</span>${h}</label>`,money=(attr,v,id)=>`<input type="number" step="0.01" min="0" inputmode="decimal" id="${id}" ${attr} value="${E(v)}" placeholder="0 €">`;
const goalCard=(p,cat)=>{const v=bal(p),g=N(B.cfg.goals[p]),name=cat?cat.name:potName(p),id='sv'+p,own=cat&&B.cfg.own?.[cat.id],adv=cat&&k?advice(cat,B.months[TODAY().slice(0,7)]?TODAY().slice(0,7):fromNow()[0]):null,m=cat?(adv!==null&&!own?adv:monthly(cat)):0;
if(ui.ed!==id)return`<button class="pcard epargne" data-ui="ed" data-v="${id}" aria-label="Modifier ${E(name)}">${envIc(name,'Épargne')}<span class="pname">${E(name)}</span><span class="val">${eur(v)}</span><span class="pnote">${cat?`${adv!==null&&!own?'conseillé ':''}${eur(m)} par mois · ${E(cat.a)}`:'Aucun versement prévu'}</span>${g?`${bar(Math.min(100,pct(v,g)))}<span class="pnote">sur ${eur(g)} · atteint à ${pct(v,g)} %</span>`:''}</button>`;
return`<div class="pcard open epargne">${ui.delp===id?`<p>Arrêter les versements sur « ${E(name)} » ? L’argent déjà de côté reste compté.</p><div class="pactions"><button class="red" data-act="svRm" data-v="${cat.id}">Oui, arrêter</button><button data-ui="delp" data-v="">Annuler</button></div>`:`<div class="pgrid">${cat?field('Nom',`<input id="${fid('svn'+cat.id)}" data-b="budget.cats.${B.cats.indexOf(cat)}.name" value="${E(cat.name)}">`):''}${field('Montant actuellement dessus',money(`data-sv="start" data-p="${p}"`,v||'','sv-s-'+p))}${field('Objectif',money(`data-b="budget.cfg.goals.${p}"`,g||'','sv-g-'+p))}${cat&&g?field('Pour quand',sel(`budget.cfg.due.${p}`,dueOpts(p),'Échéance')):''}${cat?field('Versement par mois',money(`data-sv="month" data-id="${cat.id}"`,m||'','sv-m-'+p)):''}${cat?field('Compte',sel(`budget.cats.${B.cats.indexOf(cat)}.a`,accs(),'Compte')):''}</div>${adv!==null?`<div class="fhint advice"><p>${adv?`Conseillé : <b>${eur(adv)}</b> par mois jusqu’en ${mName(dueOf(p),{month:'long',year:'numeric'})}.`:'Ton objectif est atteint.'}</p>${own||fromNow().some(x=>{const a=advice(cat,x);return a!==null&&a!==N(B.months[x].amt?.[cat.id])})?`<button type="button" data-act="goalFollow" data-v="${cat.id}">Suivre le conseil</button>`:''}</div>`:''}<div class="pactions">${cat?`<button class="red" data-ui="delp" data-v="${id}">Supprimer</button>`:'<span></span>'}<button class="go" data-ui="ed" data-v="">OK</button></div>`}</div>`};
const tots=accs().map(n=>[n,R(accSum(n)+Math.max(0,N(accInfo(n).free)))]),all=tots.reduce((a,x)=>a+x[1],0),shares=all>0?`<div class="stack">${tots.map(([,v],i)=>`<i style="width:${v/all*100}%;background:${['#3d4420','#a3a78c','#d8ec76','#f0c9a0'][i%4]}"></i>`).join('')}</div><p class="muted">${tots.map(([n,v])=>E(n)+' : '+pct(v,all)+' %').join(' · ')}</p>`:'';
const accounts=accs().map(n=>{const info=accInfo(n),mine=cats.filter(x=>x.a===n),free=N(info.free);if(!mine.length&&!free)return'';
return`<div class="li"><span class="grow">${E(n)}<br><span class="muted">${info.type}${free>0?` · ${eur(free)} à répartir sur tes objectifs`:''}</span></span><b>${eur(R(accSum(n)+free))}</b></div>`}).join('');
return savHero()+`<div class="wide fslabel"><span>Mes objectifs</span><b>${eur(R([...pots,...orphans].reduce((a,p)=>a+bal(p),0)))}</b></div><div class="pcards goalrows wide">${cats.map(x=>goalCard(x.p,x)).join('')}${orphans.map(p=>goalCard(p)).join('')}<details data-k="add-goal" class="fadd"><summary>+ Ajouter un objectif</summary><form data-goalform><input name="t" id="gl-t" placeholder="Secours, voyage…" aria-label="Nom" required><input name="start" type="number" step="0.01" min="0" inputmode="decimal" placeholder="Déjà de côté €" aria-label="Déjà de côté"><input name="v" type="number" step="0.01" min="0" inputmode="decimal" placeholder="Par mois €" aria-label="Versement par mois"><select name="a" aria-label="Compte">${accs().map(n=>`<option ${n===saveAcc()?'selected':''}>${E(n)}</option>`).join('')}</select><button class="go">Ajouter</button></form></details></div>`
+(accounts?card('Sur mes comptes',accounts+shares,'wide'):'')
+(D.journal.projects.length?card('Projets d’épargne',D.journal.projects.map((x,i)=>`<div class="li">${inp(`journal.projects.${i}.t`,'text','Projet','grow plain')}${inp(`journal.projects.${i}.saved`,'number','Épargné')}<span class="muted">/</span>${inp(`journal.projects.${i}.goal`,'number','Objectif')}${del('journal.projects',x.id)}</div>`).join(''),'wide'):'')}
ACT.svRm=d=>{ui.ed=ui.delp='';const B=D.budget,c=B.cats.find(x=>x.id===d.v),n=TODAY().slice(0,7);(B.cfg.potNames??={})[c.p]=c.name;c.archived=true;delete B.cfg.defaults?.[c.id];for(const k of bKeys().filter(k=>k>=n))delete B.months[k].amt[c.id];save('budget');toast('Versements arrêtés')};
document.addEventListener('change',e=>{const t=e.target,a=t.dataset?.sv;if(!a)return;const v=Math.max(0,N(t.value));if(a==='start')setBal(t.dataset.p,v);else setMonthly(D.budget.cats.find(x=>x.id===t.dataset.id),v);save('budget');later()});
document.addEventListener('submit',e=>{const f=e.target;if(f.dataset.goalform===undefined)return;e.preventDefault();const o=Object.fromEntries(new FormData(f)),name=o.t.trim();if(!name)return;if(saveCats().some(c=>c.name.toLowerCase()===name.toLowerCase())){toast('Cet objectif existe déjà');return}
const c=newCat(name,'Épargne');c.a=o.a;setMonthly(c,N(o.v));if(o.start)setBal(c.p,N(o.start));ui.open.delete('add-goal');save('budget');document.activeElement?.blur();render()});
ACT.newMonth=()=>{newMonth()};
ACT.copyPrev=()=>{const B=D.budget,M=B.months[ui.bm],prev=bKeys().filter(x=>x<ui.bm).at(-1),src=B.months[prev];if(!src)return;M.inc=src.inc.filter(l=>!l.p).map(l=>({...l})).concat(M.inc.filter(l=>l.p));M.amt={...src.amt};for(const c of B.cats)if(c.once||c.archived)delete M.amt[c.id];save('budget');toast('Montants de '+mName(prev)+' copiés')};
ACT.rmMonth=()=>{ui.mopen=false;const B=D.budget,k=ui.bm;if(k===bKeys()[0])B.start=calc(k).now;/* premier mois : on garde les soldes */
delete B.months[k];ui.bm=ui.ov=ui.delm='';save('budget')};
ACT.rminc=d=>{D.budget.months[ui.bm].inc.splice(+d.i,1);save('budget')};
ACT.rmsub=d=>{D.budget.subs[+d.i].to=TODAY().slice(0,7);save('budget')};
ACT.rmpost=d=>{ui.ed='';const B=D.budget,k=ui.bm,later=bKeys().filter(x=>x>=k),M=B.months[k];ui.delp='';
if(d.k==='sub')B.subs.find(x=>x.id===d.v).to=k;
else if(d.k==='plan'){const p=B.plans.find(x=>x.id===d.v);p.to=k;if(p.start>=k)B.plans.splice(B.plans.indexOf(p),1)}
else if(d.k==='cat'){const c=B.cats.find(x=>x.id===d.v);c.archived=true;delete B.cfg.defaults?.[c.id];for(const x of later)delete B.months[x].amt[c.id]}
else{const i=M.inc.findIndex((l,j)=>(l.id||'inc'+j)===d.v),l=M.inc[i];if(l.p)M.inc.splice(i,1);else{for(const x of later)B.months[x].inc=B.months[x].inc.filter(y=>y.p||y.t!==l.t);if(B.cfg.incomes)B.cfg.incomes=B.cfg.incomes.filter(y=>y.t!==l.t)}}
save('budget');toast('Retiré')};
document.addEventListener('submit',e=>{const f=e.target,k=f.dataset.bf;if(!k)return;e.preventDefault();const o=Object.fromEntries(new FormData(f)),B=D.budget;
if(k==='line'){const c=newCat(o.t,o.type);B.months[ui.bm].amt[c.id]=(B.cfg.defaults??={})[c.id]=N(o.v);ui.open.delete('add-post');ui.open.delete('add');save('budget');render();return}
const here=ui.filter.fin==='Mois'&&ui.mopen&&!ui.fz;for(const x of['add','inc','add-sub','plan','annual'])ui.open.delete(x);
if(k==='annual'){const at=here?ui.bm:TODAY().slice(0,7);let due=o.due;while(due.slice(0,7)<at)due=(+due.slice(0,4)+1)+due.slice(4);B.plans.push({id:uid(),annual:true,t:o.t,total:N(o.total),start:at,due,n:mDiff(at,due.slice(0,7))+1,type:'Charges',a:accs()[0]});save('budget');render();return}
if(k==='subs'){ensureSubs();B.subs.push({id:uid(),t:o.t,v:N(o.v),day:N(o.day)||'',type:o.type||'Loisir',...(here?{from:ui.bm}:{})})}
else if(k==='inc'){const l={t:o.t,v:N(o.v)};if(o.p)l.p=o.p;B.months[ui.bm].inc.push(l)}
else if(k==='cat')B.cats.push({id:uid(),name:o.name,type:o.type,a:o.a,p:o.type==='Épargne'?potFor(o.name):''});
else if(k==='plan')B.plans.push({id:uid(),t:o.t,total:N(o.total),n:Math.max(2,Math.round(N(o.n))),start:o.first.slice(0,7),day:N(o.first.slice(8)),type:o.type,a:o.a});
else if(k==='acc'&&!accs().includes(o.t.trim()))B.cfg.accounts=[...accs(),o.t.trim()];
save('budget');render()});

document.addEventListener('click',e=>{if(e.target.closest('[data-filter=fin]')){ui.mopen=false;ui.post=ui.mt=''}},true);
document.addEventListener('change',e=>{const id=e.target.dataset?.sm,M=D.budget.months[ui.bm];if(!id||!M)return;const v=e.target.value,x=D.budget.subs.find(s=>s.id===id);if(v===''||N(v)===N(x.v))delete M.amt[id];else M.amt[id]=Math.max(0,N(v));save('budget');later()});
addEventListener('hashchange',()=>ui.post='');
/* dépenses du quotidien, saisies au fil de l'eau ; charges, abonnements et paiements sont comptés d'après le budget */
const spends=()=>D.budget.spends||[];
const spendsIn=(from,to)=>spends().filter(x=>x.d>=from&&x.d<=to).sort((a,b)=>b.d.localeCompare(a.d));
const monthSpends=k=>spendsIn(k+'-01',k+'-31');
const sumV=a=>R(a.reduce((s,x)=>s+N(x.v),0));
const isDaily=c=>c.type==='Besoins'||c.type==='Loisir';
const dailyCats=()=>D.budget.cats.filter(c=>isDaily(c)&&!c.subs&&!c.archived);
const catName=id=>D.budget.cats.find(c=>c.id===id)?.name||'Autre';
const byKey=(list,key)=>Object.entries(list.reduce((o,x)=>{o[x[key]]=R((o[x[key]]||0)+N(x.v));return o},{})).sort((a,b)=>b[1]-a[1]);
function spendState(k){const c=D.budget.months[k]?calc(k):null,list=monthSpends(k),daily=c?c.lines.filter(l=>!l.sub&&!l.plan&&isDaily(l)):[],budget=sumV(daily),spent=sumV(list);
return{list,daily,budget,spent,rest:R(budget-spent),fixed:c?sumV(c.lines.filter(l=>l.type!=='Épargne'&&!daily.includes(l))):0}}
const spendRow=x=>{const i=spends().indexOf(x),p=`budget.spends.${i}`;
if(ui.sp!==x.id)return`<button class="sprow" data-ui="sp" data-v="${x.id}" aria-label="Modifier ${E(x.t)}"><span class="grow"><b>${E(x.t)}</b><small>${fdate(x.d)} · ${E(catName(x.cat))} · ${E(x.a)}</small></span><span>${eur(x.v)}</span></button>`;
return`<div class="spedit">${inp(p+'.t','text','Libellé')}${inp(p+'.v','number','Montant')}${sel(p+'.cat',[...dailyCats().map(c=>[c.id,c.name]),['','Autre']],'Catégorie')}${sel(p+'.a',accs(),'Compte')}${inp(p+'.d','date','Date')}<div class="row between"><button class="red" data-del="budget.spends" data-i="${x.id}">Supprimer</button><button class="go" data-ui="sp" data-v="">OK</button></div></div>`};
const spendAdd='<button class="go full-btn" data-act="addSpend">+ Dépense</button>';
ACT.addSpend=d=>{ui.qcat=d?.v||'';ui.quick=true;ui.qk='spend';ui.more=false};
