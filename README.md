# ME

Espace personnel pour piloter 2027. Site statique, connexion Google et données dans Supabase (synchronisées entre appareils).

## Installation (une seule fois)
1. Supabase > SQL Editor > New query : coller `supabase.sql`, puis « Run ».
2. GitHub : créer un dépôt, y déposer le contenu de ce dossier.
3. Dépôt > Settings > Pages > « Deploy from a branch », `main`, `/ (root)`.
4. Supabase > Authentication > URL Configuration > Redirect URLs : ajouter l'adresse du site (ne pas modifier « Site URL »).
5. Ouvrir le site, se connecter, puis « Restaurer ma sauvegarde » sur le premier écran > `me-sauvegarde.json`.

**Ne jamais ajouter la sauvegarde au dépôt** : elle contient le budget.

## Google Agenda (une seule fois)
Dans Google Cloud Console, sur le projet qui sert à la connexion Google :
1. APIs & Services > Library > « Google Calendar API » > Enable.
2. Google Auth Platform > Data Access > Add or remove scopes > ajouter `https://www.googleapis.com/auth/calendar.readonly` > Save.
3. Google Auth Platform > Audience : si le statut est « Testing », ajouter votre adresse dans « Test users ».

L'accès est en lecture seule. Le jeton Google dure environ 1 h : ensuite, « Actualiser » le renouvelle. Les événements restent affichés entre-temps et ne sont gardés que sur l'appareil.

## Installer sur le téléphone
iPhone : ouvrir le site dans Safari > Partager > « Sur l'écran d'accueil ».

## Réglages
On peut y refaire l'onboarding, réinitialiser le suivi ou supprimer toutes ses données. Le compte de connexion reste dans Supabase (il est partagé avec Folio).

## À savoir
- Une connexion internet est nécessaire.
- Aucune installation : des fichiers statiques.
- La police Switzer vient de Fontshare (sa licence interdit de publier les fichiers dans un dépôt).
- La clé `sb_publishable_…` dans `cloud.js` est publique par nature. La clé `service_role` ne doit jamais y figurer.
