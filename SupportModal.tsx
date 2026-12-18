import React from 'react';
import { ChevronLeft, ChevronRight, Send, MessageSquare, Headphones } from 'lucide-react';
import { AdminSettings, Language } from '../types';
import { kfcSupportDesk } from '../assets/images';

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
  adminSettings: AdminSettings;
  onOpenLiveChat?: () => void;
  language: Language;
}

export const SupportModal: React.FC<SupportModalProps> = ({
  isOpen,
  onClose,
  adminSettings,
  onOpenLiveChat,
  language,
}) => {
  if (!isOpen) return null;

  const isRw = language === 'rw';
  const telegramServiceUrl = adminSettings.telegramSupport || 'https://t.me/KFC_support';
  const telegramGroupUrl = adminSettings.telegramGroup || 'https://t.me/kfc_group_chat';
  const telegramChannelUrl = adminSettings.telegramChannel || 'https://t.me/kfc_channel';

  return (
    <div className="fixed inset-0 z-50 bg-[#faf7f5] overflow-y-auto animate-in fade-in duration-150">
      <div className="max-w-md md:max-w-lg mx-auto min-h-screen flex flex-col bg-white">
        {/* Top White Bar */}
        <div className="px-4 py-3.5 flex items-center justify-between border-b border-[#f3dcdc] bg-white">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back"
            className="w-11 h-11 rounded-full border-2 border-[#f3dcdc] flex items-center justify-center text-[#E4002B] hover:bg-[#fef2f2] cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h2 className="text-[22px] font-black text-[#141414]">
            {isRw ? 'Ubufasha' : 'Customer Service'}
          </h2>
          <div className="w-11" />
        </div>

        {/* Body */}
        <div className="px-5 py-6 space-y-5 flex-1">
          {/* Clean Unique KFC Support Concierge Photo */}
          <div className="rounded-3xl overflow-hidden border border-[#f3dcdc] bg-white shadow-xs">
            <div className="w-full aspect-[16/9] bg-[#fef2f2] overflow-hidden">
              <img
                src={kfcSupportDesk}
                alt="KFC Concierge Lounge"
                referrerPolicy="no-referrer"
                loading="eager"
                decoding="async"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="px-4 py-2.5 bg-[#fef2f2] border-t border-[#f3dcdc] flex items-center justify-between gap-2">
              <span className="text-[13px] font-black uppercase tracking-wider text-[#E4002B]">
                KFC CONCIERGE
              </span>
              <span className="text-[13px] font-bold text-[#475569] truncate">
                {isRw ? 'Ubufasha bwa VIP 24/7' : 'Dedicated VIP Kitchen & Delivery Support'}
              </span>
            </div>
          </div>

          <h3 className="text-[18px] font-black text-[#141414]">
            {isRw
              ? 'Umukozi w’ubufasha wawe wa KFC'
              : 'Your dedicated KFC service representative'}
          </h3>

          {/* 3 Clean Telegram Service Rows */}
          <div className="space-y-3">
            <a
              href={telegramServiceUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between px-4 py-4 rounded-2xl bg-[#fef2f2] border border-[#fecaca] hover:bg-[#fee2e2] transition-colors"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-full bg-[#E4002B] text-white flex items-center justify-center shrink-0">
                  <Send className="w-4.5 h-4.5 -ml-0.5" />
                </div>
                <span className="text-[17px] font-black text-[#141414]">
                  @Telegram Service
                </span>
              </div>
              <ChevronRight className="w-5 h-5 text-[#E4002B]" />
            </a>

            <a
              href={telegramGroupUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between px-4 py-4 rounded-2xl bg-[#fef2f2] border border-[#fecaca] hover:bg-[#fee2e2] transition-colors"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-full bg-[#B91C1C] text-white flex items-center justify-center shrink-0">
                  <Send className="w-4.5 h-4.5 -ml-0.5" />
                </div>
                <span className="text-[17px] font-black text-[#141414]">
                  Official Telegram Group
                </span>
              </div>
              <ChevronRight className="w-5 h-5 text-[#B91C1C]" />
            </a>

            <a
              href={telegramChannelUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between px-4 py-4 rounded-2xl bg-[#faf7f5] border border-[#f3dcdc] hover:bg-[#fef2f2] transition-colors"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-full bg-[#141414] text-white flex items-center justify-center shrink-0">
                  <Send className="w-4.5 h-4.5 -ml-0.5" />
                </div>
                <span className="text-[17px] font-black text-[#141414]">
                  @kfc_channel
                </span>
              </div>
              <ChevronRight className="w-5 h-5 text-[#141414]" />
            </a>

            {onOpenLiveChat && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenLiveChat();
                }}
                className="w-full flex items-center justify-between px-4 py-4 rounded-full bg-gradient-to-r from-[#E4002B] to-[#B91C1C] text-white hover:from-[#B91C1C] hover:to-[#991B1B] transition-colors cursor-pointer shadow-md"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-white text-[#E4002B] flex items-center justify-center shrink-0">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <span className="text-[17px] font-black">
                    {isRw ? 'Vugana natwe ako kanya (Live Chat)' : 'Live Chat Desk (24/7)'}
                  </span>
                </div>
                <ChevronRight className="w-5 h-5 text-white" />
              </button>
            )}
          </div>

          {/* 3 Feature Columns */}
          <div className="grid grid-cols-3 text-center pt-1 pb-1">
            <div>
              <span className="text-[15px] font-black text-[#E4002B] block">Private</span>
              <span className="text-[14px] text-[#475569] font-extrabold block mt-0.5">1 on 1</span>
            </div>
            <div>
              <span className="text-[15px] font-black text-[#B91C1C] block">Fast</span>
              <span className="text-[14px] text-[#475569] font-extrabold block mt-0.5">&lt;1 m</span>
            </div>
            <div>
              <span className="text-[15px] font-black text-[#141414] block">Major</span>
              <span className="text-[14px] text-[#475569] font-extrabold block mt-0.5">24/7</span>
            </div>
          </div>

          {/* KFC Support Card */}
          <div className="rounded-3xl bg-gradient-to-r from-[#141414] via-[#991B1B] to-[#E4002B] text-white p-4.5 flex items-center gap-3.5 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-white text-[#E4002B] flex items-center justify-center shrink-0">
              <Headphones className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[18px] font-black">KFC Support Desk</p>
              <p className="text-[14.5px] font-bold text-[#fef2f2]">
                {isRw
                  ? 'Serivisi zihuse za MoMo, VIP & Lucky Wheel'
                  : 'Fast assistance for MoMo, VIP tiers & Lucky Wheel'}
              </p>
            </div>
          </div>

          <p className="text-[15px] font-extrabold text-[#475569] text-center">
            {isRw
              ? '*Ubufasha buboneka ku murongo kuva saa 9:00 AM kugeza saa 7:00 PM.'
              : '*Customer service is available online from 9:00 AM to 7:00 PM.'}
          </p>

          {/* TIPS */}
          <div className="text-[15px] font-semibold text-[#334155] space-y-2 pb-6 leading-relaxed">
            <span className="font-black text-[#E4002B] block uppercase">TIPS:</span>
            {isRw ? (
              <>
                <p>
                  1. Niba ugize ikibazo igihe ukoresha KFC, banza uvugishe ubufasha kugira ngo bagufashe kugenzura.
                </p>
                <p>
                  2. Niba wibagiwe konti yawe cyangwa ijambo ry’ibanga, vugisha ubufasha bagufashe kubigarura.
                </p>
              </>
            ) : (
              <>
                <p>
                  1. If you have any issues during use, please contact KFC customer service first to verify the problem.
                </p>
                <p>
                  2. If you forget your account or login password, please contact customer service to retrieve them.
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
