/**
 * Mock BLE Layer
 * 에뮬레이터 개발 및 테스트를 위한 가상 BLE 구현체
 */

import { IBleHost, IBleClient } from './BleInterfaces';
import { BleConnectionState } from './BleTypes';

const MOCK_LATENCY = 50;

/** 간단한 인메모리 이벤트 에미터 */
class EventEmitter {
  private listeners: Record<string, Function[]> = {};

  on(event: string, fn: Function) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(fn);
  }

  emit(event: string, ...args: any[]) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(fn => fn(...args));
    }
  }

  off(event: string, fn: Function) {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event].filter(l => l !== fn);
    }
  }
}

/** 딜레이 시뮬레이션 헬퍼 */
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * 가상 BLE 네트워크 환경 (싱글톤)
 * 호스트와 클라이언트 간의 물리적인 연결을 모사합니다.
 */
class MockBleNetworkManager extends EventEmitter {
  public hostDevice: { sessionId: string; hostName: string; maxPlayers: number } | null = null;
  public connectedClients: Set<string> = new Set();
  
  // 클라이언트의 연결 상태 (MAC 주소나 고유 ID라고 가정)
  public maxClients = 10;

  async simulateNetworkDelay() {
    await delay(MOCK_LATENCY);
  }

  /** 호스트가 Advertising 시작 */
  async startAdvertising(sessionId: string, hostName: string, maxPlayers: number) {
    await this.simulateNetworkDelay();
    this.hostDevice = { sessionId, hostName, maxPlayers };
    this.emit('advertisingStarted', this.hostDevice);
  }

  async stopAdvertising() {
    await this.simulateNetworkDelay();
    this.hostDevice = null;
    this.emit('advertisingStopped');
  }

  /** 강제로 클라이언트 연결 해제 시뮬레이션 */
  async simulateDisconnect(deviceId: string) {
    if (this.connectedClients.has(deviceId)) {
      this.connectedClients.delete(deviceId);
      this.emit(`host:clientDisconnected`, deviceId);
      this.emit(`client:${deviceId}:disconnected`);
    }
  }
}

export const MockBleNetwork = new MockBleNetworkManager();

/** 가상 BLE 호스트 구현체 */
export class MockBleHost implements IBleHost {
  private onConnectedCb?: (playerId: string) => void;
  private onDisconnectedCb?: (playerId: string) => void;
  private onWriteCb?: (playerId: string, data: Uint8Array) => void;

  constructor() {
    MockBleNetwork.on('host:clientConnected', (deviceId: string) => {
      if (this.onConnectedCb) this.onConnectedCb(deviceId);
    });
    MockBleNetwork.on('host:clientDisconnected', (deviceId: string) => {
      if (this.onDisconnectedCb) this.onDisconnectedCb(deviceId);
    });
    MockBleNetwork.on('host:receive', (deviceId: string, data: Uint8Array) => {
      if (this.onWriteCb) this.onWriteCb(deviceId, data);
    });
  }

  async startAdvertising(sessionId: string, hostName: string, maxPlayers: number): Promise<void> {
    await MockBleNetwork.startAdvertising(sessionId, hostName, maxPlayers);
  }

  async stopAdvertising(): Promise<void> {
    await MockBleNetwork.stopAdvertising();
  }

  async sendToClient(playerId: string, data: Uint8Array): Promise<void> {
    await MockBleNetwork.simulateNetworkDelay();
    if (MockBleNetwork.connectedClients.has(playerId)) {
      MockBleNetwork.emit(`client:${playerId}:receive`, data);
    }
  }

  async broadcastToAll(data: Uint8Array): Promise<void> {
    await MockBleNetwork.simulateNetworkDelay();
    MockBleNetwork.connectedClients.forEach(deviceId => {
      MockBleNetwork.emit(`client:${deviceId}:receive`, data);
    });
  }

  onClientConnected(callback: (playerId: string) => void): void {
    this.onConnectedCb = callback;
  }

  onClientDisconnected(callback: (playerId: string) => void): void {
    this.onDisconnectedCb = callback;
  }

  onClientWrite(callback: (playerId: string, data: Uint8Array) => void): void {
    this.onWriteCb = callback;
  }

  getConnectedClients(): string[] {
    return Array.from(MockBleNetwork.connectedClients);
  }
}

/** 가상 BLE 클라이언트 구현체 */
export class MockBleClient implements IBleClient {
  private deviceId: string;
  private connectionState: BleConnectionState = BleConnectionState.DISCONNECTED;
  private onNotiCb?: (data: Uint8Array) => void;

  constructor(deviceId: string) {
    this.deviceId = deviceId;

    MockBleNetwork.on(`client:${this.deviceId}:receive`, (data: Uint8Array) => {
      if (this.connectionState === BleConnectionState.CONNECTED && this.onNotiCb) {
        this.onNotiCb(data);
      }
    });

    MockBleNetwork.on(`client:${this.deviceId}:disconnected`, () => {
      this.connectionState = BleConnectionState.DISCONNECTED;
    });
  }

  async startScan(onHostFound: (deviceId: string, rssi: number, sessionInfo: any) => void): Promise<void> {
    this.connectionState = BleConnectionState.SCANNING;
    await MockBleNetwork.simulateNetworkDelay();
    if (MockBleNetwork.hostDevice) {
      // 발견 콜백 (Mock 환경이므로 즉시 발견)
      onHostFound('mock-host-id', -50, MockBleNetwork.hostDevice);
    }
  }

  async stopScan(): Promise<void> {
    await MockBleNetwork.simulateNetworkDelay();
    if (this.connectionState === BleConnectionState.SCANNING) {
      this.connectionState = BleConnectionState.DISCONNECTED;
    }
  }

  async connect(deviceId: string): Promise<void> {
    this.connectionState = BleConnectionState.CONNECTING;
    await MockBleNetwork.simulateNetworkDelay();
    
    if (MockBleNetwork.connectedClients.size >= MockBleNetwork.maxClients) {
      this.connectionState = BleConnectionState.DISCONNECTED;
      throw new Error('Host is full');
    }

    MockBleNetwork.connectedClients.add(this.deviceId);
    this.connectionState = BleConnectionState.CONNECTED;
    MockBleNetwork.emit('host:clientConnected', this.deviceId);
  }

  async disconnect(): Promise<void> {
    await MockBleNetwork.simulateNetworkDelay();
    MockBleNetwork.simulateDisconnect(this.deviceId);
  }

  onNotification(callback: (data: Uint8Array) => void): void {
    this.onNotiCb = callback;
  }

  async writeToHost(data: Uint8Array): Promise<void> {
    if (this.connectionState !== BleConnectionState.CONNECTED) {
      throw new Error('Not connected');
    }
    await MockBleNetwork.simulateNetworkDelay();
    MockBleNetwork.emit('host:receive', this.deviceId, data);
  }

  getConnectionState(): BleConnectionState {
    return this.connectionState;
  }
}
