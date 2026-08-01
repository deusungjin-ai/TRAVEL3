import { describe, it, expect } from 'vitest';
import { MsgType, PROTOCOL_LIMITS } from '../ble/BleTypes';

describe('BLE Protocol Unit Tests', () => {
  it('should verify protocol limits configuration', () => {
    expect(PROTOCOL_LIMITS.HEARTBEAT_INTERVAL_MS).toBeDefined();
    expect(PROTOCOL_LIMITS.HEARTBEAT_TIMEOUT_MS).toBeDefined();
  });

  it('should validate message type enum invariants', () => {
    expect(MsgType.PLAYER_JOIN).toBeDefined();
    expect(MsgType.HEARTBEAT).toBeDefined();
  });
});

