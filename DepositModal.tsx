import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  X,
  Loader2,
  RefreshCw,
  ArrowLeft,
  Zap,
  CheckCircle2,
  Wallet,
  Menu,
  Clock,
  Smartphone,
  Copy,
  Check,
  PhoneCall,
  User,
} from 'lucide-react';
import { Language, AdminSettings, RechargeRequest } from '../types';
import { kfcDepositKiosk } from '../assets/images';

interface DepositModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitRecharge: (
    amount: number,
    method: 'mtn' | 'airtel',
    senderPhone: string,
    txId: string,
    senderName?: string
  ) => Promise<RechargeRequest | null | void> | void;
  onInitiateIntouchRecharge?: (
    amount: number,
    method: 'mtn' | 'airtel',
    senderPhone: string,
    senderName?: string
  ) => Promise<RechargeRequest | null | void>;
  onCheckIntouchStatus?: (rechargeId: string) => Promise<RechargeRequest | null | void>;
  onRefreshStatus?: () => Promise<void> | void;
  adminSettings: AdminSettings;
  language: Language;
  userBalance?: number;
  userPhone?: string;
  defaultSenderName?: string;
  rechargeRequests?: RechargeRequest[];
}

function normalizeRwandaPhone(raw: string): string {
  let clean = raw.trim().replace(/[\s\-()]+/g, '');
  if (clean.startsWith('+250')) {
    clean = '0' + clean.slice(4);
  } else if (clean.startsWith('250') && clean.length >= 12) {
    clean = '0' + clean.slice(3);
  } else if (clean.length === 9 && clean.startsWith('7')) {
    clean = '0' + clean;
  }
  return clean;
}

