import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Mic, MicOff, Clock, ShieldCheck, Moon, Bell, Play, Pause, SlidersHorizontal } from 'lucide-react';
import { soundMixer } from '../audio/soundMixer';
import soundTracksData from '../data/soundTracks.json';
import { AdMobBridge } from '../../services/admobBridge';

interface SoundTrackDef {
  id: string;
  name: string;
  type: string;
  description: string;
  loopable: boolean;
  defaultVolume: number;
}

export const SoundMixerPanel: React.FC = () => {
  const tracks: SoundTrackDef[] = Array.isArray(soundTracksData)
    ? (soundTracksData as SoundTrackDef[])
    : ((soundTracksData as any)?.default || []);

  const [activeTrackIds, setActiveTrackIds] = useState<string[]>([]);
  const [trackVolumes, setTrackVolumes] = useState<Record<string, number>>({});
  const [masterVol, setMasterVol] = useState(0.8);

  const [isAutoVol, setIsAutoVol] = useState(false);
  const [currentDb, setCurrentDb] = useState(55);

  const [selectedTimerMin, setSelectedTimerMin] = useState<number | null>(null);
  const [remainingSec, setRemainingSec] = useState<number | null>(null);

  const [isSmartAlarm, setIsSmartAlarm] = useState(true);

  useEffect(() => {
    setActiveTrackIds(soundMixer.getActiveTrackIds());
    setMasterVol(soundMixer.getMasterVolume());
    setIsAutoVol(soundMixer.getIsAutoVolumeEnabled());
    setIsSmartAlarm(soundMixer.getSmartAlarmEnabled());

    const initialVols: Record<string, number> = {};
    (tracks || []).forEach((t) => {
      initialVols[t.id] = soundMixer.getTrackVolume(t.id) || t.defaultVolume;
    });
    setTrackVolumes(initialVols);
  }, []);

  const handleToggleTrack = async (trackId: string, defaultVol: number) => {
    const isCurrentlyActive = activeTrackIds.includes(trackId);
    if (isCurrentlyActive) {
      soundMixer.toggleTrack(trackId, false);
      setActiveTrackIds((prev) => prev.filter((id) => id !== trackId));
    } else {
      await AdMobBridge.showInterstitial('wellness_preset');
      const vol = trackVolumes[trackId] ?? defaultVol;
      soundMixer.toggleTrack(trackId, true, vol);
      setActiveTrackIds((prev) => [...prev, trackId]);
    }
  };

  const handleTrackVolumeChange = (trackId: string, vol: number) => {
    setTrackVolumes((prev) => ({ ...prev, [trackId]: vol }));
    soundMixer.setTrackVolume(trackId, vol);
  };

  const handleMasterVolumeChange = (vol: number) => {
    setMasterVol(vol);
    soundMixer.setMasterVolume(vol);
  };

  const handleToggleAutoVolume = async () => {
    const nextState = !isAutoVol;
    const success = await soundMixer.setAutoVolumeEnabled(nextState, (db) => {
      setCurrentDb(db);
    });
    if (success) {
      setIsAutoVol(nextState);
    } else {
      alert('마이크 접근 권한이 필요합니다. 기내 소음 측정을 위한 로컬 오디오 권한을 허용해주세요.');
    }
  };

  const handleSetTimer = (min: number | null) => {
    setSelectedTimerMin(min);
    soundMixer.startSleepTimer(
      min,
      (remSec) => setRemainingSec(remSec),
      () => {
        setActiveTrackIds([]);
        setSelectedTimerMin(null);
        setRemainingSec(null);
      }
    );
  };

  const handleToggleSmartAlarm = () => {
    const next = !isSmartAlarm;
    setIsSmartAlarm(next);
    soundMixer.setSmartAlarmEnabled(next);
  };

  const formatTime = (sec: number | null) => {
    if (sec === null || sec < 0) return 'off';
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const applyPreset = async (presetType: 'sleep' | 'engine' | 'rest' | 'clear') => {
    soundMixer.stopAll();
    if (presetType === 'clear') {
      setActiveTrackIds([]);
      return;
    }

    await AdMobBridge.showInterstitial('wellness_preset');

    if (presetType === 'sleep') {
      soundMixer.toggleTrack('pink-noise', true, 0.7);
      soundMixer.toggleTrack('deep-cabin', true, 0.5);
      setActiveTrackIds(['pink-noise', 'deep-cabin']);
      setTrackVolumes((prev) => ({ ...prev, 'pink-noise': 0.7, 'deep-cabin': 0.5 }));
    } else if (presetType === 'engine') {
      soundMixer.toggleTrack('brown-noise', true, 0.8);
      soundMixer.toggleTrack('white-noise', true, 0.4);
      setActiveTrackIds(['brown-noise', 'white-noise']);
      setTrackVolumes((prev) => ({ ...prev, 'brown-noise': 0.8, 'white-noise': 0.4 }));
    } else if (presetType === 'rest') {
      soundMixer.toggleTrack('cabin-rain', true, 0.6);
      soundMixer.toggleTrack('pink-noise', true, 0.3);
      setActiveTrackIds(['cabin-rain', 'pink-noise']);
      setTrackVolumes((prev) => ({ ...prev, 'cabin-rain': 0.6, 'pink-noise': 0.3 }));
    }
  };

  return (
    <div className="relative overflow-hidden bg-black/90 backdrop-blur-2xl border border-zinc-800/80 rounded-2xl p-5 space-y-4 text-zinc-100 shadow-xl">
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3 relative z-10">
        <div className="flex items-center gap-2">
          <Moon className="w-5 h-5 text-sky-400" />
          <h3 className="text-base font-bold text-white tracking-tight">
            수면 오디오 믹서
          </h3>
        </div>

        <button
          onClick={() => applyPreset('clear')}
          className="text-xs font-medium bg-rose-950/60 text-rose-300 border border-rose-800/60 px-2.5 py-1 rounded-lg hover:bg-rose-900/60 transition-all cursor-pointer"
        >
          전체 정지
        </button>
      </div>

      {/* Quick Sound Presets */}
      <div className="space-y-1.5 relative z-10">
        <p className="text-[11px] font-mono font-semibold text-zinc-500 uppercase tracking-wider">
          추천 원터치 프리셋
        </p>
        <div className="grid grid-cols-3 gap-2 text-xs font-medium">
          <button
            onClick={() => applyPreset('sleep')}
            className="py-2.5 px-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-200 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <Moon className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <span className="truncate">깊은 숙면</span>
          </button>

          <button
            onClick={() => applyPreset('engine')}
            className="py-2.5 px-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-200 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span className="truncate">엔진음 차단</span>
          </button>

          <button
            onClick={() => applyPreset('rest')}
            className="py-2.5 px-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-200 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="truncate">휴식 & 독서</span>
          </button>
        </div>
      </div>

      {/* Master Volume Slider Card */}
      <div className="bg-zinc-950 rounded-xl p-3.5 border border-zinc-800/80 space-y-2 relative z-10">
        <div className="flex items-center justify-between text-xs font-medium text-zinc-200">
          <span className="flex items-center gap-1.5">
            <Volume2 className="w-4 h-4 text-sky-400" />
            <span>마스터 음량</span>
          </span>
          <span className="font-mono text-white text-xs font-semibold">{Math.round(masterVol * 100)}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={masterVol}
          onChange={(e) => handleMasterVolumeChange(parseFloat(e.target.value))}
          className="w-full accent-sky-400 bg-zinc-900 h-2 rounded-lg cursor-pointer border border-zinc-800"
        />
      </div>

      {/* Track List */}
      <div className="space-y-2.5 relative z-10">
        <p className="text-xs font-mono font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>사운드 트랙</span>
        </p>

        <div className="grid grid-cols-1 gap-2">
          {(tracks || []).map((track) => {
            const isActive = activeTrackIds.includes(track.id);
            const volume = trackVolumes[track.id] ?? track.defaultVolume;

            return (
              <div
                key={track.id}
                className={`p-3.5 rounded-xl border transition-all space-y-2.5 ${
                  isActive
                    ? 'bg-zinc-900 border-zinc-700'
                    : 'bg-zinc-950/80 border-zinc-800/80 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h4 className="text-xs font-semibold text-white truncate">{track.name}</h4>
                    <p className="text-[11px] text-zinc-400 line-clamp-1">{track.description}</p>
                  </div>

                  <button
                    onClick={() => handleToggleTrack(track.id, track.defaultVolume)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all shrink-0 cursor-pointer flex items-center gap-1.5 border ${
                      isActive
                        ? 'bg-zinc-800 text-sky-400 border-zinc-700'
                        : 'bg-zinc-900 text-zinc-400 hover:text-white border-zinc-800'
                    }`}
                  >
                    {isActive ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                    <span>{isActive ? '재생 중' : '켜기'}</span>
                  </button>
                </div>

                {isActive && (
                  <div className="flex items-center gap-2.5 pt-2 border-t border-zinc-800">
                    <VolumeX className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={volume}
                      onChange={(e) => handleTrackVolumeChange(track.id, parseFloat(e.target.value))}
                      className="w-full accent-sky-400 bg-zinc-900 h-1.5 rounded-lg cursor-pointer border border-zinc-800"
                    />
                    <Volume2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    <span className="font-mono text-[10px] text-zinc-300 w-7 text-right font-semibold shrink-0">
                      {Math.round(volume * 100)}%
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Auto Volume Correction */}
      <div className="bg-zinc-950 rounded-xl p-3.5 border border-zinc-800/80 space-y-2 relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isAutoVol ? <Mic className="w-4 h-4 text-sky-400 animate-pulse" /> : <MicOff className="w-4 h-4 text-zinc-500" />}
            <span className="text-xs font-medium text-zinc-200">기내 소음 자동 보정</span>
          </div>

          <button
            onClick={handleToggleAutoVolume}
            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer border ${
              isAutoVol
                ? 'bg-zinc-800 text-sky-400 border-zinc-700'
                : 'bg-zinc-900 text-zinc-500 border-zinc-800'
            }`}
          >
            {isAutoVol ? '측정 중' : 'OFF'}
          </button>
        </div>

        {isAutoVol && (
          <div className="space-y-1 pt-1 border-t border-zinc-800">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-zinc-400">현재 소음:</span>
              <span className="font-mono text-sky-400 font-semibold">{currentDb} dB</span>
            </div>
            <div className="w-full bg-zinc-900 h-1.5 rounded-full overflow-hidden border border-zinc-800">
              <div
                className="bg-sky-400 h-full transition-all duration-300"
                style={{ width: `${Math.min(100, (currentDb / 90) * 100)}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Sleep Timer & Smart Alarm Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 relative z-10">
        {/* Sleep Timer */}
        <div className="bg-zinc-950 rounded-xl p-3.5 space-y-2 border border-zinc-800/80">
          <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-200">
            <Clock className="w-4 h-4 text-sky-400" />
            <span>수면 타이머</span>
          </div>

          <div className="grid grid-cols-4 gap-1 text-xs">
            {[15, 30, 60, null].map((min) => {
              const isSelected = selectedTimerMin === min;
              return (
                <button
                  key={min ?? 'off'}
                  onClick={() => handleSetTimer(min)}
                  className={`py-1 rounded-md border text-xs transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-zinc-800 text-white border-zinc-700 font-semibold'
                      : 'bg-zinc-900 text-zinc-500 border-zinc-800 hover:text-zinc-300'
                  }`}
                >
                  {min ? `${min}분` : 'Off'}
                </button>
              );
            })}
          </div>

          {remainingSec !== null && remainingSec > 0 && (
            <p className="text-[11px] font-mono text-sky-400 text-center">
              남은 시간 {formatTime(remainingSec)}
            </p>
          )}
        </div>

        {/* Smart Landing Alarm */}
        <div className="bg-zinc-950 rounded-xl p-3.5 space-y-1.5 border border-zinc-800/80">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-200">
              <Bell className="w-4 h-4 text-sky-400" />
              <span>착륙 알람</span>
            </div>

            <button
              onClick={handleToggleSmartAlarm}
              className={`px-2 py-0.5 rounded text-[11px] font-medium border transition-all cursor-pointer ${
                isSmartAlarm
                  ? 'bg-zinc-800 text-sky-400 border-zinc-700'
                  : 'bg-zinc-900 text-zinc-500 border-zinc-800'
              }`}
            >
              {isSmartAlarm ? 'ON' : 'OFF'}
            </button>
          </div>

          <p className="text-[11px] text-zinc-400 leading-tight">
            착륙 전 고도 하강 신호 감지 시 볼륨을 키워 깨워드립니다.
          </p>
        </div>
      </div>
    </div>
  );
};

