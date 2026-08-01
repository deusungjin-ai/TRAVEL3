import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useGameStore } from '../state/useGameStore';
import { PlayerList } from '../components/PlayerList';
import { SessionCard } from '../components/SessionCard';
import { AviationBackground } from '../components/AviationBackground';
import { CockpitHeader } from '../components/CockpitHeader';
import { AviationButton } from '../components/AviationButton';
import { GamePhase } from '../game/types';

export const LobbyScreen = () => {
  const navigation = useNavigation<any>();
  const { isHost, connectedPlayers, sessionInfo, setPhase } = useGameStore();

  const handleStartGame = () => {
    if (connectedPlayers.length >= 4) {
      setPhase(GamePhase.ROLE_ASSIGN);
      navigation.navigate('RoleReveal');
    }
  };

  const renderHostView = () => {
    const isReady = connectedPlayers.length >= 4;

    return (
      <View style={styles.content}>
        {/* Session Telemetry Card */}
        <View style={styles.sessionCard}>
          <View style={styles.sessionHeader}>
            <View>
              <Text style={styles.sessionLabel}>FLIGHT DECK CODE</Text>
              <Text style={styles.sessionCode}>SK-7041</Text>
            </View>
            <View style={styles.statusBadge}>
              <View style={styles.radarPulse} />
              <Text style={styles.statusText}>RADAR ACTIVE</Text>
            </View>
          </View>
          <View style={styles.cardDivider} />
          <View style={styles.passengerRow}>
            <Text style={styles.passengerText}>FLIGHT MANIFEST (승객 명단)</Text>
            <Text style={[styles.passengerCount, { color: isReady ? '#38BDF8' : '#F59E0B' }]}>
              {connectedPlayers.length} / 10 PASSENGERS
            </Text>
          </View>
        </View>

        {/* Player List */}
        <View style={styles.listContainer}>
          <PlayerList players={connectedPlayers} columns={2} />
        </View>

        {/* Start Button */}
        <View style={styles.bottomBar}>
          <AviationButton
            title={isReady ? 'INITIATE FLIGHT (게임 시작)' : `REQ 4 PASSENGERS (${connectedPlayers.length}/4)`}
            onPress={handleStartGame}
            variant={isReady ? 'primary' : 'ghost'}
            disabled={!isReady}
            icon="🛫"
          />
        </View>
      </View>
    );
  };

  const renderClientView = () => (
    <View style={styles.content}>
      <View style={styles.sessionCard}>
        <Text style={styles.sessionLabel}>RADAR SCANNER</Text>
        <Text style={styles.scanTitle}>근처 비행편 세션을 검색 중입니다...</Text>
      </View>

      {sessionInfo.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.radarIcon}>📡</Text>
          <Text style={styles.emptyTitle}>발견된 FLIGHT DECK이 없습니다</Text>
          <Text style={styles.emptySub}>호스트가 세션을 개설할 때까지 대기하세요.</Text>
        </View>
      ) : (
        <FlatList
          data={sessionInfo}
          keyExtractor={item => item.sessionId}
          renderItem={({ item }) => (
            <SessionCard
              session={item}
              onJoin={(id) => {
                // BLE connection trigger
              }}
            />
          )}
          contentContainerStyle={styles.flatListPadding}
        />
      )}
    </View>
  );

  return (
    <AviationBackground useImage={false} mode="day">
      <CockpitHeader
        title={isHost ? 'FLIGHT LOBBY (대기실)' : 'SEARCH FLIGHT (세션 탐색)'}
        subtitle={isHost ? '탑승 객실 승객 확인 중' : '근처 BLE 신호 스캔'}
        statusBadge={isHost ? 'HOST MODE' : 'PASSENGER MODE'}
      />
      {isHost ? renderHostView() : renderClientView()}
    </AviationBackground>
  );
};

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  sessionCard: {
    backgroundColor: 'rgba(15, 23, 42, 0.82)',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
    marginBottom: 14,
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sessionLabel: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  sessionCode: {
    color: '#F8FAFC',
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 2,
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.4)',
  },
  radarPulse: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#38BDF8',
    marginRight: 6,
  },
  statusText: {
    color: '#38BDF8',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  cardDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    marginVertical: 12,
  },
  passengerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  passengerText: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '700',
  },
  passengerCount: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  scanTitle: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '700',
    marginTop: 6,
  },
  listContainer: {
    flex: 1,
  },
  bottomBar: {
    paddingTop: 10,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  radarIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyTitle: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 6,
  },
  emptySub: {
    color: '#94A3B8',
    fontSize: 13,
    textAlign: 'center',
  },
  flatListPadding: {
    paddingVertical: 10,
  },
});
