import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useCulture } from '../../context/CultureContext';

const COLORS = {
  primary: '#2E7D32',
  background: '#F5F5F1',
  surface: '#FFFFFF',
  text: '#1B1B1B',
  textSecondary: '#666666',
  border: '#E0E0E0',
  success: '#4CAF50',
  warning: '#FF9800',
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

const STATUTS = ['semis', 'croissance', 'floraison', 'maturite', 'recolte', 'termine'];

export default function CultureDetailScreen({ route, navigation }) {
  const { culture } = route.params;
  const { mettreAJourStatut, isLoading } = useCulture();
  const [statut, setStatut] = useState(culture.statut);
  const [updating, setUpdating] = useState(false);

  const changerStatut = async () => {
    if (statut === culture.statut) return;

    setUpdating(true);
    try {
      await mettreAJourStatut(culture.id, statut);
      Alert.alert('Succès', 'Statut mis à jour');
    } catch (err) {
      Alert.alert('Erreur', err.erreur || 'Impossible de mettre à jour');
      setStatut(culture.statut);
    } finally {
      setUpdating(false);
    }
  };

  const obtenirCouleurStatut = (s) => {
    const couleurs = {
      semis: COLORS.warning,
      croissance: '#90EE90',
      floraison: '#FFD700',
      maturite: '#FF6347',
      recolte: COLORS.success,
      termine: COLORS.textSecondary,
    };
    return couleurs[s] || COLORS.textSecondary;
  };

  const calculerJours = (date) => {
    const diff = Date.now() - new Date(date).getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* En-tête */}
      <View style={styles.header}>
        <Text style={styles.icon}>{ICONES[culture.typeculture] || '🌾'}</Text>
        <Text style={styles.title}>{culture.nomChamp}</Text>
        <Text style={styles.subtitle}>{culture.typeculture}</Text>
      </View>

      {/* Statut */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Statut</Text>
        <View style={styles.statusCard}>
          <View
            style={[
              styles.statusDot,
              { backgroundColor: obtenirCouleurStatut(statut) },
            ]}
          />
          <Text style={styles.statusLabel}>{statut}</Text>
        </View>

        <View style={styles.pickerContainer}>
          <Picker
            style={styles.picker}
            selectedValue={statut}
            onValueChange={setStatut}
            enabled={!updating}
          >
            {STATUTS.map((s) => (
              <Picker.Item key={s} label={s} value={s} />
            ))}
          </Picker>
        </View>

        {statut !== culture.statut && (
          <TouchableOpacity
            style={[styles.button, updating && styles.buttonDisabled]}
            onPress={changerStatut}
            disabled={updating}
          >
            {updating ? (
              <ActivityIndicator color={COLORS.surface} size="small" />
            ) : (
              <Text style={styles.buttonText}>Mettre à jour</Text>
            )}
          </TouchableOpacity>
        )}
      </View>

      {/* Informations */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Informations</Text>

        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <Ionicons name="calendar-outline" size={20} color={COLORS.primary} />
            <View style={styles.infoText}>
              <Text style={styles.infoLabel}>Date plantation</Text>
              <Text style={styles.infoValue}>
                {new Date(culture.dateplantation).toLocaleDateString('fr-FR')}
              </Text>
            </View>
          </View>

          <View style={styles.infoItem}>
            <Ionicons name="time-outline" size={20} color={COLORS.primary} />
            <View style={styles.infoText}>
              <Text style={styles.infoLabel}>Jours écoulés</Text>
              <Text style={styles.infoValue}>
                {calculerJours(culture.dateplantation)} jours
              </Text>
            </View>
          </View>
        </View>

        {culture.surfaceChamp && (
          <View style={styles.infoItem}>
            <Ionicons name="resize-outline" size={20} color={COLORS.primary} />
            <View style={styles.infoText}>
              <Text style={styles.infoLabel}>Surface</Text>
              <Text style={styles.infoValue}>{culture.surfaceChamp} ha</Text>
            </View>
          </View>
        )}

        {culture.latitude && culture.longitude && (
          <View style={styles.infoItem}>
            <Ionicons name="location-outline" size={20} color={COLORS.primary} />
            <View style={styles.infoText}>
              <Text style={styles.infoLabel}>Localisation</Text>
              <Text style={styles.infoValue}>
                {culture.latitude.toFixed(4)}, {culture.longitude.toFixed(4)}
              </Text>
            </View>
          </View>
        )}
      </View>

      {/* Actions */}
      <View style={styles.section}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('Observations')}
        >
          <Ionicons name="eye" size={24} color={COLORS.primary} />
          <Text style={styles.actionText}>Ajouter observation</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('Advice')}
        >
          <Ionicons name="bulb" size={24} color={COLORS.primary} />
          <Text style={styles.actionText}>Voir conseils</Text>
        </TouchableOpacity>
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
    padding: 24,
    alignItems: 'center',
    paddingTop: 40,
  },
  icon: {
    fontSize: 60,
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.surface,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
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
  statusCard: {
    backgroundColor: COLORS.surface,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  statusLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    backgroundColor: COLORS.surface,
    marginBottom: 12,
  },
  picker: {
    height: 50,
  },
  button: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: COLORS.surface,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 12,
  },
  infoItem: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    flex: 1,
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
  actionButton: {
    backgroundColor: COLORS.surface,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
  },
  actionText: {
    marginLeft: 12,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
});