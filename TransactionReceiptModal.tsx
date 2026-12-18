import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  Clock,
  XCircle,
  Copy,
  Check,
  Download,
  FileText,
} from 'lucide-react';
import { Language } from '../types';

export interface ReceiptItemData {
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
  timestamp: string;
}

interface TransactionReceiptModalProps {
  receipt: ReceiptItemData | null;
  userPhone: string;
  language: Language;
  onClose: () => void;
}

export const TransactionReceiptModal: React.FC<TransactionReceiptModalProps> = ({
  receipt,
  userPhone,
  language,
  onClose,
}) => {
  const isRw = language === 'rw';
  const [copied, setCopied] = useState(false);

  if (!receipt) return null;

  const refText = receipt.reference || receipt.id;

  const handleCopyRef = async () => {
    try {
      await navigator.clipboard.writeText(refText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 820;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background
    ctx.fillStyle = '#faf7f5';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Card surface
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(28, 28, 584, 764);
    ctx.strokeStyle = '#f3dcdc';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, 584, 764);

    // Top KFC Header Bar
    ctx.fillStyle = '#141414';
    ctx.fillRect(28, 28, 584, 108);
    ctx.fillStyle = '#E4002B';
    ctx.fillRect(28, 132, 584, 6);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('KFC RWANDA', 56, 84);
    ctx.fillStyle = '#fca5a5';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(
      isRw ? 'INYEMEZABWISHYU YEMEWE' : 'OFFICIAL DIGITAL RECEIPT',
      56,
      114
    );

    // Amount Hero
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(isRw ? 'AMAJYAMBERE / UMUBARE' : 'TRANSACTION AMOUNT', 56, 184);

    ctx.fillStyle = receipt.kind === 'withdraw' ? '#141414' : '#E4002B';
    ctx.font = 'bold 42px monospace';
    const prefix = receipt.kind === 'withdraw' ? '-' : '+';
    ctx.fillText(`${prefix}RWF ${Math.abs(receipt.amount).toLocaleString()}`, 56, 234);

    // Status line
    const statusText =
      receipt.status === 'approved'
        ? isRw
          ? 'BYEMEJWE (APPROVED)'
          : 'APPROVED'
        : receipt.status === 'rejected'
          ? isRw
            ? 'BYANZWE (REJECTED)'
            : 'REJECTED'
          : isRw
            ? 'BIRACYAGENZURWA (PENDING)'
            : 'PENDING';
    ctx.fillStyle =
      receipt.status === 'approved'
        ? '#16a34a'
        : receipt.status === 'rejected'
          ? '#E4002B'
          : '#d97706';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(statusText, 56, 274);

    // Divider
    ctx.strokeStyle = '#f3dcdc';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(56, 304);
    ctx.lineTo(584, 304);
    ctx.stroke();

    // Detail rows
    const rows: [string, string][] = [
      [isRw ? 'Igikorwa' : 'Description', receipt.title.slice(0, 42)],
      [isRw ? 'Nomero ya Konti' : 'Member Account', userPhone],
      [isRw ? 'Nomero y’Inyemezabwishyu' : 'Reference ID', refText.slice(0, 34)],
      [
        isRw ? 'Uburyo' : 'Channel / Type',
        (receipt.method || receipt.subtitle || receipt.kind).toUpperCase().slice(0, 34),
      ],
      [isRw ? 'Igihe' : 'Timestamp', receipt.timestamp],
    ];
    if (typeof receipt.netAmount === 'number') {
      rows.push([
        isRw ? 'Ayo wakira (Net)' : 'Net Payout',
        `RWF ${receipt.netAmount.toLocaleString()}`,
      ]);
    }
    if (typeof receipt.fee === 'number' && receipt.fee > 0) {
      rows.push([
        isRw ? 'Ikiguzi (Fee)' : 'Service Fee',
        `RWF ${receipt.fee.toLocaleString()}`,
      ]);
    }

    let y = 348;
    for (const [label, val] of rows) {
      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(label, 56, y);

      ctx.fillStyle = '#141414';
      ctx.font = 'bold 17px monospace';
      ctx.fillText(val, 56, y + 24);
      y += 62;
    }

    // Footer Seal
    ctx.fillStyle = '#94a3b8';
    ctx.font = '14px sans-serif';
    ctx.fillText('KFC Rwanda Financial Ledger · Verified Record', 56, 762);

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `KFC-Receipt-${refText.replace(/[^a-zA-Z0-9_-]/g, '')}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const statusNode =
    receipt.status === 'approved' ? (
      <span className="inline-flex items-center gap-1.5 text-sm font-black text-[#16a34a]">
        <CheckCircle2 className="w-4 h-4" />
        <span>{isRw ? 'Byemejwe (Approved)' : 'Approved'}</span>
      </span>
    ) : receipt.status === 'rejected' ? (
      <span className="inline-flex items-center gap-1.5 text-sm font-black text-[#E4002B]">
        <XCircle className="w-4 h-4" />
        <span>{isRw ? 'Byanzwe (Rejected)' : 'Rejected'}</span>
      </span>
    ) : (
      <span className="inline-flex items-center gap-1.5 text-sm font-black text-amber-600">
        <Clock className="w-4 h-4" />
        <span>{isRw ? 'Biracyagenzurwa (Pending)' : 'Pending Verification'}</span>
      </span>
    );

  return (
    <div
      className="fixed inset-0 z-50 bg-[#141414]/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl border-t-4 sm:border border-[#E4002B]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-[#141414] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-[#E4002B]" />
            <div>
              <h3 className="font-display text-lg font-black leading-tight">
                {isRw ? 'Inyemezabwishyu ya KFC' : 'Official KFC Receipt'}
              </h3>
              <p className="text-xs font-semibold text-white/75">
                KFC Rwanda · Digital Ledger
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Receipt Body */}
        <div className="p-5 space-y-4">
          <div className="text-center py-3 rounded-2xl bg-[#faf7f5] border border-[#f3dcdc] space-y-1.5">
            <span className="text-xs font-bold text-[#64748b] block">
              {isRw ? 'Umubare w’Amafaranga' : 'Transaction Amount'}
            </span>
            <span
              className={`font-mono text-3xl font-black tabular-nums block ${
                receipt.kind === 'withdraw' ? 'text-[#141414]' : 'text-[#E4002B]'
              }`}
            >
              {receipt.kind === 'withdraw' ? '-' : '+'}RWF{' '}
              {Math.abs(receipt.amount).toLocaleString()}
            </span>
            <div className="pt-0.5">{statusNode}</div>
          </div>

          <div className="divide-y divide-[#f3dcdc] border border-[#f3dcdc] rounded-2xl px-4 text-sm">
            <div className="py-2.5 flex items-center justify-between gap-3">
              <span className="text-[#64748b] font-semibold">
                {isRw ? 'Igikorwa' : 'Description'}
              </span>
              <span className="font-extrabold text-[#141414] text-right truncate max-w-[60%]">
                {receipt.title}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-3">
              <span className="text-[#64748b] font-semibold">
                {isRw ? 'Konti' : 'Member'}
              </span>
              <span className="font-mono font-extrabold text-[#141414] tabular-nums">
                {userPhone}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-3">
              <span className="text-[#64748b] font-semibold">
                {isRw ? 'Nomero (Ref)' : 'Reference ID'}
              </span>
              <button
                type="button"
                onClick={() => void handleCopyRef()}
                className="font-mono font-extrabold text-[#E4002B] flex items-center gap-1.5 cursor-pointer hover:underline truncate max-w-[60%]"
              >
                <span className="truncate">{refText}</span>
                {copied ? (
                  <Check className="w-3.5 h-3.5 shrink-0 text-[#16a34a]" />
                ) : (
                  <Copy className="w-3.5 h-3.5 shrink-0" />
                )}
              </button>
            </div>
            {typeof receipt.netAmount === 'number' && (
              <div className="py-2.5 flex items-center justify-between gap-3">
                <span className="text-[#64748b] font-semibold">
                  {isRw ? 'Ayo wakira (Net)' : 'Net Payout'}
                </span>
                <span className="font-mono font-black text-[#141414] tabular-nums">
                  RWF {receipt.netAmount.toLocaleString()}
                </span>
              </div>
            )}
            {typeof receipt.fee === 'number' && receipt.fee > 0 && (
              <div className="py-2.5 flex items-center justify-between gap-3">
                <span className="text-[#64748b] font-semibold">
                  {isRw ? 'Ikiguzi (Fee)' : 'Service Fee'}
                </span>
                <span className="font-mono font-extrabold text-[#52525b] tabular-nums">
                  RWF {receipt.fee.toLocaleString()}
                </span>
              </div>
            )}
            <div className="py-2.5 flex items-center justify-between gap-3">
              <span className="text-[#64748b] font-semibold">
                {isRw ? 'Igihe' : 'Timestamp'}
              </span>
              <span className="font-mono font-semibold text-[#141414] text-xs tabular-nums">
                {receipt.timestamp}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => void handleCopyRef()}
              className="min-h-[46px] px-4 rounded-full bg-[#faf7f5] border border-[#f3dcdc] hover:border-[#E4002B] text-[#141414] text-sm font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-[#16a34a]" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? (isRw ? 'Byakopiwe' : 'Copied') : isRw ? 'Koporora Ref' : 'Copy Ref'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadPng}
              className="min-h-[46px] px-4 rounded-full bg-[#E4002B] hover:bg-[#B91C1C] text-white text-sm font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-sm"
            >
              <Download className="w-4 h-4" />
              <span>{isRw ? 'Bika PNG' : 'Save PNG'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
