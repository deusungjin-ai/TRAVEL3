/**
 * SkyMode BLE Room Creation & Join Modal
 * Authentic Cockpit Avionics VHF Intercom UI
 */

import React, { useState, useEffect } from 'react';
import { PlusCircle, Search, Radio, Lock, Unlock, Users, Key, X, RefreshCw, Signal, AlertCircle, RadioTower, Volume2 } from 'lucide-react';
import { BleRoomSession, JoinRejectReason, JOIN_REJECT_MESSAGES } from '../ble/BleTypes';
import { BleClient } from '../ble/BleClient';

interface BleRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  myPlayerId: string;
  myPlayerName: string;
  bleClient: BleClient | null;
  onCreateRoom: (params: {
    roomName: string;
    maxPlayers: number;
    isPrivate: boolean;
    code?: string;
  }) => void;
  onJoinRoom: (session: BleRoomSession, inputCode?: string) => void;
  joinErrorReason?: JoinRejectReason | null;
  clearJoinError?: () => void;
}

export const BleRoomModal: React.FC<BleRoomModalProps> = ({
  isOpen,
  onClose,
  myPlayerId,
  myPlayerName,
  bleClient,
  onCreateRoom,
  onJoinRoom,
  joinErrorReason,
  clearJoinError,
}) => {
  const [activeTab, setActiveTab] = useState<'create' | 'join'>('create');

  // Host State
  const [roomName, setRoomName] = useState(`${myPlayerName} VHF 무전채널`);
  const [maxPlayers, setMaxPlayers] = useState(8);
  const [isPrivate, setIsPrivate] = useState(false);
  const [privateCode, setPrivateCode] = useState(() =>
    String(Math.floor(1000 + Math.random() * 9000))
  );

  // Client Scan State
  const [discoveredRooms, setDiscoveredRooms] = useState<BleRoomSession[]>([]);
  const [selectedRoomForCode, setSelectedRoomForCode] = useState<BleRoomSession | null>(null);
  const [inputCode, setInputCode] = useState('');
  const [isJoining, setIsJoining] = useState(false);

  // Regenerate random 4-digit code
  const handleRegenerateCode = () => {
    setPrivateCode(String(Math.floor(1000 + Math.random() * 9000)));
  };

  // Start BLE Scan when 'join' tab is active
  useEffect(() => {
    if (!isOpen || !bleClient) return;

    if (activeTab === 'join') {
      bleClient.startScanning((rooms) => {
        setDiscoveredRooms(rooms);
      });
    } else {
      bleClient.stopScanning();
    }

    return () => {
      bleClient?.stopScanning();
    };
  }, [isOpen, activeTab, bleClient]);

  if (!isOpen) return null;

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateRoom({
      roomName: roomName.trim() || `${myPlayerName} VHF 무전채널`,
      maxPlayers,
      isPrivate,
      code: isPrivate ? privateCode : undefined,
    });
    onClose();
  };

  const handleCardClick = (room: BleRoomSession) => {
    if (clearJoinError) clearJoinError();

    if (room.isPrivate) {
      setSelectedRoomForCode(room);
      setInputCode('');
    } else {
      setIsJoining(true);
      onJoinRoom(room);
    }
  };

  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoomForCode) return;
    setIsJoining(true);
    onJoinRoom(selectedRoomForCode, inputCode.trim());
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-fadeIn">
      <div className="bg-[#0D121F] border-2 border-[#242E47] rounded-2xl max-w-md w-full font-sans text-slate-100 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header Bar - Avionics VHF Intercom Style */}
        <div className="bg-[#070A12] px-4 py-3 border-b border-[#1E2942] flex items-center justify-between shrink-0 font-mono">
          <div className="flex items-center gap-2">
            <RadioTower className="w-5 h-5 text-amber-400 animate-pulse" />
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide">AVIONICS BLE INTERCOM</h3>
              <p className="text-[10px] text-emerald-400">COM1 / 121.500 MHz / SQUELCH AUTO</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-[#1C263D] rounded-lg transition-colors cursor-pointer text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation Controls */}
        <div className="p-3 bg-[#070A12]/50 border-b border-[#1E2942] grid grid-cols-2 gap-2 shrink-0 font-mono">
          <button
            onClick={() => {
              setActiveTab('create');
              if (clearJoinError) clearJoinError();
            }}
            className={`py-2.5 rounded-lg font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'create'
                ? 'bg-[#8B263E] text-white shadow-lg border border-amber-400/40'
                : 'bg-[#12192B] text-slate-400 hover:text-white border border-[#232F4A]'
            }`}
          >
            <PlusCircle className="w-4 h-4 text-amber-300" />
            <span>VHF 개설 (HOST)</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('join');
              if (clearJoinError) clearJoinError();
            }}
            className={`py-2.5 rounded-lg font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'join'
                ? 'bg-[#8B263E] text-white shadow-lg border border-amber-400/40'
                : 'bg-[#12192B] text-slate-400 hover:text-white border border-[#232F4A]'
            }`}
          >
            <Search className="w-4 h-4 text-amber-300" />
            <span>스캔 참가 (CLIENT)</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 overflow-y-auto space-y-4">
          {joinErrorReason && (
            <div className="p-3 bg-[#170E12] border border-[#8B263E]/60 rounded-lg text-rose-200 text-xs font-semibold flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-mono">
                <AlertCircle className="w-4 h-4 text-[#8B263E] shrink-0" />
                <span>{JOIN_REJECT_MESSAGES[joinErrorReason] || '무전 접속 실퍠'}</span>
              </div>
              <button
                onClick={() => clearJoinError && clearJoinError()}
                className="p-1 hover:bg-[#8B263E]/30 rounded cursor-pointer"
              >
                <X className="w-3.5 h-3.5 text-rose-300" />
              </button>
            </div>
          )}

          {activeTab === 'create' && (
            <form onSubmit={handleCreateSubmit} className="space-y-4 font-mono">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 block">무전 식별명 (CALLSIGN)</label>
                <input
                  type="text"
                  maxLength={20}
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  placeholder={`${myPlayerName} VHF 무전채널`}
                  className="w-full bg-[#070A12] border border-[#232F4A] focus:border-amber-400 text-amber-300 font-bold text-xs px-3 py-2 rounded-lg outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-300">최대 회선 수</span>
                  <span className="text-emerald-400 font-bold">{maxPlayers} 회선</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[4, 6, 8, 10].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setMaxPlayers(num)}
                      className={`py-2 rounded text-xs font-bold border transition-all cursor-pointer ${
                        maxPlayers === num
                          ? 'bg-[#1E2A47] border-amber-400 text-amber-300'
                          : 'bg-[#070A12] border-[#232F4A] text-slate-400'
                      }`}
                    >
                      {num}인
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-[#070A12] p-3 rounded-lg border border-[#232F4A] space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                      {isPrivate ? <Lock className="w-3.5 h-3.5 text-amber-400" /> : <Unlock className="w-3.5 h-3.5 text-slate-400" />}
                      <span>{isPrivate ? 'SQUAWK PIN 잠금 무전채널' : '자유 수신 공개 무전채널'}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsPrivate(!isPrivate)}
                    className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer border border-[#303E61] ${
                      isPrivate ? 'bg-[#8B263E]' : 'bg-[#151D30]'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full shadow transform transition-transform absolute top-0.5 ${
                        isPrivate ? 'bg-amber-300 translate-x-5.5' : 'bg-slate-400 translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {isPrivate && (
                  <div className="pt-2 border-t border-[#1F2B45] flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-400">SQUAWK PIN</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-amber-300 bg-[#12192B] px-2.5 py-0.5 rounded border border-amber-500/40 tracking-widest">
                        {privateCode}
                      </span>
                      <button
                        type="button"
                        onClick={handleRegenerateCode}
                        className="p-1 bg-[#1B243B] rounded text-white cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5 text-amber-300" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#8B263E] hover:bg-[#721f32] text-white font-bold text-xs rounded-lg transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2 border border-amber-400/30"
              >
                <Radio className="w-4 h-4 text-amber-300" />
                <span>VHF 무전 방송 개시</span>
              </button>
            </form>
          )}

          {activeTab === 'join' && (
            <div className="space-y-3 font-mono">
              <div className="flex items-center justify-between text-xs text-slate-300 bg-[#070A12] p-2 rounded-lg border border-[#232F4A]">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span>주변 BLE 수신 중...</span>
                </span>
                <span className="text-amber-400 font-bold">{discoveredRooms.length}개 발견</span>
              </div>

              {discoveredRooms.length === 0 ? (
                <div className="text-center py-8 space-y-2 bg-[#070A12]/60 rounded-lg border border-dashed border-[#232F4A]">
                  <Radio className="w-5 h-5 text-slate-600 mx-auto animate-pulse" />
                  <p className="text-xs text-slate-400 font-bold">감지된 무전 채널 없음</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {discoveredRooms.map((room) => (
                    <div
                      key={room.sessionId}
                      onClick={() => handleCardClick(room)}
                      className="bg-[#070A12] border border-[#232F4A] hover:border-amber-400/80 p-3 rounded-lg cursor-pointer transition-all space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white flex items-center gap-2">
                          {room.isPrivate ? <Lock className="w-3 h-3 text-amber-400" /> : <Unlock className="w-3 h-3 text-emerald-400" />}
                          {room.roomName}
                        </span>
                        <span className="text-xs text-emerald-400 bg-[#12192B] px-2 py-0.5 rounded border border-[#222E48]">
                          {room.currentPlayers} / {room.maxPlayers}
                        </span>
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>방장: {room.hostName}</span>
                        <span className="flex items-center gap-1 text-slate-300">
                          <Signal className="w-3 h-3 text-amber-400" />
                          {room.rssi} dBm
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* SQUAWK PIN MODAL */}
      {selectedRoomForCode && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={handleCodeSubmit}
            className="bg-[#0D121F] border-2 border-[#242E47] p-5 rounded-xl max-w-xs w-full text-center space-y-4 shadow-2xl font-mono"
          >
            <div className="w-10 h-10 rounded-lg bg-[#8B263E] text-white flex items-center justify-center mx-auto font-bold">
              <Key className="w-5 h-5 text-amber-300" />
            </div>

            <div>
              <h4 className="text-xs font-bold text-white">{selectedRoomForCode.roomName}</h4>
              <p className="text-[11px] text-slate-400 mt-0.5">SQUAWK 4자리 PIN 코드를 입력하세요</p>
            </div>

            <input
              type="text"
              maxLength={4}
              pattern="[0-9]*"
              inputMode="numeric"
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="0000"
              autoFocus
              className="w-full bg-[#070A12] border border-[#232F4A] focus:border-amber-400 text-xl font-bold text-center text-amber-300 py-2 rounded-lg outline-none tracking-widest"
            />

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSelectedRoomForCode(null)}
                className="flex-1 py-2 rounded bg-[#1B243B] text-slate-300 text-xs font-bold cursor-pointer"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={inputCode.length !== 4}
                className={`flex-1 py-2 rounded text-xs font-bold transition-all cursor-pointer ${
                  inputCode.length === 4
                    ? 'bg-[#8B263E] text-white'
                    : 'bg-[#1B243B] text-slate-600 cursor-not-allowed'
                }`}
              >
                접속
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

