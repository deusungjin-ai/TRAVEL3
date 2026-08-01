/**
 * SkyMode BLE Client — GATT Client 구현
 *
 * react-native-ble-plx 기반으로 BLE Central(GATT Client) 역할을 수행합니다.
 * - Scan: SKYMODE_SERVICE_UUID로 필터링하여 Host 세션 탐색
 * - Connect: 선택한 Host에 GATT 연결
 * - Notify 구독: CMD Characteristic으로 게임 이벤트 수신
 * - Write: ACT Characteristic으로 투표/지목 전송
 * - 재연결: STATE Characteristic Read로 상태 동기화
 *
 * @module BleClient
 */

import { EventEmitter } from 'events';
import { Buffer } from 'buffer';
import {
  SKYMODE_SERVICE_UUID,
  CMD_CHAR_UUID,
  ACT_CHAR_UUID,
  STATE_CHAR_UUID,
  SCAN_SERVICE_UUIDS,
  PREFERRED_MTU,
  DEVICE_NAME_PREFIX,
  BleConnectionState,
} from './BleTypes';
import {
  RECONNECT_INTERVAL_MS,
  MAX_RECONNECT_ATTEMPTS,
} from '../game/constants';
import type { IBleClient, DiscoveredSession } from './BleInterfaces';
import type { SessionInfo } from '../game/types';

/**
 * 실제 BLE Central Client 구현
 *
 * react-native-ble-plx 라이브러리를 사용하여
 * Host의 GATT Server에 연결하고 통신합니다.
 */
export class BleClient extends EventEmitter implements IBleClient {
  private manager: any; // BleManager instance from react-native-ble-plx
  private connectedDevice: any = null;
  private notifySubscription: any = null;
  private state: BleConnectionState = BleConnectionState.DISCONNECTED;
  private discoveredSessions: Map<string, DiscoveredSession> = new Map();
  private reconnectAttempts: number = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private isScanning: boolean = false;
  private lastConnectedDeviceId: string | null = null;

  constructor() {
    super();
    this._initManager();
  }

  /**
   * BleManager 초기화
   */
  private _initManager(): void {
    try {
      const { BleManager } = require('react-native-ble-plx');
      this.manager = new BleManager();

      // Bluetooth 상태 모니터링
      this.manager.onStateChange((state: string) => {
        if (state === 'PoweredOn') {
          this.emit('bluetoothReady');
        } else if (state === 'PoweredOff') {
          this.emit('bluetoothOff');
        }
      }, true);

    } catch (error) {
      console.warn('[BleClient] react-native-ble-plx 로드 실패. Mock 모드를 사용하세요.', error);
    }
  }

  // ─── 세션 탐색 (Scan) ─────────────────────────────────────

  /**
   * BLE 스캔 시작 — 주변 SkyMode 세션 탐색
   *
   * SKYMODE_SERVICE_UUID로 필터링하여 Host 디바이스만 표시합니다.
   */
  async startScan(): Promise<void> {
    if (!this.manager) {
      throw new Error('BleManager가 초기화되지 않았습니다.');
    }

    if (this.isScanning) {
      console.warn('[BleClient] 이미 스캔 중입니다.');
      return;
    }

    this.discoveredSessions.clear();
    this.state = BleConnectionState.SCANNING;
    this.isScanning = true;
    this.emit('stateChanged', this.state);

    try {
      this.manager.startDeviceScan(
        SCAN_SERVICE_UUIDS,
        { allowDuplicates: false },
        (error: any, device: any) => {
          if (error) {
            console.error('[BleClient] 스캔 에러:', error);
            this.emit('scanError', error);
            return;
          }

          if (device && device.name && device.name.startsWith(DEVICE_NAME_PREFIX)) {
            this._handleDiscoveredDevice(device);
          }
        },
      );

      console.log('[BleClient] 스캔 시작');
    } catch (error) {
      console.error('[BleClient] 스캔 시작 실패:', error);
      this.isScanning = false;
      this.state = BleConnectionState.DISCONNECTED;
      throw error;
    }
  }

