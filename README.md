# ME

Espace personnel pour piloter 2027. Site statique, connexion Google et données dans Supabase (synchronisées entre appareils).

## Installation (une seule fois)
1. Supabase > SQL Editor > New query : coller `supabase.sql`, puis « Run ».
2. GitHub : créer un dépôt, y déposer le contenu de ce dossier.
3. Dépôt > Settings > Pages > « Deploy from a branch », `main`, `/ (root)`.
4. Supabase > Authentication > URL Configuration > Redirect URLs : ajouter l'adresse du site (ne pas modifier « Site URL »).
5. Ouvrir le site, se connecter, puis Dashboard > « Mes données » > « Restaurer » > `me-sauvegarde.json`.

**Ne jamais ajouter la sauvegarde au dépôt** : elle contient le budget.

## À savoir
- Une connexion internet est nécessaire.
- La police Switzer vient de Fontshare (sa licence interdit de publier les fichiers dans un dépôt).
- La clé `sb_publishable_…` dans `cloud.js` est publique par nature. La clé `service_role` ne doit jamais y figurer.
