import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useSync } from '../../context/SyncContext';

const COLORS = {
  primary: '#2E7D32',
  secondary: '#558B2F',
  background: '#F5F5F1',
  surface: '#FFFFFF',
  text: '#1B1B1B',
  textSecondary: '#666666',
  border: '#E0E0E0',
  error: '#F44336',
  success: '#4CAF50',
};

const REGIONS = [
  'Analamanga',
  "Amoron'i Mania",
  'Androy',
  'Anosy',
  'Betsiboka',
  'Bongolava',
  'Diana',
  'Ihorombe',
  'Itasy',
  'Melaky',
  'Menabe',
  'Sava',
  'Vakinankaratra',
  'Vatovavy Fitovinany',
];

const LANGUES = [
  { label: 'Malagasy', value: 'mg' },
  { label: 'Français', value: 'fr' },
  { label: 'English', value: 'en' },
];

export default function RegisterScreen({ navigation }) {
  const { inscription, error, isLoading } = useAuth();
  const { isOnline } = useSync();
  const [form, setForm] = useState({
    nom: '',
    email: '',
    motdepasse: '',
    confirmationMotdepasse: '',
    region: 'Analamanga',
    langue: 'mg',
  });
  const [afficherMdp, setAfficherMdp] = useState(false);
  const [afficherConfirm, setAfficherConfirm] = useState(false);
  const [erreurLocal, setErreurLocal] = useState('');

  const validerEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const gererInscription = async () => {
    setErreurLocal('');

    if (!form.nom.trim()) {
      setErreurLocal('Veuillez entrer votre nom');
      return;
    }

    if (!form.email.trim()) {
      setErreurLocal('Veuillez entrer votre email');
      return;
    }

    if (!validerEmail(form.email)) {
      setErreurLocal('Email invalide');
      return;
    }

    if (form.motdepasse.length < 6) {
      setErreurLocal('Le mot de passe doit contenir 6 caractères minimum');
      return;
    }

    if (form.motdepasse !== form.confirmationMotdepasse) {
      setErreurLocal('Les mots de passe ne correspondent pas');
      return;
    }

    if (!isOnline) {
      setErreurLocal('Pas de connexion internet - Inscription impossible');
      return;
    }

    try {
      await inscription(
        form.nom,
        form.email,
        form.motdepasse,
        form.confirmationMotdepasse,
        form.region,
        form.langue
      );
    } catch (err) {
      setErreurLocal(err.erreur || 'Erreur inscription');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* En-tête */}
        <View style={styles.header}>
          <Text style={styles.logo}>🌱</Text>
          <Text style={styles.title}>Créer un compte</Text>
          <Text style={styles.subtitle}>Rejoignez la communauté agricole</Text>
        </View>

        {/* Statut réseau */}
        {!isOnline && (
          <View style={styles.offlineBanner}>
            <Ionicons name="ban" size={16} color={COLORS.error} />
            <Text style={styles.offlineText}>Mode hors ligne</Text>
          </View>
        )}

        {/* Formulaire */}
        <View style={styles.form}>
          {/* Nom */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Nom complet</Text>
            <View style={styles.inputContainer}>
              <Ionicons
                name="person-outline"
                size={20}
                color={COLORS.textSecondary}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Jean Rakoto"
                placeholderTextColor={COLORS.textSecondary}
                value={form.nom}
                onChangeText={(text) => setForm({ ...form, nom: text })}
                editable={!isLoading}
              />
            </View>
          </View>

          {/* Email */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Email</Text>
            <View style={styles.inputContainer}>
              <Ionicons
                name="mail-outline"
                size={20}
                color={COLORS.textSecondary}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="jean@email.com"
                placeholderTextColor={COLORS.textSecondary}
                value={form.email}
                onChangeText={(text) => setForm({ ...form, email: text })}
                editable={!isLoading}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>

          {/* Région */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Région</Text>
            <View style={styles.pickerContainer}>
              <Ionicons
                name="location-outline"
                size={20}
                color={COLORS.textSecondary}
                style={styles.inputIcon}
              />
              <Picker
                style={styles.picker}
                selectedValue={form.region}
                onValueChange={(value) => setForm({ ...form, region: value })}
                enabled={!isLoading}
              >
                {REGIONS.map((region) => (
                  <Picker.Item key={region} label={region} value={region} />
                ))}
              </Picker>
            </View>
          </View>

          {/* Mot de passe */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Mot de passe</Text>
            <View style={styles.inputContainer}>
              <Ionicons
                name="lock-closed-outline"
                size={20}
                color={COLORS.textSecondary}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                placeholderTextColor={COLORS.textSecondary}
                value={form.motdepasse}
                onChangeText={(text) => setForm({ ...form, motdepasse: text })}
                editable={!isLoading}
                secureTextEntry={!afficherMdp}
              />
              <TouchableOpacity
                onPress={() => setAfficherMdp(!afficherMdp)}
                style={styles.eyeIcon}
              >
                <Ionicons
                  name={afficherMdp ? 'eye-outline' : 'eye-off-outline'}
                  size={20}
                  color={COLORS.textSecondary}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Confirmation */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Confirmer le mot de passe</Text>
            <View style={styles.inputContainer}>
              <Ionicons
                name="lock-closed-outline"
                size={20}
                color={COLORS.textSecondary}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                placeholderTextColor={COLORS.textSecondary}
                value={form.confirmationMotdepasse}
                onChangeText={(text) =>
                  setForm({ ...form, confirmationMotdepasse: text })
                }
                editable={!isLoading}
                secureTextEntry={!afficherConfirm}
              />
              <TouchableOpacity
                onPress={() => setAfficherConfirm(!afficherConfirm)}
                style={styles.eyeIcon}
              >
                <Ionicons
                  name={afficherConfirm ? 'eye-outline' : 'eye-off-outline'}
                  size={20}
                  color={COLORS.textSecondary}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Langue */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Langue</Text>
            <View style={styles.pickerContainer}>
              <Ionicons
                name="language-outline"
                size={20}
                color={COLORS.textSecondary}
                style={styles.inputIcon}
              />
              <Picker
                style={styles.picker}
                selectedValue={form.langue}
                onValueChange={(value) => setForm({ ...form, langue: value })}
                enabled={!isLoading}
              >
                {LANGUES.map((langue) => (
                  <Picker.Item
                    key={langue.value}
                    label={langue.label}
                    value={langue.value}
                  />
                ))}
              </Picker>
            </View>
          </View>

          {/* Erreurs */}
          {(erreurLocal || error) && (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle" size={18} color={COLORS.error} />
              <Text style={styles.errorText}>{erreurLocal || error}</Text>
            </View>
          )}

          {/* Bouton Inscription */}
          <TouchableOpacity
            style={[
              styles.button,
              (isLoading || !isOnline) && styles.buttonDisabled,
            ]}
            onPress={gererInscription}
            disabled={isLoading || !isOnline}
          >
            {isLoading ? (
              <ActivityIndicator color={COLORS.surface} size="small" />
            ) : (
              <Text style={styles.buttonText}>S'inscrire</Text>
            )}
          </TouchableOpacity>

          {/* Lien connexion */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Déjà inscrit ? </Text>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              disabled={isLoading}
            >
              <Text style={styles.linkText}>Se connecter</Text>
            </TouchableOpacity>
          </View>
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
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logo: {
    fontSize: 60,
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  offlineBanner: {
    flexDirection: 'row',
    backgroundColor: '#ffebee',
    borderLeftColor: COLORS.error,
    borderLeftWidth: 4,
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    alignItems: 'center',
  },
  offlineText: {
    marginLeft: 12,
    color: COLORS.error,
    fontWeight: '500',
  },
  form: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 24,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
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
    backgroundColor: '#fafafa',
  },
  pickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: '#fafafa',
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
  eyeIcon: {
    padding: 8,
  },
  errorContainer: {
    flexDirection: 'row',
    backgroundColor: '#ffebee',
    borderLeftColor: COLORS.error,
    borderLeftWidth: 4,
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    alignItems: 'center',
  },
  errorText: {
    marginLeft: 12,
    color: COLORS.error,
    fontSize: 13,
    flex: 1,
  },
  button: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  linkText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
  },
});