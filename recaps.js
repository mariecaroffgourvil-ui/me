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
const monthFilms=m=>[...D.work.films.filter(f=>f.status==='Vu'&&String(f.date).startsWith(m)),...CLASSICS.map(f=>({...filmState(f.id),id:f.id,t:f.t})).filter(f=>f.seen&&String(f.date).startsWith(m))];
function bestRun(days){let run=0,best=0;for(const d of days){run=dayScore(d)>=50?run+1:0;best=Math.max(best,run)}return best}
/* les récaps en stories */
const nlPoster=x=>{const img=x.id&&localImg(x.id,x.t)||(x.poster&&assets?`<img src="${E(photos.url(x.poster))}" alt="Affiche de ${E(x.t)}">`:'');return img||`<span class="noimg">${E(x.t)}</span>`};
const rcSort=a=>a.sort((x,y)=>(x.d+(x.time||'')).localeCompare(y.d+(y.time||'')));
const rcPl=(n,a,b)=>n>1?b:a;
const de=w=>(/^[aeiouyéè]/i.test(w)?'d’':'de ')+w;
const stCap=w=>w.charAt(0).toUpperCase()+w.slice(1);
const rcMasked=()=>{try{return localStorage.getItem('me-rc-mask')==='1'}catch(e){return!!ui.rcMask}};
const stEur=v=>rcMasked()?'••• €':eur(v).replace(/,00/,'');
const decimal=v=>String(v).replace('.',',');
const star=(cls,n=12,ir=.74)=>{const pts=[...Array(n*2)].map((_,i)=>{const a=Math.PI*i/n-Math.PI/2,r=i%2?50*ir:50;return(50+r*Math.cos(a)).toFixed(1)+','+(50+r*Math.sin(a)).toFixed(1)}).join(' ');return`<svg class="st-star ${cls}" viewBox="0 0 100 100" aria-hidden="true"><polygon points="${pts}"/></svg>`};
const stBlob=cls=>`<i class="st-blob ${cls}" aria-hidden="true"></i>`;
const stBtn=(act,label,cls='')=>`<button type="button" class="st-btn ${cls}" data-st="${act}">${label}</button>`;
const slide=(bg,body,foot='',deco='')=>({bg,body,foot,deco});
const stBox=(cls,body)=>`<div class="st-box ${cls}">${body}</div>`;
const eye=t=>`<p class="st-eye">${t}</p>`;
const rcWhen=e=>`${fdate(e.d,{weekday:'short',day:'numeric'})}${e.time?' · '+E(e.time):''} · ${E(e.t)}`;
const rcRows=(l,max)=>l.slice(0,max).map(x=>`<p>${x}</p>`).join('')+(l.length>max?`<p class="st-soft">et ${l.length-max} de plus</p>`:'');

