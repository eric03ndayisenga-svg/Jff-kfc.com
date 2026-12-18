import React from 'react';
import { Gift, Sparkles, CheckCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Language } from '../types';
import { kfcWelcomeArrival } from '../assets/images';

interface WelcomeBonusModalProps {
  isOpen: boolean;
  onClaim: () => void;
  onClose?: () => void;
  language: Language;
}

export const WelcomeBonusModal: React.FC<WelcomeBonusModalProps> = ({
  isOpen,
  onClaim,
  onClose,
  language,
}) => {
  if (!isOpen) return null;

  const isRw = language === 'rw';

  const handleClaim = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#E4002B', '#B91C1C', '#141414', '#fecaca', '#ffffff'],
    });
    onClaim();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141414]/70 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-sm bg-white border-2 border-[#E4002B] rounded-3xl overflow-hidden text-center shadow-2xl relative max-h-[92vh] overflow-y-auto">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white text-[#E4002B] border-2 border-[#E4002B] hover:bg-[#E4002B] hover:text-white transition-colors cursor-pointer flex items-center justify-center shadow-md"
          >
            <span className="text-base font-black leading-none">&times;</span>
          </button>
        )}

        {/* Clean Unique KFC Welcome Photo */}
        <div className="w-full aspect-[16/9] bg-[#fef2f2] overflow-hidden border-b border-[#f3dcdc]">
          <img
            src={kfcWelcomeArrival}
            alt="KFC Welcome Feast"
            referrerPolicy="no-referrer"
            loading="eager"
            decoding="async"
            className="w-full h-full object-cover object-center"
          />
        </div>

        <div className="p-5 space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#E4002B] to-[#B91C1C] mx-auto flex items-center justify-center text-white shadow-lg">
            <Gift className="w-7 h-7" />
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-white bg-gradient-to-r from-[#E4002B] to-[#B91C1C] px-4 py-1.5 rounded-full">
              <Sparkles className="w-4 h-4" />
              <span>{isRw ? 'Impano yo Kwinjira' : 'Welcome Gift'}</span>
            </div>
            <h3 className="font-black text-[#141414] text-[28px] tracking-tight leading-tight">
              {isRw ? 'Murakaza Neza muri KFC!' : 'Welcome to KFC!'}
            </h3>
            <p className="text-[15.5px] font-bold text-[#475569] leading-relaxed">
              {isRw
                ? "Konti yawe nshya muri KFC yahawe impano ya RWF 1,750 n'amahirwe 2 yo gukaraga Lucky Wheel!"
                : 'Your new KFC account has received a RWF 1,750 registration bonus plus 2 free Lucky Wheel spins!'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#fef2f2] border-2 border-[#E4002B] flex items-center justify-around">
            <div>
              <span className="text-xs text-[#475569] uppercase font-black block">
                {isRw ? 'Impano' : 'Reg Bonus'}
              </span>
              <span className="text-[26px] font-black text-[#E4002B] font-mono">
                +1,750 RWF
              </span>
            </div>
            <div className="w-px h-10 bg-[#f3dcdc]" />
            <div>
              <span className="text-xs text-[#475569] uppercase font-black block">
                {isRw ? 'Lucky Wheel' : 'Free Spins'}
              </span>
              <span className="text-[26px] font-black text-[#141414] font-mono">
                +2 Spins
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClaim}
            className="w-full py-4 rounded-full bg-gradient-to-r from-[#E4002B] to-[#B91C1C] hover:from-[#B91C1C] hover:to-[#991B1B] text-white font-black text-[17px] uppercase tracking-wider shadow-md active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <CheckCircle className="w-5 h-5" />
            <span>{isRw ? 'BYAKIRIWE · KOMEZA' : 'CREDITED · CONTINUE'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
