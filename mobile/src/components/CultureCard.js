import { Ionicons } from '@expo/vector-icons';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import COLORS from '../styles/colors';
import TYPOGRAPHY from '../styles/typography';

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

export default function CultureCard({
  culture,
  onPress,
}) {
  const obtenirCouleurStatut = (statut) => {
    return COLORS.statuts[statut] || COLORS.textSecondary;
  };

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <Text style={styles.icon}>
          {ICONES[culture.typeculture] || '🌾'}
        </Text>
        <View style={styles.info}>
          <Text style={[styles.title, TYPOGRAPHY.h5]}>
            {culture.nomChamp}
          </Text>
          <Text style={[styles.subtitle, TYPOGRAPHY.bodySmall]}>
            {culture.typeculture}
          </Text>
        </View>
        <Ionicons
          name="chevron-forward"
          size={24}
          color={COLORS.textSecondary}
        />
      </View>

      <View style={styles.statusBar}>
        <View
          style={[
            styles.statusDot,
            { backgroundColor: obtenirCouleurStatut(culture.statut) },
          ]}
        />
        <Text style={[styles.statusText, TYPOGRAPHY.caption]}>
          {culture.statut}
        </Text>
      </View>

      {culture.dateplantation && (
        <Text style={[styles.date, TYPOGRAPHY.caption]}>
          Planté: {new Date(culture.dateplantation).toLocaleDateString('fr-FR')}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  icon: {
    fontSize: 32,
    marginRight: 12,
  },
  info: {
    flex: 1,
  },
  title: {
    color: COLORS.text,
  },
  subtitle: {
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
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  date: {
    color: COLORS.textSecondary,
  },
});