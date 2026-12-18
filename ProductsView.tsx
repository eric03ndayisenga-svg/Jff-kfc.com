import React, { useState } from 'react';
import { ChevronRight, X, Zap } from 'lucide-react';
import { UserAccount, VIPProduct, InvestmentRecord, Language } from '../types';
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
} from '../assets/images';
import { MemberTopBar } from './MemberTopBar';
import { TabType } from './Navigation';

interface ProductsViewProps {
  user: UserAccount;
  products: VIPProduct[];
  activeInvestments: InvestmentRecord[];
  onInvest: (product: VIPProduct) => void;
  onOpenDeposit: () => void;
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

export const ProductsView: React.FC<ProductsViewProps> = ({
  user,
  products,
  activeInvestments,
  onInvest,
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
  const [selectedProduct, setSelectedProduct] = useState<VIPProduct | null>(null);
  const [showMyProducts, setShowMyProducts] = useState<boolean>(false);
  const [tierFilter, setTierFilter] = useState<'all' | 'starter' | 'growth' | 'flagship'>('all');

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

  const activeOnly = activeInvestments.filter((inv) => inv.status === 'active');
  const totalProductRevenue = activeInvestments.reduce(
    (sum, inv) => sum + (inv.totalIncomeEarned || 0),
    0
  );

  const countOwnedForProduct = (productId: string) =>
    activeInvestments.filter((inv) => inv.productId === productId).length;

  const sortedProducts = [...products]
    .sort((a, b) => a.vipLevel - b.vipLevel)
    .filter((p) => {
      if (tierFilter === 'starter') return p.vipLevel >= 1 && p.vipLevel <= 3;
      if (tierFilter === 'growth') return p.vipLevel >= 4 && p.vipLevel <= 6;
      if (tierFilter === 'flagship') return p.vipLevel >= 7;
      return true;
    });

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

      {/* 1. Clean Header Row */}
      <div className="px-5 pt-4 pb-3.5 bg-white border-b border-[#f3dcdc]">
        <h1 className="font-display text-[33px] font-black tracking-tight text-[#141414] leading-tight">
          {isRw ? 'Menu VIP ya KFC' : 'KFC Menu VIP'}
        </h1>
      </div>

      {/* 2. Revenue Banner */}
      <div className="px-4 mt-4 mb-4">
        <div className="rounded-3xl overflow-hidden min-h-[112px] shadow-sm bg-gradient-to-r from-[#E4002B] via-[#C8102E] to-[#141414] px-6 py-4 flex items-center justify-between text-white">
          <button
            type="button"
            onClick={() => setShowMyProducts((prev) => !prev)}
            className="text-left cursor-pointer group"
          >
            <span className="font-mono text-[31px] font-black block leading-none tabular-nums">
              {activeOnly.length}
            </span>
            <span className="text-[16.5px] font-extrabold text-white flex items-center gap-0.5 mt-2 group-hover:underline">
              <span>{isRw ? 'Ibyanjye' : 'My Product'}</span>
              <ChevronRight className="w-4.5 h-4.5" />
            </span>
          </button>

          <div className="text-right">
            <span className="font-mono text-[28px] font-black block leading-none tabular-nums">
              RWF {totalProductRevenue.toLocaleString()}
            </span>
            <span className="text-[16.5px] font-extrabold text-white flex items-center justify-end gap-0.5 mt-2">
              <span>{isRw ? 'Inyungu zose' : 'Total revenue'}</span>
            </span>
          </div>
        </div>

        {/* Expandable Active Units Panel */}
        {showMyProducts && (
          <div className="mt-3 bg-white rounded-2xl border border-[#f3dcdc] p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[15px] font-black uppercase tracking-wider text-[#E4002B]">
                {isRw ? 'Ibikoresho byawe bikora' : 'Active KFC Units'} ({activeOnly.length})
              </span>
              <button
                type="button"
                onClick={() => setShowMyProducts(false)}
                className="text-sm font-extrabold text-[#E4002B] hover:underline cursor-pointer"
              >
                {isRw ? 'Funga' : 'Close'}
              </button>
            </div>
            {activeOnly.length === 0 ? (
              <p className="text-[15px] font-semibold text-[#52525b] py-1.5 leading-relaxed">
                {isRw
                  ? 'Nta gicuruzwa cya KFC uragura. Gura VIP1 KFC Zinger Burger & Fries Combo (RWF 3,500 -> +500 RWF/munsi mu minsi 365) utangire kwinjiza buri munsi!'
                  : 'No active KFC units yet. Purchase VIP1 KFC Zinger Burger & Fries Combo (RWF 3,500 -> +500 RWF/day · 365 days) below to earn daily.'}
              </p>
            ) : (
              <div className="space-y-2">
                {activeOnly.map((inv) => (
                  <div
                    key={inv.id}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-[#faf7f5] border border-[#f3dcdc]"
                  >
                    <div className="min-w-0">
                      <p className="text-[15px] font-extrabold text-[#141414] truncate">
                        VIP{inv.vipLevel} · {inv.productName}
                      </p>
                      <p className="text-[14px] text-[#B91C1C] font-mono font-bold">
                        +RWF {inv.dailyIncome.toLocaleString()}/day · {inv.daysRemaining}/{inv.cycleDays}d
                      </p>
                    </div>
                    <span className="text-xs font-black text-[#16a34a] uppercase tracking-wider shrink-0">
                      Active
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 2B. VIP Tier Segmented Filter */}
      <div className="px-4 mb-3.5">
        <div className="bg-white border border-[#f3dcdc] rounded-2xl p-1 grid grid-cols-4 gap-1 text-[14px] font-black">
          {(
            [
              { id: 'all', label: isRw ? 'Byose' : 'All VIP' },
              { id: 'starter', label: 'VIP 1–3' },
              { id: 'growth', label: 'VIP 4–6' },
              { id: 'flagship', label: 'VIP 7–10' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTierFilter(t.id)}
              className={`min-h-[40px] py-2 px-1 rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                tierFilter === t.id
                  ? 'bg-[#E4002B] text-white'
                  : 'text-[#475569] hover:text-[#E4002B]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3. KFC VIP Product Cards */}
      <div className="px-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        {sortedProducts.map((product) => {
          const title = isRw ? product.nameRw : product.nameEn;
          const ownedQty = countOwnedForProduct(product.id);
          const imgSrc = getProductImage(product);

          return (
            <div
              key={product.id}
              onClick={() => setSelectedProduct(product)}
              className="bg-white rounded-3xl border border-[#f3dcdc] hover:border-[#E4002B] p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 cursor-pointer active:scale-[0.99]"
            >
              <div className="space-y-3.5">
                <h2 className="font-display text-[22px] font-black text-[#141414] text-center leading-snug">
                  VIP{product.vipLevel} {title}
                  {ownedQty > 0 ? ` (×${ownedQty})` : ''}
                </h2>

                <div className="w-full aspect-[16/10] rounded-2xl bg-[#141414] overflow-hidden border border-[#f3dcdc]">
                  <img
                    src={imgSrc}
                    alt={title}
                    referrerPolicy="no-referrer"
                    loading={product.vipLevel <= 4 ? 'eager' : 'lazy'}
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
                    className="min-h-[48px] px-6 py-2.5 rounded-full bg-[#E4002B] hover:bg-[#B91C1C] text-white text-[16.5px] font-black tracking-wide uppercase whitespace-nowrap shrink-0 cursor-pointer transition-colors"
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
                    {isRw ? 'Mu minsi 30:' : '30-day est.:'}
                  </span>
                  <span className="font-mono font-extrabold text-[#141414] tabular-nums">
                    RWF {(product.dailyIncome * 30).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#52525b] font-semibold">
                    {isRw ? 'Inyungu yose:' : 'Total income:'}
                  </span>
                  <span className="font-mono font-black text-[#E4002B] tabular-nums">
                    RWF {product.totalIncome.toLocaleString()} (
                    {Math.round((product.totalIncome / Math.max(1, product.price)) * 100)}%)
                  </span>
                </div>
              </div>
            </div>
          );
        })}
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
                  {isRw ? 'Mu minsi 30:' : '30-day return:'}
                </span>
                <span className="font-mono font-extrabold text-[#141414] tabular-nums">
                  +RWF {(selectedProduct.dailyIncome * 30).toLocaleString()}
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
              className="w-full h-[54px] rounded-full bg-[#E4002B] hover:bg-[#B91C1C] text-white font-black text-[17.5px] uppercase tracking-wider cursor-pointer transition-all active:scale-[0.99] shadow-md"
            >
              {user.balance < selectedProduct.price
                ? isRw
                  ? 'Banza Ubitse (Recharge)'
                  : 'Go to Deposit'
                : isRw
                  ? 'Emeza Kugura Ubu'
                  : 'Confirm Purchase'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