function rcWeek(wk){const end=dayPlus(wk,6),last=dayPlus(wk,-7),ld=weekDays(last),[a,b]=weekScore(last),out=[];
const range=fdate(wk,{day:'numeric',...(wk.slice(5,7)!==end.slice(5,7)?{month:'long'}:{})})+' au '+fdate(end,{day:'numeric',month:'long'});
const nums=[];if(shown('beauty')&&a)nums.push([pct(a,b)+'<small> %</small>','de routines']);
if(shown('fitness')){const s=sessionsIn(last),w=R(ld.reduce((t,d)=>t+litres(d),0));if(s)nums.push([`${s}/${sessionGoal(last)}`,rcPl(s,'séance','séances')]);if(w)nums.push([decimal(w)+'<small> L</small>','d’eau'])}
const sp=shown('finance')?sumV(spendsIn(last,dayPlus(last,6))):0;if(sp)nums.push([stEur(Math.round(sp)),'dépensés']);
const win=shown('beauty')?habits('d').map(h=>({h,n:ld.filter(d=>isDone(d,h.id)).length})).sort((x,y)=>y.n-x.n)[0]:null;
out.push(slide('lilac',`<div class="st-end">${eye('Du '+range)}<h2 class="st-giant">Nouvelle<br>semaine,<br>nouveau<br>round.</h2><p>${firstName()?E(firstName())+', voici':'Voici'} où tu en es.</p></div>`,stBtn('next','Voir ma semaine','dark'),star('lime tr',16,.8)+stBlob('peach br')));
if(nums.length||win?.n>=3)out.push(slide('ink',(nums.length?`<h3>La semaine passée<br>en ${nums.length} ${rcPl(nums.length,'chiffre','chiffres')}</h3><div class="st-stack">${nums.map(([v,l],i)=>stBox('tilt c'+i,`<b class="st-num">${v}</b><span>${l}</span>`)).join('')}</div>`:'<h3>La semaine passée</h3>')+(win?.n>=3?stBox('cream left',`${eye('Ta plus belle victoire')}<p class="st-strong">${E(win.h.t)} : ${win.n}/7, ${win.n===7?'un sans-faute.':win.n===6?'presque sans faute.':'tu tiens le rythme.'}</p>`):'')));
const ev=rcSort(events().filter(e=>e.d>=wk&&e.d<=end)),prog=shown('fitness')?progAt(wk).filter(p=>!p.off):[],meals=shown('fitness')&&D.life.cfg?.meals!==false?Object.values(mealsOf(wk)).reduce((t,m)=>t+!!m?.l+!!m?.d,0):0,pay=shown('finance')?payments(wk,end):[];
const lw=shown('beauty')?habits('w').find(h=>!h.auto&&weekCount(h,last)<N(h.n)):null,low=shown('beauty')?habits('d').map(h=>({h,n:ld.filter(d=>isDone(d,h.id)).length})).sort((x,y)=>x.n-y.n)[0]:null,one=lw||low?.h;
if(one)out.push(slide('peach',`<h3 class="st-center">Ton défi</h3><div class="st-medal">${star('ink',14,.78)}<b>${E(one.t)}</b></div><p class="st-center st-strong">Une seule chose à chouchouter.<br>Le reste suivra.</p>`));
const prepare=wk===prepWeek()?stBtn('prep','Préparer ma semaine','dark'):'';
if(ev.length||prog.length||meals||pay.length){const blocks=[];
if(ev.length)blocks.push(stBox('cream left',eye('Ton agenda')+rcRows(ev.map(rcWhen),5)));
if(prog.length)blocks.push(stBox('lime left',eye('Tes séances')+rcRows(prog.map(p=>`${E(p.day)} · ${E(p.name)}`),5)));
if(meals)blocks.push(stBox('white left',`<p class="st-strong">${meals} repas déjà ${rcPl(meals,'prévu','prévus')}</p>`));
if(pay.length)blocks.push(stBox('white left',`<p class="st-strong">${stEur(R(pay.reduce((x,p)=>x+p.v,0)))} à payer</p><p class="st-soft">${pay.length} ${rcPl(pay.length,'prélèvement','prélèvements')}</p>`));
out.push(slide('pink',`<h2>Au<br>programme.</h2>${blocks.join('')}`,prepare,star('peach tr',9,.6)))}
else if(prepare)out[out.length-1].foot=prepare;
return out}

