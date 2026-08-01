import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useGameStore } from '../state/useGameStore';
import { WinCondition, GamePhase } from '../game/types';
import { AviationBackground } from '../components/AviationBackground';
import { CockpitHeader } from '../components/CockpitHeader';
import { AviationButton } from '../components/AviationButton';

export const ResultScreen = () => {
  const navigation = useNavigation<any>();
  const { gameState, reset, isHost, setPhase } = useGameStore();

  const handleNext = () => {
    if (gameState.winCondition !== WinCondition.NONE) {
      reset();
      navigation.navigate('Home');
    } else {
      if (isHost) {
        setPhase(GamePhase.NIGHT);
        navigation.navigate('Night');
      } else {
        navigation.navigate('Night');
      }
    }
  };

  const renderGameEnd = () => {
    const isMafiaWin = gameState.winCondition === WinCondition.MAFIA_WIN;
    return (
      <View style={styles.centerContent}>
        <View style={styles.resultBadge}>
          <Text style={styles.badgeText}>BLACK BOX FLIGHT LOG DEBRIEF</Text>
        </View>

        <Text style={styles.winIcon}>{isMafiaWin ? '🚨' : '🛩️'}</Text>
        <Text style={styles.resultTitle}>FLIGHT COMPLETED</Text>
        <Text style={[styles.winner, { color: isMafiaWin ? '#F43F5E' : '#10B981' }]}>
          {isMafiaWin ? 'SABOTEUR (마피아) 승리!' : 'PASSENGER (시민) 승리!'}
        </Text>

        <View style={styles.bottomBar}>
          <AviationButton
            title="RETURN TO MAIN FLIGHT DECK (처음으로)"
            onPress={handleNext}
            variant="primary"
            icon="🏠"
          />
        </View>
      </View>
    );
  };

  const renderRoundResult = () => {
    const eliminated = gameState.voteResult?.eliminatedPlayerId;
    const player = gameState.players.find(p => p.id === eliminated);

    return (
      <View style={styles.centerContent}>
        <View style={styles.resultBadge}>
          <Text style={styles.badgeText}>ROUND EJECTION DEBRIEF</Text>
        </View>

        <Text style={styles.resultTitle}>VOTE EXECUTION RESULT</Text>

        <View style={styles.resultCard}>
          {eliminated && player ? (
            <>
              <Text style={styles.elimIcon}>⚠️</Text>
              <Text style={styles.resultText}>
                <Text style={styles.highlightName}>{player.name}</Text> 님이 항공기에서 EJECT(처형) 되었습니다.
              </Text>
            </>
          ) : (
            <>
              <Text style={styles.elimIcon}>🛡️</Text>
              <Text style={styles.resultText}>아무도 처형되지 않았습니다. (무효 처리)</Text>
            </>
          )}
        </View>

        {isHost ? (
          <View style={styles.bottomBar}>
            <AviationButton
              title="PROCEED TO NEXT NIGHT (다음 라운드로)"
              onPress={handleNext}
              variant="primary"
              icon="🌙"
            />
          </View>
        ) : (
          <Text style={styles.waitText}>호스트가 다음 라운드를 개시할 때까지 대기하세요...</Text>
        )}
      </View>
    );
  };

  return (
    <AviationBackground useImage={false} mode="result">
      <CockpitHeader
        title="FLIGHT DEBRIEF (결과 리포트)"
        subtitle="블랙박스 및 라운드 결과 기록"
        statusBadge="LOG RECORDED"
        accentColor="#10B981"
      />

      <View style={styles.container}>
        {gameState.winCondition !== WinCondition.NONE ? renderGameEnd() : renderRoundResult()}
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
    paddingHorizontal: 16,
  },
  resultBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
    marginBottom: 16,
  },
  badgeText: {
    color: '#10B981',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  winIcon: {
    fontSize: 64,
    marginBottom: 12,
  },
  elimIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  resultTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#94A3B8',
    letterSpacing: 2,
    marginBottom: 10,
  },
  winner: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 36,
    textAlign: 'center',
  },
  resultCard: {
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    borderRadius: 18,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    width: '100%',
    marginVertical: 20,
  },
  resultText: {
    fontSize: 16,
    color: '#F8FAFC',
    textAlign: 'center',
    lineHeight: 24,
    fontWeight: '700',
  },
  highlightName: {
    color: '#EF4444',
    fontWeight: '900',
  },
  bottomBar: {
    width: '100%',
    marginTop: 12,
  },
  waitText: {
    color: '#94A3B8',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 20,
    fontWeight: '600',
  },
});
