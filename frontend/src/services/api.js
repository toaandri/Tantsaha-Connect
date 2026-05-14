
import axios from 'axios';
import { obtenirToken, sauvegarderToken } from './storage';

// URL du backend
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Créer une instance axios
const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur: ajouter le token JWT à chaque requête
api.interceptors.request.use(
  (config) => {
    const token = obtenirToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepteur: gérer les erreurs 401 (token expiré)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expiré ou invalide
      sauvegarderToken(null);
      window.location.href = '/connexion';
    }
    return Promise.reject(error);
  }
);

// ============================================
// AUTHENTIFICATION
// ============================================

export const authentification = {
  // Inscription
  inscription: async (nom, email, motdepasse, confirmationMotdepasse, region, langue) => {
    try {
      const reponse = await api.post('/auth/inscription', {
        nom,
        email,
        motdepasse,
        confirmationMotdepasse,
        region,
        langue: langue || 'mg',
      });
      if (reponse.data.token) {
        sauvegarderToken(reponse.data.token);
      }
      return reponse.data;
    } catch (erreur) {
      throw erreur.response?.data || { erreur: 'Erreur inscription' };
    }
  },

  // Connexion
  connexion: async (email, motdepasse) => {
    try {
      const reponse = await api.post('/auth/connexion', {
        email,
        motdepasse,
      });
      if (reponse.data.token) {
        sauvegarderToken(reponse.data.token);
      }
      return reponse.data;
    } catch (erreur) {
      throw erreur.response?.data || { erreur: 'Erreur connexion' };
    }
  },

  // Vérifier le token
  verifier: async () => {
    try {
      const reponse = await api.get('/auth/verifier');
      return reponse.data;
    } catch (erreur) {
      throw erreur.response?.data || { erreur: 'Token invalide' };
    }
  },

  // Demander réinitialisation
  demanderReinitialisation: async (email) => {
    try {
      const reponse = await api.post('/auth/demander-reinit', { email });
      return reponse.data;
    } catch (erreur) {
      throw erreur.response?.data || { erreur: 'Erreur demande' };
    }
  },
};

// ============================================
// CULTURES
// ============================================

export const cultures = {
  // Créer une culture
  creer: async (typeculture, nomChamp, dateplantation, surfaceChamp, latitude, longitude) => {
    try {
      const reponse = await api.post('/cultures', {
        typeculture,
        fieldName: nomChamp,
        plantDate: dateplantation,
        fieldArea: surfaceChamp,
        latitude,
        longitude,
      });
      return reponse.data;
    } catch (erreur) {
      throw erreur.response?.data || { erreur: 'Erreur création culture' };
    }
  },

  // Récupérer toutes les cultures
  obtenirTous: async () => {
    try {
      const reponse = await api.get('/cultures');
      return reponse.data;
    } catch (erreur) {
      throw erreur.response?.data || { erreur: 'Erreur récupération cultures' };
    }
  },

  // Récupérer une culture
  obtenirParId: async (id) => {
    try {
      const reponse = await api.get(`/cultures/${id}`);
      return reponse.data;
    } catch (erreur) {
      throw erreur.response?.data || { erreur: 'Erreur récupération culture' };
    }
  },

  // Mettre à jour le statut
  mettreAJourStatut: async (id, statut) => {
    try {
      const reponse = await api.patch(`/cultures/${id}/status`, { statut: statut });
      return reponse.data;
    } catch (erreur) {
      throw erreur.response?.data || { erreur: 'Erreur mise à jour statut' };
    }
  },
};

// ============================================
// MÉTÉO
// ============================================

export const meteo = {
  // Obtenir météo actuelle
  obtenirActuelle: async (latitude, longitude, region) => {
    try {
      const reponse = await api.get('/weather/current', {
        params: { latitude, longitude, region },
      });
      return reponse.data;
    } catch (erreur) {
      throw erreur.response?.data || { erreur: 'Erreur météo' };
    }
  },

  // Obtenir prévisions
  obtenirPrevisions: async (latitude, longitude, jours = 5) => {
    try {
      const reponse = await api.get('/weather/forecast', {
        params: { latitude, longitude, days: jours },
      });
      return reponse.data;
    } catch (erreur) {
      throw erreur.response?.data || { erreur: 'Erreur prévisions' };
    }
  },
};

// ============================================
// CONSEILS AGRICOLES
// ============================================

export const conseils = {
  // Obtenir tous les conseils
  obtenirTous: async () => {
    try {
      const reponse = await api.get('/advice');
      return reponse.data;
    } catch (erreur) {
      throw erreur.response?.data || { erreur: 'Erreur conseils' };
    }
  },

  // Obtenir conseils pour une plante
  obtenirParPlante: async (typeculture, etape) => {
    try {
      const reponse = await api.get('/advice/plant', {
        params: { plantType: typeculture, stage: etape },
      });
      return reponse.data;
    } catch (erreur) {
      throw erreur.response?.data || { erreur: 'Erreur conseils plante' };
    }
  },
};

// ============================================
// OBSERVATIONS
// ============================================

export const observations = {
  // Créer observation
  creer: async (idCulture, type, description, severite, urlImage) => {
    try {
      const reponse = await api.post('/observations', {
        cultureId: idCulture,
        type,
        description,
        severity: severite,
        imageUrl: urlImage,
      });
      return reponse.data;
    } catch (erreur) {
      throw erreur.response?.data || { erreur: 'Erreur création observation' };
    }
  },

  // Obtenir observations d'une culture
  obtenirParCulture: async (idCulture) => {
    try {
      const reponse = await api.get(`/observations/culture/${idCulture}`);
      return reponse.data;
    } catch (erreur) {
      throw erreur.response?.data || { erreur: 'Erreur observations' };
    }
  },

  // Obtenir toutes observations
  obtenirTous: async () => {
    try {
      const reponse = await api.get('/observations');
      return reponse.data;
    } catch (erreur) {
      throw erreur.response?.data || { erreur: 'Erreur observations' };
    }
  },

  // Supprimer observation
  supprimer: async (id) => {
    try {
      const reponse = await api.delete(`/observations/${id}`);
      return reponse.data;
    } catch (erreur) {
      throw erreur.response?.data || { erreur: 'Erreur suppression' };
    }
  },
};

// ============================================
// VÉRIFIER CONNEXION INTERNET
// ============================================

export const verifierConnexion = async () => {
  try {
    const reponse = await api.get('/health');
    return reponse.status === 200;
  } catch {
    return false;
  }
};

export default api;