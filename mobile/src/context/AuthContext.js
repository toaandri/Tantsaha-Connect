import { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/apiService';
import { storageService } from '../services/storageService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Vérifier si utilisateur est authentifié au démarrage
  useEffect(() => {
    const checkAuth = async () => {
      try {
        setIsLoading(true);
        const token = await storageService.obtenirToken();
        const savedUser = await storageService.obtenirUtilisateur();

        if (token && savedUser) {
          // Vérifier le token avec le backend
          try {
            await authService.verifierToken();
            setUser(savedUser);
            setIsAuthenticated(true);
          } catch (error) {
            // Token expiré
            await storageService.sauvegarderToken(null);
            await storageService.sauvegarderUtilisateur(null);
            setIsAuthenticated(false);
          }
        }
      } catch (error) {
        console.error('Erreur vérification auth:', error);
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Inscription
  const inscription = async (nom, email, motdepasse, confirmationMotdepasse, region, langue) => {
    try {
      setError(null);
      const result = await authService.inscription(
        nom,
        email,
        motdepasse,
        confirmationMotdepasse,
        region,
        langue
      );

      if (result.token && result.utilisateur) {
        await storageService.sauvegarderToken(result.token);
        await storageService.sauvegarderUtilisateur(result.utilisateur);
        setUser(result.utilisateur);
        setIsAuthenticated(true);
      }

      return result;
    } catch (err) {
      setError(err.erreur || 'Erreur inscription');
      throw err;
    }
  };

  // Connexion
  const connexion = async (email, motdepasse) => {
    try {
      setError(null);
      const result = await authService.connexion(email, motdepasse);

      if (result.token && result.utilisateur) {
        await storageService.sauvegarderToken(result.token);
        await storageService.sauvegarderUtilisateur(result.utilisateur);
        setUser(result.utilisateur);
        setIsAuthenticated(true);
      }

      return result;
    } catch (err) {
      setError(err.erreur || 'Erreur connexion');
      throw err;
    }
  };

  // Déconnexion
  const deconnexion = async () => {
    try {
      await storageService.sauvegarderToken(null);
      await storageService.sauvegarderUtilisateur(null);
      setUser(null);
      setIsAuthenticated(false);
      setError(null);
    } catch (error) {
      console.error('Erreur déconnexion:', error);
    }
  };

  const value = {
    user,
    isAuthenticated,
    isLoading,
    error,
    inscription,
    connexion,
    deconnexion,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé dans AuthProvider');
  }
  return context;
};