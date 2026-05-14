import {
    ActivityIndicator,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import COLORS from '../styles/colors';
import TYPOGRAPHY from '../styles/typography';

export default function LoadingSpinner({
  size = 'large',
  color = COLORS.primary,
  text,
}) {
  return (
    <View style={styles.container}>
      <ActivityIndicator size={size} color={color} />
      {text && (
        <Text style={[styles.text, TYPOGRAPHY.body]}>
          {text}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    marginTop: 12,
    color: COLORS.textSecondary,
  },
});