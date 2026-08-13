/**
 * SkyMode Radio Transceiver Chat Panel Component
 * Clean Startup UI - Pure Black & White Messaging Interface
 */

import React, { useRef, useEffect } from 'react';
import { Send, Radio, Lock, Skull } from 'lucide-react';
import { ChatMessage } from '../ble/BleTypes';
import { ChatBubble } from './ChatBubble';

interface ChatPanelProps {
  messages: ChatMessage[];
  myPlayerId: string;
  inputDraft: string;
  onInputChange: (text: string) => void;
  onSendMessage: () => void;
  activeChannel: 'lobby' | 'dead';
  isLocked?: boolean;
  lockReason?: string;
  isDeadPlayer?: boolean;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({
  messages,
  myPlayerId,
  inputDraft,
  onInputChange,
  onSendMessage,
  activeChannel,
  isLocked = false,
  lockReason = '게임 중에는 로비 채팅이 제한됩니다.',
  isDeadPlayer = false,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const charCount = Array.from(inputDraft).length;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSendMessage();
    }
  };

  const filteredMessages = messages.filter((m) => m.channel === activeChannel);

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col h-[320px] sm:h-[360px]">
      {/* Header */}
      <div className="bg-black border-b border-zinc-800 px-4 py-2.5 flex items-center justify-between shrink-0 font-sans">
        <div className="flex items-center gap-2">
          {activeChannel === 'dead' ? (
            <Skull className="w-4 h-4 text-zinc-300" />
          ) : (
            <Radio className="w-4 h-4 text-white" />
          )}
          <span className="text-xs font-bold text-white">
            {activeChannel === 'dead' ? '사망 승객 관전 채널' : '기내 실시간 채팅'}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="text-[10px] text-zinc-400 bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800 font-bold">
            {filteredMessages.length}개 메시지
          </span>

          {isLocked && (
            <span className="text-[10px] text-zinc-300 flex items-center gap-1 bg-zinc-900 px-2 py-0.5 rounded border border-zinc-700 font-bold">
              <Lock className="w-3 h-3" /> 잠김
            </span>
          )}
        </div>
      </div>

      {/* Message List */}
      <div
        ref={scrollRef}
        className="flex-1 p-3 overflow-y-auto space-y-2 bg-black/60 scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent"
      >
        {filteredMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4 text-zinc-500 space-y-1">
            <Radio className="w-6 h-6 text-zinc-700 mb-1" />
            <span className="text-xs font-bold text-zinc-400">
              {activeChannel === 'dead'
                ? '관전 대화를 나눌 수 있는 공간입니다.'
                : '메시지를 보내 승객들과 대화하세요.'}
            </span>
          </div>
        ) : (
          filteredMessages.map((msg) => (
            <ChatBubble
              key={msg.messageId}
              message={msg}
              isMyMessage={msg.senderId === myPlayerId}
            />
          ))
        )}
      </div>

      {/* Cabin Macro Quick Message Chips */}
      {!isLocked && (
        <div className="bg-black/90 px-3 py-1.5 border-t border-zinc-800 flex items-center gap-1.5 overflow-x-auto scrollbar-none shrink-0">
          {[
            '01A 승객 수상함 🚨',
            '본인 에어마샬(경찰)임 🛡️',
            '의무관 보호 요청 💉',
            '시간 연장 요청 ⏱️',
            '하이재커 지목 ⚡',
            '기장 승인 완료 ✈️',
          ].map((macro, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                onInputChange(macro);
              }}
              className="px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[10px] font-bold text-zinc-300 whitespace-nowrap transition-colors shrink-0 cursor-pointer active:scale-95"
            >
              {macro}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="p-2.5 bg-black border-t border-zinc-800 shrink-0">
        {isLocked ? (
          <div className="bg-zinc-900 border border-zinc-800 p-2 rounded-xl text-center text-xs font-medium text-zinc-400 flex items-center justify-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <span>{lockReason}</span>
          </div>
        ) : (
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={inputDraft}
                onChange={(e) => onInputChange(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  activeChannel === 'dead' ? '관전 메시지 입력...' : '메시지를 입력하세요...'
                }
                maxLength={200}
                className="flex-1 bg-zinc-900 border border-zinc-800 focus:border-white text-white font-medium placeholder:text-zinc-600 text-xs px-3 py-2 rounded-xl outline-none transition-colors"
              />
              <button
                onClick={onSendMessage}
                disabled={charCount === 0}
                className={`px-3.5 py-2 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1 transition-all cursor-pointer shrink-0 ${
                  charCount > 0
                    ? 'bg-white hover:bg-zinc-200 text-black active:scale-95 shadow-sm'
                    : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
                }`}
              >
                <Send className="w-3.5 h-3.5" />
                <span>전송</span>
              </button>
            </div>

            <div className="flex justify-between items-center px-1 text-[10px] text-zinc-500 font-mono">
              <span>온라인</span>
              <span>{charCount} / 200</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
