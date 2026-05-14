const express = require('express');
const authentificationController = require('../controllers/authentificationController');
const { authenticate } = require('../middleware/auth');

const routeur = express.Router();

// Route publique: Inscription
routeur.post('/inscription', authentificationController.inscription);

// Route publique: Connexion
routeur.post('/connexion', authentificationController.connexion);

// Route publique: Demander réinitialisation
routeur.post('/demander-reinit', authentificationController.demanderReinitialisationMotdepasse);

// Route publique: Réinitialiser mot de passe
routeur.post('/reinitialiser-motdepasse', authentificationController.reinitialisationMotdepasse);

// Routes protégées (nécessitent token)
routeur.post('/rafraichir-token', authenticate, authentificationController.rafraichirToken);

routeur.get('/verifier', authenticate, authentificationController.verifierToken);

module.exports = routeur;