/**
 * SkyMode BLE Host — GATT Server 구현
 *
 * react-native-multi-ble-peripheral 기반으로 BLE Peripheral(GATT Server) 역할을 수행합니다.
 * - Advertising: 세션명 포함 BLE 광고
 * - GATT Server: CMD(Notify), ACT(Write), STATE(Read) Characteristic 관리
 * - 유니캐스트: 역할 배정 등 민감 정보는 개별 전송
 *
 * @module BleHost
 */

import { EventEmitter } from 'events';
import { Buffer } from 'buffer';
import {
  SKYMODE_SERVICE_UUID,
  CMD_CHAR_UUID,
  ACT_CHAR_UUID,
  STATE_CHAR_UUID,
  DEVICE_NAME_PREFIX,
  BleConnectionState,
  UNICAST_MSG_TYPES,
  MsgType,
} from './BleTypes';
import type { IBleHost, BleHostEventMap, ConnectedClient } from './BleInterfaces';

/**
 * 실제 BLE GATT Server 구현 (Host 전용)
 *
 * react-native-multi-ble-peripheral 라이브러리를 사용하여
 * 실제 BLE Peripheral 역할을 수행합니다.
 */
export class BleHost extends EventEmitter implements IBleHost {
  private peripheral: any; // react-native-multi-ble-peripheral instance
  private connectedClients: Map<string, ConnectedClient> = new Map();
  private state: BleConnectionState = BleConnectionState.DISCONNECTED;
  private sessionName: string = '';
  private currentStateData: Uint8Array = new Uint8Array(0);
  private isAdvertising: boolean = false;

  constructor() {
    super();
    this._initPeripheral();
  }

  /**
   * Peripheral 매니저 초기화
   * react-native-multi-ble-peripheral의 네이티브 모듈을 설정합니다.
   */
  private async _initPeripheral(): Promise<void> {
    try {
      // react-native-multi-ble-peripheral 동적 import
      // 실제 디바이스에서만 로드됨
      const BlePeripheral = require('react-native-multi-ble-peripheral').default;
      this.peripheral = new BlePeripheral();

      // Peripheral Manager 준비 완료 이벤트
      this.peripheral.on('ready', () => {
        this._setupGattServices();
      });

      // 클라이언트 연결 이벤트
      this.peripheral.on('centralConnected', (central: { id: string; name?: string }) => {
        this._handleClientConnected(central);
      });

      // 클라이언트 연결 해제 이벤트
      this.peripheral.on('centralDisconnected', (central: { id: string }) => {
        this._handleClientDisconnected(central.id);
      });

      // Characteristic Write 수신 (Client → Host)
      this.peripheral.on('characteristicWriteRequest', (request: {
        centralId: string;
        characteristicUUID: string;
        value: string; // Base64
        requestId: number;
      }) => {
        this._handleCharacteristicWrite(request);
      });

      // Characteristic Read 요청 (재연결 동기화)
      this.peripheral.on('characteristicReadRequest', (request: {
        centralId: string;
        characteristicUUID: string;
        requestId: number;
        offset: number;
      }) => {
        this._handleCharacteristicRead(request);
      });

    } catch (error) {
      console.warn('[BleHost] react-native-multi-ble-peripheral 로드 실패. Mock 모드를 사용하세요.', error);
    }
  }

  /**
   * GATT 서비스 및 Characteristic 등록
   */
  private async _setupGattServices(): Promise<void> {
    if (!this.peripheral) return;

    try {
      // SkyMode 커스텀 서비스 추가
      await this.peripheral.addService(SKYMODE_SERVICE_UUID, true);

      // CMD Characteristic: Host → Client (Notify)
      await this.peripheral.addCharacteristic(
        SKYMODE_SERVICE_UUID,
        CMD_CHAR_UUID,
        0x10, // PROPERTY_NOTIFY
        0x00, // 쓰기 불가
      );

      // ACT Characteristic: Client → Host (Write)
      await this.peripheral.addCharacteristic(
        SKYMODE_SERVICE_UUID,
        ACT_CHAR_UUID,
        0x08, // PROPERTY_WRITE
        0x02, // PERMISSION_WRITE
      );

      // STATE Characteristic: Host → Client (Read)
      await this.peripheral.addCharacteristic(
        SKYMODE_SERVICE_UUID,
        STATE_CHAR_UUID,
        0x02, // PROPERTY_READ
        0x01, // PERMISSION_READ
      );

      console.log('[BleHost] GATT 서비스 등록 완료');
      this.emit('ready');
    } catch (error) {
      console.error('[BleHost] GATT 서비스 등록 실패:', error);
      this.emit('error', error);
    }
  }

