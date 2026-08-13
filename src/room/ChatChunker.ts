/**
 * SkyMode BLE Chat Chunking & Reassembly Utility
 * Handles chunking messages over BLE MTU limits and reassembling with a 3-second timeout.
 */

import { ChatMessage, ChatChunkPacket, MsgType, PROTOCOL_LIMITS } from '../ble/BleTypes';

const MAX_CHUNK_PAYLOAD_CHARS = 60; // Safe length per BLE chunk packet
const REASSEMBLY_TIMEOUT_MS = 5000;  // Discard incomplete chunks after 5s

interface PendingMessage {
  messageId: string;
  senderId: string;
  msgType: MsgType;
  totalChunks: number;
  receivedChunks: Map<number, string>;
  firstChunkTime: number;
  timer: ReturnType<typeof setTimeout>;
}

export class ChatChunker {
  private pendingReassemblies: Map<string, PendingMessage> = new Map();

  /**
   * Split a ChatMessage or string payload into multiple ChatChunkPackets
   */
  public static splitIntoChunks(
    messageId: string,
    senderId: string,
    msgType: MsgType,
    textPayload: string
  ): ChatChunkPacket[] {
    // Truncate to max 200 characters if over limit
    const truncatedText = Array.from(textPayload).slice(0, 200).join('');
    
    // Convert string into characters array to avoid breaking multibyte UTF-16 code points
    const chars = Array.from(truncatedText);
    const totalLength = chars.length;

    if (totalLength === 0) {
      return [{
        msgType,
        senderId,
        messageId,
        chunkIndex: 0,
        totalChunks: 1,
        payload: '',
      }];
    }

    const chunks: ChatChunkPacket[] = [];
    const totalChunks = Math.ceil(totalLength / MAX_CHUNK_PAYLOAD_CHARS);

    for (let i = 0; i < totalChunks; i++) {
      const start = i * MAX_CHUNK_PAYLOAD_CHARS;
      const end = Math.min(start + MAX_CHUNK_PAYLOAD_CHARS, totalLength);
      const chunkText = chars.slice(start, end).join('');

      chunks.push({
        msgType,
        senderId,
        messageId,
        chunkIndex: i,
        totalChunks,
        payload: chunkText,
      });
    }

    return chunks;
  }

  /**
   * Process an incoming chunk.
   * Returns reassembled string if all chunks received, or null if waiting for remaining chunks.
   */
  public processIncomingChunk(
    chunk: ChatChunkPacket,
    onTimeoutDiscard?: (messageId: string) => void
  ): string | null {
    const { messageId, senderId, msgType, chunkIndex, totalChunks, payload } = chunk;

    // Single chunk message shortcut
    if (totalChunks === 1 && chunkIndex === 0) {
      return payload;
    }

    let pending = this.pendingReassemblies.get(messageId);

    if (!pending) {
      const timer = setTimeout(() => {
        this.pendingReassemblies.delete(messageId);
        if (onTimeoutDiscard) {
          onTimeoutDiscard(messageId);
        }
      }, REASSEMBLY_TIMEOUT_MS);

      pending = {
        messageId,
        senderId,
        msgType,
        totalChunks,
        receivedChunks: new Map(),
        firstChunkTime: Date.now(),
        timer,
      };

      this.pendingReassemblies.set(messageId, pending);
    }

    // Add current chunk
    pending.receivedChunks.set(chunkIndex, payload);

    // Check if all chunks have arrived
    if (pending.receivedChunks.size === totalChunks) {
      clearTimeout(pending.timer);
      this.pendingReassemblies.delete(messageId);

      // Reassemble in order
      const assembledParts: string[] = [];
      for (let i = 0; i < totalChunks; i++) {
        assembledParts.push(pending.receivedChunks.get(i) || '');
      }

      return assembledParts.join('');
    }

    return null; // Waiting for remaining chunks
  }

  /**
   * Clear all pending timeouts and buffers
   */
  public clear(): void {
    this.pendingReassemblies?.forEach((pending) => clearTimeout(pending.timer));
    this.pendingReassemblies.clear();
  }
}
