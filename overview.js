/* Finance : vue d'ensemble */
function area_chart(vals,labels){if(!vals.length)return empty('La courbe apparaîtra avec ton premier mois.');
const hi=Math.max(...vals,1)*1.15,lo=Math.min(0,...vals),X=i=>vals.length>1?16+i*(568/(vals.length-1)):300,Y=v=>140-(v-lo)/(hi-lo)*115,pts=vals.map((v,i)=>X(i)+','+Y(v)),step=Math.ceil(vals.length/6),last=vals.length-1;
return`<svg class="chart" viewBox="0 0 600 175" role="img" aria-label="Évolution de l’épargne : ${vals.map((v,i)=>labels[i]+' '+eur(v)).join(', ')}"><defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe56a" stop-opacity=".75"/><stop offset="1" stop-color="#cfe56a" stop-opacity="0"/></linearGradient></defs>${vals.length>1?`<polygon fill="url(#ag)" points="${X(0)},148 ${pts.join(' ')} ${X(last)},148"/><polyline fill="none" stroke="#5d6b1f" stroke-width="2.5" stroke-linejoin="round" points="${pts.join(' ')}"/>`:''}<circle cx="${X(last)}" cy="${Y(vals[last])}" r="6" fill="#23260f"/>${labels.map((t,i)=>(last-i)%step?'':`<text x="${Math.min(578,Math.max(22,X(i)))}" y="168" font-size="17" fill="#8a8b80" text-anchor="middle">${E(t)}</text>`).join('')}</svg>`}
/* paiements en plusieurs fois : ce qui est déjà prélevé et ce qui reste */
function planState(p){const t=TODAY(),m=t.slice(0,7),parts=planMonths(p).map((k,i)=>({v:planPart(p,i),done:p.day?onDay(k,p.day)<=t:k<m})),left=parts.filter(x=>!x.done);
return{n:parts.length,paid:parts.length-left.length,rest:R(left.reduce((a,x)=>a+x.v,0))}}
const livePlans=()=>D.budget.plans.filter(p=>!p.annual&&planMonths(p).length&&planState(p).rest>0);
const liveSubs=()=>D.budget.subs.filter(x=>!x.to||x.to>TODAY().slice(0,7));
function subsDue(){const t=TODAY(),m=t.slice(0,7),list=subsAt(m);return R(list.filter(x=>!x.day||onDay(m,x.day)>t).reduce((a,x)=>a+N(x.v),0))}
function comingCard(){const list=payments(TODAY(),dayPlus(TODAY(),30)),open=ui.soon==='1';
const row=x=>`<button class="rdv" data-act="payOpen" data-v="${x.k}" data-id="${x.id}"><span class="grow"><b>${E(x.t)}</b><small>${fdate(x.d,{weekday:'short',day:'numeric',month:'short'})} · ${x.info}</small></span><strong>${eur(x.v)}</strong></button>`;
return`<section class="hcard hc-rdv wide soon"><div class="rlab">Paiements à venir · 30 jours</div>${list.slice(0,open?99:3).map(row).join('')||'<div class="rdv"><span class="grow"><b>Rien de prévu</b><small>Ajoute un jour de prélèvement à tes abonnements et charges.</small></span></div>'}${list.length>3?`<div class="rfoot"><button class="rmore" data-ui="soon" data-v="${open?'':'1'}">${open?'Voir moins':'Voir les '+(list.length-3)+' autres'}</button></div>`:''}</section>`}
ACT.payOpen=d=>{if(d.v==='sub'||d.v==='plan'){ui.pay=d.v;ui.payid=d.id||''}else{ui.filter.fin='Mois';ui.bm=D.budget.months[TODAY().slice(0,7)]?TODAY().slice(0,7):curBudget();ui.mopen=true;ui.post=d.v==='charge'?d.id:''}ui.delp='';scrollTo(0,0)};
ACT.payClose=()=>{ui.pay=ui.payid=ui.delp='';scrollTo(0,0)};
ACT.planDel=d=>{const B=D.budget,p=B.plans.find(x=>x.id===d.v),k=TODAY().slice(0,7);p.to=k;if(p.start>=k)B.plans.splice(B.plans.indexOf(p),1);ui.delp='';save('budget')};
ACT.subDel=d=>{ACT.rmsub({i:D.budget.subs.findIndex(x=>x.id===d.v)});ui.delp=''};
addEventListener('hashchange',()=>ui.pay=ui.payid='');
document.addEventListener('click',e=>{if(e.target.closest('[data-filter=fin]'))ui.pay=ui.payid=''},true);
document.addEventListener('change',e=>{const id=e.target.dataset?.first,v=e.target.value;if(!id||!v)return;const p=D.budget.plans.find(x=>x.id===id);p.start=v.slice(0,7);p.day=+v.slice(8);save('budget');later()});
function payView(){const B=D.budget,sub=ui.pay==='sub',list=sub?liveSubs():livePlans(),field=(l,h)=>`<label class="pfield"><span>${l}</span>${h}</label>`;
const head=(x,big,line)=>`<button class="payrow" data-ui="payid" data-v="${ui.payid===x.id?'':x.id}" aria-expanded="${ui.payid===x.id}"><span class="grow"><b>${E(x.t)}</b><small>${line}</small></span><strong>${big}</strong></button>`;
const foot=(x,act)=>`<div class="pactions">${ui.delp===x.id?`<button class="red" data-act="${act}" data-v="${x.id}">Oui, supprimer</button><button data-ui="delp" data-v="">Annuler</button>`:`<button class="red" data-ui="delp" data-v="${x.id}">Supprimer</button><button class="go" data-ui="payid" data-v="">Ok</button>`}</div>`;
const items=list.map(x=>{const i=(sub?B.subs:B.plans).indexOf(x),st=sub?null:planState(x),p=sub?`budget.subs.${i}`:`budget.plans.${i}`;
const top=sub?head(x,eur(x.v),x.day?'le '+x.day+' du mois':'jour à renseigner'):head(x,eur(st.rest),`reste à payer · ${st.paid} / ${st.n} payés`);
const form=ui.payid!==x.id?'':`<div class="payform">${field('Nom',`<input id="${fid('pv'+x.id)}" data-b="${p}.t" value="${E(x.t)}">`)}${sub?field('Montant par mois',inp(p+'.v','number','Montant','money','0 €'))+field('Prélevé',daySel(p+'.day',x.day,'Jour de prélèvement')):field('Montant total',inp(p+'.total','number','Montant total','money','0 €'))+field('Nombre de fois',inp(p+'.n','number','Nombre de fois','money','4'))+field('1ʳᵉ échéance',`<input type="date" id="${fid('fi'+x.id)}" data-first="${x.id}" value="${onDay(x.start,x.day||1)}">`)+field('Compte',sel(p+'.a',accs(),'Compte'))}${foot(x,sub?'subDel':'planDel')}</div>`;
return`<section class="card wide payitem">${top}${!sub?bar(pct(st.paid,st.n)):''}${form}</section>`}).join('');
const total=sub?R(list.reduce((a,x)=>a+N(x.v),0)):R(list.reduce((a,x)=>a+planState(x).rest,0));
const add=sub?`<form class="row" data-bf="subs"><input name="t" id="ns-t" class="grow" placeholder="Nom" required><input name="v" type="number" step="0.01" inputmode="decimal" min="0" placeholder="€ par mois" aria-label="Montant" required><select name="day" aria-label="Jour de prélèvement">${dayOpts('')}</select><button class="go">Ajouter</button></form>`:planForm();
return`<div class="wide row between"><button class="ghost" data-act="payClose">‹ Aperçu</button></div><div class="wide paytop"><span>${sub?'Abonnements · par mois':'Paiements en plusieurs fois · reste à payer'}</span><b>${eur(total)}</b>${sub?`<small>dont ${eur(subsDue())} encore à prélever ce mois-ci</small>`:''}</div>${items||`<div class="wide">${empty(sub?'Aucun abonnement.':'Aucun paiement en cours.')}</div>`}<details class="wide fold" data-k="add-sub"><summary>+ Ajouter ${sub?'un abonnement':'un paiement en plusieurs fois'}</summary>${add}</details>`}
function financeOverview(){const keys=bKeys();if(!keys.length)return firstMonth('Ton argent en un coup d’œil');
if(ui.pay)return payView();
if(!D.budget.months[ui.ov])ui.ov=curBudget();
const k=ui.ov,c=calc(k),i=keys.indexOf(k),rest=R(c.inc-c.out),total=m=>R(Object.values(calc(m).now).reduce((a,b)=>a+b,0)),today=TODAY().slice(0,7);
const subs=c.lines.filter(l=>l.sub),sum=t=>R(c.lines.filter(l=>l.type===t).reduce((s,l)=>s+l.v,0));
const sp=spendState(k),spent=monthSpends(k),head=i>0?`<button data-ui="ov" data-v="${keys[i-1]}" aria-label="Mois précédent">‹</button>`:'<i></i>',next=i<keys.length-1?`<button data-ui="ov" data-v="${keys[i+1]}" aria-label="Mois suivant">›</button>`:'<i></i>';
const pole=([ty,name,cls])=>{const v=sp.daily.filter(l=>l.type===ty),bud=sumV(v),used=sumV(spent.filter(x=>v.some(l=>l.id===x.cat))),big=ty==='Besoins'||ty==='Loisir'?used:ty==='Épargne'?c.saved:sum(ty);
return`<button class="ptile ${cls}" data-act="finEdit"><span>${name}</span><b>${eur(big)}</b>${ty==='Charges'?'<small>prévus</small>':ty==='Épargne'?(k>today?'<small>prévus</small>':`<small>versés sur ${eur(c.planned)}</small>`):`<small>dépensés<br><strong>soit ${bud?Math.round(used/bud*100):0} %</strong> de ${eur(bud)}</small>`}</button>`};
const plansNow=livePlans(),planRest=R(plansNow.reduce((a,p)=>a+planState(p).rest,0));
const tile=(id,lab,big,sm)=>`<button class="dtile" data-act="payOpen" data-v="${id}"><span>${lab} ›</span><b>${big}</b><small>${sm}</small></button>`;
const tiles=`<div class="hpair wide">${tile('sub','Abonnements',eur(R(liveSubs().reduce((a,x)=>a+N(x.v),0))),'par mois')}${tile('plan','En plusieurs fois',eur(planRest),'restant à payer')}</div>`;
const hero=sp.budget||sp.spent?`<div class="lead">${sp.budget?(sp.rest<0?'Au-dessus du prévu':'Reste à dépenser'):'Dépensé'}</div><div class="herofig ${sp.budget&&sp.rest<0?'spover':''}">${eur(sp.budget?Math.abs(sp.rest):sp.spent)}</div>${sp.budget?`<div class="muted">sur un budget de ${eur(sp.budget)}</div>${bar(pct(sp.spent,sp.budget))}`:''}`:'';
const goals=shownPots().filter(p=>saveCats().some(c=>c.p===p)||N(c.now[p]));
return`<div class="wide monthnav">${head}<b>${mName(k)}</b>${next}</div>`
+(hero?`<div class="wide center">${hero}</div>`:'')
+comingCard()+tiles
+card('',[['Reste après répartition',rest],['Entrées',c.inc],['Dépenses',c.out],['Épargné',c.saved]].map(([t,v])=>`<div class="li"><span class="grow">${t}</span><b class="${v<0?'spover':''}">${Math.round(v).toLocaleString('fr-FR')} €</b></div>`).join(''),'wide figlist')
+`<div class="ptiles wide">${[['Charges','Charges','p1'],['Besoins','Besoins','p2'],['Loisir','Loisirs','p3'],['Épargne','Épargne','p4']].map(pole).join('')}</div>`
+lastSpends(spent,'ov')+(!D.budget.months[today]&&monthSpends(today).length?lastSpends(monthSpends(today),'now'):'')
+`<div class="wide center"><button class="ghost" data-act="finEdit">Ouvrir ce mois →</button></div>`
+(goals.length?card('Mes objectifs d’épargne',goals.map(p=>{const g=N(D.budget.cfg.goals[p]);return`<div class="row between"><span>${E(potName(p))}</span><b>${g?pct(c.now[p],g)+' %':eur(c.now[p])}</b></div>${bar(pct(c.now[p],g))}`}).join(''),'wide goals'):'')
}
ACT.finEdit=()=>{ui.filter.fin='Mois';ui.bm=ui.ov;ui.post='';ui.mopen=true;scrollTo(0,0)};
