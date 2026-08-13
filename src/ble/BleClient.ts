/**
 * SkyMode BLE Client Service
 * Manages Scanning for nearby room advertising beacons, GATT connection, and message routing.
 */

import { BleRoomSession, MsgType, JoinRejectReason, PROTOCOL_LIMITS } from './BleTypes';

type DiscoveredRoomsHandler = (rooms: BleRoomSession[]) => void;
type PacketHandler = (payload: any) => void;

interface DiscoveredRoomEntry {
  session: BleRoomSession;
  lastSeen: number;
}

export class BleClient {
  private isScanning = false;
  private discoveredRooms: Map<string, DiscoveredRoomEntry> = new Map();
  private scanListeners: Set<DiscoveredRoomsHandler> = new Set();
  private packetListeners: Map<MsgType, Set<PacketHandler>> = new Map();
  private connectionStateListeners: Set<(state: 'connected' | 'reconnecting' | 'disconnected', attempts?: number) => void> = new Set();
  private broadcastChannel: BroadcastChannel | null = null;
  private currentHostId: string | null = null;
  private currentSession: BleRoomSession | null = null;
  private myClientId: string;
  private lastHostHeartbeatTime: number = 0;
  private heartbeatCheckInterval: ReturnType<typeof setInterval> | null = null;
  private clientPingInterval: ReturnType<typeof setInterval> | null = null;
  private scanCleanupInterval: ReturnType<typeof setInterval> | null = null;

  // Retry logic states
  private connectionState: 'connected' | 'reconnecting' | 'disconnected' = 'disconnected';
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 3;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(myClientId: string) {
    this.myClientId = myClientId;
    this.initChannel();
    this.startHeartbeatMonitor();
    this.startClientPing();
  }

