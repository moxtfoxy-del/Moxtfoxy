/*
 * =====================================================================
 * NetShield - TP1 Technologies du Web : serveur Node.js / Express
 * ---------------------------------------------------------------------
 * Partie de base du TP : fichiers statiques + routes /, /about, /contact
 *
 * Questions supplémentaires (repérées par "QUESTION X" dans le code) :
 *   QUESTION 1 : page d'erreur 404 personnalisée ............. (en bas du fichier)
 *   QUESTION 2 : page personnalisée /user/{user_name} ......... route GET /user/:user_name
 *   QUESTION 3 : base de données SQL (SQLite) du formulaire ... routes POST /contact et GET /messages
 *                                                               (+ fichiers database.js et verifier-bd.js)
 *   QUESTION 4 : hébergement statique ......................... voir firebase.json, .github/ et deploy/
 * =====================================================================
 */
const express = require('express');
const path = require('path');

// QUESTION 3 : module de la base de données (voir database.js)
const { ajouterMessage, listerMessages } = require('./database');

const app = express();

// QUESTION 3 : middleware qui lit les données d'un formulaire HTML envoyé en POST
// (format "application/x-www-form-urlencoded") et les place dans req.body.
// Sans cette ligne, req.body serait vide (undefined).
app.use(express.urlencoded({ extended: false }));

// Fichiers statiques (HTML, CSS, images) du dossier public
app.use(express.static(path.join(__dirname, 'public')));


/* ---------------------------------------------------------------------
 * Fonctions utilitaires (utilisées par les QUESTIONS 2 et 3)
 * ------------------------------------------------------------------- */

