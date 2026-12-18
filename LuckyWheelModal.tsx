import React, { useState } from 'react';
import { X, Sparkles, RotateCw, ShoppingCart, Users, Gift } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Language, UserAccount } from '../types';
import { kfcLuckyWheelHero } from '../assets/images';

interface LuckyWheelModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserAccount;
  hasPurchasedProduct?: boolean;
  onSpinWin: (amount: number, freeSpinsDelta?: number) => Promise<void> | void;
  language: Language;
  onGoToProducts?: () => void;
  onGoToTeam?: () => void;
}

interface Sector {
  label: string;
  labelRw: string;
  amount: number;
  weight: number;
  isTryAgain: boolean;
}

const SECTORS: Sector[] = [
  { label: 'Try Again', labelRw: 'Ongera', amount: 0, weight: 26, isTryAgain: true },
  { label: '500 RWF', labelRw: '500 RWF', amount: 500, weight: 16, isTryAgain: false },
  { label: 'Try Again', labelRw: 'Ongera', amount: 0, weight: 22, isTryAgain: true },
  { label: '1,000 RWF', labelRw: '1,000 RWF', amount: 1000, weight: 12, isTryAgain: false },
  { label: '200 RWF', labelRw: '200 RWF', amount: 200, weight: 16, isTryAgain: false },
  { label: '2,000 RWF', labelRw: '2,000 RWF', amount: 2000, weight: 5, isTryAgain: false },
  { label: '5,000 RWF', labelRw: '5,000 RWF', amount: 5000, weight: 2, isTryAgain: false },
  { label: '10,000 RWF', labelRw: '10,000 RWF', amount: 10000, weight: 1, isTryAgain: false },
];

const TRY_AGAIN_INDICES = SECTORS.map((s, idx) => (s.isTryAgain ? idx : -1)).filter(
  (idx) => idx >= 0
);

function pickWeightedSectorIndex(): number {
  if (TRY_AGAIN_INDICES.length === 0) return 0;
  return TRY_AGAIN_INDICES[Math.floor(Math.random() * TRY_AGAIN_INDICES.length)];
}

