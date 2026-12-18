import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Wallet, Menu, Loader2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { UserAccount, Language } from '../types';
import { kfcCheckinBay } from '../assets/images';

interface CheckInModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserAccount;
  onDailyCheckIn: () => Promise<boolean>;
  language: Language;
}

const MosaicGridIcon: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className={className}>
    <rect x="1" y="1" width="3.5" height="3.5" rx="0.5" />
    <rect x="6.25" y="1" width="3.5" height="3.5" rx="0.5" opacity="0.55" />
    <rect x="11.5" y="1" width="3.5" height="3.5" rx="0.5" />
    <rect x="1" y="6.25" width="3.5" height="3.5" rx="0.5" opacity="0.7" />
    <rect x="6.25" y="6.25" width="3.5" height="3.5" rx="0.5" />
    <rect x="11.5" y="6.25" width="3.5" height="3.5" rx="0.5" opacity="0.55" />
    <rect x="1" y="11.5" width="3.5" height="3.5" rx="0.5" />
    <rect x="6.25" y="11.5" width="3.5" height="3.5" rx="0.5" opacity="0.7" />
    <rect x="11.5" y="11.5" width="3.5" height="3.5" rx="0.5" />
  </svg>
);

export const CheckInModal: React.FC<CheckInModalProps> = ({
  isOpen,
  onClose,
  user,
  onDailyCheckIn,
  language,
}) => {
  const isRw = language === 'rw';
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [justCheckedIn, setJustCheckedIn] = useState<boolean>(false);

  const weekDays = useMemo(() => {
    const now = new Date();
    // Center a 7-day rolling window around today (-4 .. +2, or current Mon..Sun)
    const dayOfWeek = now.getDay(); // 0=Sun..6=Sat
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const todayDateStr = now.toDateString();
    return Array.from({ length: 7 }, (_, idx) => {
      const d = new Date(now);
      d.setDate(now.getDate() + mondayOffset + idx);
      return {
        dayNum: d.getDate(),
        isToday: d.toDateString() === todayDateStr,
        isPast: d.getTime() < now.getTime() && d.toDateString() !== todayDateStr,
      };
    });
  }, []);

  if (!isOpen) return null;

  const todayIso = new Date().toISOString().split('T')[0];
  const isCheckedInToday = justCheckedIn || user.lastCheckInDate === todayIso;
  const checkInDays = user.checkInCount ?? (user.lastCheckInDate ? 1 : 0);
  const cumulativeBonus = user.checkInBonusTotal ?? checkInDays * 100;

  const handleCheckIn = async () => {
    if (isCheckedInToday || submitting) return;
    setSubmitting(true);
    try {
      const ok = await onDailyCheckIn();
      if (ok) {
        setJustCheckedIn(true);
        confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#E4002B', '#B91C1C', '#141414', '#FDE68A', '#ffffff'],
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-white sm:bg-[#141414]/60 sm:backdrop-blur-xs flex sm:items-center justify-center sm:p-4 animate-in fade-in">
      <div className="w-full h-full sm:h-auto sm:max-w-md sm:max-h-[94vh] bg-white sm:rounded-2xl flex flex-col overflow-hidden sm:shadow-2xl font-sans">
        {/* Clean Member Top Bar matching reference */}
        <div className="bg-white border-b border-[#f3dcdc] px-5 py-3.5 flex items-center justify-between shrink-0">
          <span className="text-[17px] font-black tracking-[0.22em] text-[#141414] uppercase select-none">
            KFC MEMBER
          </span>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              aria-label="Wallet"
              className="w-10 h-10 rounded-full border border-[#fecaca] bg-white text-[#141414] hover:border-[#E4002B] hover:text-[#E4002B] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Wallet className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Menu"
              className="flex flex-col items-center gap-0.5 cursor-pointer group"
            >
              <span className="w-10 h-10 rounded-full bg-[#E4002B] group-hover:bg-[#B91C1C] text-white flex items-center justify-center shadow-xs transition-colors">
                <Menu className="w-[18px] h-[18px]" />
              </span>
              <span className="text-[11px] font-bold tracking-[0.12em] text-[#141414] uppercase leading-none">
                MENU
              </span>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pt-4 pb-10 space-y-6 bg-white">
          {/* Bespoke KFC Check-In Lounge Hero Banner */}
          <div className="relative h-[138px] rounded-2xl overflow-hidden bg-[#141414] border border-[#f3dcdc] shadow-xs">
            <img
              src={kfcCheckinBay}
              alt="KFC Daily Check-in Rewards Lounge"
              referrerPolicy="no-referrer"
              loading="eager"
              decoding="async"
              className="w-full h-full object-cover object-center opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/15" />
            <div className="absolute top-3 left-3">
              <button
                type="button"
                onClick={onClose}
                aria-label="Back"
                className="w-9 h-9 rounded-full bg-white text-[#141414] hover:border-[#E4002B] flex items-center justify-center cursor-pointer shadow-sm"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
            <div className="absolute bottom-3 inset-x-4 flex items-end justify-between gap-2 text-white">
              <div>
                <div className="flex items-center gap-1.5 text-[#fecaca]">
                  <MosaicGridIcon className="w-3.5 h-3.5" />
                  <span className="text-[12.5px] font-black uppercase tracking-[0.16em]">
                    CHECK-IN
                  </span>
                </div>
                <h2 className="text-[27px] font-black tracking-tight leading-none mt-1">
                  {isRw ? 'Kwiyandikisha buri munsi' : 'Daily Check-in'}
                </h2>
              </div>
              <span className="text-[13px] font-mono font-bold bg-[#E4002B] px-3 py-1 rounded-full shrink-0">
                +100 RWF
              </span>
            </div>
          </div>

          {/* Cumulative Rewards Box */}
          <div className="rounded-lg border border-[#f3dcdc] bg-white px-5 py-5">
            <span className="text-[13px] font-bold tracking-[0.14em] text-slate-500 uppercase block">
              {isRw ? 'UMUBARE W’IBYIYANDIKISHIJE' : 'TOTAL CHECK-IN REWARDS'}
            </span>
            <div className="flex items-baseline gap-1.5 mt-2">
              <span className="text-[15px] font-bold text-slate-500 uppercase">RWF</span>
              <span className="text-[40px] font-black text-[#141414] tabular-nums leading-none">
                {cumulativeBonus.toLocaleString()}
              </span>
            </div>
          </div>

          {/* ACCOUNT Section */}
          <div className="space-y-3.5">
            <div className="pb-2 border-b border-[#f3dcdc] flex items-center gap-2">
              <span className="w-1.5 h-4 bg-[#E4002B] shrink-0" />
              <span className="text-[14px] font-extrabold tracking-[0.12em] text-[#141414] uppercase">
                ACCOUNT
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-[#f3dcdc] bg-white p-4 flex flex-col justify-between min-h-[108px]">
                <span className="text-[13px] font-bold tracking-[0.1em] text-slate-500 uppercase leading-snug">
                  {isRw ? 'AMAFARANGA YA KONTI' : 'ACCOUNT BALANCE'}
                </span>
                <div className="flex items-baseline gap-1 mt-3">
                  <span className="text-[13.5px] font-bold text-slate-500 uppercase">RWF</span>
                  <span className="text-[26px] font-black text-[#141414] tabular-nums leading-none">
                    {user.balance.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="rounded-lg border border-[#f3dcdc] bg-white p-4 flex flex-col justify-between min-h-[108px]">
                <span className="text-[13px] font-bold tracking-[0.1em] text-slate-500 uppercase leading-snug">
                  {isRw ? 'IMPANO YA BURI MUNSI:' : 'DAILY BONUS:'}
                </span>
                <div className="flex items-baseline gap-1 mt-3">
                  <span className="text-[13.5px] font-bold text-slate-500 uppercase">RWF</span>
                  <span className="text-[26px] font-black text-[#E4002B] tabular-nums leading-none">
                    100
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* WEEK · 7 DAYS Strip */}
          <div className="space-y-3.5">
            <div className="pb-2 border-b border-[#f3dcdc] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-4 bg-[#E4002B] shrink-0" />
                <span className="text-[14px] font-extrabold tracking-[0.12em] text-[#141414] uppercase">
                  WEEK
                </span>
              </div>
              <span className="text-[13px] font-bold tracking-[0.1em] text-slate-500 uppercase">
                7 DAYS · {checkInDays} {isRw ? 'IMINSI' : 'DAYS'}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {weekDays.map((d) => (
                <div
                  key={d.dayNum}
                  className={`h-[48px] rounded-md border flex items-center justify-center font-mono text-[16px] font-extrabold tabular-nums transition-colors ${
                    d.isToday
                      ? 'bg-[#141414] border-[#141414] text-white shadow-xs'
                      : 'bg-white border-[#f3dcdc] text-slate-500'
                  }`}
                >
                  {d.dayNum}
                </div>
              ))}
            </div>

            <button
              type="button"
              disabled={isCheckedInToday || submitting}
              onClick={handleCheckIn}
              className={`w-full h-[54px] rounded-lg font-extrabold text-[16px] tracking-[0.12em] uppercase transition-all flex items-center justify-center gap-2 ${
                isCheckedInToday
                  ? 'bg-[#94a3b8] text-white cursor-default'
                  : 'bg-[#E4002B] hover:bg-[#B91C1C] text-white shadow-sm cursor-pointer active:scale-[0.99]'
              }`}
            >
              {isCheckedInToday ? (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  <span>{isRw ? 'BYIYANDIKISHIJE' : 'CHECKED IN'}</span>
                </>
              ) : submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>{isRw ? 'BIRAKORWA...' : 'CHECKING IN...'}</span>
                </>
              ) : (
                <span>{isRw ? 'IYANDIKISHE UYU MUNSI' : 'CHECK IN (+100 RWF)'}</span>
              )}
            </button>
          </div>

          {/* AMABWIRIZA YO KWIYANDIKISHA */}
          <div className="pt-2 border-t border-[#f3dcdc] space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-4 bg-[#E4002B] shrink-0" />
              <span className="text-[14px] font-extrabold tracking-[0.12em] text-[#141414] uppercase">
                {isRw ? 'AMABWIRIZA YO KWIYANDIKISHA' : 'CHECK-IN INSTRUCTIONS'}
              </span>
            </div>

            <ol className="space-y-2.5 text-[15.5px] text-slate-600 leading-relaxed">
              {isRw ? (
                <>
                  <li>1. Wakira igihembo cya RWF 100 igihe cyose ukoze Check-in ya buri munsi.</li>
                  <li>
                    2. Amafaranga ya Check-in yiyongera kuri konti yawe ako kanya kandi ushobora
                    kuyabikuza igihe yujuje umubare fatizo wa RWF 1,000.
                  </li>
                  <li>
                    3. Check-in ya buri munsi ivugururwa saa 00:00 buri joro. Komeza ugaruke buri
                    munsi ubone ibindi bihembo!
                  </li>
                </>
              ) : (
                <>
                  <li>1. Receive a RWF 100 reward upon your daily check-in.</li>
                  <li>
                    2. Check-in bonuses are credited directly and can be withdrawn once your wallet
                    reaches the RWF 1,000 minimum withdrawal threshold.
                  </li>
                  <li>
                    3. Daily check-in refreshes at 00:00 each day. Complete consecutive check-ins for
                    ongoing rewards!
                  </li>
                </>
              )}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};