  /**
   * BLE 스캔 중지
   */
  async stopScan(): Promise<void> {
    if (!this.manager || !this.isScanning) return;

    try {
      this.manager.stopDeviceScan();
      this.isScanning = false;

      if (this.state === BleConnectionState.SCANNING) {
        this.state = BleConnectionState.DISCONNECTED;
        this.emit('stateChanged', this.state);
      }

      console.log('[BleClient] 스캔 중지');
    } catch (error) {
      console.error('[BleClient] 스캔 중지 실패:', error);
    }
  }

  /**
   * 발견된 디바이스 처리
   */
  private _handleDiscoveredDevice(device: any): void {
    const sessionName = device.name.replace(DEVICE_NAME_PREFIX, '');
    const session: DiscoveredSession = {
      deviceId: device.id,
      sessionName,
      rssi: device.rssi || -100,
      discoveredAt: Date.now(),
    };

    this.discoveredSessions.set(device.id, session);

    this.emit('sessionDiscovered', session);
    console.log(`[BleClient] 세션 발견: ${sessionName} (RSSI: ${device.rssi})`);
  }

  /**
   * 발견된 세션 목록 반환
   */
  getDiscoveredSessions(): DiscoveredSession[] {
    return Array.from(this.discoveredSessions.values());
  }

  // ─── 연결 ─────────────────────────────────────────────────

  /**
   * 특정 Host 세션에 연결
   *
   * @param deviceId 대상 BLE 디바이스 ID
   */
  async connect(deviceId: string): Promise<void> {
    if (!this.manager) {
      throw new Error('BleManager가 초기화되지 않았습니다.');
    }

    // 스캔 중이면 중지
    await this.stopScan();

    this.state = BleConnectionState.CONNECTING;
    this.emit('stateChanged', this.state);

    try {
      // 1. 디바이스 연결
      const device = await this.manager.connectToDevice(deviceId, {
        requestMTU: PREFERRED_MTU,
        timeout: 10000, // 10초 타임아웃
      });

      // 2. 서비스/특성 탐색
      await device.discoverAllServicesAndCharacteristics();

      // 3. 연결 끊김 감지 설정
      device.onDisconnected((error: any) => {
        this._handleDisconnection(deviceId, error);
      });

      // 4. CMD Characteristic 구독 (Host → Client Notify)
      this._subscribeToNotifications(device);

      this.connectedDevice = device;
      this.lastConnectedDeviceId = deviceId;
      this.reconnectAttempts = 0;
      this.state = BleConnectionState.CONNECTED;
      this.emit('stateChanged', this.state);
      this.emit('connected', { deviceId });

      console.log(`[BleClient] 연결 완료: ${deviceId}`);
    } catch (error) {
      console.error(`[BleClient] 연결 실패: ${deviceId}`, error);
      this.state = BleConnectionState.DISCONNECTED;
      this.emit('stateChanged', this.state);
      this.emit('connectionError', error);
      throw error;
    }
  }

  /**
   * 현재 연결 해제
   */
  async disconnect(): Promise<void> {
    this._cancelReconnect();

    if (this.notifySubscription) {
      this.notifySubscription.remove();
      this.notifySubscription = null;
    }

    if (this.connectedDevice) {
      try {
        await this.connectedDevice.cancelConnection();
      } catch (error) {
        // 이미 연결 해제된 경우 무시
      }
      this.connectedDevice = null;
    }

    this.state = BleConnectionState.DISCONNECTED;
    this.emit('stateChanged', this.state);
    this.emit('disconnected');
    console.log('[BleClient] 연결 해제');
  }

  // ─── 데이터 송수신 ────────────────────────────────────────

  /**
   * CMD Characteristic Notify 구독
   */
  private _subscribeToNotifications(device: any): void {
    if (this.notifySubscription) {
      this.notifySubscription.remove();
    }

    this.notifySubscription = device.monitorCharacteristicForService(
      SKYMODE_SERVICE_UUID,
      CMD_CHAR_UUID,
      (error: any, characteristic: any) => {
        if (error) {
          console.error('[BleClient] Notify 에러:', error);
          return;
        }

        if (characteristic?.value) {
          const data = Buffer.from(characteristic.value, 'base64');
          const uint8Data = new Uint8Array(data);

          this.emit('notification', { data: uint8Data });
        }
      },
    );
  }

