import React from 'react';
import { LayoutGrid, ShoppingBag, Gamepad2, Wallet, User } from 'lucide-react';
import { Language } from '../types';

export type TabType = 'home' | 'products' | 'games' | 'tasks' | 'billing' | 'team' | 'profile';

interface NavigationProps {
  currentTab: TabType;
  onChangeTab: (tab: TabType) => void;
  onShareInvite?: () => void;
  language: Language;
}

export const Navigation: React.FC<NavigationProps> = ({
  currentTab,
  onChangeTab,
  language,
}) => {
  const isRw = language === 'rw';

  const navItems: {
    id: TabType;
    labelRw: string;
    labelEn: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    { id: 'home', labelRw: 'Ahabanza', labelEn: 'Home', icon: LayoutGrid },
    { id: 'products', labelRw: 'Menu VIP', labelEn: 'Menu VIP', icon: ShoppingBag },
    { id: 'games', labelRw: 'Imikino', labelEn: 'Play', icon: Gamepad2 },
    { id: 'billing', labelRw: 'Wallet', labelEn: 'Billing', icon: Wallet },
    { id: 'profile', labelRw: 'Konti', labelEn: 'Account', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#f3dcdc] max-w-md md:max-w-4xl mx-auto pb-safe shadow-sm">
      <div className="grid grid-cols-5 h-[78px]">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.id === 'profile'
              ? currentTab === 'profile' || currentTab === 'team' || currentTab === 'tasks'
              : currentTab === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeTab(item.id)}
              className={`relative flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer px-1 ${
                isActive ? 'text-[#E4002B]' : 'text-[#52525b] hover:text-[#B91C1C]'
              }`}
            >
              {isActive && (
                <span className="absolute top-0 inset-x-3 h-[3.5px] rounded-b-full bg-[#E4002B]" />
              )}
              <Icon
                className={`w-[25px] h-[25px] ${
                  isActive ? 'stroke-[2.6] fill-[#E4002B]/15' : 'stroke-[2]'
                }`}
              />
              <span
                className={`text-[14px] leading-none tracking-tight whitespace-nowrap ${
                  isActive ? 'font-black text-[#E4002B]' : 'font-bold text-[#3f3f46]'
                }`}
              >
                {isRw ? item.labelRw : item.labelEn}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
