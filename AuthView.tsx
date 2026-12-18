import React, { useState, useEffect } from 'react';
import {
  AlertCircle,
  Loader2,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  Language,
  UserAccount,
  AdminSettings,
  InvestmentRecord,
  Transaction,
  RechargeRequest,
  WithdrawRequest,
  TeamMemberSummary,
} from '../types';
import { kfcAuthBackdrop, kfcRegisterSlides } from '../assets/images';
import { ADMIN_USER } from '../kfcDefaults';
import {
  SavedAccountRecord,
  getSavedAccounts,
  saveAccountCredential,
  purgeSavedAccountsOlderThan,
  normalizeRwandaPhone,
} from '../utils/savedAccounts';

function isJsonResponse(res: Response): boolean {
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  return ct.includes('application/json');
}

function getLocalRegisteredUsers(): UserAccount[] {
  try {
    const raw = localStorage.getItem('tv_all_users');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

interface AuthViewProps {
  onLoginSuccess: (
    user: UserAccount,
    meta?: {
      userToken?: string;
      adminToken?: string;
      investments?: InvestmentRecord[];
      transactions?: Transaction[];
      recharges?: RechargeRequest[];
      withdrawals?: WithdrawRequest[];
      teamMembers?: TeamMemberSummary[];
    }
  ) => void;
  onRegisterSuccess: (
    user: UserAccount,
    meta?: {
      userToken?: string;
      investments?: InvestmentRecord[];
      transactions?: Transaction[];
      teamMembers?: TeamMemberSummary[];
    }
  ) => void;
  language: Language;
  onToggleLanguage: () => void;
  onOpenAbout: () => void;
  adminSettings: AdminSettings;
  allUsers?: UserAccount[];
  initialInviteCode?: string;
  hasExplicitInvite?: boolean;
  initialPhone?: string;
}

export const AuthView: React.FC<AuthViewProps> = ({
  onLoginSuccess,
  onRegisterSuccess,
  language,
  allUsers = [],
  initialInviteCode = 'KFC',
  hasExplicitInvite = false,
  initialPhone = '',
}) => {
  const isRw = language === 'rw';
  const [savedAccounts, setSavedAccounts] = useState<SavedAccountRecord[]>(() =>
    getSavedAccounts()
  );
  const [isRegister, setIsRegister] = useState<boolean>(hasExplicitInvite);

  const [phone, setPhone] = useState<string>(() => {
    if (initialPhone) return initialPhone;
    if (hasExplicitInvite) return '';
    const list = getSavedAccounts();
    return list[0]?.phone || '';
  });

  const [password, setPassword] = useState<string>(() => {
    if (initialPhone || hasExplicitInvite) return '';
    const list = getSavedAccounts();
    return list[0]?.password || '';
  });

  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [inviteCode, setInviteCode] = useState<string>(initialInviteCode || 'KFC');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [registerSlideIndex, setRegisterSlideIndex] = useState<number>(0);

  useEffect(() => {
    setSavedAccounts(getSavedAccounts());
    const preloadLogin = new Image();
    preloadLogin.src = kfcAuthBackdrop;
    for (const slideSrc of kfcRegisterSlides) {
      const preloadSlide = new Image();
      preloadSlide.src = slideSrc;
    }
  }, []);

  useEffect(() => {
    if (!isRegister) return;
    setRegisterSlideIndex(0);
    const interval = setInterval(() => {
      setRegisterSlideIndex((prev) => (prev + 1) % kfcRegisterSlides.length);
    }, 3200);
    return () => clearInterval(interval);
  }, [isRegister]);

  const switchMode = (toRegister: boolean) => {
    setIsRegister(toRegister);
    setError(null);
    if (toRegister) {
      setPhone('');
      setPassword('');
      setConfirmPassword('');
      if (!inviteCode.trim()) setInviteCode(initialInviteCode || 'KFC');
    } else {
      const list = getSavedAccounts();
      setSavedAccounts(list);
      if (list.length > 0) {
        setPhone(list[0].phone);
        setPassword(list[0].password);
      } else {
        setPhone('');
        setPassword('');
      }
    }
  };

  const performLogin = async (rawPhone: string, rawPassword: string) => {
    setError(null);
    const cleanPhone = normalizeRwandaPhone(rawPhone);

    if (!cleanPhone || cleanPhone.length < 9) {
      setError(
        isRw
          ? 'Shyiramo numero ya telefone nyayo (urugero: 078XXXXXXX)'
          : 'Please enter a valid phone number (e.g. 078XXXXXXX)'
      );
      return;
    }

    const cleanPassword = rawPassword.trim();
    if (!cleanPassword || cleanPassword.length < 4) {
      setError(
        isRw
          ? 'Ijambobanga rigomba kugira byibuze inyuguti cyangwa imibare 4'
          : 'Please enter your password (minimum 4 characters)'
      );
      return;
    }

    const isAdminAccount = cleanPhone === '0798751223';

    const savedMatch = savedAccounts.find(
      (a) => a.phone === cleanPhone && a.password === cleanPassword
    );

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: cleanPhone,
          password: cleanPassword,
          inviteCode: inviteCode.trim(),
          savedAt: savedMatch?.savedAt,
          savedSnapshot: savedMatch?.userSnapshot,
        }),
      });

      if (!isJsonResponse(res)) {
        throw new Error('STATIC_HOST_FALLBACK');
      }

      if (res.ok) {
        const data = await res.json();
        if (!isAdminAccount) {
          setSavedAccounts(
            saveAccountCredential({
              phone: cleanPhone,
              password: cleanPassword,
              userSnapshot: data.user,
            })
          );
        }
        onLoginSuccess(data.user, {
          userToken: data.userToken,
          adminToken: data.adminToken,
          investments: data.investments,
          transactions: data.transactions,
          recharges: data.recharges,
          withdrawals: data.withdrawals,
          teamMembers: data.teamMembers,
        });
        return;
      }

      if (res.status === 401) {
        setError(
          isRw
            ? 'Ijambobanga ryanditswe ntabwo ari ryo. Reba neza.'
            : 'Incorrect password for this account. Please try again.'
        );
        return;
      }

      if (res.status === 403) {
        setError(
          isRw
            ? 'Iyi konti yahagaritswe by’agateganyo n’ubuyobozi.'
            : 'This account has been suspended by administration.'
        );
        return;
      }

      if (res.status === 404) {
        const errPayload = await res.json().catch(() => ({}));
        const resetAt = Number(errPayload?.resetAt || 0);
        if (resetAt > 0) {
          purgeSavedAccountsOlderThan(resetAt);
          setSavedAccounts(getSavedAccounts());
        }
        setError(
          isRw
            ? 'Iyi numero ntabwo iriyandikisha. Kanda kuri Iyandikishe ukore konti.'
            : "Account not found. Tap 'Go to register >' below to create an account."
        );
        return;
      }

      const fallbackErr = await res.json().catch(() => ({}));
      throw new Error(fallbackErr.error || 'Server login fallback');
    } catch {
      const localPool = allUsers.length > 0 ? allUsers : getLocalRegisteredUsers();

      if (isAdminAccount) {
        if (cleanPassword !== '123456') {
          setError(
            isRw
              ? 'Ijambobanga ryanditswe ntabwo ari ryo. Reba neza.'
              : 'Incorrect password for this account. Please try again.'
          );
          return;
        }
        const storedAdmin = localPool.find((u) => u.phone === '0798751223');
        onLoginSuccess({
          ...ADMIN_USER,
          ...(storedAdmin || {}),
          phone: '0798751223',
          isAdmin: true,
        });
        return;
      }

      const matchedLocal =
        localPool.find((u) => normalizeRwandaPhone(u.phone) === cleanPhone) ||
        getLocalRegisteredUsers().find((u) => normalizeRwandaPhone(u.phone) === cleanPhone) ||
        (savedMatch?.userSnapshot
          ? { ...savedMatch.userSnapshot, password: savedMatch.password }
          : undefined);

      if (matchedLocal) {
        if (matchedLocal.isBanned) {
          setError(
            isRw
              ? 'Iyi konti yahagaritswe by’agateganyo n’ubuyobozi.'
              : 'This account has been suspended by administration.'
          );
          return;
        }
        if (matchedLocal.password && matchedLocal.password !== cleanPassword) {
          setError(
            isRw
              ? 'Ijambobanga ryanditswe ntabwo ari ryo. Reba neza.'
              : 'Incorrect password for this account. Please try again.'
          );
          return;
        }
        setSavedAccounts(
          saveAccountCredential({
            phone: cleanPhone,
            password: cleanPassword,
            userSnapshot: matchedLocal,
          })
        );
        onLoginSuccess(matchedLocal);
        return;
      }

      setError(
        isRw
          ? 'Iyi numero ntabwo iriyandikisha. Kanda kuri Iyandikishe ukore konti.'
          : "Account not found. Tap 'Go to register >' below to create an account."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isRegister) {
      await performLogin(phone, password);
      return;
    }

    const cleanPhone = normalizeRwandaPhone(phone);
    if (!cleanPhone || cleanPhone.length < 9) {
      setError(
        isRw
          ? 'Shyiramo numero ya telefone nyayo (urugero: 078XXXXXXX)'
          : 'Please enter a valid phone number (e.g. 078XXXXXXX)'
      );
      return;
    }

    const cleanPassword = password.trim();
    if (!cleanPassword || cleanPassword.length < 4) {
      setError(
        isRw
          ? 'Ijambobanga rigomba kugira byibuze inyuguti cyangwa imibare 4'
          : 'Please enter your password (minimum 4 characters)'
      );
      return;
    }

    const isAdminAccount = cleanPhone === '0798751223';
    if (isAdminAccount) {
      setError('An account with this phone already exists. Please log in.');
      return;
    }

    if (cleanPassword !== confirmPassword.trim()) {
      setError(
        isRw
          ? "Amagambo y'ibanga yombi ntabwo ahuje. Subiramo neza."
          : 'Passwords do not match. Please confirm carefully.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: cleanPhone,
          password: cleanPassword,
          inviteCode: inviteCode.trim(),
        }),
      });

      if (!isJsonResponse(res)) {
        throw new Error('STATIC_HOST_FALLBACK');
      }

      if (res.ok) {
        const data = await res.json();
        setSavedAccounts(
          saveAccountCredential({
            phone: cleanPhone,
            password: cleanPassword,
            userSnapshot: data.user,
          })
        );
        onRegisterSuccess(data.user, {
          userToken: data.userToken,
          investments: data.investments || [],
          transactions: data.transactions || [],
        });
        return;
      }

      if (res.status === 409) {
        setError(
          isRw
            ? 'Iyi numero ifite konti isanzwe irimo. Kanda kuri Injira.'
            : 'An account with this phone already exists. Please log in.'
        );
        return;
      }

      const errData = await res.json().catch(() => ({}));
      setError(errData.error || (isRw ? 'Ntibyakunze kwiyandikisha.' : 'Registration failed.'));
      return;
    } catch {
      const localPool = allUsers.length > 0 ? allUsers : getLocalRegisteredUsers();
      const existing =
        localPool.find((u) => normalizeRwandaPhone(u.phone) === cleanPhone) ||
        getLocalRegisteredUsers().find((u) => normalizeRwandaPhone(u.phone) === cleanPhone);
      if (existing) {
        setError(
          isRw
            ? 'Iyi numero ifite konti isanzwe irimo. Kanda kuri Injira.'
            : 'An account with this phone already exists. Please log in.'
        );
        return;
      }

      const cleanInv = inviteCode.trim().toUpperCase();
      const validRef = cleanInv && cleanInv !== 'KFC' ? cleanInv : undefined;
      const newUser: UserAccount = {
        id: `user-${cleanPhone}`,
        phone: cleanPhone,
        password: cleanPassword,
        balance: 1750,
        totalIncome: 1750,
        totalWithdrawn: 0,
        totalRecharged: 0,
        vipLevel: 0,
        referralCode: `KFC${cleanPhone.slice(-6)}`,
        referredBy: validRef,
        teamCountLevel1: 0,
        teamCountLevel2: 0,
        teamCountLevel3: 0,
        teamCommission: 0,
        teamCommissionLevel1: 0,
        teamCommissionLevel2: 0,
        teamCommissionLevel3: 0,
        freeSpins: 2,
        hasClaimedWelcomeBonus: true,
        isAdmin: false,
        createdAt: new Date().toISOString().split('T')[0],
        redeemedCodes: [],
      };
      setSavedAccounts(
        saveAccountCredential({
          phone: cleanPhone,
          password: cleanPassword,
          userSnapshot: newUser,
        })
      );
      onRegisterSuccess(newUser, {
        transactions: [
          {
            id: `tx-welcome-${Date.now()}`,
            userId: newUser.id,
            type: 'welcome_bonus',
            amount: 1750,
            status: 'completed',
            timestamp: new Date().toLocaleString('en-GB'),
            description: 'Welcome Bonus (1,750 RWF)',
          },
        ],
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#141414] flex justify-center font-sans">
      <div className="relative w-full max-w-md min-h-screen bg-[#141414] flex flex-col justify-between overflow-hidden">
        {/* Full-Bleed KFC Photography Background */}
        {isRegister ? (
          <div aria-hidden="true" className="absolute inset-0 overflow-hidden select-none pointer-events-none">
            {kfcRegisterSlides.map((slideSrc, idx) => {
              const isActive = idx === registerSlideIndex;
              return (
                <img
                  key={slideSrc}
                  src={slideSrc}
                  alt={`KFC Showcase ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  fetchPriority={idx === 0 ? 'high' : 'auto'}
                  decoding="async"
                  className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-1000 ease-in-out ${
                    isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
                  }`}
                />
              );
            })}
          </div>
        ) : (
          <img
            key="kfc-login-bg"
            src={kfcAuthBackdrop}
            alt="KFC Flagship Restaurant Dining & Self-Order Lobby"
            referrerPolicy="no-referrer"
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover object-top scale-[1.06] origin-top select-none pointer-events-none"
          />
        )}

        {/* Balanced Charcoal-Crimson Scrim for Crisp Typography Contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#141414]/45 via-[#141414]/35 to-[#450a0a]/85 pointer-events-none"
        />

        {/* Top Header Row */}
        <header className="relative z-10 flex items-center justify-between px-5 pt-5">
          <span className="font-display text-[26px] sm:text-[30px] font-black tracking-[0.22em] text-white uppercase drop-shadow-sm">
            KFC
          </span>
        </header>

        {/* Centered Atmospheric Auth Form */}
        <main className="relative z-10 flex-1 flex flex-col justify-center px-6 pb-10 pt-10">
          <div className="w-full max-w-[380px] mx-auto">
            <h1 className="font-display text-[40px] sm:text-[44px] font-extrabold tracking-tight text-white text-center mb-6 drop-shadow-sm leading-tight">
              {isRegister ? 'Register' : 'Start logging in'}
            </h1>

            {error && (
              <div className="w-full mb-4 px-4 py-3.5 rounded-2xl bg-rose-950/90 backdrop-blur-md border border-rose-400/50 text-rose-100 text-[16px] font-bold flex items-center gap-2.5 shadow-lg">
                <AlertCircle className="w-5 h-5 shrink-0 text-rose-300" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="w-full space-y-4">
              {/* +250 Phone Input */}
              <div className="flex items-center rounded-full h-[62px] px-5 bg-[#141414]/80 backdrop-blur-md border-2 border-white/55 focus-within:border-[#E4002B] focus-within:bg-[#141414]/90 transition-all shadow-sm">
                <span className="text-[20px] sm:text-[21px] font-black text-[#f87171] tracking-wide w-16 shrink-0 select-none">
                  +250
                </span>
                <input
                  id="kfc-phone"
                  name="username"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter phone number"
                  className="w-full bg-transparent text-[20px] sm:text-[21px] font-extrabold text-white placeholder-white/80 focus:outline-none"
                  required
                />
              </div>

              {/* Password Input */}
              <div className="flex items-center rounded-full h-[62px] pl-5 pr-2.5 bg-[#141414]/80 backdrop-blur-md border-2 border-white/55 focus-within:border-[#E4002B] focus-within:bg-[#141414]/90 transition-all shadow-sm">
                <input
                  id="kfc-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder="Enter password"
                  className="w-full bg-transparent text-[20px] sm:text-[21px] font-extrabold text-white placeholder-white/80 focus:outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="w-11 h-11 flex items-center justify-center text-[#f87171] hover:text-white cursor-pointer shrink-0"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              {/* Re-enter Password + Invite Code (Register only) */}
              {isRegister && (
                <>
                  <div className="flex items-center rounded-full h-[62px] pl-5 pr-2.5 bg-[#141414]/80 backdrop-blur-md border-2 border-white/55 focus-within:border-[#E4002B] focus-within:bg-[#141414]/90 transition-all shadow-sm">
                    <input
                      id="kfc-confirm-password"
                      name="confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      placeholder="Re-enter password"
                      className="w-full bg-transparent text-[20px] sm:text-[21px] font-extrabold text-white placeholder-white/80 focus:outline-none"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((v) => !v)}
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                      className="w-11 h-11 flex items-center justify-center text-[#f87171] hover:text-white cursor-pointer shrink-0"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center rounded-full h-[62px] px-5 bg-[#141414]/80 backdrop-blur-md border-2 border-white/55 focus-within:border-[#E4002B] focus-within:bg-[#141414]/90 transition-all shadow-sm">
                    <input
                      id="kfc-invite-code"
                      type="text"
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value)}
                      placeholder="KFC"
                      className="w-full bg-transparent text-[20px] sm:text-[21px] font-extrabold text-white placeholder-white/80 focus:outline-none uppercase"
                    />
                  </div>
                </>
              )}

              {/* Signature KFC Crimson Red Primary CTA */}
              <div className="pt-2 flex justify-center">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-[82%] min-w-[230px] h-[62px] rounded-full bg-[#E4002B] hover:bg-[#B91C1C] active:scale-[0.98] text-white border-2 border-white/90 font-black text-[22px] shadow-xl transition-all cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {isSubmitting && <Loader2 className="w-5 h-5 animate-spin text-white" />}
                  <span>{isRegister ? 'Register' : 'Log in'}</span>
                </button>
              </div>
            </form>

            {/* Right-Aligned Underlined Switch Link */}
            <div className="w-full flex justify-end mt-5">
              <button
                type="button"
                onClick={() => switchMode(!isRegister)}
                className="text-[20px] font-black text-[#fca5a5] underline underline-offset-4 hover:text-white cursor-pointer drop-shadow-sm"
              >
                {isRegister ? 'Go to log in >' : 'Go to register >'}
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
