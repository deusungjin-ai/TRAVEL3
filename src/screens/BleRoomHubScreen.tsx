/**
 * SkyMode Avionics VHF Radio & Game Hub
 * Authentic Cockpit Radio Transceiver & BLE Intercom Console UI
 */

import React, { useState, useEffect } from 'react';
import {
  Radio,
  Plus,
  Search,
  Lock,
  Unlock,
  Key,
  RefreshCw,
  AlertCircle,
  X,
  User,
  Signal,
  RadioTower,
  Bluetooth,
  CheckCircle2,
  Settings,
  ExternalLink,
  Smartphone,
  Laptop,
  Tablet,
  Volume2,
  Mic,
  Disc,
} from 'lucide-react';
import { BleRoomSession, JoinRejectReason, JOIN_REJECT_MESSAGES } from '../ble/BleTypes';
import { BleClient } from '../ble/BleClient';
import { openDeviceSettings, detectDevice } from '../services/deviceSettings';

interface BleRoomHubScreenProps {
  myPlayerId: string;
  myPlayerName: string;
  setMyPlayerName: (name: string) => void;
  bleClient: BleClient | null;
  onCreateRoom: (params: {
    roomName: string;
    maxPlayers: number;
    isPrivate: boolean;
    code?: string;
  }) => void;
  onJoinRoom: (session: BleRoomSession, inputCode?: string) => void;
  onQuickStartBotGame: () => void;
  joinErrorReason?: JoinRejectReason | null;
  clearJoinError?: () => void;
}

