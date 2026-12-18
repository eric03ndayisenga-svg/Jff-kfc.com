import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CreditCard,
  CheckCircle2,
  X,
  AlertCircle,
  Zap,
  Wallet,
  Menu,
  Loader2,
} from 'lucide-react';
import { UserAccount, AdminSettings, WithdrawRequest, Language } from '../types';
import { kfcWithdrawVault } from '../assets/images';

interface WithdrawModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitWithdraw: (
    amount: number,
    method: 'mtn' | 'airtel',
    recipientPhone: string,
    recipientName: string
  ) => Promise<WithdrawRequest | null>;
  onSavePayoutAccount?: (
    method: 'mtn' | 'airtel',
    phone: string,
    name: string
  ) => Promise<boolean>;
  onOpenRecords?: () => void;
  hasOwnedDevice?: boolean;
  user: UserAccount;
  adminSettings: AdminSettings;
  withdrawRequests?: WithdrawRequest[];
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

export const WithdrawModal: React.FC<WithdrawModalProps> = ({
  isOpen,
  onClose,
  onSubmitWithdraw,
  onSavePayoutAccount,
  onOpenRecords,
  hasOwnedDevice = false,
  user,
  adminSettings,
  withdrawRequests = [],
  language,
}) => {
  const isRw = language === 'rw';
  const minWithdraw = adminSettings.minWithdrawal || 1000;
  const feePercent = adminSettings.withdrawalFeePercent ?? 4;
  const gatewayLabel =
    adminSettings.paymentGatewayMode === 'paypack_auto' ? 'Paypack' : 'IntouchPay';
  const isAutoPayout =
    (adminSettings.paymentGatewayMode === 'intouch_auto' ||
      adminSettings.paymentGatewayMode === 'paypack_auto') &&
    Boolean(adminSettings.autoDisburseIntouchWithdrawals);

  const [amountInput, setAmountInput] = useState<string>('');
  const [method, setMethod] = useState<'mtn' | 'airtel'>(user.payoutMethod || 'mtn');
  const [recipientPhone, setRecipientPhone] = useState<string>(user.payoutPhone || '');
  const [recipientName, setRecipientName] = useState<string>(user.payoutName || '');
  const [showBindCard, setShowBindCard] = useState<boolean>(false);
  const [cardError, setCardError] = useState<string | null>(null);
  const [savingCard, setSavingCard] = useState<boolean>(false);

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submittedRequest, setSubmittedRequest] = useState<WithdrawRequest | null>(null);

  useEffect(() => {
    if (isOpen) {
      setMethod(user.payoutMethod || 'mtn');
      setRecipientPhone(user.payoutPhone || '');
      setRecipientName(user.payoutName || '');
      setError(null);
      setCardError(null);
      setSubmittedRequest(null);
    }
  }, [isOpen, user.payoutMethod, user.payoutPhone, user.payoutName]);

  const todayWithdrawCount = useMemo(() => {
    const todayEnGb = new Date().toLocaleDateString('en-GB');
    const todayIso = new Date().toISOString().split('T')[0];
    return withdrawRequests.filter((w) => {
      if (w.status === 'rejected') return false;
      const ts = String(w.timestamp || '');
      return ts.startsWith(todayEnGb) || ts.startsWith(todayIso);
    }).length;
  }, [withdrawRequests]);

  if (!isOpen) return null;

  const parsedAmount = Math.floor(Number(amountInput) || 0);
  const fee = Math.round((parsedAmount * feePercent) / 100);
  const netAmount = Math.max(0, parsedAmount - fee);

  const unlockedReferralAvailable = Math.max(
    0,
    (user.teamCommission || 0) - (user.totalWithdrawn || 0)
  );
  const maxWithdrawable = hasOwnedDevice
    ? user.balance
    : Math.min(user.balance, unlockedReferralAvailable);

  const hasSavedCard = Boolean(
    (user.payoutPhone && user.payoutPhone.trim().length >= 9) ||
      (recipientPhone && recipientPhone.trim().length >= 9 && !showBindCard)
  );

  const isAmountValid =
    parsedAmount >= minWithdraw && parsedAmount <= user.balance && hasSavedCard;

  const normalizePhone = (raw: string) => {
    let clean = raw.trim().replace(/[\s\-()]+/g, '');
    if (clean.startsWith('+250')) clean = '0' + clean.slice(4);
    else if (clean.startsWith('250') && clean.length >= 12) clean = '0' + clean.slice(3);
    else if (clean.length === 9 && clean.startsWith('7')) clean = '0' + clean;
    return clean;
  };

  const handleSaveCard = async (e: React.FormEvent) => {
    e.preventDefault();
    setCardError(null);
    const cleanPhone = normalizePhone(recipientPhone);
    if (!/^07[2389]\d{7}$/.test(cleanPhone)) {
      setCardError(
        isRw
          ? 'Shyiramo numero ya MoMo / Airtel nyayo (078XXXXXXX).'
          : 'Enter a valid 10-digit Rwanda mobile number (e.g. 078XXXXXXX).'
      );
      return;
    }
    if (recipientName.trim().length < 2) {
      setCardError(
        isRw ? "Andika amazina ya nyir'iyi numero." : 'Enter account holder name.'
      );
      return;
    }

    setSavingCard(true);
    try {
      if (onSavePayoutAccount) {
        const ok = await onSavePayoutAccount(method, cleanPhone, recipientName.trim());
        if (!ok) {
          setCardError(isRw ? 'Ntibyakunze kubika konti.' : 'Could not bind card.');
          return;
        }
      }
      setRecipientPhone(cleanPhone);
      setShowBindCard(false);
    } finally {
      setSavingCard(false);
    }
  };

  const handleConfirmWithdraw = async () => {
    setError(null);

    if (!hasOwnedDevice && parsedAmount > maxWithdrawable) {
      setError(
        isRw
          ? 'Kugira ngo ubikuze Welcome Bonus (RWF 1,750), ugomba kuba ufite byibuze igicuruzwa kimwe waguze (VIP1+).'
          : 'To withdraw your Welcome Bonus (RWF 1,750), you must first purchase at least one KFC VIP unit (VIP1+).'
      );
      return;
    }

    if (parsedAmount < minWithdraw) {
      setError(
        isRw
          ? `Amafaranga make yo kubikuza ni RWF ${minWithdraw.toLocaleString()}.`
          : `Minimum withdrawal amount is RWF ${minWithdraw.toLocaleString()}.`
      );
      return;
    }

    if (parsedAmount > user.balance) {
      setError(
        isRw
          ? 'Amafaranga ufite kuri konti ntabwo ahagije.'
          : 'Insufficient account balance.'
      );
      return;
    }

    const cleanPhone = normalizePhone(recipientPhone || user.payoutPhone || '');
    if (!/^07[2389]\d{7}$/.test(cleanPhone)) {
      setShowBindCard(true);
      setError(
        isRw
          ? 'Banza uhitemo cyangwa wandike numero ya MoMo / Airtel yo kwakiriraho.'
          : 'Please bind a valid MoMo or Airtel receiving number first.'
      );
      return;
    }

    const holder = (recipientName || user.payoutName || 'KFC Member').trim();

    setIsSubmitting(true);
    try {
      const result = await onSubmitWithdraw(parsedAmount, method, cleanPhone, holder);
      if (result) {
        setSubmittedRequest(result);
        setAmountInput('');
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isRw
            ? 'Ntibyakunze kubikuza. Ongera ugerageze.'
            : 'Withdrawal submission failed.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-white sm:bg-[#141414]/60 sm:backdrop-blur-xs flex sm:items-center justify-center sm:p-4 animate-in fade-in">
      <div className="w-full h-full sm:h-auto sm:max-w-md sm:max-h-[94vh] bg-white sm:rounded-2xl flex flex-col overflow-hidden sm:shadow-2xl font-sans relative">
        {/* Clean Member Top Bar matching reference */}
        <div className="bg-white border-b border-[#f3dcdc] px-5 py-3.5 flex items-center justify-between shrink-0">
          <span className="text-[17px] font-black tracking-[0.22em] text-[#141414] uppercase select-none">
            KFC MEMBER
          </span>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onOpenRecords) onOpenRecords();
              }}
              aria-label="Withdrawal records"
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

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 pt-4 pb-6 space-y-6 bg-white">
          {/* Bespoke KFC Payout Visual Hero Banner */}
          <div className="relative h-[138px] rounded-2xl overflow-hidden bg-[#141414] border border-[#f3dcdc] shadow-xs">
            <img
              src={kfcWithdrawVault}
              alt="KFC Express Withdrawal Hub"
              referrerPolicy="no-referrer"
              loading="eager"
              decoding="async"
              className="w-full h-full object-cover object-center opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/20" />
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
                    WITHDRAW
                  </span>
                </div>
                <h2 className="text-[31px] font-black tracking-tight leading-none mt-1">
                  {isRw ? 'Kubikuza' : 'Withdraw'}
                </h2>
              </div>
              <span className="text-[13px] font-mono font-bold bg-white/15 border border-white/25 px-3 py-1 rounded-full backdrop-blur-xs">
                24/7 · {feePercent}% Fee
              </span>
            </div>
          </div>

          {submittedRequest ? (
            <div className="bg-[#faf7f5] rounded-2xl border border-[#fecaca] p-6 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#E4002B] text-white mx-auto flex items-center justify-center shadow-sm">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h3 className="text-xl font-black text-[#141414]">
                {submittedRequest.status === 'approved'
                  ? isRw
                    ? 'Amafaranga Yoherejwe Ako Kanya!'
                    : 'Payout Sent Automatically!'
                  : isRw
                    ? 'Ubusabe Bwoherejwe (Pending)'
                    : 'Withdrawal Request Submitted'}
              </h3>
              <p className="text-[14.5px] font-semibold text-slate-600 leading-relaxed">
                {submittedRequest.status === 'approved'
                  ? isRw
                    ? `RWF ${submittedRequest.netAmount.toLocaleString()} yoherejwe kuri ${submittedRequest.recipientPhone} binyuze kuri ${submittedRequest.gateway === 'paypack' ? 'Paypack' : gatewayLabel}.`
                    : `Net payout RWF ${submittedRequest.netAmount.toLocaleString()} has been sent automatically via ${submittedRequest.gateway === 'paypack' ? 'Paypack' : gatewayLabel} to ${submittedRequest.recipientPhone}.`
                  : isRw
                    ? `RWF ${submittedRequest.netAmount.toLocaleString()} izoherezwa kuri ${submittedRequest.recipientPhone} nyuma yo kwemezwa.`
                    : `Net payout RWF ${submittedRequest.netAmount.toLocaleString()} will be credited to ${submittedRequest.recipientPhone}.`}
              </p>
              {submittedRequest.gatewayMessage && (
                <p className="text-xs font-mono font-bold text-[#B91C1C] bg-white px-3 py-2 rounded-lg border border-[#fecaca]">
                  {submittedRequest.gatewayMessage}
                </p>
              )}
              <button
                type="button"
                onClick={onClose}
                className="w-full h-[50px] rounded-lg bg-[#E4002B] hover:bg-[#B91C1C] text-white font-extrabold text-[13.5px] tracking-[0.12em] uppercase cursor-pointer"
              >
                {isRw ? 'Subira Inyuma' : 'Done'}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Available Balance Summary */}
              <div className="space-y-1">
                <span className="text-[13px] font-bold tracking-[0.14em] text-slate-500 uppercase block">
                  {isRw ? 'AMAFARANGA ASIGAYE' : 'AVAILABLE BALANCE'}
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-[15px] font-bold text-slate-500 uppercase">RWF</span>
                  <span className="text-[36px] font-black text-[#141414] tabular-nums leading-none">
                    {user.balance.toLocaleString()}
                  </span>
                </div>
              </div>

              {isAutoPayout && (
                <div className="p-3.5 rounded-lg bg-[#fef2f2] border border-[#fecaca] flex items-center gap-2.5 text-[#B91C1C]">
                  <Zap className="w-4.5 h-4.5 shrink-0" />
                  <span className="text-sm font-extrabold leading-snug">
                    {isRw
                      ? `Kubikuza Automatic 24/7 binyuze kuri ${gatewayLabel} birafunguye!`
                      : `24/7 Automatic MoMo Payout via ${gatewayLabel} is active!`}
                  </span>
                </div>
              )}

              {/* Section 1: KONTI YO KUBIKUZA */}
              <div className="space-y-3">
                <div className="pb-2 border-b border-[#f3dcdc] flex items-center gap-2">
                  <span className="w-1.5 h-4 bg-[#E4002B] shrink-0" />
                  <span className="text-[14px] font-extrabold tracking-[0.12em] text-[#141414] uppercase">
                    {isRw ? 'KONTI YO KUBIKUZA' : 'WITHDRAWAL ACCOUNT'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setShowBindCard(true)}
                  className="w-full rounded-lg border border-[#f3dcdc] hover:border-[#E4002B] bg-white px-4 py-4 flex items-center justify-between gap-3 transition-colors cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <CreditCard className="w-5.5 h-5.5 text-[#E4002B] shrink-0" />
                    {hasSavedCard ? (
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-[16px] font-extrabold text-[#141414] uppercase leading-tight">
                          {method.toUpperCase()}
                        </div>
                        <div className="font-mono text-[16px] font-bold text-[#141414] tabular-nums">
                          {normalizePhone(recipientPhone || user.payoutPhone || '')}
                        </div>
                        {(recipientName || user.payoutName) && (
                          <div className="text-[14.5px] font-medium text-slate-600 truncate">
                            {recipientName || user.payoutName}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="min-w-0">
                        <div className="text-[16px] font-bold text-[#141414]">
                          {isRw ? 'Shyiraho Konti ya MoMo' : 'Add MoMo / Airtel Account'}
                        </div>
                        <div className="text-[14px] text-slate-500">
                          {isRw ? 'Kanda hano wandike numero' : 'Tap here to bind payout phone'}
                        </div>
                      </div>
                    )}
                  </div>
                  <ArrowRight className="w-4.5 h-4.5 text-slate-400 shrink-0" />
                </button>
              </div>

              {/* Section 2: AMAFARANGA YO KUBIKUZA */}
              <div className="space-y-3">
                <div className="pb-2 border-b border-[#f3dcdc] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-4 bg-[#E4002B] shrink-0" />
                    <span className="text-[14px] font-extrabold tracking-[0.12em] text-[#141414] uppercase">
                      {isRw ? 'AMAFARANGA YO KUBIKUZA' : 'WITHDRAWAL AMOUNT'}
                    </span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[13px] font-semibold text-slate-500 block leading-tight">
                      {isRw ? 'Ubwishyu' : 'Fee'}
                    </span>
                    <span className="text-[15px] font-bold text-[#141414] tabular-nums">
                      {feePercent}%
                    </span>
                  </div>
                </div>

                <div className="flex items-center h-[58px] border border-[#f3dcdc] focus-within:border-[#E4002B] rounded-lg px-4 bg-white transition-colors">
                  <span className="text-sm font-bold text-slate-500 mr-3 uppercase tracking-wider shrink-0">
                    RWF
                  </span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={minWithdraw}
                    value={amountInput}
                    onChange={(e) => {
                      setAmountInput(e.target.value);
                      setError(null);
                    }}
                    placeholder={isRw ? 'Andika amafaranga yo kubikuza' : 'Enter withdrawal amount'}
                    className="w-full text-[18px] font-bold text-[#141414] placeholder:text-slate-400 placeholder:font-normal focus:outline-none tabular-nums bg-transparent"
                  />
                </div>

                <div className="space-y-1.5 text-[14.5px] font-semibold text-slate-500">
                  <div className="flex items-center justify-between">
                    <span>
                      {isRw
                        ? `Byibuze ${minWithdraw.toLocaleString()}`
                        : `Minimum ${minWithdraw.toLocaleString()}`}
                    </span>
                    {parsedAmount > 0 && (
                      <span className="font-mono font-bold text-[#141414] tabular-nums">
                        {isRw ? 'Ayakiriwe:' : 'Net:'} RWF {netAmount.toLocaleString()}
                      </span>
                    )}
                  </div>
                  <div>
                    {isRw
                      ? `Uyu munsi: ${todayWithdrawCount}/10`
                      : `Today: ${todayWithdrawCount}/10`}
                  </div>
                </div>
              </div>

              {error && (
                <div className="px-4 py-3.5 rounded-lg bg-rose-50 border border-rose-200 text-[#B91C1C] text-[15px] font-bold flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Section 3: AMABWIRIZA YO KUBIKUZA */}
              <div className="pt-2 border-t border-[#f3dcdc] space-y-3.5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[#E4002B]">
                    <MosaicGridIcon className="w-4 h-4" />
                    <span className="text-[14px] font-extrabold tracking-[0.14em] uppercase">
                      {isRw ? 'AMABWIRIZA YO KUBIKUZA' : 'WITHDRAWAL INSTRUCTIONS'}
                    </span>
                  </div>
                  <p className="text-[15px] font-semibold text-slate-600">
                    Withdrawal Instructions
                  </p>
                </div>

                <ol className="space-y-3 text-[15.5px] text-slate-600 leading-relaxed">
                  <li>
                    1. The minimum withdrawal amount is {minWithdraw.toLocaleString()} RWF; maximum
                    per request is 5,000,000 RWF.
                  </li>
                  <li>2. Withdrawals can be made 24 hours a day via MTN MoMo or Airtel Money.</li>
                  <li>
                    3. You may submit up to 10 withdrawals per day cleanly from your Member wallet.
                  </li>
                  <li>
                    4. A {feePercent}% withdrawal processing fee will be deducted on settlement.
                  </li>
                  <li>
                    5. Withdrawals are typically processed promptly after review (or instantly when
                    automatic gateway is active).
                  </li>
                  <li>
                    6. Please ensure that the withdrawal account information you provide is
                    accurate. Incorrect account details may delay or fail the payout.
                  </li>
                  <li>
                    7. To protect the interests of the platform and its members, withdrawing your
                    Welcome Bonus requires owning at least one active KFC VIP unit (VIP1+).
                  </li>
                  <li>
                    8. If you encounter any issues, please contact the platform’s customer service
                    team promptly.
                  </li>
                </ol>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Bottom CTA matching Screenshot 1 & 3 */}
        {!submittedRequest && (
          <div className="px-5 py-3.5 bg-white border-t border-[#f3dcdc] shrink-0">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleConfirmWithdraw}
              className={`w-full h-[56px] rounded-lg font-extrabold text-[16px] tracking-[0.12em] uppercase transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60 ${
                isAmountValid
                  ? 'bg-[#E4002B] hover:bg-[#B91C1C] text-white shadow-sm'
                  : 'bg-[#fca5a5] hover:bg-[#f87171] text-white'
              }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>{isRw ? 'BIRAKORWA...' : 'SUBMITTING...'}</span>
                </>
              ) : (
                <span>{isRw ? 'EMEZA KUBIKUZA' : 'CONFIRM WITHDRAWAL'}</span>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Inline Bind Bank Card Drawer */}
      {showBindCard && (
        <div className="fixed inset-0 z-60 bg-[#141414]/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-md bg-white border-t-4 border-[#E4002B] rounded-t-2xl sm:rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#f3dcdc] pb-3">
              <h3 className="text-lg font-black text-[#141414]">
                {isRw ? 'Shyiraho Konti yo Kwakiriraho' : 'Bind MoMo / Airtel Account'}
              </h3>
              <button
                type="button"
                onClick={() => setShowBindCard(false)}
                className="w-9 h-9 rounded-full bg-[#fef2f2] border border-[#fecaca] flex items-center justify-center text-[#E4002B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCard} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setMethod('mtn')}
                  className={`h-[46px] rounded-lg border text-[13.5px] font-extrabold cursor-pointer ${
                    method === 'mtn'
                      ? 'bg-[#E4002B] text-white border-[#E4002B]'
                      : 'bg-white text-[#334155] border-[#f3dcdc]'
                  }`}
                >
                  MTN MoMo (078/079)
                </button>
                <button
                  type="button"
                  onClick={() => setMethod('airtel')}
                  className={`h-[46px] rounded-lg border text-[13.5px] font-extrabold cursor-pointer ${
                    method === 'airtel'
                      ? 'bg-[#141414] text-white border-[#141414]'
                      : 'bg-white text-[#334155] border-[#f3dcdc]'
                  }`}
                >
                  Airtel Money (072/073)
                </button>
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">
                  {isRw ? 'Numero ya Telefone' : 'Mobile Money Number'}
                </label>
                <input
                  type="tel"
                  value={recipientPhone}
                  onChange={(e) => setRecipientPhone(e.target.value)}
                  placeholder="078XXXXXXX"
                  className="w-full h-[50px] px-3.5 rounded-lg border border-[#f3dcdc] font-mono font-bold text-[16px] text-[#141414] focus:outline-none focus:border-[#E4002B]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">
                  {isRw ? 'Amazina ya nyir’iyi numero' : 'Account Holder Name'}
                </label>
                <input
                  type="text"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder={isRw ? 'Urugero: Jean Paul' : 'e.g. Jean Paul'}
                  className="w-full h-[50px] px-3.5 rounded-lg border border-[#f3dcdc] text-[15.5px] font-bold text-[#141414] focus:outline-none focus:border-[#E4002B]"
                  required
                />
              </div>

              {cardError && (
                <p className="text-xs font-bold text-[#E4002B]">{cardError}</p>
              )}

              <button
                type="submit"
                disabled={savingCard}
                className="w-full h-[50px] rounded-lg bg-[#E4002B] hover:bg-[#B91C1C] text-white text-[13.5px] font-extrabold tracking-[0.12em] uppercase cursor-pointer"
              >
                {savingCard
                  ? isRw
                    ? 'BIRABIKWA...'
                    : 'SAVING...'
                  : isRw
                    ? 'BIKA KONTI'
                    : 'SAVE ACCOUNT'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
