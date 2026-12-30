const POTKEYS=['p','v','c'],CATS=['Charges','Besoins','Loisir','Épargne'];
const accs=()=>D.budget.cfg.accounts||['Compte 1','Compte 2'];
const potName=p=>D.budget.cfg.potNames?.[p]||{p:'Précaution',v:'Voyage',c:'Cadeaux'}[p];
const potOpts=()=>[['','Aucune enveloppe'],...POTKEYS.map(p=>[p,potName(p)])];
SEED.budget=()=>({cfg:{base:0,ret:0,ticket:9,goals:{p:0,v:0,c:0}},start:{p:0,v:0,c:0},subs:[],cats:[],plans:[],months:{}});
/* ancien format (lignes recopiées chaque mois) -> catégories fixes + montants par mois */
function migrate(){const B=D.budget;let changed=false;B.cats??=[];B.plans??=[];
for(const k of Object.keys(B.months).sort()){const M=B.months[k];if(!M.out){M.amt??={};M.ok??={};continue}changed=true;M.amt={};M.ok={};const seen={};
for(const l of M.out){const n=(seen[l.t]=(seen[l.t]||0)+1),name=n>1?`${l.t} (${n})`:l.t;let c=B.cats.find(x=>x.name===name);if(!c){c={id:uid()+B.cats.length,name};B.cats.push(c)}
Object.assign(c,{type:l.c,a:l.a,p:l.p||'',subs:!!l.subs});if(!l.subs)M.amt[c.id]=N(l.v);if(l.ok)M.ok[c.id]=true}delete M.out}
if(B.cfg.byDays===undefined){const by=N(B.cfg.base)>0&&Object.values(B.months).some(M=>N(M.days)>0);
if(!by&&N(B.cfg.base)>0&&!B.cfg.incomes?.length)B.cfg.incomes=[{t:'Salaire',v:N(B.cfg.base)}];B.cfg.byDays=by;changed=true}
return changed}
const planMonths=p=>[...Array(Math.max(1,N(p.n)))].map((_,i)=>addM(p.start,i));
/* mensualités au centime : la dernière absorbe l'arrondi */
const planPart=(p,i)=>{const n=Math.max(1,N(p.n)),base=Math.floor(N(p.total)*100/n)/100;return i===n-1?R(N(p.total)-base*(n-1)):base};
function lines(k){const B=D.budget,M=B.months[k],subs=R(B.subs.reduce((a,s)=>a+N(s.v),0));
const fixed=B.cats.filter(c=>c.subs?!c.archived:(!c.archived||N(M.amt?.[c.id]))).map(c=>({id:c.id,t:c.name,type:c.type,a:c.a,p:c.type==='Épargne'?c.p:'',v:c.subs?subs:N(M.amt?.[c.id])}));
const split=B.plans.map(p=>{const i=planMonths(p).indexOf(k);return i<0?null:{id:p.id,t:p.t,type:p.type,a:p.a,p:'',v:planPart(p,i),rank:`${i+1}/${p.n}`}}).filter(Boolean);
return[...fixed,...split]}
function calc(key){const B=D.budget,subs=R(B.subs.reduce((a,s)=>a+N(s.v),0));let open={...B.start};
for(const k of Object.keys(B.months).sort()){const M=B.months[k],d=N(M.days),by=B.cfg.byDays,sal=!by||M.days===''?0:R(B.cfg.base-d*B.cfg.ticket/2),tr=by?R(d*B.cfg.ticket):0,ls=lines(k);
const inc=R(sal+M.inc.reduce((a,l)=>a+N(l.v),0)),out=R(ls.reduce((a,l)=>a+l.v,0)),close={},now={};
for(const p of POTKEYS){close[p]=R(open[p]+ls.filter(l=>l.p===p).reduce((a,l)=>a+l.v,0)-M.inc.filter(l=>l.p===p).reduce((a,l)=>a+N(l.v),0));const r=M.real[p];now[p]=r===''||r==null?close[p]:N(r)}
const saved=R(ls.filter(l=>l.type==='Épargne').reduce((a,l)=>a+l.v,0));
if(k===key)return{M,sal,tr,inc,out,open,close,now,lines:ls,subs,saved};open=now}}
const bKeys=()=>Object.keys(D.budget.months).sort();
const curBudget=()=>{const k=bKeys(),n=TODAY().slice(0,7);return k.filter(x=>x<=n).at(-1)||k[0]};
const savingsNow=()=>{const k=curBudget();return k?R(Object.values(calc(k).now).reduce((a,b)=>a+b,0)):0};
/* comble d'abord un mois supprimé au milieu, sinon ajoute le suivant */
const newMonth=()=>{const B=D.budget,keys=bKeys();let k=keys[0]||TODAY().slice(0,7);while(B.months[k])k=addM(k,1);const src=B.months[keys.filter(x=>x<k).at(-1)];
if(!B.cats.length)B.cats.push({id:uid(),name:'Abonnements',type:'Loisir',a:accs()[0],p:'',subs:true});
ui.mopen=true;ui.filter.fin='Mois';B.months[k]={days:'',inc:src?src.inc.filter(l=>!l.p).map(l=>({...l})):(B.cfg.incomes||[]).map((l,i)=>({id:uid()+i,t:l.t,v:l.v})),amt:src?{...src.amt}:{...B.cfg.defaults},ok:{},real:{}};ui.bm=k;save('budget')};
const opts=a=>a.map(o=>{const[v,t]=Array.isArray(o)?o:[o,o];return`<option value="${E(v)}">${E(t)}</option>`}).join('');
/* répartition 70 / 15 / 15 : les charges d'abord ; si elles dépassent 70 %, on prend sur les loisirs puis l'épargne */
const POOLS=[['Besoins','Charges et besoins',70],['Loisir','Loisirs',15],['Épargne','Épargne',15]];
function split(total,charges,fixed={}){const need=R(charges+(fixed.Besoins||0));let over=Math.max(0,need-total*.7);
const besoins=Math.max(0,total*.7-need);let loisir=total*.15-(fixed.Loisir||0)-over;over=Math.max(0,-loisir);loisir=Math.max(0,loisir);
return{Besoins:Math.floor(besoins),Loisir:Math.floor(loisir),'Épargne':Math.floor(Math.max(0,total*.15-over))}}
function suggestion(k){const c=calc(k),auto=new Set(D.budget.cats.filter(x=>!x.subs).map(x=>x.id));
const charges=R(c.lines.filter(l=>l.type==='Charges').reduce((a,l)=>a+l.v,0)),fixed={};for(const l of c.lines)if(!auto.has(l.id)&&l.type!=='Charges')fixed[l.type]=R((fixed[l.type]||0)+l.v);
return{total:c.inc,charges,fixed,pools:split(c.inc,charges,fixed)}}
const DEFCAT={Besoins:'Courses',Loisir:'Loisirs','Épargne':'Épargne'};
const newCat=(name,type)=>{const c={id:uid()+D.budget.cats.length,name,type,a:accs()[0],p:''};D.budget.cats.push(c);return c};
ACT.suggest=()=>{const k=ui.bm,M=D.budget.months[k],s=suggestion(k);
for(const[type]of POOLS){let cats=D.budget.cats.filter(c=>c.type===type&&!c.archived&&!c.subs);if(!cats.length){if(!s.pools[type])continue;cats=[newCat(DEFCAT[type],type)]}
const before=cats.reduce((a,c)=>a+N(M.amt[c.id]),0);let left=s.pools[type];
cats.forEach((c,i)=>{const v=i===cats.length-1?left:Math.floor(before?s.pools[type]*N(M.amt[c.id])/before:s.pools[type]/cats.length);M.amt[c.id]=v;left-=v})}
save('budget');toast('Répartition appliquée')};
ACT.openMonth=d=>{ui.bm=d.v;ui.mopen=true;scrollTo(0,0)};
ACT.allMonths=()=>{ui.mopen=false;scrollTo(0,0)};
ACT.addInc=d=>{D.budget.months[ui.bm].inc.push({id:uid(),t:d.v,v:''});save('budget')};
const HOWTO='<ol class="steps3"><li><b>Tes revenus</b><span>Salaire, aides, autres rentrées.</span></li><li><b>Tes charges</b><span>Loyer, électricité, abonnements.</span></li><li><b>Ta répartition</b><span>ME te la propose, tu ajustes.</span></li></ol>';
const firstMonth=title=>card(title,HOWTO+'<button class="go full-btn" data-act="newMonth">Créer mon premier mois</button>','wide');
function monthList(){const keys=bKeys(),now=TODAY().slice(0,7);if(!keys.length)return firstMonth('Ton budget en trois étapes');
return`<div class="months wide">${[...keys].reverse().map(k=>{const c=calc(k),rest=R(c.inc-c.out);return`<button class="monthcard ${k===now?'now':''}" data-act="openMonth" data-v="${k}"><span class="kicker">${k===now?'Ce mois-ci':k.slice(0,4)}</span><b>${mName(k,{month:'long'})}</b><span class="val">${eur(rest)}</span><span class="muted">${rest<0?'manquants':'à répartir'}</span><span class="row between"><small>Revenus</small><small>${eur(c.inc)}</small></span><span class="row between"><small>Épargne</small><small>${eur(c.saved)}</small></span></button>`}).join('')}<button class="monthcard add" data-act="newMonth"><span class="val">+</span><span>Nouveau mois</span></button></div>`}
function monthlyBudget(){const B=D.budget,keys=bKeys();if(!ui.mopen||!B.months[ui.bm])return monthList();
const c=calc(ui.bm),M=c.M,m=`budget.months.${ui.bm}`,rest=R(c.inc-c.out),s=suggestion(ui.bm),sum=f=>R(c.lines.filter(f).reduce((a,l)=>a+l.v,0));
const line=l=>{const i=B.cats.findIndex(x=>x.id===l.id),cat=B.cats[i],edit=cat&&!cat.subs;
return`<div class="li"><span class="grow">${E(l.t)}${edit?'':`<br><span class="muted">${cat?'total de tes abonnements':'paiement '+l.rank}</span>`}</span>${edit?inp(`${m}.amt.${l.id}`,'number','Montant '+l.t,'money','0 €'):`<span class="money">${eur(l.v)}</span>`}</div>`};
const step=(n,title,body)=>card(`<i class="num">${n}</i>${title}`,body,'wide');
const quick=['Salaire','Titres-restaurant','Aides','Autre revenu'].filter(t=>!(B.cfg.byDays&&t==='Salaire')&&!M.inc.some(l=>l.t===t));
const charges=c.lines.filter(l=>l.type==='Charges');
return`<div class="wide row between"><button class="ghost" data-act="allMonths">‹ Tous les mois</button><h2>${mName(ui.bm)}</h2></div>`
+step(1,'Tes revenus',(B.cfg.byDays?`<div class="li"><span class="grow">Jours travaillés<br><span class="muted">salaire calculé : ${M.days===''?'—':eur(c.sal)}</span></span>${inp(m+'.days','number','Jours travaillés','money','0')}</div>`:'')
+M.inc.map((l,i)=>`<div class="li"><span class="grow">${E(l.t)}${l.p?`<br><span class="muted">retiré de ${E(potName(l.p))}</span>`:''}</span>${inp(`${m}.inc.${i}.v`,'number',l.t,'money','0 €')}<button class="x" data-act="rminc" data-i="${i}" aria-label="Supprimer">✕</button></div>`).join('')
+(quick.length?`<div class="row">${quick.map(t=>`<button class="chip" data-act="addInc" data-v="${t}">+ ${t}</button>`).join('')}</div>`:'')
+`<details data-k="inc"><summary>+ Autre entrée ou retrait d’épargne</summary><form class="row" data-bf="inc"><input name="t" id="bi-t" class="grow" placeholder="Nom" required><input type="number" step="0.01" inputmode="decimal" name="v" placeholder="€" aria-label="Montant" required><select name="p" aria-label="Origine"><option value="">Revenu</option>${opts(POTKEYS.map(p=>[p,'Retrait '+potName(p)]))}</select><button class="go">Ajouter</button></form></details>`
+`<div class="total"><span>Total des revenus</span><b>${eur(c.inc)}</b></div>`)
+step(2,'Tes charges',(charges.map(line).join('')||empty('Ajoute tes dépenses obligatoires : loyer, énergie, assurances…'))
+`<details data-k="charge"><summary>+ Ajouter une charge</summary><form class="row" data-bf="charge"><input name="t" id="ch-t" class="grow" placeholder="Loyer, assurance…" required><input type="number" step="0.01" inputmode="decimal" min="0" name="v" placeholder="€" aria-label="Montant" required><button class="go">Ajouter</button></form></details>`
+`<div class="total"><span>Total des charges</span><b>${eur(s.charges)}</b></div>`)
+step(3,'Ta répartition',`<div class="sugg"><p class="muted">Suggestion 70 / 15 / 15, tes charges d’abord.</p>${POOLS.map(([type,label,p])=>`<div class="row between"><span>${label} <span class="muted">${p} %</span></span><b>${eur(type==='Besoins'?R(s.charges+(s.fixed.Besoins||0)+s.pools.Besoins):R((s.fixed[type]||0)+s.pools[type]))}</b></div>`).join('')}${s.charges>s.total*.7?'<p class="muted">Tes charges dépassent 70 % : la différence est prise sur les loisirs, puis l’épargne.</p>':''}<button class="go full-btn" data-act="suggest" ${c.inc>0?'':'disabled'}>Appliquer la suggestion</button></div>`
+POOLS.map(([type,label])=>`<h3>${type==='Besoins'?'Besoins':label}</h3>${c.lines.filter(l=>l.type===type).map(line).join('')||empty('Aucune catégorie.')}`).join('')
+`<details data-k="newcat"><summary>+ Nouvelle catégorie</summary>${catForm()}</details>`
+`<div class="total ${rest<0?'neg':''}"><span>${rest<0?'Il manque':'Reste à répartir'}</span><b>${eur(Math.abs(rest))}</b></div>`)
+card('En fin de mois',`<details data-k="real"><summary>Noter mes soldes réels d’épargne</summary>${POTKEYS.map(p=>`<div class="li"><span class="grow">${E(potName(p))}<br><span class="muted">prévu ${eur(c.close[p])}</span></span>${inp(`${m}.real.${p}`,'number','Solde réel '+potName(p),'money',String(c.close[p]))}</div>`).join('')}</details><details data-k="vir"><summary>Cocher mes virements faits</summary>${c.lines.map(l=>`<label class="li">${chk(`${m}.ok.${l.id}`,'Virement fait '+l.t)}<span class="grow">${E(l.t)} <span class="muted">· ${E(l.a)}</span></span><span>${eur(l.v)}</span></label>`).join('')}${accs().map(a=>`<div class="total"><span>${E(a)}</span><b>${eur(sum(l=>l.a===a))}</b></div>`).join('')}</details>`,'wide')
+planCard()
+`<div class="wide center">${ui.delm===ui.bm?`<p>Supprimer ${mName(ui.bm)} ? Ses montants sont effacés et les soldes suivants recalculés.</p><div class="row"><button class="red" data-act="rmMonth">Oui, supprimer</button><button data-ui="delm" data-v="">Annuler</button></div>`:`<button class="red" data-ui="delm" data-v="${ui.bm}">Supprimer ce mois</button>`}</div>`}
const dayOpts=cur=>`<option value="">Date ?</option>`+[...Array(31)].map((_,i)=>`<option value="${i+1}" ${N(cur)===i+1?'selected':''}>le ${i+1}</option>`).join('');
const daySel=(p,cur,label)=>`<select id="${fid(p)}" data-b="${p}" aria-label="${E(label)}">${dayOpts(cur)}</select>`;
const catForm=()=>`<form class="row" data-bf="cat"><input name="name" id="bc-n" class="grow" placeholder="Nom de la catégorie" required><select name="type" aria-label="Type">${opts(CATS)}</select><select name="a" aria-label="Compte">${opts(accs())}</select><select name="p" aria-label="Enveloppe (épargne)">${opts(potOpts())}</select><button class="go">Ajouter</button></form>`;
function planCard(){const B=D.budget;
return card('Paiement en plusieurs fois',B.plans.map(p=>{const ms=planMonths(p);return`<div class="li"><span class="grow">${E(p.t)}<br><span class="muted">${eur(p.total)} en ${p.n} fois · ${eur(planPart(p,0))}/mois · ${mName(ms[0],{month:'short',year:'2-digit'})} → ${mName(ms.at(-1),{month:'short',year:'2-digit'})}</span></span>${daySel(`budget.plans.${B.plans.indexOf(p)}.day`,p.day,'Jour de prélèvement de '+p.t)}${del('budget.plans',p.id)}</div>`}).join('')
+`<details data-k="plan"><summary>+ Nouveau paiement</summary><form class="row" data-bf="plan"><input name="t" id="pl-t" class="grow" placeholder="Achat" required><input name="total" type="number" step="0.01" inputmode="decimal" min="0.01" placeholder="Total €" aria-label="Montant total" required><input name="n" type="number" min="2" max="60" inputmode="numeric" placeholder="Nb de fois" aria-label="Nombre de mensualités" required><label class="dated"><span>1ʳᵉ échéance</span><input type="date" name="first" value="${TODAY()}" required></label><select name="type" aria-label="Type">${opts(['Besoins','Charges','Loisir'])}</select><select name="a" aria-label="Compte">${opts(accs())}</select><button class="go">Ajouter</button></form></details>`,'wide')}
function budgetSettings(){const B=D.budget,row=(t,h)=>`<div class="li"><span class="grow">${t}</span>${h}</div>`;
return card('Salaire',`<label class="li">${chk('budget.cfg.byDays','Calculer mon salaire selon mes jours travaillés')}<span class="grow">Calculer mon salaire selon mes jours travaillés</span></label>`+(B.cfg.byDays?[['base','Salaire de base'],['ticket','Valeur d’un ticket resto']].map(([k,t])=>row(t,inp('budget.cfg.'+k,'number',t))).join('')+'<p class="muted">Salaire = base − (jours × ticket ÷ 2).</p>':'<p class="muted">Sinon, saisis ton salaire comme un revenu dans chaque mois.</p>'))
+card('Mes comptes',accs().map((a,i)=>`<div class="li"><input class="grow" data-acc="${i}" id="acc-${i}" value="${E(a)}" aria-label="Nom du compte">${accs().length>1?`<button class="x" data-act="rmacc" data-i="${i}" aria-label="Supprimer">✕</button>`:''}</div>`).join('')+'<form class="row" data-bf="acc"><input name="t" id="ba-t" class="grow" placeholder="Nouveau compte" required><button class="go">Ajouter</button></form>')
+card('Mes catégories de dépenses','<p class="muted">Les mêmes chaque mois. Seuls les montants changent.</p>'+B.cats.map((c,i)=>c.archived?'':`<div class="li"><input class="grow" data-b="budget.cats.${i}.name" id="${fid('cfgcat'+c.id)}" value="${E(c.name)}" aria-label="Nom">${sel(`budget.cats.${i}.type`,CATS,'Type')}${sel(`budget.cats.${i}.a`,accs(),'Compte')}${c.type==='Épargne'?sel(`budget.cats.${i}.p`,potOpts(),'Enveloppe'):''}<button class="x" data-act="rmcat" data-i="${i}" aria-label="Supprimer">✕</button></div>`).join('')+catForm()+'<p class="muted">Une catégorie supprimée reste visible dans les mois où elle avait un montant.</p>','wide')
+card('Enveloppes d’épargne',POTKEYS.map(p=>`<div class="li"><input class="grow" data-pot="${p}" id="pot-${p}" value="${E(potName(p))}" aria-label="Nom de l’enveloppe"><label class="row muted">Départ ${inp('budget.start.'+p,'number','Solde de départ')}</label><label class="row muted">Objectif ${inp('budget.cfg.goals.'+p,'number','Objectif')}</label></div>`).join(''),'wide')
+card('Abonnements',B.subs.map((s,i)=>`<div class="li"><input class="grow" data-b="budget.subs.${i}.t" id="sub-${i}" value="${E(s.t)}" aria-label="Nom">${inp(`budget.subs.${i}.v`,'number',s.t)}${daySel(`budget.subs.${i}.day`,s.day,'Jour de prélèvement de '+s.t)}<button class="x" data-act="rmsub" data-i="${i}" aria-label="Supprimer">✕</button></div>`).join('')+'<form class="row" data-bf="subs"><input name="t" id="bs-t" class="grow" placeholder="Abonnement" required><input type="number" step="0.01" inputmode="decimal" name="v" placeholder="€" aria-label="Montant" required><select name="day" aria-label="Jour de prélèvement">'+dayOpts('')+'</select><button class="go">Ajouter</button></form>')}
function annualBudget(){const keys=bKeys(),y=M27.filter(k=>D.budget.months[k]),saved=R(y.reduce((a,k)=>a+calc(k).saved,0)),goal=N(D.journal.annual);
const tot=k=>R(Object.values(calc(k).now).reduce((a,b)=>a+b,0));
return card('Objectif d’épargne 2027',`<div class="big">${eur(saved)}</div><div class="muted">versés sur les mois renseignés</div>${bar(pct(saved,goal))}<label class="row">Objectif annuel ${inp('journal.annual','number','Objectif annuel','', 'à définir')}</label>`,'dark')
+card('Évolution de l’épargne totale',chart(keys.map(tot),keys.map(k=>mName(k,{month:'short'})),' €'))
+card('Vue annuelle 2027',`<div class="scroll"><table><tr><th>Mois</th><th>Entrées</th><th>Dépenses</th><th>Reste</th><th>Épargné</th></tr>${M27.map(k=>{const c=D.budget.months[k]&&calc(k);return`<tr><td>${mName(k,{month:'long'})}</td>${c?`<td>${eur(c.inc)}</td><td>${eur(c.out)}</td><td>${eur(R(c.inc-c.out))}</td><td>${eur(c.saved)}</td>`:'<td>—</td><td>—</td><td>—</td><td>—</td>'}</tr>`}).join('')}</table></div>`,'wide')}
function savingsGoals(){const k=curBudget(),c=k&&calc(k),B=D.budget;return card('Objectifs d’épargne',`<div class="cards">${POTKEYS.map((p,i)=>{const v=c?c.now[p]:0,g=B.cfg.goals[p];return`<div class="card ${['dark','g1','g2'][i]}">${E(potName(p))}<div class="big">${eur(v)}</div>${bar(pct(v,g))}<label class="row muted">Objectif ${inp('budget.cfg.goals.'+p,'number','Objectif '+potName(p))}</label></div>`}).join('')}${D.journal.projects.map((x,i)=>`<div class="tile">${inp(`journal.projects.${i}.t`,'text','Projet','plain')}<div class="big">${eur(x.saved)}</div>${bar(pct(x.saved,x.goal))}<label class="row muted">Épargné ${inp(`journal.projects.${i}.saved`,'number','Épargné')}</label><label class="row muted">Objectif ${inp(`journal.projects.${i}.goal`,'number','Objectif')}</label><div>${del('journal.projects',x.id)}</div></div>`).join('')}</div>${addForm('journal.projects',[['t','Nouveau projet d’épargne'],['goal','Objectif €','number']])}<p class="muted">Soldes des trois enveloppes : ${k?mName(k):'aucun mois'}.</p>`,'wide')}
ACT.newMonth=newMonth;
ACT.rmMonth=()=>{ui.mopen=false;const B=D.budget,k=ui.bm;if(k===bKeys()[0])B.start=calc(k).now;/* premier mois : on garde les soldes */
delete B.months[k];ui.bm=ui.ov=ui.delm='';save('budget')};
ACT.rminc=d=>{D.budget.months[ui.bm].inc.splice(+d.i,1);save('budget')};
ACT.rmsub=d=>{D.budget.subs.splice(+d.i,1);save('budget')};
ACT.rmcat=d=>{D.budget.cats[+d.i].archived=true;save('budget')};
ACT.rmacc=d=>{const B=D.budget,a=[...accs()],[old]=a.splice(+d.i,1);B.cfg.accounts=a;for(const x of[...B.cats,...B.plans])if(x.a===old)x.a=a[0];save('budget')};
document.addEventListener('change',e=>{const t=e.target,B=D.budget;
if(t.dataset.acc!==undefined){const a=[...accs()],old=a[+t.dataset.acc],v=t.value.trim();if(v&&!a.includes(v)){a[+t.dataset.acc]=v;B.cfg.accounts=a;for(const x of[...B.cats,...B.plans])if(x.a===old)x.a=v;save('budget')}later()}
if(t.dataset.pot){(B.cfg.potNames??={})[t.dataset.pot]=t.value.trim();save('budget');later()}});
document.addEventListener('submit',e=>{const f=e.target,k=f.dataset.bf;if(!k)return;e.preventDefault();const o=Object.fromEntries(new FormData(f)),B=D.budget;
if(k==='charge'){const c=newCat(o.t,'Charges');B.months[ui.bm].amt[c.id]=N(o.v);save('budget');render();return}
if(k==='subs')B.subs.push({t:o.t,v:N(o.v),day:N(o.day)||''});
else if(k==='inc'){const l={t:o.t,v:N(o.v)};if(o.p)l.p=o.p;B.months[ui.bm].inc.push(l)}
else if(k==='cat')B.cats.push({id:uid(),name:o.name,type:o.type,a:o.a,p:o.type==='Épargne'?o.p:''});
else if(k==='plan')B.plans.push({id:uid(),t:o.t,total:N(o.total),n:Math.max(2,Math.round(N(o.n))),start:o.first.slice(0,7),day:N(o.first.slice(8)),type:o.type,a:o.a});
else if(k==='acc'&&!accs().includes(o.t.trim()))B.cfg.accounts=[...accs(),o.t.trim()];
save('budget');render()});

document.addEventListener('click',e=>{if(e.target.closest('[data-filter=fin]'))ui.mopen=false},true);
