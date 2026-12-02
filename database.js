/*
 * =====================================================================
 * QUESTION 3 : Base de données SQL pour le formulaire de contact
 * ---------------------------------------------------------------------
 * Choix : SQLite
 *   - c'est une vraie base de données SQL (CREATE TABLE, INSERT, SELECT...) ;
 *   - toute la base tient dans UN fichier : data/netshield.db ;
 *   - elle est intégrée à Node.js (module "node:sqlite", Node 22.5 ou plus) :
 *     rien à installer, pas de serveur à démarrer, pas besoin d'être administrateur.
 *
 * Ce fichier regroupe tout ce qui touche à la base :
 *   1. ouverture (ou création) du fichier de la base ;
 *   2. création de la table "messages" ;
 *   3. fonctions pour ajouter et lire les messages.
 * Il est utilisé par app.js (serveur) et par verifier-bd.js (vérification).
 * =====================================================================
 */
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

// --- 1. Ouvrir la base (le fichier est créé automatiquement s'il n'existe pas) ---
const dossierData = path.join(__dirname, 'data');
fs.mkdirSync(dossierData, { recursive: true });          // crée le dossier data/ si besoin
const db = new DatabaseSync(path.join(dossierData, 'netshield.db'));

// --- 2. Créer la table "messages" (seulement si elle n'existe pas encore) ---
//   id      : numéro unique, attribué automatiquement (clé primaire)
//   nom     : nom complet saisi dans le formulaire (obligatoire)
//   email   : adresse e-mail (obligatoire)
//   sujet   : sujet du message (facultatif)
//   message : texte du message (obligatoire)
//   date    : date et heure d'enregistrement, remplie automatiquement
db.exec(`
  CREATE TABLE IF NOT EXISTS messages (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,
    nom     TEXT NOT NULL,
    email   TEXT NOT NULL,
    sujet   TEXT,
    message TEXT NOT NULL,
    date    TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
  )
`);

// --- 3. Requêtes préparées ---
// Les "?" sont remplacés par les valeurs au moment de l'exécution.
// C'est la protection contre l'INJECTION SQL : le texte saisi par l'utilisateur
// n'est jamais collé directement dans la requête SQL.
const requeteAjout = db.prepare(
  'INSERT INTO messages (nom, email, sujet, message) VALUES (?, ?, ?, ?)'
);
const requeteListe = db.prepare('SELECT * FROM messages ORDER BY id DESC');

// Ajoute un message dans la table et renvoie son numéro (id)
function ajouterMessage({ nom, email, sujet, message }) {
  const resultat = requeteAjout.run(nom, email, sujet || null, message);
  return Number(resultat.lastInsertRowid);
}

// Renvoie tous les messages, du plus récent au plus ancien
function listerMessages() {
  return requeteListe.all();
}

module.exports = { ajouterMessage, listerMessages };
