import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useCulture } from '../../context/CultureContext';
import { useSync } from '../../context/SyncContext';

const COLORS = {
  primary: '#2E7D32',
  secondary: '#558B2F',
  background: '#F5F5F1',
  surface: '#FFFFFF',
  text: '#1B1B1B',
  textSecondary: '#666666',
  border: '#E0E0E0',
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

export default function CulturesListScreen({ navigation }) {
  const { cultures, obtenirCultures, isLoading } = useCulture();
  const { isOnline } = useSync();
  const [refreshing, setRefreshing] = useState(false);
  const [recherche, setRecherche] = useState('');
  const [filtrees, setFiltrees] = useState([]);

  useEffect(() => {
    chargerCultures();
  }, []);

  useEffect(() => {
    filtrerCultures();
  }, [cultures, recherche]);

  const chargerCultures = async () => {
    try {
      await obtenirCultures();
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await chargerCultures();
    setRefreshing(false);
  };

  const filtrerCultures = () => {
    if (!recherche) {
      setFiltrees(cultures);
      return;
    }
    const filtered = cultures.filter(
      (c) =>
        c.nomChamp.toLowerCase().includes(recherche.toLowerCase()) ||
        c.typeculture.toLowerCase().includes(recherche.toLowerCase())
    );
    setFiltrees(filtered);
  };

  const renderCulture = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('CultureDetail', { culture: item })}
    >
      <View style={styles.cardTop}>
        <Text style={styles.icon}>{ICONES[item.typeculture] || '🌾'}</Text>
        <View style={styles.info}>
          <Text style={styles.nom}>{item.nomChamp}</Text>
          <Text style={styles.type}>{item.typeculture}</Text>
        </View>
        <Ionicons name="chevron-forward" size={24} color={COLORS.textSecondary} />
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Recherche */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={COLORS.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher une culture..."
          placeholderTextColor={COLORS.textSecondary}
          value={recherche}
          onChangeText={setRecherche}
        />
      </View>

      {/* Bouton ajouter */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate('AddCultureStackScreen')}
      >
        <Ionicons name="add" size={24} color={COLORS.surface} />
        <Text style={styles.addText}>Ajouter une culture</Text>
      </TouchableOpacity>

      {/* Liste */}
      {isLoading ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : filtrees.length > 0 ? (
        <FlatList
          data={filtrees}
          renderItem={renderCulture}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        />
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🌾</Text>
          <Text style={styles.emptyText}>
            {cultures.length === 0 ? 'Aucune culture' : 'Aucun résultat'}
          </Text>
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    marginHorizontal: 16,
    marginVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    marginLeft: 8,
    fontSize: 14,
    color: COLORS.text,
  },
  addButton: {
    backgroundColor: COLORS.primary,
    marginHorizontal: 16,
    marginBottom: 16,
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
    fontSize: 16,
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
    elevation: 1,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 32,
    marginRight: 12,
  },
  info: {
    flex: 1,
  },
  nom: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  type: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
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