export const BleRoomHubScreen: React.FC<BleRoomHubScreenProps> = ({
  myPlayerId,
  myPlayerName,
  setMyPlayerName,
  bleClient,
  onCreateRoom,
  onJoinRoom,
  onQuickStartBotGame,
  joinErrorReason,
  clearJoinError,
}) => {
  const [activeTab, setActiveTab] = useState<'create' | 'join'>('create');

  // Host Form State
  const [roomName, setRoomName] = useState(`${myPlayerName || '기내승객'} VHF 무전채널`);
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
  const [btStatusMsg, setBtStatusMsg] = useState<string | null>(null);
  const [isBtApproved, setIsBtApproved] = useState<boolean>(false);
  const [isTestingBt, setIsTestingBt] = useState(false);
  const [showBtGuideModal, setShowBtGuideModal] = useState(false);

  const deviceInfo = detectDevice();

  const handleOpenDeviceSettings = () => {
    const res = openDeviceSettings();
    setBtStatusMsg(`[라디오 하드웨어 통신] ${res.message}`);
  };

  const handleRequestBtPermission = async () => {
    if (!bleClient) return;
    setIsTestingBt(true);
    setBtStatusMsg(null);

    const res = await bleClient.requestWebBluetoothDevice();
    setIsTestingBt(false);

    if (res.success) {
      setIsBtApproved(true);
      setBtStatusMsg(`[트랜시버 인가] BLE 주파수 수신기가 동기화되었습니다 (${res.deviceName}).`);
    } else {
      setIsBtApproved(false);
      setBtStatusMsg(res.error || '블루투스 트랜시버 수신 권한 승인이 필요합니다.');
      setShowBtGuideModal(true);
    }
  };

  useEffect(() => {
    if (!roomName || roomName.endsWith(' VHF 무전채널') || roomName.endsWith('의 기내 무전')) {
      setRoomName(`${myPlayerName || '기내승객'} VHF 무전채널`);
    }
  }, [myPlayerName]);

  const handleRegenerateCode = () => {
    setPrivateCode(String(Math.floor(1000 + Math.random() * 9000)));
  };

  useEffect(() => {
    if (!bleClient) return;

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
  }, [activeTab, bleClient]);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateRoom({
      roomName: roomName.trim() || `${myPlayerName} VHF 무전채널`,
      maxPlayers,
      isPrivate,
      code: isPrivate ? privateCode : undefined,
    });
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
    <div className="space-y-4 font-sans text-slate-100 max-w-lg mx-auto">
      {/* 1. AVIONICS RADIO TRANSCEIVER CONSOLE HEADER */}
      <div className="bg-[#0D121F] border-2 border-[#242E47] rounded-xl p-4 sm:p-5 space-y-4 shadow-2xl relative overflow-hidden">
        {/* Metal Plate Texture Lines */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/5 via-transparent to-black/40 pointer-events-none" />
        
        {/* Top Radio Control Bar */}
        <div className="flex items-center justify-between border-b border-[#1E2942] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-[#1B243B] border border-[#374567] text-amber-400 flex items-center justify-center shrink-0 shadow-inner">
              <RadioTower className="w-4 h-4 animate-pulse text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] uppercase font-bold tracking-widest text-amber-400 bg-amber-400/10 px-1.5 py-0.2 rounded border border-amber-400/30">
                  COM-1 VHF RADIO
                </span>
                <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  BLE INTERCOM
                </span>
              </div>
              <h2 className="text-sm sm:text-base font-extrabold text-white tracking-tight mt-0.5">
                항공기 기내 근거리 무전망
              </h2>
            </div>
          </div>

          <div className="text-right font-mono">
            <span className="text-[9px] text-slate-400 block uppercase">ACTIVE FREQ</span>
            <span className="text-sm font-bold text-emerald-400 tracking-wider">121.500 MHz</span>
          </div>
        </div>

        {/* LED VU METER DISPLAY & CALLSIGN BOARD */}
        <div className="bg-[#070A12] p-3 rounded-lg border border-[#1E2942] space-y-3 font-mono">
          <div className="flex items-center justify-between text-xs border-b border-[#131A2D] pb-2">
            <span className="text-slate-400 text-[11px] font-bold flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-amber-400" />
              <span>CALLSIGN (기내 호출명)</span>
            </span>
            <input
              type="text"
              maxLength={12}
              value={myPlayerName}
              onChange={(e) => setMyPlayerName(e.target.value)}
              placeholder="콜사인 입력"
              className="w-36 bg-[#0E1526] border border-[#2B3857] focus:border-amber-400 text-amber-300 font-mono font-bold text-xs px-2.5 py-1 rounded outline-none text-right transition-colors"
            />
          </div>

          {/* LED Signal Meter Graphic */}
          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5">
            <span className="flex items-center gap-1 text-emerald-400">
              <Volume2 className="w-3 h-3" />
              <span>SQUELCH AUTO</span>
            </span>
            <div className="flex items-center gap-1">
              <span className="w-2 h-3 bg-emerald-500 rounded-xs" />
              <span className="w-2 h-3 bg-emerald-500 rounded-xs" />
              <span className="w-2 h-3 bg-emerald-500 rounded-xs" />
              <span className="w-2 h-3 bg-amber-500 rounded-xs" />
              <span className="w-2 h-3 bg-red-500/30 rounded-xs" />
              <span className="text-[9px] text-slate-500 font-bold ml-1">RX 98%</span>
            </div>
          </div>
        </div>

        {/* BLUETOOTH TRANSCEIVER STATUS & CONTROLS */}
        <div className="bg-[#070A12]/80 p-3 rounded-lg border border-[#1E2942] space-y-2.5 text-xs">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-1.5 font-bold text-slate-200">
              <Bluetooth className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="font-mono text-xs">BLE TRANSCEIVER STATUS</span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleOpenDeviceSettings}
                className="px-2 py-1 rounded bg-[#1B243B] hover:bg-[#253252] text-[11px] font-bold text-amber-300 border border-amber-500/30 transition-all cursor-pointer flex items-center gap-1 shrink-0 active:scale-95"
              >
                <Settings className="w-3 h-3 text-amber-300" />
                <span>⚙️ OS 설정 바로가기</span>
              </button>

              <button
                type="button"
                onClick={handleRequestBtPermission}
                disabled={isTestingBt}
                className="px-2 py-1 rounded bg-[#8B263E] hover:bg-[#721f32] text-[11px] font-bold text-white transition-colors cursor-pointer flex items-center gap-1 shrink-0"
              >
                {isTestingBt ? (
                  <>
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    <span>동기화 중...</span>
                  </>
                ) : (
                  <>
                    <Key className="w-3 h-3 text-amber-300" />
                    <span>수신기 승인</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowBtGuideModal(true)}
                className="px-2 py-1 rounded bg-[#151D30] hover:bg-[#1E2942] text-[11px] font-bold text-slate-300 border border-[#2B3857] transition-colors cursor-pointer flex items-center gap-1 shrink-0"
              >
                <span>매뉴얼</span>
              </button>
            </div>
          </div>

          {btStatusMsg && (
            <div className={`p-2 rounded border text-[11px] font-mono flex items-start gap-1.5 ${
              isBtApproved 
                ? 'bg-emerald-950/50 border-emerald-800 text-emerald-200' 
                : 'bg-[#12192B] border-[#222E48] text-slate-300'
            }`}>
              <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${isBtApproved ? 'text-emerald-400' : 'text-amber-400'}`} />
              <span>{btStatusMsg}</span>
            </div>
          )}
        </div>
      </div>

      {/* 2. TAB TOGGLE BUTTONS - AVIONICS CONTROLLER STYLE */}
      <div className="grid grid-cols-2 p-1 bg-[#0D121F] rounded-lg border-2 border-[#242E47] text-xs font-mono font-bold">
        <button
          onClick={() => {
            setActiveTab('create');
            if (clearJoinError) clearJoinError();
          }}
          className={`py-2.5 rounded flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'create'
              ? 'bg-[#8B263E] text-white shadow-md font-bold'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Plus className="w-4 h-4 text-amber-300" />
          <span>VHF 무전 채널 개설 (HOST)</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('join');
            if (clearJoinError) clearJoinError();
          }}
          className={`py-2.5 rounded flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'join'
              ? 'bg-[#8B263E] text-white shadow-md font-bold'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Search className="w-4 h-4 text-amber-300" />
          <span>BLE 주파수 스캔 (SCAN)</span>
        </button>
      </div>

      {/* REJECTION ALERT */}
      {joinErrorReason && (
        <div className="p-3 bg-[#170E12] border border-[#8B263E]/60 rounded-lg text-rose-200 text-xs font-semibold flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-[#8B263E] shrink-0" />
            <span>{JOIN_REJECT_MESSAGES[joinErrorReason] || '무전망 접속 실패.'}</span>
          </div>
          <button
            onClick={() => clearJoinError && clearJoinError()}
            className="p-1 hover:bg-[#8B263E]/30 rounded cursor-pointer"
          >
            <X className="w-3.5 h-3.5 text-rose-300" />
          </button>
        </div>
      )}

      {/* TAB 1: CREATE ROOM (HOST) */}
      {activeTab === 'create' && (
        <form
          onSubmit={handleCreateSubmit}
          className="bg-[#0D121F] border-2 border-[#242E47] rounded-xl p-4 sm:p-5 space-y-4 shadow-2xl"
        >
          <div className="space-y-1.5">
            <label className="text-xs font-mono font-bold text-slate-300 block">무전 채널 식별명 (CHANNEL CALLSIGN)</label>
            <input
              type="text"
              maxLength={20}
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              placeholder={`${myPlayerName} VHF 무전채널`}
              className="w-full bg-[#070A12] border border-[#232F4A] focus:border-amber-400 text-amber-300 font-mono font-bold text-sm px-3.5 py-2.5 rounded-lg outline-none transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="font-bold text-slate-300">최대 회선 연결 수</span>
              <span className="text-emerald-400 font-bold">{maxPlayers} 회선</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[4, 6, 8, 10].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setMaxPlayers(num)}
                  className={`py-2 rounded text-xs font-mono font-bold border transition-all cursor-pointer ${
                    maxPlayers === num
                      ? 'bg-[#1E2A47] border-amber-400 text-amber-300 shadow'
                      : 'bg-[#070A12] border-[#232F4A] text-slate-400 hover:text-white'
                  }`}
                >
                  {num}인 회선
                </button>
              ))}
            </div>
          </div>

          <div className="bg-[#070A12] p-3.5 rounded-lg border border-[#232F4A] space-y-3">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  {isPrivate ? (
                    <Lock className="w-3.5 h-3.5 text-amber-400" />
                  ) : (
                    <Unlock className="w-3.5 h-3.5 text-slate-400" />
                  )}
                  <span className="text-xs font-bold font-mono text-white">
                    {isPrivate ? 'SQUAWK PIN 잠금 무전채널' : '자유 수신 공개 무전채널'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  {isPrivate ? '4자리 암호 코드를 입력한 승객만 통화 가능' : '주변 승객 누구나 즉시 가입 탐색'}
                </p>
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
                <span className="text-xs text-slate-400 font-mono">SQUAWK PIN CODE</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-base font-bold text-amber-300 bg-[#12192B] px-3 py-0.5 rounded border border-amber-500/40 tracking-widest">
                    {privateCode}
                  </span>
                  <button
                    type="button"
                    onClick={handleRegenerateCode}
                    className="p-1.5 bg-[#1B243B] hover:bg-[#253252] rounded text-white cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-amber-300" />
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3.5 bg-[#8B263E] hover:bg-[#721f32] active:scale-98 text-white font-extrabold text-sm rounded-lg transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2 border border-amber-400/30"
          >
            <Radio className="w-4 h-4 text-amber-300" />
            <span>VHF 무전 채널 방송 개시</span>
          </button>
        </form>
      )}

      {/* TAB 2: JOIN ROOM (CLIENT SCAN) */}
      {activeTab === 'join' && (
        <div className="bg-[#0D121F] border-2 border-[#242E47] rounded-xl p-4 sm:p-5 space-y-4 shadow-2xl">
          <div className="flex items-center justify-between text-xs font-mono text-slate-300 bg-[#070A12] p-2.5 rounded-lg border border-[#232F4A]">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>주변 BLE 무전 신호 탐색 중...</span>
            </span>
            <span className="text-amber-400 font-bold">{discoveredRooms.length}개 수신</span>
          </div>

          {discoveredRooms.length === 0 ? (
            <div className="text-center py-10 space-y-2 bg-[#070A12]/60 rounded-lg border border-dashed border-[#232F4A]">
              <Radio className="w-6 h-6 text-slate-600 mx-auto animate-pulse" />
              <p className="text-xs text-slate-300 font-bold font-mono">수신된 무전 채널이 없습니다</p>
              <p className="text-[11px] text-slate-500">방장의 기기에서 '무전 채널 방송 개시' 상태인지 확인하세요.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {discoveredRooms.map((room) => (
                <div
                  key={room.sessionId}
                  onClick={() => handleCardClick(room)}
                  className="bg-[#070A12] border border-[#232F4A] hover:border-amber-400/80 p-3.5 rounded-lg cursor-pointer transition-all space-y-2 group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {room.isPrivate ? (
                        <span className="px-1.5 py-0.5 rounded bg-[#1C253B] text-amber-300 text-[10px] font-mono font-bold flex items-center gap-1 border border-amber-500/30">
                          <Lock className="w-3 h-3 text-amber-400" /> PIN
                        </span>
                      ) : (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-950/80 text-emerald-300 text-[10px] font-mono font-bold flex items-center gap-1 border border-emerald-500/30">
                          <Unlock className="w-3 h-3 text-emerald-400" /> OPEN
                        </span>
                      )}
                      <span className="text-sm font-bold font-mono text-white group-hover:text-amber-300">
                        {room.roomName}
                      </span>
                    </div>

                    <span className="text-xs font-mono text-emerald-400 bg-[#12192B] px-2 py-0.5 rounded border border-[#222E48] font-bold">
                      {room.currentPlayers} / {room.maxPlayers} 명
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-1 border-t border-[#131B2E]">
                    <span>통신 방장: {room.hostName}</span>
                    <span className="flex items-center gap-1 text-slate-300 font-medium">
                      <Signal className="w-3 h-3 text-amber-400" />
                      <span>{room.rssi} dBm</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* BLE OFFLINE TIPS */}
      <div className="bg-[#0D121F]/80 border border-[#242E47] rounded-xl p-3.5 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-[#070A12] border border-[#232F4A] flex items-center justify-center text-amber-400 shrink-0 font-bold">
          <Radio className="w-4 h-4 text-amber-400 animate-pulse" />
        </div>
        <div className="space-y-0.5 min-w-0 text-xs">
          <p className="font-bold text-slate-200 font-mono">기내 BLE 로컬 무전 통신망</p>
          <p className="text-[11px] text-slate-400 leading-snug break-keep">
            외부 데이터/셀룰러 연결 없이 10m 이내 기기 간 저전력 블루투스로 무전 연결됩니다.
          </p>
        </div>
      </div>

      {/* PIN ENTRY MODAL */}
      {selectedRoomForCode && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={handleCodeSubmit}
            className="bg-[#0D121F] border-2 border-[#242E47] p-5 rounded-xl max-w-xs w-full text-center space-y-4 shadow-2xl"
          >
            <div className="w-10 h-10 rounded-lg bg-[#8B263E] text-white flex items-center justify-center mx-auto font-bold shadow-md">
              <Key className="w-5 h-5 text-amber-300" />
            </div>

            <div>
              <h4 className="text-sm font-bold font-mono text-white">{selectedRoomForCode.roomName}</h4>
              <p className="text-xs font-mono text-slate-400 mt-0.5">SQUAWK 4자리 PIN 코드를 입력하세요</p>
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
              className="w-full bg-[#070A12] border border-[#232F4A] focus:border-amber-400 font-mono text-xl font-bold text-center text-amber-300 py-2.5 rounded-lg outline-none tracking-widest"
            />

            <div className="flex gap-2 font-mono">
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
                    ? 'bg-[#8B263E] text-white font-extrabold'
                    : 'bg-[#1B243B] text-slate-600 cursor-not-allowed'
                }`}
              >
                접속
              </button>
            </div>
          </form>
        </div>
      )}

      {/* BLUETOOTH PERMISSION & OS SETTINGS MODAL */}
      {showBtGuideModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-fadeIn">
          <div className="relative w-full max-w-md max-h-[88vh] my-auto flex flex-col bg-[#FDFCF7] rounded-xl border-2 border-[#DCD5C5] text-zinc-800 shadow-2xl overflow-hidden font-sans">
            <div className="px-4 py-3 bg-[#EFECE3] border-b-2 border-[#DCD5C5] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-[#8B263E]" />
                <h3 className="font-bold text-sm text-zinc-900">블루투스 기내 트랜시버 모듈 매뉴얼</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowBtGuideModal(false)}
                className="w-7 h-7 rounded bg-white hover:bg-zinc-100 text-zinc-700 flex items-center justify-center transition-colors cursor-pointer border border-[#DCD5C5]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs text-zinc-800 bg-[#FDFCF7]">
              <div className="p-2.5 rounded-lg bg-zinc-900 text-white flex items-center justify-between font-mono">
                <div className="flex items-center gap-2">
                  {deviceInfo.isMobile ? (
                    <Smartphone className="w-4 h-4 text-amber-400" />
                  ) : deviceInfo.isMac || deviceInfo.isWindows ? (
                    <Laptop className="w-4 h-4 text-sky-400" />
                  ) : (
                    <Tablet className="w-4 h-4 text-emerald-400" />
                  )}
                  <span className="font-bold text-xs">
                    {deviceInfo.isAndroid && '📱 안드로이드 스마트폰'}
                    {deviceInfo.isIOS && '🍎 아이폰 / 아이패드 (iOS)'}
                    {deviceInfo.isWindows && '💻 Windows 컴퓨터'}
                    {deviceInfo.isMac && '🍏 macOS 워크스테이션'}
                    {!deviceInfo.isAndroid && !deviceInfo.isIOS && !deviceInfo.isWindows && !deviceInfo.isMac && '🌐 웹 단말기'}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-white border border-[#DCD5C5] shadow-sm space-y-2">
                <p className="font-bold text-xs text-zinc-900 flex items-center gap-1.5">
                  <ExternalLink className="w-4 h-4 text-[#8B263E]" />
                  <span>스마트폰 시스템 설정 앱 이동</span>
                </p>
                <p className="text-[11px] text-zinc-600 leading-relaxed">
                  스마트폰 OS 시스템 설정 앱 페이지로 직접 이동하여 블루투스를 켜고 근처 기기 권한을 허용합니다.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 font-mono">
                  <button
                    type="button"
                    onClick={handleOpenDeviceSettings}
                    className="py-2.5 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-amber-300 font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <Settings className="w-3.5 h-3.5 text-amber-300" />
                    <span>⚙️ 기기 설정 앱으로 이동</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleRequestBtPermission}
                    disabled={isTestingBt}
                    className="py-2.5 px-3 rounded-lg bg-[#8B263E] hover:bg-[#721f32] text-white font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <Bluetooth className="w-3.5 h-3.5 text-amber-300" />
                    <span>인브라우저 승인</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                <span className="font-bold text-xs text-zinc-900 block">
                  운영체제별 가이드
                </span>

                <div className={`p-3 rounded-lg bg-white border space-y-1 ${deviceInfo.isAndroid ? 'border-emerald-500 ring-1 ring-emerald-500/20' : 'border-[#DCD5C5]'}`}>
                  <div className="flex items-center gap-1.5 font-bold text-xs text-zinc-900">
                    <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded text-[10px] font-mono">Android</span>
                    <span>안드로이드 (Galaxy / Pixel)</span>
                  </div>
                  <ol className="list-decimal pl-4 space-y-1 text-[11px] text-zinc-600 leading-relaxed pt-1">
                    <li>상단 <strong>[⚙️ 기기 설정 앱으로 이동]</strong> 버튼 클릭</li>
                    <li><strong>[설정] ➔ [애플리케이션] ➔ [SkyMode]</strong> 선택</li>
                    <li><strong>[권한]</strong> ➔ <strong>[근처 기기]</strong> 및 <strong>[블루투스]</strong> 허용</li>
                  </ol>
                </div>

                <div className={`p-3 rounded-lg bg-white border space-y-1 ${deviceInfo.isIOS ? 'border-sky-500 ring-1 ring-sky-500/20' : 'border-[#DCD5C5]'}`}>
                  <div className="flex items-center gap-1.5 font-bold text-xs text-zinc-900">
                    <span className="px-1.5 py-0.5 bg-sky-100 text-sky-800 rounded text-[10px] font-mono">iOS</span>
                    <span>아이폰 / 아이패드</span>
                  </div>
                  <ol className="list-decimal pl-4 space-y-1 text-[11px] text-zinc-600 leading-relaxed pt-1">
                    <li>아이폰 <strong>[설정]</strong> 앱 실행</li>
                    <li><strong>[개인정보 보호 및 보안] ➔ [블루투스]</strong> ➔ SkyMode 토글 <strong>ON</strong></li>
                  </ol>
                </div>
              </div>
            </div>

            <div className="p-3 bg-[#EFECE3] border-t-2 border-[#DCD5C5] shrink-0">
              <button
                type="button"
                onClick={() => setShowBtGuideModal(false)}
                className="w-full py-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs transition-colors cursor-pointer"
              >
                매뉴얼 확인 완료
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

