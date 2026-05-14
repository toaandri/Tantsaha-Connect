
const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const Utilisateur = require('../models/User');
const ReinitialiserMotDePasse = require('../models/ReinitialiserMotDePasse');
const logger = require('winston');

// ENDPOINT: Inscription
exports.inscription = async (req, res) => {
  try {
    const { nom, email, motdepasse, confirmationMotdepasse, region, langue } = req.body;

    // Validation des données
    if (!nom || !email || !motdepasse || !region) {
      return res.status(400).json({
        erreur: 'Tsy maintsy fenoina ny anarana, email, tenimiafina, ary faritra'
      });
    }

    // Vérifier que les mots de passe correspondent
    if (motdepasse !== confirmationMotdepasse) {
      return res.status(400).json({
        erreur: 'Les mots de passe ne correspondent pas'
      });
    }

    // Vérifier la longueur du mot de passe
    if (motdepasse.length < 6) {
      return res.status(400).json({
        erreur: 'Le mot de passe doit contenir au moins 6 caractères'
      });
    }

    // Vérifier si l'email existe déjà
    const utilisateurExistant = await Utilisateur.findOne({
      where: { email }
    });

    if (utilisateurExistant) {
      return res.status(409).json({
        erreur: 'Cet email est déjà utilisé'
      });
    }

    // Hasher le mot de passe
    const salt = await bcryptjs.genSalt(10);
    const motdepasseHashe = await bcryptjs.hash(motdepasse, salt);

    // Créer l'utilisateur
    const nouvelUtilisateur = await Utilisateur.create({
      nom,
      email,
      motdepasse: motdepasseHashe,
      region,
      langue: langue || 'mg'
    });

    // Générer le token JWT
    const token = jwt.sign(
      { id: nouvelUtilisateur.id, email: nouvelUtilisateur.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '30d' }
    );

    // Répondre
    res.status(201).json({
      message: 'Compte créé avec succès',
      utilisateur: {
        id: nouvelUtilisateur.id,
        nom: nouvelUtilisateur.nom,
        email: nouvelUtilisateur.email,
        region: nouvelUtilisateur.region,
        langue: nouvelUtilisateur.langue
      },
      token
    });

    logger.info(`Nouvel utilisateur inscrit: ${email}`);
  } catch (erreur) {
    console.error('Erreur inscription:', erreur);
    res.status(500).json({
      erreur: 'Erreur lors de l\'inscription: ' + erreur.message
    });
  }
};

// ENDPOINT: Connexion
exports.connexion = async (req, res) => {
  try {
    const { email, motdepasse } = req.body;

    // Validation
    if (!email || !motdepasse) {
      return res.status(400).json({
        erreur: 'Email et mot de passe requis'
      });
    }

    // Trouver l'utilisateur
    const utilisateur = await Utilisateur.findOne({
      where: { email }
    });

    if (!utilisateur) {
      return res.status(401).json({
        erreur: 'Email ou mot de passe incorrect'
      });
    }

    // Vérifier le mot de passe
    const motdepasseValide = await bcryptjs.compare(motdepasse, utilisateur.motdepasse);

    if (!motdepasseValide) {
      return res.status(401).json({
        erreur: 'Email ou mot de passe incorrect'
      });
    }

    // Générer le token JWT
    const token = jwt.sign(
      { id: utilisateur.id, email: utilisateur.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '30d' }
    );

    res.json({
      message: 'Connexion réussie',
      utilisateur: {
        id: utilisateur.id,
        nom: utilisateur.nom,
        email: utilisateur.email,
        region: utilisateur.region,
        langue: utilisateur.langue
      },
      token
    });

    logger.info(`Utilisateur connecté: ${email}`);
  } catch (erreur) {
    console.error('Erreur connexion:', erreur);
    res.status(500).json({
      erreur: 'Erreur lors de la connexion: ' + erreur.message
    });
  }
};

// ENDPOINT: Rafraîchir le token
exports.rafraichirToken = async (req, res) => {
  try {
    const utilisateurId = req.idUtilisateur;

    // Trouver l'utilisateur
    const utilisateur = await Utilisateur.findByPk(utilisateurId);

    if (!utilisateur) {
      return res.status(404).json({
        erreur: 'Utilisateur non trouvé'
      });
    }

    // Générer un nouveau token
    const token = jwt.sign(
      { id: utilisateur.id, email: utilisateur.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '30d' }
    );

    res.json({
      message: 'Token rafraîchi',
      token
    });
  } catch (erreur) {
    res.status(500).json({
      erreur: 'Erreur: ' + erreur.message
    });
  }
};

