/**
 * SkyMode Room Code Display Component
 * Displays 4-digit private room code in pure Black & White theme.
 */

import React, { useState } from 'react';
import { Copy, Check, Lock, Key } from 'lucide-react';

interface RoomCodeDisplayProps {
  code: string;
  className?: string;
}

export const RoomCodeDisplay: React.FC<RoomCodeDisplayProps> = ({ code, className = '' }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className={`bg-zinc-900 border border-zinc-800 p-3.5 sm:p-4 rounded-2xl flex items-center justify-between shadow-2xl ${className}`}>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-black border border-zinc-800 flex items-center justify-center text-white shrink-0 font-bold">
          <Key className="w-5 h-5 text-white" />
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest">
            <Lock className="w-3 h-3 text-white" />
            <span>비공개 입장 코드 (PRIVATE CODE)</span>
          </div>
          <p className="text-[11px] text-zinc-400 font-bold">주변 참가자에게 구두로 전달하세요</p>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <div className="bg-black border border-zinc-800 px-3.5 py-1.5 rounded-xl font-mono text-xl sm:text-2xl font-black text-white tracking-[0.25em] shadow-inner">
          {code}
        </div>
        <button
          onClick={handleCopy}
          className="px-3 py-2 bg-white hover:bg-zinc-200 active:scale-95 text-black text-xs font-extrabold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
          title="코드 복사"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-black stroke-[3]" />
              <span className="hidden sm:inline">복사됨</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 text-black stroke-[2.5]" />
              <span className="hidden sm:inline">코드 복사</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
