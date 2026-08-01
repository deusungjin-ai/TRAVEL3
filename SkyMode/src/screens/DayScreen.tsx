import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useGameStore } from '../state/useGameStore';
import { Timer } from '../components/Timer';
import { PlayerList } from '../components/PlayerList';
import { AviationBackground } from '../components/AviationBackground';
import { CockpitHeader } from '../components/CockpitHeader';
import { AviationButton } from '../components/AviationButton';
import { GamePhase } from '../game/types';

export const DayScreen = () => {
  const navigation = useNavigation<any>();
  const { gameState, setPhase, isHost } = useGameStore();

  const skipToVote = () => {
    if (isHost) {
      setPhase(GamePhase.VOTE);
      navigation.navigate('Vote');
    } else {
      navigation.navigate('Vote');
    }
  };

  const eliminatedId = gameState.nightResult?.eliminatedPlayerId;
  const eliminatedPlayer = gameState.players.find(p => p.id === eliminatedId);

  return (
    <AviationBackground useImage={false} mode="day">
      <CockpitHeader
        title="DAY DISCUSSION (낮 토론)"
        subtitle="객실 승객 및 승무원 비상 회의"
        statusBadge="CABIN LIGHTS ON"
        accentColor="#38BDF8"
      />

      <View style={styles.container}>
        {/* Announcement Banner */}
        <View style={[styles.announcement, eliminatedId ? styles.dangerAnnouncement : styles.safeAnnouncement]}>
          <Text style={styles.announcementIcon}>{eliminatedId ? '⚠️' : '✅'}</Text>
          <View style={styles.announcementTextWrapper}>
            <Text style={styles.announcementTitle}>
              {eliminatedId ? 'NIGHT INCIDENT REPORT' : 'ALL PASSENGERS SAFE'}
            </Text>
            <Text style={styles.announcementDetail}>
              {eliminatedId && eliminatedPlayer
                ? `지난 밤 ${eliminatedPlayer.name} 님이 희생되었습니다.`
                : '지난 밤 아무런 인명 피해도 발생하지 않았습니다.'}
            </Text>
          </View>
        </View>

        {/* Flight Timer */}
        <Timer remainingSeconds={gameState.timer} totalSeconds={180} />

        <Text style={styles.instruction}>
          💬 승객 및 승무원 간에 자유롭게 토론을 진행하세요.
        </Text>

        {/* Player List Grid */}
        <View style={styles.listContainer}>
          <PlayerList players={gameState.players} columns={2} />
        </View>

        {/* Host Control */}
        {isHost && (
          <View style={styles.bottomBar}>
            <AviationButton
              title="END DISCUSSION & START VOTE (투표 시작)"
              onPress={skipToVote}
              variant="secondary"
              icon="🗳️"
            />
          </View>
        )}
      </View>
    </AviationBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  announcement: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginVertical: 8,
  },
  safeAnnouncement: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderColor: 'rgba(16, 185, 129, 0.4)',
  },
  dangerAnnouncement: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderColor: 'rgba(239, 68, 68, 0.4)',
  },
  announcementIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  announcementTextWrapper: {
    flex: 1,
  },
  announcementTitle: {
    color: '#F8FAFC',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
  },
  announcementDetail: {
    color: '#CBD5E1',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
  instruction: {
    color: '#38BDF8',
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
    marginVertical: 6,
  },
  listContainer: {
    flex: 1,
    marginTop: 8,
  },
  bottomBar: {
    paddingTop: 10,
  },
});
