const etatConnexion = (req, res, next) => {
  try {
    const enLigne = req.headers['en-ligne'] === 'true';

    if (req.method === 'OPTIONS') {
      return next();
    }

    req.etatConnexion = {
      enLigne: enLigne,
      horodatage: new Date(),
      ipClient: req.ip || req.connection.remoteAddress
    };

    if (!enLigne && (req.method === 'POST' || req.method === 'PATCH' || req.method === 'DELETE')) {
      // Les modifications ne sont pas autorisées offline
      // On les mettra dans la file d'attente côté frontend
    }

    next();
  } catch (erreur) {
    console.error('Erreur détection connexion:', erreur);
    res.status(500).json({
      erreur: 'Erreur lors de la détection de connexion'
    });
  }
};

const ajouterEtatConnexion = (req, res, next) => {
  res.setHeader('X-Etat-Connexion', req.etatConnexion?.enLigne ? 'en-ligne' : 'hors-ligne');
  next();
};

module.exports = {
  etatConnexion,
  ajouterEtatConnexion
};