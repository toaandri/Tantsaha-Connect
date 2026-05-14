const axios = require('axios');
const CacheMeteo = require('../models/CacheMeteo');

exports.obtenirMeteo = async (req, res) => {
  try {
    const { latitude, longitude, region } = req.query;

    // Valider les paramètres
    if (!latitude || !longitude) {
      return res.status(400).json({
        erreur: 'Latitude et longitude requises'
      });
    }

    const lat = parseFloat(latitude);
    const lon = parseFloat(longitude);

    // 1. Vérifier le cache d'abord
    const cacheExistant = await CacheMeteo.findOne({
      where: {
        latitude: lat,
        longitude: lon
      }
    });

    // Si le cache existe et n'a pas expiré, le retourner
    if (cacheExistant) {
      const maintenant = new Date();
      const estExpire = cacheExistant.dateExpiration && 
                       new Date(cacheExistant.dateExpiration) < maintenant;

      if (!estExpire) {
        return res.json({
          source: 'cache',
          donnees: cacheExistant.donnees,
          dateCache: cacheExistant.dateCache
        });
      }
    }

    // 2. Si pas de cache ou expiré, récupérer de l'API
    const urlMeteo = `${process.env.OPENWEATHER_BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${process.env.OPENWEATHER_API_KEY}&units=metric&lang=fr`;

    const reponse = await axios.get(urlMeteo, {
      timeout: 5000 // Timeout de 5 secondes
    });

    const donneesMeteo = {
      temperature: reponse.data.main.temp,
      humidite: reponse.data.main.humidity,
      pression: reponse.data.main.pressure,
      description: reponse.data.weather[0].description,
      vitesseVent: reponse.data.wind.speed,
      couverture: reponse.data.clouds.all,
      lever: reponse.data.sys.sunrise,
      coucher: reponse.data.sys.sunset,
      ville: reponse.data.name,
      pays: reponse.data.sys.country
    };

    // 3. Mettre en cache les nouvelles données
    const dateExpiration = new Date();
    dateExpiration.setHours(dateExpiration.getHours() + 6); // Cache 6 heures

    if (cacheExistant) {
      // Mettre à jour le cache existant
      await cacheExistant.update({
        donnees: donneesMeteo,
        dateCache: new Date(),
        dateExpiration: dateExpiration,
        region: region || donneesMeteo.ville
      });
    } else {
      // Créer un nouveau cache
      await CacheMeteo.create({
        latitude: lat,
        longitude: lon,
        region: region || donneesMeteo.ville,
        donnees: donneesMeteo,
        dateCache: new Date(),
        dateExpiration: dateExpiration
      });
    }

    res.json({
      source: 'api',
      donnees: donneesMeteo,
      dateCache: new Date()
    });
  } catch (erreur) {
    console.error('Erreur météo:', erreur);

    // Si l'API échoue, retourner le cache même s'il est expiré
    try {
      const { latitude, longitude } = req.query;
      const lat = parseFloat(latitude);
      const lon = parseFloat(longitude);

      const cacheSecours = await CacheMeteo.findOne({
        where: {
          latitude: lat,
          longitude: lon
        }
      });

      if (cacheSecours) {
        return res.json({
          source: 'cache_secours',
          donnees: cacheSecours.donnees,
          dateCache: cacheSecours.dateCache,
          avertissement: 'Les données peuvent être obsolètes (pas de connexion)'
        });
      }
    } catch (e) {
      // Ignorer l'erreur du cache secours
    }

    res.status(503).json({
      erreur: 'Service météo indisponible. Vérifiez votre connexion internet.',
      details: erreur.message
    });
  }
};

exports.viderCache = async (req, res) => {
  try {
    const nombre = await CacheMeteo.destroy({
      where: {}
    });

    res.json({
      message: `${nombre} entrées de cache supprimées`
    });
  } catch (erreur) {
    res.status(500).json({
      erreur: 'Erreur: ' + erreur.message
    });
  }
};

exports.nettoyerCacheExpire = async (req, res) => {
  try {
    const maintenant = new Date();

    const nombre = await CacheMeteo.destroy({
      where: {
        dateExpiration: {
          [require('sequelize').Op.lt]: maintenant
        }
      }
    });

    res.json({
      message: `${nombre} caches expirés supprimés`
    });
  } catch (erreur) {
    res.status(500).json({
      erreur: 'Erreur: ' + erreur.message
    });
  }
};

exports.obtenirCacheMeteo = async (req, res) => {
  try {
    const { latitude, longitude } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({
        erreur: 'Latitude et longitude requises'
      });
    }

    const lat = parseFloat(latitude);
    const lon = parseFloat(longitude);

    const cache = await CacheMeteo.findOne({
      where: {
        latitude: lat,
        longitude: lon
      }
    });

    if (!cache) {
      return res.status(404).json({
        erreur: 'Aucun cache pour cette localisation'
      });
    }

    res.json(cache);
  } catch (erreur) {
    res.status(500).json({
      erreur: 'Erreur: ' + erreur.message
    });
  }
};