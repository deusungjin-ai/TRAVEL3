import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Player, PlayerStatus } from '../game/types';
import { triggerHaptic } from '../utils/haptics';

interface PlayerListProps {
  players: Player[];
  onSelect?: (player: Player) => void;
  selectedId?: string;
  columns?: number;
}

export const PlayerList: React.FC<PlayerListProps> = ({ players, onSelect, selectedId, columns = 2 }) => {
  const renderItem = ({ item }: { item: Player }) => {
    const isDead = item.status === PlayerStatus.DEAD;
    const isDisconnected = item.status === PlayerStatus.DISCONNECTED;
    const isSelected = item.id === selectedId;

    const handlePress = () => {
      if (onSelect && !isDead) {
        triggerHaptic('selection');
        onSelect(item);
      }
    };

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        style={[
          styles.card,
          isDead && styles.deadCard,
          isSelected && styles.selectedCard,
          isDisconnected && styles.disconnectedCard,
        ]}
        onPress={handlePress}
        disabled={isDead || !onSelect}
      >
        <View style={styles.avatarWrapper}>
          <Text style={[styles.avatar, isDead && styles.deadAvatar]}>
            {isDead ? '💀' : isDisconnected ? '⚠️' : '👨‍✈️'}
          </Text>
        </View>

        <View style={styles.infoWrapper}>
          <Text style={[styles.name, isDead && styles.deadText]} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={[styles.statusTag, isDead ? styles.deadTag : styles.aliveTag]}>
            {isDead ? 'ELIMINATED' : isDisconnected ? 'SIGNAL LOST' : 'ACTIVE PASSENGER'}
          </Text>
        </View>

        {isSelected && (
          <View style={styles.checkmark}>
            <Text style={styles.checkText}>✓</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <FlatList
      data={players}
      renderItem={renderItem}
      keyExtractor={item => item.id}
      numColumns={columns}
      contentContainerStyle={styles.container}
      columnWrapperStyle={columns > 1 ? styles.row : undefined}
      showsVerticalScrollIndicator={false}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 6,
  },
  row: {
    justifyContent: 'space-between',
  },
  card: {
    flex: 1,
    margin: 5,
    padding: 14,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  deadCard: {
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    borderColor: 'rgba(239, 68, 68, 0.2)',
    opacity: 0.55,
  },
  disconnectedCard: {
    borderColor: '#F59E0B',
  },
  selectedCard: {
    borderColor: '#38BDF8',
    borderWidth: 2,
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
  },
  avatarWrapper: {
    marginRight: 10,
  },
  avatar: {
    fontSize: 24,
  },
  deadAvatar: {
    opacity: 0.6,
  },
  infoWrapper: {
    flex: 1,
  },
  name: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '800',
  },
  deadText: {
    color: '#94A3B8',
    textDecorationLine: 'line-through',
  },
  statusTag: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  aliveTag: {
    color: '#38BDF8',
  },
  deadTag: {
    color: '#EF4444',
  },
  checkmark: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: '#38BDF8',
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkText: {
    color: '#0F172A',
    fontSize: 10,
    fontWeight: '900',
  },
});
