import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import * as Location from 'expo-location';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { useCulture } from '../../context/CultureContext';
import { useSync } from '../../context/SyncContext';

const COLORS = {
  primary: '#2E7D32',
  background: '#F5F5F1',
  surface: '#FFFFFF',
  text: '#1B1B1B',
  textSecondary: '#666666',
  border: '#E0E0E0',
  error: '#F44336',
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

export default function AddCultureScreen({ navigation }) {
  const { creerCulture, isLoading } = useCulture();
  const { isOnline } = useSync();
  const [form, setForm] = useState({
    typeculture: 'riz',
    nomChamp: '',
    dateplantation: new Date().toISOString().split('T')[0],
    surfaceChamp: '',
    latitude: '',
    longitude: '',
  });
  const [erreur, setErreur] = useState('');

  const obtenirLocalisation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission refusée');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setForm({
        ...form,
        latitude: location.coords.latitude.toString(),
        longitude: location.coords.longitude.toString(),
      });
      Alert.alert('Localisation obtenue');
    } catch (error) {
      Alert.alert('Erreur', 'Impossible d\'obtenir la localisation');
    }
  };

  const gererCreation = async () => {
    setErreur('');

    if (!form.nomChamp.trim()) {
      setErreur('Nom du champ requis');
      return;
    }

    if (!form.dateplantation) {
      setErreur('Date de plantation requise');
      return;
    }

    if (!isOnline) {
      setErreur('Pas de connexion - Opération impossible');
      return;
    }

    try {
      await creerCulture(
        form.typeculture,
        form.nomChamp,
        form.dateplantation,
        form.surfaceChamp || null,
        form.latitude ? parseFloat(form.latitude) : null,
        form.longitude ? parseFloat(form.longitude) : null
      );
      Alert.alert('Succès', 'Culture créée');
      navigation.goBack();
    } catch (err) {
      setErreur(err.erreur || 'Erreur création');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Type */}
        <View style={styles.pickerContainer}>
        <Ionicons name="leaf" size={20} color={COLORS.textSecondary} style={styles.inputIcon} />
          <Picker
            selectedValue={form.typeculture}
            onValueChange={(itemValue) => setForm({...form, typeculture: itemValue})}  // ← Ajout crucial !
            style={styles.picker}
          >
            {TYPES.map((type) => (
              <Picker.Item key={type} label={type.charAt(0).toUpperCase() + type.slice(1)} value={type} />
            ))}
          </Picker>
        </View>

        {/* Nom champ */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Nom du champ</Text>
          <View style={styles.inputContainer}>
            <Ionicons
              name="home-outline"
              size={20}
              color={COLORS.textSecondary}
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.input}
              placeholder="Ex: Champ Nord"
              placeholderTextColor={COLORS.textSecondary}
              value={form.nomChamp}
              onChangeText={(text) => setForm({ ...form, nomChamp: text })}
              editable={!isLoading}
            />
          </View>
        </View>

        {/* Date */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Date de plantation</Text>
          <TouchableOpacity style={styles.dateInput}>
            <Ionicons
              name="calendar-outline"
              size={20}
              color={COLORS.textSecondary}
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.input}
              placeholder="AAAA-MM-JJ"
              placeholderTextColor={COLORS.textSecondary}
              value={form.dateplantation}
              onChangeText={(text) => setForm({ ...form, dateplantation: text })}
              editable={!isLoading}
            />
          </TouchableOpacity>
        </View>

        {/* Surface */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Surface (ha)</Text>
          <View style={styles.inputContainer}>
            <Ionicons
              name="resize-outline"
              size={20}
              color={COLORS.textSecondary}
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.input}
              placeholder="2.5"
              placeholderTextColor={COLORS.textSecondary}
              value={form.surfaceChamp}
              onChangeText={(text) => setForm({ ...form, surfaceChamp: text })}
              editable={!isLoading}
              keyboardType="decimal-pad"
            />
          </View>
        </View>

        {/* Localisation */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Localisation</Text>
          <TouchableOpacity
            style={styles.locButton}
            onPress={obtenirLocalisation}
            disabled={isLoading}
          >
            <Ionicons name="location" size={20} color={COLORS.primary} />
            <Text style={styles.locButtonText}>Obtenir localisation</Text>
          </TouchableOpacity>

          {form.latitude && (
            <Text style={styles.locText}>
              {form.latitude.substring(0, 8)}, {form.longitude.substring(0, 8)}
            </Text>
          )}
        </View>

        {/* Erreur */}
        {erreur && (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={18} color={COLORS.error} />
            <Text style={styles.errorText}>{erreur}</Text>
          </View>
        )}

        {/* Boutons */}
        <View style={styles.buttons}>
          <TouchableOpacity
            style={[styles.button, styles.buttonSecondary]}
            onPress={() => navigation.goBack()}
            disabled={isLoading}
          >
            <Text style={styles.buttonSecondaryText}>Annuler</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, isLoading && styles.buttonDisabled]}
            onPress={gererCreation}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={COLORS.surface} size="small" />
            ) : (
              <Text style={styles.buttonText}>Créer</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 16,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: COLORS.surface,
  },
  pickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: COLORS.surface,
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: COLORS.text,
  },
  picker: {
    flex: 1,
    height: 50,
  },
  dateInput: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: COLORS.surface,
  },
  locButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#e8f5e9',
  },
  locButtonText: {
    marginLeft: 8,
    color: COLORS.primary,
    fontWeight: '500',
  },
  locText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 8,
  },
  errorContainer: {
    flexDirection: 'row',
    backgroundColor: '#ffebee',
    borderLeftColor: COLORS.error,
    borderLeftWidth: 4,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  errorText: {
    marginLeft: 12,
    color: COLORS.error,
    fontSize: 13,
    flex: 1,
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  button: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonSecondary: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  buttonSecondaryText: {
    color: COLORS.text,
    fontWeight: '600',
  },
  buttonText: {
    color: COLORS.surface,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});