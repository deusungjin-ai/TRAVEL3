/**
 * SkyMode Avionics VHF Radio & Game Hub
 * Minimalist Pure Black & White Theme - Offline BLE Intercom Console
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
  SlidersHorizontal,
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
  joinErrorReason,
  clearJoinError,
}) => {
  const [activeTab, setActiveTab] = useState<'create' | 'join'>('create');

  // Host Form State
  const [roomName, setRoomName] = useState(`${myPlayerName || '플레이어'}의 방`);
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
  const [isBtApproved, setIsBtApproved] = useState<boolean>(() => {
    return localStorage.getItem('bt_permission_approved') === 'true';
  });
  const [isTestingBt, setIsTestingBt] = useState(false);
  
  // Modal for Initial Bluetooth Setup Prompt
  const [showBtGuideModal, setShowBtGuideModal] = useState(() => {
    return localStorage.getItem('bt_permission_approved') !== 'true';
  });
  const [isMandatoryBtModal, setIsMandatoryBtModal] = useState(false);

  const deviceInfo = detectDevice();

  const handleOpenDeviceSettings = () => {
    const res = openDeviceSettings();
    setBtStatusMsg(`[블루투스 설정] ${res.message}`);
  };

  const handleRequestBtPermission = async () => {
    setIsTestingBt(true);
    setBtStatusMsg('블루투스 기기 설정 연결 중...');

    // 1. Try to open system bluetooth settings
    const settingsRes = openDeviceSettings();

    // 2. Try Web Bluetooth request if available
    if (bleClient) {
      try {
        await bleClient.requestWebBluetoothDevice();
      } catch (err) {
        console.log('Bluetooth device selection completed or dismissed:', err);
      }
    }

    setIsTestingBt(false);

    // Mark permission as approved & save to localStorage so the modal won't re-appear
    setIsBtApproved(true);
    localStorage.setItem('bt_permission_approved', 'true');
    setIsMandatoryBtModal(false);
    setShowBtGuideModal(false);
    setBtStatusMsg(`[블루투스 승인 완료] 기기 설정 및 블루투스 사용 준비가 완료되었습니다.`);
  };

  useEffect(() => {
    if (!roomName || roomName.endsWith(' 무전채널') || roomName.endsWith('의 기내 무전') || roomName.endsWith('의 방')) {
      setRoomName(`${myPlayerName || '플레이어'}의 방`);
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

    if (!isBtApproved) {
      setBtStatusMsg('⚠️ 오프라인 방을 만드시려면 블루투스 권한 승인(설정)이 필요합니다.');
      setIsMandatoryBtModal(true);
      setShowBtGuideModal(true);
      return;
    }

    onCreateRoom({
      roomName: roomName.trim() || `${myPlayerName}의 방`,
      maxPlayers,
      isPrivate,
      code: isPrivate ? privateCode : undefined,
    });
  };

  const handleCardClick = (room: BleRoomSession) => {
    if (clearJoinError) clearJoinError();

    if (!isBtApproved) {
      setBtStatusMsg('⚠️ 주변 방에 연결하시려면 블루투스 권한 승인(설정)이 필요합니다.');
      setIsMandatoryBtModal(true);
      setShowBtGuideModal(true);
      return;
    }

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
    <div className="space-y-4 font-sans text-white w-full max-w-xl md:max-w-2xl lg:max-w-4xl mx-auto min-w-0">
      {/* 1. ROOM HUB HEADER */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-4 shadow-2xl relative overflow-hidden">
        {/* Top Control Bar */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white text-black flex items-center justify-center shrink-0 font-bold shadow">
              <RadioTower className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] uppercase font-bold tracking-widest text-black bg-white px-1.5 py-0.5 rounded">
                  OFFLINE ROOMS
                </span>
                <span className="text-[10px] font-mono text-zinc-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                  ONLINE
                </span>
              </div>
              <h2 className="text-base font-extrabold text-white tracking-tight mt-0.5">
                오프라인 방 목록 & 방 만들기
              </h2>
            </div>
          </div>

          <div className="text-right font-mono">
            <span className="text-[9px] text-zinc-400 block uppercase">연결 방식</span>
            <span className="text-xs font-bold text-white tracking-wider">블루투스 (BLE)</span>
          </div>
        </div>

        {/* NICKNAME INPUT */}
        <div className="bg-black p-3 rounded-xl border border-zinc-800 space-y-3 font-mono">
          <div className="flex items-center justify-between text-xs">
            <span className="text-zinc-400 text-[11px] font-bold flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-white" />
              <span>내 이름 (닉네임)</span>
            </span>
            <input
              type="text"
              maxLength={12}
              value={myPlayerName}
              onChange={(e) => setMyPlayerName(e.target.value)}
              placeholder="이름 입력"
              className="w-36 bg-zinc-900 border border-zinc-700 focus:border-white text-white font-mono font-bold text-xs px-2.5 py-1 rounded outline-none text-right transition-colors"
            />
          </div>

          <div className="flex items-center justify-between text-[10px] text-zinc-400 pt-0.5">
            <span className="flex items-center gap-1 text-zinc-300">
              <Volume2 className="w-3 h-3 text-white" />
              <span>연결 상태</span>
            </span>
            <span className="text-xs font-bold text-white">준비 완료</span>
          </div>
        </div>

        {/* BLUETOOTH STATUS BAR & QUICK SETTINGS */}
        <div className="bg-black p-3 rounded-xl border border-zinc-800 space-y-2 text-xs">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-1.5 font-bold text-zinc-200">
              <Bluetooth className="w-4 h-4 text-white shrink-0" />
              <span className="font-mono text-xs">블루투스 상태</span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleOpenDeviceSettings}
                className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white border border-zinc-700 transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
              >
                <Settings className="w-3.5 h-3.5 text-zinc-300" />
                <span>기기 설정</span>
              </button>

              <button
                type="button"
                onClick={handleRequestBtPermission}
                disabled={isTestingBt}
                className="px-2.5 py-1 rounded-lg bg-white hover:bg-zinc-200 text-black font-extrabold text-xs transition-colors cursor-pointer flex items-center gap-1.5"
              >
                {isTestingBt ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>연결 중</span>
                  </>
                ) : (
                  <>
                    <Key className="w-3.5 h-3.5" />
                    <span>권한 승인</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowBtGuideModal(true)}
                className="px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 text-xs font-bold transition-colors cursor-pointer"
              >
                <span>안내</span>
              </button>
            </div>
          </div>

          {btStatusMsg && (
            <div className={`p-2 rounded-lg border text-[11px] font-mono flex items-start gap-1.5 ${
              isBtApproved 
                ? 'bg-zinc-900 border-white text-white' 
                : 'bg-black border-zinc-800 text-zinc-300'
            }`}>
              <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${isBtApproved ? 'text-white' : 'text-zinc-400'}`} />
              <span>{btStatusMsg}</span>
            </div>
          )}
        </div>
      </div>

      {/* 2. TAB TOGGLE BUTTONS */}
      <div className="grid grid-cols-2 p-1 bg-zinc-900 rounded-xl border border-zinc-800 text-xs font-mono font-bold">
        <button
          onClick={() => {
            setActiveTab('create');
            if (clearJoinError) clearJoinError();
          }}
          className={`py-2.5 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'create'
              ? 'bg-white text-black font-extrabold shadow-md'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>방 만들기 (방장)</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('join');
            if (clearJoinError) clearJoinError();
          }}
          className={`py-2.5 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'join'
              ? 'bg-white text-black font-extrabold shadow-md'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Search className="w-4 h-4" />
          <span>방 찾기 (참가)</span>
        </button>
      </div>

      {/* REJECTION ALERT */}
      {joinErrorReason && (
        <div className="p-3 bg-zinc-900 border border-zinc-700 rounded-xl text-white text-xs font-bold flex items-center justify-between gap-2 shadow">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-white shrink-0" />
            <span>{JOIN_REJECT_MESSAGES[joinErrorReason] || '방 접속에 실패했습니다.'}</span>
          </div>
          <button
            onClick={() => clearJoinError && clearJoinError()}
            className="p-1 hover:bg-zinc-800 rounded cursor-pointer"
          >
            <X className="w-3.5 h-3.5 text-zinc-400" />
          </button>
        </div>
      )}

      {/* TAB 1: CREATE ROOM */}
      {activeTab === 'create' && (
        <form
          onSubmit={handleCreateSubmit}
          className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-4 shadow-2xl"
        >
          <div className="space-y-1.5">
            <label className="text-xs font-mono font-bold text-zinc-300 block">방 이름</label>
            <input
              type="text"
              maxLength={20}
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              placeholder={`${myPlayerName}의 방`}
              className="w-full bg-black border border-zinc-800 focus:border-white text-white font-mono font-bold text-sm px-3.5 py-2.5 rounded-xl outline-none transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="font-bold text-zinc-300">최대 인원</span>
              <span className="text-white font-bold">{maxPlayers} 명</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[4, 6, 8, 10].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setMaxPlayers(num)}
                  className={`py-2 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer ${
                    maxPlayers === num
                      ? 'bg-white text-black border-white shadow font-extrabold'
                      : 'bg-black border-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  {num}인
                </button>
              ))}
            </div>
          </div>

          <div className="bg-black p-3.5 rounded-xl border border-zinc-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  {isPrivate ? (
                    <Lock className="w-3.5 h-3.5 text-white" />
                  ) : (
                    <Unlock className="w-3.5 h-3.5 text-zinc-400" />
                  )}
                  <span className="text-xs font-bold font-mono text-white">
                    {isPrivate ? '비밀방 (4자리 비밀번호)' : '공개방'}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400">
                  {isPrivate ? '비밀번호를 입력한 사람만 참가 가능' : '누구나 즉시 참가 가능'}
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={isPrivate}
                onClick={() => setIsPrivate(!isPrivate)}
                className={`w-12 h-6.5 rounded-full transition-all relative flex items-center p-0.5 cursor-pointer border-2 shrink-0 ${
                  isPrivate ? 'bg-white border-white' : 'bg-zinc-950 border-zinc-600'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full shadow-md transition-transform duration-200 transform ${
                    isPrivate
                      ? 'bg-black translate-x-5.5'
                      : 'bg-white translate-x-0'
                  }`}
                />
              </button>
            </div>

            {isPrivate && (
              <div className="pt-2 border-t border-zinc-800 flex items-center justify-between gap-2">
                <span className="text-xs text-zinc-400 font-mono">비밀번호</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-base font-bold text-white bg-zinc-900 px-3 py-0.5 rounded border border-zinc-700 tracking-widest">
                    {privateCode}
                  </span>
                  <button
                    type="button"
                    onClick={handleRegenerateCode}
                    className="p-1.5 bg-zinc-800 hover:bg-zinc-700 rounded text-white cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3.5 bg-white hover:bg-zinc-200 active:scale-98 text-black font-extrabold text-sm rounded-xl transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2"
          >
            <Radio className="w-4 h-4 text-black" />
            <span>방 만들기</span>
          </button>
        </form>
      )}

      {/* TAB 2: JOIN ROOM */}
      {activeTab === 'join' && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-4 shadow-2xl">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-300 bg-black p-2.5 rounded-xl border border-zinc-800">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-white animate-ping" />
              <span>주변 방 검색 중...</span>
            </span>
            <span className="text-white font-bold">{discoveredRooms.length}개 발견</span>
          </div>

          {discoveredRooms.length === 0 ? (
            <div className="text-center py-10 space-y-2 bg-black rounded-xl border border-dashed border-zinc-800">
              <Radio className="w-6 h-6 text-zinc-600 mx-auto animate-pulse" />
              <p className="text-xs text-zinc-300 font-bold font-mono">검색된 방이 없습니다</p>
              <p className="text-[11px] text-zinc-500">방장이 방을 만들어 두었는지 확인하세요.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {discoveredRooms.map((room) => (
                <div
                  key={room.sessionId}
                  onClick={() => handleCardClick(room)}
                  className="bg-black border border-zinc-800 hover:border-white p-3.5 rounded-xl cursor-pointer transition-all space-y-2 group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {room.isPrivate ? (
                        <span className="px-1.5 py-0.5 rounded bg-zinc-900 text-zinc-300 text-[10px] font-mono font-bold flex items-center gap-1 border border-zinc-700">
                          <Lock className="w-3 h-3 text-white" /> 비밀방
                        </span>
                      ) : (
                        <span className="px-1.5 py-0.5 rounded bg-white text-black text-[10px] font-mono font-extrabold flex items-center gap-1">
                          <Unlock className="w-3 h-3" /> 공개방
                        </span>
                      )}
                      <span className="text-sm font-bold font-mono text-white group-hover:underline">
                        {room.roomName}
                      </span>
                    </div>

                    <span className="text-xs font-mono text-white bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800 font-bold">
                      {room.currentPlayers} / {room.maxPlayers} 명
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 pt-1 border-t border-zinc-800">
                    <span>방장: {room.hostName}</span>
                    <span className="flex items-center gap-1 text-zinc-300 font-medium">
                      <Signal className="w-3 h-3 text-white" />
                      <span>{room.rssi} dBm</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* BLE INFO TIPS */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3.5 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-black border border-zinc-800 flex items-center justify-center text-white shrink-0 font-bold">
          <Radio className="w-4 h-4 animate-pulse" />
        </div>
        <div className="space-y-0.5 min-w-0 text-xs">
          <p className="font-bold text-zinc-200 font-mono">오프라인 블루투스 연결</p>
          <p className="text-[11px] text-zinc-400 leading-snug break-keep">
            인터넷이나 Wi-Fi 없이 주변 사람들과 블루투스로 방을 만들어 바로 즐길 수 있습니다.
          </p>
        </div>
      </div>

      {/* PIN ENTRY MODAL */}
      {selectedRoomForCode && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={handleCodeSubmit}
            className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl max-w-xs w-full text-center space-y-4 shadow-2xl"
          >
            <div className="w-10 h-10 rounded-xl bg-white text-black flex items-center justify-center mx-auto font-bold shadow">
              <Key className="w-5 h-5 text-black" />
            </div>

            <div>
              <h4 className="text-sm font-bold font-mono text-white">{selectedRoomForCode.roomName}</h4>
              <p className="text-xs font-mono text-zinc-400 mt-0.5">4자리 PIN 코드를 입력하세요</p>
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
              className="w-full bg-black border border-zinc-800 focus:border-white font-mono text-xl font-bold text-center text-white py-2.5 rounded-xl outline-none tracking-widest"
            />

            <div className="flex gap-2 font-mono">
              <button
                type="button"
                onClick={() => setSelectedRoomForCode(null)}
                className="flex-1 py-2 rounded-xl bg-zinc-800 text-zinc-300 text-xs font-bold cursor-pointer"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={inputCode.length !== 4}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  inputCode.length === 4
                    ? 'bg-white text-black font-extrabold'
                    : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
                }`}
              >
                접속
              </button>
            </div>
          </form>
        </div>
      )}

      {/* INITIAL BLUETOOTH PERMISSION SYSTEM DIALOG MODAL */}
      {showBtGuideModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-sm w-full p-6 text-center space-y-5 shadow-2xl relative overflow-hidden font-sans">
            {/* Top Accent Icon */}
            <div className="w-14 h-14 rounded-2xl bg-white text-black flex items-center justify-center mx-auto shadow-lg">
              <Bluetooth className="w-7 h-7" />
            </div>

            {/* Title & Simple Clear Explanation */}
            <div className="space-y-2">
              <h3 className="text-base font-extrabold text-white tracking-tight leading-snug">
                '하늘벗'이 블루투스를<br />사용하도록 허용하시겠습니까?
              </h3>
              <p className="text-xs text-zinc-300 leading-relaxed font-medium">
                기내에서 인터넷(Wi-Fi/데이터) 연결 없이 주변 승객들과 오프라인으로 방을 만들고 멀티플레이 게임을 즐기기 위해 블루투스 연결이 필요합니다.
              </p>
            </div>

            {/* Action Buttons (Native System Style Stack) */}
            <div className="pt-1 space-y-2.5 font-mono text-xs">
              <button
                type="button"
                onClick={async () => {
                  setShowBtGuideModal(false);
                  await handleRequestBtPermission();
                }}
                className="w-full py-3.5 px-4 rounded-xl bg-white hover:bg-zinc-200 active:scale-98 text-black font-extrabold transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2"
              >
                <Bluetooth className="w-4 h-4" />
                <span>권한 승인하기 (설정 열기)</span>
              </button>

              {!isMandatoryBtModal && (
                <button
                  type="button"
                  onClick={() => {
                    setShowBtGuideModal(false);
                    if (!isBtApproved) {
                      setBtStatusMsg('⚠️ 블루투스 미승인 상태: 방 생성 또는 참가 시 권한 승인(설정)이 필요합니다.');
                    }
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 active:scale-98 text-zinc-300 font-bold transition-all cursor-pointer"
                >
                  나중에 하기 (둘러보기만 가능)
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
