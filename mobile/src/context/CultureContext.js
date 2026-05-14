import { createContext, useContext, useState } from 'react';
import { cultureService } from '../services/apiService';
import { networkService } from '../services/networkService';
import { storageService } from '../services/storageService';
import { syncService } from '../services/syncService';

const CultureContext = createContext();

export const CultureProvider = ({ children }) => {
  const [cultures, setCultures] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Récupérer toutes les cultures
  const obtenirCultures = async () => {
    try {
      setError(null);
      setIsLoading(true);

      const isOnline = await networkService.isOnline();
      if (isOnline) {
        const result = await cultureService.obtenirTous();
        await storageService.sauvegarderCultures(result);
        setCultures(result);
      } else {
        // Offline: utiliser le cache
        const cached = await storageService.obtenirCultures();
        setCultures(cached);
      }
    } catch (err) {
      setError(err.erreur || 'Erreur récupération cultures');
      const cached = await storageService.obtenirCultures();
      setCultures(cached);
    } finally {
      setIsLoading(false);
    }
  };

  // Créer une culture
  const creerCulture = async (typeculture, nomChamp, dateplantation, surfaceChamp, latitude, longitude) => {
    try {
      setError(null);

      const isOnline = await networkService.isOnline();
      if (!isOnline) {
        // Offline: ajouter à la file d'attente
        await syncService.ajouterTacheOfflineIfNeeded('creer_culture', {
          typeculture,
          nomChamp,
          dateplantation,
          surfaceChamp,
          latitude,
          longitude,
        });
        throw { erreur: 'Offline - ajoutée à la synchronisation' };
      }

      const result = await cultureService.creer(
        typeculture,
        nomChamp,
        dateplantation,
        surfaceChamp,
        latitude,
        longitude
      );

      // Mettre à jour le cache
      const updated = [...cultures, result.culture];
      await storageService.sauvegarderCultures(updated);
      setCultures(updated);

      return result;
    } catch (err) {
      setError(err.erreur || 'Erreur création culture');
      throw err;
    }
  };

  // Mettre à jour le statut
  const mettreAJourStatut = async (id, statut) => {
    try {
      setError(null);

      const isOnline = await networkService.isOnline();
      if (!isOnline) {
        await syncService.ajouterTacheOfflineIfNeeded('modifier_culture', {
          cultureId: id,
          statut,
        });
        throw { erreur: 'Offline - change en attente' };
      }

      const result = await cultureService.mettreAJourStatut(id, statut);

      // Mettre à jour le cache
      const updated = cultures.map((c) =>
        c.id === id ? { ...c, statut } : c
      );
      await storageService.sauvegarderCultures(updated);
      setCultures(updated);

      return result;
    } catch (err) {
      setError(err.erreur || 'Erreur mise à jour');
      throw err;
    }
  };

  const value = {
    cultures,
    isLoading,
    error,
    obtenirCultures,
    creerCulture,
    mettreAJourStatut,
  };

  return <CultureContext.Provider value={value}>{children}</CultureContext.Provider>;
};

export const useCulture = () => {
  const context = useContext(CultureContext);
  if (!context) {
    throw new Error('useCulture doit être utilisé dans CultureProvider');
  }
  return context;
};