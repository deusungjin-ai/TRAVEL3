import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useGameStore } from '../state/useGameStore';
import { VotePanel } from '../components/VotePanel';
import { Timer } from '../components/Timer';
import { AviationBackground } from '../components/AviationBackground';
import { CockpitHeader } from '../components/CockpitHeader';

export const VoteScreen = () => {
  const { gameState, getAlivePlayers, myPlayerId, submitVote } = useGameStore();
  const [voted, setVoted] = useState(false);
  const alivePlayers = getAlivePlayers();

  const handleVote = (player: any) => {
    submitVote({
      voterId: myPlayerId,
      targetId: player.id,
    });
    setVoted(true);
  };

  return (
    <AviationBackground useImage={false} mode="tactical">
      <CockpitHeader
        title="CABIN VOTE LOCKDOWN"
        subtitle="의심 승객 추출 투표"
        statusBadge="TRACTICAL VOTE"
        accentColor="#F59E0B"
      />

      <View style={styles.container}>
        <Timer remainingSeconds={gameState.timer} totalSeconds={60} />

        {voted ? (
          <View style={styles.centerContent}>
            <Text style={styles.iconText}>🗳️</Text>
            <Text style={styles.statusTitle}>VOTE RECORDED (투표 집계 중)</Text>
            <Text style={styles.waitingText}>전체 승객의 투표 결과를 기다리는 중입니다.</Text>
            <View style={styles.tallyCard}>
              <Text style={styles.tallyLabel}>CURRENT VOTES SUBMITTED</Text>
              <Text style={styles.progressText}>
                {gameState.votes.length} / {alivePlayers.length} VOTED
              </Text>
            </View>
          </View>
        ) : (
          <View style={styles.voteContainer}>
            <Text style={styles.instruction}>
              ⚠️ 항공 안전을 위협하는 마피아 의심 대상을 선택하세요.
            </Text>
            <VotePanel
              players={alivePlayers}
              onConfirm={handleVote}
              confirmText="EJECT SELECTION (투표)"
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
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  iconText: {
    fontSize: 48,
    marginBottom: 12,
  },
  statusTitle: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  waitingText: {
    color: '#CBD5E1',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
  },
  tallyCard: {
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.4)',
    alignItems: 'center',
  },
  tallyLabel: {
    color: '#F59E0B',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 4,
  },
  progressText: {
    color: '#F8FAFC',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  voteContainer: {
    flex: 1,
    marginTop: 10,
  },
  instruction: {
    color: '#F59E0B',
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 12,
  },
});
