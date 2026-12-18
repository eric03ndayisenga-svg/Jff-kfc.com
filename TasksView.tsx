import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Clock,
  Lock,
  ArrowRight,
  Zap,
  Users,
} from 'lucide-react';
import { UserAccount, InvestmentRecord, TeamMemberSummary, Language } from '../types';
import {
  kfcVip1Zinger,
  kfcVip2HotWings,
  kfcVip3BucketFeast,
  kfcVip4DeliveryFleet,
  kfcVip5OrderKiosk,
  kfcVip6PartyBucket,
  kfcVip7DriveThru,
  kfcVip8UrbanLounge,
  kfcVip9RegionalKitchen,
  kfcVip10Flagship,
  kfcKitchenAuto,
} from '../assets/images';
import { MemberTopBar } from './MemberTopBar';
import { TabType } from './Navigation';

const DAY_MS = 24 * 60 * 60 * 1000;

interface TasksViewProps {
  user: UserAccount;
  activeInvestments: InvestmentRecord[];
  teamMembers?: TeamMemberSummary[];
  onClaimInviteMilestone?: (target: number, reward: number) => Promise<boolean>;
  onNavigateToProducts: () => void;
  onBack?: () => void;
  onOpenDeposit?: () => void;
  onOpenWithdraw?: () => void;
  onOpenAbout?: () => void;
  onOpenSupport?: () => void;
  onToggleLanguage?: () => void;
  onNavigate?: (tab: TabType) => void;
  onOpenAdmin?: () => void;
  onOpenDownloadApp?: () => void;
  onLogout?: () => void;
  language: Language;
}

