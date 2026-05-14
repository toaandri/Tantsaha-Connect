import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { storageService } from '../../services/storageService';

const COLORS = {
  primary: '#2E7D32',
  background: '#F5F5F1',
  surface: '#FFFFFF',
  text: '#1B1B1B',
  textSecondary: '#666666',
  border: '#E0E0E0',
  error: '#F44336',
};

export default function ProfileScreen({ navigation }) {
  const { user, deconnexion } = useAuth();
  const [tachesOffline, setTachesOffline] = useState(0);

  React.useEffect(() => {
    const getTaches = async () => {
      const taches = await storageService.obtenirTachesOffline();
      setTachesOffline(taches.length);
    };
    getTaches();
  }, []);

  const gererDeconnexion = () => {
    Alert.alert(
      'Déconnexion',
      'Êtes-vous sûr?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Déconnexion',
          style: 'destructive',
          onPress: async () => {
            await deconnexion();
          },
        },
      ]
    );
  };

  const viderCache = async () => {
    Alert.alert(
      'Vider le cache',
      'Cela supprimera les données mises en cache',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Vider',
          style: 'destructive',
          onPress: async () => {
            await storageService.viderTout();
            Alert.alert('Cache vidé');
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* En-tête profil */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={48} color={COLORS.surface} />
        </View>
        <Text style={styles.name}>{user?.nom || 'Utilisateur'}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        {user?.region && (
          <Text style={styles.region}>📍 {user.region}</Text>
        )}
      </View>

      {/* Informations */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Informations</Text>

        <View style={styles.infoItem}>
          <Ionicons name="mail-outline" size={20} color={COLORS.primary} />
          <View style={styles.infoText}>
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue}>{user?.email}</Text>
          </View>
        </View>

        {user?.region && (
          <View style={styles.infoItem}>
            <Ionicons name="location-outline" size={20} color={COLORS.primary} />
            <View style={styles.infoText}>
              <Text style={styles.infoLabel}>Région</Text>
              <Text style={styles.infoValue}>{user.region}</Text>
            </View>
          </View>
        )}
      </View>

      {/* Statut */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Statut</Text>

        {tachesOffline > 0 && (
          <View style={styles.statusItem}>
            <Ionicons name="cloud-offline" size={20} color={COLORS.error} />
            <View style={styles.statusText}>
              <Text style={styles.statusLabel}>Tâches en attente</Text>
              <Text style={styles.statusValue}>{tachesOffline} éléments</Text>
            </View>
          </View>
        )}

        <View style={styles.statusItem}>
          <Ionicons name="checkmark-circle" size={20} color={COLORS.primary} />
          <View style={styles.statusText}>
            <Text style={styles.statusLabel}>Synchronisé</Text>
            <Text style={styles.statusValue}>À jour</Text>
          </View>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.section}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('Weather')}
        >
          <Ionicons name="cloud" size={20} color={COLORS.primary} />
          <Text style={styles.actionText}>Météo détaillée</Text>
          <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={viderCache}
        >
          <Ionicons name="trash-outline" size={20} color={COLORS.primary} />
          <Text style={styles.actionText}>Vider le cache</Text>
          <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.dangerButton]}
          onPress={gererDeconnexion}
        >
          <Ionicons name="log-out-outline" size={20} color={COLORS.error} />
          <Text style={[styles.actionText, { color: COLORS.error }]}>Déconnexion</Text>
          <Ionicons name="chevron-forward" size={20} color={COLORS.error} />
        </TouchableOpacity>
      </View>

      {/* Version */}
      <View style={styles.versionContainer}>
        <Text style={styles.versionText}>Tantsaha Connect v1.0.0</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    paddingVertical: 40,
    paddingTop: 60,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 3,
    borderColor: COLORS.surface,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.surface,
  },
  email: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  region: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 8,
  },
  section: {
    padding: 16,
    marginVertical: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 12,
  },
  infoItem: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    alignItems: 'center',
  },
  infoText: {
    marginLeft: 12,
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 2,
  },
  statusItem: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    alignItems: 'center',
  },
  statusText: {
    marginLeft: 12,
    flex: 1,
  },
  statusLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  statusValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 2,
  },
  actionButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
    alignItems: 'center',
  },
  dangerButton: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.error,
  },
  actionText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  versionContainer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  versionText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
});