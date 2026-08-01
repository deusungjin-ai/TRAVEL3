import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing, withSequence } from 'react-native-reanimated';

interface TimerProps {
  remainingSeconds: number;
  totalSeconds: number;
}

export const Timer: React.FC<TimerProps> = ({ remainingSeconds, totalSeconds }) => {
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (remainingSeconds <= 10 && remainingSeconds > 0) {
      pulse.value = withRepeat(
        withSequence(
          withTiming(1.08, { duration: 250, easing: Easing.ease }),
          withTiming(1, { duration: 250, easing: Easing.ease })
        ),
        -1,
        true
      );
    } else {
      pulse.value = withTiming(1);
    }
  }, [remainingSeconds]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const getColor = () => {
    if (remainingSeconds <= 10) return '#F43F5E'; // Danger Red
    if (remainingSeconds <= totalSeconds / 3) return '#F59E0B'; // Amber
    return '#38BDF8'; // Aero Blue
  };

  const currentColor = getColor();
  const progressPercent = Math.max(0, Math.min(1, remainingSeconds / totalSeconds)) * 100;

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.dial,
          { borderColor: currentColor, shadowColor: currentColor },
          animatedStyle,
        ]}
      >
        <View style={styles.innerDial}>
          <Text style={styles.timerLabel}>TELEMETRY TIMER</Text>
          <Text style={[styles.timeText, { color: currentColor }]}>
            {formatTime(Math.max(0, remainingSeconds))}
          </Text>
          <Text style={styles.percentText}>{Math.round(progressPercent)}% REMAINING</Text>
        </View>

        {/* Cockpit Gauge Marks */}
        <View style={[styles.gaugeMark, styles.markTop, { backgroundColor: currentColor }]} />
        <View style={[styles.gaugeMark, styles.markBottom, { backgroundColor: currentColor }]} />
        <View style={[styles.gaugeMark, styles.markLeft, { backgroundColor: currentColor }]} />
        <View style={[styles.gaugeMark, styles.markRight, { backgroundColor: currentColor }]} />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 12,
  },
  dial: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    position: 'relative',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 6,
  },
  innerDial: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerLabel: {
    color: '#64748B',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 2,
  },
  timeText: {
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 1.5,
    fontVariant: ['tabular-nums'],
  },
  percentText: {
    color: '#94A3B8',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginTop: 2,
  },
  gaugeMark: {
    position: 'absolute',
    borderRadius: 1,
  },
  markTop: {
    top: 6,
    width: 2,
    height: 6,
  },
  markBottom: {
    bottom: 6,
    width: 2,
    height: 6,
  },
  markLeft: {
    left: 6,
    width: 6,
    height: 2,
  },
  markRight: {
    right: 6,
    width: 6,
    height: 2,
  },
});
