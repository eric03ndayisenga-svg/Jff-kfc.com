import React, { useState } from 'react';
import {
  Wallet,
  CreditCard,
  Gift,
  Headphones,
  Send,
  X,
  CheckCircle2,
  Zap,
  ArrowRight,
  Clock,
  Gamepad2,
  CalendarCheck,
  Volume2,
  ShieldCheck,
} from 'lucide-react';
import { UserAccount, VIPProduct, InvestmentRecord, Language } from '../types';
import {
  kfcHeroBanner,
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
} from '../assets/images';
import { MemberTopBar } from './MemberTopBar';
import { TabType } from './Navigation';

interface HomeViewProps {
  user: UserAccount;
  products: VIPProduct[];
  activeInvestments: InvestmentRecord[];
  broadcastMessage: string;
  telegramGroup?: string;
  onInvest: (product: VIPProduct) => void;
  onOpenDeposit: () => void;
  onOpenWithdraw: () => void;
  onOpenLuckyWheel: () => void;
  onOpenGiftCode: () => void;
  onOpenNotice: () => void;
  onNavigateToProducts: () => void;
  onNavigateToTasks: () => void;
  onOpenRecords: () => void;
  onDailyCheckIn: () => Promise<boolean>;
  onOpenCheckIn?: () => void;
  onOpenAbout: () => void;
  onOpenSupport: () => void;
  onOpenLiveChat: () => void;
  onOpenFaq: () => void;
  onToggleLanguage?: () => void;
  onOpenAdmin?: () => void;
  onOpenDownloadApp?: () => void;
  onNavigate?: (tab: TabType) => void;
  onLogout?: () => void;
  language: Language;
}

