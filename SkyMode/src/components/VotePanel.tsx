import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import { Player } from '../game/types';
import { PlayerList } from './PlayerList';
import { AviationButton } from './AviationButton';
import { triggerHaptic } from '../utils/haptics';

interface VotePanelProps {
  players: Player[];
  onConfirm: (player: Player) => void;
  confirmText?: string;
}

export const VotePanel: React.FC<VotePanelProps> = ({ players, onConfirm, confirmText = 'VOTE SELECTION (투표)' }) => {
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [showModal, setShowModal] = useState(false);

  const handleSelect = (player: Player) => {
    setSelectedPlayer(player);
  };

  const handleVoteClick = () => {
    if (selectedPlayer) {
      triggerHaptic('impact');
      setShowModal(true);
    }
  };

  const confirmVote = () => {
    if (selectedPlayer) {
      triggerHaptic('success');
      onConfirm(selectedPlayer);
      setShowModal(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.listWrapper}>
        <PlayerList
          players={players}
          onSelect={handleSelect}
          selectedId={selectedPlayer?.id}
          columns={2}
        />
      </View>
      
      <View style={styles.buttonWrapper}>
        <AviationButton
          title={selectedPlayer ? `${confirmText}: ${selectedPlayer.name}` : 'SELECT PASSENGER (대상 선택)'}
          onPress={handleVoteClick}
          variant={selectedPlayer ? 'danger' : 'ghost'}
          disabled={!selectedPlayer}
          icon="🎯"
        />
      </View>

      {/* Confirmation Modal */}
      <Modal visible={showModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalBadge}>ACTION CONFIRMATION</Text>
            </View>

            <Text style={styles.modalTitle}>선택을 확정하시겠습니까?</Text>
            <Text style={styles.modalText}>
              대상: <Text style={styles.targetHighlight}>{selectedPlayer?.name}</Text>
            </Text>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setShowModal(false)}
              >
                <Text style={styles.cancelText}>CANCEL (취소)</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.confirmBtn} onPress={confirmVote}>
                <Text style={styles.confirmText}>CONFIRM (확정)</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
  },
  listWrapper: {
    flex: 1,
  },
  buttonWrapper: {
    paddingTop: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(5, 10, 24, 0.88)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    width: '100%',
    backgroundColor: 'rgba(15, 23, 42, 0.96)',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1.5,
    borderColor: 'rgba(244, 63, 94, 0.4)',
    alignItems: 'center',
    shadowColor: '#F43F5E',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  modalHeader: {
    marginBottom: 12,
  },
  modalBadge: {
    color: '#F43F5E',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  modalTitle: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 8,
  },
  modalText: {
    color: '#CBD5E1',
    fontSize: 15,
    marginBottom: 24,
  },
  targetHighlight: {
    color: '#38BDF8',
    fontWeight: '800',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: 'rgba(30, 41, 59, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
  },
  cancelText: {
    color: '#94A3B8',
    fontWeight: '800',
    fontSize: 12,
    letterSpacing: 0.5,
  },
  confirmBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: '#BE123C',
    borderWidth: 1,
    borderColor: '#FB7185',
    alignItems: 'center',
  },
  confirmText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 12,
    letterSpacing: 0.5,
  },
});
