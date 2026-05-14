import NetInfo from '@react-native-community/netinfo';

export const networkService = {
  // Vérifier si online
  isOnline: async () => {
    try {
      const state = await NetInfo.fetch();
      return state.isConnected && state.isInternetReachable;
    } catch (error) {
      console.error('Erreur vérification réseau:', error);
      return false;
    }
  },

  // Écouter changements réseau
  addListener: (callback) => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      callback({
        isOnline: state.isConnected && state.isInternetReachable,
        type: state.type,
      });
    });
    return unsubscribe;
  },

  // Obtenir type connexion
  getConnectionType: async () => {
    try {
      const state = await NetInfo.fetch();
      return state.type; // wifi, cellular, none, unknown
    } catch (error) {
      console.error('Erreur type connexion:', error);
      return 'unknown';
    }
  },
};