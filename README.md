# NetShield : TP1 Technologies du Web + questions supplémentaires

Site NetShield (HTML, CSS, Bootstrap) servi par Node.js et Express.
Dans le code, chaque ajout est repéré par un commentaire **`QUESTION X`**.

## Lancer le projet (Windows, VS Code)
Node.js **22.5 ou plus récent** est nécessaire, à cause du module `node:sqlite` de la question 3.

```
npm.cmd install        (installe les dépendances)
npm.cmd run dev        (lance le serveur avec nodemon)
```
Ouvrir ensuite http://localhost:3000

> Avec PowerShell, écrire `npm.cmd` au lieu de `npm` si l'exécution des scripts est bloquée.
> Au démarrage, le message `ExperimentalWarning: SQLite is an experimental feature` est normal.

## Fichiers du projet
| Fichier | Rôle | Question |
|---|---|---|
| `app.js` | serveur Express : routes, page 404, /user, formulaire, /messages | Base, Q1, Q2, Q3 |
| `database.js` | base SQLite : création de la table, INSERT, SELECT | Q3 |
| `verifier-bd.js` | affiche la table `messages` dans le terminal | Q3 |
| `public/404.html` | page d'erreur 404 personnalisée | Q1 (et Q4) |
| `public/contact.html` | formulaire relié au serveur (`action="/contact" method="POST"`) | Q3 |
| `public/style.css` | styles ajoutés en fin de fichier | Q1, Q2, Q3 |
| `firebase.json` | configuration de Firebase Hosting | Q4 |
| `.github/workflows/pages.yml` | publication automatique sur GitHub Pages | Q4 |
| `deploy/apache-netshield.conf` et `deploy/installer-apache.sh` | hébergement Apache sur la MV Linux | Q4 |
| `deploy/nginx-netshield.conf` et `deploy/installer-nginx.sh` | hébergement Nginx sur la MV Linux | Q4 |

---

## Question 1 : page d'erreur 404 (3 pts)
- `public/404.html` : page d'erreur au design du site.
- Dans `app.js`, le **dernier** middleware est `app.use((req, res) => res.status(404).sendFile(...404.html))`.
  Express teste les routes dans l'ordre : seules les URL qu'aucune route n'a traitées arrivent jusqu'à lui.

**Test :** ouvrir http://localhost:3000/abc. La page 404 s'affiche, et F12 → Réseau → État indique **404 Not Found**.
On peut aussi taper dans un terminal : `curl.exe -I http://localhost:3000/abc`.

## Question 2 : page /user/{user_name} (3 pts)
- La route `app.get('/user/:user_name', ...)` utilise un **paramètre de route**, lu avec `req.params.user_name`.
- La page est générée par le serveur (`res.send`) avec le gabarit `pageNetShield()`.
- Le nom est **échappé** par la fonction `echapper()` avant d'être affiché, ce qui protège contre les attaques XSS.

**Test :** ouvrir http://localhost:3000/user/Amine puis http://localhost:3000/user/Sara.

## Question 3 : base de données SQL (6 pts)
- **SQLite** (intégré à Node.js) : la base est le fichier `data/netshield.db`, créé automatiquement.
- La table `messages` a les colonnes `id`, `nom`, `email`, `sujet`, `message` et `date`.
- Le formulaire envoie un POST sur `/contact`. Le serveur :
  1. **valide** les données ;
  2. fait un **INSERT** avec une requête préparée (`?`), ce qui protège contre l'injection SQL ;
  3. **redirige** vers `/contact?statut=ok`, qui affiche une alerte verte.

**Vérification du fonctionnement :**
1. Envoyer un message depuis http://localhost:3000/contact.
2. Ouvrir http://localhost:3000/messages : le message apparaît dans le tableau.
3. Arrêter le serveur, puis taper `npm.cmd run verifier` : la table s'affiche dans le terminal. Les données sont donc bien enregistrées dans la base et restent après l'arrêt du serveur.

## Question 4 : héberger le site statique (frontend uniquement)
Seul le dossier `public/` est publié : il n'y a pas de Node.js sur ces hébergeurs.
Les routes `/user/...`, `/messages` et l'enregistrement du formulaire n'y fonctionnent donc pas. C'est normal pour un site statique.

### GitHub Pages (2 pts)
1. Créer un dépôt public sur GitHub et y envoyer le projet (sans `node_modules`).
2. Aller dans **Settings → Pages → Source : GitHub Actions**.
3. Le workflow `.github/workflows/pages.yml` publie le dossier `public/` à chaque push.
   L'avancement se suit dans l'onglet **Actions**.
4. Adresse du site : `https://<pseudo>.github.io/<nom-du-depot>/`

### Firebase Hosting (2 pts)
1. Créer un projet sur https://console.firebase.google.com
2. Taper les commandes :
   ```
   npx.cmd firebase-tools login
   npx.cmd firebase-tools deploy --only hosting --project <id-du-projet>
   ```
   `firebase.json` est déjà prêt : il indique le dossier `public`, et `cleanUrls` permet d'ouvrir `/about` sans `.html`.
3. Adresse du site : `https://<id-du-projet>.web.app`

### Apache ou Nginx sur la MV Linux (6 pts)
Copier le projet dans la machine virtuelle (Ubuntu ou Debian), puis, depuis le dossier du projet :
```
sudo bash deploy/installer-apache.sh     # Apache
# ou
sudo bash deploy/installer-nginx.sh      # Nginx (n'en choisir qu'un : les deux utilisent le port 80)
```
Le script installe le serveur web, copie `public/` dans `/var/www/netshield`, active la configuration
(avec la page 404 personnalisée), vérifie la configuration (`apache2ctl configtest` ou `nginx -t`) et redémarre le service.

**Test :** ouvrir `http://localhost` dans la MV, ou `http://<IP-de-la-MV>` depuis Windows (trouver l'IP avec `ip a`).
