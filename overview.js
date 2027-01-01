/* Finance : vue d'ensemble */
function area_chart(vals,labels){if(!vals.length)return empty('La courbe apparaîtra avec ton premier mois.');
const hi=Math.max(...vals,1)*1.15,lo=Math.min(0,...vals),X=i=>vals.length>1?16+i*(568/(vals.length-1)):300,Y=v=>140-(v-lo)/(hi-lo)*115,pts=vals.map((v,i)=>X(i)+','+Y(v)),step=Math.ceil(vals.length/6),last=vals.length-1;
return`<svg class="chart" viewBox="0 0 600 175" role="img" aria-label="Évolution de l’épargne : ${vals.map((v,i)=>labels[i]+' '+eur(v)).join(', ')}"><defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe56a" stop-opacity=".75"/><stop offset="1" stop-color="#cfe56a" stop-opacity="0"/></linearGradient></defs>${vals.length>1?`<polygon fill="url(#ag)" points="${X(0)},148 ${pts.join(' ')} ${X(last)},148"/><polyline fill="none" stroke="#5d6b1f" stroke-width="2.5" stroke-linejoin="round" points="${pts.join(' ')}"/>`:''}<circle cx="${X(last)}" cy="${Y(vals[last])}" r="6" fill="#23260f"/>${labels.map((t,i)=>(last-i)%step?'':`<text x="${Math.min(578,Math.max(22,X(i)))}" y="168" font-size="17" fill="#8a8b80" text-anchor="middle">${E(t)}</text>`).join('')}</svg>`}
function financeOverview(){const keys=bKeys();if(!keys.length)return firstMonth('Ton argent en un coup d’œil');
if(!D.budget.months[ui.ov])ui.ov=curBudget();
const k=ui.ov,c=calc(k),i=keys.indexOf(k),rest=R(c.inc-c.out),total=m=>R(Object.values(calc(m).now).reduce((a,b)=>a+b,0)),today=TODAY().slice(0,7);
const subs=c.lines.filter(l=>l.sub),sum=t=>R(c.lines.filter(l=>l.type===t).reduce((s,l)=>s+l.v,0));
const plans=D.budget.plans.filter(p=>!p.annual).map(p=>({p,ms:planMonths(p)})).filter(x=>x.ms.at(-1)>=today);
const sp=spendState(k),spent=monthSpends(k),head=i>0?`<button data-ui="ov" data-v="${keys[i-1]}" aria-label="Mois précédent">‹</button>`:'<i></i>',next=i<keys.length-1?`<button data-ui="ov" data-v="${keys[i+1]}" aria-label="Mois suivant">›</button>`:'<i></i>';
const pole=([ty,name,cls])=>{const v=sp.daily.filter(l=>l.type===ty),bud=sumV(v),used=sumV(spent.filter(x=>v.some(l=>l.id===x.cat))),big=ty==='Besoins'||ty==='Loisir'?used:sum(ty);
return`<button class="ptile ${cls}" data-act="finEdit"><span>${name}</span><b>${eur(big)}</b>${ty==='Charges'?'<small>prévus</small>':ty==='Épargne'?'<small>épargnés</small>':`<small>dépensés<br><strong>soit ${bud?Math.round(used/bud*100):0} %</strong> de ${eur(bud)}</small>`}</button>`};
const planRest=R(plans.reduce((a,{p,ms})=>a+ms.reduce((x,m,n)=>x+(m>=today?planPart(p,n):0),0),0));
const detail=(id,lab,big,sub,body)=>`<div class="dtile"><span>${lab}</span><b>${big}</b><small>${sub}</small><button data-ui="det" data-v="${ui.det===id?'':id}" aria-expanded="${ui.det===id}">${ui.det===id?'Fermer':'Détails'}</button></div>`;
const detBody=ui.det==='sub'?card('Abonnements',subs.map(x=>`<div class="li"><span class="grow">${E(x.t)}${x.sub.day?` <span class="muted">· le ${x.sub.day}</span>`:''}</span><span>${eur(x.v)}</span></div>`).join('')||empty('Aucun abonnement.'),'wide'):ui.det==='plan'?card('Paiements en plusieurs fois',plans.map(({p,ms})=>{const n=ms.filter(m=>m<=today).length;return`<div class="row between"><span>${E(p.t)}</span><span>${n} / ${p.n} · ${eur(planPart(p,0))}/mois</span></div>${bar(pct(n,p.n))}`}).join('')||empty('Aucun paiement en cours.'),'wide'):'';
const hero=sp.budget||sp.spent?`<div class="lead">${sp.budget?(sp.rest<0?'Au-dessus du prévu':'Reste à dépenser'):'Dépensé'}</div><div class="herofig ${sp.budget&&sp.rest<0?'spover':''}">${eur(sp.budget?Math.abs(sp.rest):sp.spent)}</div>${sp.budget?`<div class="muted">sur un budget de ${eur(sp.budget)}</div>${bar(pct(sp.spent,sp.budget))}`:''}`:'';
const goals=shownPots().filter(p=>saveCats().some(c=>c.p===p)||N(c.now[p]));
return`<div class="wide monthnav">${head}<b>${mName(k)}</b>${next}</div>`
+(hero?`<div class="wide center">${hero}</div>`:'')
+card('',[['Reste après répartition',rest],['Entrées',c.inc],['Dépenses',c.out],['Épargné',c.saved]].map(([t,v])=>`<div class="li"><span class="grow">${t}</span><b class="${v<0?'spover':''}">${Math.round(v).toLocaleString('fr-FR')} €</b></div>`).join(''),'wide figlist')
+`<div class="ptiles wide">${[['Charges','Charges','p1'],['Besoins','Besoins','p2'],['Loisir','Loisirs','p3'],['Épargne','Épargne','p4']].map(pole).join('')}</div>`
+lastSpends(spent,'ov')+(!D.budget.months[today]&&monthSpends(today).length?lastSpends(monthSpends(today),'now'):'')
+`<div class="wide center"><button class="ghost" data-act="finEdit">Ouvrir ce mois →</button></div>`
+(goals.length?card('Mes objectifs d’épargne',goals.map(p=>{const g=N(D.budget.cfg.goals[p]);return`<div class="row between"><span>${E(potName(p))}</span><b>${g?pct(c.now[p],g)+' %':eur(c.now[p])}</b></div>${bar(pct(c.now[p],g))}`}).join(''),'wide goals'):'')
+`<div class="hpair wide">${detail('sub','Abonnements',eur(R(subs.reduce((a,x)=>a+x.v,0))),'par mois')}${detail('plan','Paiements en plusieurs fois',eur(planRest),'restants')}</div>`+detBody}
ACT.finEdit=()=>{ui.filter.fin='Mois';ui.bm=ui.ov;ui.post='';ui.mopen=true;scrollTo(0,0)};
