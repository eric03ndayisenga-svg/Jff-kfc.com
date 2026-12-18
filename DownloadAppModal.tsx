import React, { useState } from 'react';
import { Download, CheckCircle2, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../utils/usePWAInstall';
import { kfcDownloadAppHero } from '../assets/images';

interface DownloadAppModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DownloadAppModal: React.FC<DownloadAppModalProps> = ({ isOpen, onClose }) => {
  const { isInstallable, isInstalled, isIOS, install, downloadAppLauncher } = usePWAInstall();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleInstallNow = async () => {
    setStatusMessage(null);
    if (isInstallable) {
      const ok = await install();
      if (ok) {
        setStatusMessage('KFC App installed on your home screen!');
        return;
      }
    }
    downloadAppLauncher();
    setStatusMessage(
      isIOS
        ? 'Launcher saved! On iPhone/iPad, also tap Safari Share -> "Add to Home Screen".'
        : 'KFC-App.html downloaded! Tap your browser menu (⋮) -> "Add to Home screen" or "Install App" anytime.'
    );
  };

  const handleDownloadShortcut = () => {
    downloadAppLauncher();
    setStatusMessage('KFC-App.html downloaded! Open it anytime or add to your home screen.');
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#141414]/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in font-sans">
      <div className="w-full max-w-md bg-white border-t-2 sm:border-2 border-[#E4002B] rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#f3dcdc] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#E4002B] to-[#141414] text-white flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-black text-[22px] text-[#141414] leading-tight">
                Download KFC App
              </h3>
              <span className="text-xs font-black text-[#E4002B] uppercase tracking-wider">
                Android · iOS · Desktop
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-10 h-10 rounded-full bg-[#fef2f2] border border-[#fecaca] flex items-center justify-center text-[#E4002B] hover:bg-[#fee2e2] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="rounded-2xl overflow-hidden border border-[#f3dcdc] bg-white shadow-2xs">
          <div className="w-full aspect-[16/9] bg-[#fef2f2] overflow-hidden">
            <img
              src={kfcDownloadAppHero}
              alt="KFC Mobile Restaurant App"
              referrerPolicy="no-referrer"
              loading="eager"
              decoding="async"
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>

        {isInstalled && (
          <div className="p-3.5 rounded-2xl bg-[#fef2f2] border-2 border-[#E4002B] flex items-center gap-2.5 text-[#B91C1C] text-base font-black">
            <CheckCircle2 className="w-5 h-5 shrink-0 text-[#E4002B]" />
            <span>KFC App is already installed on your device!</span>
          </div>
        )}

        {statusMessage && (
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#E4002B] to-[#141414] text-white text-sm font-bold leading-snug">
            {statusMessage}
          </div>
        )}

        <div className="space-y-3">
          <button
            type="button"
            onClick={() => void handleInstallNow()}
            className="w-full py-4 px-5 rounded-full bg-[#E4002B] hover:bg-[#B91C1C] text-white font-black text-[18px] flex items-center justify-center gap-2.5 shadow-md active:scale-[0.99] transition-all cursor-pointer"
          >
            <Download className="w-5 h-5" />
            <span>{isInstallable ? 'Install KFC App Now' : 'Download KFC App'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadShortcut}
            className="w-full py-3.5 px-5 rounded-full bg-[#fef2f2] hover:bg-[#fee2e2] border-2 border-[#E4002B] text-[#B91C1C] font-black text-base flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Save Quick Launcher (KFC-App.html)</span>
          </button>
        </div>

        <div className="rounded-2xl bg-[#faf7f5] border border-[#f3dcdc] p-4 space-y-2 text-[15px] font-bold text-[#141414]">
          <p className="text-sm font-black uppercase tracking-wider text-[#B91C1C]">
            Quick Phone Install Guide:
          </p>
          <p className="leading-snug">
            1. Android Chrome: Tap Menu (<span className="font-black">⋮</span>) then tap{' '}
            <span className="underline text-[#E4002B]">Install App</span> or{' '}
            <span className="underline text-[#E4002B]">Add to Home screen</span>.
          </p>
          <p className="leading-snug">
            2. iPhone Safari: Tap <span className="font-black">Share</span> then tap{' '}
            <span className="underline text-[#E4002B]">Add to Home Screen</span>.
          </p>
        </div>
      </div>
    </div>
  );
};