export const LuckyWheelModal: React.FC<LuckyWheelModalProps> = ({
  isOpen,
  onClose,
  user,
  onSpinWin,
  language,
  onGoToProducts,
  onGoToTeam,
}) => {
  const [spinning, setSpinning] = useState<boolean>(false);
  const [rotation, setRotation] = useState<number>(0);
  const [resultInfo, setResultInfo] = useState<{ amount: number; message: string } | null>(null);
  const [requirementError, setRequirementError] = useState<string | null>(null);

  if (!isOpen) return null;

  const isRw = language === 'rw';
  const availableSpins = Math.max(0, user.freeSpins || 0);

  const handleSpin = () => {
    setRequirementError(null);
    setResultInfo(null);

    if (spinning) return;

    if (availableSpins <= 0) {
      setRequirementError(
        isRw
          ? 'Nta nshuro zo gukaraga usigaranye! Gura VIP ya KFC cyangwa utumire inshuti kugira ngo ubone izindi.'
          : 'No spins left! Purchase a KFC VIP kitchen plan or invite friends to earn more spins.'
      );
      return;
    }

    setSpinning(true);

    const chosenIndex = pickWeightedSectorIndex();
    const chosenSector = SECTORS[chosenIndex];

    const sectorAngle = 360 / SECTORS.length;
    const sectorCenter = chosenIndex * sectorAngle + sectorAngle / 2;
    const targetOffset = (360 - sectorCenter) % 360;
    const extraFullRotations = 360 * 6;
    const nextRotation =
      rotation + extraFullRotations + ((targetOffset - (rotation % 360) + 360) % 360);

    setRotation(nextRotation);

    setTimeout(() => {
      setSpinning(false);
      if (chosenSector.amount > 0) {
        confetti({
          particleCount: 85,
          spread: 65,
          origin: { y: 0.6 },
          colors: ['#E4002B', '#B91C1C', '#141414', '#fecaca', '#ffffff'],
        });
        setResultInfo({
          amount: chosenSector.amount,
          message: isRw
            ? `Amahirwe masa! Watsindiye +RWF ${chosenSector.amount.toLocaleString()} yahise yongerwa kuri konti yawe!`
            : `Congratulations! You won +RWF ${chosenSector.amount.toLocaleString()}, credited directly to your balance!`,
        });
      } else {
        setResultInfo({
          amount: 0,
          message: isRw
            ? 'Ongera ugerageze ubutaha! Nta mafaranga watsindiye kuri iyi nshuro.'
            : 'Try Again! Better luck on your next spin.',
        });
      }
      void onSpinWin(chosenSector.amount, -1);
    }, 4200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141414]/70 backdrop-blur-sm animate-in fade-in duration-200 font-sans">
      <div className="w-full max-w-md bg-white border-2 border-[#E4002B] rounded-3xl overflow-hidden shadow-2xl flex flex-col items-center p-5 relative max-h-[94vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 w-10 h-10 rounded-full bg-[#fef2f2] text-[#E4002B] hover:bg-[#E4002B] hover:text-white transition-colors cursor-pointer flex items-center justify-center"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="text-center space-y-1.5 mt-1">
          <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#E4002B] to-[#B91C1C] text-white text-xs font-black uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-white" />
            <span>KFC Lucky Wheel</span>
          </div>
          <h3 className="font-black text-[#141414] text-[26px] leading-tight">
            {isRw ? 'Karaga Utsindire Ibihembo' : 'Spin & Win Real RWF'}
          </h3>
          <p className="text-[17px] font-extrabold text-[#475569]">
            {isRw
              ? `Ufite amahirwe ${availableSpins} yo gukaraga`
              : `You have ${availableSpins} available spin(s)`}
          </p>
        </div>

        {/* Clean KFC Bonus Wheel Rewards Photo Card */}
        <div className="w-full mt-3 rounded-2xl overflow-hidden border border-[#f3dcdc] bg-white shadow-2xs shrink-0">
          <div className="w-full aspect-[16/9] bg-[#fef2f2] overflow-hidden">
            <img
              src={kfcLuckyWheelHero}
              alt="KFC VIP Bonus Wheel Rewards Lounge"
              referrerPolicy="no-referrer"
              loading="eager"
              decoding="async"
              className="w-full h-full object-cover object-center"
            />
          </div>
          <div className="px-3.5 py-2.5 bg-[#fef2f2] border-t border-[#f3dcdc] flex items-center justify-between gap-2">
            <span className="text-xs font-black uppercase tracking-wider text-[#E4002B]">
              KFC BONUS LOUNGE
            </span>
            <span className="text-xs font-extrabold text-[#B91C1C]">
              {isRw ? 'Ibihembo nyabyo bya RWF' : 'Up to 10,000 RWF Rewards'}
            </span>
          </div>
        </div>

        {/* Out of spins helper */}
        {availableSpins <= 0 && (
          <div className="mt-3 p-4 rounded-2xl bg-[#fef2f2] border-2 border-[#E4002B] text-[#141414] text-sm space-y-2.5 text-center w-full">
            <div className="flex items-center justify-center gap-1.5 font-black text-[#E4002B] text-[15px]">
              <Gift className="w-4.5 h-4.5 text-[#E4002B]" />
              <span>{isRw ? 'Uko wabona andi mahirwe' : 'Earn More Spins'}</span>
            </div>
            <p className="text-[14.5px] font-bold text-[#475569] leading-relaxed">
              {isRw
                ? 'Gura VIP ya KFC cyangwa utumire inshuti wongere ubone amahirwe yo gukaraga Lucky Wheel!'
                : 'Purchase a KFC VIP plan or invite friends to unlock additional Lucky Wheel spins.'}
            </p>
            <div className="flex items-center justify-center gap-2 pt-1">
              {onGoToProducts && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onGoToProducts();
                  }}
                  className="px-4.5 py-2.5 rounded-full bg-[#E4002B] hover:bg-[#B91C1C] text-white font-black text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span>{isRw ? 'Gura VIP' : 'Buy VIP'}</span>
                </button>
              )}
              {onGoToTeam && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onGoToTeam();
                  }}
                  className="px-4.5 py-2.5 rounded-full bg-white border-2 border-[#E4002B] text-[#E4002B] hover:bg-[#fef2f2] font-black text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>{isRw ? 'Tumira Inshuti' : 'Invite Friends'}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {requirementError && (
          <div className="mt-3 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-bold text-center w-full">
            {requirementError}
          </div>
        )}

        {/* Wheel Container */}
        <div className="relative my-5 w-68 h-68 flex items-center justify-center shrink-0">
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-x-8 border-x-transparent border-t-16 border-t-[#141414] drop-shadow-md" />

          <div
            className="w-full h-full rounded-full border-4 border-[#141414] shadow-2xl overflow-hidden relative transition-transform duration-[4200ms] ease-out"
            style={{
              transform: `rotate(${rotation}deg)`,
              background:
                'conic-gradient(#E4002B 0deg 45deg, #ffffff 45deg 90deg, #141414 90deg 135deg, #fef2f2 135deg 180deg, #B91C1C 180deg 225deg, #ffffff 225deg 270deg, #E4002B 270deg 315deg, #fef2f2 315deg 360deg)',
            }}
          >
            {SECTORS.map((s, idx) => {
              const angle = idx * 45 + 22.5;
              const isDarkSlice = idx % 2 === 0;
              return (
                <div
                  key={idx}
                  className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 origin-center font-black text-xs tracking-tight uppercase whitespace-nowrap ${
                    isDarkSlice ? 'text-white' : 'text-[#141414]'
                  }`}
                  style={{
                    transform: `rotate(${angle}deg) translate(0, -90px)`,
                  }}
                >
                  {isRw ? s.labelRw : s.label}
                </div>
              );
            })}
          </div>

          <div className="absolute w-16 h-16 rounded-full bg-white border-4 border-[#E4002B] flex items-center justify-center text-[#E4002B] font-black shadow-lg z-10 text-xs tracking-widest">
            KFC
          </div>
        </div>

        {resultInfo && (
          <div
            className={`mb-4 px-4 py-3.5 rounded-2xl border-2 font-bold text-sm text-center w-full ${
              resultInfo.amount > 0
                ? 'bg-[#E4002B] border-[#E4002B] text-white'
                : 'bg-[#fef2f2] border-[#E4002B] text-[#141414]'
            }`}
          >
            <span
              className={`block mb-0.5 font-black uppercase text-base ${
                resultInfo.amount > 0 ? 'text-white' : 'text-[#E4002B]'
              }`}
            >
              {resultInfo.amount > 0
                ? `+RWF ${resultInfo.amount.toLocaleString()}`
                : isRw
                  ? 'ONGERA UGERAGEZE'
                  : 'TRY AGAIN'}
            </span>
            <span>{resultInfo.message}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleSpin}
          disabled={spinning || availableSpins <= 0}
          className={`w-full max-w-xs py-4 rounded-full font-black text-[17px] uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-all ${
            spinning || availableSpins <= 0
              ? 'bg-[#e2e8f0] text-[#64748b] cursor-not-allowed'
              : 'bg-gradient-to-r from-[#E4002B] to-[#B91C1C] hover:from-[#B91C1C] hover:to-[#991B1B] text-white active:scale-98 cursor-pointer'
          }`}
        >
          <RotateCw className={`w-5 h-5 ${spinning ? 'animate-spin' : ''}`} />
          <span>
            {spinning
              ? isRw
                ? 'Biri Gukaraga...'
                : 'Spinning...'
              : availableSpins > 0
              ? isRw
                ? `KARAGA NONAHA (${availableSpins})`
                : `SPIN NOW (${availableSpins})`
              : isRw
              ? 'NTA MAHIRWE UFITE'
              : 'NO SPINS LEFT'}
          </span>
        </button>
      </div>
    </div>
  );
};
