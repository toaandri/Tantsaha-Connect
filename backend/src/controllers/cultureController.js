const Culture = require('../models/Culture');
const CultureAdvice = require('../models/CultureAdvice');

const CULTURE_dureeS = {
  riz: 120,
  mais: 90,
  carotte: 75,
  tomate: 70,
  haricot: 60,
  manioc: 270,
  arachide: 120,
  oignon: 150,
  patate_douce: 100
};

// ENDPOINT: Créer une nouvelle culture
exports.createCulture = async (req, res) => {
  try {
    const { typeculture, fieldName, plantDate, fieldArea, latitude, longitude } = req.body;
    const idUtilisateur = req.idUtilisateur;

    // Vérifier les champs obligatoires
    if (!typeculture || !fieldName || !plantDate) {
      return res.status(400).json({ 
        error: 'typeculture, fieldName et plantDate sont obligatoires' 
      });
    }

    // Calculer la date de récolte estimée
    const duree = CULTURE_dureeS[typeculture] || 90;
    const plantDateTime = new Date(plantDate + 'T00:00:00');
    const estimatedHarvestDate = new Date(plantDateTime);
    estimatedHarvestDate.setDate(estimatedHarvestDate.getDate() + duree);

    console.log('req.body:', req.body);
    console.log('idUtilisateur extrait:', req.idUtilisateur?.id || req.body.idUtilisateur); 
    // Créer la culture
    const culture = await Culture.create({
      idUtilisateur,
      typeculture: typeculture,
      nomChamp: fieldName,
      dateplantation: plantDateTime,
      dateRecolteEstimee: estimatedHarvestDate,
      surfaceChamp: fieldArea,
      latitude,
      longitude,
      statut: 'semis'
    });

    // Calculer la progression
    const progression = exports.calculateProgression(culture);

    res.status(201).json({
      message: 'Culture créée avec succès',
      culture,
      progression
    });
  } catch (error) {
    console.error('Erreur création culture:', error);
    res.status(500).json({ 
      error: 'Erreur: ' + error.message 
    });
  }
};

// ENDPOINT: Récupérer toutes les cultures d'un user
exports.getCultures = async (req, res) => {
  try {
    const idUtilisateur = req.idUtilisateur || req.user?.id;

    // Trouver toutes les cultures de l'utilisateur
    const cultures = await Culture.findAll({
      where: { idUtilisateur },
      order: [['dateplantation', 'DESC']]
    });

    // Ajouter les informations de progression pour chaque culture
    const culturesWithProgression = cultures.map(c => ({
      ...c.toJSON(),
      progression: exports.calculateProgression(c)
    }));

    res.json(culturesWithProgression);
  } catch (error) {
    res.status(500).json({ 
      error: 'Erreur: ' + error.message 
    });
  }
};

// ENDPOINT: Récupérer une culture spécifique
exports.getCultureById = async (req, res) => {
  try {
    const { id } = req.params;
    const idUtilisateur = req.idUtilisateur;

    const culture = await Culture.findOne({
      where: { id, idUtilisateur }
    });

    if (!culture) {
      return res.status(404).json({ 
        error: 'Culture non trouvée' 
      });
    }

    const progression = exports.calculateProgression(culture);

    res.json({
      ...culture.toJSON(),
      progression
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Erreur: ' + error.message 
    });
  }
};

// ENDPOINT: Modifier le statut d'une culture
exports.updateCultureStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const idUtilisateur = req.idUtilisateur;

    const culture = await Culture.findOne({
      where: { id, idUtilisateur }
    });

    if (!culture) {
      return res.status(404).json({ 
        error: 'Culture non trouvée' 
      });
    }

    // Mettre à jour le statut
    culture.statut = statut;
    await culture.save();

    res.json({
      message: 'Statut mis à jour',
      culture
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Erreur: ' + error.message 
    });
  }
};

// Fonction utilitaire: Calculer la progression d'une culture
exports.calculateProgression = (culture) => {
  const now = new Date();
  const plantDate = new Date(culture.dateplantation);
  const harvestDate = new Date(culture.dateRecolteEstimee);

  // Calcul en jours
  const totalDays = Math.floor((harvestDate - plantDate) / (1000 * 60 * 60 * 24));
  const elapsedDays = Math.floor((now - plantDate) / (1000 * 60 * 60 * 24));
  
  // Pourcentage de progression (0 à 100)
  const percentage = Math.min(100, Math.max(0, (elapsedDays / totalDays) * 100));
  const daysRemaining = Math.max(0, totalDays - elapsedDays);

  // Déterminer l'étape actuelle basée sur le pourcentage
  let etape = 'semis';
  const progress = elapsedDays / totalDays;
  if (progress > 0.75) etape = 'maturite';
  else if (progress > 0.5) etape = 'floraison';
  else if (progress > 0.25) etape = 'croissance';

  // Conseils 
  const watering = exports.getWateringSchedule(culture.typeculture, etape);

  // Points clés de la culture
  const milestones = [
    { etape: 'semis', days: 0, percentage: 0, label: 'Semis' },
    { etape: 'croissance', days: Math.floor(totalDays * 0.25), percentage: 25, label: 'Croissance' },
    { etape: 'floraison', days: Math.floor(totalDays * 0.5), percentage: 50, label: 'Floraison' },
    { etape: 'maturite', days: Math.floor(totalDays * 0.75), percentage: 75, label: 'Maturité' },
    { etape: 'recolte', days: totalDays, percentage: 100, label: 'Récolte' }
  ];

  return {
    percentage: Math.round(percentage),
    daysRemaining,
    currentetape: etape,
    elapsedDays,
    totalDays,
    watering,
    milestones
  };
};

exports.getWateringSchedule = (typeculture, etape) => {
  const schedules = {
    riz: { 
      semis: 'Trempage initial 5-7 cm',
      croissance: '3-4 jours',
      floraison: '2-3 jours',
      maturite: '4-5 jours'
    },
    mais: { 
      semis: 'Mouiller le sol',
      croissance: '5-7 jours',
      floraison: '3-4 jours',
      maturite: '7 jours'
    },
    carotte: { 
      semis: 'Maintenir humide',
      croissance: '3-4 jours',
      floraison: '4-5 jours',
      maturite: '5-6 jours'
    },
    tomate: { 
      semis: 'Arroser légèrement',
      croissance: '3-4 jours',
      floraison: '2-3 jours',
      maturite: '3-4 jours'
    },
    haricot: { 
      semis: 'Tremper 24h',
      croissance: '4-5 jours',
      floraison: '3-4 jours',
      maturite: '5-6 jours'
    },
    manioc: { 
      semis: 'Humidité modérée',
      croissance: '7-10 jours',
      floraison: '7-10 jours',
      maturite: '10-14 jours'
    },
    arachide: { 
      semis: 'Mouiller le sol',
      croissance: '5-7 jours',
      floraison: '4-5 jours',
      maturite: '7-10 jours'
    },
    oignon: { 
      semis: 'Trempage 12h',
      croissance: '7-10 jours',
      floraison: '5-7 jours',
      maturite: '10-14 jours'
    },
    patate_douce: { 
      semis: 'Humidité élevée',
      croissance: '5-7 jours',
      floraison: '5-7 jours',
      maturite: '7-10 jours'
    }
  };

  return schedules[typeculture]?.[etape] || 'Suivre les conditions météorologiques';
};