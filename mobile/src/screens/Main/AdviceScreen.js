import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSync } from '../../context/SyncContext';
import { adviceService } from '../../services/apiService';

const COLORS = {
  primary: '#2E7D32',
  background: '#F5F5F1',
  surface: '#FFFFFF',
  text: '#1B1B1B',
  textSecondary: '#666666',
  border: '#E0E0E0',
};

const TYPES = [
  'riz',
  'mais',
  'carotte',
  'tomate',
  'haricot',
  'manioc',
  'arachide',
  'oignon',
  'patate_douce',
];

export default function AdviceScreen() {
  const { isOnline } = useSync();
  const [tousConseil, setTousConseil] = useState([]);
  const [conseilsFiltres, setConseilsFiltres] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [filtreType, setFiltreType] = useState('tous');

  useEffect(() => {
    chargerConseils();
  }, []);

  useEffect(() => {
    filtrerConseils();
  }, [tousConseil, filtreType]);

  const chargerConseils = async () => {
    try {
      setIsLoading(true);
      const cons = await adviceService.obtenirTous();
      setTousConseil(cons || []);
    } catch (err) {
      console.error('Erreur:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await chargerConseils();
    setRefreshing(false);
  };

  const filtrerConseils = () => {
    let filtres = tousConseil;
    if (filtreType !== 'tous') {
      filtres = filtres.filter((c) => c.plantType === filtreType);
    }
    setConseilsFiltres(filtres);
  };

  const renderConseil = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Ionicons name="bulb" size={24} color={COLORS.primary} />
        <Text style={styles.cardType}>{item.plantType}</Text>
      </View>
      <Text style={styles.cardText}>{item.adviceFr || item.advice}</Text>
      {item.fertilizer && (
        <Text style={styles.fertilizer}>🌱 Engrais: {item.fertilizer}</Text>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Filtre */}
      <View style={styles.filterContainer}>
        <Picker
          style={styles.picker}
          selectedValue={filtreType}
          onValueChange={setFiltreType}
        >
          <Picker.Item label="Tous" value="tous" />
          {TYPES.map((type) => (
            <Picker.Item key={type} label={type} value={type} />
          ))}
        </Picker>
      </View>

      {/* Liste */}
      {isLoading ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : conseilsFiltres.length > 0 ? (
        <FlatList
          data={conseilsFiltres}
          renderItem={renderConseil}
          keyExtractor={(item, idx) => idx.toString()}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        />
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>💡</Text>
          <Text style={styles.emptyText}>Aucun conseil</Text>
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
  filterContainer: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    margin: 16,
    backgroundColor: COLORS.surface,
  },
  picker: {
    height: 50,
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
    marginBottom: 12,
  },
  cardType: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  cardText: {
    fontSize: 13,
    color: COLORS.text,
    lineHeight: 20,
    marginBottom: 8,
  },
  fertilizer: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '500',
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