  // ─── IBleHost 인터페이스 구현 ─────────────────────────────

  /**
   * BLE Advertising 시작
   * @param sessionName 세션 표시명
   */
  async startAdvertising(sessionName: string): Promise<void> {
    if (!this.peripheral) {
      throw new Error('Peripheral 매니저가 초기화되지 않았습니다.');
    }

    this.sessionName = sessionName;
    const deviceName = `${DEVICE_NAME_PREFIX}${sessionName}`;

    try {
      // 디바이스 이름 설정
      await this.peripheral.setDeviceName(deviceName);

      // STATE characteristic에 세션 정보 초기값 설정
      this.currentStateData = new Uint8Array(0);

      // Advertising 시작
      await this.peripheral.startAdvertising();

      this.isAdvertising = true;
      this.state = BleConnectionState.CONNECTED;
      this.emit('advertisingStarted', { sessionName, deviceName });
      console.log(`[BleHost] Advertising 시작: ${deviceName}`);
    } catch (error) {
      console.error('[BleHost] Advertising 시작 실패:', error);
      throw error;
    }
  }

  /**
   * BLE Advertising 중지
   */
  async stopAdvertising(): Promise<void> {
    if (!this.peripheral || !this.isAdvertising) return;

    try {
      await this.peripheral.stopAdvertising();
      this.isAdvertising = false;
      this.state = BleConnectionState.DISCONNECTED;
      this.emit('advertisingStopped');
      console.log('[BleHost] Advertising 중지');
    } catch (error) {
      console.error('[BleHost] Advertising 중지 실패:', error);
    }
  }

  /**
   * 특정 클라이언트에 데이터 전송 (유니캐스트)
   *
   * @param clientId 대상 클라이언트 BLE ID
   * @param data 전송할 바이너리 데이터
   */
  async sendToClient(clientId: string, data: Uint8Array): Promise<void> {
    if (!this.peripheral) {
      throw new Error('Peripheral 매니저가 초기화되지 않았습니다.');
    }

    const client = this.connectedClients.get(clientId);
    if (!client) {
      console.warn(`[BleHost] 클라이언트 ${clientId}를 찾을 수 없습니다.`);
      return;
    }

    try {
      const base64Data = Buffer.from(data).toString('base64');
      await this.peripheral.updateValue(
        SKYMODE_SERVICE_UUID,
        CMD_CHAR_UUID,
        base64Data,
        [clientId], // 특정 Central에만 Notify
      );
    } catch (error) {
      console.error(`[BleHost] 클라이언트 ${clientId} 전송 실패:`, error);
      throw error;
    }
  }

  /**
   * 모든 연결된 클라이언트에 데이터 브로드캐스트
   *
   * ⚠️ 역할 정보(ROLE_ASSIGN)는 이 메서드로 전송하면 안 됩니다!
   * 반드시 sendToClient()를 사용하세요.
   *
   * @param data 전송할 바이너리 데이터
   */
  async broadcastToAll(data: Uint8Array): Promise<void> {
    if (!this.peripheral) {
      throw new Error('Peripheral 매니저가 초기화되지 않았습니다.');
    }

    // 보안 검사: 유니캐스트 전용 메시지 타입을 브로드캐스트하려는 경우 차단
    if (data.length > 0) {
      const msgType = data[0] as MsgType;
      if (UNICAST_MSG_TYPES.has(msgType)) {
        throw new Error(
          `[보안 위반] MsgType ${msgType}은 유니캐스트 전용입니다. sendToClient()를 사용하세요.`
        );
      }
    }

    try {
      const base64Data = Buffer.from(data).toString('base64');
      await this.peripheral.updateValue(
        SKYMODE_SERVICE_UUID,
        CMD_CHAR_UUID,
        base64Data,
        null, // 모든 구독 Central에 Notify
      );
    } catch (error) {
      console.error('[BleHost] 브로드캐스트 실패:', error);
      throw error;
    }
  }

