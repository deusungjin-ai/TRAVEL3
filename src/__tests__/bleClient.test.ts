import { describe, it, expect } from 'vitest';
import { BleClient } from '../ble/BleClient';
import { BleHost } from '../ble/BleHost';
import { BleRoomSession } from '../ble/BleTypes';

describe('BLE Reconnection & Heartbeat Tests', () => {
  it('should initialize BleClient and register connection state listener', () => {
    const client = new BleClient('client-test-1');
    let currentState = '';

    client.onConnectionStateChange((state) => {
      currentState = state;
    });

    expect(currentState).toBe('disconnected');
    client.disconnect();
  });

  it('should create room session on BleHost and handle advertising', () => {
    const host = new BleHost();
    const session: BleRoomSession = {
      sessionId: 'session-123',
      code: 'SKY-123',
      hostId: 'host-1',
      hostName: 'Captain',
      roomName: 'Flight 802',
      currentPlayers: 1,
      maxPlayers: 6,
      isPrivate: false,
      isGameStarted: false,
      rssi: -50,
      createdAt: Date.now(),
    };

    host.startAdvertising(session);
    expect(host.getSession()).toEqual(session);
    host.stopAdvertising();
  });
});
