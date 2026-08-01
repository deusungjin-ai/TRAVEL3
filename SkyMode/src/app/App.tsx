import React from 'react';
import { SafeAreaView, StatusBar, StyleSheet } from 'react-native';
import { AppNavigator } from './navigation/AppNavigator';
import { GameProvider } from '../state/GameContext';
import { ConnectionBanner } from '../components/ConnectionBanner';
import { useGameStore } from '../state/useGameStore';

export const App = () => {
  // Using context and store to inject BLE dependencies
  // In a real app we would instantiate BleHost and BleClient here
  const { connectionStatus } = useGameStore();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0E27" />
      <GameProvider bleHost={null} bleClient={null}>
        <ConnectionBanner status={connectionStatus} />
        <AppNavigator />
      </GameProvider>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0E27',
  },
});
