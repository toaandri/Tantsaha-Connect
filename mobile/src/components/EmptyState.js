import {
    StyleSheet,
    Text,
    View,
} from 'react-native';
import COLORS from '../styles/colors';
import TYPOGRAPHY from '../styles/typography';
import Button from './Button';

export default function EmptyState({
  icon = '🌾',
  title = 'Aucune donnée',
  description,
  actionLabel,
  onAction,
  style,
}) {
  return (
    <View style={[styles.container, style]}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={[styles.title, TYPOGRAPHY.h4]}>
        {title}
      </Text>
      {description && (
        <Text style={[styles.description, TYPOGRAPHY.body]}>
          {description}
        </Text>
      )}
      {actionLabel && onAction && (
        <Button
          title={actionLabel}
          onPress={onAction}
          variant="primary"
          size="md"
          style={styles.button}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  icon: {
    fontSize: 64,
    marginBottom: 16,
  },
  title: {
    color: COLORS.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  description: {
    color: COLORS.textSecondary,
    marginBottom: 24,
    textAlign: 'center',
  },
  button: {
    minWidth: 150,
  },
});