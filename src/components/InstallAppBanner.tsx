import React, { useState, useEffect } from 'react';
import { Download, Smartphone, X, Check } from 'lucide-react';
import { detectDevice } from '../services/deviceSettings';

export const InstallAppBanner: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const deviceInfo = detectDevice();

  useEffect(() => {
    // Check if already running in standalone/installed mode
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone ||
      document.referrer.includes('android-app://');

    if (isStandalone) {
      setIsInstalled(true);
      return;
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    } else if (deviceInfo.isIOS) {
      alert('아이폰(iOS) 설치 방법:\n1. Safari 하단 [공유(↑)] 버튼 클릭\n2. [홈 화면에 추가]를 누르면 네이티브 앱으로 설치됩니다.');
    } else {
      alert('스마트폰 브라우저 메뉴(⋮)에서 [홈 화면에 추가] 또는 [앱 설치]를 선택하면 네이티브 스마트폰 앱으로 설치됩니다.');
    }
  };

  if (isInstalled || dismissed) return null;

  return (
    <div className="bg-[#121833] border-b border-[#2A345B] px-3.5 py-2 text-xs text-slate-200 flex items-center justify-between gap-2 shadow-sm animate-fadeIn">
      <div className="flex items-center gap-2 overflow-hidden">
        <div className="p-1.5 bg-[#8B263E] text-white rounded-lg shrink-0">
          <Smartphone className="w-4 h-4 text-amber-300" />
        </div>
        <div className="truncate">
          <p className="font-bold text-white text-[11px] sm:text-xs truncate">
            📱 스마트폰 홈 화면에 전용 앱으로 설치하기
          </p>
          <p className="text-[10px] text-slate-400 truncate">
            오프라인 기내 모드 및 독립형 앱 실행 지원
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={handleInstallClick}
          className="px-2.5 py-1 rounded bg-[#8B263E] hover:bg-[#721f32] text-white font-bold text-[11px] transition-all flex items-center gap-1 cursor-pointer active:scale-95 shadow-sm"
        >
          <Download className="w-3 h-3 text-amber-300" />
          <span>앱 설치</span>
        </button>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors cursor-pointer"
          aria-label="닫기"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
