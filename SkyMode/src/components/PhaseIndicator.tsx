import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, interpolateColor } from 'react-native-reanimated';
import { GamePhase } from '../game/types';
import { PHASE_DISPLAY } from '../game/constants';

interface PhaseIndicatorProps {
  phase: GamePhase;
  round: number;
}

export const PhaseIndicator: React.FC<PhaseIndicatorProps> = ({ phase, round }) => {
  const colorProgress = useSharedValue(0);

  useEffect(() => {
    // Trigger color animation on phase change
    colorProgress.value = withTiming(colorProgress.value === 0 ? 1 : 0, { duration: 1000 });
  }, [phase]);

  const animatedStyle = useAnimatedStyle(() => {
    const bgColor = interpolateColor(
      colorProgress.value,
      [0, 1],
      ['rgba(108, 92, 231, 0.2)', 'rgba(0, 210, 255, 0.2)']
    );
    return { backgroundColor: bgColor };
  });

  const display = PHASE_DISPLAY[phase] || { label: '알 수 없음', emoji: '❓' };

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <Text style={styles.emoji}>{display.emoji}</Text>
      <View>
        <Text style={styles.phaseLabel}>{display.label}</Text>
        {round > 0 && <Text style={styles.roundLabel}>Round {round}</Text>}
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    marginVertical: 10,
    alignSelf: 'center',
    minWidth: 150,
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 24,
    marginRight: 10,
  },
  phaseLabel: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  roundLabel: {
    color: '#8892B0',
    fontSize: 12,
  },
});
