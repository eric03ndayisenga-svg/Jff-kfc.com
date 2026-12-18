import React, { useState } from 'react';
import { ChevronRight, Check, Users } from 'lucide-react';
import { UserAccount, TeamMemberSummary, Language } from '../types';
import { buildInviteUrl } from '../utils/inviteLink';
import { MemberTopBar } from './MemberTopBar';
import { TabType } from './Navigation';
import { kfcTeamPartners } from '../assets/images';

interface TeamViewProps {
  user: UserAccount;
  teamMembers?: TeamMemberSummary[];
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

export const TeamView: React.FC<TeamViewProps> = ({
  user,
  teamMembers = [],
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
  const [copiedType, setCopiedType] = useState<'code' | 'link' | null>(null);
  const [showMembers, setShowMembers] = useState<boolean>(false);

  const displayReferralCode = (user.referralCode || 'KFC').trim().toUpperCase();
  const inviteLink = buildInviteUrl(displayReferralCode);

  const level1Members = teamMembers.filter((m) => m.level === 1);
  const level2Members = teamMembers.filter((m) => m.level === 2);
  const level3Members = teamMembers.filter((m) => m.level === 3);

  const l1Count = level1Members.length;
  const l2Count = level2Members.length;
  const l3Count = level3Members.length;
  const totalUsers = teamMembers.length;

  const l1Rewards = user.teamCommissionLevel1 ?? 0;
  const l2Rewards = user.teamCommissionLevel2 ?? 0;
  const l3Rewards = user.teamCommissionLevel3 ?? 0;
  const levelSum = l1Rewards + l2Rewards + l3Rewards;
  const totalRewards = levelSum > 0 ? levelSum : (user.teamCommission || 0);

  const copyText = (text: string, kind: 'code' | 'link') => {
    try {
      if (navigator.clipboard?.writeText) {
        void navigator.clipboard.writeText(text);
      }
    } catch {
      // ignore clipboard errors
    }
    setCopiedType(kind);
    setTimeout(() => setCopiedType(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#faf7f5] pb-28 max-w-md md:max-w-4xl mx-auto">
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

      <div className="px-4 pt-4 space-y-4">
        <h1 className="font-display text-[33px] font-black tracking-tight text-[#141414] leading-tight">
          {isRw ? 'Itsinda' : 'Team & Invite'}
        </h1>

        {/* Main Team Summary Card */}
        <div className="relative rounded-3xl overflow-hidden shadow-md bg-[#141414] p-5 text-white">
          <img
            src={kfcTeamPartners}
            alt="KFC Executive Partner Lounge"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#141414]/90 via-[#991B1B]/80 to-[#E4002B]/85" />
          <div className="relative z-10 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setShowMembers((v) => !v)}
              className="text-left cursor-pointer group"
            >
              <span className="font-mono text-[28px] font-black block leading-none tabular-nums text-white">
                RWF {totalRewards.toLocaleString()}
              </span>
              <span className="text-[16.5px] font-extrabold text-white/95 flex items-center gap-0.5 mt-2 group-hover:underline">
                <span>{isRw ? 'Ibihembo byose' : 'Total rewards'}</span>
                <ChevronRight className="w-4.5 h-4.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowMembers((v) => !v)}
              className="text-left pl-4 cursor-pointer group border-l border-white/30"
            >
              <span className="font-mono text-[28px] font-black block leading-none tabular-nums text-white">
                {totalUsers}
              </span>
              <span className="text-[16.5px] font-extrabold text-white/95 flex items-center gap-0.5 mt-2 group-hover:underline">
                <span>{isRw ? 'Abantu bose' : 'Total users'}</span>
                <ChevronRight className="w-4.5 h-4.5" />
              </span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3.5 items-end pt-4 border-t border-white/25">
            <div className="text-center">
              <span className="text-[15.5px] font-extrabold text-white/95 block">
                {isRw ? 'Kode yo Gutumira' : 'Invite Code'}
              </span>
              <span className="font-mono text-[24px] sm:text-[26px] font-black text-white tracking-wider block mt-1 mb-3">
                {displayReferralCode}
              </span>
              <button
                type="button"
                onClick={() => copyText(displayReferralCode, 'code')}
                className="w-full min-h-[48px] py-2 rounded-full border border-white/80 bg-white/15 hover:bg-white/25 text-white text-[15.5px] font-black tracking-wider uppercase flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95"
              >
                {copiedType === 'code' ? (
                  <>
                    <Check className="w-4.5 h-4.5" />
                    <span>{isRw ? 'BYAKOPIWE' : 'COPIED'}</span>
                  </>
                ) : (
                  <span>{isRw ? 'KOPIYA' : 'COPY CODE'}</span>
                )}
              </button>
            </div>

            <div className="text-center">
              <span className="text-[15.5px] font-extrabold text-white/95 block">
                {isRw ? 'Link yo Gutumira' : 'Invite Link'}
              </span>
              <span className="text-[14px] font-bold text-white/95 leading-snug break-all block mt-1 mb-3 px-1 line-clamp-2">
                {inviteLink}
              </span>
              <button
                type="button"
                onClick={() => copyText(inviteLink, 'link')}
                className="w-full min-h-[48px] py-2 rounded-full bg-white hover:bg-[#fef2f2] text-[#E4002B] text-[15.5px] font-black tracking-wider uppercase flex items-center justify-center gap-1.5 cursor-pointer shadow-sm transition-all active:scale-95"
              >
                {copiedType === 'link' ? (
                  <>
                    <Check className="w-4.5 h-4.5" />
                    <span>{isRw ? 'BYAKOPIWE' : 'COPIED'}</span>
                  </>
                ) : (
                  <span>{isRw ? 'KOPIYA LINK' : 'COPY LINK'}</span>
                )}
              </button>
            </div>
          </div>
          </div>
        </div>

        {/* Unified Commission Tiers Card */}
        <div className="bg-white rounded-3xl border border-[#f3dcdc] divide-y divide-[#f3dcdc] overflow-hidden">
          {[
            {
              label: 'Level 1',
              rate: '29%',
              count: l1Count,
              rewards: l1Rewards,
              accent: 'text-[#E4002B]',
              dot: 'bg-[#E4002B]',
            },
            {
              label: 'Level 2',
              rate: '1%',
              count: l2Count,
              rewards: l2Rewards,
              accent: 'text-[#B91C1C]',
              dot: 'bg-[#B91C1C]',
            },
            {
              label: 'Level 3',
              rate: '1%',
              count: l3Count,
              rewards: l3Rewards,
              accent: 'text-[#141414]',
              dot: 'bg-[#141414]',
            },
          ].map((tier) => (
            <div key={tier.label} className="px-4.5 py-4 grid grid-cols-4 items-center">
              <div className="flex items-center gap-2.5">
                <span className={`w-2.5 h-2.5 rounded-full ${tier.dot} shrink-0`} />
                <span className="font-black text-[16.5px] text-[#141414]">{tier.label}</span>
              </div>
              <div className="text-center">
                <span className={`font-mono text-[21px] font-black ${tier.accent} tabular-nums`}>
                  {tier.rate}
                </span>
              </div>
              <div className="text-center">
                <span className="font-mono text-[17.5px] font-black text-[#141414] block tabular-nums">
                  {tier.count}
                </span>
                <span className="text-[13px] font-bold text-[#64748b] block">
                  {isRw ? 'Abantu' : 'Users'}
                </span>
              </div>
              <div className="text-right">
                <span className={`font-mono text-[16.5px] font-black ${tier.accent} block tabular-nums`}>
                  RWF {tier.rewards.toLocaleString()}
                </span>
                <span className="text-[13px] font-bold text-[#64748b] block">
                  {isRw ? 'Ibihembo' : 'Rewards'}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Concise Referral Note */}
        <p className="px-1 text-[16px] font-semibold text-[#52525b] leading-relaxed">
          {isRw
            ? 'Komisiyo ya 29% (Lv1), 1% (Lv2), na 1% (Lv3) ihita ijya kuri konti yawe ako kanya igihe umunyamuryango watumiye aguze igicuruzwa cya KFC VIP.'
            : 'Earn 29% (Lv1), 1% (Lv2), and 1% (Lv3) instant cashback whenever an invited member purchases a KFC VIP plan — credited directly to your balance.'}
        </p>

        {/* Expandable Team Members List */}
        {showMembers && (
          <div className="bg-white rounded-3xl border border-[#f3dcdc] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[16px] font-black text-[#141414]">
                <Users className="w-5 h-5 text-[#E4002B]" />
                <span>
                  {isRw ? 'Abanyamuryango watumiye' : 'Invited Members'} ({teamMembers.length})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowMembers(false)}
                className="text-sm font-extrabold text-[#E4002B] cursor-pointer"
              >
                {isRw ? 'Funga' : 'Hide'}
              </button>
            </div>
            {teamMembers.length === 0 ? (
              <p className="text-[15px] text-[#64748b] font-semibold">
                {isRw
                  ? 'Nta munyamuryango uriyandikisha akoresheje kode yawe.'
                  : 'No members have joined using your invite link yet.'}
              </p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {teamMembers.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-[#faf7f5] border border-[#f3dcdc]"
                  >
                    <div>
                      <span className="font-mono text-[14.5px] font-black text-[#141414] block">
                        {member.maskedPhone} · Lv{member.level}
                      </span>
                      <span className="text-xs font-bold text-[#475569]">
                        VIP{member.vipLevel} · {member.createdAt}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-[14.5px] font-black text-[#E4002B] block">
                        RWF {member.totalInvested.toLocaleString()}
                      </span>
                      <span className="text-xs font-extrabold text-[#B91C1C]">
                        {member.hasDeposited
                          ? isRw
                            ? 'Yarabitse'
                            : 'Active'
                          : isRw
                            ? 'Yiyandikishije'
                            : 'Joined'}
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
  );
};
