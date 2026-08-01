import React, { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { cockpitAudio } from '../audio/CockpitAudio';

export const SoundToggle: React.FC = () => {
  const [isMuted, setIsMuted] = useState(() => cockpitAudio.getMuted());

  const toggleMute = () => {
    const newMute = !isMuted;
    cockpitAudio.setMuted(newMute);
    setIsMuted(newMute);
    if (!newMute) {
      cockpitAudio.playTick();
    }
  };

  return (
    <button
      onClick={toggleMute}
      className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-sky-500/30 text-sky-300 text-xs font-mono transition-all"
      title={isMuted ? "음소거 해제" : "음소거"}
    >
      {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-sky-400" />}
      <span className="hidden sm:inline">{isMuted ? 'MUTE' : 'AUDIO'}</span>
    </button>
  );
};
