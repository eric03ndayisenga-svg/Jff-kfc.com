import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  MapPin,
  Clock,
  Send,
  Store,
} from 'lucide-react';
import { Language, AdminSettings } from '../types';
import { kfcBrandLogo, kfcAboutHq, kfcVip1Zinger, kfcVip2HotWings } from '../assets/images';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  adminSettings: AdminSettings;
  language: Language;
}

export const AboutModal: React.FC<AboutModalProps> = ({
  isOpen,
  onClose,
  adminSettings,
  language,
}) => {
  const isRw = language === 'rw';
  const [activeSection, setActiveSection] = useState<'company' | 'products' | 'license' | 'contact'>('company');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#141414]/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in font-sans">
      <div className="w-full max-w-md bg-white border-2 border-[#E4002B] rounded-t-3xl sm:rounded-3xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl animate-in slide-in-from-bottom">
        {/* Header */}
        <div className="p-4 border-b border-[#f3dcdc] flex items-center justify-between bg-gradient-to-r from-[#E4002B] via-[#C8102E] to-[#141414] text-white">
          <div className="flex items-center gap-3">
            <img
              src={kfcBrandLogo}
              alt="KFC Logo"
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-full object-contain border border-white bg-white p-1"
            />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-[22px] text-white tracking-tight">
                  KFC
                </h3>
                <span className="text-xs font-black text-[#E4002B] bg-white px-2.5 py-0.5 rounded-full">
                  Official
                </span>
              </div>
              <p className="text-xs font-bold text-white/90">
                {isRw
                  ? 'Resitora za KFC & Kugeza Amafunguro Byihuse'
                  : 'Crispy Kitchen & Express Delivery'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-white hover:bg-white/15 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Section Tabs */}
        <div className="grid grid-cols-4 p-1.5 bg-[#faf7f5] border-b border-[#f3dcdc] text-xs font-black gap-1">
          {(
            [
              { key: 'company', label: isRw ? 'Sosiyete' : 'Overview' },
              { key: 'products', label: isRw ? 'Menu VIP' : 'Kitchen' },
              { key: 'license', label: isRw ? 'Ibyemezo' : 'License' },
              { key: 'contact', label: isRw ? 'Twandikire' : 'Contact' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveSection(tab.key)}
              className={`py-2.5 px-1 rounded-xl text-center transition-all cursor-pointer ${
                activeSection === tab.key
                  ? 'bg-[#E4002B] text-white shadow-xs'
                  : 'text-[#475569] hover:bg-white hover:text-[#E4002B]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-base text-[#334155] leading-relaxed flex-1">
          {activeSection === 'company' && (
            <div className="space-y-4">
              {/* Clean Unique KFC HQ Photo */}
              <div className="rounded-2xl overflow-hidden border border-[#f3dcdc] bg-white shadow-xs">
                <div className="w-full aspect-[16/9] bg-[#fef2f2] overflow-hidden">
                  <img
                    src={kfcAboutHq}
                    alt="KFC Flagship Restaurant"
                    referrerPolicy="no-referrer"
                    loading="eager"
                    decoding="async"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <div className="px-3.5 py-2.5 bg-[#faf7f5] border-t border-[#f3dcdc] flex items-center justify-between gap-2">
                  <span className="text-xs font-black uppercase tracking-wider text-[#E4002B]">
                    KFC KITCHEN HQ
                  </span>
                  <span className="text-xs font-extrabold text-[#475569] truncate">
                    Crispy Restaurants &amp; Express Delivery
                  </span>
                </div>
              </div>

              <div>
                <h4 className="font-black text-[20px] text-[#141414] mb-1.5">
                  {isRw ? 'Ibyerekeye KFC' : 'About KFC'}
                </h4>
                <p className="text-[15.5px] font-semibold text-[#334155] leading-relaxed">
                  {isRw
                    ? 'KFC ikora ibijyanye na resitora zigezweho, indobo z’inkoko zikaranze mu buryo bw’umwimerere, imashini zo gutumizaho amafunguro, na moto zihuta zigeza ibiribwa ku bakiriya kuva kuri VIP1 kugeza kuri VIP10. Buri munyamuryango abona inyungu buri masaha 24 kandi akabikuza kuri MTN MoMo na Airtel Money (guhera kuri RWF 1,000).'
                    : 'KFC operates crispy kitchen stations, self-order kiosks, Drive-Thru restaurants, and express delivery rider fleets from VIP1 to VIP10. Earn automated 24-hour returns with fast MTN MoMo & Airtel Money withdrawals from RWF 1,000.'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="p-3.5 rounded-2xl bg-[#fef2f2] border-2 border-[#E4002B]">
                  <span className="text-xs uppercase font-black text-[#475569] block">
                    Welcome Bonus
                  </span>
                  <span className="font-black text-[17px] text-[#E4002B]">+1,750 RWF + 2 Spins</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-white border-2 border-[#141414]">
                  <span className="text-xs uppercase font-black text-[#475569] block">
                    Min Withdraw
                  </span>
                  <span className="font-black text-[17px] text-[#141414]">RWF 1,000 · 4% Fee</span>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'products' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl overflow-hidden border border-[#f3dcdc] bg-white">
                  <div className="aspect-[4/3] bg-[#fef2f2] overflow-hidden">
                    <img
                      src={kfcVip1Zinger}
                      alt="KFC Zinger Burger Combo"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                </div>
                <div className="rounded-xl overflow-hidden border border-[#f3dcdc] bg-white">
                  <div className="aspect-[4/3] bg-[#fef2f2] overflow-hidden">
                    <img
                      src={kfcVip2HotWings}
                      alt="KFC Crispy Hot Wings Box"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                </div>
              </div>
              <h4 className="font-black text-[20px] text-[#141414]">
                {isRw ? 'Ibyiciro bya KFC VIP1 – VIP10' : 'KFC VIP1 – VIP10 Menu'}
              </h4>
              <div className="space-y-2.5 text-[15px]">
                <div className="p-4 rounded-2xl border border-[#fecaca] bg-[#fef2f2]">
                  <h5 className="font-black text-[#E4002B]">VIP1 – VIP4 Burgers, Buckets &amp; Riders</h5>
                  <p className="text-[#334155] font-semibold mt-1">
                    {isRw
                      ? 'KFC Zinger Burger & Fries Combo (RWF 3,500 -> +500/munsi · iminsi 365), Crispy Hot Wings Box (RWF 6,000 -> +1,200/munsi · iminsi 365), Signature 12-Piece Bucket (RWF 12,500) & Express Delivery Fleet (RWF 25,000).'
                      : 'KFC Zinger Burger & Fries Combo (RWF 3,500 -> +500/day · 365 days), Crispy Hot Wings Box (RWF 6,000 -> +1,200/day · 365 days), Signature 12-Piece Family Bucket (RWF 12,500) & Express Rider Fleet (RWF 25,000).'}
                  </p>
                </div>
                <div className="p-4 rounded-2xl border border-[#f3dcdc] bg-white">
                  <h5 className="font-black text-[#B91C1C]">VIP5 – VIP7 Kiosks &amp; Drive-Thru</h5>
                  <p className="text-[#334155] font-semibold mt-1">
                    {isRw
                      ? 'Digital Self-Order Kiosk (RWF 45,000 -> +10,000/munsi), Mega Bucket Catering Hub (RWF 95,000 -> +21,500/munsi) na Drive-Thru Express Kitchen (RWF 600,000 -> +150,000/munsi) — mu minsi 365.'
                      : 'Digital self-order restaurant kiosks, Mega Bucket event catering hubs, and 24/7 Drive-Thru kitchens generating RWF 10,000 to RWF 150,000 daily across 365-day cycles.'}
                  </p>
                </div>
                <div className="p-4 rounded-2xl border border-[#fecaca] bg-[#fef2f2]">
                  <h5 className="font-black text-[#141414]">VIP8 – VIP10 Lounge &amp; Flagship</h5>
                  <p className="text-[#334155] font-semibold mt-1">
                    {isRw
                      ? 'Urban Lounge & Grill Franchise, Regional Cold-Chain Hub na Flagship Kigali Super-Restaurant bitanga kugera kuri RWF 2,600,000 ku munsi (iminsi 365).'
                      : 'Urban Lounge & Grill Franchise, Regional Kitchen Cold-Chain Hub, and Flagship Kigali Super-Restaurant returning up to RWF 2,600,000 every 24 hours for 365 days.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'license' && (
            <div className="space-y-3 text-[15px]">
              <div className="p-4 rounded-2xl border-2 border-[#E4002B] bg-[#fef2f2] text-[#141414] space-y-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#E4002B] shrink-0" />
                  <span className="font-black text-[17px] text-[#E4002B]">KFC Kitchen &amp; Express Delivery</span>
                </div>
                <p className="text-[#334155] font-semibold">
                  {isRw
                    ? 'KFC ikora resitora zigezweho, gutegura amafunguro ashyushye no gufasha abanyamuryango kubona inyungu buri masaha 24 hamwe na serivisi zihuse za MTN MoMo na Airtel Money.'
                    : 'Operating modern crispy chicken kitchens, automated self-order dining kiosks, and express delivery fleets with fast MTN MoMo and Airtel Money payout settlement.'}
                </p>
              </div>
              <div className="p-4 rounded-2xl border border-[#f3dcdc] space-y-2.5 bg-white">
                <div className="flex justify-between">
                  <span className="text-[#475569] font-bold">{isRw ? 'Icyicaro:' : 'Headquarters:'}</span>
                  <span className="font-black text-[#141414]">KFC Kitchen Network Hub</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#475569] font-bold">Registry Code:</span>
                  <span className="font-mono font-black text-[#B91C1C]">RW-KFC-2026</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#475569] font-bold">Referral Cashback:</span>
                  <span className="font-black text-[#E4002B]">29% L1 · 1% L2 · 1% L3</span>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'contact' && (
            <div className="space-y-3 text-[15px]">
              <div className="p-4 rounded-2xl border border-[#f3dcdc] bg-[#faf7f5] flex items-center gap-3">
                <MapPin className="w-5 h-5 text-[#E4002B] shrink-0" />
                <div>
                  <span className="font-black text-[#141414] block">KFC Kitchen Headquarters</span>
                  <span className="text-[#475569] font-semibold">Restaurants &amp; Express Delivery Network</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-[#f3dcdc] bg-white flex items-center gap-3">
                <Clock className="w-5 h-5 text-[#E4002B] shrink-0" />
                <div>
                  <span className="font-black text-[#141414] block">Service Hours</span>
                  <span className="text-[#475569] font-semibold">Customer Support 9:00 AM – 7:00 PM · Automated 24/7</span>
                </div>
              </div>

              <a
                href={adminSettings.telegramSupport || 'https://t.me/KFC_support'}
                target="_blank"
                rel="noreferrer"
                className="p-4 rounded-full bg-[#E4002B] hover:bg-[#B91C1C] text-white flex items-center justify-between font-black"
              >
                <div className="flex items-center gap-2">
                  <Send className="w-4 h-4 text-white" />
                  <span>@Telegram Service</span>
                </div>
                <span className="text-white">Open</span>
              </a>

              <a
                href={adminSettings.telegramGroup || 'https://t.me/kfc_group_chat'}
                target="_blank"
                rel="noreferrer"
                className="p-4 rounded-full border-2 border-[#E4002B] bg-white flex items-center justify-between font-black text-[#E4002B]"
              >
                <div className="flex items-center gap-2">
                  <Store className="w-4 h-4 text-[#E4002B]" />
                  <span>Official Telegram Group</span>
                </div>
                <span className="text-[#E4002B]">Join</span>
              </a>

              <a
                href={adminSettings.telegramChannel || 'https://t.me/kfc_channel'}
                target="_blank"
                rel="noreferrer"
                className="p-4 rounded-full border border-[#fecaca] bg-[#fef2f2] flex items-center justify-between font-black text-[#B91C1C]"
              >
                <div className="flex items-center gap-2">
                  <Send className="w-4 h-4 text-[#E4002B]" />
                  <span>@kfc_channel</span>
                </div>
                <span className="text-[#E4002B]">Join</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
