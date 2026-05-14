const FileAttente = require('../models/FileAttente');
const Culture = require('../models/Culture');
const Observation = require('../models/Observation');
const { Observation, Culture, User } = require('../models');
// ENDPOINT: Récupérer toutes les tâches en attente
exports.obtenirFileAttente = async (req, res) => {
  try {
    const idUtilisateur = req.idUtilisateurd;

    // Récupérer les tâches en attente ou en erreur
    const taches = await FileAttente.findAll({
      where: {
        idUtilisateur,
        etat: ['en_attente', 'erreur']
      },
      order: [['dateCreation', 'ASC']]
    });

    res.json({
      nombre: taches.length,
      taches: taches
    });
  } catch (erreur) {
    console.error('Erreur récupération file:', erreur);
    res.status(500).json({
      erreur: 'Erreur: ' + erreur.message
    });
  }
};

// ENDPOINT: Ajouter une tâche à la file d'attente
exports.ajouterFileAttente = async (req, res) => {
  try {
    const { type, donnees } = req.body;
    const idUtilisateur = req.idUtilisateur;

    // Valider le type
    const typesValides = [
      'creer_culture',
      'modifier_culture',
      'supprimer_culture',
      'creer_observation',
      'modifier_observation',
      'supprimer_observation'
    ];

    if (!typesValides.includes(type)) {
      return res.status(400).json({
        erreur: 'Type de tâche invalide'
      });
    }

    // Créer la tâche
    const tache = await FileAttente.create({
      idUtilisateur,
      type,
      donnees,
      etat: 'en_attente'
    });

    res.status(201).json({
      message: 'Tâche ajoutée à la file d\'attente',
      tache
    });
  } catch (erreur) {
    console.error('Erreur ajout file:', erreur);
    res.status(500).json({
      erreur: 'Erreur: ' + erreur.message
    });
  }
};

// ENDPOINT: Synchroniser les tâches en attente
exports.synchroniserFileAttente = async (req, res) => {
  try {
    const idUtilisateur = req.idUtilisateur;

    // Récupérer les tâches en attente
    const taches = await FileAttente.findAll({
      where: {
        idUtilisateur,
        etat: 'en_attente'
      },
      order: [['dateCreation', 'ASC']]
    });

    const resultats = {
      reussis: 0,
      echoues: 0,
      details: []
    };

    // Traiter chaque tâche
    for (const tache of taches) {
      try {
        // Marquer en cours
        await tache.update({
          etat: 'en_cours',
          dateModification: new Date()
        });

        // Exécuter l'opération selon le type
        let resultat;
        
        if (tache.type === 'creer_culture') {
          resultat = await traiterCreerCulture(tache, idUtilisateur);
        } else if (tache.type === 'modifier_culture') {
          resultat = await traiterModifierCulture(tache, idUtilisateur);
        } else if (tache.type === 'supprimer_culture') {
          resultat = await traiterSupprimerCulture(tache, idUtilisateur);
        } else if (tache.type === 'creer_observation') {
          resultat = await traiterCreerObservation(tache, idUtilisateur);
        }

        // Marquer comme succès
        await tache.update({
          etat: 'succes',
          dateSynchro: new Date(),
          dateModification: new Date(),
          tentatives: tache.tentatives + 1
        });

        resultats.reussis++;
        resultats.details.push({
          id: tache.id,
          type: tache.type,
          etat: 'succes'
        });
      } catch (erreur) {
        // Marquer comme erreur
        await tache.update({
          etat: 'erreur',
          derniereErreur: erreur.message,
          tentatives: tache.tentatives + 1,
          dateModification: new Date()
        });

        resultats.echoues++;
        resultats.details.push({
          id: tache.id,
          type: tache.type,
          etat: 'erreur',
          erreur: erreur.message
        });
      }
    }

    res.json({
      message: 'Synchronisation terminée',
      resultats
    });
  } catch (erreur) {
    console.error('Erreur synchronisation:', erreur);
    res.status(500).json({
      erreur: 'Erreur: ' + erreur.message
    });
  }
};

// Fonction utilitaire: Traiter la création de culture
async function traiterCreerCulture(tache, idUtilisateur) {
  const { typeculture, fieldName, plantDate, fieldArea, latitude, longitude } = tache.donnees;

  // Calculer la date de récolte
  const CULTURE_dureeS = {
    riz: 120, mais: 90, carotte: 75, tomate: 70, haricot: 60,
    manioc: 270, arachide: 120, oignon: 150, patate_douce: 100
  };

  const duree = CULTURE_dureeS[typeculture] || 90;
  const dateP = new Date(plantDate);
  const estimatedHarvestDate = new Date(dateP);
  estimatedHarvestDate.setDate(estimatedHarvestDate.getDate() + duree);

  const culture = await Culture.create({
    idUtilisateur,
    typeculture,
    fieldName,
    plantDate: dateP,
    estimatedHarvestDate,
    fieldArea,
    latitude,
    longitude,
    status: 'semis'
  });

  return culture;
}

async function traiterModifierCulture(tache, idUtilisateur) {
  const { cultureId, status } = tache.donnees;

  const culture = await Culture.findOne({
    where: { id: cultureId, idUtilisateur: idUtilisateur }
  });

  if (!culture) {
    throw new Error('Culture non trouvée');
  }

  culture.statut = status;
  await culture.save();

  return culture;
}

async function traiterSupprimerCulture(tache, idUtilisateur) {
  const { cultureId } = tache.donnees;

  const culture = await Culture.findOne({
    where: { id: cultureId, idUtilisateur: idUtilisateur }
  });

  if (!culture) {
    throw new Error('Culture non trouvée');
  }

  await culture.destroy();

  return { message: 'Culture supprimée' };
}

// Fonction utilitaire: Traiter la création d'observation
async function traiterCreerObservation(tache, idUtilisateur) {
  const { cultureId, type, description, severity, imageUrl } = tache.donnees;

  const observation = await Observation.create({
    idUtilisateur,
    cultureId,
    type,
    description,
    severity,
    imageUrl,
    date: new Date()
  });

  return observation;
}

exports.obtenirStatutTache = async (req, res) => {
  try {
    const { id } = req.params;
    const idUtilisateur = req.idUtilisateur;

    const tache = await FileAttente.findOne({
      where: { id, idUtilisateur }
    });

    if (!tache) {
      return res.status(404).json({
        erreur: 'Tâche non trouvée'
      });
    }

    res.json(tache);
  } catch (erreur) {
    res.status(500).json({
      erreur: 'Erreur: ' + erreur.message
    });
  }
};

// ENDPOINT: Supprimer une tâche (une fois synchronisée)
exports.supprimerTache = async (req, res) => {
  try {
    const { id } = req.params;
    const idUtilisateur = req.idUtilisateur;

    const tache = await FileAttente.findOne({
      where: { id, idUtilisateur }
    });

    if (!tache) {
      return res.status(404).json({
        erreur: 'Tâche non trouvée'
      });
    }

    // Ne supprimer que si elle est en succès
    if (tache.etat !== 'succes') {
      return res.status(400).json({
        erreur: 'Impossible de supprimer une tâche non-synchronisée'
      });
    }

    await tache.destroy();

    res.json({
      message: 'Tâche supprimée'
    });
  } catch (erreur) {
    res.status(500).json({
      erreur: 'Erreur: ' + erreur.message
    });
  }
};