// ENDPOINT: Demander réinitialisation mot de passe
exports.demanderReinitialisationMotdepasse = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        erreur: 'Email requis'
      });
    }

    // Trouver l'utilisateur
    const utilisateur = await Utilisateur.findOne({
      where: { email }
    });

    if (!utilisateur) {
      // Ne pas révéler si l'email existe (sécurité)
      return res.json({
        message: 'Si cet email existe, vous recevrez un lien de réinitialisation'
      });
    }

    // Générer un token unique
    const tokenRenitialisation = jwt.sign(
      { id: utilisateur.id, type: 'reinit' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    // Sauvegarder la demande
    const dateExpiration = new Date();
    dateExpiration.setHours(dateExpiration.getHours() + 1);

    await ReinitialiserMotDePasse.create({
      idUtilisateur: utilisateur.id,
      token: tokenRenitialisation,
      dateExpiration
    });

    // Construire le lien de réinitialisation
    const lienRenitialisation = `${process.env.URL_FRONTEND}/reinitialiser-motdepasse?token=${tokenRenitialisation}`;

    // Envoyer l'email
    await envoyerEmailRenitialisation(utilisateur.email, utilisateur.nom, lienRenitialisation);

    res.json({
      message: 'Si cet email existe, vous recevrez un lien de réinitialisation'
    });

    logger.info(`Demande réinitialisation pour: ${email}`);
  } catch (erreur) {
    console.error('Erreur réinitialisation:', erreur);
    res.status(500).json({
      erreur: 'Erreur: ' + erreur.message
    });
  }
};

// ENDPOINT: Réinitialiser le mot de passe
exports.reinitialisationMotdepasse = async (req, res) => {
  try {
    const { token, nouveauMotdepasse, confirmationMotdepasse } = req.body;

    if (!token || !nouveauMotdepasse) {
      return res.status(400).json({
        erreur: 'Token et nouveau mot de passe requis'
      });
    }

    // Vérifier que les mots de passe correspondent
    if (nouveauMotdepasse !== confirmationMotdepasse) {
      return res.status(400).json({
        erreur: 'Les mots de passe ne correspondent pas'
      });
    }

    // Vérifier la longueur
    if (nouveauMotdepasse.length < 6) {
      return res.status(400).json({
        erreur: 'Le mot de passe doit contenir au moins 6 caractères'
      });
    }

    // Vérifier le token
    const demande = await ReinitialiserMotDePasse.findOne({
      where: { token }
    });

    if (!demande) {
      return res.status(400).json({
        erreur: 'Token invalide ou expiré'
      });
    }

    // Vérifier si le token n'a pas expiré
    if (new Date(demande.dateExpiration) < new Date()) {
      return res.status(400).json({
        erreur: 'Token expiré'
      });
    }

    // Vérifier si le token n'a pas déjà été utilisé
    if (demande.utilise) {
      return res.status(400).json({
        erreur: 'Ce lien a déjà été utilisé'
      });
    }

    // Trouver l'utilisateur
    const utilisateur = await Utilisateur.findByPk(demande.idUtilisateur);

    if (!utilisateur) {
      return res.status(404).json({
        erreur: 'Utilisateur non trouvé'
      });
    }

    // Hasher le nouveau mot de passe
    const salt = await bcryptjs.genSalt(10);
    const motdepasseHashe = await bcryptjs.hash(nouveauMotdepasse, salt);

    // Mettre à jour le mot de passe
    await utilisateur.update({
      motdepasse: motdepasseHashe
    });

    // Marquer la demande comme utilisée
    await demande.update({
      utilise: true
    });

    res.json({
      message: 'Mot de passe réinitialisé avec succès'
    });

    logger.info(`Mot de passe réinitialisé pour: ${utilisateur.email}`);
  } catch (erreur) {
    console.error('Erreur réinitialisation:', erreur);
    res.status(500).json({
      erreur: 'Erreur: ' + erreur.message
    });
  }
};


exports.verifierToken = async (req, res) => {
  try {

    const utilisateur = await Utilisateur.findByPk(req.idUtilisateur, {
      attributes: ['id', 'nom', 'email', 'region', 'langue']
    });
    
    if (!utilisateur) {
      return res.status(404).json({
        erreur: 'Utilisateur non trouvé'
      });
    }

    res.json({
      valide: true,
      utilisateur: {
        id: utilisateur.id,
        nom: utilisateur.nom,
        email: utilisateur.email,
        region: utilisateur.region,
        langue: utilisateur.langue
      }
    });
  } catch (erreur) {
    res.status(500).json({
      erreur: 'Erreur: ' + erreur.message
    });
  }
};