export const TasksView: React.FC<TasksViewProps> = ({
  user,
  activeInvestments,
  teamMembers = [],
  onNavigateToProducts,
  onBack,
  onOpenDeposit,
  onOpenWithdraw,
  onOpenAbout,
  onOpenSupport,
  onToggleLanguage,
  onNavigate,
  onOpenAdmin,
  onOpenDownloadApp,
  onLogout,
  language,
}) => {
  const isRw = language === 'rw';
  const [subTab, setSubTab] = useState<'daily' | 'invite'>('daily');
  const [now, setNow] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const getCycleAnchorMs = (inv: InvestmentRecord) => {
    if (inv.lastClaimAt && inv.lastClaimAt > 0) return inv.lastClaimAt;
    if (inv.purchasedAt && inv.purchasedAt > 0) return inv.purchasedAt;
    const match = /^inv-(\d{10,15})/.exec(inv.id || '');
    if (match) {
      const ts = Number(match[1]);
      if (Number.isFinite(ts) && ts > 0) return ts;
    }
    return now;
  };

  const getRemainingCooldownMs = (inv: InvestmentRecord) => {
    const anchor = getCycleAnchorMs(inv);
    const elapsed = now - anchor;
    return Math.max(0, DAY_MS - elapsed);
  };

  const formatDuration = (ms: number) => {
    const totalSec = Math.ceil(ms / 1000);
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const activeOnly = activeInvestments.filter((inv) => inv.status === 'active');
  const completedOnly = activeInvestments.filter((inv) => inv.status === 'completed');

  const directMembersCount = teamMembers.filter((m) => m.level === 1).length;
  const activeReferralCount = teamMembers.filter(
    (m) => m.level === 1 && (m.hasDeposited || m.totalInvested > 0)
  ).length;
  const l1Rewards = user.teamCommissionLevel1 ?? 0;
  const l2Rewards = user.teamCommissionLevel2 ?? 0;
  const l3Rewards = user.teamCommissionLevel3 ?? 0;
  const levelSum = l1Rewards + l2Rewards + l3Rewards;
  const earnedTeamCommission = levelSum > 0 ? levelSum : (user.teamCommission || 0);

  const getVipImage = (vipLevel: number) => {
    switch (vipLevel) {
      case 1:
        return kfcVip1Zinger;
      case 2:
        return kfcVip2HotWings;
      case 3:
        return kfcVip3BucketFeast;
      case 4:
        return kfcVip4DeliveryFleet;
      case 5:
        return kfcVip5OrderKiosk;
      case 6:
        return kfcVip6PartyBucket;
      case 7:
        return kfcVip7DriveThru;
      case 8:
        return kfcVip8UrbanLounge;
      case 9:
        return kfcVip9RegionalKitchen;
      case 10:
      default:
        return kfcVip10Flagship;
    }
  };

  return (
    <div className="min-h-screen bg-[#faf7f5] pb-28 max-w-md md:max-w-4xl mx-auto animate-in fade-in duration-150">
      <MemberTopBar
        language={language}
        isAdmin={Boolean(user.isAdmin || user.phone === '0798751223')}
        onCardAction={onOpenDeposit}
        onNavigate={onNavigate}
        onOpenDeposit={onOpenDeposit}
        onOpenWithdraw={onOpenWithdraw}
        onOpenAbout={onOpenAbout}
        onOpenSupport={onOpenSupport}
        onToggleLanguage={onToggleLanguage}
        onOpenAdmin={onOpenAdmin}
        onOpenDownloadApp={onOpenDownloadApp}
        onLogout={onLogout}
      />

      {/* Clean Header Row + Kitchen Showcase Banner */}
      <div className="px-4 pt-3.5">
        <div className="relative h-[136px] rounded-3xl overflow-hidden bg-[#141414] border border-[#f3dcdc] shadow-xs">
          <img
            src={kfcKitchenAuto}
            alt="KFC Automated Culinary Kitchen"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/20" />
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Back"
              className="absolute top-3 left-3 w-9 h-9 rounded-full bg-white text-[#141414] hover:text-[#E4002B] flex items-center justify-center cursor-pointer shadow-sm"
            >
              <ArrowLeft className="w-4.5 h-4.5 stroke-[2.2]" />
            </button>
          )}
          <div className="absolute bottom-3.5 inset-x-4 flex items-end justify-between gap-2 text-white">
            <div>
              <span className="text-[12.5px] font-black uppercase tracking-[0.16em] text-[#FDE68A] block">
                {isRw ? 'KFC 24H AUTO KITCHEN' : 'KFC 24H AUTOMATED YIELD'}
              </span>
              <h1 className="font-display text-[30px] font-black tracking-tight leading-none mt-0.5">
                {isRw ? 'Igikoni Cyanjye' : 'My Kitchen'}
              </h1>
            </div>
            <span className="font-mono text-sm font-black bg-white/15 px-3 py-1.5 rounded-full">
              {activeOnly.length} {isRw ? 'bikora' : 'active'}
            </span>
          </div>
        </div>
      </div>

      {/* Sub-Tab Switcher */}
      <div className="px-4 pt-3.5">
        <div className="bg-white border border-[#f3dcdc] rounded-2xl p-1 grid grid-cols-2 gap-1">
          <button
            type="button"
            onClick={() => setSubTab('daily')}
            className={`min-h-[48px] py-2 px-3 rounded-xl text-[16.5px] font-black transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
              subTab === 'daily'
                ? 'bg-[#E4002B] text-white'
                : 'text-[#334155] hover:bg-[#fef2f2]'
            }`}
          >
            <span>{isRw ? 'Inyungu (24h)' : `VIP Auto (${activeOnly.length})`}</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('invite')}
            className={`min-h-[48px] py-2 px-3 rounded-xl text-[16.5px] font-black transition-colors cursor-pointer ${
              subTab === 'invite'
                ? 'bg-[#141414] text-white'
                : 'text-[#334155] hover:bg-[#fef2f2]'
            }`}
          >
            {isRw ? 'Komisiyo 29% · 1% · 1%' : 'Referral Rates'}
          </button>
        </div>
      </div>

      {/* Referral Cashback Rates */}
      {subTab === 'invite' && (
        <div className="px-4 pt-4 space-y-4">
          <div className="bg-white rounded-3xl border border-[#f3dcdc] p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-[21px] font-black text-[#141414] leading-snug">
                  {isRw
                    ? 'Komisiyo: 29% · 1% · 1%'
                    : '29% Lv1 · 1% Lv2 · 1% Lv3'}
                </h2>
                <p className="text-sm font-semibold text-[#52525b] mt-0.5">
                  {isRw
                    ? 'Yishyurwa gusa igihe uwo watumiye aguze VIP.'
                    : 'Credits automatically when invited members purchase a VIP unit.'}
                </p>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-[#fef2f2] border border-[#fecaca] flex items-center justify-center shrink-0">
                <Users className="w-5 h-5 text-[#E4002B]" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#faf7f5] border border-[#f3dcdc] p-4">
                <span className="text-[13px] font-bold text-[#475569] block">
                  {isRw ? 'Abatumirwa (Lv1)' : 'Direct Invites'}
                </span>
                <span className="font-mono text-[24px] font-black text-[#141414] block mt-1 tabular-nums">
                  {directMembersCount}
                </span>
                <span className="text-xs font-bold text-[#B91C1C] block mt-0.5">
                  {activeReferralCount} {isRw ? 'baguze VIP' : 'active VIP'}
                </span>
              </div>

              <div className="rounded-2xl bg-[#fef2f2] border border-[#fecaca] p-4">
                <span className="text-[13px] font-bold text-[#475569] block">
                  {isRw ? 'Komisiyo winjije' : 'Earned Commission'}
                </span>
                <span className="font-mono text-[22px] font-black text-[#E4002B] block mt-1 tabular-nums">
                  RWF {earnedTeamCommission.toLocaleString()}
                </span>
                <span className="text-xs font-bold text-[#B91C1C] block mt-0.5">
                  {isRw ? 'Kuri VIP baguze' : 'From VIP orders'}
                </span>
              </div>
            </div>

            <div className="divide-y divide-[#f3dcdc] text-[16px] font-bold text-[#334155]">
              <div className="flex items-center justify-between py-2.5">
                <span className="font-black text-[#141414]">Level 1 (Direct)</span>
                <span className="font-mono text-[20px] font-black text-[#E4002B]">29%</span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="font-black text-[#141414]">Level 2</span>
                <span className="font-mono text-[20px] font-black text-[#B91C1C]">1%</span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="font-black text-[#141414]">Level 3</span>
                <span className="font-mono text-[20px] font-black text-[#141414]">1%</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate?.('team')}
              className="min-h-[50px] w-full py-3 rounded-full bg-[#E4002B] hover:bg-[#B91C1C] text-white font-display font-black text-[16px] flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <span>{isRw ? 'Jya ku Itsinda & Kode yawe' : 'Go to Team & Invite Link'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* VIP Automatic 24h Dividend Section */}
      {subTab === 'daily' && (
        <div className="px-4 pt-3.5 space-y-4">
          <div className="bg-gradient-to-r from-[#141414] via-[#B91C1C] to-[#E4002B] text-white rounded-2xl p-4 flex items-center gap-3">
            <Zap className="w-5.5 h-5.5 text-white shrink-0" />
            <p className="text-[16px] font-bold text-white leading-snug">
              {isRw
                ? 'Inyungu ya buri munsi yikora buri masaha 24 ikijya kuri konti yawe.'
                : 'Daily VIP returns credit automatically to your balance every 24 hours.'}
            </p>
          </div>

          {activeOnly.length === 0 && completedOnly.length === 0 ? (
            <div className="bg-white border border-[#f3dcdc] rounded-3xl p-6 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#fef2f2] border border-[#fecaca] text-[#E4002B] mx-auto flex items-center justify-center">
                <Lock className="w-6 h-6 stroke-[2.2]" />
              </div>
              <h3 className="font-display font-black text-[#141414] text-[24px]">
                {isRw ? 'Nta gikoresho cya KFC uragura' : 'No Active KFC Kitchen Unit'}
              </h3>
              <p className="text-[17px] font-semibold text-[#475569] max-w-md mx-auto leading-relaxed">
                {isRw
                  ? 'Gura VIP1 KFC Zinger Burger & Fries Combo (RWF 3,500 -> +500 RWF/munsi · iminsi 365) utangire kwinjiza buri masaha 24.'
                  : 'Purchase VIP1 KFC Zinger Burger & Fries Combo (RWF 3,500 -> +500 RWF/day · 365 days) or higher to receive automatic daily returns.'}
              </p>
              <button
                type="button"
                onClick={onNavigateToProducts}
                className="min-h-[52px] px-7 py-3 rounded-full bg-[#E4002B] hover:bg-[#B91C1C] text-white font-display font-black text-[17.5px] inline-flex items-center gap-2 cursor-pointer"
              >
                <span>{isRw ? 'Reba Ibicuruzwa bya KFC' : 'Browse KFC VIP Menu'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeOnly.map((inv) => {
                  const remainingMs = getRemainingCooldownMs(inv);
                  const daysCompleted = Math.max(0, inv.cycleDays - inv.daysRemaining);

                  return (
                    <div
                      key={inv.id}
                      className="bg-white rounded-3xl border border-[#f3dcdc] p-4.5 space-y-3.5"
                    >
                      <div className="flex items-center gap-4">
                        <img
                          src={getVipImage(inv.vipLevel)}
                          alt={inv.productName}
                          referrerPolicy="no-referrer"
                          className="w-24 h-20 rounded-2xl border border-[#f3dcdc] shrink-0 bg-[#faf7f5] object-cover"
                        />
                        <div className="flex-1 min-w-0">
                          <span className="text-[14px] font-black uppercase tracking-wider text-[#B91C1C] block">
                            VIP{inv.vipLevel} · {daysCompleted}/{inv.cycleDays}{' '}
                            {isRw ? 'iminsi' : 'days'}
                          </span>
                          <h4 className="font-display font-black text-[20px] text-[#141414] line-clamp-2 mt-0.5 leading-snug">
                            {inv.productName}
                          </h4>
                          <span className="font-mono font-black text-[#E4002B] text-[22px] block mt-1 tabular-nums">
                            +RWF {inv.dailyIncome.toLocaleString()} / 24h
                          </span>
                          <span className="text-[15.5px] font-bold text-[#475569] block mt-0.5 tabular-nums font-mono">
                            {isRw ? 'Byinjijwe:' : 'Earned:'} RWF {(inv.totalIncomeEarned || 0).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#f3dcdc] flex items-center justify-between gap-2">
                        <span className="text-[16.5px] text-[#B91C1C] font-extrabold flex items-center gap-1.5 tabular-nums font-mono">
                          <Clock className="w-4.5 h-4.5 text-[#E4002B] shrink-0" />
                          <span>
                            {remainingMs > 0
                              ? isRw
                                ? `Ubutaha: ${formatDuration(remainingMs)}`
                                : `Next auto: ${formatDuration(remainingMs)}`
                              : isRw
                                ? 'Iri koherezwa...'
                                : 'Auto-crediting...'}
                          </span>
                        </span>

                        <span className="text-sm font-black text-[#16a34a] uppercase tracking-wider shrink-0">
                          {isRw ? 'Byikora 24h' : 'Auto 24h'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {completedOnly.map((inv) => (
                <div
                  key={inv.id}
                  className="bg-white rounded-2xl border border-[#f3dcdc] p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="text-[12.5px] font-extrabold text-[#B91C1C] block">
                      VIP{inv.vipLevel} · {inv.cycleDays}/{inv.cycleDays} {isRw ? 'iminsi' : 'days'}
                    </span>
                    <h4 className="font-display font-black text-[17px] text-[#141414] truncate">
                      {inv.productName}
                    </h4>
                    <span className="text-[15.5px] font-mono font-black text-[#E4002B] block mt-0.5 tabular-nums">
                      +RWF {(inv.totalIncomeEarned || 0).toLocaleString()}
                    </span>
                  </div>
                  <span className="text-xs font-black text-[#64748b] uppercase tracking-wider shrink-0">
                    {isRw ? 'Byarangiye' : 'Completed'}
                  </span>
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
};
