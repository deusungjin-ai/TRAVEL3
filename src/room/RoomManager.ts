/**
 * SkyMode Room Manager (Host Orchestrator)
 * Manages host room state, player join approvals, kicks, chat routing, auto-lock, and room closure.
 */

import { BleHost } from '../ble/BleHost';
import { BleRoomSession, MsgType, ChatMessage, JoinRejectReason, PROTOCOL_LIMITS } from '../ble/BleTypes';
import { JoinValidator } from './JoinValidator';
import { Player, PlayerStatus } from '../game/types';
import { ChatChunker } from './ChatChunker';

interface FailedPinTracker {
  count: number;
  lockUntil: number;
}

export class RoomManager {
  private bleHost: BleHost;
  private roomSession: BleRoomSession | null = null;
  private players: Player[] = [];
  private kickedPlayerIds: Set<string> = new Set();
  private recentChatHistory: ChatMessage[] = [];
  private sequenceCounter = 0;
  private chatChunker: ChatChunker;
  private failedPinMap: Map<string, FailedPinTracker> = new Map();
  private seenMessageIds: Set<string> = new Set();
  private onPlayersUpdated?: (players: Player[]) => void;
  private onChatMessageReceived?: (msg: ChatMessage) => void;

  constructor(bleHost: BleHost) {
    this.bleHost = bleHost;
    this.chatChunker = new ChatChunker();
    this.setupHostListeners();
  }

  private setupHostListeners() {
    // 1. Listen for PLAYER_JOIN requests
    this.bleHost.on(MsgType.PLAYER_JOIN, (senderId, payload) => {
      this.handlePlayerJoinRequest(senderId, payload);
    });

    // 2. Listen for incoming CHAT_MESSAGE requests
    this.bleHost.on(MsgType.CHAT_MESSAGE, (senderId, payload) => {
      this.handleIncomingChatPacket(senderId, payload, 'lobby');
    });

    // 3. Listen for incoming DEAD_CHAT_MESSAGE requests
    this.bleHost.on(MsgType.DEAD_CHAT_MESSAGE, (senderId, payload) => {
      this.handleIncomingChatPacket(senderId, payload, 'dead');
    });
  }

