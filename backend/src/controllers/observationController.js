const Observation = require('../models/Observation');
const Culture = require('../models/Culture');

exports.createObservation = async (req, res) => {
  try {
    const { cultureId, type, description, severity, imageUrl } = req.body;
    const idUtilisateur = req.idUtilisateur;

    const culture = await Culture.findOne({
      where: { id: cultureId, idUtilisateur }
    });

    if (!culture) {
      return res.status(404).json({ 
        error: 'Culture non trouvée' 
      });
    }

    const observation = await Observation.create({
      idUtilisateur,
      idCulture: cultureId,
      type,
      description,
      severite :severity || null,
      urlImage: imageUrl || null,
      date: new Date()
    });

    res.status(201).json({
      message: 'Observation créée',
      observation
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Erreur: ' + error.message 
    });
  }
};

exports.getObservationsByCulture = async (req, res) => {
  try {
    const { cultureId } = req.params;
    const idUtilisateur = req.idUtilisateur;

    const culture = await Culture.findOne({
      where: { id: cultureId, idUtilisateur}
    });

    if (!culture) {
      return res.status(404).json({ 
        error: 'Culture non trouvée' 
      });
    }

    // Récupérer les observations
    const observations = await Observation.findAll({
      where: { idCulture : cultureId, idUtilisateur },
      order: [['date', 'DESC']]
    });

    res.json(observations);
  } catch (error) {
    res.status(500).json({ 
      error: 'Erreur: ' + error.message 
    });
  }
};

  //écupérer toutes les observations d'un utilisateur
exports.getAllObservations = async (req, res) => {
  try {
    const idUtilisateur = req.idUtilisateur;
    

    const observations = await Observation.findAll({
      where: { idUtilisateur: req.idUtilisateur },
      include: [
        {
          model: Culture,
          as: 'culture',
          attributes: ['id', 'nomChamp', 'typeculture']
        }
      ],
      order: [['date', 'DESC']]
    });

    res.json(observations);
  } catch (error) {
    console.error('Erreur dans getAllObservations:', error.message);
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }
};

// ENDPOINT: Supprimer une observation
exports.deleteObservation = async (req, res) => {
  try {
    const { id } = req.params;
    const idUtilisateur = req.idUtilisateur;

    const observation = await Observation.findOne({
      where: { id, idUtilisateur}
    });

    if (!observation) {
      return res.status(404).json({ 
        error: 'Observation non trouvée' 
      });
    }

    await observation.destroy();

    res.json({
      message: 'Observation supprimée'
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Erreur: ' + error.message 
    });
  }
};