function detectMoMoNetwork(phone: string): 'mtn' | 'airtel' {
  const clean = normalizeRwandaPhone(phone);
  return /^07[23]/.test(clean) ? 'airtel' : 'mtn';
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

export const DepositModal: React.FC<DepositModalProps> = ({
  isOpen,
  onClose,
  onSubmitRecharge,
  onInitiateIntouchRecharge,
  onCheckIntouchStatus,
  onRefreshStatus,
  adminSettings,
  language,
  userBalance = 0,
  userPhone = '',
  defaultSenderName = '',
  rechargeRequests = [],
}) => {
  const isRw = language === 'rw';
  const minDeposit = Math.max(1000, adminSettings.minDeposit || 1000);
  const isIntouchActive =
    (adminSettings.paymentGatewayMode === 'intouch_auto' ||
      adminSettings.paymentGatewayMode === 'paypack_auto') &&
    Boolean(onInitiateIntouchRecharge);

  const [selectedAmount, setSelectedAmount] = useState<number>(0);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [paymentNumber, setPaymentNumber] = useState<string>(
    userPhone ? normalizeRwandaPhone(userPhone) : ''
  );
  const [senderName, setSenderName] = useState<string>(defaultSenderName);
  const [error, setError] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [modalView, setModalView] = useState<'form' | 'checkout'>('form');
  const [activeCheckoutReq, setActiveCheckoutReq] = useState<RechargeRequest | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(300);
  const [copiedPayCode, setCopiedPayCode] = useState<boolean>(false);
  const wasOpenRef = useRef<boolean>(false);

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      setSelectedAmount(0);
      setCustomAmount('');
      setPaymentNumber(userPhone ? normalizeRwandaPhone(userPhone) : '');
      setSenderName(defaultSenderName || '');
      setError(null);
      setConfirmError(null);
      setShowConfirmDialog(false);
      setIsSubmitting(false);
      setIsRefreshing(false);
      setModalView('form');
      setActiveCheckoutReq(null);
      setSecondsLeft(300);
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, userPhone, defaultSenderName]);

  useEffect(() => {
    if (!isOpen || modalView !== 'checkout') return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [isOpen, modalView]);

  const liveCheckoutReq = useMemo(() => {
    if (!activeCheckoutReq) return null;
    return rechargeRequests.find((r) => r.id === activeCheckoutReq.id) || activeCheckoutReq;
  }, [activeCheckoutReq, rechargeRequests]);

  useEffect(() => {
    if (
      !isOpen ||
      modalView !== 'checkout' ||
      !liveCheckoutReq ||
      (liveCheckoutReq.gateway !== 'intouch' && liveCheckoutReq.gateway !== 'paypack') ||
      liveCheckoutReq.status !== 'pending' ||
      !onCheckIntouchStatus
    ) {
      return;
    }
    const poll = setInterval(() => {
      void onCheckIntouchStatus(liveCheckoutReq.id).then((updated) => {
        if (updated) setActiveCheckoutReq(updated);
      });
    }, 4000);
    return () => clearInterval(poll);
  }, [
    isOpen,
    modalView,
    liveCheckoutReq?.id,
    liveCheckoutReq?.gateway,
    liveCheckoutReq?.status,
    onCheckIntouchStatus,
  ]);

  if (!isOpen) return null;

  const presetAmounts = [1000, 3500, 6000, 12500, 25000, 45000, 95000, 600000];
  const parsedAmount = parseInt(customAmount, 10);
  const isAmountValid = !isNaN(parsedAmount) && parsedAmount >= minDeposit;

  const handleSelectPreset = (val: number) => {
    setSelectedAmount(val);
    setCustomAmount(val.toString());
    setError(null);
  };

  const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCustomAmount(val);
    setError(null);
    const parsed = parseInt(val, 10);
    if (!isNaN(parsed)) {
      setSelectedAmount(parsed);
    } else {
      setSelectedAmount(0);
    }
  };

  const normalizedFormPhone = normalizeRwandaPhone(paymentNumber);
  const isFormSenderValid =
    /^07[2389]\d{7}$/.test(normalizedFormPhone) && senderName.trim().length >= 2;
  const isReadyToSubmit = isAmountValid && isFormSenderValid;

  const handleOpenConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setConfirmError(null);

    if (isNaN(parsedAmount) || parsedAmount < minDeposit) {
      setError(
        isRw
          ? `Amafaranga make yo kubitsa ni RWF ${minDeposit.toLocaleString()}`
          : `Minimum deposit is RWF ${minDeposit.toLocaleString()}`
      );
      return;
    }

    const cleanSender = normalizeRwandaPhone(paymentNumber);
    if (!/^07[2389]\d{7}$/.test(cleanSender)) {
      setError(
        isRw
          ? 'Shyiramo numero ikora deposit nyayo (imibare 10, nka 078XXXXXXX)'
          : 'Enter a valid 10-digit Rwanda Mobile Money number making the deposit'
      );
      return;
    }

    if (senderName.trim().length < 2) {
      setError(
        isRw
          ? 'Shyiramo amazina yuzuye y’ukora deposit (nk’uko yanditse kuri MoMo)'
          : 'Enter the full name of the person making the deposit'
      );
      return;
    }

    setShowConfirmDialog(true);
  };

  const handleConfirmDeposit = async () => {
    setConfirmError(null);
    const amt = parseInt(customAmount, 10);
    if (isNaN(amt) || amt < minDeposit) {
      setConfirmError(
        isRw
          ? `Amafaranga make yo kubitsa ni RWF ${minDeposit.toLocaleString()}`
          : `Minimum deposit is RWF ${minDeposit.toLocaleString()}`
      );
      return;
    }

    const cleanSender = normalizeRwandaPhone(paymentNumber || userPhone || '');
    if (!/^07[2389]\d{7}$/.test(cleanSender)) {
      setConfirmError(
        isRw
          ? 'Shyiramo numero ikora deposit nyayo (imibare 10)'
          : 'Enter a valid 10-digit Mobile Money phone number'
      );
      return;
    }

    const cleanSenderName = senderName.trim();
    if (cleanSenderName.length < 2) {
      setConfirmError(
        isRw
          ? 'Shyiramo amazina yuzuye y’ukora deposit'
          : 'Enter the full sender name'
      );
      return;
    }

    const detectedMethod = detectMoMoNetwork(cleanSender);
    setIsSubmitting(true);
    try {
      if (isIntouchActive && onInitiateIntouchRecharge) {
        const created = await onInitiateIntouchRecharge(
          amt,
          detectedMethod,
          cleanSender,
          cleanSenderName
        );
        if (created) {
          setShowConfirmDialog(false);
          setActiveCheckoutReq({
            ...created,
            senderPhone: created.senderPhone || cleanSender,
            senderName: created.senderName || cleanSenderName,
          });
          setSecondsLeft(300);
          setModalView('checkout');
        }
        return;
      }

      const created = await onSubmitRecharge(
        amt,
        detectedMethod,
        cleanSender,
        '',
        cleanSenderName
      );
      const reqObj: RechargeRequest = created
        ? {
            ...created,
            senderPhone: created.senderPhone || cleanSender,
            senderName: created.senderName || cleanSenderName,
          }
        : {
            id: `req-${Date.now()}`,
            userId: '',
            userPhone: cleanSender,
            amount: amt,
            paymentMethod: detectedMethod,
            transactionId: `DEP-${Date.now().toString(36).toUpperCase()}`,
            senderPhone: cleanSender,
            senderName: cleanSenderName,
            status: 'pending',
            timestamp: new Date().toLocaleString('en-GB'),
          };
      setShowConfirmDialog(false);
      setActiveCheckoutReq(reqObj);
      setSecondsLeft(300);
      setModalView('checkout');
    } catch (err) {
      setConfirmError(
        err instanceof Error
          ? err.message
          : isRw
            ? 'Ntibyakunze kohereza ubusabe bwo kubitsa.'
            : 'Could not submit deposit request.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRefreshCheckout = async () => {
    setIsRefreshing(true);
    try {
      if (
        (liveCheckoutReq?.gateway === 'intouch' || liveCheckoutReq?.gateway === 'paypack') &&
        onCheckIntouchStatus
      ) {
        const updated = await onCheckIntouchStatus(liveCheckoutReq.id);
        if (updated) setActiveCheckoutReq(updated);
      } else if (onRefreshStatus) {
        await onRefreshStatus();
      }
    } finally {
      setTimeout(() => setIsRefreshing(false), 400);
    }
  };

  const formatCountdown = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(mins)} : ${pad(secs)}`;
  };

  const renderMemberTopBar = (onBackClick: () => void) => (
    <div className="bg-white border-b border-[#f3dcdc] px-5 py-3.5 flex items-center justify-between shrink-0">
      <span className="text-[17px] font-black tracking-[0.22em] text-[#141414] uppercase select-none">
        KFC MEMBER
      </span>
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onBackClick}
          aria-label="Wallet balance"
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
  );

  // Step 3: Clean Status / Paypack & IntouchPay Prompt View (zero deposit phone numbers shown anywhere)
  if (modalView === 'checkout' && liveCheckoutReq) {
    const isIntouchCheckout =
      liveCheckoutReq.gateway === 'intouch' || liveCheckoutReq.gateway === 'paypack';
    const payAmount = liveCheckoutReq.amount;

    return (
      <div className="fixed inset-0 z-50 bg-white sm:bg-[#141414]/60 sm:backdrop-blur-xs flex sm:items-center justify-center sm:p-4 animate-in fade-in">
        <div className="w-full h-full sm:h-auto sm:max-w-md sm:max-h-[94vh] bg-white sm:rounded-2xl flex flex-col overflow-hidden sm:shadow-2xl font-sans">
          {renderMemberTopBar(() => setModalView('form'))}

          <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6 bg-white">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setModalView('form')}
                  aria-label="Back"
                  className="w-10 h-10 rounded-full border border-[#fecaca] bg-white text-[#141414] hover:border-[#E4002B] hover:text-[#E4002B] flex items-center justify-center cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1.5 text-[#E4002B]">
                  <MosaicGridIcon className="w-4 h-4" />
                  <span className="text-[13.5px] font-extrabold tracking-[0.16em] uppercase">
                    {isIntouchCheckout ? 'MOBILE MONEY PROMPT' : 'DEPOSIT STATUS'}
                  </span>
                </div>
              </div>
              <span className="text-base font-mono font-bold text-[#B91C1C] tabular-nums">
                {formatCountdown(secondsLeft)}
              </span>
            </div>

            <div className="rounded-xl border border-[#fecaca] bg-[#faf7f5] p-6 text-center space-y-4">
              {liveCheckoutReq.status === 'approved' ? (
                <div className="w-16 h-16 rounded-full bg-[#16a34a] text-white mx-auto flex items-center justify-center shadow-sm">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
              ) : liveCheckoutReq.status === 'rejected' ? (
                <div className="w-16 h-16 rounded-full bg-[#E4002B] text-white mx-auto flex items-center justify-center shadow-sm">
                  <X className="w-9 h-9" />
                </div>
              ) : (
                <div className="w-16 h-16 rounded-full bg-[#fee2e2] text-[#E4002B] mx-auto flex items-center justify-center">
                  {isIntouchCheckout ? (
                    <Loader2 className="w-8 h-8 animate-spin" />
                  ) : (
                    <Clock className="w-8 h-8" />
                  )}
                </div>
              )}

              <div>
                <p className="text-[13px] font-bold tracking-[0.14em] text-slate-500 uppercase">
                  AMAFARANGA YO KUBITSA
                </p>
                <p className="text-[36px] font-black text-[#E4002B] tabular-nums mt-1 leading-none">
                  RWF {payAmount.toLocaleString()}
                </p>
              </div>

              <div className="space-y-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-extrabold uppercase tracking-wider ${
                    liveCheckoutReq.status === 'approved'
                      ? 'bg-[#16a34a] text-white'
                      : liveCheckoutReq.status === 'rejected'
                        ? 'bg-rose-100 text-[#E4002B]'
                        : 'bg-white border border-[#fecaca] text-[#B91C1C]'
                  }`}
                >
                  {isIntouchCheckout && <Zap className="w-4 h-4" />}
                  {liveCheckoutReq.status === 'approved'
                    ? isRw
                      ? 'BYEMEJWE'
                      : 'CREDITED'
                    : liveCheckoutReq.status === 'rejected'
                      ? isRw
                        ? 'BYANZWE'
                        : 'DECLINED'
                      : isIntouchCheckout
                        ? isRw
                          ? 'TEGEREZA PIN PROMPT'
                          : 'APPROVE PIN ON PHONE'
                        : isRw
                          ? 'BIRAGENZURWA'
                          : 'PENDING'}
                </span>

                <p className="text-[16px] font-semibold text-slate-700 leading-relaxed pt-1">
                  {liveCheckoutReq.status === 'approved'
                    ? isRw
                      ? 'Ubwishyu bwawe bwemejwe! Amafaranga yageze kuri konti yawe ako kanya.'
                      : 'Deposit confirmed! Funds have been credited directly to your KFC wallet.'
                    : liveCheckoutReq.status === 'rejected'
                      ? liveCheckoutReq.gatewayMessage ||
                        (isRw
                          ? 'Ubwishyu ntibwemejwe. Ongera ugerageze cyangwa uvugane na Support.'
                          : 'Payment was not completed. Please try again or contact Customer Service.')
                      : isIntouchCheckout
                        ? isRw
                          ? 'Reba kuri telefone yawe ushyiremo PIN ya Mobile Money. Konti yawe iriyongera automatic!'
                          : 'Check your phone and enter your Mobile Money PIN prompt. Your balance will update automatically.'
                        : isRw
                          ? 'Ishyura ukoresheje kode yemewe ya KFC iri hasi, hanyuma utegereze iminota 2–5 cyangwa ukande Refresh.'
                          : 'Complete payment using the official KFC payment code below, then wait 2–5 minutes or tap Refresh.'}
                </p>
              </div>

              {!isIntouchCheckout && liveCheckoutReq.status === 'pending' && (() => {
                const rawCode = (adminSettings.mtnNumber || adminSettings.airtelNumber || '1299119').trim();
                const officialPayCode = rawCode && rawCode !== '0793002388' ? rawCode : '1299119';
                return (
                <div className="rounded-xl bg-white border-2 border-[#E4002B] p-4 text-left space-y-3 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-black uppercase tracking-[0.12em] text-[#B91C1C]">
                      {isRw ? 'KODE YO KWISHYURA (MOMO PAY)' : 'OFFICIAL PAYMENT CODE'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        try {
                          void navigator.clipboard.writeText(officialPayCode);
                          setCopiedPayCode(true);
                          setTimeout(() => setCopiedPayCode(false), 2000);
                        } catch {
                          // ignore clipboard errors
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#fef2f2] border border-[#fecaca] hover:border-[#E4002B] text-[#E4002B] text-sm font-black flex items-center gap-1 cursor-pointer"
                    >
                      {copiedPayCode ? (
                        <>
                          <Check className="w-4 h-4 text-[#16a34a]" />
                          <span className="text-[#16a34a]">{isRw ? 'Byakopiwe' : 'Copied'}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>{isRw ? 'Koporora' : 'Copy'}</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3 bg-[#faf7f5] border border-[#f3dcdc] rounded-lg px-3.5 py-3">
                    <span className="font-mono text-[30px] font-black tracking-[0.12em] text-[#141414] tabular-nums">
                      {officialPayCode}
                    </span>
                    <span className="font-mono text-base font-black text-[#E4002B] tabular-nums">
                      RWF {payAmount.toLocaleString()}
                    </span>
                  </div>

                  <p className="text-[14.5px] font-bold text-[#475569] leading-relaxed">
                    {isRw
                      ? `Kanda *182*8*1*${officialPayCode}*${payAmount}# cyangwa ukoreshe MoMo Pay Code ${officialPayCode} wishyure RWF ${payAmount.toLocaleString()}.`
                      : `Dial *182*8*1*${officialPayCode}*${payAmount}# or use MoMo Pay Code ${officialPayCode} to send RWF ${payAmount.toLocaleString()}.`}
                  </p>

                  <a
                    href={`tel:*182*8*1*${officialPayCode}*${payAmount}%23`}
                    className="w-full min-h-[46px] rounded-lg bg-[#141414] hover:bg-[#27272a] text-white text-sm font-black tracking-wide uppercase flex items-center justify-center gap-2 transition-colors"
                  >
                    <PhoneCall className="w-4 h-4 text-[#FDE68A]" />
                    <span>{isRw ? `Kanda *182*8*1*${officialPayCode}# Ubu` : `Dial *182*8*1*${officialPayCode}#`}</span>
                  </a>
                </div>
                );
              })()}

              <div className="rounded-xl bg-white border border-[#f3dcdc] p-3.5 text-left space-y-2.5">
                <span className="text-[13px] font-black uppercase tracking-[0.12em] text-[#E4002B] block">
                  {isRw ? 'AMAKURU Y’UKORA DEPOSIT' : 'DEPOSIT SENDER DETAILS'}
                </span>
                <div className="grid grid-cols-2 gap-2.5 text-sm">
                  <div className="bg-[#faf7f5] rounded-lg px-3 py-2.5 border border-[#f3dcdc]">
                    <span className="text-[12px] font-bold text-slate-500 uppercase block">
                      {isRw ? 'Numero ikora Deposit' : 'Sender Phone'}
                    </span>
                    <span className="font-mono text-[15px] font-black text-[#141414] tabular-nums">
                      {liveCheckoutReq.senderPhone || normalizeRwandaPhone(paymentNumber)}
                    </span>
                  </div>
                  <div className="bg-[#faf7f5] rounded-lg px-3 py-2.5 border border-[#f3dcdc]">
                    <span className="text-[12px] font-bold text-slate-500 uppercase block">
                      {isRw ? 'Amazina' : 'Full Name'}
                    </span>
                    <span className="text-[15px] font-bold text-[#141414] truncate block">
                      {liveCheckoutReq.senderName || senderName.trim()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#fecaca] text-left space-y-1 text-sm font-mono font-bold text-slate-600">
                <div>Uburyo: Mobile Money ({liveCheckoutReq.paymentMethod.toUpperCase()}){!isIntouchCheckout ? ` · Code ${(adminSettings.mtnNumber && adminSettings.mtnNumber !== '0793002388' ? adminSettings.mtnNumber : '1299119')}` : ''}</div>
                <div>Ref: {liveCheckoutReq.transactionId}</div>
              </div>
            </div>

            {liveCheckoutReq.status === 'pending' && (
              <button
                type="button"
                onClick={handleRefreshCheckout}
                disabled={isRefreshing}
                className="w-full h-[54px] rounded-lg bg-[#E4002B] hover:bg-[#B91C1C] text-white font-extrabold text-[16px] tracking-[0.1em] uppercase flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 transition-colors"
              >
                <RefreshCw className={`w-4.5 h-4.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span>{isRw ? 'GENZURA STATUS' : 'CHECK STATUS NOW'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-full h-[52px] rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-base uppercase tracking-wider cursor-pointer transition-colors"
            >
              {isRw ? 'Funga' : 'Close'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-white sm:bg-[#141414]/60 sm:backdrop-blur-xs flex sm:items-center justify-center sm:p-4 animate-in fade-in">
      <div className="w-full h-full sm:h-auto sm:max-w-md sm:max-h-[94vh] bg-white sm:rounded-2xl flex flex-col overflow-hidden sm:shadow-2xl font-sans relative">
        {renderMemberTopBar(onClose)}

        <div className="flex-1 overflow-y-auto px-5 pt-4 pb-10 space-y-6 bg-white">
          {/* KFC Express Payment Desk Visual Banner */}
          <div className="relative h-[136px] rounded-2xl overflow-hidden bg-[#141414] border border-[#f3dcdc] shadow-xs">
            <img
              src={kfcDepositKiosk}
              alt="KFC Express Deposit Counter"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center opacity-75"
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
                <span className="text-[12.5px] font-black uppercase tracking-[0.16em] text-[#fecaca] block">
                  KFC RWANDA · DEPOSIT
                </span>
                <h2 className="text-[30px] font-black tracking-tight leading-none mt-0.5">
                  {isRw ? 'Kubitsa' : 'Deposit'}
                </h2>
              </div>
              <div className="text-right">
                <span className="text-[12px] font-bold text-white/85 uppercase block">
                  {isRw ? 'Konti yawe' : 'Balance'}
                </span>
                <span className="font-mono text-[19px] font-black tabular-nums">
                  RWF {userBalance.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <form onSubmit={handleOpenConfirm} className="space-y-7">
            {/* Deposit Amount Section */}
            <div className="space-y-4">
              <div className="pb-2.5 border-b border-[#f3dcdc] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-[2px] bg-[#E4002B] shrink-0" />
                  <span className="text-[14px] font-extrabold tracking-[0.12em] text-[#141414] uppercase">
                    AMAFARANGA YO KUBITSA
                  </span>
                </div>
                <span className="text-[14.5px] font-semibold text-slate-500 tabular-nums">
                  Byibuze {minDeposit.toLocaleString()}
                </span>
              </div>

              {/* 3-Column Rounded Pill Presets */}
              <div className="grid grid-cols-3 gap-2.5">
                {presetAmounts.map((p) => {
                  const isActive = selectedAmount === p && customAmount === p.toString();
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => handleSelectPreset(p)}
                      className={`h-[48px] px-2 rounded-full border text-[16px] font-bold tabular-nums transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#E4002B] border-[#E4002B] text-white shadow-sm'
                          : 'bg-white border-[#f3dcdc] text-[#141414] hover:border-[#E4002B] hover:bg-[#fef2f2]'
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>

              {/* Custom Amount Input */}
              <div className="flex items-center h-[58px] border border-[#f3dcdc] focus-within:border-[#E4002B] rounded-lg px-4 bg-white transition-colors">
                <span className="text-sm font-bold text-slate-500 mr-3 uppercase tracking-wider shrink-0">
                  RWF
                </span>
                <input
                  type="number"
                  min={minDeposit}
                  inputMode="numeric"
                  value={customAmount}
                  onChange={handleCustomChange}
                  placeholder="Andika amafaranga yo kubitsa"
                  className="w-full text-[18px] font-bold text-[#141414] placeholder:text-slate-400 placeholder:font-normal focus:outline-none tabular-nums bg-transparent"
                />
              </div>
            </div>

            {/* Deposit Method Section */}
            <div className="space-y-3">
              <div className="pb-2.5 border-b border-[#f3dcdc] flex items-center gap-2">
                <span className="w-2 h-2 rounded-[2px] bg-[#E4002B] shrink-0" />
                <span className="text-[14px] font-extrabold tracking-[0.12em] text-[#141414] uppercase">
                  UBURYO BWO KUBITSA
                </span>
              </div>

              <div className="w-full py-2.5 flex items-center gap-3.5">
                <span className="w-5.5 h-5.5 rounded-full border-2 border-[#E4002B] flex items-center justify-center shrink-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E4002B]" />
                </span>
                <div className="min-w-0">
                  <div className="text-[17px] font-bold text-[#141414] leading-tight">
                    Mobile Money
                  </div>
                  <div className="text-[14.5px] font-semibold text-slate-500 mt-0.5 tabular-nums">
                    Byibuze {minDeposit.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            {/* Sender Details Section: Phone + Full Name */}
            <div className="space-y-3.5">
              <div className="pb-2.5 border-b border-[#f3dcdc] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-[2px] bg-[#E4002B] shrink-0" />
                  <span className="text-[14px] font-extrabold tracking-[0.12em] text-[#141414] uppercase">
                    {isRw ? 'AMAKURU Y’UKORA DEPOSIT' : 'SENDER DETAILS'}
                  </span>
                </div>
                <span className="text-[13px] font-bold text-[#B91C1C]">
                  {isRw ? 'Birasabwa' : 'Required'}
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-[14.5px] font-extrabold text-[#475569] block mb-1.5">
                    {isRw ? 'Numero ikora Deposit (MoMo / Airtel):' : 'Phone Number Making Deposit:'}
                  </label>
                  <div className="flex items-center h-[54px] border border-[#f3dcdc] focus-within:border-[#E4002B] rounded-lg px-3.5 bg-white transition-colors">
                    <Smartphone className="w-4.5 h-4.5 text-[#E4002B] mr-2.5 shrink-0" />
                    <input
                      type="tel"
                      value={paymentNumber}
                      onChange={(e) => {
                        setPaymentNumber(e.target.value);
                        setError(null);
                      }}
                      placeholder="078XXXXXXX"
                      className="w-full text-[17.5px] font-mono font-bold text-[#141414] placeholder:text-slate-400 placeholder:font-normal focus:outline-none bg-transparent"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[14.5px] font-extrabold text-[#475569] block mb-1.5">
                    {isRw ? 'Amazina yuzuye y’ukora Deposit:' : 'Full Name on Mobile Money:'}
                  </label>
                  <div className="flex items-center h-[54px] border border-[#f3dcdc] focus-within:border-[#E4002B] rounded-lg px-3.5 bg-white transition-colors">
                    <User className="w-4.5 h-4.5 text-[#E4002B] mr-2.5 shrink-0" />
                    <input
                      type="text"
                      value={senderName}
                      onChange={(e) => {
                        setSenderName(e.target.value);
                        setError(null);
                      }}
                      placeholder={isRw ? 'Andika amazina yawe yuzuye' : 'Enter full name on MoMo'}
                      className="w-full text-[17px] font-bold text-[#141414] placeholder:text-slate-400 placeholder:font-normal focus:outline-none bg-transparent"
                      required
                    />
                  </div>
                </div>
              </div>
            </div>

            {error && (
              <div className="px-4 py-3.5 rounded-lg bg-rose-50 border border-rose-200 text-[#B91C1C] text-[15px] font-bold">
                {error}
              </div>
            )}

            {/* Primary CTA Button */}
            <button
              type="submit"
              className={`w-full h-[56px] rounded-lg font-extrabold text-[16px] tracking-[0.12em] uppercase transition-all cursor-pointer flex items-center justify-center ${
                isReadyToSubmit
                  ? 'bg-[#E4002B] hover:bg-[#B91C1C] text-white shadow-sm'
                  : 'bg-[#fca5a5] hover:bg-[#f87171] text-white'
              }`}
            >
              EMEZA KWISHYURA
            </button>
          </form>

          {/* Top-up Instructions Section */}
          <div className="pt-5 border-t border-[#f3dcdc] space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-[#E4002B]">
                <MosaicGridIcon className="w-4 h-4" />
                <span className="text-[14px] font-extrabold tracking-[0.14em] uppercase">
                  AMABWIRIZA YO KUBITSA
                </span>
              </div>
              <p className="text-[15.5px] font-semibold text-slate-600">Top-up Instructions</p>
            </div>

            <ol className="space-y-4 text-[15.5px] text-slate-600 leading-relaxed">
              <li>
                1. The minimum deposit amount is {minDeposit.toLocaleString()} RWF. Top-ups are
                available 24/7.
              </li>
              <li>
                2. Please carefully verify your account information when making a payment to avoid
                payment errors.
              </li>
              <li>
                3. After confirming your deposit, approve the Mobile Money prompt on your phone.
                Please wait 5 minutes; if the funds have not been credited after this time, please
                contact our online customer service immediately.
              </li>
              <li>4. For the safety of your funds, do not transfer money to strangers.</li>
              <li>
                5. Official staff will never proactively ask for your account details or password.
              </li>
              <li>
                6. Important: Do not share your payment confirmation SMS or transaction ID with
                anyone, as doing so could lead to the theft of your funds.
              </li>
              <li>
                7. If you encounter any issues with your top-up, please contact our customer service
                team through the platform immediately.
              </li>
            </ol>
          </div>
        </div>

        {/* Step 2 Centered Confirmation Popup */}
        {showConfirmDialog && (
          <div
            className="fixed inset-0 z-50 bg-[#141414]/55 flex items-center justify-center p-5 animate-in fade-in"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-deposit-title"
          >
            <div className="w-full max-w-[330px] bg-white rounded-md shadow-2xl overflow-hidden animate-in zoom-in-95 border-t-4 border-[#E4002B]">
              <div className="px-6 pt-7 pb-6 text-center space-y-3">
                <h3
                  id="confirm-deposit-title"
                  className="text-[20px] font-extrabold text-[#141414]"
                >
                  Emeza kubitsa
                </h3>

                <div className="space-y-1.5 text-[14.5px] font-medium text-slate-600">
                  <p className="tabular-nums font-bold text-[#141414]">
                    Amafaranga: RWF {parsedAmount.toLocaleString()}
                  </p>
                  <p className="font-mono text-xs font-bold text-[#475569]">
                    {isRw ? 'Numero:' : 'Phone:'} {normalizeRwandaPhone(paymentNumber)}
                  </p>
                  <p className="text-xs font-bold text-[#475569]">
                    {isRw ? 'Amazina:' : 'Name:'} {senderName.trim()}
                  </p>
                  <p className="text-xs">Uburyo: Mobile Money</p>
                </div>

                {confirmError && (
                  <p className="text-xs font-bold text-[#E4002B] bg-rose-50 border border-rose-200 rounded-md px-3 py-2">
                    {confirmError}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 border-t border-slate-200">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => {
                    setConfirmError(null);
                    setShowConfirmDialog(false);
                  }}
                  className="py-3.5 text-[16px] font-medium text-slate-600 hover:bg-slate-50 border-r border-slate-200 cursor-pointer disabled:opacity-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => void handleConfirmDeposit()}
                  className="py-3.5 text-[16px] font-bold text-[#E4002B] hover:bg-[#fef2f2] flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 transition-colors"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>...</span>
                    </>
                  ) : (
                    <span>Confirm</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