  /**
   * Create a new Room Session (Host)
   */
  public createRoom(params: {
    hostId: string;
    hostName: string;
    roomName: string;
    maxPlayers: number;
    isPrivate: boolean;
    code?: string;
  }): BleRoomSession {
    const { hostId, hostName, roomName, maxPlayers, isPrivate, code } = params;

    const cleanHostName = JoinValidator.sanitizeString(hostName, PROTOCOL_LIMITS.MAX_NICKNAME_LEN) || '기장 파이럿';
    const cleanRoomName = JoinValidator.sanitizeString(roomName, PROTOCOL_LIMITS.MAX_ROOM_NAME_LEN) || `${cleanHostName}의 기내 마피아`;

    // Generate 4-digit code if private
    const finalCode = isPrivate
      ? (code || String(Math.floor(1000 + Math.random() * 9000)))
      : undefined;

    const session: BleRoomSession = {
      sessionId: `ROOM_${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
      roomName: cleanRoomName,
      hostId,
      hostName: cleanHostName,
      currentPlayers: 1,
      maxPlayers: Math.max(4, Math.min(10, maxPlayers)),
      isPrivate,
      code: finalCode,
      isGameStarted: false,
      rssi: -50,
      createdAt: Date.now(),
    };

    this.roomSession = session;
    this.kickedPlayerIds.clear();
    this.failedPinMap.clear();
    this.seenMessageIds.clear();
    this.recentChatHistory = [];
    this.sequenceCounter = 0;

    // Set Host as first player
    this.players = [
      {
        id: hostId,
        name: cleanHostName,
        status: PlayerStatus.ALIVE,
      },
    ];

    // Start BLE Advertising & GATT Server
    this.bleHost.startAdvertising(session);

    return session;
  }

  /**
   * Handle Join Validation and Response with Brute-Force Rate Limiting
   */
  private handlePlayerJoinRequest(senderId: string, payload: any) {
    if (!this.roomSession) return;

    const { inputCode, nickname, playerId } = payload || {};
    const reqPlayerId = playerId || senderId;

    // Brute-force Lockout Check
    const tracker = this.failedPinMap.get(reqPlayerId) || { count: 0, lockUntil: 0 };
    const now = Date.now();

    if (tracker.lockUntil > now) {
      // Locked out
      this.bleHost.sendToClient(senderId, MsgType.JOIN_RESPONSE, {
        success: false,
        reason: JoinRejectReason.JOIN_REJECT_RATE_LIMIT,
      });
      return;
    }

    const validation = JoinValidator.validate({
      inputCode,
      roomCode: this.roomSession.code,
      isPrivate: this.roomSession.isPrivate,
      currentPlayers: this.players,
      maxPlayers: this.roomSession.maxPlayers,
      isGameStarted: this.roomSession.isGameStarted,
      kickedPlayerIds: this.kickedPlayerIds,
      requestPlayerId: reqPlayerId,
      requestNickname: nickname || '승객',
      failedAttemptsCount: tracker.count,
    });

    if (!validation.isValid) {
      if (validation.reason === JoinRejectReason.JOIN_REJECT_CODE) {
        const newCount = tracker.count + 1;
        const lockUntil = newCount >= PROTOCOL_LIMITS.MAX_PIN_ATTEMPTS ? now + PROTOCOL_LIMITS.PIN_LOCKOUT_MS : 0;
        this.failedPinMap.set(reqPlayerId, { count: newCount, lockUntil });
      }

      // Send rejection packet to client
      this.bleHost.sendToClient(senderId, MsgType.JOIN_RESPONSE, {
        success: false,
        reason: validation.reason,
      });
      return;
    }

    // Reset failed attempts on successful join
    this.failedPinMap.delete(reqPlayerId);

    // Accept Join
    const newPlayer: Player = {
      id: reqPlayerId,
      name: validation.assignedNickname,
      status: PlayerStatus.ALIVE,
    };

    // Check if player re-joining or new
    const existingIndex = this.players.findIndex((p) => p.id === reqPlayerId);
    if (existingIndex >= 0) {
      this.players[existingIndex] = newPlayer;
    } else {
      this.players.push(newPlayer);
    }

    // Update session advertising current player count
    this.roomSession.currentPlayers = this.players.length;
    this.bleHost.updateSessionInfo(this.players.length, this.roomSession.isGameStarted);

    // 1. Send Accept Response
    this.bleHost.sendToClient(senderId, MsgType.JOIN_RESPONSE, {
      success: true,
      reason: JoinRejectReason.JOIN_ACCEPT,
      assignedNickname: validation.assignedNickname,
      playerId: reqPlayerId,
    });

    // 2. Send STATE_SYNC (Current player list + recent 50 chat history)
    this.bleHost.sendToClient(senderId, MsgType.STATE_SYNC, {
      players: this.players,
      recentChatHistory: this.recentChatHistory.slice(-50),
      isGameStarted: this.roomSession.isGameStarted,
    });

    // 3. Broadcast system message: "{nickname}님이 입장했습니다"
    this.addSystemMessage(`${validation.assignedNickname}님이 입장했습니다.`);

    // 4. Notify local host player list update
    if (this.onPlayersUpdated) {
      this.onPlayersUpdated(this.players);
    }
  }

  /**
   * Kick a player from the room (Host Permission)
   */
  public kickPlayer(targetPlayerId: string): void {
    if (!this.roomSession) return;
    if (targetPlayerId === this.roomSession.hostId) return; // Cannot kick host

    const targetPlayer = this.players.find((p) => p.id === targetPlayerId);
    if (!targetPlayer) return;

    // Record in kicked history to block re-entry
    this.kickedPlayerIds.add(targetPlayerId);

    // Remove from players list
    this.players = this.players.filter((p) => p.id !== targetPlayerId);

    // Update session count
    this.roomSession.currentPlayers = this.players.length;
    this.bleHost.updateSessionInfo(this.players.length, this.roomSession.isGameStarted);

    // Send PLAYER_KICKED unicast packet to target
    this.bleHost.sendToClient(targetPlayerId, MsgType.PLAYER_KICKED, {
      reason: JoinRejectReason.JOIN_REJECT_KICKED,
    });

    // Broadcast system message
    this.addSystemMessage(`${targetPlayer.name}님이 퇴장(강퇴)되었습니다.`);

    // Broadcast updated player state to remaining clients
    this.bleHost.broadcastToClients(MsgType.STATE_SYNC, {
      players: this.players,
      recentChatHistory: this.recentChatHistory.slice(-50),
      isGameStarted: this.roomSession.isGameStarted,
    });

    if (this.onPlayersUpdated) {
      this.onPlayersUpdated(this.players);
    }
  }

  /**
   * Handle incoming Chat Packet from client (chunked/reassembled & channel authorized)
   */
  private handleIncomingChatPacket(senderId: string, packet: any, channel: 'lobby' | 'dead') {
    const rawText = typeof packet === 'string' ? packet : packet?.text;
    if (!rawText) return;

    const sanitizedText = JoinValidator.sanitizeString(rawText, PROTOCOL_LIMITS.MAX_CHAT_LEN);
    if (!sanitizedText) return;

    const senderPlayer = this.players.find((p) => p.id === senderId);
    if (!senderPlayer) return;

    // Channel Security Authorization Check:
    // Dead channel can ONLY be posted by dead players
    if (channel === 'dead' && senderPlayer.status !== PlayerStatus.DEAD) {
      console.warn(`Unauthorized dead chat attempt from alive player: ${senderId}`);
      return;
    }

    this.postChatMessage({
      senderId,
      senderName: senderPlayer.name,
      text: sanitizedText,
      channel,
      isSystem: false,
    });
  }

  /**
   * Post a Chat Message (Host assigns Sequence Number & Routes)
   */
  public postChatMessage(params: {
    senderId: string;
    senderName: string;
    text: string;
    channel: 'lobby' | 'dead';
    isSystem?: boolean;
  }): ChatMessage {
    this.sequenceCounter++;

    const sanitizedText = JoinValidator.sanitizeString(params.text, PROTOCOL_LIMITS.MAX_CHAT_LEN);

    const chatMsg: ChatMessage = {
      messageId: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      senderId: params.senderId,
      senderName: JoinValidator.sanitizeString(params.senderName, PROTOCOL_LIMITS.MAX_NICKNAME_LEN),
      text: sanitizedText,
      channel: params.channel,
      timestamp: Date.now(),
      isSystem: params.isSystem || false,
      seqNum: this.sequenceCounter,
      status: 'sent',
    };

    // Deduplicate Message IDs
    if (this.seenMessageIds.has(chatMsg.messageId)) {
      return chatMsg;
    }
    this.seenMessageIds.add(chatMsg.messageId);
    if (this.seenMessageIds.size > 200) {
      const oldest = Array.from(this.seenMessageIds)[0];
      if (oldest) this.seenMessageIds.delete(oldest);
    }

    // Store in recent chat history (max 50)
    this.recentChatHistory.push(chatMsg);
    if (this.recentChatHistory.length > 50) {
      this.recentChatHistory.shift();
    }

    // Route chat packet based on channel
    if (chatMsg.channel === 'lobby') {
      // Broadcast to ALL connected clients
      this.bleHost.broadcastToClients(MsgType.CHAT_MESSAGE, chatMsg);
    } else if (chatMsg.channel === 'dead') {
      // Unicast strictly to DEAD players only
      const deadPlayers = this.players.filter((p) => p.status === PlayerStatus.DEAD);
      deadPlayers.forEach((deadPlayer) => {
        this.bleHost.sendToClient(deadPlayer.id, MsgType.DEAD_CHAT_MESSAGE, chatMsg);
      });
    }

    if (this.onChatMessageReceived) {
      this.onChatMessageReceived(chatMsg);
    }

    return chatMsg;
  }

  /**
   * Add and Broadcast a System Message ("OOO님이 입장했습니다" etc.)
   */
  public addSystemMessage(text: string): ChatMessage {
    return this.postChatMessage({
      senderId: 'SYSTEM',
      senderName: '관제 시스템',
      text,
      channel: 'lobby',
      isSystem: true,
    });
  }

  /**
   * Lock room & stop advertising when game starts
   */
  public lockRoomOnGameStart(): void {
    if (!this.roomSession) return;
    this.roomSession.isGameStarted = true;
    this.bleHost.stopAdvertising();
  }

  /**
   * Close Room & notify all clients
   */
  public closeRoom(): void {
    if (!this.roomSession) return;
    this.addSystemMessage('방장이 방을 닫아 세션이 종료되었습니다.');
    this.bleHost.close();
    this.roomSession = null;
    this.players = [];
  }

  public setCallbacks(callbacks: {
    onPlayersUpdated?: (players: Player[]) => void;
    onChatMessageReceived?: (msg: ChatMessage) => void;
  }) {
    this.onPlayersUpdated = callbacks.onPlayersUpdated;
    this.onChatMessageReceived = callbacks.onChatMessageReceived;
  }

  public getPlayers(): Player[] {
    return this.players;
  }

  public getRoomSession(): BleRoomSession | null {
    return this.roomSession;
  }

  public getChatHistory(): ChatMessage[] {
    return [...this.recentChatHistory];
  }
}
