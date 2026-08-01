/**
 * SkyMode Chat Bubble Component
 * Renders user messages, system messages ("OOO님이 입장했습니다"), and spectator messages.
 */

import React from 'react';
import { ChatMessage } from '../ble/BleTypes';
import { ShieldAlert, AlertCircle } from 'lucide-react';

interface ChatBubbleProps {
  message: ChatMessage;
  isMyMessage: boolean;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({ message, isMyMessage }) => {
  // 1. System Message (Centred, Subtle Gray)
  if (message.isSystem) {
    return (
      <div className="flex justify-center my-1.5 px-2">
        <div className="bg-slate-900/80 border border-slate-700/60 px-3 py-1 rounded-full text-[11px] font-mono font-extrabold text-slate-400 text-center flex items-center gap-1.5 shadow-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse inline-block" />
          <span>{message.text}</span>
        </div>
      </div>
    );
  }

  const timeStr = new Date(message.timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const isDeadChannel = message.channel === 'dead';

  // 2. User Message
  return (
    <div className={`flex flex-col my-1 ${isMyMessage ? 'items-end' : 'items-start'}`}>
      {/* Sender Name & Badge */}
      <div className="flex items-center gap-1.5 mb-0.5 px-1">
        <span className={`text-[10px] font-black ${isMyMessage ? 'text-amber-400' : 'text-slate-300'}`}>
          {message.senderName}
        </span>
        {isDeadChannel && (
          <span className="px-1.5 py-0.2 bg-rose-950 border border-rose-500/40 text-[9px] font-mono font-black text-rose-300 rounded uppercase">
            사망자 관전
          </span>
        )}
      </div>

      <div className={`flex items-end gap-1.5 max-w-[82%] ${isMyMessage ? 'flex-row-reverse' : 'flex-row'}`}>
        {/* Message Content Box */}
        <div
          className={`px-3.5 py-2 rounded-2xl text-xs font-semibold leading-relaxed break-words shadow-md ${
            isMyMessage
              ? 'bg-amber-500 text-slate-950 font-extrabold rounded-tr-none'
              : isDeadChannel
              ? 'bg-rose-950/80 border border-rose-800 text-rose-200 rounded-tl-none'
              : 'bg-slate-800/90 text-slate-100 border border-slate-700/80 rounded-tl-none'
          }`}
        >
          {message.text}
          {message.status === 'failed' && (
            <span className="ml-1.5 text-[9px] font-mono text-rose-600 font-bold inline-flex items-center gap-0.5">
              <AlertCircle className="w-3 h-3" /> (전송 실패)
            </span>
          )}
        </div>

        {/* Timestamp */}
        <span className="text-[9px] font-mono text-slate-400 shrink-0 select-none pb-0.5">
          {timeStr}
        </span>
      </div>
    </div>
  );
};