export const HomeView: React.FC<HomeViewProps> = ({
  user,
  products,
  activeInvestments,
  broadcastMessage,
  telegramGroup = 'https://t.me/kfc_group_chat',
  onInvest,
  onOpenDeposit,
  onOpenWithdraw,
  onOpenLuckyWheel,
  onOpenGiftCode,
  onOpenNotice,
  onNavigateToProducts,
  onNavigateToTasks,
  onOpenRecords,
  onDailyCheckIn,
  onOpenCheckIn,
  onOpenAbout,
  onOpenSupport,
  onOpenFaq,
  onToggleLanguage,
  onOpenAdmin,
  onOpenDownloadApp,
  onNavigate,
  onLogout,
  language,
}) => {
  const isRw = language === 'rw';
  const isAdminAccount = Boolean(user.isAdmin || user.phone === '0798751223');
  const [incomeTab, setIncomeTab] = useState<'daily' | 'locking'>('daily');
  const [selectedProduct, setSelectedProduct] = useState<VIPProduct | null>(null);
  const [heroBroken, setHeroBroken] = useState(false);

  const sortedProducts = [...products].sort((a, b) => a.vipLevel - b.vipLevel);
  const activeOnly = activeInvestments.filter((inv) => inv.status === 'active');

  const getProductImage = (product: VIPProduct) => {
    switch (product.vipLevel) {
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
        return product.image || kfcVip10Flagship;
    }
  };

  const countOwnedForProduct = (productId: string) =>
    activeInvestments.filter((inv) => inv.productId === productId).length;

  const handleConfirmPurchase = () => {
    if (!selectedProduct) return;
    if (user.balance < selectedProduct.price) {
      setSelectedProduct(null);
      onOpenDeposit();
      return;
    }
    onInvest(selectedProduct);
    setSelectedProduct(null);
  };

  return (
    <div className="min-h-screen bg-[#faf7f5] pb-28 max-w-md md:max-w-4xl mx-auto">
      <MemberTopBar
        language={language}
        isAdmin={isAdminAccount}
        onCardAction={onOpenDeposit}
        onNavigate={onNavigate}
        onOpenDeposit={onOpenDeposit}
        onOpenWithdraw={onOpenWithdraw}
        onOpenAbout={onOpenAbout}
        onOpenSupport={onOpenSupport}
        onOpenRecords={onOpenRecords}
        onOpenFaq={onOpenFaq}
        onToggleLanguage={onToggleLanguage}
        onOpenAdmin={onOpenAdmin}
        onOpenDownloadApp={onOpenDownloadApp}
        onLogout={onLogout}
      />

      {/* 1. KFC Signature Hero Banner */}
      <div className="px-4 pt-3.5 space-y-2.5">
        <div className="rounded-3xl overflow-hidden border border-[#f3dcdc] bg-white shadow-xs">
          <div className="w-full aspect-[16/9] overflow-hidden bg-[#141414]">
            {!heroBroken ? (
              <img
                src={kfcHeroBanner}
                alt="KFC Crispy Chicken Bucket, Zinger Burger & Express Kitchen"
                referrerPolicy="no-referrer"
                loading="eager"
                fetchPriority="high"
                decoding="async"
                onError={() => setHeroBroken(true)}
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-r from-[#E4002B] to-[#141414] text-white text-2xl font-black tracking-widest uppercase">
                KFC KITCHEN
              </div>
            )}
          </div>
        </div>

        {/* Official Single-Line Announcement Ticker */}
        {broadcastMessage && (
          <button
            type="button"
            onClick={onOpenNotice}
            className="w-full h-10 px-3.5 rounded-2xl bg-white border border-[#f3dcdc] hover:border-[#E4002B] flex items-center gap-2.5 overflow-hidden text-left cursor-pointer transition-colors"
          >
            <Volume2 className="w-4.5 h-4.5 text-[#E4002B] shrink-0" />
            <div className="flex-1 overflow-hidden">
              <p className="animate-kfc-notice text-[15px] font-bold text-[#141414] whitespace-nowrap">
                {broadcastMessage}
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-[#94a3b8] shrink-0" />
          </button>
        )}
      </div>

      {/* 2. Primary 5-Icon Quick Actions */}
      <div className="px-4 mt-3.5">
        <div className="bg-white rounded-3xl border border-[#f3dcdc] shadow-xs px-2.5 py-3.5 grid grid-cols-5 gap-1 text-center">
          <button
            type="button"
            onClick={onOpenDeposit}
            className="min-h-[48px] flex flex-col items-center justify-start gap-1.5 cursor-pointer active:scale-95 transition-transform"
          >
            <div className="w-12 h-12 rounded-full bg-[#E4002B] hover:bg-[#B91C1C] text-white flex items-center justify-center transition-colors">
              <Wallet className="w-5.5 h-5.5 stroke-[2.2]" />
            </div>
            <span className="text-[14.5px] font-black text-[#141414] leading-tight">
              {isRw ? 'Kubitsa' : 'Deposit'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenWithdraw}
            className="min-h-[48px] flex flex-col items-center justify-start gap-1.5 cursor-pointer active:scale-95 transition-transform"
          >
            <div className="w-12 h-12 rounded-full bg-[#141414] hover:bg-[#27272a] text-white flex items-center justify-center transition-colors">
              <CreditCard className="w-5.5 h-5.5 stroke-[2.2]" />
            </div>
            <span className="text-[14.5px] font-black text-[#141414] leading-tight">
              {isRw ? 'Kubikuza' : 'Withdraw'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenNotice}
            className="min-h-[48px] flex flex-col items-center justify-start gap-1.5 cursor-pointer active:scale-95 transition-transform"
          >
            <div className="w-12 h-12 rounded-full bg-[#dc2626] hover:bg-[#b91c1c] text-white flex items-center justify-center transition-colors">
              <Gift className="w-5.5 h-5.5 stroke-[2.2]" />
            </div>
            <span className="text-[14.5px] font-black text-[#141414] leading-tight">
              Bonus
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenSupport}
            className="min-h-[48px] flex flex-col items-center justify-start gap-1.5 cursor-pointer active:scale-95 transition-transform"
          >
            <div className="w-12 h-12 rounded-full bg-[#E4002B] hover:bg-[#B91C1C] text-white flex items-center justify-center transition-colors">
              <Headphones className="w-5.5 h-5.5 stroke-[2.2]" />
            </div>
            <span className="text-[14.5px] font-black text-[#141414] leading-tight">
              {isRw ? 'Ubufasha' : 'Service'}
            </span>
          </button>

          <a
            href={telegramGroup}
            target="_blank"
            rel="noreferrer"
            className="min-h-[48px] flex flex-col items-center justify-start gap-1.5 active:scale-95 transition-transform"
          >
            <div className="w-12 h-12 rounded-full bg-[#141414] hover:bg-[#27272a] text-white flex items-center justify-center transition-colors">
              <Send className="w-5.5 h-5.5 stroke-[2.2] -ml-0.5" />
            </div>
            <span className="text-[14.5px] font-black text-[#141414] leading-tight">
              Group
            </span>
          </a>
        </div>
      </div>

      {/* 2B. Compact Single-Line Rewards Strip */}
      <div className="px-4 mt-3">
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={onOpenGiftCode}
            className="min-h-[48px] px-3 py-2 rounded-2xl bg-white border border-[#f3dcdc] hover:border-[#E4002B] text-[#141414] text-[15px] font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Gift className="w-4.5 h-4.5 text-[#E4002B] shrink-0" />
            <span className="truncate">{isRw ? 'Kode' : 'Gift Code'}</span>
          </button>
          <button
            type="button"
            onClick={() => (onNavigate ? onNavigate('games') : onOpenLuckyWheel())}
            className="min-h-[48px] px-3 py-2 rounded-2xl bg-white border border-[#f3dcdc] hover:border-[#E4002B] text-[#E4002B] text-[15px] font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Gamepad2 className="w-4.5 h-4.5 shrink-0" />
            <span className="truncate">{isRw ? 'Imikino' : 'Play Room'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (onOpenCheckIn) {
                onOpenCheckIn();
              } else {
                void onDailyCheckIn();
              }
            }}
            className="min-h-[48px] px-3 py-2 rounded-2xl bg-white border border-[#f3dcdc] hover:border-[#E4002B] text-[#141414] text-[15px] font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <CalendarCheck className="w-4.5 h-4.5 text-[#B91C1C] shrink-0" />
            <span className="truncate">Check-in</span>
          </button>
        </div>
      </div>

      {/* 3. Two-Tab Switcher (Daily Income | My Units) */}
      <div className="px-4 mt-3.5">
        <div className="bg-white border border-[#f3dcdc] rounded-2xl p-1 grid grid-cols-2 gap-1">
          <button
            type="button"
            onClick={() => setIncomeTab('daily')}
            className={`min-h-[48px] py-2 px-2 rounded-xl text-[17.5px] font-black transition-colors cursor-pointer ${
              incomeTab === 'daily'
                ? 'bg-[#E4002B] text-white'
                : 'bg-white text-[#141414] hover:bg-[#fef2f2]'
            }`}
          >
            {isRw ? 'Inyungu ya Buri Munsi' : 'Daily Income'}
          </button>
          <button
            type="button"
            onClick={() => setIncomeTab('locking')}
            className={`min-h-[48px] py-2 px-2 rounded-xl text-[17.5px] font-black transition-colors cursor-pointer ${
              incomeTab === 'locking'
                ? 'bg-[#141414] text-white'
                : 'bg-white text-[#141414] hover:bg-[#fef2f2]'
            }`}
          >
            {isRw ? `Ibyanjye (${activeOnly.length})` : `My Units (${activeOnly.length})`}
          </button>
        </div>
      </div>

      {/* 4. VIP Product Cards (Top 3 Featured on Home; Full Catalog on Menu VIP Tab) */}
      {incomeTab === 'daily' ? (
        <div className="px-4 mt-3.5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sortedProducts.slice(0, 3).map((product) => {
              const title = isRw ? product.nameRw : product.nameEn;
              const imgSrc = getProductImage(product);
              const ownedQty = countOwnedForProduct(product.id);

              return (
                <div
                  key={product.id}
                  onClick={() => setSelectedProduct(product)}
                  className="bg-white rounded-3xl border border-[#f3dcdc] hover:border-[#E4002B] p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 cursor-pointer active:scale-[0.99]"
                >
                  <div className="space-y-3.5">
                    <h3 className="font-display text-[22px] font-black text-[#141414] text-center leading-snug">
                      VIP{product.vipLevel} {title}
                      {ownedQty > 0 ? ` (×${ownedQty})` : ''}
                    </h3>

                    <div className="w-full aspect-[16/10] rounded-2xl bg-[#141414] overflow-hidden border border-[#f3dcdc]">
                      <img
                        src={imgSrc}
                        alt={title}
                        referrerPolicy="no-referrer"
                        loading="eager"
                        decoding="async"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <span className="font-mono text-[27px] sm:text-[29px] font-black text-[#E4002B] tabular-nums tracking-tight whitespace-nowrap">
                        RWF {product.price.toLocaleString()}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedProduct(product);
                        }}
                        className="min-h-[48px] px-6 py-2.5 rounded-full bg-[#E4002B] hover:bg-[#B91C1C] text-white font-black text-[16.5px] uppercase tracking-wide whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                      >
                        {isRw ? 'GURA UBU' : 'BUY NOW'}
                      </button>
                    </div>
                  </div>

                  <div className="pt-3.5 border-t border-[#f3dcdc] space-y-2 text-[17.5px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#52525b] font-semibold">
                        {isRw ? 'Igihe:' : 'Term:'}
                      </span>
                      <span className="font-mono font-extrabold text-[#141414] tabular-nums">
                        {product.cycleDays}-day
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#52525b] font-semibold">
                        {isRw ? 'Inyungu ku munsi:' : 'Daily income:'}
                      </span>
                      <span className="font-mono font-extrabold text-[#141414] tabular-nums">
                        RWF {product.dailyIncome.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#52525b] font-semibold">
                        {isRw ? 'Inyungu yose:' : 'Total income:'}
                      </span>
                      <span className="font-mono font-black text-[#E4002B] tabular-nums">
                        RWF {product.totalIncome.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {sortedProducts.length > 3 && (
            <button
              type="button"
              onClick={onNavigateToProducts}
              className="w-full min-h-[56px] py-3.5 px-6 rounded-full bg-[#E4002B] hover:bg-[#B91C1C] active:scale-[0.99] text-white font-black text-[17.5px] uppercase tracking-wide flex items-center justify-center gap-2.5 shadow-sm cursor-pointer transition-all"
            >
              <span>
                {isRw
                  ? `Reba ibicuruzwa byose (${sortedProducts.length} VIP)`
                  : `View All ${sortedProducts.length} VIP Menu`}
              </span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </div>
      ) : (
        <div className="px-4 mt-3.5 space-y-3.5">
          {activeOnly.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#f3dcdc] p-6 text-center space-y-4">
              <h3 className="text-[20px] font-black text-[#141414]">
                {isRw ? 'Nta gikoresho uragura' : 'No Active KFC Units Yet'}
              </h3>
              <p className="text-[15.5px] font-semibold text-[#52525b] leading-relaxed">
                {isRw
                  ? 'Gura VIP1 (RWF 3,500 -> +500/munsi mu minsi 365) cyangwa ukoreshe kode y’impano.'
                  : 'Activate VIP1 (RWF 3,500 -> +500/day · 365 days) for automated 24h returns, or redeem a gift code.'}
              </p>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setIncomeTab('daily')}
                  className="min-h-[48px] py-2.5 px-3 rounded-full bg-[#E4002B] hover:bg-[#B91C1C] text-white font-black text-[15px] cursor-pointer"
                >
                  {isRw ? 'Reba VIP1–VIP10' : 'Browse VIP Plans'}
                </button>
                <button
                  type="button"
                  onClick={onOpenGiftCode}
                  className="min-h-[48px] py-2.5 px-3 rounded-full bg-[#fef2f2] border border-[#E4002B] text-[#E4002B] font-black text-[15px] cursor-pointer"
                >
                  {isRw ? 'Akira Impano' : 'Redeem Code'}
                </button>
              </div>
            </div>
          ) : (
            activeOnly.map((inv) => (
              <div
                key={inv.id}
                className="bg-white rounded-2xl border border-[#f3dcdc] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-sm font-black uppercase tracking-wider text-[#E4002B] block">
                      VIP{inv.vipLevel} · {inv.daysRemaining}/{inv.cycleDays}d
                    </span>
                    <h4 className="text-[18px] font-black text-[#141414] truncate">
                      {inv.productName}
                    </h4>
                  </div>
                  <span className="text-xs font-black text-[#16a34a] uppercase tracking-wider shrink-0">
                    Active
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2.5 border-t border-[#f3dcdc] text-[15.5px]">
                  <span className="font-mono font-black text-[#E4002B] flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    <span>+RWF {inv.dailyIncome.toLocaleString()} / 24h</span>
                  </span>
                  <span className="font-mono font-extrabold text-[#141414]">
                    Earned: RWF {(inv.totalIncomeEarned || 0).toLocaleString()}
                  </span>
                </div>
              </div>
            ))
          )}

          <button
            type="button"
            onClick={onNavigateToTasks}
            className="w-full min-h-[52px] py-3 px-5 rounded-full bg-[#141414] hover:bg-[#27272a] text-white font-black text-[15.5px] flex items-center justify-between cursor-pointer"
          >
            <span>{isRw ? 'Jya mu Gikoni Cyanjye & 24h Auto' : 'Open My Kitchen & 24h Auto'}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Official KFC Service Guarantee Bar */}
      <div className="px-4 mt-5">
        <div className="rounded-2xl bg-white border border-[#f3dcdc] px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="w-5 h-5 text-[#E4002B] shrink-0" />
            <div className="min-w-0">
              <p className="text-[15px] font-black text-[#141414] truncate">
                {isRw ? 'KFC Rwanda · Serivisi Yemewe 24/7' : 'KFC Rwanda · Verified Member Platform'}
              </p>
              <p className="text-[13.5px] font-semibold text-[#64748b] truncate">
                MTN MoMo · Airtel Money · Paypack · IntouchPay
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenAbout}
            className="text-sm font-black text-[#E4002B] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isRw ? 'Amategeko' : 'About'}
          </button>
        </div>
      </div>

      {/* Purchase Confirmation Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-5 shadow-2xl space-y-4 border-t-4 sm:border border-[#E4002B]">
            <div className="flex items-center justify-between border-b border-[#f3dcdc] pb-3">
              <h3 className="font-display text-2xl font-black text-[#141414]">
                {isRw ? 'Emeza Kugura KFC' : 'Confirm KFC Purchase'}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="w-10 h-10 rounded-full bg-[#fef2f2] border border-[#fecaca] flex items-center justify-center text-[#E4002B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-4 bg-[#faf7f5] rounded-2xl p-3.5 border border-[#f3dcdc]">
              <img
                src={getProductImage(selectedProduct)}
                alt={selectedProduct.nameEn}
                className="w-22 h-18 rounded-xl bg-white border border-[#f3dcdc] object-cover shrink-0"
              />
              <div className="min-w-0">
                <span className="text-sm font-black text-[#E4002B] block">
                  VIP{selectedProduct.vipLevel}
                </span>
                <p className="font-extrabold text-[17px] text-[#141414] truncate">
                  {isRw ? selectedProduct.nameRw : selectedProduct.nameEn}
                </p>
                <p className="font-mono text-xl font-black text-[#E4002B] mt-0.5">
                  RWF {selectedProduct.price.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="space-y-3 text-[16.5px] bg-white border border-[#f3dcdc] rounded-2xl p-4">
              <div className="flex justify-between">
                <span className="text-[#52525b] font-semibold">
                  {isRw ? 'Amafaranga ufite:' : 'Account balance:'}
                </span>
                <span className="font-mono font-extrabold text-[#141414]">
                  RWF {user.balance.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52525b] font-semibold">
                  {isRw ? 'Inyungu ku munsi:' : 'Daily income:'}
                </span>
                <span className="font-mono font-black text-[#E4002B]">
                  +RWF {selectedProduct.dailyIncome.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52525b] font-semibold">
                  {isRw ? 'Igihe:' : 'Duration:'}
                </span>
                <span className="font-mono font-extrabold text-[#141414]">
                  {selectedProduct.cycleDays} {isRw ? 'iminsi' : 'days'}
                </span>
              </div>
            </div>

            {user.balance < selectedProduct.price && (
              <div className="p-3.5 rounded-xl bg-[#fef2f2] border border-[#E4002B] text-[#B91C1C] text-[15px] font-extrabold flex items-center gap-2">
                <Zap className="w-5 h-5 shrink-0" />
                <span>
                  {isRw
                    ? `Ukeneye kongeraho RWF ${(selectedProduct.price - user.balance).toLocaleString()} kugira ngo ugure.`
                    : `Deposit RWF ${(selectedProduct.price - user.balance).toLocaleString()} more to activate this unit.`}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={handleConfirmPurchase}
              className="w-full h-[54px] rounded-full bg-[#E4002B] hover:bg-[#B91C1C] text-white font-black text-[17.5px] uppercase tracking-wider cursor-pointer transition-all active:scale-[0.99] flex items-center justify-center gap-2 shadow-md"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>
                {user.balance < selectedProduct.price
                  ? isRw
                    ? 'Banza Ubitse (Deposit)'
                    : 'Go to Deposit'
                  : isRw
                    ? 'Emeza Kugura Ubu'
                    : 'Confirm Purchase'}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
