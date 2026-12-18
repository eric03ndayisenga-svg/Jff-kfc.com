import React, { useState, useMemo, useEffect } from 'react';
import {
  Info,
  Headphones,
  Download,
  CreditCard,
  Lock,
  Gift,
  ChevronRight,
  Shield,
  X,
  CheckCircle2,
  Clock,
  XCircle,
  RotateCw,
  Users,
  Power,
  CalendarCheck,
  ClipboardList,
  Gamepad2,
  Store,
  Globe,
} from 'lucide-react';
import {
  UserAccount,
  Transaction,
  RechargeRequest,
  WithdrawRequest,
  Language,
} from '../types';
import { MemberTopBar } from './MemberTopBar';
import { TabType } from './Navigation';
import { DownloadAppModal } from './DownloadAppModal';
import { TransactionReceiptModal, ReceiptItemData } from './TransactionReceiptModal';
import { kfcProfileVip } from '../assets/images';

interface ProfileViewProps {
  user: UserAccount;
  userToken?: string;
  activeProductsCount?: number;
  telegramGroup?: string;
  telegramChannel?: string;
  whatsappSupport?: string;
  transactions: Transaction[];
  rechargeRequests?: RechargeRequest[];
  withdrawRequests?: WithdrawRequest[];
  onOpenDeposit: () => void;
  onOpenWithdraw: () => void;
  onOpenLuckyWheel?: () => void;
  onOpenCheckIn?: () => void;
  onOpenSupport: () => void;
  onOpenLiveChat?: () => void;
  onOpenAdmin: () => void;
  onOpenAbout: () => void;
  onOpenFaq?: () => void;
  onOpenGiftCode?: () => void;
  onToggleLanguage?: () => void;
  onNavigateToProducts?: () => void;
  onNavigateToTasks?: () => void;
  onNavigate?: (tab: TabType) => void;
  onDailyCheckIn?: () => Promise<boolean>;
  onSavePayoutAccount?: (method: 'mtn' | 'airtel', phone: string, name: string) => Promise<boolean>;
  onLogout: () => void;
  openRecordsSignal?: number;
  language: Language;
}

type RecordStatusFilter = 'all' | 'pending' | 'approved' | 'rejected';
type RecordTypeFilter = 'all' | 'deposit' | 'withdraw' | 'other';

