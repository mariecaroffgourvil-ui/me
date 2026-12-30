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
/* les lettres : une longue page façon newsletter ; un bloc sans données ne s'affiche pas */
const rcSort=a=>a.sort((x,y)=>(x.d+(x.time||'')).localeCompare(y.d+(y.time||'')));
const nlName=()=>E(firstName());
const plur2=(n,a,b)=>n>1?b:a;
const nlB=(cls,body)=>body?`<div class="nlb ${cls.split(' ').map(c=>'l-'+c).join(' ')}">${body}</div>`:'';
const nlHead=(pill,title,text)=>`<div class="nltop"><span class="nlme">ME</span><span class="nlpill">${pill}</span></div><div class="nlhero"><h2>${title}</h2><p>${text}</p></div>`;
const nlEnd=t=>nlB('end',`<span class="nlme">ME</span><p>${t}</p>`);
const nlList=l=>l.map(([t,h])=>`<div class="nlrow"><b>${t}</b>${h}</div>`).join('');
const nlWhen=e=>`${fdate(e.d,{weekday:'short',day:'numeric'})}${e.time?' · '+E(e.time):''} · ${E(e.t)}`;
const nlTile=(cls,v,l)=>`<div class="nlb l-tile l-${cls}"><span class="l-num">${v}</span><span>${l}</span></div>`;
const nlPoster=x=>{const img=x.id&&localImg(x.id,x.t)||(x.poster&&assets?`<img src="${E(photos.url(x.poster))}" alt="Affiche de ${E(x.t)}">`:'');return img||`<span class="noimg">${E(x.t)}</span>`};
const monthFilms=m=>[...D.work.films.filter(f=>f.status==='Vu'&&String(f.date).startsWith(m)),...CLASSICS.map(f=>({...filmState(f.id),id:f.id,t:f.t})).filter(f=>f.seen&&String(f.date).startsWith(m))];
function bestRun(days){let run=0,best=0;for(const d of days){run=dayScore(d)>=50?run+1:0;best=Math.max(best,run)}return best}
function rcWeek(wk){const end=dayPlus(wk,6),last=dayPlus(wk,-7),ld=weekDays(last),[a,b]=weekScore(last),out=[];
const nums=[];if(shown('beauty')&&a)nums.push([pct(a,b)+'<small>%</small>','routines']);
if(shown('fitness')){const s=sessionsIn(last),w=R(ld.reduce((t,d)=>t+litres(d),0));if(s)nums.push([`${s}/${sessionGoal(last)}`,plur2(s,'séance','séances')]);if(w)nums.push([String(w).replace('.',',')+'<small>L</small>','d’eau'])}
const sp=shown('finance')?sumV(spendsIn(last,dayPlus(last,6))):0;if(sp)nums.push([Math.round(sp)+'<small>€</small>','dépensés']);
out.push(nlHead(fdate(wk,{day:'numeric',...(wk.slice(5,7)!==end.slice(5,7)?{month:'long'}:{})})+' au '+fdate(end,{day:'numeric',month:'long'}),'Ta semaine<br>commence ici.',`Nouvelle semaine, page blanche.<br>Voici où tu en es${nlName()?', '+nlName():''}.`));
if(nums.length)out.push(nlB('deep',`<span class="l-eye">La semaine passée en ${nums.length} ${plur2(nums.length,'chiffre','chiffres')}</span><div class="nlnums" style="--n:${nums.length===4?2:nums.length}">${nums.map(([v,l])=>`<div><span class="l-num">${v}</span><span>${l}</span></div>`).join('')}</div>`));
const win=shown('beauty')?habits('d').map(h=>({h,n:ld.filter(d=>isDone(d,h.id)).length})).sort((x,y)=>y.n-x.n)[0]:null;
if(win?.n>=3)out.push(nlB('lime',`<span class="l-eye">Ta plus belle victoire</span><span class="l-huge">${win.n}/7</span><p class="l-strong">« ${E(win.h.t)} », ${win.n===7?'un sans-faute.':win.n===6?'presque sans faute.':'tu tiens le rythme.'}</p>`));
const ev=rcSort(events().filter(e=>e.d>=wk&&e.d<=end)),prog=shown('fitness')?progAt(wk).filter(p=>!p.off):[],meals=shown('fitness')&&D.life.cfg?.meals!==false?Object.values(mealsOf(wk)).reduce((t,m)=>t+!!m?.l+!!m?.d,0):0,pay=shown('finance')?payments(wk,end):[];
if(ev.length||prog.length||meals||pay.length){out.push('<div class="nlt"><h3>Au programme</h3></div>');
if(ev.length)out.push(nlB('white left',`<b>Ton agenda</b>${ev.slice(0,8).map(e=>`<span>${nlWhen(e)}</span>`).join('')}${ev.length>8?`<span>et ${ev.length-8} de plus</span>`:''}`));
if(prog.length)out.push(nlB('sage left',`<b>Tes séances</b>${prog.map(p=>`<span>${E(p.day)} · ${E(p.name)}</span>`).join('')}`));
const t=[];if(meals)t.push(['peach',`${meals}/14`,plur2(meals,'repas déjà prévu','repas déjà prévus')]);if(pay.length)t.push(['white',eur(R(pay.reduce((x,p)=>x+p.v,0))),`à payer · ${pay.length} ${plur2(pay.length,'prélèvement','prélèvements')}`]);
if(t.length)out.push(`<div class="nlgrid ${t.length<2?'l-one':''}">${t.map(x=>nlTile(...x)).join('')}</div>`)}
if(shown('beauty')){const lw=habits('w').find(h=>!h.auto&&weekCount(h,last)<N(h.n)),low=habits('d').map(h=>({h,n:ld.filter(d=>isDone(d,h.id)).length})).sort((x,y)=>x.n-y.n)[0],one=lw||low?.h;
if(one)out.push(nlB('olive',`<span class="l-eye">Ton défi de la semaine</span><p class="l-big2">${E(one.t)}</p><p>Une seule chose à chouchouter. Le reste suivra.</p>`))}
if(wk===prepWeek())out.push('<button class="nlbtn" data-act="rcPrep">Préparer ma semaine</button>');
out.push(nlEnd('À dimanche prochain.'));
return`<article class="nl l-week wide"><div class="nlin-wrap">${out.join('')}</div></article>`}
function rcMonth(m){const days=monthDays(m).filter(d=>d<=TODAY()),nm=addM(m,1),nd=monthDays(nm),month=mName(m,{month:'long'}),next=mName(nm,{month:'long'}),B=D.budget.months[m],c=B?calc(m):null,out=[];
const kept=shown('beauty')?days.filter(d=>dayScore(d)>0&&dayScore(d)>=50).length:0,run=kept?bestRun(days):0,ses=shown('fitness')?sportTotal(m):0,water=shown('fitness')?R(days.reduce((t,d)=>t+litres(d),0)):0,saved=shown('finance')&&c?c.saved:0,films=shown('culture')?monthFilms(m):[],books=shown('culture')?booksDone().filter(x=>String(x.end).startsWith(m)):[];
out.push(nlHead(mName(m),`Ton ${month},<br>en grand.`,`${nlName()?nlName()+', ton':'Ton'} mois a des choses à te dire.<br>Installe-toi, ça prend deux minutes.`));
if(kept)out.push(nlB('peach',`<span class="l-eye">Ton chiffre star</span><span class="l-star">${kept}</span><p class="l-mid">${plur2(kept,'jour de routines tenues','jours de routines tenues')}</p><p>${kept>=10?'Ça, c’est de la constance.':'Chaque jour compte.'}${run>1?` Ta meilleure série : ${run} jours d’affilée.`:''}</p>`));
if(ses||water){const t=[];if(ses)t.push(['sage',ses,plur2(ses,'séance','séances')]);if(water)t.push(['olive',String(water).replace('.',',')+'<small> L</small>','d’eau bue']);
out.push(`<div class="nlt"><h3>Ton corps<br>te dit merci.</h3></div><div class="nlgrid ${t.length<2?'l-one':''}">${t.map(x=>nlTile(...x)).join('')}</div>`)}
if(saved>0){const goal=saveCats().map(x=>({x,g:N(D.budget.cfg.goals[x.p]),v:N(c.now[x.p])})).find(o=>o.g>0);
out.push(nlB('lime',`<span class="l-eye">Ton argent</span><span class="l-huge">${eur(saved).replace(/,00/,'')}</span><p class="l-mid">mis de côté</p><p>Ton toi de demain dit merci.</p>${goal?`<div class="nlbar"><i style="width:${pct(goal.v,goal.g)}%"></i></div><div class="nlscale"><span>${E(goal.x.name)} : ${eur(goal.v).replace(/,00/,'')}</span><span>objectif ${eur(goal.g).replace(/,00/,'')}</span></div>`:''}`))}
const sp=shown('finance')?spendState(m):null;
if(sp?.spent){const top=byKey(sp.list,'cat')[0];
out.push(nlB('cream',`<span class="l-eye">Tes dépenses du quotidien</span><span class="l-huge">${eur(sp.spent).replace(/,00/,'')}</span>${sp.budget?`<p class="l-strong">${sp.rest<0?eur(-sp.rest)+' au-dessus du prévu.':eur(sp.rest)+' sous le budget prévu.'}</p>`:''}<p>Ton plus gros poste : ${E(catName(top[0]))}, ${eur(top[1])}.</p>${nlList(byKey(sp.list,'a').map(([a,v])=>[E(a),`<span>${eur(v)}</span>`]))}${sp.fixed?`<p>Charges et abonnements : ${eur(sp.fixed)} en plus.</p>`:''}`))}
if(films.length||books.length){const best=[...films].sort((x,y)=>N(y.rating)-N(x.rating))[0],bk=books.length?`${books.length} ${plur2(books.length,'livre terminé','livres terminés')}`:'';
out.push(nlB('cream',films.length?`<h3>Tu t’es fait<br>une toile.</h3><p>${films.length} ${plur2(films.length,'film vu','films vus')} ce mois-ci${bk?', et '+bk:''}.</p><div class="nlposters">${[...films].sort((x,y)=>N(y.rating)-N(x.rating)).slice(0,3).map(nlPoster).join('')}</div>${N(best.rating)?`<span class="nltag">Ton coup de cœur : ${E(best.t)}</span>`:''}`:`<h3>Tu as tourné<br>des pages.</h3><p>${bk} : ${books.map(x=>E(x.t)).join(', ')}.</p>`))}
const badge=[[kept/12,gx('Le Régulier','La Régulière','La Constance'),'Tu n’en fais pas des tonnes, tu reviens. C’est comme ça qu’on avance.'],[ses/8,gx('Le Sportif','La Sportive','L’Énergie'),'Tu as bougé, et ça se voit dans tes chiffres.'],[films.length/3,gx('Le Cinéphile','La Cinéphile','L’œil Cinéphile'),'Ton mois avait un petit air de grand écran.'],[books.length,gx('Le Lecteur','La Lectrice','La Page Tournée'),'Un livre terminé, c’est un monde de plus.'],[saved>0?1:0,'La Fourmi','Tu as pensé à plus tard, sans te priver d’aujourd’hui.']].filter(x=>x[0]>=1).sort((x,y)=>y[0]-x[0])[0];
if(badge)out.push(nlB('outline',`<span class="l-eye">Ton titre du mois</span><p class="l-title">${badge[1]}</p><p>${badge[2]}</p>`));
const ev=rcSort(events().filter(e=>e.d.slice(0,7)===nm)),pay=shown('finance')?payments(nd[0],nd.at(-1)):[],hm=shown('beauty')?habits('m'):[],season=nm.startsWith('2027')?PHASES[Math.floor((+nm.slice(5)-1)/3)]:null,rows=[];
if(shown('finance'))rows.push(['Ton budget',`<span>${D.budget.months[nm]?'Il est prêt ✓':'Il reste à préparer.'}</span>`]);
if(pay.length)rows.push(['Tes paiements',`<span>${pay.length} ${plur2(pay.length,'prélèvement','prélèvements')} · ${eur(R(pay.reduce((x,p)=>x+p.v,0)))}</span>`]);
if(ev.length)rows.push(['Tes rendez-vous',ev.slice(0,5).map(e=>`<span>${nlWhen(e)}</span>`).join('')+(ev.length>5?`<span>et ${ev.length-5} de plus</span>`:'')]);
if(hm.length)rows.push(['Tes routines du mois',hm.map(h=>`<span>${E(h.t)}</span>`).join('')]);
if(season)rows.push(['La saison : '+season[0],`<span>${season[1]}</span>`]);
rows.push(['Ta priorité',inp(`journal.recapPrio.${nm}`,'text','Ta priorité de '+next,'nlin','Écris-la ici…')]);
out.push(nlB('peach',`<h3>Cap sur ${next}</h3>${nlList(rows)}${shown('finance')?'<button class="nlbtn" data-act="rcBudget">Préparer mon mois</button>':''}`));
out.push(nlEnd(`On se retrouve le ${fdate(nd.at(-1),{day:'numeric',month:'long'})}.<br>Prends soin de toi.`));
return`<article class="nl l-month wide"><div class="nlin-wrap">${out.join('')}</div></article>`}
ACT.rcPrep=()=>{location.hash='dashboard';setTimeout(()=>{ui.prep=true;ui.mw=null;render();scrollTo(0,0)},60)};
ACT.rcBudget=()=>{location.hash='finance';setTimeout(()=>{ui.filter.fin='Mois';ui.mopen=false;render()},60)};
function recapView(){const list=rcList(),open=list.find(r=>r.id===ui.rc);
if(open)return`<div class="wide row between"><button class="ghost" data-act="rcBack">‹ Mes récaps</button><h2>${open.title}</h2></div>`+(open.type==='w'?rcWeek(open.k):rcMonth(open.k));
return`<div class="wide rclist">${list.map(r=>`<button class="rcitem ${rcNew(r)?'new':''}" data-act="rcOpen" data-v="${r.id}"><span><b>${r.title}</b><small>${r.type==='w'?'Hebdo':'Mensuel'} · arrivé le ${fdate(r.at)}</small></span>${rcNew(r)?'<em>Nouveau</em>':'<i>›</i>'}</button>`).join('')}</div>`+card('Je veux recevoir',rcPicks(),'wide')}
const rcHomeCard=()=>{const r=rcList().find(rcNew);return r?card('',`<div class="row between"><span><b>Ton récap est arrivé</b><br><span class="muted">${r.title}</span></span><button class="go" data-act="rcGo" data-v="${r.id}">Lire</button></div>`,'wide'):''};
ACT.rcGo=d=>{location.hash='recaps';setTimeout(()=>{ACT.rcOpen(d);render()},60)};
