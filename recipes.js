/* catalogue de recettes : quantités et macros pour UNE portion (valeurs indicatives).
   ing : [nom, quantité, unité, rayon]. photo : chemin d'image facultatif (ex. 'recettes/curry.jpg').
   Les recettes ci-dessous sont des exemples, à remplacer par le vrai catalogue. */
const AISLES=['Fruits et légumes','Viandes et poissons','Produits laitiers et œufs','Épicerie','Surgelés','Boissons','Autres'];
const[FL,VP,PL,EP]=AISLES;
const RECIPES=[
{id:'curry',name:'Poulet curry coco',time:30,tags:['Protéinée'],kcal:520,p:38,c:45,f:18,color:'#e8c27a',
ing:[['Blanc de poulet',150,'g',VP],['Lait de coco',100,'ml',EP],['Riz basmati',75,'g',EP],['Oignon',.5,'',FL],['Poivron rouge',.5,'',FL],['Pâte de curry',1,'c. à s.',EP]],
steps:['Faire revenir l’oignon et le poivron.','Ajouter le poulet, le curry puis le lait de coco.','Laisser mijoter 15 minutes et servir avec le riz.']},
{id:'saumon',name:'Saumon, riz, brocolis',time:25,tags:['Protéinée'],kcal:560,p:35,c:52,f:22,color:'#f0b9a0',
ing:[['Pavé de saumon',1,'',VP],['Riz basmati',75,'g',EP],['Brocoli',200,'g',FL],['Citron',.5,'',FL]],
steps:['Cuire le riz.','Cuire le brocoli à la vapeur.','Saisir le saumon 4 minutes par face et arroser de citron.']},
{id:'bowl',name:'Bowl quinoa pois chiches',time:20,tags:['Végé'],kcal:480,p:19,c:62,f:16,color:'#c9d59a',
ing:[['Quinoa',70,'g',EP],['Pois chiches cuits',120,'g',EP],['Concombre',.5,'',FL],['Avocat',.5,'',FL],['Feta',30,'g',PL]],
steps:['Cuire le quinoa et le laisser tiédir.','Couper le concombre et l’avocat.','Assembler avec les pois chiches et la feta.']},
{id:'bolo',name:'Pâtes bolognaise',time:35,tags:[],kcal:610,p:32,c:74,f:19,color:'#e6a58c',
ing:[['Pâtes',90,'g',EP],['Bœuf haché',125,'g',VP],['Coulis de tomate',150,'g',EP],['Oignon',.5,'',FL],['Parmesan',15,'g',PL]],
steps:['Faire revenir l’oignon puis le bœuf.','Ajouter le coulis et laisser mijoter 20 minutes.','Servir sur les pâtes avec le parmesan.']},
{id:'omelette',name:'Omelette aux légumes',time:15,tags:['Végé'],kcal:340,p:22,c:12,f:22,color:'#cfe08a',
ing:[['Œufs',3,'',PL],['Courgette',.5,'',FL],['Poivron rouge',.5,'',FL],['Parmesan',15,'g',PL]],
steps:['Faire sauter les légumes en dés.','Verser les œufs battus.','Cuire à feu doux et parsemer de parmesan.']},
{id:'porridge',name:'Porridge banane',time:10,tags:['Végé','Petit-déj'],kcal:390,p:14,c:60,f:10,color:'#ead9a8',
ing:[['Flocons d’avoine',60,'g',EP],['Lait',200,'ml',PL],['Banane',1,'',FL],['Miel',1,'c. à c.',EP]],
steps:['Chauffer l’avoine dans le lait en remuant.','Ajouter la banane en rondelles et le miel.']}];