// Sécurité : "échappe" les caractères spéciaux HTML.
// Si quelqu'un tape <script>...</script> dans l'URL ou dans le formulaire,
// le texte est affiché tel quel au lieu d'être exécuté (protection contre le XSS).
function echapper(texte) {
  return String(texte ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

// Gabarit commun : construit une page complète avec l'en-tête et le pied de page
// NetShield, pour les pages générées par le serveur (QUESTIONS 2 et 3).
// Les liens commencent par "/" pour fonctionner même depuis /user/... (chemin à 2 niveaux).
function pageNetShield(titre, contenu) {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>NetShield | ${titre}</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link href="https://stackpath.bootstrapcdn.com/bootstrap/4.5.2/css/bootstrap.min.css" rel="stylesheet">
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <header>
    <nav class="navbar navbar-expand-lg navbar-dark site-header">
      <div class="container">
        <a class="navbar-brand brand" href="/"><span class="brand-icon">N</span> NET<span>SHIELD</span></a>
        <button class="navbar-toggler" type="button" data-toggle="collapse" data-target="#mainNav" aria-controls="mainNav" aria-expanded="false" aria-label="Afficher le menu">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="mainNav">
          <ul class="navbar-nav ml-auto align-items-lg-center">
            <li class="nav-item"><a class="nav-link" href="/">Accueil</a></li>
            <li class="nav-item"><a class="nav-link" href="/about">À propos</a></li>
            <li class="nav-item"><a class="nav-link" href="/contact">Contact</a></li>
          </ul>
          <a class="nav-cta" href="/contact">Parlons de votre projet <span>↗</span></a>
        </div>
      </div>
    </nav>
  </header>
  <main>
${contenu}
  </main>
  <footer class="site-footer">
    <div class="container footer-inner">
      <a class="brand footer-brand" href="/"><span class="brand-icon">N</span> NET<span>SHIELD</span></a>
      <p>Protéger vos réseaux, sécuriser votre avenir.</p>
      <div class="footer-bottom d-flex flex-column flex-md-row justify-content-between">
        <span>© 2026 NetShield. Tous droits réservés.</span>
        <span>Cybersécurité · Réseaux · Infrastructures IT</span>
      </div>
    </div>
  </footer>
  <script src="https://code.jquery.com/jquery-3.5.1.slim.min.js"></script>
  <script src="https://stackpath.bootstrapcdn.com/bootstrap/4.5.2/js/bootstrap.bundle.min.js"></script>
</body>
</html>`;
}


/* ---------------------------------------------------------------------
 * Routes des pages (partie de base du TP)
 * ------------------------------------------------------------------- */
app.get('/gg', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/index.html'));
});

app.get('/about', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/about.html'));
});

app.get('/contact', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/contact.html'));
});


/* =====================================================================
 * QUESTION 2 : page personnalisée pour chaque /user/{user_name}
 * ---------------------------------------------------------------------
 * ":user_name" est un PARAMÈTRE DE ROUTE : il accepte n'importe quelle valeur.
 *   /user/Amine  ->  req.params.user_name === "Amine"
 *   /user/Sara   ->  req.params.user_name === "Sara"
 * Une seule route suffit donc pour une infinité d'utilisateurs :
 * la page est générée dynamiquement par le serveur (res.send).
 * ===================================================================== */
app.get('/user/:user_name', (req, res) => {
  const nomBrut = req.params.user_name;           // valeur lue dans l'URL
  const nom = echapper(nomBrut);                  // sécurité XSS avant de l'afficher
  const initiale = echapper(nomBrut.charAt(0));   // première lettre pour l'avatar
  const date = new Date().toLocaleString('fr-FR');

  res.send(pageNetShield(`Profil de ${nom}`, `
    <!-- QUESTION 2 : contenu généré pour l'utilisateur ${nom} -->
    <section class="page-hero">
      <div class="container">
        <div class="user-avatar">${initiale}</div>
        <div class="eyebrow"><span class="pulse"></span> ESPACE PERSONNEL</div>
        <h1>Bonjour,<br><span>${nom}.</span></h1>
        <p>Bienvenue sur votre page personnelle NetShield. Cette page a été générée
           automatiquement par le serveur à partir de l'adresse /user/${nom}.</p>
      </div>
    </section>
    <section class="section values-section">
      <div class="container">
        <div class="row">
          <div class="col-md-4 mb-4"><div class="user-card"><small>NOM D'UTILISATEUR</small><strong>${nom}</strong></div></div>
          <div class="col-md-4 mb-4"><div class="user-card"><small>ADRESSE DE LA PAGE</small><strong>/user/${nom}</strong></div></div>
          <div class="col-md-4 mb-4"><div class="user-card"><small>PAGE GÉNÉRÉE LE</small><strong>${date}</strong></div></div>
        </div>
        <a class="btn btn-primary mt-3" href="/">Retour à l'accueil <span>→</span></a>
      </div>
    </section>`));
});


/* =====================================================================
 * QUESTION 3 : enregistrer le formulaire de contact dans la base SQL
 * ---------------------------------------------------------------------
 * Le formulaire de contact.html envoie une requête POST vers /contact.
 * 1. on récupère les champs dans req.body (grâce à express.urlencoded) ;
 * 2. on vérifie les données côté serveur (on ne fait jamais confiance au navigateur) ;
 * 3. on insère une ligne dans la table "messages" (INSERT INTO ...) ;
 * 4. on redirige vers /contact?statut=ok (modèle POST -> redirection -> GET :
 *    si l'utilisateur actualise la page, le message n'est pas renvoyé une 2e fois).
 * ===================================================================== */
app.post('/contact', (req, res) => {
  // 1. Lecture des champs (les noms viennent des attributs name="..." du formulaire)
  const nom = (req.body.name || '').trim();
  const email = (req.body.email || '').trim();
  const sujet = (req.body.subject || '').trim();
  const message = (req.body.message || '').trim();

  // 2. Validation côté serveur
  const emailValide = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!nom || !emailValide || !message || nom.length > 100 || sujet.length > 150 || message.length > 5000) {
    // 303 = "See Other" : le navigateur suit la redirection avec une requête GET
    return res.redirect(303, '/contact?statut=erreur');
  }

  // 3. Enregistrement dans la base de données
  const id = ajouterMessage({ nom, email, sujet, message });
  console.log(`[BD] Nouveau message n°${id} enregistré (de : ${nom} <${email}>)`);

  // 4. Redirection vers la page de contact avec un message de confirmation
  res.redirect(303, '/contact?statut=ok');
});


/* =====================================================================
 * QUESTION 3 : vérifier le fonctionnement de la base de données
 * ---------------------------------------------------------------------
 * GET /messages lit toute la table (SELECT * FROM messages) et l'affiche
 * dans un tableau. Si un message envoyé avec le formulaire apparaît ici,
 * c'est la preuve qu'il a bien été enregistré dans la base.
 * (Autre vérification dans le terminal : npm run verifier)
 * ===================================================================== */
app.get('/messages', (req, res) => {
  const messages = listerMessages();

  // Une ligne <tr> du tableau HTML par message enregistré (tout est échappé : sécurité XSS)
  const lignes = messages.map((m) => `
            <tr>
              <td>${m.id}</td>
              <td>${echapper(m.nom)}</td>
              <td>${echapper(m.email)}</td>
              <td>${echapper(m.sujet || '-')}</td>
              <td>${echapper(m.message)}</td>
              <td>${echapper(m.date)}</td>
            </tr>`).join('');

  const tableau = messages.length === 0
    ? '<div class="db-empty">La table est vide. Envoyez un message depuis la page <a href="/contact">Contact</a>.</div>'
    : `<div class="table-responsive">
          <table class="table table-striped db-table">
            <thead><tr><th>ID</th><th>NOM</th><th>E-MAIL</th><th>SUJET</th><th>MESSAGE</th><th>DATE</th></tr></thead>
            <tbody>${lignes}</tbody>
          </table>
        </div>`;

  res.send(pageNetShield('Messages reçus', `
    <!-- QUESTION 3 : contenu de la table "messages" de la base SQLite -->
    <section class="page-hero contact-hero">
      <div class="container">
        <div class="eyebrow"><span class="pulse"></span> BASE DE DONNÉES SQL</div>
        <h1>Messages <span>reçus.</span></h1>
        <p>${messages.length} message(s) enregistré(s) dans la table « messages » (fichier data/netshield.db).</p>
      </div>
    </section>
    <section class="section">
      <div class="container">
        ${tableau}
      </div>
    </section>`));
});


/* =====================================================================
 * QUESTION 1 : page d'erreur 404 personnalisée
 * ---------------------------------------------------------------------
 * Express teste les routes DANS L'ORDRE où elles sont écrites.
 * Ce middleware, placé APRÈS toutes les routes, ne reçoit donc que les
 * requêtes pour lesquelles aucune route n'a répondu (URL inexistante).
 *   - res.status(404) : fixe le code d'état HTTP à 404 "Not Found" ;
 *   - sendFile(...)   : envoie notre page public/404.html.
 * Avant (version d'origine) : res.status(404).send('404 - Page non trouvée')
 * => simple texte brut, sans le design du site.
 * ⚠️ Ce bloc doit TOUJOURS rester le dernier, juste avant app.listen.
 * ===================================================================== */
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'public/404.html'));
});


// Démarrage du serveur
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
  console.log('  QUESTION 1 : http://localhost:3000/une-page-qui-n-existe-pas');
  console.log('  QUESTION 2 : http://localhost:3000/user/Amine');
  console.log('  QUESTION 3 : http://localhost:3000/contact  puis  http://localhost:3000/messages');
});
