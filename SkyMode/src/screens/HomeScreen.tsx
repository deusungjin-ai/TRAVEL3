import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useGameStore } from '../state/useGameStore';
import { AviationBackground } from '../components/AviationBackground';
import { AviationButton } from '../components/AviationButton';

export const HomeScreen = () => {
  const navigation = useNavigation<any>();
  const { setIsHost, setMyPlayerInfo } = useGameStore();
  const [name, setName] = useState('');

  const handleHost = () => {
    if (!name.trim()) return;
    setIsHost(true);
    setMyPlayerInfo(`host-${Date.now()}`, name.trim());
    navigation.navigate('Lobby');
  };

  const handleJoin = () => {
    if (!name.trim()) return;
    setIsHost(false);
    setMyPlayerInfo(`client-${Date.now()}`, name.trim());
    navigation.navigate('Lobby');
  };

  return (
    <AviationBackground useImage={true} mode="takeoff">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flexOne}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
          
          {/* Top Telemetry Header */}
          <View style={styles.topTelemetry}>
            <View style={styles.badgeRow}>
              <View style={styles.liveDot} />
              <Text style={styles.telemetryTag}>FLIGHT SYSTEM READY</Text>
            </View>
            <Text style={styles.telemetrySub}>ALT 35,000 FT | HEADING 090°</Text>
          </View>

          {/* Main Logo Section */}
          <View style={styles.brandContainer}>
            <Text style={styles.flightIcon}>✈️</Text>
            <Text style={styles.title}>SKYMODE</Text>
            <View style={styles.accentBar} />
            <Text style={styles.subtitle}>OFFLINE FLIGHT DECK MAFIA</Text>
            <Text style={styles.descText}>
              기내 오프라인 상황에서 즐기는 비행 관제 마피아 게임
            </Text>
          </View>

          {/* Callsign Input Flight Deck Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>PILOT CALLSIGN</Text>
              <Text style={styles.cardReq}>REQUIRED</Text>
            </View>

            <View style={styles.inputWrapper}>
              <Text style={styles.inputPrefix}>👨‍✈️</Text>
              <TextInput
                style={styles.input}
                placeholder="조종사 / 호출명을 입력하세요"
                placeholderTextColor="#64748B"
                value={name}
                onChangeText={setName}
                maxLength={12}
                autoCorrect={false}
              />
            </View>

            {/* Action Buttons */}
            <View style={styles.btnGroup}>
              <AviationButton
                title="CREATE FLIGHT DECK (호스트)"
                onPress={handleHost}
                variant="primary"
                disabled={!name.trim()}
                icon="🛫"
              />

              <AviationButton
                title="JOIN FLIGHT (게임 참여)"
                onPress={handleJoin}
                variant="secondary"
                disabled={!name.trim()}
                icon="🛬"
              />
            </View>
          </View>

          {/* Footer Info */}
          <View style={styles.footer}>
            <Text style={styles.versionText}>SKYMODE AVIONICS OS v1.0.0</Text>
            <Text style={styles.statusText}>ENCRYPTED LOCAL BLE PROTOCOL ACTIVE</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </AviationBackground>
  );
};

const styles = StyleSheet.create({
  flexOne: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 48,
    paddingBottom: 24,
    justifyContent: 'space-between',
  },
  topTelemetry: {
    alignItems: 'center',
    marginBottom: 20,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#38BDF8',
    marginRight: 8,
  },
  telemetryTag: {
    color: '#38BDF8',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  telemetrySub: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 6,
    letterSpacing: 0.8,
  },
  brandContainer: {
    alignItems: 'center',
    marginVertical: 12,
  },
  flightIcon: {
    fontSize: 48,
    marginBottom: 8,
  },
  title: {
    fontSize: 42,
    fontWeight: '900',
    color: '#F8FAFC',
    letterSpacing: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  accentBar: {
    width: 60,
    height: 3,
    backgroundColor: '#38BDF8',
    marginVertical: 8,
    borderRadius: 2,
  },
  subtitle: {
    fontSize: 14,
    color: '#38BDF8',
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 6,
  },
  descText: {
    fontSize: 13,
    color: '#CBD5E1',
    textAlign: 'center',
    maxWidth: 280,
    lineHeight: 18,
  },
  card: {
    backgroundColor: 'rgba(15, 23, 42, 0.82)',
    borderRadius: 18,
    padding: 22,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    marginVertical: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  cardTitle: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  cardReq: {
    color: '#38BDF8',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(30, 41, 59, 0.9)',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(56, 189, 248, 0.4)',
    paddingHorizontal: 14,
    marginBottom: 20,
  },
  inputPrefix: {
    fontSize: 20,
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: 52,
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '600',
  },
  btnGroup: {
    gap: 12,
  },
  footer: {
    alignItems: 'center',
    marginTop: 12,
  },
  versionText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  statusText: {
    color: '#64748B',
    fontSize: 10,
    marginTop: 4,
    letterSpacing: 0.5,
  },
});
