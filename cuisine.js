/* Onboarding Recettes (maquette Figma « Onboarding Recettes ») : envie, régime, goûts, cuisine, repère chiffré.
   Tout est facultatif et rien n'est prérempli. Les réponses vivent dans life.cuisine.
   Chaque recette porte ses critères (recipes.js) : seules celles qui conviennent sont proposées. */
const CUI=()=>D.life?.cuisine||{};
const cuiHas=(k,v)=>(CUI()[k]||[]).includes(v);
const CK_GOALS=[['loss','Perdre du poids','Des repas rassasiants, en douceur'],['muscle','Prendre du muscle','Plus de protéines et d’énergie'],['balance','Manger équilibré','De la variété au quotidien'],['time','Gagner du temps','Des recettes rapides'],['fun','Me faire plaisir','Découvrir de nouvelles idées']];
const CK_DIETS=['Je mange de tout','Végétarien','Végan','Pescétarien','Flexitarien','Sans porc','Halal','Casher'];
const CK_ALLERGIES=['Gluten','Lactose','Œufs','Arachides','Fruits à coque','Poisson','Crustacés','Soja','Sésame'];
const CK_LIKES=['Poulet','Bœuf','Poisson','Pâtes','Riz','Légumes','Fromage','Œufs','Légumineuses','Fruits'];
const CK_DISLIKES=['Champignons','Olives','Oignon','Coriandre','Poisson','Aubergine','Tofu','Piment'];
const CK_GEAR=['Plaques','Four','Micro-ondes','Air fryer','Mixeur','Robot cuiseur'];
const CK_ACT=[['1.2','Faible'],['1.375','Légère'],['1.55','Régulière'],['1.725','Intense']];
const ckPlain=s=>String(s).toLowerCase().replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const typed=k=>String(CUI()[k]||'').split(',').map(x=>ckPlain(x.trim())).filter(x=>x.length>2);

/* ——— critères : ce qui exclut une recette, puis ce qui la fait remonter ——— */
function suits(r){const c=CUI(),d=c.diet,has=a=>r.allergens.includes(a);
if(d==='Végan'&&!r.vegan)return false;
if(d==='Végétarien'&&r.protein)return false;
if(d==='Pescétarien'&&r.protein&&r.protein!=='poisson')return false;
if(['Sans porc','Halal','Casher'].includes(d)&&r.protein==='porc')return false;
if(d==='Casher'&&(has('Crustacés')||(r.protein==='viande'&&has('Lactose'))))return false;
if((c.allergies||[]).some(has))return false;
const words=ckPlain([r.name,...r.ing.map(x=>x[0])].join(' | '));
if([...typed('allergyOther'),...typed('dislikeOther')].some(w=>words.includes(w)))return false;
if((c.dislikes||[]).some(x=>x==='Poisson'?r.protein==='poisson':new RegExp('\\b'+ckPlain(x)+'\\b').test(words)))return false;
if(c.gear?.length&&r.gear.some(g=>!c.gear.includes(g)))return false;
return true}
/* pas de déficit sans réponse « Non », avant 18 ans ou avec une corpulence déjà basse */
function ckScore(r){const c=CUI(),g=c.goals||[],words=ckPlain([...r.ing.map(x=>x[0]),...r.likes].join(' '));let s=0;
for(const x of[...(c.likes||[]),...String(c.likeOther||'').split(',')]){const w=ckPlain(x.trim());if(w.length>2&&words.includes(w.replace(/s$/,'')))s++}
if(g.includes('muscle')&&r.p>=30)s+=2;
if(g.includes('loss')&&ckNeeds().deficit&&r.p>=20&&r.kcal<=550)s+=2;
if(g.includes('time')&&r.time<=20)s+=2;
if(g.includes('balance')&&r.tags.includes('Végé'))s++;
const max={'15 min':15,'30 min':30}[c.time];if(max&&r.time<=max)s+=3;
return s}
const suited=()=>RECIPES.filter(suits).sort((a,b)=>ckScore(b)-ckScore(a));
const kcalOff=()=>CUI().calories==='Les masquer';