  /**
   * Host에 데이터 전송 (ACT Characteristic Write)
   *
   * @param data 전송할 바이너리 데이터
   */
  async writeToHost(data: Uint8Array): Promise<void> {
    if (!this.connectedDevice) {
      throw new Error('Host에 연결되어 있지 않습니다.');
    }

    try {
      const base64Data = Buffer.from(data).toString('base64');

      await this.connectedDevice.writeCharacteristicWithResponseForService(
        SKYMODE_SERVICE_UUID,
        ACT_CHAR_UUID,
        base64Data,
      );
    } catch (error) {
      console.error('[BleClient] Write 실패:', error);
      throw error;
    }
  }

  /**
   * STATE Characteristic 읽기 (재연결 시 상태 동기화)
   *
   * @returns 현재 게임 상태 바이너리 데이터
   */
  async readState(): Promise<Uint8Array> {
    if (!this.connectedDevice) {
      throw new Error('Host에 연결되어 있지 않습니다.');
    }

    try {
      const characteristic = await this.connectedDevice.readCharacteristicForService(
        SKYMODE_SERVICE_UUID,
        STATE_CHAR_UUID,
      );

      if (characteristic?.value) {
        const data = Buffer.from(characteristic.value, 'base64');
        return new Uint8Array(data);
      }

      return new Uint8Array(0);
    } catch (error) {
      console.error('[BleClient] STATE Read 실패:', error);
      throw error;
    }
  }

  // ─── 재연결 ───────────────────────────────────────────────

  /**
   * 연결 끊김 처리 + 자동 재연결
   */
  private _handleDisconnection(deviceId: string, error: any): void {
    console.warn(`[BleClient] 연결 끊김: ${deviceId}`, error?.message);

    this.connectedDevice = null;
    if (this.notifySubscription) {
      this.notifySubscription.remove();
      this.notifySubscription = null;
    }

    this.state = BleConnectionState.RECONNECTING;
    this.emit('stateChanged', this.state);
    this.emit('disconnected', { deviceId, willReconnect: true });

    // 자동 재연결 시도
    this._attemptReconnect(deviceId);
  }

  /**
   * 자동 재연결 시도
   */
  private _attemptReconnect(deviceId: string): void {
    if (this.reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
      console.error(`[BleClient] 최대 재연결 시도 횟수 초과 (${MAX_RECONNECT_ATTEMPTS}회)`);
      this.state = BleConnectionState.DISCONNECTED;
      this.emit('stateChanged', this.state);
      this.emit('reconnectFailed', { deviceId, attempts: this.reconnectAttempts });
      return;
    }

    this.reconnectAttempts++;
    console.log(`[BleClient] 재연결 시도 ${this.reconnectAttempts}/${MAX_RECONNECT_ATTEMPTS}...`);

    this.reconnectTimer = setTimeout(async () => {
      try {
        await this.connect(deviceId);

        // 재연결 성공 → STATE 읽기로 동기화
        const stateData = await this.readState();
        this.emit('stateSynced', { data: stateData });

        console.log('[BleClient] 재연결 성공 + 상태 동기화 완료');
      } catch (error) {
        // 다시 시도
        this._attemptReconnect(deviceId);
      }
    }, RECONNECT_INTERVAL_MS);
  }

  /**
   * 재연결 타이머 취소
   */
  private _cancelReconnect(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.reconnectAttempts = 0;
  }

  // ─── 상태 조회 ────────────────────────────────────────────

  /**
   * 현재 연결 상태 반환
   */
  getConnectionState(): BleConnectionState {
    return this.state;
  }

  /**
   * 연결 여부 확인
   */
  isConnected(): boolean {
    return this.state === BleConnectionState.CONNECTED && this.connectedDevice !== null;
  }

  /**
   * 리소스 정리 및 종료
   */
  async destroy(): Promise<void> {
    await this.disconnect();
    await this.stopScan();
    this.removeAllListeners();

    if (this.manager) {
      try {
        this.manager.destroy();
      } catch (error) {
        // 무시
      }
      this.manager = null;
    }
  }
}
