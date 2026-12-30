/* Mes récaps : hebdo (le dimanche, la semaine qui vient) et mensuel (le dernier jour du mois). Calculés dans l'app, sans e-mail. */
const rcFreq=()=>D.journal.recapFreq||D.journal.letter?.freq||'b';
const rcPicks=()=>`<div class="picks">${[['w','Hebdo','Le dimanche : ta semaine à venir.'],['m','Mensuel','Le dernier jour du mois : tes stats et la préparation du suivant.'],['b','Les deux','La semaine et le mois.']].map(([v,t,d])=>`<button type="button" class="pick ${rcFreq()===v?'on':''}" data-act="rcFreq" data-v="${v}" aria-pressed="${rcFreq()===v}"><b>${t}</b><span>${d}</span></button>`).join('')}</div>`;
ACT.rcFreq=d=>set('journal.recapFreq',d.v);
function rcList(){const t=TODAY();if(!D.journal.recapSince){D.journal.recapSince=t;save('journal')}
const since=D.journal.recapSince,f=rcFreq(),out=[];
if(f!=='m'){let r=dayPlus(t,-((dow(t)+1)%7));for(let i=0;i<8;i++){if(i&&r<dayPlus(since,-6))break;const k=dayPlus(r,1);out.push({id:'w'+k,type:'w',k,at:r,latest:!i,title:'Ta semaine du '+fdate(k,{day:'numeric',month:'long'})});r=dayPlus(r,-7)}}
if(f!=='w'){const cur=t.slice(0,7);let m=dayPlus(t,1).slice(0,7)!==cur?cur:addM(cur,-1);for(let i=0;i<12;i++){if(i&&m<addM(since.slice(0,7),-1))break;out.push({id:'m'+m,type:'m',k:m,at:monthDays(m).at(-1),latest:!i,title:'Ton mois de '+mName(m)});m=addM(m,-1)}}
return out.sort((a,b)=>b.at.localeCompare(a.at))}
const rcNew=r=>r.latest&&!D.journal.recapRead?.[r.id];
const rcCount=()=>rcList().filter(rcNew).length;
ACT.rcOpen=d=>{ui.rc=d.v;(D.journal.recapRead??={})[d.v]=1;save('journal');setTimeout(()=>scrollTo(0,0))};
ACT.rcBack=()=>{ui.rc=null};
addEventListener('hashchange',()=>ui.rc=null);
const rcStat=(l,v)=>`<div class="li"><span class="grow">${l}</span><b>${v}</b></div>`;
const rcSort=a=>a.sort((x,y)=>(x.d+(x.time||'')).localeCompare(y.d+(y.time||'')));
const rcPay=(from,to)=>{const l=payments(from,to),tot=R(l.reduce((a,x)=>a+x.v,0));return card('Paiements prévus',l.length?l.map(x=>rcStat(`${fdate(x.d)} · ${E(x.t)}`,eur(x.v))).join('')+rcStat('<b>Total</b>',eur(tot)):empty('Aucun paiement daté.'))};
function rcWeek(wk){const end=dayPlus(wk,6),last=dayPlus(wk,-7),[a,b]=weekScore(last),ev=rcSort(events().filter(e=>e.d>=wk&&e.d<=end)),weekly=habits('w');
return card('La semaine passée',(shown('beauty')?rcStat('Routines tenues',pct(a,b)+' %'):'')+(shown('fitness')?rcStat('Séances de sport',`${sessionsIn(last)} / ${sessionGoal(last)}`):''))
+card('Ton agenda',evList(ev,false))
+(shown('fitness')?card('Tes séances',progAt(wk).filter(p=>!p.off).map(p=>rcStat(E(p.name),E(p.day))).join('')||empty('Aucune séance au programme.')):'')
+(shown('beauty')?card('Tes routines',rcStat('Chaque jour',habits('d').length)+weekly.map(h=>rcStat(E(h.t),N(h.n)>1?h.n+' fois':'1 fois')).join('')):'')
+(shown('finance')?rcPay(wk,end):'')
+(wk===prepWeek()?'<div class="wide center"><button class="go full-btn" data-act="rcPrep">Préparer ma semaine</button></div>':'')}
function rcMonth(m){const days=monthDays(m).filter(d=>d<=TODAY()),h=habits('d'),nm=addM(m,1),nd=monthDays(nm),ev=rcSort(events().filter(e=>e.d.slice(0,7)===nm)),B=D.budget.months[m],c=B?calc(m):null;
const done=days.reduce((a,d)=>a+h.filter(x=>isDone(d,x.id)).length,0),all=days.reduce((a,d)=>a+h.filter(x=>!skipped(x,d)).length,0),season=nm.startsWith('2027')?PHASES[Math.floor((+nm.slice(5)-1)/3)]:null;
return card('Tes stats',(shown('beauty')?rcStat('Routines quotidiennes faites',pct(done,all)+' %'):'')+(shown('fitness')?rcStat('Séances de sport',sportTotal(m)):'')
+(shown('finance')&&c?rcStat('Revenus',eur(c.inc))+rcStat('Mis de côté',eur(c.saved))+rcStat('Reste à répartir',eur(R(c.inc-c.out))):'')
+(shown('culture')?rcStat('Livres terminés',booksDone().filter(x=>String(x.end).startsWith(m)).length)+rcStat('Films vus',filmsDone().filter(x=>String(x.date).startsWith(m)).length):''))
+(shown('finance')?card('Budget de '+mName(nm),D.budget.months[nm]?'<p>Il est prêt ✓</p>':'<p class="muted">Il n’est pas encore préparé.</p><button class="go" data-act="rcBudget">Le préparer</button>')+rcPay(nd[0],nd.at(-1)):'')
+card('Agenda de '+mName(nm),evList(ev.slice(0,12),false))
+(shown('beauty')?card('Routines du mois',habits('m').map(x=>`<div class="li"><span class="grow">${E(x.t)}</span></div>`).join('')||empty('Aucune routine mensuelle.')):'')
+(season?card('La saison : '+season[0],`<p>${season[1]}</p>`):'')}
ACT.rcPrep=()=>{location.hash='dashboard';setTimeout(()=>{ui.prep=true;render();scrollTo(0,0)},60)};
ACT.rcBudget=()=>{location.hash='finance';setTimeout(()=>{ui.filter.fin='Mois';ui.mopen=false;render()},60)};
function recapView(){const list=rcList(),open=list.find(r=>r.id===ui.rc);
if(open)return`<div class="wide row between"><button class="ghost" data-act="rcBack">‹ Mes récaps</button><h2>${open.title}</h2></div>`+(open.type==='w'?rcWeek(open.k):rcMonth(open.k));
return`<div class="wide rclist">${list.map(r=>`<button class="rcitem ${rcNew(r)?'new':''}" data-act="rcOpen" data-v="${r.id}"><span><b>${r.title}</b><small>${r.type==='w'?'Hebdo':'Mensuel'} · arrivé le ${fdate(r.at)}</small></span>${rcNew(r)?'<em>Nouveau</em>':'<i>›</i>'}</button>`).join('')}</div>`+card('Je veux recevoir',rcPicks(),'wide')}
const rcHomeCard=()=>{const r=rcList().find(rcNew);return r?card('',`<div class="row between"><span><b>Ton récap est arrivé</b><br><span class="muted">${r.title}</span></span><button class="go" data-act="rcGo" data-v="${r.id}">Lire</button></div>`,'wide'):''};
ACT.rcGo=d=>{location.hash='recaps';setTimeout(()=>{ACT.rcOpen(d);render()},60)};