/* ——— repère par jour : Mifflin-St Jeor × activité ; déficit ou surplus doux ——— */
function ckNeeds(){const c=CUI(),age=N(c.age),h=N(c.height),w=N(c.weight),f=Number(c.act),g=c.goals||[];
if(c.health==='Oui'||(c.age&&age<18))return{blocked:true};
if(!c.formula||!(age>=18&&age<=100&&h>=120&&h<=230&&w>=30&&w<=300&&f))return{missing:true};
const base=10*w+6.25*h-5*age+{'Féminine':-161,'Masculine':5,'Moyenne des deux':-78}[c.formula],total=base*f,
loss=g.includes('loss'),muscle=g.includes('muscle'),deficit=loss&&!muscle&&c.health==='Non'&&w/(h/100)**2>=18.5,
floor={'Féminine':1200,'Masculine':1500,'Moyenne des deux':1350}[c.formula];
const kcal=deficit?Math.max(Math.min(total*.85,total),base,Math.min(floor,total)):muscle&&!loss?total*1.1:total;
return{kcal:Math.round(kcal/10)*10,protein:Math.round(w*(muscle?1.6:loss?1.4:1)),deficit,loss,muscle}}

/* ——— écrans ——— */
const ckChips=(k,list,multi)=>`<div class="opts">${list.map(v=>{const on=multi?cuiHas(k,v):CUI()[k]===v;return`<button type="button" class="${on?'on':''}" data-act="ckSel" data-k="${k}" data-v="${E(v)}" data-m="${multi?1:''}" aria-pressed="${on}">${E(v)}</button>`}).join('')}</div>`;
const ckField=(k,ph,mode)=>`<input type="text" class="full" id="${fid('life.cuisine.'+k)}" data-b="life.cuisine.${k}" value="${E(CUI()[k]??'')}" placeholder="${E(ph)}" aria-label="${E(ph)}"${mode?` inputmode="${mode}"`:''}>`;
const ckCard=(title,body)=>`<section class="card">${title?`<h2>${title}</h2>`:''}${body}</section>`;
const CK_STEPS=[
{t:'Ton envie.',s:'Plusieurs choix possibles. Tu pourras changer quand tu veux.',body:()=>`<div class="picks">${CK_GOALS.map(([v,t,d])=>`<button type="button" class="pick ${cuiHas('goals',v)?'on':''}" data-act="ckSel" data-k="goals" data-v="${v}" data-m="1" aria-pressed="${cuiHas('goals',v)}"><b>${t}</b><span>${d}</span></button>`).join('')}</div>`},
{t:'Comment manges-tu\u00a0?',s:'Les recettes respecteront ton choix.',skip:1,body:()=>ckCard('Régime',ckChips('diet',CK_DIETS)+ckField('dietOther','Autre régime…')+(CUI().dietOther?'<p class="muted">C’est noté, mais ce régime n’est pas filtré automatiquement.</p>':''))
+ckCard('Allergies et intolérances',ckChips('allergies',CK_ALLERGIES,1)+ckField('allergyOther','Autre allergie…')+'<p class="muted">Vérifie toujours les étiquettes des produits.</p>')},
{t:'Tes goûts.',s:'Ce que tu aimes, et ce que tu préfères éviter.',skip:1,body:()=>ckCard('J’aime',ckChips('likes',CK_LIKES,1)+ckField('likeOther','Ajouter un aliment…'))+ckCard('Je n’aime pas',ckChips('dislikes',CK_DISLIKES,1)+ckField('dislikeOther','Ajouter un aliment…'))},
{t:'Ta cuisine.',s:'Pour des recettes faciles à faire chez toi.',skip:1,body:()=>ckCard('Temps par repas',ckChips('time',['15 min','30 min','45 min et plus']))+ckCard('Pour combien de personnes\u00a0?',ckChips('people',['1','2','3','4','5 et plus']))+ckCard('Ton équipement',ckChips('gear',CK_GEAR,1))},
{t:'Un repère chiffré\u00a0?',s:'Facultatif. Sert seulement à estimer tes besoins par jour.',skip:1,body:()=>ckCard('Formule de calcul',ckChips('formula',['Féminine','Masculine','Moyenne des deux']))
+ckCard('Tes informations',`<div class="ckgrid">${ckField('age','Âge','numeric')}${ckField('height','Taille (cm)','numeric')}${ckField('weight','Poids (kg)','decimal')}<select id="ck-act" data-b="life.cuisine.act" aria-label="Activité"><option value="">Activité</option>${CK_ACT.map(([v,t])=>`<option value="${v}" ${CUI().act===v?'selected':''}>${t}</option>`).join('')}</select></div>`)
+ckCard('Grossesse, allaitement ou trouble alimentaire\u00a0?',ckChips('health',['Oui','Non','Ne pas répondre'])+'<p class="muted">Si oui, ou avant 18 ans, aucun repère n’est calculé. Un professionnel de santé pourra t’accompagner.</p>')}];
function ckSummary(){const n=ckNeeds(),list=suited().slice(0,3),off=kcalOff();
const mark=off?'':n.blocked?ckCard('Ton repère par jour','<p class="muted">Pas de repère chiffré ici : un professionnel de santé pourra t’accompagner.</p>')
:ckCard('Ton repère par jour',n.missing?'<div class="big">— kcal</div><p class="muted">Complète l’étape précédente si tu veux une estimation.</p>':`<div class="big">${n.kcal.toLocaleString('fr-FR')} kcal</div><p><b>Protéines : ${n.protein} g</b></p><p class="muted">${n.deficit?'Avec un déficit doux. ':n.loss&&!n.muscle?'Sans déficit. ':''}Une estimation, pas un avis médical.</p>`);
return mark+ckCard('Afficher les calories',ckChips('calories',['Oui','Les masquer']))
+ckCard('Pour toi',list.length?list.map(r=>`<div class="li"><span class="grow"><b>${E(r.name)}</b><br><span class="muted">${r.time} min${r.gear.includes('Four')?'':' · sans four'}</span></span></div>`).join(''):'<p class="muted">Aucune recette ne correspond pour l’instant. Le catalogue va s’agrandir.</p>')}
const ckNeeded=()=>ui.ck2!=null||(!CUI().done&&!CUI().later);
function ckView(){const i=Math.min(ui.ck2??0,CK_STEPS.length),S=CK_STEPS[i]||{t:'Tes recettes sont prêtes.',s:'Choisies selon ton envie, ton régime et tes goûts.',body:ckSummary};
document.body.classList.add('onb-on','ck-on');
return`<div class="onb wide"><div class="top"><button class="ghost" data-act="${i?'ckGo':'ckBack'}" data-v="${i-1}">‹ Retour</button><button class="ghost" data-act="ckLater">Plus tard</button></div>${i<CK_STEPS.length?`<div class="steps">${CK_STEPS.map((_,k)=>`<button type="button" class="${k<=i?'on':''}" ${CUI().done||k<i?`data-act="ckGo" data-v="${k}"`:'disabled'} aria-label="Étape ${k+1}"></button>`).join('')}</div><p class="muted obnum">Étape ${i+1} sur ${CK_STEPS.length}</p>`:''}<h1>${S.t}</h1><p>${S.s}</p><div class="obody">${S.body()}</div><button class="go" data-act="ckGo" data-v="${i+1}">${i===CK_STEPS.length?'Voir mes recettes':'Continuer'}</button>${S.skip?`<button class="ghost obskip" data-act="ckGo" data-v="${i+1}">Passer</button>`:''}</div>`}
const ckTop=()=>setTimeout(()=>scrollTo(0,0));
ACT.ckOpen=()=>{ui.ck2=0;ui.rc=null;ui.filter.fit='Repas';ckTop()};
ACT.ckBack=()=>{ui.ck2=null;if(!CUI().done)location.hash='dashboard';ckTop()};
ACT.ckLater=()=>{ui.ck2=null;if(!CUI().done)set('life.cuisine.later',true);ckTop()};
ACT.ckGo=d=>{const to=+d.v;ckTop();if(to<=CK_STEPS.length){ui.ck2=Math.max(0,to);return}
ui.ck2=null;const p=parseInt(CUI().people,10);if(p)set('life.portions',p);set('life.cuisine.done',true);ui.rc={...rc0()}};
ACT.ckSel=d=>{const p='life.cuisine.'+d.k,cur=get(p);if(!d.m)return set(p,cur===d.v?'':d.v);
const a=cur||[];set(p,a.includes(d.v)?a.filter(x=>x!==d.v):[...a,d.v])};
