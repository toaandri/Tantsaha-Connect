import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { weatherService } from '../../services/apiService';
import { storageService } from '../../services/storageService';

const COLORS = {
  primary: '#2E7D32',
  background: '#F5F5F1',
  surface: '#FFFFFF',
  text: '#1B1B1B',
  textSecondary: '#666666',
};

export default function WeatherScreen() {
  const { user } = useAuth();
  const [meteoActuelle, setMeteoActuelle] = useState(null);
  const [previsions, setPrevisions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    chargerMeteo();
  }, []);

  const chargerMeteo = async () => {
    try {
      setIsLoading(true);
      const loc = await storageService.obtenirLocalisation();
      const lat = loc?.latitude || -18.8792;
      const lon = loc?.longitude || 47.5079;
      const reg = user?.region || 'Antananarivo';

      console.log('Chargement météo avec params:', { lat, lon, reg }); 

      const met = await weatherService.obtenirActuelle(lat, lon, reg);
      console.log('Réponse météo actuelle:', met); 
      setMeteoActuelle(met);

      const prev = await weatherService.obtenirPrevisions(lat, lon);
      console.log('Réponse prévisions:', prev); 
      setPrevisions(prev?.forecast || []);
    } catch (err) {
      console.error('Échec chargement météo:', err);
      Alert.alert(
        'Erreur Météo',
        'Impossible de charger les données. Vérifiez votre connexion ou réessayez. Détails: ' + (err?.erreur || err.message || 'Inconnu')
      );
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await chargerMeteo();
    setRefreshing(false);
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {isLoading ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : meteoActuelle ? (
        <>
          {/* Météo actuelle */}
          <View style={styles.currentWeather}>
            <Text style={styles.currentIcon}>{meteoActuelle.icon || '☀️'}</Text>
            <Text style={styles.temperature}>
              {Math.round(meteoActuelle.temperature || meteoActuelle.currentTemp || 0)}°C
            </Text>
            <Text style={styles.description}>{meteoActuelle.description || '—'}</Text>
            <Text style={styles.feelsLike}>
              Ressenti: {Math.round(meteoActuelle.feelsLike || 0)}°C
            </Text>
          </View>

          <View style={styles.details}>
            <View style={styles.detailItem}>
              <Ionicons name="water-outline" size={24} color={COLORS.primary} />
              <Text style={styles.detailLabel}>Humidité</Text>
              <Text style={styles.detailValue}>{meteoActuelle.humidity || '—'}%</Text>
            </View>
          </View>
          {meteoActuelle.recommendation && (
            <View style={styles.recommendation}>
              <Ionicons name="information-circle-outline" size={24} color="#856404" />
              <Text style={styles.recommendationText}>
                {meteoActuelle.recommendation.text || '—'}
              </Text>
            </View>
          )}

          {/* Prévisions */}
          <View style={styles.forecasts}>
            <Text style={styles.forecastTitle}>Prévisions</Text>
            {previsions.map((p, index) => (
              <View key={index} style={styles.forecastItem}>
                <Text style={styles.forecastIcon}>{p.icon || '☀️'}</Text>
                <View style={styles.forecastInfo}>
                  <Text style={styles.forecastDate}>
                    {new Date(p.date).toLocaleDateString('fr-FR') || '—'}
                  </Text>
                  <Text style={styles.forecastTemp}>
                    {Math.round(p.temperature || (p.tempMin + p.tempMax) / 2 || 0)}°C
                  </Text>
                  <Text>{p.description || '—'}</Text>
                </View>
              </View>
            ))}
          </View>
        </>
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Données météo indisponibles</Text>
          <Text style={{ color: COLORS.textSecondary, marginTop: 8 }}>
            Essayez de rafraîchir ou vérifiez votre connexion.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  currentWeather: {
    backgroundColor: COLORS.primary,
    padding: 40,
    alignItems: 'center',
    paddingTop: 60,
  },
  currentIcon: {
    fontSize: 80,
    marginBottom: 16,
  },
  temperature: {
    fontSize: 48,
    fontWeight: '700',
    color: COLORS.surface,
  },
  description: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 8,
  },
  feelsLike: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  details: {
    backgroundColor: COLORS.surface,
    margin: 16,
    borderRadius: 12,
    padding: 16,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  detailLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginLeft: 12,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginLeft: 12,
    marginTop: 2,
  },
  recommendation: {
    backgroundColor: '#fff3cd',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  recommendationText: {
    fontSize: 13,
    color: '#856404',
    marginLeft: 12,
    flex: 1,
  },
  forecasts: {
    backgroundColor: COLORS.surface,
    margin: 16,
    borderRadius: 12,
    padding: 16,
  },
  forecastTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 12,
  },
  forecastItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  forecastIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  forecastInfo: {
    flex: 1,
  },
  forecastDate: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  forecastTemp: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 2,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
});