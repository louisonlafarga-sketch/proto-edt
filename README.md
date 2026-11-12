# wimi-workspaces

Création d'espaces de travail Wimi (un par un ou par import CSV) via l'API Wimi.
Aucun secret dans ce projet : chaque utilisateur saisit ses propres informations de connexion dans la page.
Le Worker ne stocke rien et ne journalise aucun corps de requête : il relaie seulement trois actions vers https://api.wimi.pro
(auth.user.Login, main.account.GetCategories, main.project.Create).

Format CSV : colonnes `categorie` et `espace_de_travail`, plus `taches_csv`, `documents`, `dossiers` (facultatives, plusieurs éléments séparés par `|`). Séparateur `;` ou `,`.
Redéployer après modification : `npm run deploy` (ou push sur GitHub si le dépôt est relié à Cloudflare).