  private initChannel() {
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        this.broadcastChannel = new BroadcastChannel('skymode_ble_channel');
        this.broadcastChannel.onmessage = (evt) => {
          this.handleChannelMessage(evt.data);
        };
      }
    } catch (e) {
      console.warn('BroadcastChannel not supported', e);
    }

    window.addEventListener('storage', (e) => {
      if (e.key === 'skymode_ble_bus_evt' && e.newValue) {
        try {
          const data = JSON.parse(e.newValue);
          this.handleChannelMessage(data);
        } catch (err) {}
      }
    });
  }

  private startClientPing() {
    if (this.clientPingInterval) clearInterval(this.clientPingInterval);
    this.clientPingInterval = setInterval(() => {
      if (this.currentHostId && this.connectionState === 'connected') {
        this.sendToHost(MsgType.HEARTBEAT, {
          clientId: this.myClientId,
          timestamp: Date.now(),
        });
      }
    }, PROTOCOL_LIMITS.HEARTBEAT_INTERVAL_MS);
  }

  private setConnectionState(state: 'connected' | 'reconnecting' | 'disconnected', attempts = 0) {
    this.connectionState = state;
    this.connectionStateListeners?.forEach((listener) => listener(state, attempts));
  }

  public onConnectionStateChange(listener: (state: 'connected' | 'reconnecting' | 'disconnected', attempts?: number) => void): void {
    this.connectionStateListeners.add(listener);
    listener(this.connectionState, this.reconnectAttempts);
  }

  public offConnectionStateChange(listener: (state: 'connected' | 'reconnecting' | 'disconnected', attempts?: number) => void): void {
    this.connectionStateListeners.delete(listener);
  }

  private startHeartbeatMonitor() {
    if (this.heartbeatCheckInterval) clearInterval(this.heartbeatCheckInterval);
    this.heartbeatCheckInterval = setInterval(() => {
      if (this.currentHostId && this.lastHostHeartbeatTime > 0) {
        const elapsed = Date.now() - this.lastHostHeartbeatTime;
        if (elapsed > PROTOCOL_LIMITS.HEARTBEAT_TIMEOUT_MS) {
          // Missed heartbeat from Host -> trigger reconnect or disconnect
          if (this.connectionState === 'connected') {
            console.warn('BLE Host Heartbeat missed. Attempting automatic reconnection...');
            this.attemptReconnect();
          }
        }
      }
    }, 2000);
  }

  private attemptReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('BLE Reconnection failed after max attempts.');
      this.setConnectionState('disconnected');
      const handlers = this.packetListeners.get(MsgType.ROOM_CLOSED);
      if (handlers) {
        handlers?.forEach((h) => h({ reason: JoinRejectReason.JOIN_REJECT_DISCONNECTED }));
      }
      this.currentHostId = null;
      this.lastHostHeartbeatTime = 0;
      this.reconnectAttempts = 0;
      return;
    }

    this.reconnectAttempts++;
    this.setConnectionState('reconnecting', this.reconnectAttempts);

    if (this.currentSession) {
      // Re-send join handshake to host
      this.sendToHost(MsgType.PLAYER_JOIN, {
        clientId: this.myClientId,
        code: this.currentSession.code,
        isReconnect: true,
      });
    }

    // Schedule next retry check in 2 seconds if still reconnecting
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.reconnectTimer = setTimeout(() => {
      if (this.connectionState === 'reconnecting') {
        this.attemptReconnect();
      }
    }, 2000);
  }

  private handleChannelMessage(data: any) {
    if (!data) return;

    // Handle BLE Advertisements when scanning
    if (data.type === 'BLE_ADVERTISEMENT' && this.isScanning) {
      const session: BleRoomSession = data.session;
      this.discoveredRooms.set(session.sessionId, {
        session,
        lastSeen: Date.now(),
      });
      this.notifyScanListeners();
      return;
    }

    // Handle Unicast Host messages
    if (data.type === 'GATT_HOST_PACKET') {
      if (data.targetClientId === this.myClientId) {
        const { msgType, payload } = data;
        
        if (msgType === MsgType.HEARTBEAT) {
          this.lastHostHeartbeatTime = Date.now();
          if (this.connectionState === 'reconnecting') {
            this.reconnectAttempts = 0;
            this.setConnectionState('connected');
          }
        }

        if (msgType === MsgType.JOIN_RESPONSE && payload?.accepted) {
          this.reconnectAttempts = 0;
          this.lastHostHeartbeatTime = Date.now();
          this.setConnectionState('connected');
        }

        const handlers = this.packetListeners.get(msgType);
        if (handlers) {
          handlers?.forEach((h) => h(payload));
        }
      }
      return;
    }

    // Handle Broadcast Host messages
    if (data.type === 'GATT_HOST_BROADCAST') {
      if (this.currentHostId && data.hostId === this.currentHostId) {
        const { msgType, payload } = data;

        if (msgType === MsgType.HEARTBEAT) {
          this.lastHostHeartbeatTime = Date.now();
          if (this.connectionState === 'reconnecting') {
            this.reconnectAttempts = 0;
            this.setConnectionState('connected');
          }
        }

        const handlers = this.packetListeners.get(msgType);
        if (handlers) {
          handlers?.forEach((h) => h(payload));
        }
      }
    }
  }

  /**
   * Start scanning for nearby rooms over BLE
   */
  public startScanning(onUpdate?: DiscoveredRoomsHandler): void {
    this.isScanning = true;
    this.discoveredRooms.clear();
    if (onUpdate) {
      this.scanListeners.add(onUpdate);
    }

    // Periodically purge stale room beacons (> 4.5s)
    if (this.scanCleanupInterval) clearInterval(this.scanCleanupInterval);
    this.scanCleanupInterval = setInterval(() => {
      if (!this.isScanning) return;
      const now = Date.now();
      let changed = false;
      this.discoveredRooms?.forEach((entry, sessionId) => {
        if (now - entry.lastSeen > PROTOCOL_LIMITS.STALE_BEACON_TIMEOUT_MS) {
          this.discoveredRooms.delete(sessionId);
          changed = true;
        }
      });
      if (changed) {
        this.notifyScanListeners();
      }
    }, 1500);
  }

  /**
   * Stop scanning
   */
  public stopScanning(): void {
    this.isScanning = false;
    this.scanListeners.clear();
    if (this.scanCleanupInterval) {
      clearInterval(this.scanCleanupInterval);
      this.scanCleanupInterval = null;
    }
  }

  private notifyScanListeners() {
    // Filter active & sort discovered rooms by RSSI (signal strength) descending
    const now = Date.now();
    const activeEntries = Array.from(this.discoveredRooms.values())
      .filter((entry) => now - entry.lastSeen <= PROTOCOL_LIMITS.STALE_BEACON_TIMEOUT_MS)
      .map((entry) => entry.session);

    const roomList = activeEntries.sort((a, b) => b.rssi - a.rssi);
    this.scanListeners?.forEach((listener) => listener(roomList));
  }

  /**
   * Connect to GATT server of selected host session
   */
  public connectToHost(session: BleRoomSession): void {
    this.currentHostId = session.hostId;
    this.currentSession = session;
    this.lastHostHeartbeatTime = Date.now();
    this.reconnectAttempts = 0;
    this.setConnectionState('connected');
  }

  /**
   * Register handler for specific MsgType
   */
  public on(msgType: MsgType, handler: PacketHandler): void {
    if (!this.packetListeners.has(msgType)) {
      this.packetListeners.set(msgType, new Set());
    }
    this.packetListeners.get(msgType)!.add(handler);
  }

  public off(msgType: MsgType, handler: PacketHandler): void {
    const handlers = this.packetListeners.get(msgType);
    if (handlers) {
      handlers.delete(handler);
    }
  }

  /**
   * Send GATT Packet to Host
   */
  public sendToHost(msgType: MsgType, payload: any): void {
    if (!this.currentHostId) return;
    const msg = {
      type: 'GATT_CLIENT_PACKET',
      targetHostId: this.currentHostId,
      senderId: this.myClientId,
      msgType,
      payload,
    };
    this.sendBusMessage(msg);
  }

  private sendBusMessage(msg: any) {
    if (this.broadcastChannel) {
      this.broadcastChannel.postMessage(msg);
    }
    try {
      localStorage.setItem('skymode_ble_bus_evt', JSON.stringify({ ...msg, _t: Date.now() }));
    } catch (e) {}
  }

  /**
   * Request Web Bluetooth Device Pairing / Scan (Web Bluetooth API)
   */
  public async requestWebBluetoothDevice(): Promise<{ success: boolean; deviceName?: string; error?: string }> {
    if (typeof navigator !== 'undefined' && 'bluetooth' in navigator) {
      try {
        const device = await (navigator as any).bluetooth.requestDevice({
          acceptAllDevices: true,
        });
        return { success: true, deviceName: device.name || '근거리 블루투스 기기' };
      } catch (e: any) {
        if (e?.name === 'NotFoundError') {
          return { success: false, error: '블루투스 장치 선택이 취소되었습니다.' };
        }
        return { success: false, error: '블루투스 활성화 및 권한 승인이 필요합니다.' };
      }
    }
    return { success: false, error: '현재 브라우저 환경에서는 로컬 P2P 근거리 망으로 자동 연동됩니다.' };
  }

  public disconnect(): void {
    this.currentHostId = null;
    this.currentSession = null;
    this.lastHostHeartbeatTime = 0;
    this.reconnectAttempts = 0;
    this.setConnectionState('disconnected');
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.clientPingInterval) {
      clearInterval(this.clientPingInterval);
      this.clientPingInterval = null;
    }
    this.stopScanning();
    if (this.heartbeatCheckInterval) {
      clearInterval(this.heartbeatCheckInterval);
      this.heartbeatCheckInterval = null;
    }
    this.packetListeners.clear();
    this.connectionStateListeners.clear();
  }
}
