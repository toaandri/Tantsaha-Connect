import { createContext, useContext, useEffect, useState } from 'react';
import { networkService } from '../services/networkService';
import { syncService } from '../services/syncService';

const SyncContext = createContext();

export const SyncProvider = ({ children }) => {
  const [isOnline, setIsOnline] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState('idle');

  // Écouter les changements de réseau
  useEffect(() => {
    const unsubscribe = networkService.addListener((state) => {
      setIsOnline(state.isOnline);

      // Si reconnecté, synchroniser
      if (state.isOnline && syncStatus === 'offline') {
        performSync();
      }
    });

    return unsubscribe;
  }, [syncStatus]);

  // Lancer auto-sync toutes les 30 secondes
  useEffect(() => {
    const stopAutoSync = syncService.startAutoSync(30000);
    return stopAutoSync;
  }, []);

  // Synchroniser manuellement
  const performSync = async () => {
    try {
      setIsSyncing(true);
      setSyncStatus('syncing');

      const result = await syncService.synchroniserTachesOffline();

      if (result.status === 'success') {
        setSyncStatus('idle');
      } else {
        setSyncStatus('offline');
      }
    } catch (error) {
      console.error('Erreur sync:', error);
      setSyncStatus('error');
    } finally {
      setIsSyncing(false);
    }
  };

  const value = {
    isOnline,
    isSyncing,
    syncStatus,
    performSync,
  };

  return <SyncContext.Provider value={value}>{children}</SyncContext.Provider>;
};

export const useSync = () => {
  const context = useContext(SyncContext);
  if (!context) {
    throw new Error('useSync doit être utilisé dans SyncProvider');
  }
  return context;
};