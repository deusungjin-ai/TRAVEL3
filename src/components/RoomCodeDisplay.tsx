/**
 * SkyMode Room Code Display Component
 * Displays 4-digit private room code in large prominent typography with a copy button.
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
    <div className={`bg-slate-900/90 border-2 border-amber-500/40 p-3.5 sm:p-4 rounded-2xl flex items-center justify-between shadow-xl ${className}`}>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
          <Key className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-[10px] font-mono font-black text-amber-400 uppercase tracking-widest">
            <Lock className="w-3 h-3" />
            <span>비공개 입장 코드 (PRIVATE CODE)</span>
          </div>
          <p className="text-[11px] text-slate-400 font-bold">주변 참가자에게 구두로 전달하세요</p>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <div className="bg-slate-950 border border-amber-500/50 px-3.5 py-1.5 rounded-xl font-mono text-xl sm:text-2xl font-black text-amber-300 tracking-[0.25em] shadow-inner">
          {code}
        </div>
        <button
          onClick={handleCopy}
          className="px-3 py-2 bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 text-xs font-black rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
          title="코드 복사"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-slate-950 stroke-[3]" />
              <span className="hidden sm:inline">복사됨</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 stroke-[2.5]" />
              <span className="hidden sm:inline">코드 복사</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
