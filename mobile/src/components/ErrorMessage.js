import { Ionicons } from '@expo/vector-icons';
import {
  StyleSheet,
  Text,
  View,
} from 'react-native';
import COLORS from '../styles/colors';
import TYPOGRAPHY from '../styles/typography';

export default function ErrorMessage({
  message,
  type = 'error',
  style,
}) {
  const getTypeStyle = () => {
    switch (type) {
      case 'error':
        return {
          backgroundColor: '#ffebee',
          borderLeftColor: COLORS.error,
          color: COLORS.error,
          icon: 'alert-circle',
        };
      case 'warning':
        return {
          backgroundColor: '#fff3cd',
          borderLeftColor: COLORS.warning,
          color: '#856404',
          icon: 'warning',
        };
      case 'info':
        return {
          backgroundColor: '#e3f2fd',
          borderLeftColor: COLORS.info,
          color: '#0d47a1',
          icon: 'information-circle',
        };
      case 'success':
        return {
          backgroundColor: '#e8f5e9',
          borderLeftColor: COLORS.success,
          color: '#2e7d32',
          icon: 'checkmark-circle',
        };
      default:
        return {
          backgroundColor: '#ffebee',
          borderLeftColor: COLORS.error,
          color: COLORS.error,
          icon: 'alert-circle',
        };
    }
  };

  const typeStyle = getTypeStyle();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: typeStyle.backgroundColor,
          borderLeftColor: typeStyle.borderLeftColor,
        },
        style,
      ]}
    >
      <Ionicons
        name={typeStyle.icon}
        size={18}
        color={typeStyle.color}
      />
      <Text
        style={[
          styles.text,
          TYPOGRAPHY.bodySmall,
          { color: typeStyle.color },
        ]}
      >
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderLeftWidth: 4,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  text: {
    marginLeft: 12,
    flex: 1,
  },
});