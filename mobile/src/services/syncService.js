import { syncService as apiSync } from './apiService';
import { networkService } from './networkService';
import { storageService } from './storageService';

export const syncService = {
  // Synchroniser toutes les tâches en attente
  synchroniserTachesOffline: async () => {
    try {
      const isOnline = await networkService.isOnline();
      if (!isOnline) {
        console.log('Offline - synchronisation impossible');
        return { status: 'offline', resultats: [] };
      }

      const taches = await storageService.obtenirTachesOffline();
      if (taches.length === 0) {
        return { status: 'success', resultats: [] };
      }

      // Envoyer les tâches au serveur
      const resultats = [];
      for (const tache of taches) {
        try {
          await apiSync.ajouterFileAttente(tache.type, tache.donnees);
          resultats.push({ id: tache.id, status: 'success' });
          // Supprimer après synchronisation réussie
          await storageService.supprimerTacheOffline(tache.id);
        } catch (error) {
          resultats.push({ id: tache.id, status: 'error', error: error.message });
        }
      }

      return { status: 'success', resultats };
    } catch (error) {
      console.error('Erreur synchronisation:', error);
      return { status: 'error', error: error.message };
    }
  },

  // Ajouter tâche offline si pas de connexion
  ajouterTacheOfflineIfNeeded: async (type, donnees) => {
    try {
      const isOnline = await networkService.isOnline();
      if (!isOnline) {
        await storageService.ajouterTacheOffline(type, donnees);
        return { status: 'offline', message: 'Ajoutée à la file offline' };
      }
      return { status: 'online' };
    } catch (error) {
      console.error('Erreur vérification offline:', error);
      throw error;
    }
  },

  // Vérifier et synchroniser périodiquement
  startAutoSync: (intervalMs = 30000) => {
    const interval = setInterval(async () => {
      try {
        const isOnline = await networkService.isOnline();
        if (isOnline) {
          await syncService.synchroniserTachesOffline();
        }
      } catch (error) {
        console.error('Erreur auto-sync:', error);
      }
    }, intervalMs);

    // Retourner fonction pour arrêter l'intervalle
    return () => clearInterval(interval);
  },
};