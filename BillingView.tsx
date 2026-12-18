import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  Clock,
  XCircle,
  Search,
  Download,
  ChevronRight,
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
import { TransactionReceiptModal, ReceiptItemData } from './TransactionReceiptModal';
import { kfcBillingHub } from '../assets/images';

interface BillingViewProps {
  user: UserAccount;
  transactions: Transaction[];
  rechargeRequests?: RechargeRequest[];
  withdrawRequests?: WithdrawRequest[];
  onOpenDeposit: () => void;
  onOpenWithdraw: () => void;
  onOpenAbout: () => void;
  onOpenSupport: () => void;
  onToggleLanguage?: () => void;
  onNavigate?: (tab: TabType) => void;
  onOpenAdmin?: () => void;
  onOpenDownloadApp?: () => void;
  onLogout?: () => void;
  language: Language;
}

type LedgerType = 'all' | 'deposit' | 'withdraw' | 'other';
type LedgerStatus = 'all' | 'pending' | 'approved' | 'rejected';

export const BillingView: React.FC<BillingViewProps> = ({
  user,
  transactions,
  rechargeRequests = [],
  withdrawRequests = [],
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
  const [typeFilter, setTypeFilter] = useState<LedgerType>('all');
  const [statusFilter, setStatusFilter] = useState<LedgerStatus>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeReceipt, setActiveReceipt] = useState<ReceiptItemData | null>(null);

  const mapTxStatus = (s: Transaction['status']): 'pending' | 'approved' | 'rejected' => {
    if (s === 'completed') return 'approved';
    if (s === 'rejected') return 'rejected';
    return 'pending';
  };

  const allLedgerItems = useMemo<ReceiptItemData[]>(() => {
    const deposits: ReceiptItemData[] = rechargeRequests.map((r) => ({
      id: `dep-${r.id}`,
      kind: 'deposit',
      title: isRw
        ? `Kubitsa (${r.paymentMethod.toUpperCase()} · ${r.senderPhone})`
        : `Deposit (${r.paymentMethod.toUpperCase()} · ${r.senderPhone})`,
      subtitle: `Ref: ${r.transactionId}`,
      amount: r.amount,
      method: r.paymentMethod,
      reference: r.transactionId || r.id,
      status: r.status,
      timestamp: r.reviewedAt || r.timestamp,
    }));

    const depIds = new Set(rechargeRequests.map((r) => r.id));
    for (const tx of transactions) {
      if (tx.type !== 'deposit') continue;
      if (tx.requestId && depIds.has(tx.requestId)) continue;
      deposits.push({
        id: `tx-dep-${tx.id}`,
        kind: 'deposit',
        title: tx.description,
        subtitle: tx.method ? tx.method.toUpperCase() : 'Deposit',
        amount: tx.amount,
        method: tx.method,
        reference: tx.txHash || tx.id,
        status: mapTxStatus(tx.status),
        timestamp: tx.timestamp,
      });
    }

    const withdraws: ReceiptItemData[] = withdrawRequests.map((w) => ({
      id: `wd-${w.id}`,
      kind: 'withdraw',
      title: isRw
        ? `Kubikuza (${w.paymentMethod.toUpperCase()} · ${w.recipientPhone})`
        : `Withdraw (${w.paymentMethod.toUpperCase()} · ${w.recipientPhone})`,
      subtitle: isRw
        ? `Ubwakira: RWF ${w.netAmount.toLocaleString()} (Fee ${w.fee.toLocaleString()})`
        : `Net: RWF ${w.netAmount.toLocaleString()} · Fee RWF ${w.fee.toLocaleString()}`,
      amount: w.amount,
      netAmount: w.netAmount,
      fee: w.fee,
      method: w.paymentMethod,
      reference: w.id,
      status: w.status,
      timestamp: w.reviewedAt || w.timestamp,
    }));

    const wdIds = new Set(withdrawRequests.map((w) => w.id));
    for (const tx of transactions) {
      if (tx.type !== 'withdraw') continue;
      if (tx.requestId && wdIds.has(tx.requestId)) continue;
      withdraws.push({
        id: `tx-wd-${tx.id}`,
        kind: 'withdraw',
        title: tx.description,
        subtitle: tx.method ? tx.method.toUpperCase() : 'Withdraw',
        amount: tx.amount,
        method: tx.method,
        reference: tx.txHash || tx.id,
        status: mapTxStatus(tx.status),
        timestamp: tx.timestamp,
      });
    }

    const others: ReceiptItemData[] = transactions
      .filter((tx) => tx.type !== 'deposit' && tx.type !== 'withdraw')
      .map((tx) => ({
        id: `tx-other-${tx.id}`,
        kind: 'other',
        title: tx.description,
        subtitle: tx.type.replace(/_/g, ' ').toUpperCase(),
        amount: tx.amount,
        reference: tx.txHash || tx.id,
        status: mapTxStatus(tx.status),
        timestamp: tx.timestamp,
      }));

    return [...deposits, ...withdraws, ...others];
  }, [rechargeRequests, withdrawRequests, transactions, isRw]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allLedgerItems.filter((item) => {
      if (typeFilter !== 'all' && item.kind !== typeFilter) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        (item.reference || '').toLowerCase().includes(q) ||
        item.timestamp.toLowerCase().includes(q)
      );
    });
  }, [allLedgerItems, typeFilter, statusFilter, searchQuery]);

  const handleExportCsv = () => {
    const escapeCsv = (val: string | number | undefined) => {
      const s = String(val ?? '');
      return `"${s.replace(/"/g, '""')}"`;
    };
    const header = ['Reference', 'Type', 'Title', 'Channel', 'Amount_RWF', 'Status', 'Timestamp'];
    const lines = [
      header.join(','),
      ...filteredItems.map((item) =>
        [
          escapeCsv(item.reference || item.id),
          escapeCsv(item.kind),
          escapeCsv(item.title),
          escapeCsv(item.method || item.subtitle),
          item.kind === 'withdraw' ? -Math.abs(item.amount) : item.amount,
          escapeCsv(item.status),
          escapeCsv(item.timestamp),
        ].join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `KFC-Statement-${user.phone}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const renderStatus = (status: 'pending' | 'approved' | 'rejected') => {
    if (status === 'approved') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#16a34a]">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>{isRw ? 'Byemejwe' : 'Approved'}</span>
        </span>
      );
    }
    if (status === 'rejected') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#E4002B]">
          <XCircle className="w-3.5 h-3.5" />
          <span>{isRw ? 'Byanzwe' : 'Rejected'}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-600">
        <Clock className="w-3.5 h-3.5" />
        <span>{isRw ? 'Biracyagenzurwa' : 'Pending'}</span>
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-[#faf7f5] pb-28 max-w-md md:max-w-4xl mx-auto animate-in fade-in duration-150">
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

      {/* Main Wallet Balance Card */}
      <div className="px-4 pt-4">
        <div className="relative rounded-3xl overflow-hidden bg-[#141414] text-white p-5 shadow-md space-y-4">
          <img
            src={kfcBillingHub}
            alt="KFC Financial Billing Desk"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#141414]/90 via-[#991B1B]/80 to-[#E4002B]/85" />
          <div className="relative z-10 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-sm font-black uppercase tracking-widest text-white/90 block">
                {isRw ? 'Amafaranga Ari Kuri Konti' : 'Available Wallet Balance'}
              </span>
              <span className="font-mono text-[35px] font-black block leading-tight mt-1 tabular-nums">
                RWF {user.balance.toLocaleString()}
              </span>
            </div>
            <span className="text-sm font-black uppercase tracking-wider text-white/95 bg-white/15 px-3 py-1 rounded-full shrink-0">
              VIP{user.vipLevel}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-3 border-t border-white/25 text-center">
            <div>
              <span className="text-sm font-bold text-white/85 block">
                {isRw ? 'Inyungu yose' : 'Total Income'}
              </span>
              <span className="font-mono text-[17px] font-black block mt-0.5 tabular-nums">
                RWF {user.totalIncome.toLocaleString()}
              </span>
            </div>
            <div className="border-x border-white/25 px-1">
              <span className="text-sm font-bold text-white/85 block">
                {isRw ? 'Ayabikijwe' : 'Deposited'}
              </span>
              <span className="font-mono text-[17px] font-black block mt-0.5 tabular-nums">
                RWF {user.totalRecharged.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-sm font-bold text-white/85 block">
                {isRw ? 'Ayabikujwe' : 'Withdrawn'}
              </span>
              <span className="font-mono text-[17px] font-black block mt-0.5 tabular-nums">
                RWF {user.totalWithdrawn.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={onOpenDeposit}
              className="min-h-[50px] rounded-full bg-white text-[#E4002B] hover:bg-[#fef2f2] font-black text-[17px] flex items-center justify-center gap-2 shadow-sm cursor-pointer active:scale-95 transition-all"
            >
              <ArrowDownLeft className="w-5 h-5 stroke-[2.5]" />
              <span>{isRw ? 'Kubitsa' : 'Deposit'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenWithdraw}
              className="min-h-[50px] rounded-full bg-[#141414]/65 hover:bg-[#141414]/85 border border-white/55 text-white font-black text-[17px] flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-all"
            >
              <ArrowUpRight className="w-5 h-5 stroke-[2.5]" />
              <span>{isRw ? 'Kubikuza' : 'Withdraw'}</span>
            </button>
          </div>
          </div>
        </div>
      </div>

      {/* Transaction & Billing History Ledger */}
      <div className="px-4 pt-5 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h2 className="font-display text-[24px] font-black text-[#141414]">
            {isRw ? 'Inyemezabwishyu' : 'Billing History'}
          </h2>
          <div className="flex items-center gap-2">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as LedgerStatus)}
              className="h-10 px-3 rounded-xl bg-white border border-[#f3dcdc] text-[14.5px] font-extrabold text-[#141414] focus:outline-none focus:border-[#E4002B]"
            >
              <option value="all">{isRw ? 'Imiterere Yose' : 'All Status'}</option>
              <option value="pending">{isRw ? 'Bitegereje' : 'Pending'}</option>
              <option value="approved">{isRw ? 'Byemejwe' : 'Approved'}</option>
              <option value="rejected">{isRw ? 'Byanzwe' : 'Rejected'}</option>
            </select>

            {filteredItems.length > 0 && (
              <button
                type="button"
                onClick={handleExportCsv}
                className="h-10 px-3.5 rounded-xl bg-white border border-[#f3dcdc] hover:border-[#E4002B] text-[14px] font-black text-[#141414] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4 text-[#E4002B]" />
                <span>CSV</span>
              </button>
            )}
          </div>
        </div>

        {/* Search + Type Filter */}
        <div className="relative">
          <Search className="w-4.5 h-4.5 text-[#64748b] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isRw
                ? 'Shakisha kode, numero cyangwa igikorwa...'
                : 'Search by reference, phone, or activity...'
            }
            className="w-full h-12 pl-11 pr-4 rounded-2xl bg-white border border-[#f3dcdc] focus:border-[#E4002B] text-[16px] font-semibold text-[#141414] focus:outline-none"
          />
        </div>

        <div className="bg-white border border-[#f3dcdc] rounded-2xl p-1 grid grid-cols-4 gap-1 text-[14.5px] font-extrabold">
          {(
            [
              { key: 'all', label: isRw ? 'Byose' : 'All' },
              { key: 'deposit', label: isRw ? 'Kubitsa' : 'Deposits' },
              { key: 'withdraw', label: isRw ? 'Kubikuza' : 'Withdraws' },
              { key: 'other', label: isRw ? 'Inyungu' : 'Earnings' },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTypeFilter(t.key)}
              className={`min-h-[44px] py-2 px-1 rounded-xl transition-colors cursor-pointer ${
                typeFilter === t.key
                  ? 'bg-[#E4002B] text-white font-black'
                  : 'text-[#475569] hover:text-[#E4002B]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Ledger Cards */}
        {filteredItems.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#f3dcdc] p-8 text-center">
            <p className="text-[17px] font-bold text-[#64748b]">
              {isRw
                ? 'Nta bikorwa by’amafaranga biraboneka muri iki cyiciro.'
                : 'No billing records found in this filter yet.'}
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveReceipt(item)}
                className="w-full text-left bg-white rounded-2xl border border-[#f3dcdc] hover:border-[#E4002B] p-4 flex items-center justify-between gap-3 cursor-pointer transition-colors"
              >
                <div className="min-w-0 space-y-1">
                  <p className="text-[16.5px] font-extrabold text-[#141414] truncate">
                    {item.title}
                  </p>
                  <p className="text-[14px] font-semibold text-[#64748b] truncate">
                    {item.subtitle} · {item.timestamp}
                  </p>
                  <div className="flex items-center gap-2">
                    {renderStatus(item.status)}
                    <span className="text-[13px] font-bold text-[#94a3b8]">
                      · {isRw ? 'Reba Inyemezabwishyu' : 'Receipt'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`font-mono text-[17.5px] font-black tabular-nums block ${
                      item.kind === 'withdraw' ? 'text-[#141414]' : 'text-[#E4002B]'
                    }`}
                  >
                    {item.kind === 'withdraw'
                      ? `-${Math.abs(item.amount).toLocaleString()}`
                      : `+${item.amount.toLocaleString()}`}{' '}
                    RWF
                  </span>
                  <ChevronRight className="w-4.5 h-4.5 text-[#94a3b8]" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <TransactionReceiptModal
        receipt={activeReceipt}
        userPhone={user.phone}
        language={language}
        onClose={() => setActiveReceipt(null)}
      />
    </div>
  );
};
