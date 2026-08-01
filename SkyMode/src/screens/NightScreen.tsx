import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useGameStore } from '../state/useGameStore';
import { Role, NightActionType, GamePhase } from '../game/types';
import { Timer } from '../components/Timer';
import { VotePanel } from '../components/VotePanel';
import { AviationBackground } from '../components/AviationBackground';
import { CockpitHeader } from '../components/CockpitHeader';

export const NightScreen = () => {
  const navigation = useNavigation<any>();
  const { gameState, myRole, myPlayerId, submitNightAction, getAlivePlayers } = useGameStore();
  const alivePlayers = getAlivePlayers().filter(p => p.id !== myPlayerId);
  const [actionSubmitted, setActionSubmitted] = useState(false);

  const handleAction = (player: any) => {
    let type: NightActionType;
    if (myRole === Role.MAFIA) type = NightActionType.MAFIA_KILL;
    else if (myRole === Role.DOCTOR) type = NightActionType.DOCTOR_SAVE;
    else if (myRole === Role.POLICE) type = NightActionType.POLICE_CHECK;
    else return;

    submitNightAction({
      actorId: myPlayerId,
      targetId: player.id,
      type,
    });
    setActionSubmitted(true);
  };

  const renderContent = () => {
    if (actionSubmitted) {
      return (
        <View style={styles.centerContent}>
          <Text style={styles.radarPulseIcon}>📡</Text>
          <Text style={styles.statusTitle}>NIGHT ACTION SUBMITTED</Text>
          <Text style={styles.waitingText}>작전 명령 완료. 다른 승무원의 암전 조작을 기다리고 있습니다...</Text>
        </View>
      );
    }

    if (myRole === Role.CITIZEN) {
      return (
        <View style={styles.centerContent}>
          <Text style={styles.radarPulseIcon}>🌙</Text>
          <Text style={styles.statusTitle}>CABIN DEPRESSURIZED / NIGHT MODE</Text>
          <Text style={styles.waitingText}>객실 조명이 소등되었습니다. 눈을 감고 대기하세요.</Text>
        </View>
      );
    }

    let instruction = '';
    let confirmText = '작전 수행';
    if (myRole === Role.MAFIA) {
      instruction = '🚨 무력화할 비행 승객을 선택하세요.';
      confirmText = '무력화 대상 확정';
    } else if (myRole === Role.DOCTOR) {
      instruction = '🚑 긴급 의료 지원할 승객을 선택하세요.';
      confirmText = '의료 지원 확정';
    } else if (myRole === Role.POLICE) {
      instruction = '🔍 신원 조사를 실시할 승객을 선택하세요.';
      confirmText = '신원 조사 확정';
    }

    return (
      <View style={styles.actionContainer}>
        <Text style={styles.instruction}>{instruction}</Text>
        <VotePanel
          players={alivePlayers}
          onConfirm={handleAction}
          confirmText={confirmText}
        />
      </View>
    );
  };

  return (
    <AviationBackground useImage={false} mode="night">
      <CockpitHeader
        title="NIGHT OPERATION (밤 작전)"
        subtitle="보안 및 기밀 특수 작전 수행"
        statusBadge="EMERGENCY NIGHT"
        accentColor="#F43F5E"
      />

      <View style={styles.container}>
        <Timer remainingSeconds={gameState.timer} totalSeconds={30} />
        {renderContent()}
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
  radarPulseIcon: {
    fontSize: 54,
    marginBottom: 16,
  },
  statusTitle: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 8,
    textAlign: 'center',
  },
  waitingText: {
    color: '#CBD5E1',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
  },
  actionContainer: {
    flex: 1,
    marginTop: 10,
  },
  instruction: {
    color: '#F43F5E',
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 12,
    textAlign: 'center',
  },
});
