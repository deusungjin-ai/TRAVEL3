/**
 * SkyMode BLE Host Service
 * Manages Advertising, GATT Server operations, and P2P connection handling.
 */

import { BleRoomSession, MsgType, ChatChunkPacket } from './BleTypes';

type PacketHandler = (senderId: string, packet: any) => void;

export class BleHost {
  private activeSession: BleRoomSession | null = null;
  private isAdvertising = false;
  private broadcastChannel: BroadcastChannel | null = null;
  private adInterval: ReturnType<typeof setInterval> | null = null;
  private heartbeatInterval: ReturnType<typeof setInterval> | null = null;
  private clientMonitorInterval: ReturnType<typeof setInterval> | null = null;
  private packetListeners: Map<MsgType, Set<PacketHandler>> = new Map();
  private connectedClientIds: Set<string> = new Set();
  private clientLastSeen: Map<string, number> = new Map();

  constructor() {
    this.initChannel();
    this.startClientMonitor();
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
      console.warn('BroadcastChannel not supported, falling back to local events', e);
    }

    // Fallback window event bridge
    window.addEventListener('storage', (e) => {
      if (e.key === 'skymode_ble_bus_evt' && e.newValue) {
        try {
          const data = JSON.parse(e.newValue);
          this.handleChannelMessage(data);
        } catch (err) {}
      }
    });
  }

  private startClientMonitor() {
    if (this.clientMonitorInterval) clearInterval(this.clientMonitorInterval);
    this.clientMonitorInterval = setInterval(() => {
      if (!this.activeSession) return;
      const now = Date.now();
      this.clientLastSeen.forEach((lastTime, clientId) => {
        if (now - lastTime > 12000) { // 12 seconds inactive timeout
          console.warn(`BLE Client ${clientId} disconnected (heartbeat timeout)`);
          this.connectedClientIds.delete(clientId);
          this.clientLastSeen.delete(clientId);
        }
      });
    }, 3000);
  }

  private handleChannelMessage(data: any) {
    if (!data || !this.activeSession) return;

    if (data.targetHostId && data.targetHostId !== this.activeSession.hostId) {
      return; // Not addressed to this host
    }

    if (data.type === 'GATT_CLIENT_PACKET') {
      const { senderId, msgType, payload } = data;
      this.connectedClientIds.add(senderId);
      this.clientLastSeen.set(senderId, Date.now());

      if (msgType === MsgType.HEARTBEAT) {
        // Acknowledge client heartbeat
        this.sendToClient(senderId, MsgType.HEARTBEAT, {
          hostId: this.activeSession.hostId,
          timestamp: Date.now(),
        });
        return;
      }

      const handlers = this.packetListeners.get(msgType);
      if (handlers) {
        handlers?.forEach((handler) => handler(senderId, payload));
      }
    }
  }

  /**
   * Start BLE Advertising & GATT Server
   */
  public startAdvertising(session: BleRoomSession): void {
    this.activeSession = session;
    this.isAdvertising = true;

    // Send initial beacon
    this.broadcastBeacon();

    // Periodic advertising beacon (every 1.5s)
    if (this.adInterval) clearInterval(this.adInterval);
    this.adInterval = setInterval(() => {
      if (this.isAdvertising && this.activeSession) {
        this.broadcastBeacon();
      }
    }, 1500);

    // Periodic host heartbeat to clients (every 3s)
    if (this.heartbeatInterval) clearInterval(this.heartbeatInterval);
    this.heartbeatInterval = setInterval(() => {
      if (this.activeSession) {
        this.broadcastToClients(MsgType.HEARTBEAT, {
          timestamp: Date.now(),
          hostId: this.activeSession.hostId,
        });
      }
    }, 3000);
  }

  private broadcastBeacon() {
    if (!this.activeSession) return;
    const msg = {
      type: 'BLE_ADVERTISEMENT',
      session: {
        ...this.activeSession,
        rssi: -45 - Math.floor(Math.random() * 25), // Simulate signal strength
      },
    };
    this.sendBusMessage(msg);
  }

  /**
   * Stop BLE Advertising (Auto-lock on game start or manual close)
   */
  public stopAdvertising(): void {
    this.isAdvertising = false;
    if (this.adInterval) {
      clearInterval(this.adInterval);
      this.adInterval = null;
    }
  }

  /**
   * Update current advertising session info (e.g. current player count)
   */
  public updateSessionInfo(currentPlayers: number, isGameStarted: boolean): void {
    if (this.activeSession) {
      this.activeSession.currentPlayers = currentPlayers;
      this.activeSession.isGameStarted = isGameStarted;
      if (isGameStarted) {
        this.stopAdvertising();
      }
    }
  }

  /**
   * Register packet handler for specific MsgType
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
   * Send GATT Packet to a specific Client (Unicast)
   */
  public sendToClient(clientId: string, msgType: MsgType, payload: any): void {
    if (!this.activeSession) return;
    const msg = {
      type: 'GATT_HOST_PACKET',
      hostId: this.activeSession.hostId,
      targetClientId: clientId,
      msgType,
      payload,
    };
    this.sendBusMessage(msg);
  }

  /**
   * Broadcast GATT Packet to all connected Clients
   */
  public broadcastToClients(msgType: MsgType, payload: any): void {
    if (!this.activeSession) return;
    const msg = {
      type: 'GATT_HOST_BROADCAST',
      hostId: this.activeSession.hostId,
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
   * Close GATT Server and terminate session
   */
  public close(): void {
    this.stopAdvertising();
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
    if (this.clientMonitorInterval) {
      clearInterval(this.clientMonitorInterval);
      this.clientMonitorInterval = null;
    }
    if (this.activeSession) {
      this.broadcastToClients(MsgType.ROOM_CLOSED, { reason: 'Host closed room' });
    }
    this.activeSession = null;
    this.connectedClientIds.clear();
    this.clientLastSeen.clear();
  }

  public getSession(): BleRoomSession | null {
    return this.activeSession;
  }
}
