/*
 * =====================================================================
 * QUESTION 3 : Vérifier le fonctionnement de la base de données
 * ---------------------------------------------------------------------
 * Ce petit programme lit directement la table "messages" de la base
 * SQLite et affiche son contenu dans le terminal, SANS passer par le site.
 * Cela prouve que les messages envoyés avec le formulaire sont bien
 * enregistrés dans la base (et qu'ils restent après l'arrêt du serveur).
 *
 * Lancement :  npm run verifier      (ou : node verifier-bd.js)
 * =====================================================================
 */
const { listerMessages } = require('./database');

const messages = listerMessages();

console.log(`\nTable "messages" : ${messages.length} message(s) enregistré(s)\n`);

if (messages.length === 0) {
  console.log('La table est vide : envoyez un message avec le formulaire de /contact.\n');
} else {
  // console.table affiche les lignes sous forme de tableau dans le terminal
  console.table(messages);
}
