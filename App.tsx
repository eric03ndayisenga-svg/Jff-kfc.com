import React, { useState, useEffect, useCallback, useRef, lazy, Suspense } from 'react';
import {
  UserAccount,
  VIPProduct,
  RechargeRequest,
  WithdrawRequest,
  AdminSettings,
  RedemptionCode,
  Transaction,
  InvestmentRecord,
  LiveActivityItem,
  TeamMemberSummary,
  DatabaseBackupPayload,
  GatewayLogEntry,
  AutomationStats,
  Language,
} from './types';
import {
  INITIAL_VIP_PRODUCTS,
  INITIAL_RECHARGES,
  INITIAL_WITHDRAWALS,
  DEFAULT_ADMIN_SETTINGS,
  INITIAL_REDEMPTION_CODES,
  ADMIN_USER,
} from './kfcDefaults';
import { Navigation, TabType } from './components/Navigation';
import { HomeView } from './components/HomeView';
import { AuthView } from './components/AuthView';
import { extractInviteFromLocation } from './utils/inviteLink';

const loadProductsView = () =>
  import('./components/ProductsView').then((m) => ({ default: m.ProductsView }));
const loadTasksView = () =>
  import('./components/TasksView').then((m) => ({ default: m.TasksView }));
const loadBillingView = () =>
  import('./components/BillingView').then((m) => ({ default: m.BillingView }));
const loadTeamView = () =>
  import('./components/TeamView').then((m) => ({ default: m.TeamView }));
const loadProfileView = () =>
  import('./components/ProfileView').then((m) => ({ default: m.ProfileView }));
const loadGameRoomView = () =>
  import('./components/GameRoomView').then((m) => ({ default: m.GameRoomView }));

const ProductsView = lazy(loadProductsView);
const TasksView = lazy(loadTasksView);
const BillingView = lazy(loadBillingView);
const TeamView = lazy(loadTeamView);
const ProfileView = lazy(loadProfileView);
const GameRoomView = lazy(loadGameRoomView);
const AdminPanel = lazy(() =>
  import('./components/AdminPanel').then((m) => ({ default: m.AdminPanel }))
);
const DepositModal = lazy(() =>
  import('./components/DepositModal').then((m) => ({ default: m.DepositModal }))
);
const WithdrawModal = lazy(() =>
  import('./components/WithdrawModal').then((m) => ({ default: m.WithdrawModal }))
);
const CheckInModal = lazy(() =>
  import('./components/CheckInModal').then((m) => ({ default: m.CheckInModal }))
);
const LuckyWheelModal = lazy(() =>
  import('./components/LuckyWheelModal').then((m) => ({ default: m.LuckyWheelModal }))
);
const RedemptionCodeModal = lazy(() =>
  import('./components/RedemptionCodeModal').then((m) => ({ default: m.RedemptionCodeModal }))
);
const WelcomeBonusModal = lazy(() =>
  import('./components/WelcomeBonusModal').then((m) => ({ default: m.WelcomeBonusModal }))
);
const NoticeAnnouncementModal = lazy(() =>
  import('./components/NoticeAnnouncementModal').then((m) => ({
    default: m.NoticeAnnouncementModal,
  }))
);
const SupportModal = lazy(() =>
  import('./components/SupportModal').then((m) => ({ default: m.SupportModal }))
);
const LiveChatModal = lazy(() =>
  import('./components/LiveChatModal').then((m) => ({ default: m.LiveChatModal }))
);
const AboutModal = lazy(() =>
  import('./components/AboutModal').then((m) => ({ default: m.AboutModal }))
);
const FaqModal = lazy(() =>
  import('./components/FaqModal').then((m) => ({ default: m.FaqModal }))
);
const DownloadAppModal = lazy(() =>
  import('./components/DownloadAppModal').then((m) => ({ default: m.DownloadAppModal }))
);
import './utils/usePWAInstall';
import {
  getSavedAccounts,
  updateSavedAccountSnapshot,
  purgeSavedAccountsOlderThan,
  normalizeRwandaPhone,
} from './utils/savedAccounts';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import type {
  MiniGameType,
  GamePlayOutcome,
  PlaneRoundStart,
  PlaneTickResult,
  PlaneCashoutResult,
} from './components/GameRoomView';

function isJsonResponse(res: Response): boolean {
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  return ct.includes('application/json');
}

function mergeProductImages(serverProducts: VIPProduct[]): VIPProduct[] {
  const imageById = new Map(INITIAL_VIP_PRODUCTS.map((p) => [p.id, p.image]));
  return serverProducts.map((p) => ({
    ...p,
    image: imageById.get(p.id) || p.image,
  }));
}

