import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { BleConnectionState } from '../ble/BleTypes';

interface ConnectionBannerProps {
  status: BleConnectionState;
}

export const ConnectionBanner: React.FC<ConnectionBannerProps> = ({ status }) => {
  if (status === BleConnectionState.CONNECTED || status === BleConnectionState.DISCONNECTED) {
    return null;
  }

  const getStatusColor = () => {
    switch (status) {
      case BleConnectionState.CONNECTING: return '#F59E0B';
      case BleConnectionState.RECONNECTING: return '#F43F5E';
      case BleConnectionState.SCANNING: return '#38BDF8';
      default: return '#64748B';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case BleConnectionState.CONNECTING: return '📡 LINKING COCKPIT BLE TELEMETRY...';
      case BleConnectionState.RECONNECTING: return '⚠️ RE-ESTABLISHING FLIGHT SIGNAL...';
      case BleConnectionState.SCANNING: return '🔍 SCANNING PASSENGER RADAR SIGNALS...';
      default: return '';
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: getStatusColor() }]}>
      <Text style={styles.text}>{getStatusText()}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    zIndex: 99,
  },
  text: {
    color: '#0F172A',
    fontWeight: '900',
    fontSize: 11,
    letterSpacing: 1,
  },
});
