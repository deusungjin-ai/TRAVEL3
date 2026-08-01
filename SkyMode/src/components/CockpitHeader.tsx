import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface CockpitHeaderProps {
  title?: string;
  subtitle?: string;
  flightNo?: string;
  altitude?: string;
  statusBadge?: string;
  accentColor?: string;
}

export const CockpitHeader: React.FC<CockpitHeaderProps> = ({
  title = 'SKYMODE FLIGHT CONTROL',
  subtitle,
  flightNo = 'SK-7041',
  altitude = 'FL350 | 35,000 FT',
  statusBadge = 'SYSTEM NORMAL',
  accentColor = '#38BDF8',
}) => {
  return (
    <View style={styles.container}>
      {/* Telemetry Bar */}
      <View style={styles.telemetryBar}>
        <View style={styles.telemetryItem}>
          <View style={[styles.statusDot, { backgroundColor: accentColor }]} />
          <Text style={styles.telemetryText}>{flightNo}</Text>
        </View>
        <Text style={styles.telemetryText}>{altitude}</Text>
        <View style={[styles.badge, { borderColor: accentColor }]}>
          <Text style={[styles.badgeText, { color: accentColor }]}>{statusBadge}</Text>
        </View>
      </View>

      {/* Main Title Banner */}
      <View style={styles.titleRow}>
        <Text style={styles.titleText}>{title}</Text>
        {subtitle && <Text style={styles.subtitleText}>{subtitle}</Text>}
      </View>
      <View style={[styles.divider, { backgroundColor: `${accentColor}40` }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  telemetryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 10,
  },
  telemetryItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  telemetryText: {
    color: '#94A3B8',
    fontSize: 11,
    letterSpacing: 1,
    fontWeight: '700',
    fontFamily: 'Platform',
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  titleRow: {
    alignItems: 'center',
    marginVertical: 4,
  },
  titleText: {
    color: '#F8FAFC',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 1.5,
    textAlign: 'center',
  },
  subtitleText: {
    color: '#38BDF8',
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.8,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginTop: 10,
    width: '100%',
  },
});
