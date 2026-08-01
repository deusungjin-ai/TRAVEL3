/**
 * SkyMode BLE 통신 인터페이스 정의
 */

import { BleConnectionState } from './BleTypes';

/** BLE 호스트 인터페이스 */
export interface IBleHost {
  startAdvertising(sessionId: string, hostName: string, maxPlayers: number): Promise<void>;
  stopAdvertising(): Promise<void>;
  sendToClient(playerId: string, data: Uint8Array): Promise<void>;
  broadcastToAll(data: Uint8Array): Promise<void>;
  onClientConnected(callback: (playerId: string) => void): void;
  onClientDisconnected(callback: (playerId: string) => void): void;
  onClientWrite(callback: (playerId: string, data: Uint8Array) => void): void;
  getConnectedClients(): string[];
}

/** BLE 클라이언트 인터페이스 */
export interface IBleClient {
  startScan(onHostFound: (deviceId: string, rssi: number, sessionInfo: any) => void): Promise<void>;
  stopScan(): Promise<void>;
  connect(deviceId: string): Promise<void>;
  disconnect(): Promise<void>;
  onNotification(callback: (data: Uint8Array) => void): void;
  writeToHost(data: Uint8Array): Promise<void>;
  getConnectionState(): BleConnectionState;
}

/** BLE 이벤트 콜백 모음 */
export interface BleEventCallbacks {
  onNotification?: (data: Uint8Array) => void;
  onClientConnected?: (playerId: string) => void;
  onClientDisconnected?: (playerId: string) => void;
  onClientWrite?: (playerId: string, data: Uint8Array) => void;
}
