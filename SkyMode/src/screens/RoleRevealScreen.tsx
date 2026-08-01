import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useGameStore } from '../state/useGameStore';
import { RoleCard } from '../components/RoleCard';
import { AviationBackground } from '../components/AviationBackground';
import { CockpitHeader } from '../components/CockpitHeader';
import { AviationButton } from '../components/AviationButton';
import { GamePhase } from '../game/types';

export const RoleRevealScreen = () => {
  const navigation = useNavigation<any>();
  const { myRole, setPhase, isHost } = useGameStore();

  const handleConfirm = () => {
    if (isHost) {
      setPhase(GamePhase.NIGHT);
      navigation.navigate('Night');
    } else {
      navigation.navigate('Night');
    }
  };

  return (
    <AviationBackground useImage={false} mode="tactical">
      <CockpitHeader
        title="CLASSIFIED ROLE DEBRIEF"
        subtitle="역할 할당 확인"
        statusBadge="CONFIDENTIAL"
        accentColor="#F59E0B"
      />

      <View style={styles.container}>
        <Text style={styles.instruction}>
          카드를 터치하여 자신의 승무원/승객 역할을 확인하세요.
        </Text>

        <View style={styles.cardContainer}>
          <RoleCard role={myRole} />
        </View>

        <View style={styles.bottomBar}>
          <AviationButton
            title="CONFIRM ROLE & START NIGHT (확인)"
            onPress={handleConfirm}
            variant="primary"
            icon="🔒"
          />
        </View>
      </View>
    </AviationBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 24,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  instruction: {
    color: '#CBD5E1',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 8,
  },
  cardContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 16,
  },
  bottomBar: {
    width: '100%',
  },
});