  /**
   * STATE characteristic 데이터 업데이트 (재연결 동기화용)
   * @param stateData 현재 게임 상태 바이너리 데이터
   */
  async updateStateData(stateData: Uint8Array): Promise<void> {
    this.currentStateData = stateData;

    if (this.peripheral) {
      try {
        const base64Data = Buffer.from(stateData).toString('base64');
        await this.peripheral.updateValue(
          SKYMODE_SERVICE_UUID,
          STATE_CHAR_UUID,
          base64Data,
          null,
        );
      } catch (error) {
        console.error('[BleHost] STATE 업데이트 실패:', error);
      }
    }
  }

  /**
   * 연결된 클라이언트 목록 반환
   */
  getConnectedClients(): ConnectedClient[] {
    return Array.from(this.connectedClients.values());
  }

  /**
   * 현재 연결 상태 반환
   */
  getConnectionState(): BleConnectionState {
    return this.state;
  }

  /**
   * 리소스 정리 및 종료
   */
  async destroy(): Promise<void> {
    await this.stopAdvertising();
    this.connectedClients.clear();
    this.removeAllListeners();

    if (this.peripheral) {
      try {
        await this.peripheral.removeAllServices();
      } catch (error) {
        // 무시
      }
    }
  }

  // ─── 내부 이벤트 핸들러 ───────────────────────────────────

  /**
   * 클라이언트 연결 처리
   */
  private _handleClientConnected(central: { id: string; name?: string }): void {
    const client: ConnectedClient = {
      id: central.id,
      name: central.name || 'Unknown',
      connectedAt: Date.now(),
      rssi: -50, // 초기값, 실시간 업데이트 필요
    };

    this.connectedClients.set(central.id, client);

    console.log(`[BleHost] 클라이언트 연결: ${central.id} (총 ${this.connectedClients.size}명)`);
    this.emit('clientConnected', client);
  }

  /**
   * 클라이언트 연결 해제 처리
   */
  private _handleClientDisconnected(clientId: string): void {
    const client = this.connectedClients.get(clientId);
    if (client) {
      this.connectedClients.delete(clientId);
      console.log(`[BleHost] 클라이언트 해제: ${clientId} (총 ${this.connectedClients.size}명)`);
      this.emit('clientDisconnected', { clientId, client });
    }
  }

  /**
   * ACT Characteristic Write 수신 처리 (Client → Host)
   */
  private _handleCharacteristicWrite(request: {
    centralId: string;
    characteristicUUID: string;
    value: string;
    requestId: number;
  }): void {
    // ACT Characteristic에 대한 Write만 처리
    if (request.characteristicUUID.toUpperCase() !== ACT_CHAR_UUID.toUpperCase()) {
      return;
    }

    try {
      const data = Buffer.from(request.value, 'base64');
      const uint8Data = new Uint8Array(data);

      this.emit('clientWrite', {
        clientId: request.centralId,
        data: uint8Data,
      });

      // Write Response 전송 (ACK)
      if (this.peripheral) {
        this.peripheral.sendResponse(request.requestId, 0); // GATT_SUCCESS
      }
    } catch (error) {
      console.error('[BleHost] Write 처리 실패:', error);
      if (this.peripheral) {
        this.peripheral.sendResponse(request.requestId, 13); // GATT_ERROR
      }
    }
  }

  /**
   * STATE Characteristic Read 요청 처리 (재연결 시 상태 동기화)
   */
  private _handleCharacteristicRead(request: {
    centralId: string;
    characteristicUUID: string;
    requestId: number;
    offset: number;
  }): void {
    if (request.characteristicUUID.toUpperCase() !== STATE_CHAR_UUID.toUpperCase()) {
      return;
    }

    try {
      const responseData = this.currentStateData.slice(request.offset);
      const base64Data = Buffer.from(responseData).toString('base64');

      if (this.peripheral) {
        this.peripheral.respondToRequest(request.requestId, 0, base64Data);
      }

      console.log(`[BleHost] STATE Read 응답: ${request.centralId} (offset: ${request.offset})`);
    } catch (error) {
      console.error('[BleHost] Read 처리 실패:', error);
    }
  }
}
