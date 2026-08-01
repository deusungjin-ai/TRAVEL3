/**
 * SkyMode Chat Store
 * Zustand state store for managing lobby & spectator chat messages, input drafts, and channel switching.
 */

import { create } from 'zustand';
import { ChatMessage } from '../ble/BleTypes';

interface ChatStoreState {
  messages: ChatMessage[];
  activeChannel: 'lobby' | 'dead';
  inputDraft: string;
  
  // Actions
  addMessage: (msg: ChatMessage) => void;
  setChatHistory: (history: ChatMessage[]) => void;
  setInputDraft: (text: string) => void;
  setActiveChannel: (channel: 'lobby' | 'dead') => void;
  clearMessages: () => void;
  markMessageFailed: (messageId: string) => void;
}

export const useChatStore = create<ChatStoreState>((set) => ({
  messages: [],
  activeChannel: 'lobby',
  inputDraft: '',

  addMessage: (msg) =>
    set((state) => {
      // Avoid duplicate messageId insertion
      if (state.messages.some((m) => m.messageId === msg.messageId)) {
        return state;
      }
      const newMessages = [...state.messages, msg].slice(-50); // Keep last 50
      return { messages: newMessages };
    }),

  setChatHistory: (history) =>
    set({
      messages: (history || []).slice(-50),
    }),

  setInputDraft: (text) =>
    set({
      inputDraft: Array.from(text).slice(0, 200).join(''), // Max 200 chars
    }),

  setActiveChannel: (channel) =>
    set({ activeChannel: channel }),

  clearMessages: () =>
    set({ messages: [], inputDraft: '' }),

  markMessageFailed: (messageId) =>
    set((state) => ({
      messages: state.messages.map((m) =>
        m.messageId === messageId ? { ...m, status: 'failed' as const } : m
      ),
    })),
}));