function rcMonth(m){const days=monthDays(m).filter(d=>d<=TODAY()),nm=addM(m,1),nd=monthDays(nm),month=mName(m,{month:'long'}),next=mName(nm,{month:'long'}),B=D.budget.months[m],c=B?calc(m):null,out=[],tiles=[];
const good=days.filter(d=>dayScore(d)>=50),kept=shown('beauty')?good.length:0,run=kept?bestRun(days):0,ses=shown('fitness')?sportTotal(m):0,water=shown('fitness')?R(days.reduce((t,d)=>t+litres(d),0)):0,saved=shown('finance')&&c?c.saved:0,films=shown('culture')?monthFilms(m):[],books=shown('culture')?booksDone().filter(x=>String(x.end).startsWith(m)):[];
if(kept){tiles.push(['peach xl',kept,rcPl(kept,'jour de routines tenues','jours de routines tenues')]);
out.push(slide('peach',`<h3 class="st-center">Ton chiffre star</h3><div class="st-medal xl">${star('cream',18,.84)}<div><b>${kept}</b><span>${rcPl(kept,'jour de routines tenues','jours de routines tenues')}</span></div></div><div class="st-dots" aria-hidden="true">${days.map(d=>`<i class="${good.includes(d)?'on':''}"></i>`).join('')}</div><p class="st-center st-strong">${run>1?`Ta meilleure série : ${run} jours d’affilée.<br>`:''}${kept>=10?'Ça, c’est de la constance.':'Chaque jour compte.'}</p>`))}
const top=shown('beauty')?habits('d').map(h=>({t:h.t,n:days.filter(d=>isDone(d,h.id)).length})).filter(x=>x.n).sort((x,y)=>y.n-x.n).slice(0,3):[];
if(top.length)out.push(slide('lilac',`<h2>Ton top ${top.length>1?top.length+'<br>':'<br>'}du mois</h2><div class="st-top">${top.map((x,i)=>stBox('r'+i,`<b class="st-rank">${i+1}</b><span><strong>${E(x.t)}</strong><small>${x.n} fois</small></span>`)).join('')}</div><p class="st-strong">La n°1, c’est ta fidèle du mois.</p>`,'',star('lime tr',9,.6)));
if(ses)tiles.push(['lime',ses,rcPl(ses,'séance','séances')]);if(water)tiles.push(['white',decimal(water)+' L','d’eau']);
if(ses||water)out.push(slide('lime',`<h2>Ton corps<br>te dit merci.</h2>${ses?stBox('ink left',`<b class="st-huge">${ses}</b><p class="st-strong">${rcPl(ses,'séance','séances')} ce mois-ci</p>${star('peach corner',10,.6)}`):''}${water?stBox('white left',`<b class="st-big">${decimal(water)} L</b><p class="st-strong">d’eau bue</p>`):''}<p class="st-center">Chaque petit geste compte.</p>`,'','<i class="st-ring one"></i><i class="st-ring two"></i>'));
const hide=stBtn('mask',rcMasked()?'Afficher les montants':'Masquer les montants','dark');
if(saved>0){const goal=saveCats().map(x=>({x,g:N(D.budget.cfg.goals[x.p]),v:N(c.now[x.p])})).find(o=>o.g>0);tiles.push(['olive',stEur(saved),'de côté']);
out.push(slide('olive',`<div class="st-mid"><h3>Ton toi de demain<br>te fait un clin d’œil.</h3><b class="st-huge st-lime">${stEur(saved)}</b><p class="st-strong">mis de côté en ${month}</p>${goal?stBox('cream left',`<div class="st-line"><b>${E(goal.x.name)}</b><b>${rcMasked()?'':pct(goal.v,goal.g)+' %'}</b></div><div class="st-bar"><i style="width:${rcMasked()?0:pct(goal.v,goal.g)}%"></i></div><p class="st-soft">${stEur(goal.v)} sur ${stEur(goal.g)}</p>`):''}</div>`,hide,'<i class="st-coin a"></i><i class="st-coin b"></i><i class="st-coin c"></i><i class="st-coin d"></i>'))}
const sp=shown('finance')?spendState(m):null;
if(sp?.spent){const first=byKey(sp.list,'cat')[0];
out.push(slide('cream',`<h2>Tes dépenses<br>du quotidien.</h2>${stBox('ink left',`<b class="st-big">${stEur(sp.spent)}</b>${sp.budget?`<p class="st-strong">${sp.rest<0?stEur(-sp.rest)+' au-dessus du prévu.':stEur(sp.rest)+' sous le budget prévu.'}</p>`:''}`)}${stBox('white left',`${eye('Ton plus gros poste')}<p class="st-strong">${E(catName(first[0]))} · ${stEur(first[1])}</p>`)}${stBox('white left',byKey(sp.list,'a').map(([a,v])=>`<div class="st-line"><span>${E(a)}</span><b>${stEur(v)}</b></div>`).join(''))}${sp.fixed?`<p class="st-center">Charges et abonnements : ${stEur(sp.fixed)} en plus.</p>`:''}`,hide))}
if(films.length||books.length){const ranked=[...films].sort((x,y)=>N(y.rating)-N(x.rating)),best=ranked[0],bk=books.length?`${books.length} ${rcPl(books.length,'livre terminé','livres terminés')}`:'';
if(films.length)tiles.push(['pink',films.length,rcPl(films.length,'film','films')]);else tiles.push(['pink',books.length,rcPl(books.length,'livre','livres')]);
out.push(slide('pink',films.length?`<h2>Tu t’es fait<br>une toile.</h2><p class="st-strong">${films.length} ${rcPl(films.length,'film vu','films vus')}${bk?' et '+bk:''}.</p><div class="st-posters n${Math.min(3,ranked.length)}">${ranked.slice(0,3).map(f=>`<span>${nlPoster(f)}</span>`).join('')}</div>${N(best.rating)?stBox('ink left',`${eye('Ton coup de cœur')}<p class="st-film">${E(best.t)}</p><p class="st-stars" aria-label="${N(best.rating)} sur 5">${'★'.repeat(Math.min(5,Math.round(N(best.rating))))}</p>`):''}`:`<h2>Tu as tourné<br>des pages.</h2><p class="st-strong">${bk}.</p>${stBox('ink left',books.map(x=>`<p class="st-film">${E(x.t)}</p>`).join(''))}`,'',star('peach tr',6,.5)))}
const badge=[[kept/12,gx('Le Régulier','La Régulière','La Constance'),'Tu n’en fais pas des tonnes, tu reviens.'],[ses/8,gx('Le Sportif','La Sportive','L’Énergie'),'Tu as bougé, et ça se voit.'],[films.length/3,gx('Le Cinéphile','La Cinéphile','L’œil Cinéphile'),'Ton mois avait un petit air de grand écran.'],[books.length,gx('Le Lecteur','La Lectrice','La Page Tournée'),'Un livre terminé, c’est un monde de plus.'],[saved>0?1:0,'La Fourmi','Tu as pensé à plus tard, sans te priver d’aujourd’hui.']].filter(x=>x[0]>=1).sort((x,y)=>y[0]-x[0])[0];
const facts=tiles.filter(t=>t[0]!=='olive').slice(0,2).map(t=>t[1]+' '+t[2]).join(' · ');
if(badge)out.push(slide('ink',`<h3 class="st-center">Et ton titre du mois est…</h3><div class="st-card">${star('lime burst',24,.86)}<div class="st-face"><span class="st-seal">${star('ink',8,.5)}</span><b>${badge[1].replace(' ','<br>')}</b><p>${badge[2]}</p></div></div><p class="st-center st-strong">${facts}</p>`,stBtn('shareTitle','Partager ma carte','cream')));
const share={month,title:badge?.[1],text:badge?.[2],facts,tiles:tiles.map(t=>[t[0],String(t[1]),t[2]])};
if(tiles.length>1){const odd=(tiles.length-(kept?1:0))%2;
out.push(slide('cream',`<h2 class="st-small">Ton ${month}<br>en un coup d’œil</h2><div class="st-grid">${tiles.map(([c,v,l],i)=>stBox(c+(odd&&i===tiles.length-1?' full':''),`<b>${v}</b><span>${l}</span>`)).join('')}${badge?stBox('ink full',`<b class="st-lime">${badge[1]}</b><span class="st-lime">ton titre du mois</span>`):''}</div>`,`<div class="st-two">${stBtn('shareSum','Partager','dark')}${stBtn('next',stCap(next)+' →','lime')}</div>`))}
if(!out.length)out.push(slide('lilac',`<div class="st-mid"><h2>Ton histoire<br>commence ici.</h2><p class="st-strong">Coche tes routines, note ce que tu fais : ton prochain récap aura plein de choses à te dire.</p></div>`,'',star('lime tr',16,.8)));
const ev=rcSort(events().filter(e=>e.d.slice(0,7)===nm)),pay=shown('finance')?payments(nd[0],nd.at(-1)):[],hm=shown('beauty')?habits('m'):[],season=nm.startsWith('2027')?PHASES[Math.floor((+nm.slice(5)-1)/3)]:null,rows=[];
if(shown('finance'))rows.push(['Ton budget',`<p class="st-strong">${D.budget.months[nm]?'Il est prêt ✓':'Il reste à préparer.'}</p>`]);
if(pay.length)rows.push(['Tes paiements',`<p class="st-strong">${pay.length} ${rcPl(pay.length,'prélèvement','prélèvements')} · ${stEur(R(pay.reduce((x,p)=>x+p.v,0)))}</p>`]);
if(ev.length)rows.push(['Tes rendez-vous',rcRows(ev.map(rcWhen),5)]);
if(hm.length)rows.push(['Tes routines du mois',rcRows(hm.map(h=>E(h.t)),5)]);
if(season)rows.push(['La saison : '+season[0],`<p>${season[1]}</p>`]);
out.push(slide('lime',`<h2 class="st-giant">Cap sur<br>${next}.</h2>${rows.map(([t,h])=>stBox('white left',eye(t)+h)).join('')}${stBox('ink left',`<p class="st-strong">Ta priorité ${de(next)}</p>${inp(`journal.recapPrio.${nm}`,'text','Ta priorité '+de(next),'st-input','Écris-la ici…')}`)}`,shown('finance')?stBtn('budget','Préparer mon mois','dark'):stBtn('close','Terminer','dark'),star('lilac tr',12,.72)));
out.unshift(slide('ink',`<div class="st-end">${eye('Ton mois est prêt')}<h2 class="st-giant st-lime">${stCap(month)},<br>on le<br>déballe ?</h2><p>${firstName()?E(firstName())+', ':''}${out.length} ${rcPl(out.length,'écran','écrans')}, zéro pression.</p></div>`,stBtn('next','C’est parti','lime'),star('peach tr',14,.78)+stBlob('lilac bl')+star('pink br',8,.55)));
out.share=share;return out}

