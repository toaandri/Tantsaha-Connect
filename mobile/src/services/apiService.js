import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Constants from 'expo-constants';

const API_BASE_URL =
  Constants.expoConfig?.extra?.apiUrl ||
  process.env.EXPO_PUBLIC_API_URL ||
  'http://localhost:5000/api';

// Créer instance axios
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Erreur lecture token:', error);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepteur
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      try {
        await AsyncStorage.removeItem('authToken');
        await AsyncStorage.removeItem('user');
      } catch (e) {
        console.error('Erreur suppression token:', e);
      }
    }
    return Promise.reject(error);
  }
);


// AUTHENTIFICATION

export const authService = {
  inscription: async (nom, email, motdepasse, confirmationMotdepasse, region, langue) => {
    try {
      const response = await apiClient.post('/auth/inscription', {
        nom,
        email,
        motdepasse,
        confirmationMotdepasse,
        region,
        langue: langue || 'mg',
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { erreur: 'Erreur inscription' };
    }
  },

  connexion: async (email, motdepasse) => {
    try {
      const response = await apiClient.post('/auth/connexion', {
        email,
        motdepasse,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { erreur: 'Erreur connexion' };
    }
  },

  verifierToken: async () => {
    try {
      const response = await apiClient.get('/auth/verifier');
      return response.data;
    } catch (error) {
      throw error.response?.data || { erreur: 'Token invalide' };
    }
  },

  rafraichirToken: async () => {
    try {
      const response = await apiClient.post('/auth/rafraichir-token');
      return response.data;
    } catch (error) {
      throw error.response?.data || { erreur: 'Erreur rafraîchissement' };
    }
  },

  demanderReinitialisation: async (email) => {
    try {
      const response = await apiClient.post('/auth/demander-reinit', { email });
      return response.data;
    } catch (error) {
      throw error.response?.data || { erreur: 'Erreur demande' };
    }
  },
};


// CULTURES
export const cultureService = {
  creer: async (typeculture, nomChamp, dateplantation, surfaceChamp, latitude, longitude) => {
    try {
      const response = await apiClient.post('/cultures', {
        typeculture,
        fieldName: nomChamp,
        plantDate: dateplantation,
        fieldArea: surfaceChamp,
        latitude,
        longitude,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { erreur: 'Erreur création culture' };
    }
  },

  obtenirTous: async () => {
    try {
      const response = await apiClient.get('/cultures');
      return response.data;
    } catch (error) {
      throw error.response?.data || { erreur: 'Erreur récupération cultures' };
    }
  },

  obtenirParId: async (id) => {
    try {
      const response = await apiClient.get(`/cultures/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { erreur: 'Erreur récupération culture' };
    }
  },

  mettreAJourStatut: async (id, statut) => {
    try {
      const response = await apiClient.put(`/cultures/${id}/status`, { status: statut });
      return response.data;
    } catch (error) {
      throw error.response?.data || { erreur: 'Erreur mise à jour' };
    }
  },
};


// OBSERVATIONS

export const observationService = {
  creer: async (cultureId, type, description, severite, urlImage) => {
    try {
      const response = await apiClient.post('/observations', {
        cultureId,
        type,
        description,
        severity: severite,
        imageUrl: urlImage,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { erreur: 'Erreur création observation' };
    }
  },

  obtenirParCulture: async (cultureId) => {
    try {
      const response = await apiClient.get(`/observations/culture/${cultureId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { erreur: 'Erreur observations' };
    }
  },

  obtenirTous: async () => {
    try {
      const response = await apiClient.get('/observations');
      return response.data;
    } catch (error) {
      throw error.response?.data || { erreur: 'Erreur observations' };
    }
  },

  supprimer: async (id) => {
    try {
      const response = await apiClient.delete(`/observations/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { erreur: 'Erreur suppression' };
    }
  },
};


// CONSEILS

export const adviceService = {
  obtenirTous: async () => {
    try {
      const response = await apiClient.get('/advice');
      return response.data;
    } catch (error) {
      throw error.response?.data || { erreur: 'Erreur conseils' };
    }
  },
};


// MÉTÉO

const weatherApiClient = axios.create({
  baseURL: 'http://10.0.2.2:5000',          // ← Change ici selon ton appareil :
  // - Android Emulator     → 'http://10.0.2.2:5000'
  // - Vrai téléphone Android → 'http://192.168.1.45:5000' (remplace par IP réelle PC)
  // - iOS Simulator        → 'http://localhost:5000' ou 'http://172.20.10.2:5000'
  timeout: 10000,
});

export const weatherService = {
  obtenirActuelle: async (latitude, longitude, region) => {
    try {
      const fullUrl = weatherApiClient.defaults.baseURL + '/weather' +
        `?latitude=${latitude}&longitude=${longitude}&region=${region}`;
      console.log('URL météo actuelle appelée :', fullUrl);

      const response = await weatherApiClient.get('/weather', {
        params: { latitude, longitude, region },
      });

      const data = response.data;

      return {
        temperature: data.currentTemp || 0,
        feelsLike: data.feelsLike || 0,
        description: data.description || data.mainWeather || 'Inconnu',
        icon: data.icone || data.icon || '☀️',
        humidity: data.humidity || 0,
        pressure: data.pressure,
        rainfall: data.rainfall || 0,
        windSpeed: data.windSpeed,
        recommendation: data.recommendation,
      };
    } catch (error) {
      console.error('Erreur appel météo actuelle :', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
        url: error.config?.url || 'inconnue',
      });
      throw error.response?.data || { erreur: 'Erreur météo' };
    }
  },

  obtenirPrevisions: async (latitude, longitude, days = 5) => {
    try {
      const fullUrl = weatherApiClient.defaults.baseURL + '/weather/forecast' +
        `?latitude=${latitude}&longitude=${longitude}&days=${days}`;
      console.log('URL prévisions appelée :', fullUrl);

      const response = await weatherApiClient.get('/weather/forecast', {
        params: { latitude, longitude, days },
      });

      const data = response.data;
      console.log('Réponse prévisions OK :', data);

      const forecastAdapted = (data.forecast || []).map(day => ({
        date: day.date,
        temperature: (day.tempMin + day.tempMax) / 2 || 0,
        tempMin: day.tempMin,
        tempMax: day.tempMax,
        description: day.description || day.mainWeather || '—',
        icon: day.icone || day.icon || '☀️',
        humidity: day.humidity || 0,
        rainfall: day.rainfall || 0,
      }));

      return { forecast: forecastAdapted };
    } catch (error) {
      console.error('Erreur appel prévisions :', error.message);
      throw error.response?.data || { erreur: 'Erreur prévisions' };
    }
  },
};

// SYNCHRONISATION
export const syncService = {
  obtenirFileAttente: async () => {
    try {
      const response = await apiClient.get('/sync/file-attente');
      return response.data;
    } catch (error) {
      throw error.response?.data || { erreur: 'Erreur file attente' };
    }
  },

  ajouterFileAttente: async (type, donnees) => {
    try {
      const response = await apiClient.post('/sync/file-attente', { type, donnees });
      return response.data;
    } catch (error) {
      throw error.response?.data || { erreur: 'Erreur ajout file' };
    }
  },

  synchroniser: async () => {
    try {
      const response = await apiClient.post('/sync/synchroniser');
      return response.data;
    } catch (error) {
      throw error.response?.data || { erreur: 'Erreur synchronisation' };
    }
  },
};

// VÉRIFIER CONNEXION API
export const verifierConnexionAPI = async () => {
  try {
    const response = await apiClient.get('/health');
    return response.status === 200;
  } catch {
    return false;
  }
};

export default apiClient;