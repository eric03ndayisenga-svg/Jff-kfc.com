import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Send,
  CheckCheck,
  Users,
  Radio,
  Headphones,
} from 'lucide-react';
import { Language, AdminSettings } from '../types';
import { kfcBrandLogo, kfcSupportDesk } from '../assets/images';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: string;
  status?: 'sent' | 'delivered' | 'read';
}

interface LiveChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  adminSettings: AdminSettings;
  userPhone?: string;
}

export const LiveChatModal: React.FC<LiveChatModalProps> = ({
  isOpen,
  onClose,
  language,
  adminSettings,
}) => {
  const isRw = language === 'rw';
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const initialGreeting: ChatMessage = {
    id: 'welcome-1',
    sender: 'agent',
    text: isRw
      ? 'Muraho neza! Murakaza neza kuri Live Chat ya KFC. Niteguye kugufasha ako kanya ku bibazo byo kubitsa (RWF 1,000+), kubikuza (RWF 1,000+), ibikorwa bya VIP1–VIP10, cyangwa komisiyo z’itsinda (29% / 1% / 1%).'
      : 'Hello! Welcome to KFC Live Support. How can I assist you right now regarding deposits (RWF 1,000+), instant withdrawals (RWF 1,000+), VIP1–VIP10 kitchen & delivery units, or referral rewards (29% / 1% / 1%)?',
    timestamp: 'Just now',
    status: 'read',
  };

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem('kfc_live_chat_history');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return [initialGreeting];
  });

  const [inputText, setInputText] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [confirmClear, setConfirmClear] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem('kfc_live_chat_history', JSON.stringify(messages));
    } catch {
      // ignore
    }
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => inputRef.current?.focus(), 250);
    }
  }, [isOpen, messages, isTyping]);

  if (!isOpen) return null;

  const quickQuestions = isRw
    ? [
        { label: 'Uburyo bwo Kubitsa', query: 'Ndashaka kumenya uburyo bwo kubitsa kuri MoMo cyangwa Airtel' },
        { label: 'Kubikuza', query: 'Amafaranga make yo kubikuza ni angahe kandi bifata igihe kingana iki?' },
        { label: 'VIP1 – VIP10', query: 'Nsobanurira ibyerekeye KFC VIP1 na VIP2' },
        { label: 'Komisiyo (29%)', query: 'Komisiyo yo gutumira inshuti ikora ite?' },
        { label: 'Telegram', query: 'Telegram Group na Channel byanyu ni ibihe?' },
      ]
    : [
        { label: 'How to Deposit', query: 'How do I deposit using MoMo or Airtel Money?' },
        { label: 'Withdrawals', query: 'What is the minimum withdrawal and fee?' },
        { label: 'VIP1 – VIP10', query: 'Tell me about KFC VIP1 and VIP2 kitchen & delivery income' },
        { label: 'Team Cashback', query: 'How does the 29% L1 referral reward work?' },
        { label: 'Telegram', query: 'Where can I join the official KFC Telegram group?' },
      ];

  const generateAgentReply = (userQuery: string): string => {
    const q = userQuery.toLowerCase();

    if (q.includes('bitsa') || q.includes('deposit') || q.includes('momo') || q.includes('airtel')) {
      const minDep = (adminSettings.minDeposit || 1000).toLocaleString();
      return isRw
        ? `Kubitsa muri KFC biroroshye! Kanda "Recharge", uhitemo MTN MoMo cyangwa Airtel Money. Byibuze ni RWF ${minDep}.`
        : `Recharging is quick 24/7! Tap "Recharge", choose MTN MoMo or Airtel Money. Minimum deposit is RWF ${minDep}.`;
    }

    if (q.includes('bikuza') || q.includes('withdraw') || q.includes('amafaranga make') || q.includes('minimum')) {
      const minWith = (adminSettings.minWithdrawal || 1000).toLocaleString();
      const feePct = adminSettings.withdrawalFeePercent ?? 4;
      return isRw
        ? `Kubikuza bitangirira kuri RWF ${minWith} (ikiguzi ${feePct}%). Amafaranga agera kuri MoMo cyangwa Airtel mu minota mike nyuma yo kwemezwa.`
        : `Minimum withdrawal is RWF ${minWith} (${feePct}% fee). Funds arrive shortly via MTN MoMo or Airtel Money.`;
    }

    if (q.includes('vip') || q.includes('kfc') || q.includes('zinger') || q.includes('bucket') || q.includes('3500') || q.includes('6000')) {
      return isRw
        ? 'VIP1 KFC Zinger Burger & Fries Combo igura RWF 3,500 igatanga +RWF 500 buri munsi mu minsi 365, na VIP2 KFC Crispy Hot Wings & Twister Box igura RWF 6,000 igatanga +RWF 1,200 buri munsi mu minsi 365! Ushobora kugura ibikoresho byinshi icyarimwe.'
        : 'VIP1 KFC Zinger Burger & Fries Combo is RWF 3,500 (+RWF 500/day for 365 days) and VIP2 Crispy Hot Wings & Twister Box is RWF 6,000 (+RWF 1,200/day for 365 days)! You can purchase multiple units.';
    }

    if (q.includes('itsinda') || q.includes('team') || q.includes('29') || q.includes('38') || q.includes('komisiyo')) {
      return isRw
        ? 'Tumira inshuti zishore imari ubone ako kanya 29% (Level 1), 1% (Level 2), na 1% (Level 3)!'
        : 'Invite friends to invest and earn 29% (Level 1), 1% (Level 2), and 1% (Level 3) instant referral rewards!';
    }

    if (q.includes('telegram') || q.includes('group') || q.includes('support') || q.includes('channel')) {
      return isRw
        ? `Injira muri Telegram Group (${adminSettings.telegramGroup || 'https://t.me/kfc_group_chat'}), Channel (${adminSettings.telegramChannel || 'https://t.me/kfc_channel'}), cyangwa uvugishe Support (${adminSettings.telegramSupport || 'https://t.me/KFC_support'}).`
        : `Join our Telegram Group (${adminSettings.telegramGroup || 'https://t.me/kfc_group_chat'}), Channel (${adminSettings.telegramChannel || 'https://t.me/kfc_channel'}), or message Support (${adminSettings.telegramSupport || 'https://t.me/KFC_support'}).`;
    }

    return isRw
      ? `Urakoze kutwandikira! Ushobora no kuvugisha abakozi bacu kuri Telegram: ${adminSettings.telegramSupport || 'https://t.me/KFC_support'}.`
      : `Thank you for messaging KFC! Our Telegram support desk is also ready at ${adminSettings.telegramSupport || 'https://t.me/KFC_support'}.`;
  };

  const handleSendMessage = (textToSend?: string) => {
    const messageContent = (textToSend || inputText).trim();
    if (!messageContent) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: messageContent,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'delivered',
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    setTimeout(() => {
      const replyText = generateAgentReply(messageContent);
      const agentMsg: ChatMessage = {
        id: `agent-${Date.now()}`,
        sender: 'agent',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: 'read',
      };
      setMessages((prev) => [...prev, agentMsg]);
      setIsTyping(false);
    }, 600);
  };

  const handleClearHistory = () => {
    setMessages([initialGreeting]);
    localStorage.removeItem('kfc_live_chat_history');
    setConfirmClear(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#141414]/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in font-sans">
      <div className="w-full max-w-md bg-white border-2 border-[#E4002B] rounded-t-3xl sm:rounded-3xl h-[620px] max-h-[95vh] flex flex-col overflow-hidden shadow-2xl animate-in slide-in-from-bottom">
        {/* Chat Header */}
        <div className="p-3.5 bg-gradient-to-r from-[#E4002B] via-[#C8102E] to-[#141414] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <img
              src={kfcBrandLogo}
              alt="KFC Logo"
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full object-contain border border-white bg-white p-1"
            />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-[18px] text-white">KFC Support</h3>
                <span className="px-2.5 py-0.5 rounded-full bg-white text-[#E4002B] text-xs font-black">
                  Online
                </span>
              </div>
              <p className="text-xs font-bold text-white/90">KFC Desk • 24/7</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {confirmClear ? (
              <div className="flex items-center gap-1 mr-1">
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="text-xs font-black text-white bg-white/20 px-2.5 py-1 rounded-lg cursor-pointer"
                >
                  {isRw ? 'Oya' : 'No'}
                </button>
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="text-xs text-[#E4002B] bg-white font-black px-2.5 py-1 rounded-lg cursor-pointer"
                >
                  {isRw ? 'Siba' : 'Clear'}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="text-xs font-black text-white/95 hover:text-white px-2 py-1 rounded cursor-pointer"
              >
                {isRw ? 'Siba' : 'Clear'}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full text-white hover:bg-white/15 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Telegram Strip */}
        <div className="px-3 py-2 bg-white border-b border-[#f3dcdc] grid grid-cols-3 gap-2 shrink-0">
          <a
            href={adminSettings.telegramGroup || 'https://t.me/kfc_group_chat'}
            target="_blank"
            rel="noreferrer"
            className="flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl bg-[#fef2f2] border border-[#fecaca] hover:bg-[#fee2e2] text-[#E4002B] text-center"
          >
            <Users className="w-4 h-4 text-[#E4002B]" />
            <span className="text-xs font-black leading-tight">Telegram Group</span>
          </a>
          <a
            href={adminSettings.telegramChannel || 'https://t.me/kfc_channel'}
            target="_blank"
            rel="noreferrer"
            className="flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl bg-white border border-[#fecaca] hover:bg-[#fef2f2] text-[#B91C1C] text-center"
          >
            <Radio className="w-4 h-4 text-[#E4002B]" />
            <span className="text-xs font-black leading-tight">@kfc_channel</span>
          </a>
          <a
            href={adminSettings.telegramSupport || 'https://t.me/KFC_support'}
            target="_blank"
            rel="noreferrer"
            className="flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl bg-[#E4002B] hover:bg-[#B91C1C] text-white text-center"
          >
            <Headphones className="w-4 h-4 text-white" />
            <span className="text-xs font-black leading-tight">Support Service</span>
          </a>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#faf7f5] text-[15px] font-semibold">
          <div className="rounded-2xl overflow-hidden border border-[#f3dcdc] bg-white shadow-2xs mb-1">
            <div className="w-full aspect-[16/8.5] bg-[#fef2f2] overflow-hidden">
              <img
                src={kfcSupportDesk}
                alt="KFC 24/7 Customer Support Desk"
                referrerPolicy="no-referrer"
                loading="eager"
                decoding="async"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="px-3.5 py-2 bg-white border-t border-[#f3dcdc] flex items-center justify-between gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-[#E4002B]">
                KFC LIVE DESK
              </span>
              <span className="text-xs font-extrabold text-[#B91C1C]">
                {isRw ? 'Ubufasha 24/7' : '24/7 Live Assistance'}
              </span>
            </div>
          </div>

          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <img
                    src={kfcBrandLogo}
                    alt=""
                    className="w-8 h-8 rounded-full object-contain border border-[#f3dcdc] bg-white p-1 shrink-0 self-end"
                  />
                )}
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 shadow-2xs leading-relaxed ${
                    isUser
                      ? 'bg-[#E4002B] text-white rounded-br-xs'
                      : 'bg-white text-[#141414] border border-[#f3dcdc] rounded-bl-xs'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                  <div
                    className={`flex items-center justify-end gap-1 mt-1 text-[11px] ${
                      isUser ? 'text-white/80' : 'text-[#64748b]'
                    }`}
                  >
                    <span>{msg.timestamp}</span>
                    {isUser && <CheckCheck className="w-3.5 h-3.5" />}
                  </div>
                </div>
              </div>
            );
          })}

          {isTyping && (
            <div className="flex items-center gap-2 text-[#475569] text-xs">
              <img
                src={kfcBrandLogo}
                alt=""
                className="w-7 h-7 rounded-full object-contain shrink-0 border border-[#f3dcdc] bg-white p-1"
              />
              <div className="px-3 py-2 bg-white rounded-full border border-[#f3dcdc] flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E4002B] animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#B91C1C] animate-bounce [animation-delay:0.2s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#141414] animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Questions */}
        <div className="p-2.5 bg-white border-t border-[#f3dcdc] overflow-x-auto flex gap-2 no-scrollbar shrink-0">
          {quickQuestions.map((q, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSendMessage(q.query)}
              className="whitespace-nowrap px-3.5 py-2 rounded-full bg-[#fef2f2] border border-[#fecaca] hover:bg-[#E4002B] text-[#E4002B] hover:text-white text-xs font-black transition-colors shrink-0 cursor-pointer"
            >
              {q.label}
            </button>
          ))}
        </div>

        {/* Input */}
        <div className="p-3 bg-white border-t border-[#f3dcdc] flex items-center gap-2 shrink-0">
          <input
            ref={inputRef}
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSendMessage();
            }}
            placeholder={isRw ? 'Andika ubutumwa hano...' : 'Type a message...'}
            className="flex-1 px-4 py-3 bg-[#faf7f5] border-2 border-[#f3dcdc] rounded-full text-base font-bold text-[#141414] placeholder-[#64748b] focus:outline-none focus:border-[#E4002B]"
          />
          <button
            type="button"
            onClick={() => handleSendMessage()}
            disabled={!inputText.trim()}
            className="w-11 h-11 rounded-full bg-[#E4002B] hover:bg-[#B91C1C] text-white flex items-center justify-center disabled:opacity-40 transition-all shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
