import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View, ViewStyle, TextStyle } from 'react-native';
import { triggerHaptic } from '../utils/haptics';

interface AviationButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: string;
}

export const AviationButton: React.FC<AviationButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  style,
  textStyle,
  icon,
}) => {
  const handlePress = () => {
    if (disabled) return;
    triggerHaptic('medium');
    onPress();
  };

  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return {
          bg: '#0284C7',
          border: '#38BDF8',
          text: '#FFFFFF',
        };
      case 'secondary':
        return {
          bg: 'rgba(30, 41, 59, 0.85)',
          border: 'rgba(56, 189, 248, 0.4)',
          text: '#38BDF8',
        };
      case 'danger':
        return {
          bg: '#BE123C',
          border: '#FB7185',
          text: '#FFFFFF',
        };
      case 'ghost':
        return {
          bg: 'rgba(15, 23, 42, 0.4)',
          border: 'rgba(255, 255, 255, 0.15)',
          text: '#94A3B8',
        };
      default:
        return {
          bg: '#0284C7',
          border: '#38BDF8',
          text: '#FFFFFF',
        };
    }
  };

  const v = getVariantStyles();

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={handlePress}
      disabled={disabled}
      style={[
        styles.button,
        { backgroundColor: disabled ? 'rgba(30, 41, 59, 0.5)' : v.bg, borderColor: disabled ? 'rgba(255, 255, 255, 0.1)' : v.border },
        style,
      ]}
    >
      {/* Corner Bracket Detail */}
      <View style={styles.cornerTL} />
      <View style={styles.cornerBR} />

      <View style={styles.contentRow}>
        {icon ? <Text style={styles.icon}>{icon}</Text> : null}
        <Text
          style={[
            styles.text,
            { color: disabled ? '#64748B' : v.text },
            textStyle,
          ]}
        >
          {title}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 18,
    marginRight: 8,
  },
  text: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  cornerTL: {
    position: 'absolute',
    top: 4,
    left: 4,
    width: 6,
    height: 6,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  cornerBR: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 6,
    height: 6,
    borderBottomWidth: 1.5,
    borderRightWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
});
