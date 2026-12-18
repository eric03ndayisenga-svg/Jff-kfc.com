import React, { useState } from 'react';
import { Send, X } from 'lucide-react';
import { Language, AdminSettings, UserAccount } from '../types';
import { kfcSupportDesk } from '../assets/images';

interface NoticeAnnouncementModalProps {
  isOpen: boolean;
  onClose: () => void;
  message: string;
  channelUrl?: string;
  groupUrl?: string;
  adminSettings?: AdminSettings;
  user?: UserAccount | null;
  onOpenLuckyWheel?: () => void;
  onOpenSupport?: () => void;
  onClaimWelcomeBonus?: () => void;
  language: Language;
}

export const NoticeAnnouncementModal: React.FC<NoticeAnnouncementModalProps> = ({
  isOpen,
  onClose,
  channelUrl = 'https://t.me/kfc_channel',
  groupUrl,
  adminSettings,
  onOpenSupport,
  language,
}) => {
  const [imageBroken, setImageBroken] = useState(false);

  if (!isOpen) return null;

  const isRw = language === 'rw';
  const minWithdrawal = adminSettings?.minWithdrawal ?? 1000;
  const withdrawFee = adminSettings?.withdrawalFeePercent ?? 4;
  const telegramGroup = groupUrl || adminSettings?.telegramGroup || 'https://t.me/kfc_group_chat';
  const telegramChannel = channelUrl || adminSettings?.telegramChannel || 'https://t.me/kfc_channel';

  const rows = isRw
    ? [
        'Inyungu ya buri munsi, kubikuza buri munsi',
        'Inyungu yikora buri masaha 24 (KFC VIP1–VIP10)',
        'Impano yo kwinjira: RWF 1,750 + 2 Lucky Wheel Spins',
        'Amasaha yo kubikuza: amasaha 24/7',
        `Kubikuza bitangira kuri: RWF ${minWithdrawal.toLocaleString()}`,
        `Ikiguzi cya withdraw: ${withdrawFee}%`,
      ]
    : [
        'Daily income, daily withdrawal',
        'Automated returns every 24 hours',
        'Welcome bonus: RWF 1,750 + 2 Free Spins',
        'Withdrawal hours: 24 hours',
        `Minimum withdrawal: RWF ${minWithdrawal.toLocaleString()}`,
        `Taxes and fees: ${withdrawFee}%`,
      ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-5 bg-[#141414]/70 backdrop-blur-xs animate-in fade-in duration-150 font-sans">
      <div className="relative w-full max-w-sm bg-white border-2 border-[#E4002B] rounded-3xl shadow-2xl text-[#141414]">
        {/* Circular Close Button at Top-Right Corner */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute -top-3.5 -right-3.5 z-20 w-10 h-10 rounded-full bg-[#141414] border-2 border-white text-white shadow-lg flex items-center justify-center hover:bg-[#E4002B] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5 stroke-[2.5]" />
        </button>

        <div className="p-5 max-h-[88vh] overflow-y-auto">
          {/* Top KFC Customer Service Strip */}
          <div className="rounded-2xl overflow-hidden border border-[#f3dcdc] bg-gradient-to-r from-[#E4002B] to-[#B91C1C] text-white grid grid-cols-[108px_1fr] min-h-[104px]">
            <div className="bg-[#fef2f2] overflow-hidden">
              {!imageBroken ? (
                <img
                  src={kfcSupportDesk}
                  alt="KFC Customer Service"
                  referrerPolicy="no-referrer"
                  loading="eager"
                  onError={() => setImageBroken(true)}
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-[#E4002B] text-white text-xs font-black tracking-widest uppercase">
                  KFC
                </div>
              )}
            </div>
            <div className="p-3.5 flex flex-col justify-center gap-2">
              <div>
                <span className="text-[18px] font-black text-white block leading-tight">
                  {isRw ? 'Vugana Natwe' : 'Chat with Us'}
                </span>
                <span className="text-[13.5px] font-bold text-[#fecaca] block mt-0.5">
                  {isRw ? 'Ubufasha bwa KFC' : 'Customer Service'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onOpenSupport) onOpenSupport();
                }}
                className="px-3.5 py-1.5 rounded-full bg-white hover:bg-[#fef2f2] text-[#E4002B] text-xs font-black inline-flex items-center gap-1.5 w-fit cursor-pointer transition-colors"
              >
                <span>{isRw ? 'Ubufasha' : 'Customer Service'}</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>

          {/* Centered Title */}
          <h3 className="text-center font-display text-[26px] font-black text-[#B91C1C] mt-4 mb-3.5 tracking-tight leading-tight">
            {isRw ? 'Murakaza Neza muri KFC App' : 'Welcome to the KFC App'}
          </h3>

          {/* Clean Bordered Info Rows */}
          <div className="border-2 border-[#E4002B] divide-y divide-[#f3dcdc] text-center bg-white rounded-2xl overflow-hidden">
            {rows.map((line, idx) => (
              <div
                key={idx}
                className="px-3.5 py-3 text-[16.5px] font-extrabold text-[#141414] leading-snug odd:bg-[#fef2f2]"
              >
                {line}
              </div>
            ))}
          </div>

          {/* Security Notice */}
          <p className="mt-4 text-center text-[15.5px] font-extrabold text-[#334155] leading-relaxed px-1">
            {isRw
              ? 'Abakozi b’ubufasha ba KFC ntibazigera bakwaka ijambo ry’ibanga cyangwa amafoto y’ayo wabikije; ujye ugira amakenga.'
              : 'Official customer service will never proactively ask for your password or screenshots of your deposits; please remain vigilant.'}
          </p>

          {/* Primary Join Group CTA + Channel Link */}
          <div className="mt-4 space-y-2.5">
            <a
              href={telegramGroup}
              target="_blank"
              rel="noreferrer"
              className="w-full py-4 px-4 rounded-full bg-gradient-to-r from-[#E4002B] to-[#B91C1C] hover:from-[#B91C1C] hover:to-[#991B1B] text-white font-black text-[17px] flex items-center justify-center gap-2 shadow-md active:scale-[0.99] transition-all"
            >
              <Send className="w-4.5 h-4.5 text-white" />
              <span>{isRw ? 'Injira muri Group' : 'Join Group'}</span>
            </a>

            <div className="text-center">
              <a
                href={telegramChannel}
                target="_blank"
                rel="noreferrer"
                className="text-[15.5px] font-black text-[#E4002B] hover:underline underline-offset-4"
              >
                {isRw ? 'Channel: @kfc_channel' : 'Official Channel: @kfc_channel'}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
