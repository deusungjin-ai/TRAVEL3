import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SessionInfo } from '../game/types';
import { triggerHaptic } from '../utils/haptics';

interface SessionCardProps {
  session: SessionInfo;
  onJoin: (sessionId: string) => void;
}

export const SessionCard: React.FC<SessionCardProps> = ({ session, onJoin }) => {
  const handlePress = () => {
    if (!session.isGameStarted) {
      triggerHaptic('impact');
      onJoin(session.sessionId);
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.info}>
        <View style={styles.headerRow}>
          <Text style={styles.planeIcon}>✈️</Text>
          <Text style={styles.hostName}>{session.hostName} PILOT FLIGHT</Text>
        </View>
        <Text style={styles.details}>
          PASSENGERS: {session.playerCount}/{session.maxPlayers}  |  SIGNAL: {session.rssi ? `${session.rssi} dBm` : 'EXCELLENT'}
        </Text>
      </View>

      <TouchableOpacity
        style={[styles.joinBtn, session.isGameStarted && styles.disabledBtn]}
        onPress={handlePress}
        disabled={session.isGameStarted}
      >
        <Text style={[styles.btnText, session.isGameStarted && styles.disabledBtnText]}>
          {session.isGameStarted ? 'IN FLIGHT' : 'BOARD (참여)'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.25)',
  },
  info: {
    flex: 1,
    paddingRight: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  planeIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  hostName: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  details: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  joinBtn: {
    backgroundColor: '#0284C7',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#38BDF8',
  },
  disabledBtn: {
    backgroundColor: 'rgba(30, 41, 59, 0.5)',
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  btnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 12,
    letterSpacing: 0.5,
  },
  disabledBtnText: {
    color: '#64748B',
  },
});
