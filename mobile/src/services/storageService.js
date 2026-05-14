import AsyncStorage from '@react-native-async-storage/async-storage';

// ============================================
// TOKEN & AUTHENTIFICATION
// ============================================
export const storageService = {
  // Token
  sauvegarderToken: async (token) => {
    try {
      if (token) {
        await AsyncStorage.setItem('authToken', token);
      } else {
        await AsyncStorage.removeItem('authToken');
      }
    } catch (error) {
      console.error('Erreur sauvegarde token:', error);
    }
  },

  obtenirToken: async () => {
    try {
      return await AsyncStorage.getItem('authToken');
    } catch (error) {
      console.error('Erreur lecture token:', error);
      return null;
    }
  },

  // Utilisateur
  sauvegarderUtilisateur: async (user) => {
    try {
      if (user) {
        await AsyncStorage.setItem('user', JSON.stringify(user));
      } else {
        await AsyncStorage.removeItem('user');
      }
    } catch (error) {
      console.error('Erreur sauvegarde utilisateur:', error);
    }
  },

  obtenirUtilisateur: async () => {
    try {
      const user = await AsyncStorage.getItem('user');
      return user ? JSON.parse(user) : null;
    } catch (error) {
      console.error('Erreur lecture utilisateur:', error);
      return null;
    }
  },

  // Cultures (cache)
  sauvegarderCultures: async (cultures) => {
    try {
      if (cultures) {
        await AsyncStorage.setItem('cultures', JSON.stringify(cultures));
      }
    } catch (error) {
      console.error('Erreur sauvegarde cultures:', error);
    }
  },

  obtenirCultures: async () => {
    try {
      const cultures = await AsyncStorage.getItem('cultures');
      return cultures ? JSON.parse(cultures) : [];
    } catch (error) {
      console.error('Erreur lecture cultures:', error);
      return [];
    }
  },

  // Observations (cache)
  sauvegarderObservations: async (observations) => {
    try {
      if (observations) {
        await AsyncStorage.setItem('observations', JSON.stringify(observations));
      }
    } catch (error) {
      console.error('Erreur sauvegarde observations:', error);
    }
  },

  obtenirObservations: async () => {
    try {
      const observations = await AsyncStorage.getItem('observations');
      return observations ? JSON.parse(observations) : [];
    } catch (error) {
      console.error('Erreur lecture observations:', error);
      return [];
    }
  },

  // File d'attente offline
  ajouterTacheOffline: async (type, donnees) => {
    try {
      const taches = await storageService.obtenirTachesOffline();
      taches.push({
        id: Date.now(),
        type,
        donnees,
        dateCreation: new Date().toISOString(),
        etat: 'en_attente',
      });
      await AsyncStorage.setItem('tachesOffline', JSON.stringify(taches));
      return taches;
    } catch (error) {
      console.error('Erreur ajout tache offline:', error);
      return [];
    }
  },

  obtenirTachesOffline: async () => {
    try {
      const taches = await AsyncStorage.getItem('tachesOffline');
      return taches ? JSON.parse(taches) : [];
    } catch (error) {
      console.error('Erreur lecture taches offline:', error);
      return [];
    }
  },

  supprimerTacheOffline: async (id) => {
    try {
      const taches = await storageService.obtenirTachesOffline();
      const filtered = taches.filter((t) => t.id !== id);
      await AsyncStorage.setItem('tachesOffline', JSON.stringify(filtered));
      return filtered;
    } catch (error) {
      console.error('Erreur suppression tache:', error);
      return [];
    }
  },

  viderTachesOffline: async () => {
    try {
      await AsyncStorage.removeItem('tachesOffline');
    } catch (error) {
      console.error('Erreur vidage taches:', error);
    }
  },

  // Langue
  sauvegarderLangue: async (langue) => {
    try {
      await AsyncStorage.setItem('langue', langue);
    } catch (error) {
      console.error('Erreur sauvegarde langue:', error);
    }
  },

  obtenirLangue: async () => {
    try {
      const langue = await AsyncStorage.getItem('langue');
      return langue || 'mg';
    } catch (error) {
      console.error('Erreur lecture langue:', error);
      return 'mg';
    }
  },

  // Localisation
  sauvegarderLocalisation: async (latitude, longitude, region) => {
    try {
      const loc = { latitude, longitude, region, timestamp: Date.now() };
      await AsyncStorage.setItem('localisation', JSON.stringify(loc));
    } catch (error) {
      console.error('Erreur sauvegarde localisation:', error);
    }
  },

  obtenirLocalisation: async () => {
    try {
      const loc = await AsyncStorage.getItem('localisation');
      return loc ? JSON.parse(loc) : null;
    } catch (error) {
      console.error('Erreur lecture localisation:', error);
      return null;
    }
  },

  // Cache général
  sauvegarderEnCache: async (cle, valeur, minutesExpiration = 60) => {
    try {
      const donnees = {
        valeur,
        timestamp: Date.now(),
        expiration: Date.now() + minutesExpiration * 60 * 1000,
      };
      await AsyncStorage.setItem(`cache_${cle}`, JSON.stringify(donnees));
    } catch (error) {
      console.error('Erreur sauvegarde cache:', error);
    }
  },

  obtenirDuCache: async (cle) => {
    try {
      const donnees = await AsyncStorage.getItem(`cache_${cle}`);
      if (!donnees) return null;

      const { valeur, expiration } = JSON.parse(donnees);
      if (Date.now() > expiration) {
        await AsyncStorage.removeItem(`cache_${cle}`);
        return null;
      }
      return valeur;
    } catch (error) {
      console.error('Erreur lecture cache:', error);
      return null;
    }
  },

  // Vider tout
  viderTout: async () => {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error('Erreur vidage storage:', error);
    }
  },
};