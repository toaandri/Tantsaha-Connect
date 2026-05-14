import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useCulture } from '../../context/CultureContext';
import { useSync } from '../../context/SyncContext';
import { weatherService } from '../../services/apiService';
import { storageService } from '../../services/storageService';

const COLORS = {
  primary: '#2E7D32',
  secondary: '#558B2F',
  background: '#F5F5F1',
  surface: '#FFFFFF',
  text: '#1B1B1B',
  textSecondary: '#666666',
  border: '#E0E0E0',
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
};

const ICONES = {
  riz: '🍚',
  mais: '🌽',
  carotte: '🥕',
  tomate: '🍅',
  haricot: '🫘',
  manioc: '🥔',
  arachide: '🥜',
  oignon: '🧅',
  patate_douce: '🍠',
};

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const { cultures, obtenirCultures, isLoading } = useCulture();
  const { isOnline, isSyncing } = useSync();
  const [meteo, setMeteo] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    chargerDonnees();
  }, []);

  const chargerDonnees = async () => {
    try {
      // Charger cultures
      await obtenirCultures();

      // Charger météo
      try {
        const loc = await storageService.obtenirLocalisation();
        const met = await weatherService.obtenirActuelle(
          loc?.latitude || -18.8792,
          loc?.longitude || 47.5079,
          user?.region || 'Antananarivo'
        );
        setMeteo(met);
      } catch (e) {
        console.error('Erreur météo:', e);
      }
    } catch (error) {
      console.error('Erreur chargement:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await chargerDonnees();
    setRefreshing(false);
  };

  const obtenirCouleurStatut = (statut) => {
    const couleurs = {
      semis: COLORS.warning,
      croissance: '#90EE90',
      floraison: '#FFD700',
      maturite: '#FF6347',
      recolte: COLORS.success,
      termine: COLORS.textSecondary,
    };
    return couleurs[statut] || COLORS.textSecondary;
  };

  const renderCultureCard = ({ item }) => (
    <TouchableOpacity
      style={styles.cultureCard}
      onPress={() => navigation.navigate('CultureDetail', { culture: item })}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.cardIcon}>{ICONES[item.typeculture] || '🌾'}</Text>
        <View style={styles.cardInfo}>
          <Text style={styles.cardTitle}>{item.nomChamp}</Text>
          <Text style={styles.cardSubtitle}>{item.typeculture}</Text>
        </View>
      </View>

      <View style={styles.statusBar}>
        <View
          style={[
            styles.statusDot,
            { backgroundColor: obtenirCouleurStatut(item.statut) },
          ]}
        />
        <Text style={styles.statusText}>{item.statut}</Text>
      </View>

      {item.dateplantation && (
        <Text style={styles.cardDate}>
          Planté: {new Date(item.dateplantation).toLocaleDateString('fr-FR')}
        </Text>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* En-tête */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Bienvenue</Text>
          <Text style={styles.userName}>{user?.nom || 'Agriculteur'}</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={24} color={COLORS.surface} />
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Statut réseau */}
        {!isOnline && (
          <View style={styles.offlineBanner}>
            <Ionicons name="ban" size={16} color={COLORS.error} />
            <Text style={styles.offlineText}>Hors ligne - Données en cache</Text>
          </View>
        )}

        {isSyncing && (
          <View style={styles.syncBanner}>
            <ActivityIndicator size="small" color={COLORS.primary} />
            <Text style={styles.syncText}>Synchronisation en cours...</Text>
          </View>
        )}

        {/* Météo */}
        {meteo && (
          <View style={styles.weatherCard}>
            <Text style={styles.sectionTitle}>Météo</Text>
            <View style={styles.weatherContent}>
              <Text style={styles.weatherIcon}>
                {meteo.icon || '☀️'}
              </Text>
              <View style={styles.weatherInfo}>
                <Text style={styles.weatherTemp}>
                  {Math.round(meteo.temperature)}°C
                </Text>
                <Text style={styles.weatherDesc}>{meteo.description}</Text>
              </View>
            </View>
            {meteo.recommendation && (
              <View style={styles.recommendationBox}>
                <Text style={styles.recommendationText}>
                  💡 {meteo.recommendation.text}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Cultures */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Mes Cultures ({cultures.length})</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Cultures')}>
              <Text style={styles.seeMore}>Voir tout</Text>
            </TouchableOpacity>
          </View>

          {isLoading ? (
            <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 20 }} />
          ) : cultures.length > 0 ? (
            <FlatList
              data={cultures.slice(0, 3)}
              renderItem={renderCultureCard}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
            />
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🌾</Text>
              <Text style={styles.emptyText}>Aucune culture</Text>
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => navigation.navigate('Cultures')}
              >
                <Ionicons name="add" size={20} color={COLORS.surface} />
                <Text style={styles.addButtonText}>Ajouter une culture</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Actions rapides */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => navigation.navigate('Observations')}
          >
            <Ionicons name="eye" size={24} color={COLORS.primary} />
            <Text style={styles.quickActionText}>Observations</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => navigation.navigate('Advice')}
          >
            <Ionicons name="bulb" size={24} color={COLORS.primary} />
            <Text style={styles.quickActionText}>Conseils</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.primary,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
  },
  greeting: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.surface,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  offlineBanner: {
    backgroundColor: '#ffebee',
    borderLeftColor: COLORS.error,
    borderLeftWidth: 4,
    padding: 12,
    margin: 16,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  offlineText: {
    marginLeft: 12,
    color: COLORS.error,
    fontSize: 13,
  },
  syncBanner: {
    backgroundColor: '#e8f5e9',
    borderLeftColor: COLORS.success,
    borderLeftWidth: 4,
    padding: 12,
    margin: 16,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  syncText: {
    marginLeft: 12,
    color: COLORS.success,
    fontSize: 13,
  },
  weatherCard: {
    margin: 16,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
  },
  weatherContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
  },
  weatherIcon: {
    fontSize: 48,
    marginRight: 16,
  },
  weatherInfo: {
    flex: 1,
  },
  weatherTemp: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.text,
  },
  weatherDesc: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  recommendationBox: {
    backgroundColor: '#fff3cd',
    borderLeftColor: COLORS.warning,
    borderLeftWidth: 4,
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  recommendationText: {
    fontSize: 13,
    color: '#856404',
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  seeMore: {
    color: COLORS.primary,
    fontWeight: '600',
    fontSize: 13,
  },
  cultureCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  cardInfo: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  cardSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  cardDate: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginBottom: 20,
  },
  addButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  addButtonText: {
    color: COLORS.surface,
    marginLeft: 8,
    fontWeight: '600',
  },
  quickActions: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 24,
    gap: 12,
  },
  quickAction: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    elevation: 1,
  },
  quickActionText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 8,
  },
});