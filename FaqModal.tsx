import React, { useState } from 'react';
import {
  X,
  HelpCircle,
  ChevronDown,
  TrendingUp,
  Crown,
  Wallet,
  CheckCircle2,
  ArrowRight,
  Headphones,
} from 'lucide-react';
import { Language, AdminSettings, VIPProduct } from '../types';
import { kfcBrandLogo, kfcFaqGuideHero } from '../assets/images';

interface FaqModalProps {
  isOpen: boolean;
  onClose: () => void;
  adminSettings: AdminSettings;
  products: VIPProduct[];
  language: Language;
  onOpenDeposit?: () => void;
  onNavigateToProducts?: () => void;
  onOpenSupport?: () => void;
}

type FaqCategory = 'all' | 'investing' | 'vip' | 'withdrawal';

interface FaqItem {
  id: string;
  category: Exclude<FaqCategory, 'all'>;
  questionRw: string;
  questionEn: string;
  answerRw: string;
  answerEn: string;
  stepsRw?: string[];
  stepsEn?: string[];
}

export const FaqModal: React.FC<FaqModalProps> = ({
  isOpen,
  onClose,
  adminSettings,
  products,
  language,
  onOpenDeposit,
  onNavigateToProducts,
  onOpenSupport,
}) => {
  const [activeCategory, setActiveCategory] = useState<FaqCategory>('all');
  const [expandedId, setExpandedId] = useState<string>('start-1');

  if (!isOpen) return null;

  const isRw = language === 'rw';
  const minDeposit = adminSettings.minDeposit || 1000;
  const minWithdrawal = adminSettings.minWithdrawal || 1000;
  const feePercent = adminSettings.withdrawalFeePercent ?? 4;

  const faqItems: FaqItem[] = [
    {
      id: 'start-1',
      category: 'investing',
      questionRw: 'Natangira nte gushora imari muri KFC?',
      questionEn: 'How do I start investing on KFC?',
      answerRw:
        'Gutangira muri KFC (resitora, ibiribwa & moto zigeza amafunguro) biroroshye: tangirira kuri VIP1 KFC Zinger Burger & Fries Combo (RWF 3,500 -> +500 RWF/munsi · iminsi 365) cyangwa VIP2 Crispy Hot Wings & Twister Box (RWF 6,000 -> +1,200 RWF/munsi)!',
      answerEn:
        'Starting on KFC is fast using MTN MoMo or Airtel Money: start at VIP1 KFC Zinger Burger & Fries Combo (RWF 3,500 -> +500 RWF/day · 365 days) or VIP2 Crispy Hot Wings & Twister Box (RWF 6,000 -> +1,200 RWF/day)!',
      stepsRw: [
        'Fungura konti yawe maze uhite ubona impano yo kwiyandikisha ya RWF 1,750 + amahirwe 2 ya Lucky Wheel.',
        `Kanda kuri "Kubitsa" (Recharge), uhitemo uburyo bwa MTN MoMo cyangwa Airtel Money guhera kuri RWF ${minDeposit.toLocaleString()} maze wemeze kwishyura.`,
        'Jya kuri "Menu VIP" ugure VIP1, VIP2 cyangwa ikindi cyiciro wifuza (ushobora kugura ibikoresho byinshi).',
        'Inyungu yikora buri masaha 24 kandi ushobora kubikuza igihe cyose kuri MoMo na Airtel.',
      ],
      stepsEn: [
        'Register your account and receive RWF 1,750 Registration Bonus + 2 Lucky Wheel spins immediately.',
        `Tap "Recharge", choose MTN MoMo or Airtel Money starting from RWF ${minDeposit.toLocaleString()}, and confirm payment securely in the app.`,
        'Purchase VIP1, VIP2, or higher in "Menu VIP" (multiple units allowed).',
        'Daily income credits every 24 hours and can be withdrawn anytime via MoMo or Airtel.',
      ],
    },
    {
      id: 'vip-1',
      category: 'vip',
      questionRw: 'Ibyiciro bya KFC VIP1 – VIP10 bikora bite?',
      questionEn: 'How do VIP1 – VIP10 KFC tiers work?',
      answerRw:
        'Buri cyiciro kuva kuri VIP1 (RWF 3,500 -> +500 RWF/munsi · iminsi 365) kugeza kuri VIP10 (RWF 5,000,000 -> +2,600,000 RWF/munsi · iminsi 365) cyinjiza inyungu buri masaha 24. Komisiyo z’itsinda ni 29% (L1), 1% (L2), 1% (L3).',
      answerEn:
        'Every VIP tier from VIP1 (RWF 3,500 -> +500 RWF/day · 365 days) up to VIP10 (RWF 5,000,000 -> +2,600,000 RWF/day · 365 days) earns automated 24h returns. Team cashback: 29% L1, 1% L2, 1% L3.',
    },
    {
      id: 'withdraw-1',
      category: 'withdrawal',
      questionRw: 'Amabwiriza yo kubikuza amafaranga ni ayahe?',
      questionEn: 'What are the withdrawal rules?',
      answerRw: `Kubikuza bitangira kuri RWF ${minWithdrawal.toLocaleString()} n’ikiguzi cya ${feePercent}% mu masaha 4–24 kuri MTN MoMo cyangwa Airtel Money.`,
      answerEn: `Minimum withdrawal is RWF ${minWithdrawal.toLocaleString()} with a ${feePercent}% processing fee, credited shortly via MTN MoMo or Airtel Money.`,
    },
  ];

  const filteredItems =
    activeCategory === 'all'
      ? faqItems
      : faqItems.filter((item) => item.category === activeCategory);

  const getCategoryMeta = (cat: Exclude<FaqCategory, 'all'>) => {
    if (cat === 'investing') return { label: isRw ? 'Gushora' : 'Investing', icon: TrendingUp };
    if (cat === 'vip') return { label: 'VIP', icon: Crown };
    return { label: isRw ? 'Kubikuza' : 'Withdraw', icon: Wallet };
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#141414]/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in font-sans">
      <div className="w-full max-w-md bg-white border-2 border-[#E4002B] rounded-t-3xl sm:rounded-3xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl animate-in slide-in-from-bottom">
        {/* Header */}
        <div className="p-4 border-b border-[#f3dcdc] flex items-center justify-between bg-gradient-to-r from-[#E4002B] via-[#C8102E] to-[#141414] text-white">
          <div className="flex items-center gap-3">
            <img
              src={kfcBrandLogo}
              alt="KFC"
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-full object-contain border border-white bg-white p-1"
            />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-[22px] text-white">KFC</h3>
                <span className="text-xs font-black text-[#E4002B] bg-white px-2.5 py-0.5 rounded-full uppercase">
                  FAQ
                </span>
              </div>
              <p className="text-xs font-bold text-white/90">
                {isRw ? 'Ibibazo Bikunze Kubazwa · KFC' : 'KFC Member Guide'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-full text-white hover:bg-white/15 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="grid grid-cols-4 p-1.5 bg-[#faf7f5] border-b border-[#f3dcdc] text-xs font-black gap-1">
          {(
            [
              { key: 'all', label: isRw ? 'Byose' : 'All' },
              { key: 'investing', label: isRw ? 'Gushora' : 'Investing' },
              { key: 'vip', label: 'VIP' },
              { key: 'withdrawal', label: isRw ? 'Kubikuza' : 'Withdraw' },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveCategory(t.key)}
              className={`py-2.5 px-1 rounded-xl text-center cursor-pointer transition-colors ${
                activeCategory === t.key ? 'bg-[#E4002B] text-white' : 'text-[#475569] hover:text-[#E4002B]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto space-y-3 flex-1 bg-white">
          <div className="rounded-2xl overflow-hidden border border-[#f3dcdc] bg-white shadow-2xs">
            <div className="w-full aspect-[16/9] bg-[#fef2f2] overflow-hidden">
              <img
                src={kfcFaqGuideHero}
                alt="KFC Express Customer Hub"
                referrerPolicy="no-referrer"
                loading="eager"
                decoding="async"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="p-3.5 bg-gradient-to-r from-[#E4002B] to-[#141414] text-white flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white text-[#E4002B] flex items-center justify-center shrink-0">
                <HelpCircle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[17px] font-black leading-tight">KFC — Quick Guide</p>
                <p className="text-xs font-bold text-white/90">
                  {isRw
                    ? 'VIP1–VIP10 · Kubitsa RWF 1,000+ · Kubikuza RWF 1,000+'
                    : 'VIP1–VIP10 · Min Deposit 1,000 · Min Withdraw 1,000'}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {filteredItems.map((item) => {
              const isExpanded = expandedId === item.id;
              const meta = getCategoryMeta(item.category);
              const CatIcon = meta.icon;
              const steps = isRw ? item.stepsRw : item.stepsEn;

              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[#f3dcdc] bg-white overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? '' : item.id)}
                    className="w-full p-4 flex items-start justify-between gap-3 text-left cursor-pointer"
                  >
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <span className="inline-flex items-center gap-1 text-xs font-black px-2.5 py-0.5 rounded-full bg-[#E4002B] text-white">
                        <CatIcon className="w-3 h-3" />
                        <span>{meta.label}</span>
                      </span>
                      <h4 className="text-[17px] font-black text-[#141414]">
                        {isRw ? item.questionRw : item.questionEn}
                      </h4>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-[#E4002B] shrink-0 mt-1 transition-transform ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isExpanded && (
                    <div className="px-4 pb-4 space-y-2.5 text-[15px] font-semibold text-[#334155] leading-relaxed border-t border-[#f3dcdc]">
                      <p className="pt-3">{isRw ? item.answerRw : item.answerEn}</p>
                      {steps &&
                        steps.map((s, idx) => (
                          <div
                            key={idx}
                            className="flex items-start gap-2.5 bg-[#faf7f5] p-3 rounded-xl"
                          >
                            <span className="w-6 h-6 rounded-full bg-[#E4002B] text-white text-xs font-black flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <span>{s}</span>
                          </div>
                        ))}
                      {item.id === 'vip-1' && products.length > 0 && (
                        <div className="bg-[#faf7f5] rounded-xl border border-[#f3dcdc] overflow-hidden mt-2">
                          <div className="divide-y divide-[#f3dcdc]">
                            {products.slice(0, 6).map((prod) => (
                              <div
                                key={prod.id}
                                className="px-3.5 py-2.5 flex items-center justify-between text-sm"
                              >
                                <span className="font-black text-[#B91C1C]">
                                  VIP{prod.vipLevel}
                                </span>
                                <span className="font-mono font-bold text-[#475569]">
                                  RWF {prod.price.toLocaleString()}
                                </span>
                                <span className="font-mono font-black text-[#E4002B]">
                                  +{prod.dailyIncome.toLocaleString()}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3.5 border-t border-[#f3dcdc] bg-[#faf7f5] flex items-center gap-2">
          {onNavigateToProducts && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateToProducts();
              }}
              className="flex-1 py-3 px-3 rounded-full bg-white border-2 border-[#E4002B] text-[#E4002B] hover:bg-[#fef2f2] text-sm font-black flex items-center justify-center gap-1 cursor-pointer"
            >
              <span>{isRw ? 'Reba VIP' : 'View VIP'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
          {onOpenDeposit && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDeposit();
              }}
              className="flex-1 py-3 px-3 rounded-full bg-[#E4002B] hover:bg-[#B91C1C] text-white text-sm font-black flex items-center justify-center gap-1 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isRw ? 'Kubitsa' : 'Recharge'}</span>
            </button>
          )}
          {onOpenSupport && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSupport();
              }}
              className="p-3 rounded-full border-2 border-[#E4002B] bg-white text-[#E4002B] hover:bg-[#fef2f2] cursor-pointer"
            >
              <Headphones className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
