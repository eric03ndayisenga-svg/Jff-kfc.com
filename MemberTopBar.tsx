import React, { useState } from 'react';
import {
  CreditCard,
  Menu,
  X,
  Wallet,
  Banknote,
  Info,
  Headphones,
  ClipboardList,
  HelpCircle,
  Shield,
  LogOut,
  Download,
  Gamepad2,
  Store,
  Globe,
} from 'lucide-react';
import { Language } from '../types';
import { TabType } from './Navigation';

interface MemberTopBarProps {
  language: Language;
  isAdmin?: boolean;
  onCardAction?: () => void;
  onBrandClick?: () => void;
  onNavigate?: (tab: TabType) => void;
  onOpenDeposit?: () => void;
  onOpenWithdraw?: () => void;
  onOpenAbout?: () => void;
  onOpenSupport?: () => void;
  onOpenRecords?: () => void;
  onOpenFaq?: () => void;
  onToggleLanguage?: () => void;
  onOpenAdmin?: () => void;
  onOpenDownloadApp?: () => void;
  onLogout?: () => void;
}

export const MemberTopBar: React.FC<MemberTopBarProps> = ({
  language,
  isAdmin = false,
  onCardAction,
  onBrandClick,
  onNavigate,
  onOpenDeposit,
  onOpenWithdraw,
  onOpenAbout,
  onOpenSupport,
  onOpenRecords,
  onOpenFaq,
  onToggleLanguage,
  onOpenAdmin,
  onOpenDownloadApp,
  onLogout,
}) => {
  const isRw = language === 'rw';
  const [menuOpen, setMenuOpen] = useState(false);

  const runAction = (fn?: () => void) => {
    setMenuOpen(false);
    if (fn) fn();
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#f3dcdc] px-4 py-2.5 flex items-center justify-between w-full max-w-md md:max-w-4xl mx-auto">
        <button
          type="button"
          onClick={() => runAction(onBrandClick || (() => onNavigate?.('home')))}
          className="text-left cursor-pointer flex items-center gap-2 min-h-[40px]"
        >
          <span className="font-display text-[25px] font-black tracking-[0.2em] text-[#E4002B] uppercase leading-none">
            KFC
          </span>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          {onToggleLanguage && (
            <button
              type="button"
              onClick={onToggleLanguage}
              aria-label={isRw ? 'Switch to English' : 'Hindura mu Kinyarwanda'}
              className="h-10 px-3.5 rounded-full border border-[#f3dcdc] bg-white hover:border-[#E4002B] text-[#141414] hover:text-[#E4002B] text-sm font-black tracking-wide flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Globe className="w-4 h-4 text-[#E4002B]" />
              <span>{isRw ? 'EN' : 'RW'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() =>
              runAction(
                onCardAction ||
                  (onNavigate ? () => onNavigate('billing') : undefined) ||
                  onOpenDeposit ||
                  onOpenWithdraw
              )
            }
            aria-label={isRw ? 'Wallet & Kubitsa' : 'Wallet & Billing'}
            className="w-10 h-10 rounded-full border border-[#f3dcdc] bg-white hover:border-[#E4002B] text-[#141414] hover:text-[#E4002B] flex items-center justify-center transition-colors cursor-pointer"
          >
            <CreditCard className="w-[18px] h-[18px] stroke-[2]" />
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Member Menu"
            className="w-10 h-10 rounded-full bg-[#E4002B] hover:bg-[#B91C1C] text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            {menuOpen ? (
              <X className="w-[18px] h-[18px] stroke-[2.4]" />
            ) : (
              <Menu className="w-[18px] h-[18px] stroke-[2.4]" />
            )}
          </button>
        </div>
      </header>

      {/* Clean Compact Menu Drawer (non-duplicate utility actions) */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#141414]/55 backdrop-blur-xs flex justify-center items-start animate-in fade-in duration-150"
          onClick={() => setMenuOpen(false)}
        >
          <div
            className="w-full max-w-md md:max-w-lg bg-white border-b border-[#f3dcdc] shadow-xl overflow-hidden animate-in slide-in-from-top duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 bg-[#141414] text-white flex items-center justify-between">
              <span className="font-display text-lg font-black tracking-wide">
                {isRw ? 'Ibikubiyemo' : 'Quick Menu'}
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close Menu"
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 grid grid-cols-2 gap-2.5 max-h-[75vh] overflow-y-auto">
              {onNavigate && (
                <>
                  <button
                    type="button"
                    onClick={() => runAction(() => onNavigate('games'))}
                    className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl border border-[#f3dcdc] hover:border-[#E4002B] hover:bg-[#fef2f2] text-left cursor-pointer"
                  >
                    <Gamepad2 className="w-4.5 h-4.5 text-[#E4002B] shrink-0" />
                    <span className="text-[16px] font-bold text-[#141414]">
                      {isRw ? 'Imikino' : 'Play Room'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => runAction(() => onNavigate('tasks'))}
                    className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl border border-[#f3dcdc] hover:border-[#E4002B] hover:bg-[#fef2f2] text-left cursor-pointer"
                  >
                    <Store className="w-4.5 h-4.5 text-[#141414] shrink-0" />
                    <span className="text-[16px] font-bold text-[#141414]">
                      {isRw ? 'Igikoni' : 'My Kitchen'}
                    </span>
                  </button>
                </>
              )}

              {onOpenDeposit && (
                <button
                  type="button"
                  onClick={() => runAction(onOpenDeposit)}
                  className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl border border-[#f3dcdc] hover:border-[#E4002B] hover:bg-[#fef2f2] text-left cursor-pointer"
                >
                  <Wallet className="w-4.5 h-4.5 text-[#E4002B] shrink-0" />
                  <span className="text-[16px] font-bold text-[#141414]">
                    {isRw ? 'Kubitsa' : 'Deposit'}
                  </span>
                </button>
              )}

              {onOpenWithdraw && (
                <button
                  type="button"
                  onClick={() => runAction(onOpenWithdraw)}
                  className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl border border-[#f3dcdc] hover:border-[#E4002B] hover:bg-[#fef2f2] text-left cursor-pointer"
                >
                  <Banknote className="w-4.5 h-4.5 text-[#B91C1C] shrink-0" />
                  <span className="text-[16px] font-bold text-[#141414]">
                    {isRw ? 'Kubikuza' : 'Withdraw'}
                  </span>
                </button>
              )}

              {onOpenRecords && (
                <button
                  type="button"
                  onClick={() => runAction(onOpenRecords)}
                  className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl border border-[#f3dcdc] hover:border-[#E4002B] hover:bg-[#fef2f2] text-left cursor-pointer"
                >
                  <ClipboardList className="w-4.5 h-4.5 text-[#E4002B] shrink-0" />
                  <span className="text-[16px] font-bold text-[#141414]">
                    {isRw ? 'Ibyakozwe' : 'Records'}
                  </span>
                </button>
              )}

              {onOpenSupport && (
                <button
                  type="button"
                  onClick={() => runAction(onOpenSupport)}
                  className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl border border-[#f3dcdc] hover:border-[#E4002B] hover:bg-[#fef2f2] text-left cursor-pointer"
                >
                  <Headphones className="w-4.5 h-4.5 text-[#B91C1C] shrink-0" />
                  <span className="text-[16px] font-bold text-[#141414]">
                    {isRw ? 'Ubufasha' : 'Support'}
                  </span>
                </button>
              )}

              {onOpenAbout && (
                <button
                  type="button"
                  onClick={() => runAction(onOpenAbout)}
                  className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl border border-[#f3dcdc] hover:border-[#E4002B] hover:bg-[#fef2f2] text-left cursor-pointer"
                >
                  <Info className="w-4.5 h-4.5 text-[#E4002B] shrink-0" />
                  <span className="text-[16px] font-bold text-[#141414]">
                    {isRw ? 'Ibyerekeye' : 'About KFC'}
                  </span>
                </button>
              )}

              {onOpenFaq && (
                <button
                  type="button"
                  onClick={() => runAction(onOpenFaq)}
                  className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl border border-[#f3dcdc] hover:border-[#E4002B] hover:bg-[#fef2f2] text-left cursor-pointer"
                >
                  <HelpCircle className="w-4.5 h-4.5 text-[#B91C1C] shrink-0" />
                  <span className="text-[16px] font-bold text-[#141414]">FAQ</span>
                </button>
              )}

              {onOpenDownloadApp && (
                <button
                  type="button"
                  onClick={() => runAction(onOpenDownloadApp)}
                  className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl border border-[#f3dcdc] hover:border-[#E4002B] hover:bg-[#fef2f2] text-left cursor-pointer col-span-2"
                >
                  <Download className="w-4.5 h-4.5 text-[#141414] shrink-0" />
                  <span className="text-[16px] font-bold text-[#141414]">
                    {isRw ? 'Kuramo App' : 'Install App'}
                  </span>
                </button>
              )}

              {isAdmin && onOpenAdmin && (
                <button
                  type="button"
                  onClick={() => runAction(onOpenAdmin)}
                  className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl bg-gradient-to-r from-[#E4002B] to-[#141414] text-white text-left cursor-pointer shadow-sm col-span-2"
                >
                  <Shield className="w-4.5 h-4.5 shrink-0" />
                  <span className="text-[16px] font-bold">Admin Console</span>
                </button>
              )}
            </div>

            {onLogout && (
              <div className="px-4 py-3 border-t border-[#f3dcdc] bg-[#faf7f5]">
                <button
                  type="button"
                  onClick={() => runAction(onLogout)}
                  className="w-full py-2.5 px-4 rounded-xl border border-[#E4002B] bg-white hover:bg-[#E4002B] text-[#B91C1C] hover:text-white text-[16px] font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{isRw ? 'Sohoka muri konti' : 'Log out'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
