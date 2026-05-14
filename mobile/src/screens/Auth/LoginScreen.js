import { Ionicons } from '@expo/vector-icons';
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

export default function LoginScreen({ navigation }) {
  const { connexion, error, isLoading } = useAuth();
  const { isOnline } = useSync();
  const [email, setEmail] = useState('');
  const [motdepasse, setMotdepasse] = useState('');
  const [afficherMdp, setAfficherMdp] = useState(false);
  const [erreurLocal, setErreurLocal] = useState('');

  const validerEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const gererConnexion = async () => {
    setErreurLocal('');

    if (!email.trim()) {
      setErreurLocal('Veuillez entrer votre email');
      return;
    }

    if (!validerEmail(email)) {
      setErreurLocal('Email invalide');
      return;
    }

    if (!motdepasse.trim()) {
      setErreurLocal('Veuillez entrer votre mot de passe');
      return;
    }

    if (!isOnline) {
      setErreurLocal('Pas de connexion internet - Connexion impossible');
      return;
    }

    try {
      await connexion(email, motdepasse);
      // Navigation automatique via App.js après authentification
    } catch (err) {
      setErreurLocal(err.erreur || 'Erreur connexion');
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
          <Text style={styles.logo}>🌾</Text>
          <Text style={styles.title}>Tantsaha Connect</Text>
          <Text style={styles.subtitle}>Gestion agricole intelligente</Text>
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
                placeholder="votre@email.com"
                placeholderTextColor={COLORS.textSecondary}
                value={email}
                onChangeText={setEmail}
                editable={!isLoading}
                keyboardType="email-address"
                autoCapitalize="none"
              />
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
                value={motdepasse}
                onChangeText={setMotdepasse}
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

          {/* Messages d'erreur */}
          {(erreurLocal || error) && (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle" size={18} color={COLORS.error} />
              <Text style={styles.errorText}>{erreurLocal || error}</Text>
            </View>
          )}

          {/* Bouton Connexion */}
          <TouchableOpacity
            style={[
              styles.button,
              (isLoading || !isOnline) && styles.buttonDisabled,
            ]}
            onPress={gererConnexion}
            disabled={isLoading || !isOnline}
          >
            {isLoading ? (
              <ActivityIndicator color={COLORS.surface} size="small" />
            ) : (
              <Text style={styles.buttonText}>Connexion</Text>
            )}
          </TouchableOpacity>

          {/* Lien inscription */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Pas de compte ? </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('Register')}
              disabled={isLoading}
            >
              <Text style={styles.linkText}>Créer un compte</Text>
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
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: COLORS.text,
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