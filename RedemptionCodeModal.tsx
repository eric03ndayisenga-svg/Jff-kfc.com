import React, { useState } from 'react';
import {
  X,
  Gift,
  Tag,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import { Language } from '../types';
import { kfcRedemptionCard } from '../assets/images';

interface RedemptionCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRedeem: (
    code: string
  ) =>
    | Promise<{ success: boolean; message: string; amount?: number }>
    | { success: boolean; message: string; amount?: number };
  language: Language;
}

export const RedemptionCodeModal: React.FC<RedemptionCodeModalProps> = ({
  isOpen,
  onClose,
  onRedeem,
  language,
}) => {
  const isRw = language === 'rw';
  const [code, setCode] = useState<string>('');
  const [status, setStatus] = useState<{
    type: 'success' | 'error' | null;
    message: string;
  }>({ type: null, message: '' });

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;

    const result = await onRedeem(code.trim().toUpperCase());
    if (result.success) {
      setStatus({
        type: 'success',
        message: result.message,
      });
      setCode('');
    } else {
      setStatus({
        type: 'error',
        message: result.message,
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141414]/70 backdrop-blur-sm animate-in fade-in duration-200 font-sans">
      <div className="w-full max-w-md bg-white border-2 border-[#E4002B] rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#f3dcdc] bg-gradient-to-r from-[#E4002B] to-[#B91C1C] text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white text-[#E4002B] flex items-center justify-center font-black">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-white text-[20px] leading-tight">
                {isRw ? "Cungura Kode y'Impano" : 'Redeem Gift Code'}
              </h3>
              <p className="text-xs font-bold text-[#fecaca]">
                {isRw ? 'Kode Yemewe na KFC' : 'Official KFC Vouchers'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-full text-white hover:bg-white/15 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 overflow-y-auto max-h-[80vh]">
          {/* Clean Unique KFC Redemption Photo */}
          <div className="rounded-2xl overflow-hidden border border-[#f3dcdc] bg-white shadow-xs">
            <div className="w-full aspect-[16/9] bg-[#fef2f2] overflow-hidden">
              <img
                src={kfcRedemptionCard}
                alt="KFC VIP Gift Voucher"
                referrerPolicy="no-referrer"
                loading="eager"
                decoding="async"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="px-3.5 py-2.5 bg-white border-t border-[#f3dcdc] flex items-center justify-between gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-[#E4002B]">
                KFC VOUCHER
              </span>
              <span className="text-xs font-extrabold text-[#475569] truncate">
                {isRw ? 'Impano Yemewe ya KFC' : 'Official KFC Bonus'}
              </span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#fef2f2] border border-[#f3dcdc] space-y-2">
            <div className="flex items-center gap-2 text-[#E4002B] font-black text-[15px]">
              <Sparkles className="w-4 h-4 text-[#E4002B]" />
              <span>{isRw ? 'Kode Zizewe za KFC' : 'Official KFC Gift Vouchers'}</span>
            </div>
            <p className="text-[15px] font-semibold text-[#334155] leading-relaxed">
              {isRw
                ? "Kode z'impano zitangwa na KFC binyuze kuri Telegram Channel na Telegram Service kugira ngo wongere amafaranga kuri konti yawe."
                : 'KFC official gift codes are distributed through @kfc_channel and customer service to credit instant rewards to your KFC balance.'}
            </p>
            <a
              href="https://t.me/kfc_channel"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[15px] font-black text-[#E4002B] hover:underline mt-1"
            >
              <span>
                {isRw ? 'Injira muri @kfc_channel ubone kode nshya' : 'Join @kfc_channel for latest codes'}
              </span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          {status.type === 'success' && (
            <div className="p-3.5 rounded-xl bg-[#E4002B] text-white text-sm font-black flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
              <span>{status.message}</span>
            </div>
          )}

          {status.type === 'error' && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{status.message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="text-[15px] font-black text-[#141414] block mb-1.5 uppercase tracking-wider">
                {isRw ? 'Andika Kode yawe hano:' : 'Enter Gift Code:'}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value.toUpperCase());
                    if (status.type) setStatus({ type: null, message: '' });
                  }}
                  placeholder="e.g. KFC-2026"
                  className="w-full h-[56px] pl-4 pr-10 rounded-xl bg-white border-2 border-[#f3dcdc] text-[#141414] font-mono font-black text-[19px] uppercase tracking-wider focus:outline-none focus:border-[#E4002B]"
                  required
                />
                <Tag className="w-4.5 h-4.5 text-[#E4002B] absolute right-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-[56px] rounded-full bg-gradient-to-r from-[#E4002B] to-[#B91C1C] hover:from-[#B91C1C] hover:to-[#991B1B] text-white font-black text-[17px] uppercase tracking-wider shadow-md active:scale-98 transition-all cursor-pointer"
            >
              {isRw ? 'CUNGURA IYI MPANO' : 'REDEEM GIFT NOW'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