export function App() {
  const FRESH_RESET_EPOCH = 'kfc_crimson_fresh_20261213_v1';
  try {
    if (localStorage.getItem('kfc_reset_epoch') !== FRESH_RESET_EPOCH) {
      [
        'tv_user',
        'tv_user_token',
        'tv_admin_token',
        'tv_all_users',
        'tv_products',
        'tv_recharges',
        'tv_withdrawals',
        'tv_transactions',
        'tv_investments',
        'tv_admin_settings',
        'tv_redemption_codes',
        'tv_team_members',
        'kfc_saved_accounts_v1',
        'kfc_live_chat_history',
      ].forEach((k) => localStorage.removeItem(k));
      localStorage.setItem('kfc_reset_epoch', FRESH_RESET_EPOCH);
    }
  } catch {
    // ignore storage access issues
  }

  const getStored = <T,>(key: string, defaultVal: T): T => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : defaultVal;
    } catch {
      return defaultVal;
    }
  };

  const normalizeUserReferral = (u: UserAccount): UserAccount => {
    const ref = (u.referralCode || '').trim().toUpperCase();
    const by = (u.referredBy || '').trim().toUpperCase();
    if (ref !== u.referralCode || (u.referredBy && by !== u.referredBy)) {
      return { ...u, referralCode: ref, referredBy: u.referredBy ? by : u.referredBy };
    }
    return u;
  };

  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    const saved = getStored<UserAccount | null>('tv_user', null);
    if (saved && (saved.phone === '0798751223' || saved.phone === '0798751222' || saved.phone === '0793002387')) {
      return normalizeUserReferral({ ...saved, ...ADMIN_USER, isAdmin: true });
    }
    return saved ? normalizeUserReferral(saved) : saved;
  });

  const [adminToken, setAdminToken] = useState<string>(() =>
    getStored<string>('tv_admin_token', '')
  );

  const [userToken, setUserToken] = useState<string>(() =>
    getStored<string>('tv_user_token', '')
  );

  const [allUsers, setAllUsers] = useState<UserAccount[]>(() => {
    const saved = getStored<UserAccount[]>('tv_all_users', [ADMIN_USER]);
    if (Array.isArray(saved)) {
      const normalizedList = saved
        .filter((u) => u.phone !== '0793002387' && u.phone !== '0798751222')
        .map(normalizeUserReferral);
      const hasAdmin = normalizedList.some((u) => u.phone === '0798751223');
      if (!hasAdmin) {
        const withAdmin = [ADMIN_USER, ...normalizedList];
        localStorage.setItem('tv_all_users', JSON.stringify(withAdmin));
        return withAdmin;
      }
      return normalizedList;
    }
    return [ADMIN_USER];
  });

  const [{ code: initialInviteCode, hasExplicitInvite }] = useState(() =>
    extractInviteFromLocation()
  );

  const [initialPhone] = useState<string>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('account') || params.get('phone') || '';
    } catch {
      return '';
    }
  });

  const [products, setProducts] = useState<VIPProduct[]>(() => {
    const saved = getStored('tv_products', INITIAL_VIP_PRODUCTS);
    const savedVip1 = Array.isArray(saved)
      ? saved.find((p: VIPProduct) => p.vipLevel === 1)
      : undefined;
    const savedVip2 = Array.isArray(saved)
      ? saved.find((p: VIPProduct) => p.vipLevel === 2)
      : undefined;
    const savedVip10 = Array.isArray(saved)
      ? saved.find((p: VIPProduct) => p.vipLevel === 10)
      : undefined;

    if (
      !Array.isArray(saved) ||
      saved.length !== INITIAL_VIP_PRODUCTS.length ||
      saved.some(
        (p: VIPProduct, idx: number) =>
          p.vipLevel === 0 ||
          !/\bkfc\b/i.test(p.nameEn || '') ||
          p.cycleDays !== 365 ||
          p.totalIncome !== p.dailyIncome * 365 ||
          p.image !== INITIAL_VIP_PRODUCTS[idx]?.image
      ) ||
      !savedVip1 ||
      savedVip1.price !== INITIAL_VIP_PRODUCTS[0].price ||
      savedVip1.dailyIncome !== INITIAL_VIP_PRODUCTS[0].dailyIncome ||
      savedVip1.cycleDays !== INITIAL_VIP_PRODUCTS[0].cycleDays ||
      !savedVip2 ||
      savedVip2.cycleDays !== INITIAL_VIP_PRODUCTS[1].cycleDays ||
      savedVip2.totalIncome !== INITIAL_VIP_PRODUCTS[1].totalIncome ||
      !savedVip10 ||
      savedVip10.price !== INITIAL_VIP_PRODUCTS[INITIAL_VIP_PRODUCTS.length - 1].price ||
      savedVip10.image !== INITIAL_VIP_PRODUCTS[INITIAL_VIP_PRODUCTS.length - 1].image ||
      savedVip1.image !== INITIAL_VIP_PRODUCTS[0].image
    ) {
      localStorage.setItem('tv_products', JSON.stringify(INITIAL_VIP_PRODUCTS));
      return INITIAL_VIP_PRODUCTS;
    }
    return mergeProductImages(saved);
  });

  const [rechargeRequests, setRechargeRequests] = useState<RechargeRequest[]>(() =>
    getStored('tv_recharges', INITIAL_RECHARGES)
  );
  const [withdrawRequests, setWithdrawRequests] = useState<WithdrawRequest[]>(() =>
    getStored('tv_withdrawals', INITIAL_WITHDRAWALS)
  );
  const [adminSettings, setAdminSettings] = useState<AdminSettings>(() => {
    const saved = getStored('tv_admin_settings', DEFAULT_ADMIN_SETTINGS);
    const isLegacyLink = (v?: string) =>
      !v || (/_support|_channel/i.test(v) && !/kfc_channel|KFC_support/i.test(v));
    const isOldGroupLink = (v?: string) =>
      !v ||
      !/kfc_group_chat/i.test(v);
    const isOldBrandText = (v?: string) =>
      !v || !/\bkfc\b/i.test(v);
    if (
      isOldGroupLink(saved.telegramGroup) ||
      isLegacyLink(saved.telegramSupport) ||
      isLegacyLink(saved.telegramChannel) ||
      isOldBrandText(saved.mtnName) ||
      isOldBrandText(saved.airtelName) ||
      isOldBrandText(saved.broadcastMessage) ||
      saved.minDeposit === 6000 ||
      saved.minWithdrawal === 3000 ||
      saved.withdrawalFeePercent !== 4 ||
      !saved.mtnNumber ||
      !saved.airtelNumber ||
      saved.mtnNumber === '0793002388' ||
      saved.airtelNumber === '0793002388' ||
      saved.intouchAccountNo === '0793002388'
    ) {
      const updated = {
        ...DEFAULT_ADMIN_SETTINGS,
        ...saved,
        telegramGroup: isOldGroupLink(saved.telegramGroup)
          ? DEFAULT_ADMIN_SETTINGS.telegramGroup
          : saved.telegramGroup,
        telegramSupport: isLegacyLink(saved.telegramSupport)
          ? DEFAULT_ADMIN_SETTINGS.telegramSupport
          : saved.telegramSupport,
        telegramChannel: isLegacyLink(saved.telegramChannel)
          ? DEFAULT_ADMIN_SETTINGS.telegramChannel
          : saved.telegramChannel,
        whatsappSupport: isLegacyLink(saved.whatsappSupport)
          ? DEFAULT_ADMIN_SETTINGS.whatsappSupport
          : saved.whatsappSupport,
        mtnNumber:
          saved.mtnNumber && saved.mtnNumber !== '0793002388'
            ? saved.mtnNumber
            : DEFAULT_ADMIN_SETTINGS.mtnNumber,
        airtelNumber:
          saved.airtelNumber && saved.airtelNumber !== '0793002388'
            ? saved.airtelNumber
            : DEFAULT_ADMIN_SETTINGS.airtelNumber,
        intouchAccountNo:
          saved.intouchAccountNo && saved.intouchAccountNo !== '0793002388'
            ? saved.intouchAccountNo
            : DEFAULT_ADMIN_SETTINGS.intouchAccountNo,
        mtnName: isOldBrandText(saved.mtnName) ? DEFAULT_ADMIN_SETTINGS.mtnName : saved.mtnName,
        airtelName: isOldBrandText(saved.airtelName) ? DEFAULT_ADMIN_SETTINGS.airtelName : saved.airtelName,
        broadcastMessage: isOldBrandText(saved.broadcastMessage)
          ? DEFAULT_ADMIN_SETTINGS.broadcastMessage
          : saved.broadcastMessage,
        minDeposit:
          saved.minDeposit === 6000 || !saved.minDeposit
            ? DEFAULT_ADMIN_SETTINGS.minDeposit
            : saved.minDeposit,
        minWithdrawal:
          saved.minWithdrawal === 3000 || !saved.minWithdrawal
            ? DEFAULT_ADMIN_SETTINGS.minWithdrawal
            : saved.minWithdrawal,
        withdrawalFeePercent:
          saved.withdrawalFeePercent === 20 ||
          saved.withdrawalFeePercent === 10 ||
          saved.withdrawalFeePercent == null
            ? DEFAULT_ADMIN_SETTINGS.withdrawalFeePercent
            : saved.withdrawalFeePercent,
      };
      localStorage.setItem('tv_admin_settings', JSON.stringify(updated));
      return updated;
    }
    return saved;
  });

  const [redemptionCodes, setRedemptionCodes] = useState<RedemptionCode[]>(() => {
    const saved = getStored('tv_redemption_codes', INITIAL_REDEMPTION_CODES);
    if (
      Array.isArray(saved) &&
      saved.some(
        (c: RedemptionCode) =>
          !/^KFC-/i.test(c.code || '') ||
          (c.code === 'KFC-2026' && c.amount !== 1750) ||
          (c.code === 'KFC-PRO' && c.amount !== 3500)
      )
    ) {
      localStorage.setItem('tv_redemption_codes', JSON.stringify(INITIAL_REDEMPTION_CODES));
      return INITIAL_REDEMPTION_CODES;
    }
    return saved;
  });

  const [activeInvestments, setActiveInvestments] = useState<InvestmentRecord[]>(() =>
    getStored('tv_investments', [])
  );

  const [transactions, setTransactions] = useState<Transaction[]>(() =>
    getStored('tv_transactions', [])
  );

  const [language, setLanguage] = useState<Language>(() => {
    const saved = getStored<Language>('tv_language', 'en');
    return saved === 'rw' ? 'rw' : 'en';
  });
  const [currentTab, setCurrentTab] = useState<TabType>('home');

  // Modals state
  const [isDepositOpen, setIsDepositOpen] = useState<boolean>(false);
  const [isWithdrawOpen, setIsWithdrawOpen] = useState<boolean>(false);
  const [isCheckInOpen, setIsCheckInOpen] = useState<boolean>(false);
  const [isLuckyWheelOpen, setIsLuckyWheelOpen] = useState<boolean>(false);
  const [isGiftCodeOpen, setIsGiftCodeOpen] = useState<boolean>(false);
  const [isNoticeOpen, setIsNoticeOpen] = useState<boolean>(false);
  const [isSupportOpen, setIsSupportOpen] = useState<boolean>(false);
  const [isLiveChatOpen, setIsLiveChatOpen] = useState<boolean>(false);
  const [isWelcomeBonusOpen, setIsWelcomeBonusOpen] = useState<boolean>(false);
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(false);
  const [isAboutOpen, setIsAboutOpen] = useState<boolean>(false);
  const [isFaqOpen, setIsFaqOpen] = useState<boolean>(false);
  const [isDownloadAppOpen, setIsDownloadAppOpen] = useState<boolean>(false);
  const [profileRecordsSignal, setProfileRecordsSignal] = useState<number>(0);
  const [liveActivity, setLiveActivity] = useState<LiveActivityItem[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMemberSummary[]>(() =>
    getStored('tv_team_members', [])
  );
  const [gatewayLogs, setGatewayLogs] = useState<GatewayLogEntry[]>([]);
  const [automationStats, setAutomationStats] = useState<AutomationStats | null>(null);
  const [liveNotice, setLiveNotice] = useState<string | null>(null);
  const [liveNoticeTone, setLiveNoticeTone] = useState<'success' | 'error'>('success');
  const [hasBackendApi, setHasBackendApi] = useState<boolean | null>(null);
  const pendingOpsRef = useRef<Set<string>>(new Set());
  const noticeTimerRef = useRef<number | null>(null);

  const showNotice = useCallback(
    (msg: string, tone: 'success' | 'error' = 'success', durationMs = 4500) => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      setLiveNoticeTone(tone);
      setLiveNotice(msg);
      noticeTimerRef.current = window.setTimeout(() => {
        setLiveNotice(null);
        noticeTimerRef.current = null;
      }, durationMs);
    },
    []
  );

  // Sync core auth & preference state immediately
  useEffect(() => {
    if (currentUser) localStorage.setItem('tv_user', JSON.stringify(currentUser));
    else localStorage.removeItem('tv_user');
  }, [currentUser]);

  useEffect(() => {
    if (adminToken) localStorage.setItem('tv_admin_token', JSON.stringify(adminToken));
    else localStorage.removeItem('tv_admin_token');
  }, [adminToken]);

  useEffect(() => {
    if (userToken) localStorage.setItem('tv_user_token', JSON.stringify(userToken));
    else localStorage.removeItem('tv_user_token');
  }, [userToken]);

  useEffect(() => {
    localStorage.setItem('tv_language', JSON.stringify(language));
  }, [language]);

  useEffect(() => {
    localStorage.setItem('tv_admin_settings', JSON.stringify(adminSettings));
  }, [adminSettings]);

  // Defer large array serialization slightly so clicks & animations stay instant
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem('tv_all_users', JSON.stringify(allUsers));
        localStorage.setItem('tv_products', JSON.stringify(products));
        localStorage.setItem('tv_recharges', JSON.stringify(rechargeRequests));
        localStorage.setItem('tv_withdrawals', JSON.stringify(withdrawRequests));
        localStorage.setItem('tv_redemption_codes', JSON.stringify(redemptionCodes));
        localStorage.setItem('tv_investments', JSON.stringify(activeInvestments));
        localStorage.setItem('tv_transactions', JSON.stringify(transactions));
        localStorage.setItem('tv_team_members', JSON.stringify(teamMembers));
      } catch {
        // ignore storage quota errors
      }
    }, 120);
    return () => window.clearTimeout(timer);
  }, [
    allUsers,
    products,
    rechargeRequests,
    withdrawRequests,
    redemptionCodes,
    activeInvestments,
    transactions,
    teamMembers,
  ]);

  // Prefetch secondary navigation tab chunks after first paint for 0ms tab switches
  useEffect(() => {
    if (!currentUser) return;
    const timer = window.setTimeout(() => {
      void loadProductsView();
      void loadTasksView();
      void loadBillingView();
      void loadTeamView();
      void loadProfileView();
    }, 900);
    return () => window.clearTimeout(timer);
  }, [currentUser]);

  // Fetch public bootstrap settings & products from server on mount
  useEffect(() => {
    fetch('/api/bootstrap')
      .then((res) => {
        if (!res.ok || !isJsonResponse(res)) {
          setHasBackendApi(false);
          return null;
        }
        setHasBackendApi(true);
        return res.json();
      })
      .then((data) => {
        if (!data) return;
        const resetAt = Number(data.resetAt || 0);
        if (resetAt > 0) {
          purgeSavedAccountsOlderThan(resetAt);
          try {
            const lastSeenReset = Number(localStorage.getItem('kfc_server_reset_at') || 0);
            if (resetAt > lastSeenReset) {
              localStorage.setItem('kfc_server_reset_at', String(resetAt));
              [
                'tv_user',
                'tv_user_token',
                'tv_admin_token',
                'tv_all_users',
                'tv_recharges',
                'tv_withdrawals',
                'tv_investments',
                'tv_transactions',
                'tv_team_members',
                'kfc_live_chat_history',
              ].forEach((k) => localStorage.removeItem(k));
              setCurrentUser(null);
              setUserToken('');
              setAdminToken('');
              setAllUsers([ADMIN_USER]);
              setRechargeRequests([]);
              setWithdrawRequests([]);
              setActiveInvestments([]);
              setTransactions([]);
              setTeamMembers([]);
              setIsAdminOpen(false);
            }
          } catch {
            // ignore storage errors
          }
        }
        if (data.settings) setAdminSettings(data.settings);
        if (Array.isArray(data.products)) {
          setProducts(mergeProductImages(data.products));
        }
      })
      .catch(() => {
        setHasBackendApi(false);
      });
  }, []);

  const getUserAuthHeaders = useCallback(
    (includeJson = true): Record<string, string> => {
      const headers: Record<string, string> = {};
      if (includeJson) headers['Content-Type'] = 'application/json';
      if (userToken) {
        headers['Authorization'] = `Bearer ${userToken}`;
        headers['x-user-token'] = userToken;
      }
      if (adminToken) {
        headers['x-admin-token'] = adminToken;
      }
      return headers;
    },
    [userToken, adminToken]
  );

  const fetchLiveActivity = useCallback(async () => {
    if (hasBackendApi === false) return;
    try {
      const res = await fetch('/api/live-activity');
      if (!res.ok || !isJsonResponse(res)) return;
      const data = await res.json();
      if (Array.isArray(data.items)) {
        setLiveActivity(data.items);
      }
    } catch {
      // ignore offline
    }
  }, [hasBackendApi]);

  const applyUserSyncPayload = useCallback(
    (data: any) => {
      if (!data || typeof data !== 'object') return;
      if (data.user) {
        setCurrentUser(data.user);
        updateSavedAccountSnapshot(data.user);
      }
      if (Array.isArray(data.investments) && !isAdminOpen) setActiveInvestments(data.investments);
      if (Array.isArray(data.teamMembers)) setTeamMembers(data.teamMembers);
      if (Array.isArray(data.recharges)) {
        setRechargeRequests((prev) => {
          if (!adminToken) return data.recharges as RechargeRequest[];
          const incoming = new Map((data.recharges as RechargeRequest[]).map((r) => [r.id, r]));
          const merged = prev.map((r) => incoming.get(r.id) || r);
          for (const r of data.recharges as RechargeRequest[]) {
            if (!merged.some((m) => m.id === r.id)) merged.unshift(r);
          }
          return merged;
        });
      }
      if (Array.isArray(data.withdrawals)) {
        setWithdrawRequests((prev) => {
          if (!adminToken) return data.withdrawals as WithdrawRequest[];
          const incoming = new Map((data.withdrawals as WithdrawRequest[]).map((w) => [w.id, w]));
          const merged = prev.map((w) => incoming.get(w.id) || w);
          for (const w of data.withdrawals as WithdrawRequest[]) {
            if (!merged.some((m) => m.id === w.id)) merged.unshift(w);
          }
          return merged;
        });
      }
      if (Array.isArray(data.transactions)) {
        setTransactions((prev) => {
          const prevPending = prev.filter((t) => t.status === 'pending');
          for (const oldTx of prevPending) {
            const updatedTx = (data.transactions as Transaction[]).find(
              (nt) => nt.id === oldTx.id
            );
            if (updatedTx && updatedTx.status !== 'pending') {
              const verbRw =
                updatedTx.type === 'deposit'
                  ? updatedTx.status === 'completed'
                    ? `Kubitsa kwawe kwa RWF ${updatedTx.amount.toLocaleString()} kwemejwe (Approved)!`
                    : `Kubitsa kwawe kwa RWF ${updatedTx.amount.toLocaleString()} kwanzwe (Rejected).`
                  : updatedTx.status === 'completed'
                    ? `Kubikuza kwawe kwa RWF ${updatedTx.amount.toLocaleString()} kwemejwe (Approved)!`
                    : `Kubikuza kwawe kwa RWF ${updatedTx.amount.toLocaleString()} kwanzwe (Rejected), amafaranga yasubijwe kuri konti.`;
              const verbEn =
                updatedTx.type === 'deposit'
                  ? updatedTx.status === 'completed'
                    ? `Your deposit of RWF ${updatedTx.amount.toLocaleString()} has been Approved!`
                    : `Your deposit of RWF ${updatedTx.amount.toLocaleString()} was Rejected.`
                  : updatedTx.status === 'completed'
                    ? `Your withdrawal of RWF ${updatedTx.amount.toLocaleString()} has been Approved!`
                    : `Your withdrawal of RWF ${updatedTx.amount.toLocaleString()} was Rejected and refunded.`;
              setLiveNotice(language === 'rw' ? verbRw : verbEn);
              setTimeout(() => setLiveNotice(null), 5000);
              break;
            }
          }
          return isAdminOpen && prev.length >= data.transactions.length ? prev : data.transactions;
        });
      }
      if (data.settings) setAdminSettings(data.settings);
      if (Array.isArray(data.products)) setProducts(mergeProductImages(data.products));
    },
    [language, adminToken, isAdminOpen]
  );

  // Sync logged-in user state from server on mount, reconnect, or manual refresh
  const syncCurrentUserFromServer = useCallback(
    async (userId: string) => {
      if (hasBackendApi === false) return;
      try {
        const res = await fetch(`/api/user/sync?userId=${encodeURIComponent(userId)}`, {
          headers: getUserAuthHeaders(false),
        });
        if (!isJsonResponse(res)) {
          // Static hosting (e.g. Netlify) without backend — keep local session intact
          return;
        }
        if (res.status === 404 || res.status === 401) {
          const payload = await res.json().catch(() => ({}));
          const resetAt = Number(payload?.resetAt || 0);
          if (resetAt > 0) {
            purgeSavedAccountsOlderThan(resetAt);
          }

          const phoneFromId = userId.startsWith('user-') ? normalizeRwandaPhone(userId.slice(5)) : '';
          const savedAcc = getSavedAccounts().find((a) => a.phone === phoneFromId);
          if (savedAcc && (!resetAt || savedAcc.savedAt > resetAt)) {
            try {
              const restoreRes = await fetch('/api/auth/restore', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  phone: savedAcc.phone,
                  password: savedAcc.password,
                  savedAt: savedAcc.savedAt,
                  user: savedAcc.userSnapshot,
                }),
              });
              if (restoreRes.ok && isJsonResponse(restoreRes)) {
                const restored = await restoreRes.json();
                if (restored.userToken) setUserToken(restored.userToken);
                if (restored.adminToken) setAdminToken(restored.adminToken);
                applyUserSyncPayload(restored);
                return;
              }
            } catch {
              // keep local session if offline
              return;
            }
          }

          setCurrentUser(null);
          setUserToken('');
          setActiveInvestments([]);
          setTransactions([]);
          setTeamMembers([]);
          return;
        }
        if (!res.ok) return;
        const data = await res.json();
        applyUserSyncPayload(data);
      } catch {
        // ignore offline
      }
    },
    [hasBackendApi, getUserAuthHeaders, applyUserSyncPayload]
  );

  const getAdminAuthHeaders = useCallback(
    (includeJson = true, tokenOverride?: string): Record<string, string> => {
      const headers: Record<string, string> = {};
      if (includeJson) headers['Content-Type'] = 'application/json';
      const admTok = tokenOverride || adminToken;
      if (admTok) headers['x-admin-token'] = admTok;
      if (userToken) {
        headers['Authorization'] = `Bearer ${userToken}`;
        headers['x-user-token'] = userToken;
      }
      return headers;
    },
    [adminToken, userToken]
  );

  // Fetch Admin state from server when Admin Panel is opened or refreshed
  const fetchAdminState = useCallback(
    async (tokenOverride?: string) => {
      const hasAuth = Boolean(tokenOverride || adminToken || (currentUser?.isAdmin && userToken));
      if (!hasAuth) return null;
      try {
        const res = await fetch('/api/admin/state', {
          headers: getAdminAuthHeaders(false, tokenOverride),
        });
        if (!res.ok) return null;
        const data = await res.json();
        if (Array.isArray(data.allUsers)) setAllUsers(data.allUsers);
        if (Array.isArray(data.investments)) setActiveInvestments(data.investments);
        if (Array.isArray(data.transactions)) setTransactions(data.transactions);
        if (Array.isArray(data.rechargeRequests)) setRechargeRequests(data.rechargeRequests);
        if (Array.isArray(data.withdrawRequests)) setWithdrawRequests(data.withdrawRequests);
        if (Array.isArray(data.redemptionCodes)) setRedemptionCodes(data.redemptionCodes);
        if (Array.isArray(data.products)) setProducts(mergeProductImages(data.products));
        if (data.adminSettings) setAdminSettings(data.adminSettings);
        if (Array.isArray(data.gatewayLogs)) setGatewayLogs(data.gatewayLogs);
        if (data.automationStats) setAutomationStats(data.automationStats);
        return data;
      } catch {
        return null;
      }
    },
    [adminToken, userToken, currentUser?.isAdmin, getAdminAuthHeaders]
  );

  const handleImportBackupState = async (
    backup: DatabaseBackupPayload
  ): Promise<{ importedUsers: number }> => {
    if (!adminToken && !(currentUser?.isAdmin && userToken)) {
      throw new Error('Admin session expired. Please log in again.');
    }
    const res = await fetch('/api/admin/import-cloud-state', {
      method: 'POST',
      headers: getAdminAuthHeaders(true),
      body: JSON.stringify(backup),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.error || 'Failed to restore database backup.');
    }
    const data = await res.json();
    if (Array.isArray(data.allUsers)) setAllUsers(data.allUsers);
    if (Array.isArray(data.investments)) setActiveInvestments(data.investments);
    if (Array.isArray(data.transactions)) setTransactions(data.transactions);
    if (Array.isArray(data.rechargeRequests)) setRechargeRequests(data.rechargeRequests);
    if (Array.isArray(data.withdrawRequests)) setWithdrawRequests(data.withdrawRequests);
    if (Array.isArray(data.redemptionCodes)) setRedemptionCodes(data.redemptionCodes);
    if (data.adminSettings) setAdminSettings(data.adminSettings);
    void fetchLiveActivity();
    return { importedUsers: Number(data.importedUsers || data.allUsers?.length || 0) };
  };

  // Initial sync on user login/mount, when tab regains visibility, and periodic 15s fallback sync
  useEffect(() => {
    if (!currentUser?.id) return;
    void syncCurrentUserFromServer(currentUser.id);
    const onVisible = () => {
      if (document.visibilityState === 'visible' && currentUser?.id) {
        void syncCurrentUserFromServer(currentUser.id);
      }
    };
    const pollTimer = window.setInterval(() => {
      if (document.visibilityState === 'visible' && hasBackendApi !== false && currentUser?.id) {
        void syncCurrentUserFromServer(currentUser.id);
      }
    }, 15000);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(pollTimer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [currentUser?.id, hasBackendApi, syncCurrentUserFromServer]);

  // Immediate server sync when opening wallet/deposit/withdraw or switching to billing/team/profile tabs
  useEffect(() => {
    if (!currentUser?.id || hasBackendApi === false) return;
    if (
      isDepositOpen ||
      isWithdrawOpen ||
      currentTab === 'billing' ||
      currentTab === 'team' ||
      currentTab === 'profile'
    ) {
      void syncCurrentUserFromServer(currentUser.id);
    }
  }, [
    currentUser?.id,
    hasBackendApi,
    isDepositOpen,
    isWithdrawOpen,
    currentTab,
    syncCurrentUserFromServer,
  ]);

  // Automatically sync with server the instant any active investment completes a 24h cycle
  useEffect(() => {
    if (!currentUser?.id) return;
    const DAY_MS = 24 * 60 * 60 * 1000;
    const nowMs = Date.now();
    const userActive = activeInvestments.filter(
      (inv) => inv.userId === currentUser.id && inv.status === 'active' && inv.daysRemaining > 0
    );
    if (userActive.length === 0) return;

    let soonestDueMs = Infinity;
    for (const inv of userActive) {
      const anchor = inv.lastClaimAt || inv.purchasedAt;
      if (!anchor || anchor <= 0) {
        soonestDueMs = 0;
        break;
      }
      const dueIn = anchor + DAY_MS - nowMs;
      if (dueIn < soonestDueMs) soonestDueMs = dueIn;
    }

    if (!Number.isFinite(soonestDueMs)) return;

    // Wait at least 1.5s after exact 24h boundary (and cap single setTimeout at 1h so mobile sleep wakes reliably)
    const delayMs = soonestDueMs <= 0 ? 1500 : Math.min(soonestDueMs + 1500, 60 * 60 * 1000);
    const timer = window.setTimeout(() => {
      void syncCurrentUserFromServer(currentUser.id);
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [currentUser?.id, activeInvestments, syncCurrentUserFromServer]);

  useEffect(() => {
    if (!isAdminOpen || (!adminToken && !(currentUser?.isAdmin && userToken))) return;
    void fetchAdminState();
    const timer = window.setInterval(() => {
      void fetchAdminState();
    }, 10000);
    return () => window.clearInterval(timer);
  }, [isAdminOpen, adminToken, userToken, currentUser?.isAdmin, fetchAdminState]);

  // Real-time Server-Sent Events (SSE) subscription when Express backend is active
  useEffect(() => {
    if (hasBackendApi !== true) return;
    void fetchLiveActivity();
    if (typeof window === 'undefined' || typeof EventSource === 'undefined') return;
    const params = new URLSearchParams();
    if (userToken) params.set('token', userToken);
    if (isAdminOpen && adminToken) params.set('adminToken', adminToken);
    const qs = params.toString();
    const sse = new EventSource(qs ? `/api/events?${qs}` : '/api/events');

    sse.addEventListener('live_activity', (ev) => {
      try {
        const data = JSON.parse((ev as MessageEvent).data);
        if (Array.isArray(data.items)) {
          setLiveActivity(data.items);
        }
      } catch {
        // ignore malformed event
      }
    });

    sse.addEventListener('user_sync', (ev) => {
      try {
        const data = JSON.parse((ev as MessageEvent).data);
        applyUserSyncPayload(data);
        if (data?.reason === 'auto_payout') {
          setLiveNotice(
            language === 'rw'
              ? 'Inyungu yawe ya buri masaha 24 yagiye kuri konti yawe mu buryo bwikora!'
              : 'Your 24-hour automatic VIP profit has been credited!'
          );
          setTimeout(() => setLiveNotice(null), 5000);
        }
      } catch {
        // ignore malformed event
      }
    });

    sse.addEventListener('bootstrap_update', (ev) => {
      try {
        const data = JSON.parse((ev as MessageEvent).data);
        if (data.settings) setAdminSettings(data.settings);
        if (Array.isArray(data.products)) setProducts(mergeProductImages(data.products));
        if (Number(data.resetAt || 0) > 0) {
          purgeSavedAccountsOlderThan(Number(data.resetAt));
        }
      } catch {
        // ignore
      }
    });

    sse.addEventListener('session_reset', (ev) => {
      try {
        const data = JSON.parse((ev as MessageEvent).data);
        purgeSavedAccountsOlderThan(Number(data?.resetAt || Date.now()));
      } catch {
        // ignore
      }
      setCurrentUser(null);
      setUserToken('');
      setActiveInvestments([]);
      setTransactions([]);
      setTeamMembers([]);
    });

    sse.addEventListener('admin_state', (ev) => {
      try {
        const data = JSON.parse((ev as MessageEvent).data);
        if (Array.isArray(data.allUsers)) setAllUsers(data.allUsers);
        if (Array.isArray(data.investments)) setActiveInvestments(data.investments);
        if (Array.isArray(data.transactions)) setTransactions(data.transactions);
        if (Array.isArray(data.rechargeRequests)) setRechargeRequests(data.rechargeRequests);
        if (Array.isArray(data.withdrawRequests)) setWithdrawRequests(data.withdrawRequests);
        if (Array.isArray(data.redemptionCodes)) setRedemptionCodes(data.redemptionCodes);
        if (Array.isArray(data.products)) setProducts(mergeProductImages(data.products));
        if (data.adminSettings) setAdminSettings(data.adminSettings);
        if (Array.isArray(data.gatewayLogs)) setGatewayLogs(data.gatewayLogs);
        if (data.automationStats) setAutomationStats(data.automationStats);
      } catch {
        // ignore
      }
    });

    sse.onopen = () => {
      if (currentUser?.id) {
        void syncCurrentUserFromServer(currentUser.id);
      }
      if (isAdminOpen && (adminToken || currentUser?.isAdmin)) {
        void fetchAdminState();
      }
    };

    return () => {
      sse.close();
    };
  }, [
    hasBackendApi,
    userToken,
    adminToken,
    isAdminOpen,
    currentUser?.id,
    fetchLiveActivity,
    applyUserSyncPayload,
    syncCurrentUserFromServer,
    fetchAdminState,
  ]);


  const handleToggleLanguage = () => {
    setLanguage((prev) => {
      const next: Language = prev === 'rw' ? 'en' : 'rw';
      localStorage.setItem('tv_language', JSON.stringify(next));
      return next;
    });
  };

  // Deposit Submit Handler
  const handleSubmitRecharge = async (
    amount: number,
    method: 'mtn' | 'airtel',
    senderPhone: string,
    txId: string,
    senderName?: string
  ): Promise<RechargeRequest | null> => {
    if (!currentUser) return null;
    if (pendingOpsRef.current.has('recharge')) {
      throw new Error(
        language === 'rw' ? 'Ubusabe bwawe buri koherezwa...' : 'Submitting deposit, please wait...'
      );
    }
    pendingOpsRef.current.add('recharge');
    try {
      const cleanAmt = Math.round(Number(amount) || 0);
      const cleanSenderName = String(senderName || '').trim();
      try {
        const res = await fetch('/api/recharges', {
          method: 'POST',
          headers: getUserAuthHeaders(),
          body: JSON.stringify({
            userId: currentUser.id,
            amount: cleanAmt,
            method,
            senderPhone,
            senderName: cleanSenderName,
            txId,
          }),
        });
        if (!isJsonResponse(res)) {
          throw new Error('STATIC_HOST_FALLBACK');
        }
        if (res.ok) {
          const data = await res.json();
          if (data.recharge) {
            setRechargeRequests((prev) => [
              data.recharge,
              ...prev.filter((r) => r.id !== data.recharge.id),
            ]);
          }
          if (Array.isArray(data.transactions)) setTransactions(data.transactions);
          void fetchLiveActivity();
          showNotice(
            language === 'rw'
              ? `Kubitsa RWF ${cleanAmt.toLocaleString()} byoherejwe (Pending)!`
              : `Deposit of RWF ${cleanAmt.toLocaleString()} submitted (Pending)!`,
            'success'
          );
          return data.recharge || null;
        }
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error || (language === 'rw' ? 'Ntibyakunze kubitsa.' : 'Deposit failed.'));
      } catch (err) {
        if (err instanceof Error && !/fetch|network|failed to fetch|STATIC_HOST_FALLBACK/i.test(err.message)) {
          throw err;
        }
        if (hasBackendApi === true) {
          throw new Error(
            language === 'rw'
              ? 'Murandasi yabuze. Ongera ugerageze kohereza ubusabe bwo kubitsa.'
              : 'Network connection interrupted. Please retry submitting your deposit.'
          );
        }
        // offline / static-host fallback
      }

      const newReq: RechargeRequest = {
        id: `req-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: currentUser.id,
        userPhone: currentUser.phone,
        amount: cleanAmt,
        paymentMethod: method,
        senderPhone,
        ...(cleanSenderName ? { senderName: cleanSenderName } : {}),
        transactionId: txId.trim() || `DEP-${Date.now().toString(36).toUpperCase()}`,
        status: 'pending',
        timestamp: new Date().toLocaleString('en-GB'),
      };
      setRechargeRequests((prev) => [newReq, ...prev]);

      const newTx: Transaction = {
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: currentUser.id,
        requestId: newReq.id,
        type: 'deposit',
        amount: cleanAmt,
        status: 'pending',
        timestamp: new Date().toLocaleString('en-GB'),
        description: `Kubitsa (${method.toUpperCase()}: ${senderPhone}${cleanSenderName ? ` · ${cleanSenderName}` : ''})`,
      };
      setTransactions((prev) => [newTx, ...prev]);
      showNotice(
        language === 'rw'
          ? `Kubitsa RWF ${cleanAmt.toLocaleString()} byoherejwe (Pending)!`
          : `Deposit of RWF ${cleanAmt.toLocaleString()} submitted (Pending)!`,
        'success'
      );
      return newReq;
    } finally {
      pendingOpsRef.current.delete('recharge');
    }
  };

  // IntouchPay Automatic Deposit STK Push & Status Check
  const handleInitiateIntouchRecharge = async (
    amount: number,
    method: 'mtn' | 'airtel',
    senderPhone: string,
    senderName?: string
  ): Promise<RechargeRequest | null> => {
    if (!currentUser) return null;
    if (pendingOpsRef.current.has('recharge')) {
      throw new Error(
        language === 'rw' ? 'Ubusabe bwawe buri koherezwa...' : 'Submitting deposit, please wait...'
      );
    }
    pendingOpsRef.current.add('recharge');
    try {
      const cleanAmt = Math.round(Number(amount) || 0);
      const res = await fetch('/api/recharge/intouch-initiate', {
        method: 'POST',
        headers: getUserAuthHeaders(),
        body: JSON.stringify({
          userId: currentUser.id,
          amount: cleanAmt,
          method,
          senderPhone,
          senderName: String(senderName || '').trim(),
        }),
      });
      if (!isJsonResponse(res)) {
        throw new Error('IntouchPay gateway requires the backend server.');
      }
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error || 'Could not start IntouchPay payment.');
      }
      if (data?.user) {
        setCurrentUser(data.user);
        updateSavedAccountSnapshot(data.user);
        setAllUsers((prev) => prev.map((u) => (u.id === data.user.id ? data.user : u)));
      }
      if (data?.recharge) {
        setRechargeRequests((prev) => [
          data.recharge,
          ...prev.filter((r) => r.id !== data.recharge.id),
        ]);
      }
      if (Array.isArray(data?.transactions)) setTransactions(data.transactions);
      void fetchLiveActivity();
      showNotice(
        data?.recharge?.status === 'approved'
          ? language === 'rw'
            ? `Kubitsa RWF ${cleanAmt.toLocaleString()} kwemejwe automatic!`
            : `RWF ${cleanAmt.toLocaleString()} credited automatically!`
          : language === 'rw'
            ? 'Reba kuri telefone yawe wemeze PIN ya MoMo!'
            : 'Check your phone to approve the MoMo PIN prompt!',
        'success'
      );
      return data?.recharge || null;
    } finally {
      pendingOpsRef.current.delete('recharge');
    }
  };

  const handleCheckIntouchStatus = async (rechargeId: string): Promise<RechargeRequest | null> => {
    if (!currentUser || !rechargeId) return null;
    try {
      const res = await fetch(
        `/api/recharge/intouch-status/${encodeURIComponent(rechargeId)}?userId=${encodeURIComponent(currentUser.id)}`,
        { headers: getUserAuthHeaders(false) }
      );
      if (!res.ok || !isJsonResponse(res)) return null;
      const data = await res.json();
      if (data.user) {
        setCurrentUser(data.user);
        updateSavedAccountSnapshot(data.user);
        setAllUsers((prev) => prev.map((u) => (u.id === data.user.id ? data.user : u)));
      }
      if (data.recharge) {
        setRechargeRequests((prev) => [
          data.recharge,
          ...prev.filter((r) => r.id !== data.recharge.id),
        ]);
      }
      if (Array.isArray(data.transactions)) setTransactions(data.transactions);
      return data.recharge || null;
    } catch {
      return null;
    }
  };

  // Withdraw Submit Handler
  const handleSubmitWithdraw = async (
    amount: number,
    method: 'mtn' | 'airtel',
    recipientPhone: string,
    recipientName: string
  ): Promise<WithdrawRequest | null> => {
    if (!currentUser) return null;
    if (pendingOpsRef.current.has('withdraw')) {
      throw new Error(
        language === 'rw' ? 'Ubusabe bwo kubikuza buri gukorwa...' : 'Processing withdrawal, please wait...'
      );
    }
    pendingOpsRef.current.add('withdraw');
    try {
      const cleanAmt = Math.round(Number(amount) || 0);
      try {
        const res = await fetch('/api/withdrawals', {
          method: 'POST',
          headers: getUserAuthHeaders(),
          body: JSON.stringify({
            userId: currentUser.id,
            amount: cleanAmt,
            method,
            recipientPhone,
            recipientName,
          }),
        });
        if (!isJsonResponse(res)) {
          throw new Error('STATIC_HOST_FALLBACK');
        }
        if (res.ok) {
          const data = await res.json();
          if (data.user) {
            setCurrentUser(data.user);
            updateSavedAccountSnapshot(data.user);
            setAllUsers((prev) => prev.map((u) => (u.id === data.user.id ? data.user : u)));
          }
          if (data.withdrawal) {
            setWithdrawRequests((prev) => [
              data.withdrawal,
              ...prev.filter((w) => w.id !== data.withdrawal.id),
            ]);
          }
          if (Array.isArray(data.transactions)) setTransactions(data.transactions);
          void fetchLiveActivity();
          showNotice(
            data.withdrawal?.status === 'approved'
              ? language === 'rw'
                ? `Kubikuza RWF ${cleanAmt.toLocaleString()} kuri ${recipientPhone} kwishyuwe automatic!`
                : `Withdrawal RWF ${cleanAmt.toLocaleString()} sent automatically to ${recipientPhone}!`
              : language === 'rw'
                ? `Kubikuza RWF ${cleanAmt.toLocaleString()} kuri ${recipientPhone} byoherejwe (Pending)!`
                : `Withdrawal of RWF ${cleanAmt.toLocaleString()} to ${recipientPhone} submitted (Pending)!`,
            'success'
          );
          return data.withdrawal || null;
        }
        const errData = await res.json().catch(() => null);
        throw new Error(
          errData?.error || (language === 'rw' ? 'Ntibyakunze kubikuza.' : 'Withdrawal failed.')
        );
      } catch (err) {
        if (err instanceof Error && !/fetch|network|failed to fetch|STATIC_HOST_FALLBACK/i.test(err.message)) {
          throw err;
        }
        if (hasBackendApi === true) {
          throw new Error(
            language === 'rw'
              ? 'Murandasi yabuze. Ongera ugerageze kubikuza.'
              : 'Network connection interrupted. Please retry your withdrawal.'
          );
        }
        // offline / static-host fallback
      }

      const hasOwnedProduct =
        activeInvestments.some((inv) => inv.userId === currentUser.id) ||
        currentUser.vipLevel > 0;
      const unlockedReferralAvailable = Math.max(
        0,
        (currentUser.teamCommission || 0) - (currentUser.totalWithdrawn || 0)
      );
      const maxWithdrawableWithoutProduct = Math.min(
        currentUser.balance,
        unlockedReferralAvailable
      );
      if (!hasOwnedProduct && cleanAmt > maxWithdrawableWithoutProduct) {
        throw new Error(
          language === 'rw'
            ? 'Kubikuza Welcome Bonus (RWF 1,750) bisaba kuba ufite byibuze igicuruzwa kimwe waguze (VIP1+).'
            : 'Withdrawing your welcome bonus requires owning at least one purchased product (VIP1+).'
        );
      }

      const fee = Math.round((cleanAmt * adminSettings.withdrawalFeePercent) / 100);
      const netAmount = Math.max(0, cleanAmt - fee);

      const newWithdraw: WithdrawRequest = {
        id: `wth-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: currentUser.id,
        userPhone: currentUser.phone,
        amount: cleanAmt,
        fee,
        netAmount,
        paymentMethod: method,
        recipientPhone,
        recipientName,
        status: 'pending',
        timestamp: new Date().toLocaleString('en-GB'),
      };

      setWithdrawRequests((prev) => [newWithdraw, ...prev]);

      const updatedUser: UserAccount = {
        ...currentUser,
        balance: currentUser.balance - cleanAmt,
        totalWithdrawn: currentUser.totalWithdrawn + cleanAmt,
        payoutMethod: method,
        payoutPhone: recipientPhone,
        payoutName: recipientName,
      };
      setCurrentUser(updatedUser);
      updateSavedAccountSnapshot(updatedUser);
      setAllUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));

      const newTx: Transaction = {
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: currentUser.id,
        requestId: newWithdraw.id,
        type: 'withdraw',
        amount: cleanAmt,
        status: 'pending',
        timestamp: new Date().toLocaleString('en-GB'),
        description: `Kubikuza (${method.toUpperCase()}: ${recipientPhone})`,
      };
      setTransactions((prev) => [newTx, ...prev]);
      showNotice(
        language === 'rw'
          ? `Kubikuza RWF ${cleanAmt.toLocaleString()} kuri ${recipientPhone} byoherejwe (Pending)!`
          : `Withdrawal of RWF ${cleanAmt.toLocaleString()} to ${recipientPhone} submitted (Pending)!`,
        'success'
      );
      return newWithdraw;
    } finally {
      pendingOpsRef.current.delete('withdraw');
    }
  };

  // Save Payout Account Handler
  const handleSavePayoutAccount = async (
    method: 'mtn' | 'airtel',
    phone: string,
    name: string
  ): Promise<boolean> => {
    if (!currentUser) return false;
    try {
      const res = await fetch('/api/user/payout-account', {
        method: 'POST',
        headers: getUserAuthHeaders(),
        body: JSON.stringify({
          userId: currentUser.id,
          method,
          phone,
          name,
        }),
      });
      if (!isJsonResponse(res)) {
        throw new Error('STATIC_HOST_FALLBACK');
      }
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          setCurrentUser(data.user);
          updateSavedAccountSnapshot(data.user);
          setAllUsers((prev) => prev.map((u) => (u.id === data.user.id ? data.user : u)));
        }
        return true;
      }
      const errData = await res.json().catch(() => null);
      showNotice(errData?.error || 'Could not save payout account.', 'error');
      return false;
    } catch (err) {
      if (hasBackendApi === true && !(err instanceof Error && err.message === 'STATIC_HOST_FALLBACK')) {
        showNotice('Network error saving payout account. Please retry.', 'error');
        return false;
      }
      // offline fallback
    }

    const updatedUser: UserAccount = {
      ...currentUser,
      payoutMethod: method,
      payoutPhone: phone,
      payoutName: name,
    };
    setCurrentUser(updatedUser);
    updateSavedAccountSnapshot(updatedUser);
    setAllUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
    return true;
  };

  // Lucky Wheel Win Handler
  const handleSpinWin = async (amount: number, freeSpinsDelta = -1) => {
    if (!currentUser) return;

    try {
      const res = await fetch('/api/user/spin', {
        method: 'POST',
        headers: getUserAuthHeaders(),
        body: JSON.stringify({
          userId: currentUser.id,
          amount,
          freeSpinsDelta,
        }),
      });
      if (!isJsonResponse(res)) {
        throw new Error('STATIC_HOST_FALLBACK');
      }
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          setCurrentUser(data.user);
          updateSavedAccountSnapshot(data.user);
          setAllUsers((prev) => prev.map((u) => (u.id === data.user.id ? data.user : u)));
        }
        if (Array.isArray(data.transactions)) setTransactions(data.transactions);
        return;
      }
      const errData = await res.json().catch(() => null);
      showNotice(errData?.error || 'Could not record spin.', 'error');
      return;
    } catch (err) {
      if (hasBackendApi === true && !(err instanceof Error && err.message === 'STATIC_HOST_FALLBACK')) {
        showNotice('Network error recording spin. Please refresh.', 'error');
        return;
      }
      // offline fallback
    }

    const updatedUser: UserAccount = {
      ...currentUser,
      balance: currentUser.balance + amount,
      totalIncome: currentUser.totalIncome + amount,
      freeSpins: Math.max(0, currentUser.freeSpins + freeSpinsDelta),
    };

    setCurrentUser(updatedUser);
    updateSavedAccountSnapshot(updatedUser);
    setAllUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));

    if (amount > 0) {
      const newTx: Transaction = {
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: currentUser.id,
        type: 'spin_bonus',
        amount,
        status: 'completed',
        timestamp: new Date().toLocaleString('en-GB'),
        description: 'Lucky Wheel Prize (KFC Lucky Wheel)',
      };
      setTransactions((prev) => [newTx, ...prev]);
    }
  };

  // Play Room Mini-Game Handler (Server-authoritative house-edge RNG)
  const handlePlayGame = async (
    gameType: MiniGameType,
    stake: number,
    pick: number
  ): Promise<GamePlayOutcome> => {
    if (!currentUser) {
      throw new Error('Please sign in first.');
    }
    const hasOwnedProduct =
      activeInvestments.some((inv) => inv.userId === currentUser.id) ||
      currentUser.vipLevel > 0;
    if (!hasOwnedProduct) {
      throw new Error(
        language === 'rw'
          ? 'Kugira ngo ukine, ugomba kuba waraguze nibura igicuruzwa 1 cya VIP.'
          : 'You must purchase at least 1 KFC VIP product before playing.'
      );
    }
    const cleanStake = Math.round(Number(stake) || 0);
    const minStake = Math.max(10, adminSettings.gameMinStake || 10);
    const maxStake = adminSettings.gameMaxStake || 20000;
    if (cleanStake < minStake || cleanStake > maxStake) {
      throw new Error(
        language === 'rw'
          ? `Amafaranga yo gukina ari hagati ya RWF ${minStake.toLocaleString()} na ${maxStake.toLocaleString()}.`
          : `Stake must be between RWF ${minStake.toLocaleString()} and RWF ${maxStake.toLocaleString()}.`
      );
    }
    if (currentUser.balance < cleanStake) {
      throw new Error(
        language === 'rw'
          ? 'Amafaranga yawe ntahagije. Banza ubitse.'
          : 'Insufficient balance. Please deposit first.'
      );
    }

    try {
      const res = await fetch('/api/games/play', {
        method: 'POST',
        headers: getUserAuthHeaders(),
        body: JSON.stringify({
          userId: currentUser.id,
          gameType,
          stake: cleanStake,
          pick,
        }),
      });
      if (!isJsonResponse(res)) {
        throw new Error('STATIC_HOST_FALLBACK');
      }
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          data?.error ||
            (language === 'rw' ? 'Ntibyakunze gukina. Ongera ugerageze.' : 'Could not play round.')
        );
      }
      if (data?.user) {
        setCurrentUser(data.user);
        updateSavedAccountSnapshot(data.user);
        setAllUsers((prev) => prev.map((u) => (u.id === data.user.id ? data.user : u)));
      }
      if (Array.isArray(data?.transactions)) {
        setTransactions(data.transactions);
      }
      if (!data?.outcome) {
        throw new Error('Invalid server game outcome.');
      }
      return data.outcome as GamePlayOutcome;
    } catch (err) {
      if (err instanceof Error && err.message !== 'STATIC_HOST_FALLBACK') {
        if (hasBackendApi === true) {
          throw err;
        }
        if (!/fetch|network|failed to fetch/i.test(err.message)) {
          throw err;
        }
      }
      // Static-host offline fallback with strict house-edge & 24h cap
    }

    const rtp = Math.min(85, Math.max(25, Number(adminSettings.gameTargetRtpPercent ?? 52)));
    const scale = rtp / 52;
    const cap24h =
      (currentUser.totalRecharged || 0) <= 0
        ? Math.min(adminSettings.gameDailyUserMaxProfit || 5000, 2000)
        : adminSettings.gameDailyUserMaxProfit || 5000;
    const recentNet = transactions
      .filter((t) => t.userId === currentUser.id && (t.type === 'game_play' || t.type === 'game_win'))
      .slice(0, 30)
      .reduce((acc, t) => acc + t.amount, 0);

    const tiers = [
      { mult: 0.5, weight: Math.round(240 * scale) },
      { mult: 1.2, weight: recentNet + cleanStake * 0.2 > cap24h ? 0 : Math.round(140 * scale) },
      {
        mult: 1.5,
        weight: recentNet + cleanStake * 0.5 > cap24h ? 0 : Math.round(70 * scale),
      },
      {
        mult: 2.0,
        weight:
          (currentUser.totalRecharged || 0) <= 0 || recentNet + cleanStake > cap24h
            ? 0
            : Math.round(40 * scale),
      },
      {
        mult: 5.0,
        weight:
          (currentUser.totalRecharged || 0) <= 0 || recentNet + cleanStake * 4 > cap24h
            ? 0
            : Math.round(10 * scale),
      },
    ];
    const nonZero = tiers.reduce((s, r) => s + r.weight, 0);
    const full = [{ mult: 0, weight: Math.max(250, 1000 - nonZero) }, ...tiers];
    const totalW = full.reduce((s, r) => s + r.weight, 0);
    const randBuf = new Uint32Array(1);
    crypto.getRandomValues(randBuf);
    let roll = randBuf[0] % totalW;
    let chosenMult = 0;
    for (const row of full) {
      if (roll < row.weight) {
        chosenMult = row.mult;
        break;
      }
      roll -= row.weight;
    }

    const payout = Math.round(cleanStake * chosenMult);
    const netDelta = payout - cleanStake;
    const updatedUser: UserAccount = {
      ...currentUser,
      balance: Math.max(0, currentUser.balance - cleanStake + payout),
      totalIncome: currentUser.totalIncome + (netDelta > 0 ? netDelta : 0),
    };
    setCurrentUser(updatedUser);
    updateSavedAccountSnapshot(updatedUser);
    setAllUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));

    const nowLabel = new Date().toLocaleString('en-GB');
    const newTxs: Transaction[] = [];
    if (payout > 0) {
      newTxs.push({
        id: `tx-win-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        userId: currentUser.id,
        type: 'game_win',
        amount: payout,
        status: 'completed',
        timestamp: nowLabel,
        description: `${gameType} Return x${chosenMult} (+RWF ${payout.toLocaleString()})`,
      });
    }
    newTxs.push({
      id: `tx-play-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      userId: currentUser.id,
      type: 'game_play',
      amount: -cleanStake,
      status: 'completed',
      timestamp: nowLabel,
      description: `${gameType} Stake (RWF ${cleanStake.toLocaleString()})`,
    });
    setTransactions((prev) => [...newTxs, ...prev]);

    const wheelMults = [0, 0.5, 0, 1.2, 0, 2, 0.5, 5];
    const plinkoMults = [5, 1.5, 0.5, 0, 1.2, 2];
    const wheelIdx = Math.max(0, wheelMults.indexOf(chosenMult));
    const plinkoIdx = Math.max(0, plinkoMults.indexOf(chosenMult));
    const decoy = chosenMult >= 2 ? [0, 0.5, 1.2] : [2, 5, 0.5];
    const slotCount = gameType === 'mines' ? 9 : 3;
    const slots = Array.from({ length: slotCount }, (_, i) =>
      i === pick ? chosenMult : decoy[i % decoy.length]
    );
    const diceValue =
      chosenMult >= 1 ? Math.min(6, pick * 2 + 1) : [1, 3, 5].find((v) => v !== pick * 2 + 1) || 1;
    const coinSide = chosenMult >= 1 ? pick : pick === 0 ? 1 : 0;

    return {
      gameType,
      stake: cleanStake,
      multiplier: chosenMult,
      payout,
      netDelta,
      pick,
      slots,
      wheelSectorIndex: wheelIdx,
      diceValue,
      coinSide,
      plinkoSlotIndex: plinkoIdx,
    };
  };

  // Akadege (KFC Express Jet) Server-Authoritative Handlers
  const handleStartPlane = async (stake: number): Promise<PlaneRoundStart> => {
    if (!currentUser) throw new Error('Please sign in first.');
    const res = await fetch('/api/games/plane/start', {
      method: 'POST',
      headers: getUserAuthHeaders(),
      body: JSON.stringify({ userId: currentUser.id, stake: Math.round(Number(stake) || 0) }),
    });
    if (!isJsonResponse(res)) {
      throw new Error('Server API required for Akadege flight.');
    }
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(data?.error || 'Could not launch flight.');
    }
    if (data?.user) {
      setCurrentUser(data.user);
      updateSavedAccountSnapshot(data.user);
      setAllUsers((prev) => prev.map((u) => (u.id === data.user.id ? data.user : u)));
    }
    if (Array.isArray(data?.transactions)) setTransactions(data.transactions);
    return { roundId: data.roundId, startedAtMs: data.startedAtMs };
  };

  const handleTickPlane = async (roundId: string): Promise<PlaneTickResult> => {
    if (!currentUser) throw new Error('Please sign in first.');
    const res = await fetch('/api/games/plane/tick', {
      method: 'POST',
      headers: getUserAuthHeaders(),
      body: JSON.stringify({ userId: currentUser.id, roundId }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(data?.error || 'Flight tick error.');
    }
    if (data?.user) {
      setCurrentUser(data.user);
      updateSavedAccountSnapshot(data.user);
      setAllUsers((prev) => prev.map((u) => (u.id === data.user.id ? data.user : u)));
    }
    return {
      status: data.status,
      liveMult: Number(data.liveMult || 1),
      crashPoint: data.crashPoint !== undefined ? Number(data.crashPoint) : undefined,
    };
  };

  const handleCashoutPlane = async (roundId: string): Promise<PlaneCashoutResult> => {
    if (!currentUser) throw new Error('Please sign in first.');
    const res = await fetch('/api/games/plane/cashout', {
      method: 'POST',
      headers: getUserAuthHeaders(),
      body: JSON.stringify({ userId: currentUser.id, roundId }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(data?.error || 'Could not cash out.');
    }
    if (data?.user) {
      setCurrentUser(data.user);
      updateSavedAccountSnapshot(data.user);
      setAllUsers((prev) => prev.map((u) => (u.id === data.user.id ? data.user : u)));
    }
    if (Array.isArray(data?.transactions)) setTransactions(data.transactions);
    return {
      status: data.status,
      crashed: Boolean(data.crashed),
      cashoutMult: Number(data.cashoutMult || 0),
      crashPoint: Number(data.crashPoint || 1),
      payout: Number(data.payout || 0),
      netDelta: Number(data.netDelta || 0),
    };
  };

  // Claim Welcome Bonus
  const handleClaimWelcomeBonus = async () => {
    if (!currentUser) return;
    if (currentUser.hasClaimedWelcomeBonus) {
      setIsWelcomeBonusOpen(false);
      return;
    }
    if (pendingOpsRef.current.has('welcome')) return;
    pendingOpsRef.current.add('welcome');
    try {
      try {
        const res = await fetch('/api/user/welcome-bonus', {
          method: 'POST',
          headers: getUserAuthHeaders(),
          body: JSON.stringify({ userId: currentUser.id }),
        });
        if (!isJsonResponse(res)) {
          throw new Error('STATIC_HOST_FALLBACK');
        }
        if (res.ok) {
          const data = await res.json();
          if (data.user) {
            setCurrentUser(data.user);
            updateSavedAccountSnapshot(data.user);
            setAllUsers((prev) => prev.map((u) => (u.id === data.user.id ? data.user : u)));
          }
          if (Array.isArray(data.transactions)) setTransactions(data.transactions);
          setIsWelcomeBonusOpen(false);
          return;
        }
        const errData = await res.json().catch(() => null);
        showNotice(errData?.error || 'Could not claim welcome bonus.', 'error');
        return;
      } catch (err) {
        if (hasBackendApi === true && !(err instanceof Error && err.message === 'STATIC_HOST_FALLBACK')) {
          showNotice('Network error claiming welcome bonus.', 'error');
          return;
        }
        // offline fallback
      }

      const updatedUser: UserAccount = {
        ...currentUser,
        balance: currentUser.balance + 1750,
        totalIncome: currentUser.totalIncome + 1750,
        freeSpins: currentUser.freeSpins + 2,
        hasClaimedWelcomeBonus: true,
      };

      setCurrentUser(updatedUser);
      updateSavedAccountSnapshot(updatedUser);
      setAllUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
      setIsWelcomeBonusOpen(false);

      const newTx: Transaction = {
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: currentUser.id,
        type: 'welcome_bonus',
        amount: 1750,
        status: 'completed',
        timestamp: new Date().toLocaleString('en-GB'),
        description: 'Impano yo Kwiyandikisha (Welcome Bonus - 1,750 RWF)',
      };
      setTransactions((prev) => [newTx, ...prev]);
    } finally {
      pendingOpsRef.current.delete('welcome');
    }
  };

  // Daily Check-in
  const handleDailyCheckIn = async (): Promise<boolean> => {
    if (!currentUser) return false;
    if (pendingOpsRef.current.has('checkin')) return false;
    pendingOpsRef.current.add('checkin');
    try {
      try {
        const res = await fetch('/api/user/check-in', {
          method: 'POST',
          headers: getUserAuthHeaders(),
          body: JSON.stringify({ userId: currentUser.id }),
        });
        if (!isJsonResponse(res)) {
          throw new Error('STATIC_HOST_FALLBACK');
        }
        if (res.ok) {
          const data = await res.json();
          if (data.user) {
            setCurrentUser(data.user);
            updateSavedAccountSnapshot(data.user);
            setAllUsers((prev) => prev.map((u) => (u.id === data.user.id ? data.user : u)));
          }
          if (Array.isArray(data.transactions)) setTransactions(data.transactions);
          showNotice('Daily check-in +100 RWF credited!', 'success', 3500);
          return true;
        }
        if (res.status === 409) return false;
        const errData = await res.json().catch(() => null);
        showNotice(errData?.error || 'Could not complete daily check-in.', 'error');
        return false;
      } catch (err) {
        if (hasBackendApi === true && !(err instanceof Error && err.message === 'STATIC_HOST_FALLBACK')) {
          showNotice('Network error during check-in. Please retry.', 'error');
          return false;
        }
        // offline fallback
      }
      const todayIso = new Date().toISOString().split('T')[0];
      if (currentUser.lastCheckInDate === todayIso) return false;
      const updated: UserAccount = {
        ...currentUser,
        balance: currentUser.balance + 100,
        totalIncome: currentUser.totalIncome + 100,
        lastCheckInDate: todayIso,
        checkInCount: (currentUser.checkInCount || 0) + 1,
        checkInBonusTotal: (currentUser.checkInBonusTotal || 0) + 100,
      };
      setCurrentUser(updated);
      updateSavedAccountSnapshot(updated);
      setAllUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      setTransactions((prev) => [
        {
          id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          userId: currentUser.id,
          type: 'task_earning',
          amount: 100,
          status: 'completed',
          timestamp: new Date().toLocaleString('en-GB'),
          description: 'Daily Check-in (+100 RWF)',
        },
        ...prev,
      ]);
      return true;
    } finally {
      pendingOpsRef.current.delete('checkin');
    }
  };

  // Redeem Company Gift Code
  const handleRedeemGiftCode = async (codeStr: string) => {
    if (!currentUser) {
      return { success: false, message: 'Banza winjire muri konti yawe.' };
    }

    try {
      const res = await fetch('/api/user/redeem-code', {
        method: 'POST',
        headers: getUserAuthHeaders(),
        body: JSON.stringify({ userId: currentUser.id, code: codeStr }),
      });
      if (!isJsonResponse(res)) {
        throw new Error('STATIC_HOST_FALLBACK');
      }
      const data = await res.json();
      if (res.ok && data.success) {
        if (data.user) {
          setCurrentUser(data.user);
          updateSavedAccountSnapshot(data.user);
          setAllUsers((prev) => prev.map((u) => (u.id === data.user.id ? data.user : u)));
        }
        if (Array.isArray(data.transactions)) setTransactions(data.transactions);
        return {
          success: true,
          amount: data.amount,
          message:
            language === 'rw'
              ? `Byagenze neza! Konti yawe yongereweho RWF ${Number(data.amount).toLocaleString()} ako kanya.`
              : `Success! Your account has been credited with RWF ${Number(data.amount).toLocaleString()}.`,
        };
      }
      if (data.reason === 'inactive') {
        return {
          success: false,
          message:
            language === 'rw'
              ? 'Iyi kode yarahagaritswe cyangwa yararangiye.'
              : 'This voucher code is currently paused or expired.',
        };
      }
      if (data.reason === 'already_redeemed') {
        return {
          success: false,
          message:
            language === 'rw'
              ? 'Wamaze gukoresha iyi kode kuri iyi konti.'
              : 'You have already redeemed this voucher code.',
        };
      }
      if (data.reason === 'limit_reached') {
        return {
          success: false,
          message:
            language === 'rw'
              ? "Iyi kode yageze ku mubare ntarengwa w'abantu bagombaga kuyifata."
              : 'This voucher has reached its redemption limit.',
        };
      }
      return {
        success: false,
        message:
          language === 'rw'
            ? 'Iyi kode ntabwo ibaho cyangwa ntabwo yemejwe na sosiyete. Reba neza muri Telegram yacu.'
            : 'Invalid voucher code. Only official company codes can be redeemed.',
      };
    } catch (err) {
      if (hasBackendApi === true && !(err instanceof Error && err.message === 'STATIC_HOST_FALLBACK')) {
        return {
          success: false,
          message: 'Network error verifying code. Please retry.',
        };
      }
      // offline fallback
    }

    const matched = redemptionCodes.find(
      (c) => c.code.toUpperCase() === codeStr.toUpperCase()
    );

    if (!matched) {
      return {
        success: false,
        message:
          language === 'rw'
            ? 'Iyi kode ntabwo ibaho cyangwa ntabwo yemejwe na sosiyete. Reba neza muri Telegram yacu.'
            : 'Invalid voucher code. Only official company codes can be redeemed.',
      };
    }
    if (!matched.isActive) {
      return {
        success: false,
        message:
          language === 'rw'
            ? 'Iyi kode yarahagaritswe cyangwa yararangiye.'
            : 'This voucher code is currently paused or expired.',
      };
    }
    if (currentUser.redeemedCodes && currentUser.redeemedCodes.includes(matched.code)) {
      return {
        success: false,
        message:
          language === 'rw'
            ? 'Wamaze gukoresha iyi kode kuri iyi konti.'
            : 'You have already redeemed this voucher code.',
      };
    }
    if (matched.maxUses && matched.usedCount >= matched.maxUses) {
      return {
        success: false,
        message:
          language === 'rw'
            ? "Iyi kode yageze ku mubare ntarengwa w'abantu bagombaga kuyifata."
            : 'This voucher has reached its redemption limit.',
      };
    }

    const updatedUser: UserAccount = {
      ...currentUser,
      balance: currentUser.balance + matched.amount,
      totalIncome: currentUser.totalIncome + matched.amount,
      redeemedCodes: [...(currentUser.redeemedCodes || []), matched.code],
    };

    setCurrentUser(updatedUser);
    updateSavedAccountSnapshot(updatedUser);
    setAllUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
    setRedemptionCodes((prev) =>
      prev.map((c) => (c.id === matched.id ? { ...c, usedCount: c.usedCount + 1 } : c))
    );

    const newTx: Transaction = {
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userId: currentUser.id,
      type: 'gift_code',
      amount: matched.amount,
      status: 'completed',
      timestamp: new Date().toLocaleString('en-GB'),
      description: `Kode y'Impano (${matched.code})`,
    };
    setTransactions((prev) => [newTx, ...prev]);

    return {
      success: true,
      amount: matched.amount,
      message:
        language === 'rw'
          ? `Byagenze neza! Konti yawe yongereweho RWF ${matched.amount.toLocaleString()} ako kanya.`
          : `Success! Your account has been credited with RWF ${matched.amount.toLocaleString()}.`,
    };
  };

  // Invest in Product
  const handleInvestInProduct = async (product: VIPProduct) => {
    if (!currentUser) return;
    if (pendingOpsRef.current.has('invest')) return;
    if (currentUser.balance < product.price) {
      showNotice(
        language === 'rw'
          ? `Amafaranga ntahagije kuri VIP ${product.vipLevel} (Birakenewe: RWF ${product.price.toLocaleString()}). Banza ubitse!`
          : `Insufficient balance for VIP ${product.vipLevel} (RWF ${product.price.toLocaleString()} required). Please deposit first.`,
        'error',
        4500
      );
      setIsDepositOpen(true);
      return;
    }

    pendingOpsRef.current.add('invest');
    try {
      try {
        const res = await fetch('/api/user/invest', {
          method: 'POST',
          headers: getUserAuthHeaders(),
          body: JSON.stringify({
            userId: currentUser.id,
            productId: product.id,
            language,
          }),
        });
        if (!isJsonResponse(res)) {
          throw new Error('STATIC_HOST_FALLBACK');
        }
        if (res.ok) {
          const data = await res.json();
          if (data.user) {
            setCurrentUser(data.user);
            updateSavedAccountSnapshot(data.user);
            setAllUsers((prev) => prev.map((u) => (u.id === data.user.id ? data.user : u)));
          }
          if (Array.isArray(data.investments)) setActiveInvestments(data.investments);
          if (Array.isArray(data.transactions)) setTransactions(data.transactions);
          if (Array.isArray(data.teamMembers)) setTeamMembers(data.teamMembers);
          showNotice(
            language === 'rw'
              ? `Waguze VIP ${product.vipLevel} neza! Inyungu ya +RWF ${product.dailyIncome.toLocaleString()} izajya ijyaho buri masaha 24 mu buryo bwikora.`
              : `Activated VIP ${product.vipLevel}! +RWF ${product.dailyIncome.toLocaleString()} will credit automatically every 24 hours.`,
            'success',
            5000
          );
          return;
        }
        const errData = await res.json().catch(() => null);
        showNotice(
          errData?.error ||
            (language === 'rw'
              ? `Ntibyakunze gufungura VIP ${product.vipLevel}.`
              : `Could not activate VIP ${product.vipLevel}.`),
          'error',
          4500
        );
        return;
      } catch (err) {
        if (hasBackendApi === true && !(err instanceof Error && err.message === 'STATIC_HOST_FALLBACK')) {
          showNotice(
            language === 'rw'
              ? 'Murandasi yabuze. Ongera ugerageze kugura VIP.'
              : 'Network connection interrupted while activating VIP. Please retry.',
            'error',
            4500
          );
          return;
        }
        // offline / static-host fallback
      }

      const nowBuyMs = Date.now();
      const newInv: InvestmentRecord = {
        id: `inv-${nowBuyMs}-${Math.random().toString(36).slice(2, 6)}`,
        userId: currentUser.id,
        productId: product.id,
        productName: language === 'rw' ? product.nameRw : product.nameEn,
        vipLevel: product.vipLevel,
        amount: product.price,
        amountInvested: product.price,
        dailyIncome: product.dailyIncome,
        cycleDays: product.cycleDays,
        daysRemaining: product.cycleDays,
        totalIncomeEarned: 0,
        datePurchased: new Date(nowBuyMs).toISOString().split('T')[0],
        purchasedAt: nowBuyMs,
        lastClaimAt: nowBuyMs,
        status: 'active',
      };

      const newVip = Math.max(currentUser.vipLevel, product.vipLevel);
      const updatedUser: UserAccount = {
        ...currentUser,
        balance: currentUser.balance - product.price,
        vipLevel: newVip,
      };

      // Offline fallback: also credit L1 (29%), L2 (1%), L3 (1%) referral commissions in allUsers
      const refCodeClean = updatedUser.referredBy?.trim().toUpperCase();
      const validRef =
        refCodeClean && refCodeClean !== 'KFC'
          ? refCodeClean
          : '';
      const l1 = validRef
        ? allUsers.find((u) => u.id !== updatedUser.id && (u.referralCode.toUpperCase() === validRef || u.phone === validRef))
        : undefined;
      const l2 = l1?.referredBy
        ? allUsers.find((u) => u.id !== updatedUser.id && u.id !== l1.id && (u.referralCode.toUpperCase() === l1.referredBy!.trim().toUpperCase() || u.phone === l1.referredBy))
        : undefined;
      const l3 = l2?.referredBy
        ? allUsers.find((u) => u.id !== updatedUser.id && u.id !== l1?.id && u.id !== l2.id && (u.referralCode.toUpperCase() === l2.referredBy!.trim().toUpperCase() || u.phone === l2.referredBy))
        : undefined;

      const bonus1 = l1 ? Math.round(product.price * 0.29) : 0;
      const bonus2 = l2 ? Math.round(product.price * 0.01) : 0;
      const bonus3 = l3 ? Math.round(product.price * 0.01) : 0;

      setCurrentUser(updatedUser);
      updateSavedAccountSnapshot(updatedUser);
      setAllUsers((prev) =>
        prev.map((u) => {
          if (u.id === updatedUser.id) return updatedUser;
          if (l1 && u.id === l1.id && bonus1 > 0) {
            return {
              ...u,
              balance: u.balance + bonus1,
              totalIncome: u.totalIncome + bonus1,
              teamCommission: u.teamCommission + bonus1,
              teamCommissionLevel1: (u.teamCommissionLevel1 || 0) + bonus1,
            };
          }
          if (l2 && u.id === l2.id && bonus2 > 0) {
            return {
              ...u,
              balance: u.balance + bonus2,
              totalIncome: u.totalIncome + bonus2,
              teamCommission: u.teamCommission + bonus2,
              teamCommissionLevel2: (u.teamCommissionLevel2 || 0) + bonus2,
            };
          }
          if (l3 && u.id === l3.id && bonus3 > 0) {
            return {
              ...u,
              balance: u.balance + bonus3,
              totalIncome: u.totalIncome + bonus3,
              teamCommission: u.teamCommission + bonus3,
              teamCommissionLevel3: (u.teamCommissionLevel3 || 0) + bonus3,
            };
          }
          return u;
        })
      );
      setActiveInvestments((prev) => [newInv, ...prev]);

      const nowTs = Date.now();
      const nowStr = new Date().toLocaleString('en-GB');
      const newTx: Transaction = {
        id: `tx-${nowTs}`,
        userId: currentUser.id,
        type: 'product_purchase',
        amount: product.price,
        status: 'completed',
        timestamp: nowStr,
        description: `Gushora muri VIP ${product.vipLevel} (${product.nameRw})`,
      };
      const bonusTxs: Transaction[] = [];
      if (l1 && bonus1 > 0) {
        bonusTxs.push({
          id: `tx-ref1-${nowTs}`,
          userId: l1.id,
          type: 'referral_bonus',
          amount: bonus1,
          status: 'completed',
          timestamp: nowStr,
          description: `Komisiyo ya VIP L1 (29%) · ${product.nameRw}`,
        });
      }
      if (l2 && bonus2 > 0) {
        bonusTxs.push({
          id: `tx-ref2-${nowTs}`,
          userId: l2.id,
          type: 'referral_bonus',
          amount: bonus2,
          status: 'completed',
          timestamp: nowStr,
          description: `Komisiyo ya VIP L2 (1%) · ${product.nameRw}`,
        });
      }
      if (l3 && bonus3 > 0) {
        bonusTxs.push({
          id: `tx-ref3-${nowTs}`,
          userId: l3.id,
          type: 'referral_bonus',
          amount: bonus3,
          status: 'completed',
          timestamp: nowStr,
          description: `Komisiyo ya VIP L3 (1%) · ${product.nameRw}`,
        });
      }
      setTransactions((prev) => [newTx, ...bonusTxs, ...prev]);
      showNotice(
        language === 'rw'
          ? `Waguze VIP ${product.vipLevel} neza! Inyungu ya +RWF ${product.dailyIncome.toLocaleString()} izajya ijyaho buri masaha 24.`
          : `Activated VIP ${product.vipLevel}! +RWF ${product.dailyIncome.toLocaleString()} daily income scheduled.`,
        'success',
        5000
      );
    } finally {
      pendingOpsRef.current.delete('invest');
    }
  };

  // Claim Invite Deposit Milestone Reward
  const handleClaimInviteMilestone = async (
    target: number,
    reward: number
  ): Promise<boolean> => {
    if (!currentUser) return false;
    try {
      const res = await fetch('/api/user/claim-invite-milestone', {
        method: 'POST',
        headers: getUserAuthHeaders(),
        body: JSON.stringify({ userId: currentUser.id, target }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          setCurrentUser(data.user);
          updateSavedAccountSnapshot(data.user);
          setAllUsers((prev) => prev.map((u) => (u.id === data.user.id ? data.user : u)));
        }
        if (Array.isArray(data.transactions)) setTransactions(data.transactions);
        showNotice(
          language === 'rw'
            ? `Wakiriye +${reward.toLocaleString()} Frw y'ubutumire!`
            : `Claimed +${reward.toLocaleString()} Frw invite reward!`,
          'success',
          4000
        );
        return true;
      }
      const errData = await res.json().catch(() => null);
      if (errData?.error) {
        showNotice(errData.error, 'error', 4000);
      }
      return false;
    } catch {
      return false;
    }
  };

  // Admin Actions
  const handleApproveRecharge = async (requestId: string) => {
    const lockKey = `approve-rec-${requestId}`;
    if (pendingOpsRef.current.has(lockKey)) return;
    pendingOpsRef.current.add(lockKey);
    try {
      if (adminToken || (currentUser?.isAdmin && userToken)) {
        try {
          const res = await fetch(`/api/admin/recharges/${requestId}/approve`, {
            method: 'POST',
            headers: getAdminAuthHeaders(false),
          });
          if (isJsonResponse(res)) {
            if (res.ok) {
              await fetchAdminState();
              if (currentUser) void syncCurrentUserFromServer(currentUser.id);
              return;
            }
            const errData = await res.json().catch(() => null);
            showNotice(errData?.error || 'Could not approve deposit on server.', 'error');
            await fetchAdminState();
            return;
          }
        } catch (err) {
          if (hasBackendApi === true) {
            showNotice('Network error approving deposit. Please refresh and retry.', 'error');
            return;
          }
        }
      } else if (hasBackendApi === true) {
        showNotice('Admin session required to approve deposits.', 'error');
        return;
      }

      const req = rechargeRequests.find((r) => r.id === requestId);
      if (!req || req.status !== 'pending') return;
      const reviewedAt = new Date().toLocaleString('en-GB');
      setRechargeRequests((prev) =>
        prev.map((r) =>
          r.id === requestId ? { ...r, status: 'approved', reviewedBy: 'Admin', reviewedAt } : r
        )
      );
      setTransactions((prev) => {
        let updatedOne = false;
        return prev.map((t) => {
          if (
            t.requestId === requestId ||
            (!updatedOne && t.userId === req.userId && t.type === 'deposit' && t.status === 'pending' && t.amount === req.amount)
          ) {
            updatedOne = true;
            return { ...t, status: 'completed', reviewedBy: 'Admin' };
          }
          return t;
        });
      });
      setAllUsers((prev) =>
        prev.map((u) => {
          if (u.id === req.userId || u.phone === req.userPhone) {
            const updated = {
              ...u,
              balance: u.balance + req.amount,
              totalRecharged: u.totalRecharged + req.amount,
            };
            if (currentUser && currentUser.id === u.id) setCurrentUser(updated);
            return updated;
          }
          return u;
        })
      );
    } finally {
      pendingOpsRef.current.delete(lockKey);
    }
  };

  const handleRejectRecharge = async (requestId: string) => {
    const lockKey = `reject-rec-${requestId}`;
    if (pendingOpsRef.current.has(lockKey)) return;
    pendingOpsRef.current.add(lockKey);
    try {
      if (adminToken || (currentUser?.isAdmin && userToken)) {
        try {
          const res = await fetch(`/api/admin/recharges/${requestId}/reject`, {
            method: 'POST',
            headers: getAdminAuthHeaders(false),
          });
          if (isJsonResponse(res)) {
            if (res.ok) {
              await fetchAdminState();
              if (currentUser) void syncCurrentUserFromServer(currentUser.id);
              return;
            }
            const errData = await res.json().catch(() => null);
            showNotice(errData?.error || 'Could not reject deposit on server.', 'error');
            await fetchAdminState();
            return;
          }
        } catch {
          if (hasBackendApi === true) {
            showNotice('Network error rejecting deposit. Please retry.', 'error');
            return;
          }
        }
      } else if (hasBackendApi === true) {
        showNotice('Admin session required.', 'error');
        return;
      }

      const req = rechargeRequests.find((r) => r.id === requestId);
      if (!req || req.status !== 'pending') return;
      const reviewedAt = new Date().toLocaleString('en-GB');
      setRechargeRequests((prev) =>
        prev.map((r) =>
          r.id === requestId ? { ...r, status: 'rejected', reviewedBy: 'Admin', reviewedAt } : r
        )
      );
      setTransactions((prev) => {
        let updatedOne = false;
        return prev.map((t) => {
          if (
            t.requestId === requestId ||
            (!updatedOne && t.userId === req.userId && t.type === 'deposit' && t.status === 'pending' && t.amount === req.amount)
          ) {
            updatedOne = true;
            return { ...t, status: 'rejected', reviewedBy: 'Admin' };
          }
          return t;
        });
      });
    } finally {
      pendingOpsRef.current.delete(lockKey);
    }
  };

  const handleApproveWithdraw = async (requestId: string) => {
    const lockKey = `approve-wth-${requestId}`;
    if (pendingOpsRef.current.has(lockKey)) return;
    pendingOpsRef.current.add(lockKey);
    try {
      if (adminToken || (currentUser?.isAdmin && userToken)) {
        try {
          const res = await fetch(`/api/admin/withdrawals/${requestId}/approve`, {
            method: 'POST',
            headers: getAdminAuthHeaders(false),
          });
          if (isJsonResponse(res)) {
            if (res.ok) {
              await fetchAdminState();
              if (currentUser) void syncCurrentUserFromServer(currentUser.id);
              return;
            }
            const errData = await res.json().catch(() => null);
            showNotice(errData?.error || 'Could not approve withdrawal on server.', 'error');
            await fetchAdminState();
            return;
          }
        } catch {
          if (hasBackendApi === true) {
            showNotice('Network error approving withdrawal. Please retry.', 'error');
            return;
          }
        }
      } else if (hasBackendApi === true) {
        showNotice('Admin session required.', 'error');
        return;
      }

      const wth = withdrawRequests.find((w) => w.id === requestId);
      if (!wth || wth.status !== 'pending') return;
      const reviewedAt = new Date().toLocaleString('en-GB');
      setWithdrawRequests((prev) =>
        prev.map((w) =>
          w.id === requestId ? { ...w, status: 'approved', reviewedBy: 'Admin', reviewedAt } : w
        )
      );
      setTransactions((prev) => {
        let updatedOne = false;
        return prev.map((t) => {
          if (
            t.requestId === requestId ||
            (!updatedOne && t.userId === wth.userId && t.type === 'withdraw' && t.status === 'pending' && t.amount === wth.amount)
          ) {
            updatedOne = true;
            return { ...t, status: 'completed', reviewedBy: 'Admin' };
          }
          return t;
        });
      });
    } finally {
      pendingOpsRef.current.delete(lockKey);
    }
  };

  const handleRejectWithdraw = async (requestId: string) => {
    const lockKey = `reject-wth-${requestId}`;
    if (pendingOpsRef.current.has(lockKey)) return;
    pendingOpsRef.current.add(lockKey);
    try {
      if (adminToken || (currentUser?.isAdmin && userToken)) {
        try {
          const res = await fetch(`/api/admin/withdrawals/${requestId}/reject`, {
            method: 'POST',
            headers: getAdminAuthHeaders(false),
          });
          if (isJsonResponse(res)) {
            if (res.ok) {
              await fetchAdminState();
              if (currentUser) void syncCurrentUserFromServer(currentUser.id);
              return;
            }
            const errData = await res.json().catch(() => null);
            showNotice(errData?.error || 'Could not reject withdrawal on server.', 'error');
            await fetchAdminState();
            return;
          }
        } catch {
          if (hasBackendApi === true) {
            showNotice('Network error rejecting withdrawal. Please retry.', 'error');
            return;
          }
        }
      } else if (hasBackendApi === true) {
        showNotice('Admin session required.', 'error');
        return;
      }

      const wth = withdrawRequests.find((w) => w.id === requestId);
      if (!wth || wth.status !== 'pending') return;
      const reviewedAt = new Date().toLocaleString('en-GB');
      setWithdrawRequests((prev) =>
        prev.map((w) =>
          w.id === requestId ? { ...w, status: 'rejected', reviewedBy: 'Admin', reviewedAt } : w
        )
      );
      setTransactions((prev) => {
        let updatedOne = false;
        return prev.map((t) => {
          if (
            t.requestId === requestId ||
            (!updatedOne && t.userId === wth.userId && t.type === 'withdraw' && t.status === 'pending' && t.amount === wth.amount)
          ) {
            updatedOne = true;
            return { ...t, status: 'rejected', reviewedBy: 'Admin' };
          }
          return t;
        });
      });
      setAllUsers((prev) =>
        prev.map((u) => {
          if (u.id === wth.userId || u.phone === wth.userPhone) {
            const updated = { ...u, balance: u.balance + wth.amount };
            if (currentUser && currentUser.id === u.id) setCurrentUser(updated);
            return updated;
          }
          return u;
        })
      );
    } finally {
      pendingOpsRef.current.delete(lockKey);
    }
  };

  const handleManualCreditUser = async (userId: string, amount: number) => {
    const cleanAmt = Math.round(Number(amount) || 0);
    if (!cleanAmt) return;
    if (adminToken || (currentUser?.isAdmin && userToken)) {
      try {
        const res = await fetch(`/api/admin/users/${userId}/credit`, {
          method: 'POST',
          headers: getAdminAuthHeaders(true),
          body: JSON.stringify({ amount: cleanAmt }),
        });
        if (isJsonResponse(res)) {
          if (res.ok) {
            const data = await res.json().catch(() => null);
            const appliedDelta = Number(data?.delta ?? cleanAmt);
            await fetchAdminState();
            showNotice(
              appliedDelta >= 0
                ? language === 'rw'
                  ? `Wongeyeho RWF ${Math.abs(appliedDelta).toLocaleString()} kuri konti!`
                  : `Credited RWF ${Math.abs(appliedDelta).toLocaleString()} to account!`
                : language === 'rw'
                  ? `Wakuyeho RWF ${Math.abs(appliedDelta).toLocaleString()} kuri konti!`
                  : `Deducted RWF ${Math.abs(appliedDelta).toLocaleString()} from account!`,
              'success'
            );
            return;
          }
          const errData = await res.json().catch(() => null);
          showNotice(errData?.error || 'Could not update user balance on server.', 'error');
          return;
        }
      } catch {
        if (hasBackendApi === true) {
          showNotice('Network error updating balance. Please retry.', 'error');
          return;
        }
      }
    } else if (hasBackendApi === true) {
      showNotice('Admin session required.', 'error');
      return;
    }
    setAllUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          const updated = { ...u, balance: Math.max(0, u.balance + cleanAmt) };
          if (currentUser && currentUser.id === u.id) setCurrentUser(updated);
          return updated;
        }
        return u;
      })
    );
    showNotice(
      cleanAmt >= 0
        ? language === 'rw'
          ? `Wongeyeho RWF ${Math.abs(cleanAmt).toLocaleString()}!`
          : `Credited RWF ${Math.abs(cleanAmt).toLocaleString()}!`
        : language === 'rw'
          ? `Wakuyeho RWF ${Math.abs(cleanAmt).toLocaleString()}!`
          : `Deducted RWF ${Math.abs(cleanAmt).toLocaleString()}!`,
      'success'
    );
  };

  const handleUpdateUserVip = async (userId: string, newVip: number) => {
    if (adminToken || (currentUser?.isAdmin && userToken)) {
      try {
        const res = await fetch(`/api/admin/users/${userId}/vip`, {
          method: 'POST',
          headers: getAdminAuthHeaders(true),
          body: JSON.stringify({ vipLevel: newVip }),
        });
        if (isJsonResponse(res)) {
          if (res.ok) {
            await fetchAdminState();
            return;
          }
          return;
        }
      } catch {
        if (hasBackendApi === true) return;
      }
    } else if (hasBackendApi === true) {
      return;
    }
    setAllUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          const updated = { ...u, vipLevel: newVip };
          if (currentUser && currentUser.id === u.id) setCurrentUser(updated);
          return updated;
        }
        return u;
      })
    );
  };

  const handleToggleUserBan = async (userId: string) => {
    if (adminToken || (currentUser?.isAdmin && userToken)) {
      try {
        const res = await fetch(`/api/admin/users/${userId}/ban`, {
          method: 'POST',
          headers: getAdminAuthHeaders(false),
        });
        if (isJsonResponse(res)) {
          if (res.ok) {
            await fetchAdminState();
            return;
          }
          return;
        }
      } catch {
        if (hasBackendApi === true) return;
      }
    } else if (hasBackendApi === true) {
      return;
    }
    setAllUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, isBanned: !u.isBanned } : u))
    );
  };

  const handleAddRedemptionCode = async (code: RedemptionCode) => {
    if (adminToken || (currentUser?.isAdmin && userToken)) {
      try {
        const res = await fetch('/api/admin/codes', {
          method: 'POST',
          headers: getAdminAuthHeaders(true),
          body: JSON.stringify(code),
        });
        if (isJsonResponse(res)) {
          if (res.ok) {
            await fetchAdminState();
            return;
          }
          return;
        }
      } catch {
        if (hasBackendApi === true) return;
      }
    } else if (hasBackendApi === true) {
      return;
    }
    setRedemptionCodes((prev) => [code, ...prev]);
  };

  const handleToggleRedemptionCode = async (codeId: string) => {
    if (adminToken || (currentUser?.isAdmin && userToken)) {
      try {
        const res = await fetch(`/api/admin/codes/${codeId}/toggle`, {
          method: 'PATCH',
          headers: getAdminAuthHeaders(false),
        });
        if (isJsonResponse(res)) {
          if (res.ok) {
            await fetchAdminState();
            return;
          }
          return;
        }
      } catch {
        if (hasBackendApi === true) return;
      }
    } else if (hasBackendApi === true) {
      return;
    }
    setRedemptionCodes((prev) =>
      prev.map((c) => (c.id === codeId ? { ...c, isActive: !c.isActive } : c))
    );
  };

  const handleDeleteRedemptionCode = async (codeId: string) => {
    if (adminToken || (currentUser?.isAdmin && userToken)) {
      try {
        const res = await fetch(`/api/admin/codes/${codeId}`, {
          method: 'DELETE',
          headers: getAdminAuthHeaders(false),
        });
        if (isJsonResponse(res)) {
          if (res.ok) {
            await fetchAdminState();
            return;
          }
          return;
        }
      } catch {
        if (hasBackendApi === true) return;
      }
    } else if (hasBackendApi === true) {
      return;
    }
    setRedemptionCodes((prev) => prev.filter((c) => c.id !== codeId));
  };

  const handleUpdateSettings = async (
    newSettings: Partial<AdminSettings> & {
      intouchPartnerPassword?: string;
      paypackClientSecret?: string;
      paypackWebhookSecret?: string;
    }
  ) => {
    if (adminToken || (currentUser?.isAdmin && userToken)) {
      try {
        const res = await fetch('/api/admin/settings', {
          method: 'PATCH',
          headers: getAdminAuthHeaders(true),
          body: JSON.stringify(newSettings),
        });
        if (isJsonResponse(res)) {
          if (res.ok) {
            await fetchAdminState();
            return;
          }
          const errData = await res.json().catch(() => null);
          throw new Error(errData?.error || 'Could not update settings on server.');
        }
      } catch (err) {
        if (hasBackendApi === true) throw err;
      }
    } else if (hasBackendApi === true) {
      return;
    }
    const {
      intouchPartnerPassword: _omit,
      paypackClientSecret: _omitPaySec,
      paypackWebhookSecret: _omitPayWh,
      ...safeLocal
    } = newSettings;
    setAdminSettings((prev) => ({ ...prev, ...safeLocal }));
  };

  const handlePayWithdrawViaIntouch = async (
    requestId: string,
    provider?: 'intouch' | 'paypack'
  ): Promise<{ ok?: boolean; outcome?: string; message?: string; error?: string }> => {
    try {
      const res = await fetch(`/api/admin/withdrawals/${encodeURIComponent(requestId)}/intouch-pay`, {
        method: 'POST',
        headers: getAdminAuthHeaders(true),
        body: JSON.stringify(provider ? { provider } : {}),
      });
      const data = await res.json().catch(() => ({}));
      await fetchAdminState();
      if (currentUser) void syncCurrentUserFromServer(currentUser.id);
      return res.ok ? { ok: true, ...data } : { ok: false, error: data?.error || 'Disbursement failed' };
    } catch {
      return { ok: false, error: 'Network error communicating with server.' };
    }
  };

  const handleTestIntouch = async (
    provider?: 'intouch' | 'paypack'
  ): Promise<{ ok: boolean; message?: string; error?: string }> => {
    try {
      const res = await fetch('/api/admin/intouch/test', {
        method: 'POST',
        headers: getAdminAuthHeaders(true),
        body: JSON.stringify(provider ? { provider } : {}),
      });
      const data = await res.json().catch(() => ({}));
      await fetchAdminState();
      return {
        ok: Boolean(res.ok && data?.ok),
        message: data?.message,
        error: data?.error,
      };
    } catch {
      return { ok: false, error: 'Network error testing payment gateway.' };
    }
  };

  const handleSyncIntouch = async (): Promise<{ checked?: number; approved?: number; rejected?: number }> => {
    const res = await fetch('/api/admin/intouch/sync', {
      method: 'POST',
      headers: getAdminAuthHeaders(false),
    });
    const data = await res.json().catch(() => ({}));
    await fetchAdminState();
    return {
      checked: data?.checked || 0,
      approved: data?.approved || 0,
      rejected: data?.rejected || 0,
    };
  };

  const handleRunAutoProfits = async (): Promise<{ paidUsers?: number; totalPayouts?: number }> => {
    const res = await fetch('/api/admin/automation/run-profits', {
      method: 'POST',
      headers: getAdminAuthHeaders(false),
    });
    const data = await res.json().catch(() => ({}));
    await fetchAdminState();
    return {
      paidUsers: data?.paidUsers || 0,
      totalPayouts: data?.totalPayouts || 0,
    };
  };

  const handleClearGatewayLogs = async () => {
    await fetch('/api/admin/gateway-logs/clear', {
      method: 'POST',
      headers: getAdminAuthHeaders(false),
    }).catch(() => null);
    setGatewayLogs([]);
    await fetchAdminState();
  };

  const handleUpdateProductDailyIncome = async (productId: string, newDaily: number) => {
    if (adminToken || (currentUser?.isAdmin && userToken)) {
      try {
        const res = await fetch(`/api/admin/products/${productId}`, {
          method: 'PATCH',
          headers: getAdminAuthHeaders(true),
          body: JSON.stringify({ dailyIncome: newDaily }),
        });
        if (isJsonResponse(res)) {
          if (res.ok) {
            await fetchAdminState();
            return;
          }
          return;
        }
      } catch {
        if (hasBackendApi === true) return;
      }
    } else if (hasBackendApi === true) {
      return;
    }
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? {
              ...p,
              dailyIncome: newDaily,
              totalIncome: newDaily * p.cycleDays,
            }
          : p
      )
    );
  };

  const handleClearAllRecords = async () => {
    if (adminToken || (currentUser?.isAdmin && userToken)) {
      try {
        await fetch('/api/admin/clear-records', {
          method: 'POST',
          headers: getAdminAuthHeaders(false),
        });
      } catch {
        // continue local cleanup
      }
    }
    setRechargeRequests([]);
    setWithdrawRequests([]);
    setTransactions([]);
    setLiveActivity([]);
  };

  const handleResetAllAccounts = async () => {
    if (adminToken || (currentUser?.isAdmin && userToken)) {
      try {
        const res = await fetch('/api/admin/reset-users', {
          method: 'POST',
          headers: getAdminAuthHeaders(false),
        });
        if (res.ok) {
          const data = await res.json();
          const cleanUsers = Array.isArray(data.allUsers) ? data.allUsers : [ADMIN_USER];
          setAllUsers(cleanUsers);
          if (currentUser?.isAdmin && cleanUsers[0]) {
            setCurrentUser(cleanUsers[0]);
          }
          setRechargeRequests([]);
          setWithdrawRequests([]);
          setActiveInvestments([]);
          setTransactions([]);
          setTeamMembers([]);
          setLiveActivity([]);
          setRedemptionCodes((prev) => prev.map((c) => ({ ...c, usedCount: 0 })));
          purgeSavedAccountsOlderThan(Number(data.resetAt || Date.now()));
          return;
        }
      } catch {
        // fallback below
      }
    }
    setAllUsers([ADMIN_USER]);
    if (currentUser?.isAdmin) setCurrentUser(ADMIN_USER);
    setRechargeRequests([]);
    setWithdrawRequests([]);
    setActiveInvestments([]);
    setTransactions([]);
    setTeamMembers([]);
    setLiveActivity([]);
    setRedemptionCodes((prev) => prev.map((c) => ({ ...c, usedCount: 0 })));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setUserToken('');
    setAdminToken('');
    setTeamMembers([]);
    setIsAdminOpen(false);
    setIsNoticeOpen(false);
    setIsWelcomeBonusOpen(false);
    try {
      sessionStorage.removeItem('kfc_entry_notice_seen');
    } catch {
      // ignore
    }
  };

  // If not logged in, render AuthView
  if (!currentUser) {
    return (
      <>
        <AuthView
          onLoginSuccess={(user, meta) => {
            setCurrentUser(user);
            setAllUsers((prev) => {
              const has = prev.some((u) => u.id === user.id || u.phone === user.phone);
              const next = has
                ? prev.map((u) => (u.id === user.id || u.phone === user.phone ? { ...u, ...user } : u))
                : [user, ...prev];
              try {
                localStorage.setItem('tv_all_users', JSON.stringify(next));
              } catch {
                // ignore
              }
              return next;
            });
            if (meta?.userToken) setUserToken(meta.userToken);
            if (Array.isArray(meta?.investments)) setActiveInvestments(meta.investments);
            if (Array.isArray(meta?.transactions)) setTransactions(meta.transactions);
            if (Array.isArray(meta?.recharges) && !meta?.adminToken) setRechargeRequests(meta.recharges);
            if (Array.isArray(meta?.withdrawals) && !meta?.adminToken) setWithdrawRequests(meta.withdrawals);
            if (Array.isArray(meta?.teamMembers)) setTeamMembers(meta.teamMembers);
            else setTeamMembers([]);
            if (meta?.adminToken) {
              setAdminToken(meta.adminToken);
              void fetchAdminState(meta.adminToken);
            }
            if (user.isAdmin || user.phone === '0798751223') {
              setIsAdminOpen(true);
            }
          }}
          onRegisterSuccess={(user, meta) => {
            setCurrentUser(user);
            if (meta?.userToken) setUserToken(meta.userToken);
            if (Array.isArray(meta?.investments)) setActiveInvestments(meta.investments);
            if (Array.isArray(meta?.transactions)) setTransactions(meta.transactions);
            setTeamMembers(Array.isArray(meta?.teamMembers) ? meta.teamMembers : []);
            setAllUsers((prev) => {
              const cleanPrev = prev.filter((u) => u.phone !== user.phone);
              const updatedList = user.referredBy
                ? cleanPrev.map((u) =>
                    u.referralCode.toUpperCase() === user.referredBy?.toUpperCase() ||
                    u.phone === user.referredBy
                      ? { ...u, teamCountLevel1: (u.teamCountLevel1 || 0) + 1 }
                      : u
                  )
                : cleanPrev;
              const updated = [user, ...updatedList];
              localStorage.setItem('tv_all_users', JSON.stringify(updated));
              return updated;
            });
            showNotice('Welcome to KFC! RWF 1,750 + 2 Lucky Wheel spins credited.', 'success');
          }}
          language={language}
          onToggleLanguage={handleToggleLanguage}
          onOpenAbout={() => setIsAboutOpen(true)}
          adminSettings={adminSettings}
          allUsers={allUsers}
          initialInviteCode={initialInviteCode}
          hasExplicitInvite={hasExplicitInvite}
          initialPhone={initialPhone}
        />
        <Suspense fallback={null}>
          {isAboutOpen && (
            <AboutModal
              isOpen={isAboutOpen}
              onClose={() => setIsAboutOpen(false)}
              adminSettings={adminSettings}
              language={language}
            />
          )}
        </Suspense>
      </>
    );
  }

  // If Admin view is open
  if (isAdminOpen && (currentUser.isAdmin || currentUser.phone === '0798751223')) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#faf7f5]" />}>
        <AdminPanel
          adminUser={currentUser}
          adminToken={adminToken}
          userToken={userToken}
          allUsers={allUsers}
          investments={activeInvestments}
          transactions={transactions}
          rechargeRequests={rechargeRequests}
          withdrawRequests={withdrawRequests}
          products={products}
          adminSettings={adminSettings}
          redemptionCodes={redemptionCodes}
          gatewayLogs={gatewayLogs}
          automationStats={automationStats}
          onAddRedemptionCode={handleAddRedemptionCode}
          onToggleRedemptionCode={handleToggleRedemptionCode}
          onDeleteRedemptionCode={handleDeleteRedemptionCode}
          onApproveRecharge={handleApproveRecharge}
          onRejectRecharge={handleRejectRecharge}
          onApproveWithdraw={handleApproveWithdraw}
          onRejectWithdraw={handleRejectWithdraw}
          onPayWithdrawViaIntouch={handlePayWithdrawViaIntouch}
          onManualCreditUser={handleManualCreditUser}
          onUpdateUserVip={handleUpdateUserVip}
          onToggleUserBan={handleToggleUserBan}
          onUpdateSettings={handleUpdateSettings}
          onTestIntouch={handleTestIntouch}
          onSyncIntouch={handleSyncIntouch}
          onRunAutoProfits={handleRunAutoProfits}
          onClearGatewayLogs={handleClearGatewayLogs}
          onUpdateProductDailyIncome={handleUpdateProductDailyIncome}
          onRefreshAdmin={async () => {
            await fetchAdminState();
          }}
          onImportBackupState={handleImportBackupState}
          onClearAllRecords={handleClearAllRecords}
          onResetAllAccounts={handleResetAllAccounts}
          onExitAdmin={() => setIsAdminOpen(false)}
          onLogout={handleLogout}
          language={language}
        />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf7f5] text-[#141414] flex flex-col font-sans font-bold selection:bg-[#E4002B] selection:text-white">
      {liveNotice && (
        <div
          className={`fixed top-14 left-1/2 -translate-x-1/2 z-50 border border-white/30 text-white text-base font-black px-5 py-3.5 rounded-full shadow-2xl flex items-center gap-2.5 max-w-[92vw] animate-in fade-in ${
            liveNoticeTone === 'error'
              ? 'bg-gradient-to-r from-rose-700 to-rose-800'
              : 'bg-gradient-to-r from-[#E4002B] to-[#B91C1C]'
          }`}
        >
          {liveNoticeTone === 'error' ? (
            <AlertCircle className="w-5 h-5 text-white shrink-0" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-white shrink-0" />
          )}
          <span className="truncate">{liveNotice}</span>
        </div>
      )}

      {/* Main View Area */}
      {(() => {
        const userInvestments = activeInvestments.filter((inv) => inv.userId === currentUser.id);
        const userTransactions = transactions.filter((tx) => tx.userId === currentUser.id);

        return (
          <main className="flex-1 max-w-md md:max-w-4xl mx-auto w-full bg-[#faf7f5] min-h-screen shadow-sm border-x border-[#f3dcdc]">
            {currentTab === 'home' && (
              <HomeView
                user={currentUser}
                products={products}
                activeInvestments={userInvestments}
                broadcastMessage={adminSettings.broadcastMessage}
                telegramGroup={adminSettings.telegramGroup || 'https://t.me/kfc_group_chat'}
                onInvest={handleInvestInProduct}
                onOpenDeposit={() => setIsDepositOpen(true)}
                onOpenWithdraw={() => setIsWithdrawOpen(true)}
                onOpenLuckyWheel={() => setIsLuckyWheelOpen(true)}
                onOpenGiftCode={() => setIsGiftCodeOpen(true)}
                onOpenNotice={() => setIsNoticeOpen(true)}
                onNavigateToProducts={() => setCurrentTab('products')}
                onNavigateToTasks={() => setCurrentTab('tasks')}
                onOpenRecords={() => {
                  setProfileRecordsSignal((n) => n + 1);
                  setCurrentTab('profile');
                }}
                onDailyCheckIn={handleDailyCheckIn}
                onOpenCheckIn={() => setIsCheckInOpen(true)}
                onOpenAbout={() => setIsAboutOpen(true)}
                onOpenSupport={() => setIsSupportOpen(true)}
                onOpenLiveChat={() => setIsLiveChatOpen(true)}
                onOpenFaq={() => setIsFaqOpen(true)}
                onToggleLanguage={handleToggleLanguage}
                onOpenAdmin={() => setIsAdminOpen(true)}
                onOpenDownloadApp={() => setIsDownloadAppOpen(true)}
                onNavigate={(tab) => setCurrentTab(tab)}
                onLogout={handleLogout}
                language={language}
              />
            )}

            <Suspense fallback={<div className="min-h-screen bg-[#faf7f5]" />}>
              {currentTab === 'products' && (
                <ProductsView
                  user={currentUser}
                  products={products}
                  activeInvestments={userInvestments}
                  onInvest={handleInvestInProduct}
                  onOpenDeposit={() => setIsDepositOpen(true)}
                  onOpenWithdraw={() => setIsWithdrawOpen(true)}
                  onOpenAbout={() => setIsAboutOpen(true)}
                  onOpenSupport={() => setIsSupportOpen(true)}
                  onToggleLanguage={handleToggleLanguage}
                  onNavigate={(tab) => setCurrentTab(tab)}
                  onOpenAdmin={() => setIsAdminOpen(true)}
                  onOpenDownloadApp={() => setIsDownloadAppOpen(true)}
                  onLogout={handleLogout}
                  language={language}
                />
              )}

              {currentTab === 'games' && (
                <GameRoomView
                  user={currentUser}
                  transactions={userTransactions}
                  adminSettings={adminSettings}
                  hasOwnedProduct={userInvestments.length > 0 || currentUser.vipLevel > 0}
                  onPlayGame={handlePlayGame}
                  onStartPlane={handleStartPlane}
                  onTickPlane={handleTickPlane}
                  onCashoutPlane={handleCashoutPlane}
                  onOpenDeposit={() => setIsDepositOpen(true)}
                  onOpenWithdraw={() => setIsWithdrawOpen(true)}
                  onOpenLuckyWheel={() => setIsLuckyWheelOpen(true)}
                  onOpenAbout={() => setIsAboutOpen(true)}
                  onOpenSupport={() => setIsSupportOpen(true)}
                  onToggleLanguage={handleToggleLanguage}
                  onNavigate={(tab) => setCurrentTab(tab)}
                  onOpenAdmin={() => setIsAdminOpen(true)}
                  onOpenDownloadApp={() => setIsDownloadAppOpen(true)}
                  onLogout={handleLogout}
                  language={language}
                />
              )}

              {currentTab === 'tasks' && (
                <TasksView
                  user={currentUser}
                  activeInvestments={userInvestments}
                  teamMembers={teamMembers}
                  onClaimInviteMilestone={handleClaimInviteMilestone}
                  onNavigateToProducts={() => setCurrentTab('products')}
                  onBack={() => setCurrentTab('home')}
                  onOpenDeposit={() => setIsDepositOpen(true)}
                  onOpenWithdraw={() => setIsWithdrawOpen(true)}
                  onOpenAbout={() => setIsAboutOpen(true)}
                  onOpenSupport={() => setIsSupportOpen(true)}
                  onToggleLanguage={handleToggleLanguage}
                  onNavigate={(tab) => setCurrentTab(tab)}
                  onOpenAdmin={() => setIsAdminOpen(true)}
                  onOpenDownloadApp={() => setIsDownloadAppOpen(true)}
                  onLogout={handleLogout}
                  language={language}
                />
              )}

              {currentTab === 'billing' && (
                <BillingView
                  user={currentUser}
                  transactions={userTransactions}
                  rechargeRequests={rechargeRequests.filter(
                    (r) => r.userId === currentUser.id || r.userPhone === currentUser.phone
                  )}
                  withdrawRequests={withdrawRequests.filter(
                    (w) => w.userId === currentUser.id || w.userPhone === currentUser.phone
                  )}
                  onOpenDeposit={() => setIsDepositOpen(true)}
                  onOpenWithdraw={() => setIsWithdrawOpen(true)}
                  onOpenAbout={() => setIsAboutOpen(true)}
                  onOpenSupport={() => setIsSupportOpen(true)}
                  onToggleLanguage={handleToggleLanguage}
                  onNavigate={(tab) => setCurrentTab(tab)}
                  onOpenAdmin={() => setIsAdminOpen(true)}
                  onOpenDownloadApp={() => setIsDownloadAppOpen(true)}
                  onLogout={handleLogout}
                  language={language}
                />
              )}

              {currentTab === 'team' && (
                <TeamView
                  user={currentUser}
                  teamMembers={teamMembers}
                  onOpenDeposit={() => setIsDepositOpen(true)}
                  onOpenWithdraw={() => setIsWithdrawOpen(true)}
                  onOpenAbout={() => setIsAboutOpen(true)}
                  onOpenSupport={() => setIsSupportOpen(true)}
                  onToggleLanguage={handleToggleLanguage}
                  onNavigate={(tab) => setCurrentTab(tab)}
                  onOpenAdmin={() => setIsAdminOpen(true)}
                  onOpenDownloadApp={() => setIsDownloadAppOpen(true)}
                  onLogout={handleLogout}
                  language={language}
                />
              )}

              {currentTab === 'profile' && (
                <ProfileView
                  user={currentUser}
                  userToken={userToken}
                  activeProductsCount={
                    userInvestments.filter((inv) => inv.status === 'active').length
                  }
                  telegramGroup={adminSettings.telegramGroup}
                  telegramChannel={adminSettings.telegramChannel}
                  whatsappSupport={adminSettings.whatsappSupport}
                  transactions={userTransactions}
                  rechargeRequests={rechargeRequests.filter(
                    (r) => r.userId === currentUser.id || r.userPhone === currentUser.phone
                  )}
                  withdrawRequests={withdrawRequests.filter(
                    (w) => w.userId === currentUser.id || w.userPhone === currentUser.phone
                  )}
                  onOpenDeposit={() => setIsDepositOpen(true)}
                  onOpenWithdraw={() => setIsWithdrawOpen(true)}
                  onOpenLuckyWheel={() => setIsLuckyWheelOpen(true)}
                  onOpenCheckIn={() => setIsCheckInOpen(true)}
                  onOpenSupport={() => setIsSupportOpen(true)}
                  onOpenLiveChat={() => setIsLiveChatOpen(true)}
                  onOpenAdmin={() => setIsAdminOpen(true)}
                  onOpenAbout={() => setIsAboutOpen(true)}
                  onOpenFaq={() => setIsFaqOpen(true)}
                  onOpenGiftCode={() => setIsGiftCodeOpen(true)}
                  onToggleLanguage={handleToggleLanguage}
                  onNavigateToProducts={() => setCurrentTab('products')}
                  onNavigateToTasks={() => setCurrentTab('tasks')}
                  onNavigate={(tab) => setCurrentTab(tab)}
                  onDailyCheckIn={handleDailyCheckIn}
                  onSavePayoutAccount={handleSavePayoutAccount}
                  onLogout={handleLogout}
                  openRecordsSignal={profileRecordsSignal}
                  language={language}
                />
              )}
            </Suspense>
          </main>
        );
      })()}

      {/* Bottom Sticky Navigation */}
      <Navigation
        currentTab={currentTab}
        onChangeTab={(t) => setCurrentTab(t)}
        onShareInvite={() => {
          setCurrentTab('team');
          try {
            const code = (currentUser.referralCode || 'KFC').trim().toUpperCase();
            const shareUrl = `${window.location.origin}/?ref=${encodeURIComponent(code)}`;
            if (navigator.clipboard?.writeText) {
              void navigator.clipboard.writeText(shareUrl);
            }
            setLiveNotice('Invite link copied! Share to earn 29% / 1% / 1% rewards.');
            setTimeout(() => setLiveNotice(null), 3500);
          } catch {
            // ignore clipboard failure
          }
        }}
        language={language}
      />

      {/* Lazy Modals (loaded only when opened) */}
      <Suspense fallback={null}>
        {isAboutOpen && (
          <AboutModal
            isOpen={isAboutOpen}
            onClose={() => setIsAboutOpen(false)}
            adminSettings={adminSettings}
            language={language}
          />
        )}

        {isDepositOpen && (
          <DepositModal
            isOpen={isDepositOpen}
            onClose={() => setIsDepositOpen(false)}
            onSubmitRecharge={handleSubmitRecharge}
            onInitiateIntouchRecharge={handleInitiateIntouchRecharge}
            onCheckIntouchStatus={handleCheckIntouchStatus}
            onRefreshStatus={() => syncCurrentUserFromServer(currentUser.id)}
            adminSettings={adminSettings}
            language={language}
            userBalance={currentUser.balance}
            userPhone={currentUser.phone}
            defaultSenderName={currentUser.payoutName || ''}
            rechargeRequests={rechargeRequests.filter(
              (r) => r.userId === currentUser.id || r.userPhone === currentUser.phone
            )}
          />
        )}

        {isWithdrawOpen && (
          <WithdrawModal
            isOpen={isWithdrawOpen}
            onClose={() => setIsWithdrawOpen(false)}
            onSubmitWithdraw={handleSubmitWithdraw}
            onSavePayoutAccount={handleSavePayoutAccount}
            onOpenRecords={() => {
              setIsWithdrawOpen(false);
              setProfileRecordsSignal((n) => n + 1);
              setCurrentTab('profile');
            }}
            hasOwnedDevice={
              activeInvestments.some((inv) => inv.userId === currentUser.id) ||
              currentUser.vipLevel > 0
            }
            user={currentUser}
            adminSettings={adminSettings}
            withdrawRequests={withdrawRequests.filter(
              (w) => w.userId === currentUser.id || w.userPhone === currentUser.phone
            )}
            language={language}
          />
        )}

        {isCheckInOpen && (
          <CheckInModal
            isOpen={isCheckInOpen}
            onClose={() => setIsCheckInOpen(false)}
            user={currentUser}
            onDailyCheckIn={handleDailyCheckIn}
            language={language}
          />
        )}

        {isLuckyWheelOpen && (
          <LuckyWheelModal
            isOpen={isLuckyWheelOpen}
            onClose={() => setIsLuckyWheelOpen(false)}
            user={currentUser}
            hasPurchasedProduct={
              activeInvestments.some((inv) => inv.userId === currentUser.id) ||
              currentUser.vipLevel > 0 ||
              currentUser.totalRecharged >= 1000
            }
            onSpinWin={handleSpinWin}
            language={language}
            onGoToProducts={() => setCurrentTab('products')}
            onGoToTeam={() => setCurrentTab('team')}
          />
        )}

        {isGiftCodeOpen && (
          <RedemptionCodeModal
            isOpen={isGiftCodeOpen}
            onClose={() => setIsGiftCodeOpen(false)}
            onRedeem={handleRedeemGiftCode}
            language={language}
          />
        )}

        {isWelcomeBonusOpen && (
          <WelcomeBonusModal
            isOpen={isWelcomeBonusOpen}
            onClaim={() => {
              void handleClaimWelcomeBonus();
              setIsNoticeOpen(true);
            }}
            onClose={() => {
              setIsWelcomeBonusOpen(false);
              setIsNoticeOpen(true);
            }}
            language={language}
          />
        )}

        {isNoticeOpen && (
          <NoticeAnnouncementModal
            isOpen={isNoticeOpen}
            onClose={() => setIsNoticeOpen(false)}
            message={adminSettings.broadcastMessage}
            channelUrl={adminSettings.telegramChannel || 'https://t.me/kfc_channel'}
            groupUrl={adminSettings.telegramGroup || 'https://t.me/kfc_group_chat'}
            adminSettings={adminSettings}
            user={currentUser}
            onOpenLuckyWheel={() => setIsLuckyWheelOpen(true)}
            onOpenSupport={() => setIsSupportOpen(true)}
            onClaimWelcomeBonus={() => void handleClaimWelcomeBonus()}
            language={language}
          />
        )}

        {isSupportOpen && (
          <SupportModal
            isOpen={isSupportOpen}
            onClose={() => setIsSupportOpen(false)}
            adminSettings={adminSettings}
            language={language}
            onOpenLiveChat={() => setIsLiveChatOpen(true)}
          />
        )}

        {isLiveChatOpen && (
          <LiveChatModal
            isOpen={isLiveChatOpen}
            onClose={() => setIsLiveChatOpen(false)}
            language={language}
            adminSettings={adminSettings}
            userPhone={currentUser.phone}
          />
        )}

        {isFaqOpen && (
          <FaqModal
            isOpen={isFaqOpen}
            onClose={() => setIsFaqOpen(false)}
            adminSettings={adminSettings}
            products={products}
            language={language}
            onOpenDeposit={() => setIsDepositOpen(true)}
            onNavigateToProducts={() => setCurrentTab('products')}
            onOpenSupport={() => setIsSupportOpen(true)}
          />
        )}

        {isDownloadAppOpen && (
          <DownloadAppModal
            isOpen={isDownloadAppOpen}
            onClose={() => setIsDownloadAppOpen(false)}
          />
        )}
      </Suspense>
    </div>
  );
}
export default App;
