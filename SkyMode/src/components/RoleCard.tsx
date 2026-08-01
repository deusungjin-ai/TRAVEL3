import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { Role } from '../game/types';
import { ROLE_DISPLAY } from '../game/constants';
import { triggerHaptic } from '../utils/haptics';

interface RoleCardProps {
  role?: Role;
  onHide?: () => void;
}

export const RoleCard: React.FC<RoleCardProps> = ({ role }) => {
  const [flipped, setFlipped] = useState(false);
  const flipValue = useSharedValue(0);

  const handlePress = () => {
    if (!role) return;
    triggerHaptic('medium');
    setFlipped(!flipped);
    flipValue.value = withSpring(flipped ? 0 : 180, { damping: 14, stiffness: 90 });
  };

  const frontStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(flipValue.value, [0, 180], [0, 180]);
    return {
      transform: [{ rotateY: `${rotateY}deg` }],
      opacity: flipValue.value < 90 ? 1 : 0,
      zIndex: flipValue.value < 90 ? 2 : 1,
    };
  });

  const backStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(flipValue.value, [0, 180], [180, 360]);
    return {
      transform: [{ rotateY: `${rotateY}deg` }],
      opacity: flipValue.value > 90 ? 1 : 0,
      zIndex: flipValue.value > 90 ? 2 : 1,
    };
  });

  const roleInfo = role ? ROLE_DISPLAY[role] : null;

  return (
    <TouchableOpacity activeOpacity={0.92} onPress={handlePress} style={styles.container}>
      {/* Front Card (Unrevealed Dossier) */}
      <Animated.View style={[styles.card, styles.frontCard, frontStyle]}>
        <View style={styles.stampHeader}>
          <Text style={styles.stampText}>RESTRICTED ACCESS</Text>
        </View>

        <View style={styles.frontIconWrapper}>
          <Text style={styles.frontIcon}>🛡️</Text>
        </View>

        <Text style={styles.frontTitle}>FLIGHT DUTY ASSIGNMENT</Text>
        <Text style={styles.tapText}>보안 기밀 역할을 확인하려면 탭하세요</Text>
        <View style={styles.hudTarget} />
      </Animated.View>
      
      {/* Back Card (Revealed Role) */}
      {roleInfo && (
        <Animated.View style={[styles.card, styles.backCard, { borderColor: roleInfo.color }, backStyle]}>
          <View style={[styles.roleBadge, { backgroundColor: `${roleInfo.color}25`, borderColor: roleInfo.color }]}>
            <Text style={[styles.roleBadgeText, { color: roleInfo.color }]}>CONFIRMED CREW ROLE</Text>
          </View>

          <Text style={styles.emoji}>{roleInfo.emoji}</Text>
          <Text style={[styles.roleName, { color: roleInfo.color }]}>{roleInfo.label}</Text>
          <Text style={styles.description}>{roleInfo.description}</Text>

          <View style={styles.cardFooter}>
            <Text style={styles.footerText}>KEEP THIS CREW IDENTITY CONFIDENTIAL</Text>
          </View>
        </Animated.View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 280,
    height: 400,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 24,
    backgroundColor: 'rgba(15, 23, 42, 0.92)',
    borderWidth: 1.5,
    backfaceVisibility: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 8,
  },
  frontCard: {
    borderColor: 'rgba(56, 189, 248, 0.4)',
  },
  backCard: {
    borderWidth: 2,
  },
  stampHeader: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.5)',
  },
  stampText: {
    color: '#EF4444',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  frontIconWrapper: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(30, 41, 59, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
  },
  frontIcon: {
    fontSize: 44,
  },
  frontTitle: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 1.5,
    textAlign: 'center',
  },
  tapText: {
    color: '#38BDF8',
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  hudTarget: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.5)',
    borderStyle: 'dashed',
  },
  roleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  roleBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
  emoji: {
    fontSize: 72,
    marginVertical: 10,
  },
  roleName: {
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  description: {
    color: '#CBD5E1',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
    fontWeight: '500',
  },
  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    paddingTop: 10,
    width: '100%',
    alignItems: 'center',
  },
  footerText: {
    color: '#94A3B8',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
});
