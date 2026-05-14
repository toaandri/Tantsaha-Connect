import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import COLORS from '../styles/colors';
import TYPOGRAPHY from '../styles/typography';

export default function Button({
  title,
  icon,
  variant = 'primary',
  size = 'md',
  onPress,
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
}) {
  const getVariantStyle = () => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: COLORS.primary,
          color: COLORS.surface,
        };
      case 'secondary':
        return {
          backgroundColor: COLORS.secondary,
          color: COLORS.surface,
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: COLORS.border,
          color: COLORS.text,
        };
      case 'danger':
        return {
          backgroundColor: COLORS.error,
          color: COLORS.surface,
        };
      case 'ghost':
        return {
          backgroundColor: 'transparent',
          color: COLORS.primary,
        };
      default:
        return {
          backgroundColor: COLORS.primary,
          color: COLORS.surface,
        };
    }
  };

  const getSizeStyle = () => {
    switch (size) {
      case 'sm':
        return {
          paddingVertical: 8,
          paddingHorizontal: 12,
          borderRadius: 6,
        };
      case 'md':
        return {
          paddingVertical: 12,
          paddingHorizontal: 16,
          borderRadius: 8,
        };
      case 'lg':
        return {
          paddingVertical: 16,
          paddingHorizontal: 20,
          borderRadius: 10,
        };
      default:
        return {
          paddingVertical: 12,
          paddingHorizontal: 16,
          borderRadius: 8,
        };
    }
  };

  const variantStyle = getVariantStyle();
  const sizeStyle = getSizeStyle();

  return (
    <TouchableOpacity
      style={[
        styles.button,
        sizeStyle,
        { backgroundColor: variantStyle.backgroundColor },
        fullWidth && styles.fullWidth,
        (disabled || loading) && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator
          color={variantStyle.color}
          size={size === 'sm' ? 'small' : 'small'}
        />
      ) : (
        <View style={styles.content}>
          {icon && (
            <Ionicons
              name={icon}
              size={16}
              color={variantStyle.color}
              style={styles.icon}
            />
          )}
          <Text
            style={[
              styles.text,
              TYPOGRAPHY.button,
              { color: variantStyle.color },
            ]}
          >
            {title}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 44,
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.6,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    marginRight: 8,
  },
  text: {
    fontWeight: '600',
  },
});