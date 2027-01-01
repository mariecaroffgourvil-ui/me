/* Apprendre : les thèmes et les niveaux. Les textes (5 minutes) sont dans lessons.js. */
const THEMES=[['ART_CULTURE','Art et culture'],['HISTOIRE','Histoire et civilisations'],['SCIENCES_NATURE','Sciences et nature'],['PSYCHOLOGIE','Psychologie et comportement'],['PHILOSOPHIE','Philosophie et réflexion'],['GEOGRAPHIE','Géographie et voyages'],['ECONOMIE_FINANCE','Économie et finance'],['TECH_INNOVATION','Technologie et innovation'],['SOCIETE_ACTU','Société et actualité'],['CINEMA_LITTERATURE','Cinéma et littérature'],['MUSIQUE','Musique'],['GASTRONOMIE','Cuisine et gastronomie'],['MODE_LIFESTYLE','Mode et art de vivre'],['BUSINESS','Business et entrepreneuriat'],['LANGUES','Langues et communication']];
const LEVELS=[['deb','Débutant','Je découvre le sujet ou j’en connais très peu.'],['int','Intermédiaire','Je connais les bases et veux approfondir.'],['conf','Confirmé','Je connais bien et veux aller plus loin.']];
/* LESSONS['THEME|niveau'] = [{title:'…',5:'texte'}] ; un paragraphe par ligne, « ## » pour un intertitre */
const LESSONS={};
const themeName=id=>THEMES.find(x=>x[0]===id)?.[1]||id,levelName=id=>LEVELS.find(x=>x[0]===id)?.[1]||'';
const mlCfg=()=>D.work.ml??={topics:[],levels:{},dur:0,history:{}};
