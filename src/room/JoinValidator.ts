/**
 * SkyMode Join Validator
 * Validates room join requests according to specification requirements:
 * - Code check (for private rooms)
 * - Capacity check (max players)
 * - Duplicate nickname handling (automatic suffixing e.g. Nickname (2))
 * - Game already started check
 * - Kicked history check
 */

import { JoinRejectReason, PROTOCOL_LIMITS } from '../ble/BleTypes';
import { Player } from '../game/types';

export interface JoinValidationParams {
  inputCode?: string;
  roomCode?: string;
  isPrivate: boolean;
  currentPlayers: Player[];
  maxPlayers: number;
  isGameStarted: boolean;
  kickedPlayerIds: Set<string>;
  requestPlayerId: string;
  requestNickname: string;
  failedAttemptsCount?: number;
}

export interface JoinValidationResult {
  reason: JoinRejectReason;
  isValid: boolean;
  assignedNickname: string; // Adjusted nickname if duplicate exists
  errorMessage?: string;
}

export class JoinValidator {
  /**
   * Sanitize string input: remove non-printable control characters
   */
  public static sanitizeString(input: string, maxLen: number): string {
    if (!input) return '';
    // Strip control chars and zero-width characters
    const sanitized = input.replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200D\uFEFF]/g, '').trim();
    return Array.from(sanitized).slice(0, maxLen).join('');
  }

  public static validate(params: JoinValidationParams): JoinValidationResult {
    const {
      inputCode,
      roomCode,
      isPrivate,
      currentPlayers,
      maxPlayers,
      isGameStarted,
      kickedPlayerIds,
      requestPlayerId,
      requestNickname,
      failedAttemptsCount = 0,
    } = params;

    // Sanitize input nickname
    const rawNickname = JoinValidator.sanitizeString(requestNickname, PROTOCOL_LIMITS.MAX_NICKNAME_LEN);
    const cleanNickname = rawNickname || '승객';

    // 0. Rate-Limit / Brute-Force Lockout Check
    if (failedAttemptsCount >= PROTOCOL_LIMITS.MAX_PIN_ATTEMPTS) {
      return {
        reason: JoinRejectReason.JOIN_REJECT_RATE_LIMIT,
        isValid: false,
        assignedNickname: cleanNickname,
      };
    }

    // 1. Kicked History Check
    if (kickedPlayerIds.has(requestPlayerId)) {
      return {
        reason: JoinRejectReason.JOIN_REJECT_KICKED,
        isValid: false,
        assignedNickname: cleanNickname,
      };
    }

    // 2. Game Already Started Check
    if (isGameStarted) {
      return {
        reason: JoinRejectReason.JOIN_REJECT_STARTED,
        isValid: false,
        assignedNickname: cleanNickname,
      };
    }

    // 3. Room Full Check
    if (currentPlayers.length >= maxPlayers) {
      return {
        reason: JoinRejectReason.JOIN_REJECT_FULL,
        isValid: false,
        assignedNickname: cleanNickname,
      };
    }

    // 4. Code Mismatch Check (if private)
    if (isPrivate) {
      const cleanInput = (inputCode || '').trim();
      const cleanExpected = (roomCode || '').trim();
      if (cleanInput !== cleanExpected) {
        return {
          reason: JoinRejectReason.JOIN_REJECT_CODE,
          isValid: false,
          assignedNickname: cleanNickname,
        };
      }
    }

    // 5. Duplicate Nickname Suffix Auto-Handling
    let finalNickname = cleanNickname;
    const existingNames = new Set(
      currentPlayers
        .filter((p) => p.id !== requestPlayerId)
        .map((p) => p.name.trim().toLowerCase())
    );

    if (existingNames.has(finalNickname.toLowerCase())) {
      let suffixCounter = 2;
      while (existingNames.has(`${finalNickname} (${suffixCounter})`.toLowerCase())) {
        suffixCounter++;
      }
      finalNickname = `${finalNickname} (${suffixCounter})`;
    }

    // All validation passed
    return {
      reason: JoinRejectReason.JOIN_ACCEPT,
      isValid: true,
      assignedNickname: finalNickname,
    };
  }
}
