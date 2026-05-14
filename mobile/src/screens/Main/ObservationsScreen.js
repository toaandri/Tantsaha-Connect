import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSync } from '../../context/SyncContext';
import { observationService } from '../../services/apiService';
import { storageService } from '../../services/storageService';

const COLORS = {
  primary: '#2E7D32',
  background: '#F5F5F1',
  surface: '#FFFFFF',
  text: '#1B1B1B',
  textSecondary: '#666666',
  border: '#E0E0E0',
  warning: '#FF9800',
};

export default function ObservationsScreen() {
  const { isOnline } = useSync();
  const [observations, setObservations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    chargerObservations();
  }, []);

  const chargerObservations = async () => {
    try {
      setIsLoading(true);
      const obs = await observationService.obtenirTous();
      setObservations(obs || []);
      await storageService.sauvegarderObservations(obs);
    } catch (err) {
      const cached = await storageService.obtenirObservations();
      setObservations(cached);
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await chargerObservations();
    setRefreshing(false);
  };

  const ajouterObservation = async () => {
    try {
      const image = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!image.cancelled) {
        Alert.prompt(
          'Description',
          'Décrivez votre observation',
          async (description) => {
            if (description) {
              // Créer observation locale
              const newObs = {
                id: Date.now(),
                description,
                imageUrl: image.uri,
                type: 'observation',
                date: new Date().toISOString(),
              };

              setObservations([newObs, ...observations]);

              // Si online, envoyer au serveur
              if (isOnline) {
                try {
                  await observationService.creer(
                    null,
                    'observation',
                    description,
                    'normal',
                    image.uri
                  );
                } catch (e) {
                  Alert.alert('Erreur', 'Impossible d\'envoyer l\'observation');
                }
              }
            }
          }
        );
      }
    } catch (err) {
      Alert.alert('Erreur', 'Impossible d\'accéder à la galerie');
    }
  };

  const renderObservation = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Ionicons name="eye" size={20} color={COLORS.primary} />
        <Text style={styles.cardDate}>
          {new Date(item.date || item.dateCreation).toLocaleDateString('fr-FR')}
        </Text>
      </View>
      <Text style={styles.cardDescription}>{item.description}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.addButton} onPress={ajouterObservation}>
        <Ionicons name="add" size={24} color={COLORS.surface} />
        <Text style={styles.addText}>Ajouter observation</Text>
      </TouchableOpacity>

      {isLoading ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : observations.length > 0 ? (
        <FlatList
          data={observations}
          renderItem={renderObservation}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        />
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>👁️</Text>
          <Text style={styles.emptyText}>Aucune observation</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  addButton: {
    backgroundColor: COLORS.primary,
    margin: 16,
    paddingVertical: 14,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: {
    color: COLORS.surface,
    marginLeft: 8,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardDate: {
    marginLeft: 8,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  cardDescription: {
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 20,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
});