/* catalogue de recettes : quantités et macros pour UNE portion (valeurs indicatives).
   ing : [nom, quantité, unité, rayon]. photo : chemin d'image facultatif (ex. 'recettes/kebab-bowl.webp').
   CRITÈRES obligatoires pour chaque recette (utilisés par cuisine.js) :
   protein : 'viande', 'porc', 'poisson' ou '' · vegan : aucun produit animal ·
   allergens : parmi Gluten, Lactose, Œufs, Arachides, Fruits à coque, Poisson, Crustacés, Soja, Sésame (au moindre doute, l'indiquer) ·
   gear : équipement indispensable (Plaques, Four, Micro-ondes, Air fryer, Mixeur, Robot cuiseur) ·
   likes : familles d'aliments (Poulet, Bœuf, Poisson, Pâtes, Riz, Légumes, Fromage, Œufs, Légumineuses, Fruits).
*/
const AISLES=['Fruits et légumes','Viandes et poissons','Produits laitiers et œufs','Épicerie','Surgelés','Boissons','Autres'];
const[FL,VP,PL,EP]=AISLES;
const RECIPES=[
{id:'kebab',protein:'viande',vegan:false,allergens:['Lactose','Œufs','Gluten','Soja'],gear:['Plaques'],likes:['Légumes','Fromage'],name:'Kebab bowl',time:17,tags:['Protéinée'],kcal:645,p:39,c:14,f:48,color:'#e3b48a',photo:'recettes/kebab-bowl.webp',
ing:[['Viande à kebab',150,'g',VP],['Sauce pita',30,'g',EP],['Huile d’olive',1,'c. à s.',EP],['Feta',30,'g',PL],['Tomates cerises',100,'g',FL],['Concombre',100,'g',FL],['Oignon rouge',30,'g',FL]],
steps:['Couper le concombre en dés, les tomates en deux et l’oignon en fines lamelles.','Chauffer l’huile d’olive dans une poêle.','Cuire la viande et l’oignon ensemble 5 à 7 minutes en remuant.','Mettre la viande, l’oignon, les tomates et le concombre dans un bol.','Émietter la feta, ajouter la sauce et servir.']},
{id:'veloute',protein:'',vegan:false,allergens:['Gluten','Lactose','Fruits à coque'],gear:['Plaques','Mixeur'],likes:['Légumes','Fromage'],name:'Velouté de potimarron et tartines',time:35,tags:['Végé'],kcal:780,p:23,c:80,f:41,color:'#eaa645',photo:'recettes/veloute-potimarron.webp',
ing:[['Potimarron',300,'g',FL],['Oignon',.5,'',FL],['Huile d’olive',1,'c. à s.',EP],['Bouillon de légumes',250,'ml',EP],['Crème fraîche',1,'c. à s.',PL],['Graines de courge',5,'g',EP],['Pain de campagne',80,'g',EP],['Fromage de chèvre frais',40,'g',PL],['Miel',1,'c. à c.',EP],['Noix',10,'g',EP]],
steps:['Laver le potimarron, l’épépiner et le couper en cubes (la peau se mange).','Faire revenir l’oignon émincé 3 minutes dans l’huile.','Ajouter le potimarron et le bouillon, couvrir et cuire 20 minutes.','Mixer, saler, poivrer, puis ajouter la crème et les graines de courge sur le dessus.','Griller le pain, tartiner le chèvre, ajouter les noix concassées et le miel.']},
{id:'fondant',protein:'',vegan:false,allergens:['Gluten','Lactose','Œufs','Soja'],gear:['Four'],likes:[],name:'Fondant au chocolat',time:22,tags:['Végé','Dessert'],kcal:655,p:11,c:46,f:47,color:'#b98a6a',photo:'recettes/fondant-chocolat.webp',
ing:[['Chocolat noir',50,'g',EP],['Beurre',25,'g',PL],['Sucre',20,'g',EP],['Œuf',1,'',PL],['Farine',10,'g',EP]],
steps:['Préchauffer le four à 200 °C.','Faire fondre le chocolat et le beurre au bain-marie, à feu très doux.','Fouetter l’œuf avec le sucre.','Ajouter le chocolat fondu, puis la farine.','Verser dans un ramequin beurré.','Enfourner 10 à 12 minutes : le dessus est pris, le cœur reste tremblotant.','Laisser reposer 2 minutes avant de déguster.']}];