interface UnifiedRecordItem {
  id: string;
  kind: 'deposit' | 'withdraw' | 'other';
  title: string;
  subtitle: string;
  amount: number;
  netAmount?: number;
  fee?: number;
  method?: string;
  reference?: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  reviewedAt?: string;
  timestamp: string;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  userToken,
  activeProductsCount = 0,
  transactions,
  rechargeRequests = [],
  withdrawRequests = [],
  onOpenDeposit,
  onOpenWithdraw,
  onOpenLuckyWheel,
  onOpenCheckIn,
  onOpenSupport,
  onOpenAdmin,
  onOpenAbout,
  onOpenGiftCode,
  onToggleLanguage,
  onNavigate,
  onDailyCheckIn,
  onSavePayoutAccount,
  onLogout,
  openRecordsSignal = 0,
  language,
}) => {
  const isRw = language === 'rw';
  const isAdminAccount = Boolean(user.isAdmin || user.phone === '0798751223');
  const freeSpins = Math.max(0, user.freeSpins || 0);

  const [activeModal, setActiveModal] = useState<
    'account_records' | 'bank_mgmt' | 'rules' | 'change_pwd' | 'download_app' | null
  >(null);
  const [recordFilter, setRecordFilter] = useState<RecordStatusFilter>('all');
  const [recordTypeFilter, setRecordTypeFilter] = useState<RecordTypeFilter>('all');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [activeReceipt, setActiveReceipt] = useState<ReceiptItemData | null>(null);

  useEffect(() => {
    if (openRecordsSignal > 0) {
      setRecordTypeFilter('all');
      setRecordFilter('all');
      setActiveModal('account_records');
    }
  }, [openRecordsSignal]);

  const [payoutMethod, setPayoutMethod] = useState<'mtn' | 'airtel'>(user.payoutMethod || 'mtn');
  const [payoutPhone, setPayoutPhone] = useState<string>(user.payoutPhone || user.phone || '');
  const [payoutName, setPayoutName] = useState<string>(user.payoutName || '');
  const [payoutError, setPayoutError] = useState<string | null>(null);
  const [payoutSaving, setPayoutSaving] = useState<boolean>(false);

  const [oldPassword, setOldPassword] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [pwdError, setPwdError] = useState<string | null>(null);
  const [pwdSaving, setPwdSaving] = useState<boolean>(false);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const mapTxStatus = (s: Transaction['status']): 'pending' | 'approved' | 'rejected' => {
    if (s === 'completed') return 'approved';
    if (s === 'rejected') return 'rejected';
    return 'pending';
  };

  const depositRecords = useMemo<UnifiedRecordItem[]>(() => {
    const list: UnifiedRecordItem[] = rechargeRequests.map((r) => ({
      id: r.id,
      kind: 'deposit',
      title: isRw
        ? `Kubitsa (${r.paymentMethod.toUpperCase()}: ${r.senderPhone})`
        : `Deposit (${r.paymentMethod.toUpperCase()}: ${r.senderPhone})`,
      subtitle: `${r.paymentMethod.toUpperCase()} · ${r.senderPhone}`,
      amount: r.amount,
      method: r.paymentMethod,
      reference: r.transactionId,
      status: r.status,
      reviewedBy: r.reviewedBy,
      reviewedAt: r.reviewedAt,
      timestamp: r.timestamp,
    }));

    const reqIds = new Set(list.map((r) => r.id));
    for (const tx of transactions) {
      if (tx.type !== 'deposit') continue;
      if (tx.requestId && reqIds.has(tx.requestId)) continue;
      list.push({
        id: tx.id,
        kind: 'deposit',
        title: tx.description,
        subtitle: 'Deposit',
        amount: tx.amount,
        reference: tx.txHash || tx.id,
        status: mapTxStatus(tx.status),
        reviewedBy: tx.reviewedBy,
        timestamp: tx.timestamp,
      });
    }
    return list;
  }, [rechargeRequests, transactions, isRw]);

  const withdrawRecords = useMemo<UnifiedRecordItem[]>(() => {
    const list: UnifiedRecordItem[] = withdrawRequests.map((w) => ({
      id: w.id,
      kind: 'withdraw',
      title: isRw
        ? `Kubikuza (${w.paymentMethod.toUpperCase()}: ${w.recipientPhone})`
        : `Withdraw (${w.paymentMethod.toUpperCase()}: ${w.recipientPhone})`,
      subtitle: `${w.paymentMethod.toUpperCase()} · ${w.recipientPhone}${w.recipientName ? ` · ${w.recipientName}` : ''}`,
      amount: w.amount,
      netAmount: w.netAmount,
      fee: w.fee,
      method: w.paymentMethod,
      reference: w.id,
      status: w.status,
      reviewedBy: w.reviewedBy,
      reviewedAt: w.reviewedAt,
      timestamp: w.timestamp,
    }));

    const reqIds = new Set(list.map((w) => w.id));
    for (const tx of transactions) {
      if (tx.type !== 'withdraw') continue;
      if (tx.requestId && reqIds.has(tx.requestId)) continue;
      list.push({
        id: tx.id,
        kind: 'withdraw',
        title: tx.description,
        subtitle: 'Withdraw',
        amount: tx.amount,
        reference: tx.txHash || tx.id,
        status: mapTxStatus(tx.status),
        reviewedBy: tx.reviewedBy,
        timestamp: tx.timestamp,
      });
    }
    return list;
  }, [withdrawRequests, transactions, isRw]);

  const allAccountRecords = useMemo<UnifiedRecordItem[]>(() => {
    const otherTxs: UnifiedRecordItem[] = transactions
      .filter((tx) => tx.type !== 'deposit' && tx.type !== 'withdraw')
      .map((tx) => ({
        id: tx.id,
        kind: 'other',
        title: tx.description,
        subtitle: tx.type.replace(/_/g, ' '),
        amount: tx.amount,
        reference: tx.txHash || tx.id,
        status: mapTxStatus(tx.status),
        reviewedBy: tx.reviewedBy,
        timestamp: tx.timestamp,
      }));

    return [...depositRecords, ...withdrawRecords, ...otherTxs];
  }, [depositRecords, withdrawRecords, transactions]);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError(null);
    if (!oldPassword.trim() || newPassword.trim().length < 4) {
      setPwdError(
        isRw
          ? 'Ijambo ry’ibanga rishya rigomba kugira byibuze inyuguti 4.'
          : 'New password must be at least 4 characters.'
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdError(
        isRw ? 'Amagambo y’ibanga mashya ntabwo ahura.' : 'New passwords do not match.'
      );
      return;
    }

    setPwdSaving(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (userToken) {
        headers['Authorization'] = `Bearer ${userToken}`;
        headers['x-user-token'] = userToken;
      }
      const res = await fetch('/api/user/change-password', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          userId: user.id,
          currentPassword: oldPassword,
          oldPassword,
          newPassword,
        }),
      });
      const isJson = (res.headers.get('content-type') || '').toLowerCase().includes('application/json');
      if (isJson) {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setPwdError(
            data?.error || (isRw ? 'Ntibyakunze guhindura ijambo ry’ibanga.' : 'Password update failed.')
          );
          return;
        }
        setActiveModal(null);
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
        showToast(
          isRw ? 'Ijambo ry’ibanga ryahinduwe neza!' : 'Password updated successfully!'
        );
        return;
      }
      throw new Error('STATIC_HOST_FALLBACK');
    } catch {
      try {
        const currentStored = JSON.parse(localStorage.getItem('tv_user') || 'null');
        const expectedPwd = currentStored?.password || user.password;
        if (expectedPwd && expectedPwd !== oldPassword.trim()) {
          setPwdError(
            isRw ? 'Ijambo ry’ibanga rya kera ntabwo ari ryo.' : 'Current password is incorrect.'
          );
          return;
        }
        const nextPwd = newPassword.trim();
        if (currentStored && currentStored.id === user.id) {
          localStorage.setItem('tv_user', JSON.stringify({ ...currentStored, password: nextPwd }));
        }
        const allStored = JSON.parse(localStorage.getItem('tv_all_users') || '[]');
        if (Array.isArray(allStored)) {
          localStorage.setItem(
            'tv_all_users',
            JSON.stringify(
              allStored.map((u: UserAccount) =>
                u.id === user.id || u.phone === user.phone ? { ...u, password: nextPwd } : u
              )
            )
          );
        }
        for (const storageKey of ['kfc_saved_accounts_v1']) {
          const savedRaw = JSON.parse(localStorage.getItem(storageKey) || '[]');
          if (Array.isArray(savedRaw)) {
            localStorage.setItem(
              storageKey,
              JSON.stringify(
                savedRaw.map((acc: { phone?: string; password?: string; userSnapshot?: UserAccount }) =>
                  acc.phone === user.phone
                    ? {
                        ...acc,
                        password: nextPwd,
                        userSnapshot: acc.userSnapshot
                          ? { ...acc.userSnapshot, password: nextPwd }
                          : acc.userSnapshot,
                      }
                    : acc
                )
              )
            );
          }
        }
        setActiveModal(null);
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
        showToast(
          isRw ? 'Ijambo ry’ibanga ryahinduwe neza!' : 'Password updated successfully!'
        );
      } catch {
        setPwdError(isRw ? 'Ikibazo cya interineti.' : 'Network error. Please retry.');
      }
    } finally {
      setPwdSaving(false);
    }
  };

  const renderStatusMeta = (status: 'pending' | 'approved' | 'rejected') => {
    if (status === 'approved') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#16a34a]">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Approved</span>
        </span>
      );
    }
    if (status === 'rejected') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#E4002B]">
          <XCircle className="w-3.5 h-3.5" />
          <span>Rejected</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-600">
        <Clock className="w-3.5 h-3.5" />
        <span>Pending</span>
      </span>
    );
  };

  const accountMenuItems: {
    key: string;
    label: string;
    subtitle?: string;
    icon: React.FC<{ className?: string }>;
    tone?: 'crimson' | 'dark' | 'muted';
    onClick: () => void;
  }[] = [
    {
      key: 'play_room',
      label: isRw ? 'Icyumba cy’Imikino (Ikarita & Gukaraga)' : 'Play Room (Cards & Spin)',
      subtitle: isRw ? 'Kina ukoresheje konti yawe' : 'Cards, wheel & lucky buckets',
      icon: Gamepad2,
      tone: 'crimson',
      onClick: () => onNavigate?.('games'),
    },
    {
      key: 'my_kitchen',
      label: isRw ? 'Igikoni Cyanjye (24h Auto)' : 'My Kitchen (24h Auto)',
      subtitle: `${activeProductsCount} ${isRw ? 'ibikoresho bikora' : 'active units'}`,
      icon: Store,
      tone: 'dark',
      onClick: () => onNavigate?.('tasks'),
    },
    {
      key: 'records',
      label: isRw ? 'Ibyakozwe (Records)' : 'Account Records',
      subtitle: `${allAccountRecords.length} ${isRw ? 'ibyakozwe' : 'entries'}`,
      icon: ClipboardList,
      tone: 'crimson',
      onClick: () => {
        setRecordTypeFilter('all');
        setRecordFilter('all');
        setActiveModal('account_records');
      },
    },
    {
      key: 'team',
      label: isRw ? 'Itsinda & Kode (29% / 1% / 1%)' : 'Team & Invite Link',
      subtitle: '29% Lv1 · 1% Lv2 · 1% Lv3',
      icon: Users,
      tone: 'crimson',
      onClick: () => onNavigate?.('team'),
    },
    {
      key: 'bind_momo',
      label: isRw ? 'Konti ya MoMo (Bind MoMo)' : 'Bind MoMo Account',
      subtitle: user.payoutPhone || (isRw ? 'Shyiramo numero' : 'Not linked'),
      icon: CreditCard,
      tone: 'dark',
      onClick: () => {
        setPayoutMethod(user.payoutMethod || 'mtn');
        setPayoutPhone(user.payoutPhone || user.phone || '');
        setPayoutName(user.payoutName || '');
        setPayoutError(null);
        setActiveModal('bank_mgmt');
      },
    },
    {
      key: 'gift_code',
      label: isRw ? 'Kode y’Impano' : 'Gift Bonus Code',
      icon: Gift,
      tone: 'crimson',
      onClick: () => onOpenGiftCode?.(),
    },
    {
      key: 'wheel',
      label: isRw ? `Lucky Wheel (${freeSpins})` : `Lucky Wheel (${freeSpins} spins)`,
      icon: RotateCw,
      tone: 'crimson',
      onClick: () => onOpenLuckyWheel?.(),
    },
    {
      key: 'checkin',
      label: isRw ? 'Check-in ya Buri Munsi (+100 RWF)' : 'Daily Check-in (+100 RWF)',
      icon: CalendarCheck,
      tone: 'dark',
      onClick: () => {
        if (onOpenCheckIn) {
          onOpenCheckIn();
        } else if (onDailyCheckIn) {
          void onDailyCheckIn();
        }
      },
    },
    {
      key: 'support',
      label: isRw ? 'Ubufasha (Support)' : 'Customer Support',
      icon: Headphones,
      tone: 'dark',
      onClick: onOpenSupport,
    },
    {
      key: 'install_app',
      label: isRw ? 'Kuramo App' : 'Install App',
      icon: Download,
      tone: 'muted',
      onClick: () => setActiveModal('download_app'),
    },
    {
      key: 'change_pwd',
      label: isRw ? 'Hindura Ijambo ry’Ibanga' : 'Change Password',
      icon: Lock,
      tone: 'muted',
      onClick: () => {
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setPwdError(null);
        setActiveModal('change_pwd');
      },
    },
    {
      key: 'rules',
      label: isRw ? 'Amategeko & Ibyerekeye KFC' : 'About KFC & Official Rules',
      icon: Info,
      tone: 'muted',
      onClick: onOpenAbout,
    },
    ...(onToggleLanguage
      ? [
          {
            key: 'language',
            label: isRw ? 'Ururimi (Kinyarwanda -> English)' : 'Language (English -> Kinyarwanda)',
            subtitle: isRw ? 'Kanda uhindure mu Cyongereza' : 'Tap to switch to Kinyarwanda',
            icon: Globe,
            tone: 'dark' as const,
            onClick: onToggleLanguage,
          },
        ]
      : []),
  ];

  return (
    <div className="min-h-screen bg-[#faf7f5] pb-28 max-w-md md:max-w-4xl mx-auto">
      <MemberTopBar
        language={language}
        isAdmin={isAdminAccount}
        onCardAction={() => onNavigate?.('billing')}
        onNavigate={onNavigate}
        onOpenDeposit={onOpenDeposit}
        onOpenWithdraw={onOpenWithdraw}
        onOpenAbout={onOpenAbout}
        onOpenSupport={onOpenSupport}
        onOpenRecords={() => {
          setRecordTypeFilter('all');
          setRecordFilter('all');
          setActiveModal('account_records');
        }}
        onToggleLanguage={onToggleLanguage}
        onOpenAdmin={onOpenAdmin}
        onOpenDownloadApp={() => setActiveModal('download_app')}
        onLogout={onLogout}
      />

      {toastMsg && (
        <div className="fixed top-12 left-1/2 -translate-x-1/2 z-50 bg-gradient-to-r from-[#E4002B] to-[#B91C1C] text-white text-[15px] font-black px-5 py-3.5 rounded-full shadow-xl flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-white shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Single Clean Account Summary Card */}
      <div className="px-4 pt-4">
        <div className="relative rounded-3xl overflow-hidden bg-[#141414] text-white p-5 shadow-md">
          <img
            src={kfcProfileVip}
            alt="KFC VIP Member Suite"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#141414]/90 via-[#991B1B]/80 to-[#E4002B]/85" />
          <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="font-mono text-[22px] font-black block">
                {user.phone} · VIP{user.vipLevel}
              </span>
              <span className="text-sm font-bold text-white/90 block mt-0.5">
                {isRw ? 'Konti ya KFC' : 'KFC Kitchen Member'}
              </span>
            </div>
            {isAdminAccount && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="px-4 py-2 rounded-full bg-white text-[#E4002B] hover:bg-[#fef2f2] text-sm font-black flex items-center gap-1.5 cursor-pointer shadow-xs shrink-0"
              >
                <Shield className="w-4 h-4" />
                <span>Admin</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/20 text-center">
            <div>
              <span className="text-sm font-bold text-white/85 block">
                {isRw ? 'Wallet' : 'Balance'}
              </span>
              <span className="font-mono text-[17px] font-black block mt-0.5 tabular-nums">
                RWF {user.balance.toLocaleString()}
              </span>
            </div>
            <div className="border-x border-white/20 px-1">
              <span className="text-sm font-bold text-white/85 block">
                {isRw ? 'Inyungu' : 'Income'}
              </span>
              <span className="font-mono text-[17px] font-black block mt-0.5 tabular-nums">
                RWF {user.totalIncome.toLocaleString()}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate?.('tasks')}
              className="cursor-pointer hover:opacity-90"
            >
              <span className="text-sm font-bold text-white/85 block">
                {isRw ? 'Ibikoresho' : 'Units'}
              </span>
              <span className="font-mono text-[17px] font-black block mt-0.5 tabular-nums">
                {activeProductsCount}
              </span>
            </button>
          </div>
          </div>
        </div>
      </div>

      {/* Clean Streamlined Account Actions List */}
      <div className="px-4 pt-4">
        <div className="bg-white rounded-3xl border border-[#f3dcdc] divide-y divide-[#f3dcdc] overflow-hidden">
          {accountMenuItems.map((item) => {
            const Icon = item.icon;
            const iconClass =
              item.tone === 'crimson'
                ? 'text-[#E4002B]'
                : item.tone === 'dark'
                  ? 'text-[#141414]'
                  : 'text-[#52525b]';
            return (
              <button
                key={item.key}
                type="button"
                onClick={item.onClick}
                className="w-full min-h-[58px] px-4.5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#faf7f5] transition-colors text-left cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <Icon className={`w-5.5 h-5.5 shrink-0 ${iconClass}`} />
                  <div className="min-w-0">
                    <span className="text-[17px] font-extrabold text-[#141414] block truncate">
                      {item.label}
                    </span>
                    {item.subtitle && (
                      <span className="text-sm font-semibold text-[#64748b] block truncate">
                        {item.subtitle}
                      </span>
                    )}
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-[#94a3b8] shrink-0" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Clean Log Out Button */}
      <div className="px-4 pt-4">
        <button
          type="button"
          onClick={onLogout}
          className="w-full min-h-[54px] py-3.5 px-5 rounded-2xl bg-white border border-[#f3dcdc] hover:border-[#E4002B] text-[#B91C1C] font-black text-[17px] flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <Power className="w-5 h-5" />
          <span>{isRw ? 'Sohoka muri konti' : 'Log out'}</span>
        </button>
      </div>

      {/* MODAL: Account Records */}
      {activeModal === 'account_records' && (
        <div className="fixed inset-0 z-50 bg-[#141414]/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl border-t-4 sm:border border-[#E4002B]">
            <div className="p-4 border-b border-[#f3dcdc] flex items-center justify-between bg-[#141414] text-white">
              <h3 className="font-display font-black text-[19px]">
                {isRw ? 'Ibyakozwe (Records)' : 'Account Records'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="w-9 h-9 rounded-full flex items-center justify-center text-white hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-4 pt-3 flex items-center gap-2">
              <div className="flex-1 flex items-center gap-1 p-1 bg-[#faf7f5] border border-[#f3dcdc] rounded-xl">
                {(
                  [
                    { key: 'all', label: isRw ? 'Byose' : 'All' },
                    { key: 'deposit', label: 'Deposits' },
                    { key: 'withdraw', label: 'Withdraw' },
                    { key: 'other', label: isRw ? 'Inyungu' : 'Earnings' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setRecordTypeFilter(tab.key)}
                    className={`flex-1 py-2 px-1 rounded-lg text-[12px] font-black transition-colors cursor-pointer ${
                      recordTypeFilter === tab.key
                        ? 'bg-[#E4002B] text-white'
                        : 'text-[#475569]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <select
                aria-label="Filter status"
                value={recordFilter}
                onChange={(e) => setRecordFilter(e.target.value as RecordStatusFilter)}
                className="h-9 px-2.5 rounded-xl bg-[#faf7f5] border border-[#f3dcdc] text-xs font-extrabold text-[#141414] focus:outline-none"
              >
                <option value="all">{isRw ? 'Byose' : 'All'}</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <div className="p-4 overflow-y-auto space-y-2.5 flex-1">
              {(() => {
                const visibleItems = allAccountRecords.filter(
                  (item) =>
                    (recordTypeFilter === 'all' || item.kind === recordTypeFilter) &&
                    (recordFilter === 'all' || item.status === recordFilter)
                );
                if (visibleItems.length === 0) {
                  return (
                    <div className="py-10 text-center">
                      <p className="text-[#64748b] text-[15.5px] font-bold">
                        {isRw ? 'Nta byakozwe biri muri iki cyiciro.' : 'No records found.'}
                      </p>
                    </div>
                  );
                }
                return visibleItems.map((item) => (
                  <button
                    key={`${item.kind}-${item.id}`}
                    type="button"
                    onClick={() => setActiveReceipt(item)}
                    className="w-full text-left p-3.5 rounded-2xl border border-[#f3dcdc] hover:border-[#E4002B] bg-white space-y-1.5 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14.5px] font-black text-[#141414] truncate">
                        {item.title}
                      </span>
                      <span
                        className={`font-mono text-[16px] font-black shrink-0 tabular-nums ${
                          item.kind === 'withdraw' ? 'text-[#141414]' : 'text-[#E4002B]'
                        }`}
                      >
                        {item.kind === 'withdraw'
                          ? `-${Math.abs(item.amount).toLocaleString()}`
                          : `+${item.amount.toLocaleString()}`}{' '}
                        RWF
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      {renderStatusMeta(item.status)}
                      <span className="text-xs font-mono font-semibold text-[#64748b]">
                        {item.reviewedAt || item.timestamp}
                      </span>
                    </div>
                  </button>
                ));
              })()}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Regulation */}
      {activeModal === 'rules' && (
        <div className="fixed inset-0 z-50 bg-[#141414]/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl border-t-4 sm:border border-[#E4002B]">
            <div className="p-4 border-b border-[#f3dcdc] flex items-center justify-between bg-[#141414] text-white">
              <h3 className="font-display font-black text-[19px]">
                {isRw ? 'Amategeko ya KFC' : 'KFC Official Rules'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="w-9 h-9 rounded-full flex items-center justify-center text-white hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-3 text-[15.5px] font-semibold text-[#334155] leading-relaxed">
              <p>
                <strong className="text-[#E4002B]">1. {isRw ? 'Gutangira & Kubitsa:' : 'Starter & Recharge:'}</strong>{' '}
                {isRw
                  ? 'Kubitsa bitangira kuri RWF 1,000. Ibikoresho bya KFC bitangira kuri VIP1 (RWF 3,500 -> +500 RWF/munsi · iminsi 365) kugeza kuri VIP10.'
                  : 'Minimum deposit is RWF 1,000. KFC VIP plans start from VIP1 (RWF 3,500 -> +500 RWF/day · 365 days) up to VIP10.'}
              </p>
              <p>
                <strong className="text-[#B91C1C]">2. {isRw ? 'Impano & Lucky Wheel:' : 'Bonuses & Lucky Wheel:'}</strong>{' '}
                {isRw
                  ? 'Impano yo kwiyandikisha ni RWF 1,750 + amahirwe 2 ya Lucky Wheel; Daily Check-in ni RWF 100 buri munsi.'
                  : 'Welcome bonus is RWF 1,750 plus 2 Lucky Wheel spins, and daily check-in bonus is RWF 100.'}
              </p>
              <p>
                <strong className="text-[#E4002B]">3. {isRw ? 'Inyungu ya buri munsi:' : 'Daily Return:'}</strong>{' '}
                {isRw
                  ? 'Inyungu ya buri munsi yinjira buri masaha 24 kandi ushobora kugura ibikorwa byinshi bya KFC icyarimwe.'
                  : 'Daily returns credit automatically every 24 hours. Multiple KFC units can be owned simultaneously.'}
              </p>
              <p>
                <strong className="text-[#B91C1C]">4. {isRw ? 'Kubikuza & Itsinda:' : 'Withdrawals & Team:'}</strong>{' '}
                {isRw
                  ? 'Kubikuza bitangira kuri RWF 1,000 kugeza kuri 5,000,000 (ikiguzi 4%) 24/7. Komisiyo y’itsinda ni 29% (L1), 1% (L2), 1% (L3).'
                  : 'Minimum withdrawal RWF 1,000 up to RWF 5,000,000 (4% fee) 24/7. Team commission: 29% L1, 1% L2, 1% L3.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Bind Bank Card */}
      {activeModal === 'bank_mgmt' && (
        <div className="fixed inset-0 z-50 bg-[#141414]/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl border-t-4 sm:border border-[#E4002B]">
            <div className="p-4 border-b border-[#f3dcdc] flex items-center justify-between bg-[#141414] text-white">
              <h3 className="font-display font-black text-[19px]">
                {isRw ? 'Konti ya MoMo (Bind MoMo)' : 'Bind MoMo Account'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="w-9 h-9 rounded-full flex items-center justify-center text-white hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setPayoutError(null);
                let cleanPhone = payoutPhone.trim().replace(/[\s\-()]+/g, '');
                if (cleanPhone.startsWith('+250')) cleanPhone = '0' + cleanPhone.slice(4);
                else if (cleanPhone.startsWith('250') && cleanPhone.length >= 12)
                  cleanPhone = '0' + cleanPhone.slice(3);
                else if (cleanPhone.length === 9 && cleanPhone.startsWith('7'))
                  cleanPhone = '0' + cleanPhone;

                if (!/^07[2389]\d{7}$/.test(cleanPhone)) {
                  setPayoutError(
                    isRw
                      ? 'Shyiramo numero ya MoMo / Airtel nyayo (078XXXXXXX).'
                      : 'Please enter a valid 10-digit Mobile Money number.'
                  );
                  return;
                }
                if (payoutName.trim().length < 2) {
                  setPayoutError(
                    isRw ? 'Shyiramo amazina ya nyir’iyi numero.' : 'Please enter holder name.'
                  );
                  return;
                }
                setPayoutSaving(true);
                const ok = onSavePayoutAccount
                  ? await onSavePayoutAccount(payoutMethod, cleanPhone, payoutName.trim())
                  : true;
                setPayoutSaving(false);
                if (ok) {
                  setActiveModal(null);
                  showToast(
                    isRw
                      ? `Konti yawe (${cleanPhone}) yabitswe neza!`
                      : `MoMo account (${cleanPhone}) bound successfully!`
                  );
                } else {
                  setPayoutError(isRw ? 'Ntibyakunze kubika konti.' : 'Failed to save account.');
                }
              }}
              className="p-5 overflow-y-auto space-y-4"
            >
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPayoutMethod('mtn')}
                  className={`py-3 rounded-xl border text-[14px] font-black cursor-pointer ${
                    payoutMethod === 'mtn'
                      ? 'border-[#E4002B] bg-[#E4002B] text-white'
                      : 'border-[#f3dcdc] bg-white text-[#334155]'
                  }`}
                >
                  MTN MoMo (078/079)
                </button>
                <button
                  type="button"
                  onClick={() => setPayoutMethod('airtel')}
                  className={`py-3 rounded-xl border text-[14px] font-black cursor-pointer ${
                    payoutMethod === 'airtel'
                      ? 'border-[#141414] bg-[#141414] text-white'
                      : 'border-[#f3dcdc] bg-white text-[#334155]'
                  }`}
                >
                  Airtel Money (072/073)
                </button>
              </div>

              <div>
                <label className="block text-[14.5px] font-black text-[#141414] mb-1.5">
                  {isRw ? 'Numero yakiriraho amafaranga' : 'Receiving phone number'}
                </label>
                <input
                  type="tel"
                  value={payoutPhone}
                  onChange={(e) => setPayoutPhone(e.target.value)}
                  placeholder="078XXXXXXX"
                  className="w-full h-[52px] px-4 rounded-xl border border-[#f3dcdc] text-[17px] font-mono font-extrabold text-[#141414] focus:outline-none focus:border-[#E4002B]"
                  required
                />
              </div>

              <div>
                <label className="block text-[14.5px] font-black text-[#141414] mb-1.5">
                  {isRw ? "Amazina ya nyir'iyi numero" : 'Account holder name'}
                </label>
                <input
                  type="text"
                  value={payoutName}
                  onChange={(e) => setPayoutName(e.target.value)}
                  placeholder={isRw ? 'Urugero: Jean Claude Mugabo' : 'e.g. Jean Claude Mugabo'}
                  className="w-full h-[52px] px-4 rounded-xl border border-[#f3dcdc] text-[16px] font-extrabold text-[#141414] focus:outline-none focus:border-[#E4002B]"
                  required
                />
              </div>

              {payoutError && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-sm font-bold">
                  {payoutError}
                </div>
              )}

              <button
                type="submit"
                disabled={payoutSaving}
                className="w-full h-[52px] rounded-full bg-[#E4002B] hover:bg-[#B91C1C] text-white font-black text-[16.5px] cursor-pointer disabled:opacity-60 shadow-md"
              >
                {payoutSaving
                  ? isRw
                    ? 'Birabikwa...'
                    : 'Saving...'
                  : isRw
                    ? 'Bika Konti'
                    : 'Save Account'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Change Password */}
      {activeModal === 'change_pwd' && (
        <div className="fixed inset-0 z-50 bg-[#141414]/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl border-t-4 sm:border border-[#E4002B]">
            <div className="p-4 border-b border-[#f3dcdc] flex items-center justify-between bg-[#141414] text-white">
              <h3 className="font-display font-black text-[19px]">
                {isRw ? 'Hindura Ijambo ry’Ibanga' : 'Change Password'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="w-9 h-9 rounded-full flex items-center justify-center text-white hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleChangePassword} className="p-5 space-y-4">
              <div>
                <label className="block text-[14.5px] font-black text-[#141414] mb-1.5">
                  {isRw ? 'Ijambo ry’ibanga risanzwe' : 'Current Password'}
                </label>
                <input
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full h-[52px] px-4 rounded-xl border border-[#f3dcdc] text-[16px] font-extrabold text-[#141414] focus:outline-none focus:border-[#E4002B]"
                  required
                />
              </div>

              <div>
                <label className="block text-[14.5px] font-black text-[#141414] mb-1.5">
                  {isRw ? 'Ijambo ry’ibanga rishya' : 'New Password'}
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full h-[52px] px-4 rounded-xl border border-[#f3dcdc] text-[16px] font-extrabold text-[#141414] focus:outline-none focus:border-[#E4002B]"
                  required
                />
              </div>

              <div>
                <label className="block text-[14.5px] font-black text-[#141414] mb-1.5">
                  {isRw ? 'Ongera wandike iryo jambo' : 'Confirm New Password'}
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full h-[52px] px-4 rounded-xl border border-[#f3dcdc] text-[16px] font-extrabold text-[#141414] focus:outline-none focus:border-[#E4002B]"
                  required
                />
              </div>

              {pwdError && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-sm font-bold">
                  {pwdError}
                </div>
              )}

              <button
                type="submit"
                disabled={pwdSaving}
                className="w-full h-[52px] rounded-full bg-[#E4002B] hover:bg-[#B91C1C] text-white font-black text-[16.5px] cursor-pointer disabled:opacity-60 shadow-md"
              >
                {pwdSaving
                  ? isRw
                    ? 'Birabikwa...'
                    : 'Updating...'
                  : isRw
                    ? 'Emeza Guhindura'
                    : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Download APP */}
      <DownloadAppModal
        isOpen={activeModal === 'download_app'}
        onClose={() => setActiveModal(null)}
      />

      <TransactionReceiptModal
        receipt={activeReceipt}
        userPhone={user.phone}
        language={language}
        onClose={() => setActiveReceipt(null)}
      />
    </div>
  );
};
