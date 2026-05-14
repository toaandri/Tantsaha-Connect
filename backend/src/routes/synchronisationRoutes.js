const express = require('express');
const synchronisationController = require('../controllers/synchronisationController');
const { validerToken } = require('../middleware/auth');

const routeur = express.Router();

routeur.use(validerToken);

routeur.get('/file', synchronisationController.obtenirFileAttente);

routeur.post('/file', synchronisationController.ajouterFileAttente);

routeur.post('/synchroniser', synchronisationController.synchroniserFileAttente);

routeur.get('/tache/:id', synchronisationController.obtenirStatutTache);

routeur.delete('/tache/:id', synchronisationController.supprimerTache);

module.exports = routeur;