/* le lecteur : plein écran, on touche à droite pour avancer, à gauche pour revenir */
let story=null;
const rcBuild=()=>story.r.type==='w'?rcWeek(story.r.k):rcMonth(story.r.k);
function rcDraw(move){const el=$('story'),list=rcBuild();story.list=list;story.i=Math.max(0,Math.min(story.i,list.length-1));const s=list[story.i],n=list.length;
el.className='st-'+s.bg+(move?' st-in':'');
el.innerHTML=`<div class="st-page">${s.deco}<div class="st-bars" aria-hidden="true">${list.map((_,j)=>`<i class="${j<=story.i?'on':''}"></i>`).join('')}</div><div class="st-head"><b>ME</b><button type="button" data-st="close" aria-label="Fermer le récap">×</button></div><div class="st-body" tabindex="-1" aria-label="${E(story.r.title)}, écran ${story.i+1} sur ${n}"><div class="st-flow">${s.body}</div></div><div class="st-foot">${s.foot||`<span>${story.i<n-1?'Touche pour continuer':'Touche pour fermer'}</span>`}</div><div class="st-keys"><button type="button" data-st="prev">Écran précédent</button><button type="button" data-st="next">Écran suivant</button></div></div>`}
function rcShow(id){const r=rcList().find(x=>x.id===id);if(!r)return;(D.journal.recapRead??={})[id]=1;save('journal');rcHide();story={r,i:0,from:document.activeElement};
const el=document.createElement('div');el.id='story';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',r.title);document.body.append(el);document.documentElement.classList.add('st-lock');rcDraw(true);el.querySelector('.st-body').focus()}
function rcHide(){if(!story)return;$('story')?.remove();document.documentElement.classList.remove('st-lock');story=null}
function rcStep(n){const i=story.i+n;if(i>=story.list.length){rcHide();render();return}if(i<0)return;story.i=i;rcDraw(true);$('story').querySelector('.st-body').focus()}
const ST={next:()=>rcStep(1),prev:()=>rcStep(-1),close:()=>{rcHide();render()},
mask:()=>{const v=!rcMasked();ui.rcMask=v;try{localStorage.setItem('me-rc-mask',v?'1':'0')}catch(e){}rcDraw()},
prep:()=>{rcHide();ACT.rcPrep()},budget:()=>{rcHide();ACT.rcBudget()},
shareTitle:()=>rcShare('title'),shareSum:()=>rcShare('sum')};
document.addEventListener('click',e=>{if(!story||!e.target.closest('#story'))return;const b=e.target.closest('[data-st]');if(b)return ST[b.dataset.st]();if(e.target.closest('input,button,a,label'))return;const r=$('story').querySelector('.st-page').getBoundingClientRect();rcStep(e.clientX<r.left+r.width/3?-1:1)});
let touch=null;
addEventListener('touchstart',e=>{touch=story?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
addEventListener('touchend',e=>{if(!story||!touch)return;const x=e.changedTouches[0].clientX-touch[0],y=e.changedTouches[0].clientY-touch[1];if(Math.abs(x)>60&&Math.abs(x)>Math.abs(y)*1.5)rcStep(x<0?1:-1)},{passive:true});
addEventListener('keydown',e=>{if(!story)return;if(e.key==='Escape')return ST.close();if(e.target.tagName==='INPUT')return;if(e.key==='ArrowRight')rcStep(1);if(e.key==='ArrowLeft')rcStep(-1)});

/* image à partager, dessinée sur l'appareil ; les montants masqués le restent */
function rcImage(kind){const S=story.list.share,c=document.createElement('canvas');c.width=1080;c.height=1920;const x=c.getContext('2d'),C={ink:'#1c1e12',lime:'#d8ec76',cream:'#f6f6f2',peach:'#ff9f7a',pink:'#ffbcd9',white:'#ffffff',olive:'#3d4420',muted:'#66685a'};
const font=(px,w=700)=>x.font=`${w} ${px}px Switzer, system-ui, sans-serif`;
const write=(t,px,py,size,color,max=920,align='left',w=700)=>{font(size,w);while(x.measureText(t).width>max&&size>24){size-=2;font(size,w)}x.fillStyle=color;x.textAlign=align;x.fillText(t,px,py)};
const rect=(px,py,w,h,color,r=48)=>{x.fillStyle=color;x.beginPath();x.roundRect?x.roundRect(px,py,w,h,r):x.rect(px,py,w,h);x.fill()};
const burst=(cx,cy,r,ir,n,color)=>{x.fillStyle=color;x.beginPath();for(let i=0;i<n*2;i++){const a=Math.PI*i/n-Math.PI/2,k=i%2?r*ir:r;x[i?'lineTo':'moveTo'](cx+k*Math.cos(a),cy+k*Math.sin(a))}x.closePath();x.fill()};
const bg=kind==='title'?C.ink:C.cream,fg=kind==='title'?C.cream:C.ink;x.fillStyle=bg;x.fillRect(0,0,1080,1920);write('ME',80,150,64,fg,300,'left',800);
if(kind==='title'){write('Mon titre du mois',540,330,54,C.cream,920,'center',600);burst(540,950,560,.86,24,C.lime);rect(190,520,700,880,C.cream,70);x.beginPath();x.fillStyle=C.peach;x.arc(540,760,150,0,7);x.fill();burst(540,760,110,.5,8,C.ink);
const words=S.title.split(' '),lines=[words[0],words.slice(1).join(' ')].filter(Boolean);lines.forEach((t,i)=>write(t,540,1060+i*130,120,C.ink,620,'center',800));
write(stCap(S.month),540,1340,44,C.muted,620,'center',500);write(S.facts,540,1620,48,C.cream,920,'center',600)}
else{write('Mon '+S.month,80,330,100,C.ink,920,'left',800);write('en un coup d’œil',80,440,80,C.ink,920,'left',800);
const list=S.tiles,colors={peach:C.peach,lime:C.lime,white:C.white,olive:C.olive,pink:C.pink};let y=540,col=0;
list.forEach(([cls,v,l],i)=>{const k=cls.split(' ')[0],full=cls.includes('xl')||(col===0&&i===list.length-1),w=full?920:448,px=full?80:80+col*472,color=k==='olive'?C.cream:C.ink;rect(px,y,w,270,colors[k]);write(v,px+48,y+150,120,color,w-96,'left',800);write(l,px+48,y+222,40,color,w-96,'left',600);if(full){y+=294;col=0}else if(col){y+=294;col=0}else col=1});
if(S.title){if(col)y+=294;rect(80,y,920,210,C.ink);write(S.title,128,y+108,80,C.lime,820,'left',800);write('mon titre du mois',128,y+166,38,C.lime,820,'left',600)}}
return c}
function rcShare(kind){const url=rcImage(kind).toDataURL('image/png'),bin=atob(url.split(',')[1]),file=new File([Uint8Array.from(bin,c=>c.charCodeAt(0))],`me-recap-${story.r.k}.png`,{type:'image/png'});
const save_=()=>{const a=document.createElement('a');a.href=url;a.download=file.name;document.body.append(a);a.click();a.remove();toast('Image enregistrée ✓')};
if(navigator.canShare?.({files:[file]}))navigator.share({files:[file]}).catch(e=>{if(e.name!=='AbortError')save_()});else save_()}

ACT.rcOpen=d=>rcShow(d.v);
addEventListener('hashchange',rcHide);
ACT.rcPrep=()=>{location.hash='dashboard';setTimeout(()=>{ui.prep=true;ui.mw=null;render();scrollTo(0,0)},60)};
ACT.rcBudget=()=>{location.hash='finance';setTimeout(()=>{ui.filter.fin='Mois';ui.mopen=false;render()},60)};
function recapView(){const list=rcList();
return`<div class="wide rclist">${list.map(r=>`<button class="rcitem ${rcNew(r)?'new':''}" data-act="rcOpen" data-v="${r.id}"><span><b>${r.title}</b><small>${r.type==='w'?'Hebdo':'Mensuel'} · arrivé le ${fdate(r.at)}</small></span>${rcNew(r)?'<em>Nouveau</em>':'<i>›</i>'}</button>`).join('')}</div>`+card('Je veux recevoir',rcPicks(),'wide')}
const rcHomeCard=()=>{const r=rcList().find(rcNew);if(!r)return'';const w=r.type==='w',t=w?'Ta semaine<br>est prête.':`Ton ${mName(r.k,{month:'long'})}<br>est emballé.`;
return`<section class="rchome wide">${star('peach a',12,.7)}<i class="b"></i><small>Nouveau</small><h2>${t}</h2><button type="button" data-act="rcOpen" data-v="${r.id}">${w?'Voir':'Déballer'}</button></section>`};
