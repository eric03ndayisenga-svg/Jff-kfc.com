import React, { useState, useRef, useMemo } from 'react';
import {
  Sparkles,
  RotateCw,
  Volume2,
  VolumeX,
  Wallet,
  Gift,
  Trophy,
  RefreshCw,
  Plane,
  Dices,
  Coins,
  Flame,
  CircleDot,
  HelpCircle,
  X,
  Gem,
  Bomb,
  Crown,
  Spade,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  UserAccount,
  Transaction,
  AdminSettings,
  Language,
} from '../types';
import {
  kfcBrandLogo,
  kfcPlayAkadegeJet,
  kfcPlayCardsTable,
  kfcPlayLuckyWheel,
  kfcPlayGoldenBucket,
  kfcPlayDiceCoin,
  kfcPlayMinesPlinko,
  kfcPlayCoinEmblem,
  kfcPlayPlinkoEmblem,
} from '../assets/images';
import { MemberTopBar } from './MemberTopBar';
import { TabType } from './Navigation';

export type MiniGameType =
  | 'plane'
  | 'cards'
  | 'wheel'
  | 'buckets'
  | 'dice'
  | 'coin'
  | 'mines'
  | 'plinko';

export interface GamePlayOutcome {
  gameType: MiniGameType;
  stake: number;
  multiplier: number;
  payout: number;
  netDelta: number;
  pick: number;
  slots: number[];
  wheelSectorIndex: number;
  diceValue?: number;
  coinSide?: number;
  plinkoSlotIndex?: number;
}

export interface PlaneRoundStart {
  roundId: string;
  startedAtMs: number;
}

export interface PlaneTickResult {
  status: 'flying' | 'crashed';
  liveMult: number;
  crashPoint?: number;
}

export interface PlaneCashoutResult {
  status: 'cashed_out' | 'crashed';
  crashed: boolean;
  cashoutMult: number;
  crashPoint: number;
  payout: number;
  netDelta: number;
}

interface GameRoomViewProps {
  user: UserAccount;
  transactions: Transaction[];
  adminSettings: AdminSettings;
  hasOwnedProduct?: boolean;
  onPlayGame: (
    gameType: MiniGameType,
    stake: number,
    pick: number
  ) => Promise<GamePlayOutcome>;
  onStartPlane?: (stake: number) => Promise<PlaneRoundStart>;
  onTickPlane?: (roundId: string) => Promise<PlaneTickResult>;
  onCashoutPlane?: (roundId: string) => Promise<PlaneCashoutResult>;
  onOpenDeposit: () => void;
  onOpenWithdraw: () => void;
  onOpenLuckyWheel?: () => void;
  onOpenAbout: () => void;
  onOpenSupport: () => void;
  onToggleLanguage?: () => void;
  onNavigate?: (tab: TabType) => void;
  onOpenAdmin?: () => void;
  onOpenDownloadApp?: () => void;
  onLogout?: () => void;
  language: Language;
}

const WHEEL_SLICES: { label: string; mult: number }[] = [
  { label: '0x', mult: 0 },
  { label: '0.5x', mult: 0.5 },
  { label: '0x', mult: 0 },
  { label: '1.2x', mult: 1.2 },
  { label: '0x', mult: 0 },
  { label: '2x', mult: 2 },
  { label: '0.5x', mult: 0.5 },
  { label: '5x', mult: 5 },
];

const PLINKO_SLOTS = [5, 1.5, 0.5, 0, 1.2, 2];

const KfcBucketSvg: React.FC<{ open: boolean; active: boolean }> = ({ open, active }) => (
  <svg
    viewBox="0 0 80 86"
    aria-hidden="true"
    className={`w-16 h-18 mx-auto transition-transform duration-200 ${
      open ? '-translate-y-2' : active ? 'scale-105' : ''
    }`}
  >
    <ellipse cx="40" cy="18" rx="28" ry="6.5" fill="#FDE68A" stroke="#141414" strokeWidth="2" />
    <path
      d="M14 20 L21 76 C21.5 80 58.5 80 59 76 L66 20 Z"
      fill="#E4002B"
      stroke="#F59E0B"
      strokeWidth="2"
    />
    <path d="M25 22 L28.5 78 L34 78 L31.5 22 Z" fill="#ffffff" />
    <path d="M48.5 22 L46 78 L51.5 78 L55 22 Z" fill="#ffffff" />
    <rect x="30" y="36" width="20" height="16" rx="4" fill="#141414" stroke="#FDE68A" strokeWidth="1.2" />
    <text
      x="40"
      y="47"
      textAnchor="middle"
      fill="#FDE68A"
      fontSize="7.5"
      fontWeight="900"
      fontFamily="sans-serif"
    >
      KFC
    </text>
  </svg>
);

const DiceFaceSvg: React.FC<{ value: number; rolling: boolean }> = ({ value, rolling }) => {
  const pipsMap: Record<number, [number, number][]> = {
    1: [[50, 50]],
    2: [
      [28, 28],
      [72, 72],
    ],
    3: [
      [28, 28],
      [50, 50],
      [72, 72],
    ],
    4: [
      [28, 28],
      [72, 28],
      [28, 72],
      [72, 72],
    ],
    5: [
      [28, 28],
      [72, 28],
      [50, 50],
      [28, 72],
      [72, 72],
    ],
    6: [
      [28, 25],
      [72, 25],
      [28, 50],
      [72, 50],
      [28, 75],
      [72, 75],
    ],
  };
  const pips = pipsMap[value] || pipsMap[1];
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={`w-24 h-24 mx-auto drop-shadow-lg transition-transform duration-300 ${
        rolling ? 'animate-spin scale-110' : ''
      }`}
    >
      <rect
        x="6"
        y="6"
        width="88"
        height="88"
        rx="20"
        fill="#18181b"
        stroke="#F59E0B"
        strokeWidth="4"
      />
      {pips.map(([cx, cy], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r="8.5"
          fill={value === 6 || value === 1 ? '#E4002B' : '#FDE68A'}
        />
      ))}
    </svg>
  );
};

export const GameRoomView: React.FC<GameRoomViewProps> = ({
  user,
  transactions,
  adminSettings,
  hasOwnedProduct,
  onPlayGame,
  onStartPlane,
  onTickPlane,
  onCashoutPlane,
  onOpenDeposit,
  onOpenWithdraw,
  onOpenLuckyWheel,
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
  const ownsVipProduct =
    typeof hasOwnedProduct === 'boolean' ? hasOwnedProduct : user.vipLevel > 0;
  const minStake = Math.max(10, adminSettings.gameMinStake || 10);
  const maxStake = Math.max(minStake, adminSettings.gameMaxStake || 20000);
  const roomEnabled = adminSettings.gameRoomEnabled !== false;

  const stakeOptions = useMemo(() => {
    const base = [10, 50, 100, 500, 1000, 5000].filter(
      (amt) => amt >= minStake && amt <= maxStake
    );
    if (base.length === 0) return [minStake];
    return base.slice(0, 5);
  }, [minStake, maxStake]);

  const gameCatalog = useMemo(
    () =>
      [
        {
          id: 'plane' as MiniGameType,
          label: isRw ? 'Akadege' : 'Akadege Jet',
          headline: isRw ? 'Akadege (KFC Jet)' : 'Akadege Crash Jet',
          sub: isRw ? 'Fata amafaranga mbere y’uko gahanuka' : 'Live crash multiplier up to 6.5x',
          image: kfcPlayAkadegeJet,
          icon: Plane,
        },
        {
          id: 'cards' as MiniGameType,
          label: isRw ? 'Ikarita' : 'VIP Cards',
          headline: isRw ? 'Tomboza Ikarita ya KFC' : 'KFC VIP Cards',
          sub: isRw ? 'Hitamo ikarita imwe utsinde kugera kuri 5x' : 'Pick a royal card up to 5x',
          image: kfcPlayCardsTable,
          icon: Spade,
        },
        {
          id: 'wheel' as MiniGameType,
          label: isRw ? 'Gukaraga' : 'Prize Wheel',
          headline: isRw ? 'Uruziga rw’Amahirwe' : 'KFC Prize Wheel',
          sub: isRw ? 'Karaga uruziga wegukane ibihembo' : 'Precision gold wheel up to 5x',
          image: kfcPlayLuckyWheel,
          icon: RotateCw,
        },
        {
          id: 'buckets' as MiniGameType,
          label: isRw ? 'Indobo' : 'Buckets',
          headline: isRw ? 'Indobo z’Inzahabu za KFC' : 'KFC Golden Buckets',
          sub: isRw ? 'Fungura indobo urebe igihembo kirimo' : 'Open a bucket for instant payout',
          image: kfcPlayGoldenBucket,
          icon: Gift,
        },
        {
          id: 'dice' as MiniGameType,
          label: isRw ? 'Amadayi' : 'Lucky Dice',
          headline: isRw ? 'Amadayi y’Umukino' : 'KFC Gold Dice',
          sub: isRw ? 'Hitamo ikiciro cy’umubare wa dayi' : 'Predict roll range for instant wins',
          image: kfcPlayDiceCoin,
          icon: Dices,
        },
        {
          id: 'coin' as MiniGameType,
          label: isRw ? 'Igiceri' : 'Coin Flip',
          headline: isRw ? 'Igiceri cya KFC Gold' : 'KFC Gold Coin',
          sub: isRw ? 'Umutwe cyangwa Umurizo — itsinde ako kanya' : 'Heads or Tails instant flip',
          image: kfcPlayCoinEmblem,
          icon: Coins,
        },
        {
          id: 'mines' as MiniGameType,
          label: isRw ? 'Amabombe' : 'Mines 3×3',
          headline: isRw ? 'Amabuye & Amabombe (3×3)' : 'KFC Crystal Vaults',
          sub: isRw ? 'Fungura agasanduku karimo diyama' : 'Reveal safe gems, dodge bombs',
          image: kfcPlayMinesPlinko,
          icon: Flame,
        },
        {
          id: 'plinko' as MiniGameType,
          label: isRw ? 'Agapira' : 'Plinko',
          headline: isRw ? 'Agapira k’Amahirwe (Plinko)' : 'KFC Plinko Board',
          sub: isRw ? 'Rekura agapira gacurangurure ibihembo' : 'Drop ball across gold pins up to 5x',
          image: kfcPlayPlinkoEmblem,
          icon: CircleDot,
        },
      ] as const,
    [isRw]
  );

  const [gameTab, setGameTab] = useState<MiniGameType>('plane');
  const [stake, setStake] = useState<number>(() => stakeOptions[0] || minStake);
  const [soundOn, setSoundOn] = useState<boolean>(true);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastOutcome, setLastOutcome] = useState<GamePlayOutcome | null>(null);
  const [wheelRotation, setWheelRotation] = useState<number>(0);
  const [showRules, setShowRules] = useState<boolean>(false);
  const [brokenThumbs, setBrokenThumbs] = useState<Record<string, boolean>>({});

  // Akadege (KFC Jet) flight state
  const [planeState, setPlaneState] = useState<'idle' | 'flying' | 'crashed' | 'cashed_out'>('idle');
  const [planeRoundId, setPlaneRoundId] = useState<string | null>(null);
  const [planeStake, setPlaneStake] = useState<number>(0);
  const [planeLiveMult, setPlaneLiveMult] = useState<number>(1.0);
  const [planePayout, setPlanePayout] = useState<number>(0);
  const [planeCrashPoint, setPlaneCrashPoint] = useState<number | null>(null);
  const [planeAutoCashout, setPlaneAutoCashout] = useState<number>(0);
  const [planeHistory, setPlaneHistory] = useState<number[]>([1.08, 1.44, 1.03, 2.15, 1.21]);
  const planeCashingRef = useRef<boolean>(false);
  const planeRafRef = useRef<number | null>(null);
  const planeTickTimerRef = useRef<number | null>(null);
  const planeStartLocalRef = useRef<number>(0);

  const audioCtxRef = useRef<AudioContext | null>(null);

  const playTone = (kind: 'tap' | 'win' | 'miss') => {
    if (!soundOn || typeof window === 'undefined') return;
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new Ctx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (kind === 'tap') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.09);
      } else if (kind === 'win') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.08);
        osc.frequency.setValueAtTime(783.99, now + 0.16);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        osc.start(now);
        osc.stop(now + 0.35);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(190, now + 0.2);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now);
        osc.stop(now + 0.23);
      }
    } catch {
      // ignore audio errors
    }
  };

  const recentPlays = useMemo(
    () =>
      transactions
        .filter((tx) => tx.type === 'game_play' || tx.type === 'game_win')
        .slice(0, 8),
    [transactions]
  );

  const playStats = useMemo(() => {
    const gameTxs = transactions.filter((tx) => tx.type === 'game_play' || tx.type === 'game_win');
    const plays = gameTxs.filter((tx) => tx.type === 'game_play').length;
    const wins = gameTxs.filter((tx) => tx.type === 'game_win');
    const bestWin = wins.reduce((max, tx) => Math.max(max, Math.abs(tx.amount)), 0);
    return {
      rounds: Math.max(plays, wins.length),
      winsCount: wins.length,
      bestWin,
    };
  }, [transactions]);

  const switchTab = (next: MiniGameType) => {
    if (isPlaying || planeState === 'flying') return;
    setGameTab(next);
    setLastOutcome(null);
    setPlaneState('idle');
    setPlaneCrashPoint(null);
    setErrorMsg(null);
  };

  const stopPlaneTimers = () => {
    if (planeRafRef.current !== null) {
      cancelAnimationFrame(planeRafRef.current);
      planeRafRef.current = null;
    }
    if (planeTickTimerRef.current !== null) {
      window.clearInterval(planeTickTimerRef.current);
      planeTickTimerRef.current = null;
    }
  };

  React.useEffect(() => {
    return () => {
      stopPlaneTimers();
    };
  }, []);

  const handlePlaneCashout = async (explicitRoundId?: string) => {
    const activeId = explicitRoundId || planeRoundId;
    if (!activeId || planeState !== 'flying' || planeCashingRef.current || !onCashoutPlane) return;
    planeCashingRef.current = true;
    try {
      const res = await onCashoutPlane(activeId);
      stopPlaneTimers();
      setIsPlaying(false);
      if (res.crashed) {
        setPlaneState('crashed');
        setPlaneCrashPoint(res.crashPoint);
        setPlaneLiveMult(res.crashPoint);
        setPlanePayout(0);
        setPlaneHistory((prev) => [res.crashPoint, ...prev].slice(0, 6));
        playTone('miss');
      } else {
        setPlaneState('cashed_out');
        setPlaneLiveMult(res.cashoutMult);
        setPlanePayout(res.payout);
        setPlaneCrashPoint(res.crashPoint);
        setPlaneHistory((prev) => [res.crashPoint, ...prev].slice(0, 6));
        playTone('win');
        if (res.cashoutMult >= 1.2) {
          confetti({
            particleCount: 55,
            spread: 55,
            origin: { y: 0.65 },
            colors: ['#E4002B', '#F59E0B', '#141414', '#ffffff'],
          });
        }
      }
    } catch (err) {
      stopPlaneTimers();
      setIsPlaying(false);
      setPlaneState('idle');
      setErrorMsg(err instanceof Error ? err.message : 'Unable to cash out.');
    } finally {
      planeCashingRef.current = false;
    }
  };

  const handlePlaneStart = async () => {
    if (isPlaying || planeState === 'flying' || !onStartPlane || !onTickPlane || !onCashoutPlane) return;
    setErrorMsg(null);

    if (!roomEnabled) {
      setErrorMsg(
        isRw ? 'Icyumba cy’imikino kibaye gihagaze akanya gato.' : 'Play Room is currently paused.'
      );
      return;
    }
    if (!ownsVipProduct) {
      setErrorMsg(
        isRw
          ? 'Kugira ngo ukine, ugomba kuba waraguze nibura igicuruzwa 1 cya VIP.'
          : 'You must purchase at least 1 KFC VIP product before playing.'
      );
      return;
    }
    if (!Number.isFinite(stake) || stake < minStake || stake > maxStake) {
      setErrorMsg(
        isRw
          ? `Amafaranga yo gukina ari hagati ya RWF ${minStake.toLocaleString()} na ${maxStake.toLocaleString()}.`
          : `Stake must be between RWF ${minStake.toLocaleString()} and RWF ${maxStake.toLocaleString()}.`
      );
      return;
    }
    if (user.balance < stake) {
      setErrorMsg(
        isRw
          ? `Amafaranga yawe ntahagije (ufite RWF ${user.balance.toLocaleString()}). Banza ubitse.`
          : `Insufficient balance (RWF ${user.balance.toLocaleString()}). Deposit first.`
      );
      return;
    }

    stopPlaneTimers();
    planeCashingRef.current = false;
    setIsPlaying(true);
    setPlaneStake(stake);
    setPlaneLiveMult(1.0);
    setPlanePayout(0);
    setPlaneCrashPoint(null);
    playTone('tap');

    try {
      const started = await onStartPlane(stake);
      setPlaneRoundId(started.roundId);
      setPlaneState('flying');
      planeStartLocalRef.current = performance.now();

      const animateFrame = () => {
        const elapsedSec = Math.max(0, (performance.now() - planeStartLocalRef.current) / 1000);
        const estMult = Number((1 + elapsedSec * 0.25 + elapsedSec * elapsedSec * 0.04).toFixed(2));
        setPlaneLiveMult(estMult);
        if (planeAutoCashout > 1 && estMult >= planeAutoCashout && !planeCashingRef.current) {
          void handlePlaneCashout(started.roundId);
          return;
        }
        planeRafRef.current = requestAnimationFrame(animateFrame);
      };
      planeRafRef.current = requestAnimationFrame(animateFrame);

      planeTickTimerRef.current = window.setInterval(async () => {
        if (planeCashingRef.current) return;
        try {
          const tick = await onTickPlane(started.roundId);
          if (tick.status === 'crashed') {
            stopPlaneTimers();
            const cp = tick.crashPoint ?? tick.liveMult;
            setPlaneState('crashed');
            setPlaneCrashPoint(cp);
            setPlaneLiveMult(cp);
            setPlanePayout(0);
            setIsPlaying(false);
            setPlaneHistory((prev) => [cp, ...prev].slice(0, 6));
            playTone('miss');
          } else {
            setPlaneLiveMult((cur) => Math.max(cur, tick.liveMult));
            if (
              planeAutoCashout > 1 &&
              tick.liveMult >= planeAutoCashout &&
              !planeCashingRef.current
            ) {
              void handlePlaneCashout(started.roundId);
            }
          }
        } catch {
          // ignore transient tick error
        }
      }, 180);
    } catch (err) {
      stopPlaneTimers();
      setIsPlaying(false);
      setPlaneState('idle');
      setErrorMsg(err instanceof Error ? err.message : 'Unable to launch flight.');
    }
  };

  const handlePlayRound = async (type: MiniGameType, pick: number) => {
    if (isPlaying) return;
    setErrorMsg(null);

    if (!roomEnabled) {
      setErrorMsg(
        isRw
          ? 'Icyumba cy’imikino kibaye gihagaze akanya gato.'
          : 'Play Room is currently paused by administration.'
      );
      return;
    }

    if (!ownsVipProduct) {
      setErrorMsg(
        isRw
          ? 'Kugira ngo ukine, ugomba kuba waraguze nibura igicuruzwa 1 cya VIP.'
          : 'You must purchase at least 1 KFC VIP product before playing.'
      );
      return;
    }

    if (!Number.isFinite(stake) || stake < minStake || stake > maxStake) {
      setErrorMsg(
        isRw
          ? `Amafaranga yo gukina ari hagati ya RWF ${minStake.toLocaleString()} na ${maxStake.toLocaleString()}.`
          : `Stake must be between RWF ${minStake.toLocaleString()} and RWF ${maxStake.toLocaleString()}.`
      );
      return;
    }

    if (user.balance < stake) {
      setErrorMsg(
        isRw
          ? `Amafaranga yawe ntahagije (ufite RWF ${user.balance.toLocaleString()}). Banza ubitse.`
          : `Insufficient balance (RWF ${user.balance.toLocaleString()}). Deposit first to play.`
      );
      return;
    }

    playTone('tap');
    setIsPlaying(true);
    setLastOutcome(null);

    try {
      const outcome = await onPlayGame(type, stake, pick);

      if (type === 'wheel') {
        const sectorAngle = 360 / WHEEL_SLICES.length;
        const sectorCenter = outcome.wheelSectorIndex * sectorAngle + sectorAngle / 2;
        const targetOffset = (360 - sectorCenter) % 360;
        const nextRot =
          wheelRotation + 360 * 5 + ((targetOffset - (wheelRotation % 360) + 360) % 360);
        setWheelRotation(nextRot);

        await new Promise((resolve) => setTimeout(resolve, 3200));
      } else {
        await new Promise((resolve) => setTimeout(resolve, 320));
      }

      setLastOutcome(outcome);
      if (outcome.multiplier >= 1.2) {
        playTone('win');
        confetti({
          particleCount: 55,
          spread: 55,
          origin: { y: 0.65 },
          colors: ['#E4002B', '#F59E0B', '#141414', '#ffffff'],
        });
      } else {
        playTone('miss');
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to start round. Please try again.'
      );
    } finally {
      setIsPlaying(false);
    }
  };

  const freeSpins = Math.max(0, user.freeSpins || 0);
  const isRevealed = Boolean(lastOutcome && lastOutcome.gameType === gameTab);
  const activeGameMeta = gameCatalog.find((g) => g.id === gameTab) || gameCatalog[0];

  return (
    <div className="min-h-screen bg-[#faf7f5] pb-28 max-w-md md:max-w-4xl mx-auto">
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

      <div className="px-4 pt-3.5 space-y-3.5">
        {/* 1. KFC Luxury Arcade Hero Showcase Banner */}
        <div className="relative rounded-3xl overflow-hidden bg-[#141414] border border-[#f3dcdc] shadow-md min-h-[136px] flex flex-col justify-between p-4 text-white">
          {!brokenThumbs[`hero-${activeGameMeta.id}`] && (
            <img
              src={activeGameMeta.image}
              alt={activeGameMeta.headline}
              referrerPolicy="no-referrer"
              onError={() =>
                setBrokenThumbs((prev) => ({ ...prev, [`hero-${activeGameMeta.id}`]: true }))
              }
              className="absolute inset-0 w-full h-full object-cover object-center opacity-50 transition-opacity duration-300"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#141414]/95 via-[#141414]/75 to-[#E4002B]/35" />

          <div className="relative z-10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={kfcBrandLogo}
                alt="KFC Play Room"
                className="w-10 h-10 rounded-xl border border-white/25 shrink-0 bg-white"
              />
              <div className="min-w-0">
                <span className="text-[13px] font-black uppercase tracking-[0.14em] text-[#FDE68A] block truncate">
                  {isRw ? 'KFC RWANDA · ICYUMBA CY’IMIKINO' : 'KFC RWANDA · VIP PLAY ROOM'}
                </span>
                <h1 className="font-display text-[25px] font-black text-white leading-tight truncate">
                  {activeGameMeta.headline}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowRules(true)}
                aria-label={isRw ? 'Amategeko y’imikino' : 'Game Rules'}
                className="w-10 h-10 rounded-full bg-black/50 border border-white/25 hover:border-[#FDE68A] text-white flex items-center justify-center cursor-pointer backdrop-blur-xs"
              >
                <HelpCircle className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setSoundOn((v) => !v)}
                aria-label={soundOn ? 'Mute sounds' : 'Enable sounds'}
                className="w-10 h-10 rounded-full bg-black/50 border border-white/25 hover:border-[#FDE68A] text-white flex items-center justify-center cursor-pointer backdrop-blur-xs"
              >
                {soundOn ? (
                  <Volume2 className="w-5 h-5" />
                ) : (
                  <VolumeX className="w-5 h-5 text-white/55" />
                )}
              </button>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between gap-3 pt-3 mt-2 border-t border-white/15 text-[14px] font-bold text-white/85">
            <span className="truncate">{activeGameMeta.sub}</span>
            <span className="font-mono font-black text-[#FDE68A] whitespace-nowrap shrink-0 tabular-nums">
              {isRw ? `Min RWF ${minStake.toLocaleString()}` : `From RWF ${minStake.toLocaleString()}`}
            </span>
          </div>
        </div>

        {/* 2. Balance Card + Real Session Stats */}
        <div className="bg-white rounded-2xl border border-[#f3dcdc] px-4 py-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="text-[14px] font-bold text-[#64748b] block">
                {isRw ? 'Amafaranga ufite' : 'Wallet Balance'}
              </span>
              <span className="font-mono text-[25px] font-black text-[#141414] tabular-nums">
                RWF {user.balance.toLocaleString()}
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenDeposit}
              className="min-h-[44px] px-4 py-2 rounded-full bg-[#E4002B] hover:bg-[#B91C1C] text-white text-[14px] font-black flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Wallet className="w-4 h-4" />
              <span>{isRw ? 'Kubitsa' : 'Deposit'}</span>
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#f3dcdc] text-center">
            <div>
              <span className="text-[13px] font-bold text-[#64748b] block">
                {isRw ? 'Inshuro' : 'Rounds'}
              </span>
              <span className="font-mono text-[16px] font-black text-[#141414] tabular-nums">
                {playStats.rounds}
              </span>
            </div>
            <div className="border-x border-[#f3dcdc]">
              <span className="text-[13px] font-bold text-[#64748b] block">
                {isRw ? 'Intsinzi' : 'Wins'}
              </span>
              <span className="font-mono text-[16px] font-black text-[#16a34a] tabular-nums">
                {playStats.winsCount}
              </span>
            </div>
            <div>
              <span className="text-[13px] font-bold text-[#64748b] block">
                {isRw ? 'Igihembo Kinini' : 'Best Win'}
              </span>
              <span className="font-mono text-[16px] font-black text-[#E4002B] tabular-nums">
                {playStats.bestWin > 0 ? `RWF ${playStats.bestWin.toLocaleString()}` : '—'}
              </span>
            </div>
          </div>
        </div>

        {/* 3. Visual Illustrated 8-Game Showcase Lobby Grid */}
        <div className="grid grid-cols-4 gap-2">
          {gameCatalog.map((g) => {
            const Icon = g.icon;
            const active = gameTab === g.id;
            const imgFailed = Boolean(brokenThumbs[g.id]);
            return (
              <button
                key={g.id}
                type="button"
                disabled={isPlaying || planeState === 'flying'}
                onClick={() => switchTab(g.id)}
                className={`group relative rounded-2xl overflow-hidden aspect-[4/3] bg-[#141414] border-2 text-left transition-all cursor-pointer active:scale-95 ${
                  active
                    ? 'border-[#E4002B] ring-2 ring-[#F59E0B]/60 shadow-md'
                    : 'border-[#f3dcdc] hover:border-[#E4002B]'
                }`}
              >
                {!imgFailed ? (
                  <img
                    src={g.image}
                    alt={g.label}
                    referrerPolicy="no-referrer"
                    onError={() => setBrokenThumbs((prev) => ({ ...prev, [g.id]: true }))}
                    className={`w-full h-full object-cover object-center transition-transform duration-200 ${
                      active ? 'scale-105 opacity-95' : 'opacity-80 group-hover:scale-105'
                    }`}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#27272a] to-[#141414]">
                    <Icon className="w-6 h-6 text-[#FDE68A]" />
                  </div>
                )}
                <div
                  className={`absolute inset-0 bg-gradient-to-t ${
                    active
                      ? 'from-[#E4002B]/90 via-black/30 to-transparent'
                      : 'from-black/90 via-black/35 to-transparent'
                  }`}
                />
                <div className="absolute inset-x-1.5 bottom-1.5 flex items-center justify-center gap-1">
                  <span className="text-[13px] font-black text-white tracking-tight truncate drop-shadow-xs">
                    {g.label}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* 4. Stake Amount Selector (From 10 RWF) */}
        <div className="bg-white rounded-2xl border border-[#f3dcdc] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-[14px] font-bold text-[#52525b] flex-wrap">
            <span>
              {isRw
                ? `Hitamo ayo ukina (Min ${minStake.toLocaleString()} RWF)`
                : `Stake Amount (Min RWF ${minStake.toLocaleString()})`}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={isPlaying}
                onClick={() => setStake(minStake)}
                className="h-9 px-3 rounded-lg bg-[#faf7f5] border border-[#f3dcdc] hover:border-[#E4002B] font-mono text-[13.5px] font-black text-[#141414] cursor-pointer"
              >
                Min
              </button>
              <button
                type="button"
                disabled={isPlaying}
                onClick={() => setStake((s) => Math.max(minStake, Math.floor(s / 2)))}
                className="h-9 px-3 rounded-lg bg-[#faf7f5] border border-[#f3dcdc] hover:border-[#E4002B] font-mono text-[13.5px] font-black text-[#141414] cursor-pointer"
              >
                ½
              </button>
              <button
                type="button"
                disabled={isPlaying}
                onClick={() => setStake((s) => Math.min(maxStake, Math.max(minStake, s * 2)))}
                className="h-9 px-3 rounded-lg bg-[#faf7f5] border border-[#f3dcdc] hover:border-[#E4002B] font-mono text-[13.5px] font-black text-[#141414] cursor-pointer"
              >
                2×
              </button>
              <input
                type="number"
                min={minStake}
                max={maxStake}
                disabled={isPlaying}
                value={stake || ''}
                onChange={(e) => {
                  const val = Math.round(Number(e.target.value) || 0);
                  setStake(val);
                }}
                onBlur={() => {
                  if (!Number.isFinite(stake) || stake < minStake) setStake(minStake);
                  else if (stake > maxStake) setStake(maxStake);
                }}
                aria-label="Stake amount in RWF"
                className="w-24 px-2.5 py-1.5 rounded-xl bg-[#faf7f5] border border-[#f3dcdc] focus:border-[#E4002B] font-mono text-[16px] font-black text-[#141414] text-right tabular-nums focus:outline-none"
              />
            </div>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {stakeOptions.map((amt) => (
              <button
                key={amt}
                type="button"
                disabled={isPlaying}
                onClick={() => setStake(amt)}
                className={`min-h-[44px] rounded-xl font-mono text-[15px] font-black tabular-nums transition-colors cursor-pointer border ${
                  stake === amt
                    ? 'bg-[#141414] border-[#141414] text-white'
                    : 'bg-[#faf7f5] border-[#f3dcdc] text-[#141414] hover:border-[#E4002B]'
                }`}
              >
                {amt >= 1000 ? `${amt / 1000}K` : amt}
              </button>
            ))}
          </div>
        </div>

        {!ownsVipProduct && (
          <div className="p-4 rounded-2xl bg-[#fef2f2] border border-[#E4002B] text-[#141414] flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[16px] font-black text-[#B91C1C]">
                {isRw
                  ? 'Igicuruzwa cya VIP kirakenewe'
                  : 'VIP Product Required to Play'}
              </p>
              <p className="text-[14px] font-semibold text-[#52525b] mt-0.5">
                {isRw
                  ? 'Banza ugure igicuruzwa kimwe (1) cyangwa byinshi kuri Menu VIP kugira ngo ukine.'
                  : 'Purchase at least 1 KFC VIP product on Menu VIP to unlock the Play Room.'}
              </p>
            </div>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('products')}
                className="min-h-[44px] px-4 py-2 rounded-full bg-[#E4002B] hover:bg-[#B91C1C] text-white text-[14px] font-black shrink-0 whitespace-nowrap cursor-pointer"
              >
                {isRw ? 'Gura VIP' : 'Menu VIP'}
              </button>
            )}
          </div>
        )}

        {errorMsg && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-[15px] font-bold flex items-center justify-between gap-2">
            <span>{errorMsg}</span>
            {!ownsVipProduct && onNavigate ? (
              <button
                type="button"
                onClick={() => onNavigate('products')}
                className="px-3.5 py-2 rounded-full bg-[#E4002B] text-white text-[13.5px] font-black shrink-0 whitespace-nowrap cursor-pointer"
              >
                {isRw ? 'Gura VIP' : 'Menu VIP'}
              </button>
            ) : (
              user.balance < stake && (
                <button
                  type="button"
                  onClick={onOpenDeposit}
                  className="px-3.5 py-2 rounded-full bg-[#E4002B] text-white text-[13.5px] font-black shrink-0 whitespace-nowrap cursor-pointer"
                >
                  {isRw ? 'Bitsa' : 'Deposit'}
                </button>
              )
            )}
          </div>
        )}

        {/* 5. Active Luxury Game Arena Table */}
        <div className="relative rounded-3xl overflow-hidden bg-[#141414] border border-[#2f2326] text-white p-5 space-y-5 shadow-xl">
          {/* CARDS ARENA */}
          {gameTab === 'cards' && (
            <div className="relative space-y-5">
              <div className="text-center space-y-1">
                <h2 className="font-display text-[23px] font-black text-white">
                  {isRw ? 'Hitamo Ikarita Imwe' : 'Tap a Royal Card to Reveal'}
                </h2>
                <p className="text-[14px] font-semibold text-white/80">
                  {isRw
                    ? 'Ibihembo: 0.5x · 1.2x · 1.5x · 2x · 5x'
                    : 'Instant multipliers: 0.5x · 1.2x · 1.5x · 2x · 5x'}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[0, 1, 2].map((idx) => {
                  const mult = isRevealed ? lastOutcome?.slots[idx] ?? 0 : null;
                  const isPicked = isRevealed && lastOutcome?.pick === idx;
                  const wonSlot = (mult ?? 0) >= 1;
                  const suits = ['♠', '♦', '★'] as const;

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isPlaying || isRevealed}
                      onClick={() => void handlePlayRound('cards', idx)}
                      className={`relative aspect-[3/4] rounded-2xl p-2.5 flex flex-col items-center justify-between transition-all duration-200 border-2 cursor-pointer active:scale-95 overflow-hidden ${
                        isRevealed
                          ? isPicked
                            ? wonSlot
                              ? 'bg-gradient-to-b from-[#E4002B] to-[#991B1B] border-[#F59E0B] ring-2 ring-[#F59E0B]/70 scale-[1.03]'
                              : 'bg-[#27272a] border-white/40 ring-2 ring-white/40'
                            : 'bg-white/10 border-white/15 opacity-70'
                          : 'bg-gradient-to-b from-[#991B1B] via-[#1f1215] to-[#141414] border-[#F59E0B]/60 hover:border-[#FDE68A] hover:-translate-y-1 shadow-md'
                      }`}
                    >
                      <div className="w-full flex items-center justify-between text-[13px] font-black text-[#FDE68A]/85">
                        <span>{suits[idx]}</span>
                        <span>KFC</span>
                      </div>

                      {isRevealed ? (
                        <div className="text-center space-y-1">
                          <span
                            className={`font-mono text-[26px] font-black block tabular-nums ${
                              wonSlot ? 'text-[#FDE68A]' : 'text-white/80'
                            }`}
                          >
                            {mult}x
                          </span>
                          <span className="text-[13px] font-bold text-white/85 block">
                            {isPicked ? (isRw ? 'Wahisemo' : 'Picked') : `#${idx + 1}`}
                          </span>
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#FDE68A]/25 to-[#E4002B]/40 border border-[#F59E0B]/60 flex items-center justify-center">
                          <Sparkles className="w-5.5 h-5.5 text-[#FDE68A]" />
                        </div>
                      )}

                      <div className="w-full flex items-center justify-between text-[13px] font-black text-[#FDE68A]/85">
                        <span>{isRw ? `#${idx + 1}` : `VIP`}</span>
                        <span>{suits[idx]}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* WHEEL ARENA */}
          {gameTab === 'wheel' && (
            <>
              <div className="text-center space-y-1">
                <h2 className="font-display text-[23px] font-black text-white">
                  {isRw ? 'Uruziga rw’Amahirwe' : 'KFC Gold Prize Wheel'}
                </h2>
                <p className="text-[14px] font-semibold text-white/80">
                  {isRw
                    ? 'Inshuro imwe ni RWF ' + stake.toLocaleString()
                    : `Spin cost: RWF ${stake.toLocaleString()} · Win up to 5x`}
                </p>
              </div>

              <div className="relative my-2 w-64 h-64 mx-auto flex items-center justify-center">
                {/* Pointer */}
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-30 w-0 h-0 border-x-10 border-x-transparent border-t-16 border-t-[#FDE68A] drop-shadow-md" />
                {/* Brushed Gold Metallic Outer Ring */}
                <div className="w-full h-full rounded-full p-2 bg-gradient-to-br from-[#FDE68A] via-[#D97706] to-[#92400E] shadow-2xl">
                  <div
                    className="w-full h-full rounded-full border-4 border-[#141414] overflow-hidden relative transition-transform duration-[3200ms] ease-out"
                    style={{
                      transform: `rotate(${wheelRotation}deg)`,
                      background:
                        'conic-gradient(#1f2937 0deg 45deg, #E4002B 45deg 90deg, #18181b 90deg 135deg, #B91C1C 135deg 180deg, #1f2937 180deg 225deg, #F59E0B 225deg 270deg, #E4002B 270deg 315deg, #991B1B 315deg 360deg)',
                    }}
                  >
                    {WHEEL_SLICES.map((s, idx) => {
                      const angle = idx * 45 + 22.5;
                      return (
                        <div
                          key={idx}
                          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 origin-center font-mono font-black text-[15px] whitespace-nowrap ${
                            s.mult === 2 ? 'text-[#141414]' : 'text-white'
                          }`}
                          style={{
                            transform: `rotate(${angle}deg) translate(0, -82px)`,
                          }}
                        >
                          {s.label}
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="absolute w-16 h-16 rounded-full bg-[#141414] border-4 border-[#FDE68A] flex items-center justify-center shadow-lg z-20 overflow-hidden">
                  <img src={kfcBrandLogo} alt="KFC" className="w-11 h-11 rounded-lg" />
                </div>
              </div>

              <button
                type="button"
                disabled={isPlaying}
                onClick={() => void handlePlayRound('wheel', 0)}
                className="w-full min-h-[54px] py-3 rounded-full bg-[#E4002B] hover:bg-[#B91C1C] disabled:opacity-60 text-white font-black text-[17px] flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-lg whitespace-nowrap"
              >
                <RotateCw className={`w-5 h-5 ${isPlaying ? 'animate-spin' : ''}`} />
                <span>
                  {isPlaying
                    ? isRw
                      ? 'Birimo Gukaraga...'
                      : 'Spinning...'
                    : isRw
                      ? `Karaga (RWF ${stake.toLocaleString()})`
                      : `Spin Wheel (RWF ${stake.toLocaleString()})`}
                </span>
              </button>
            </>
          )}

          {/* BUCKETS ARENA */}
          {gameTab === 'buckets' && (
            <>
              <div className="text-center space-y-1">
                <h2 className="font-display text-[23px] font-black text-white">
                  {isRw ? 'Fungura Indobo y’Inzahabu' : 'Open a Golden KFC Bucket'}
                </h2>
                <p className="text-[14px] font-semibold text-white/80">
                  {isRw
                    ? 'Kanda ku ndobo imwe urebe igihembo kirimo'
                    : 'Tap any bucket to reveal your instant multiplier'}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[0, 1, 2].map((idx) => {
                  const mult = isRevealed ? lastOutcome?.slots[idx] ?? 0 : null;
                  const isPicked = isRevealed && lastOutcome?.pick === idx;
                  const wonSlot = (mult ?? 0) >= 1;

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isPlaying || isRevealed}
                      onClick={() => void handlePlayRound('buckets', idx)}
                      className={`rounded-2xl p-3 flex flex-col items-center justify-center gap-2 border-2 transition-all cursor-pointer active:scale-95 ${
                        isRevealed
                          ? isPicked
                            ? wonSlot
                              ? 'bg-[#E4002B]/35 border-[#F59E0B] ring-2 ring-[#F59E0B]/60'
                              : 'bg-white/10 border-white/40'
                            : 'bg-white/5 border-white/15 opacity-65'
                          : 'bg-gradient-to-b from-[#23191b] to-[#18181b] border-[#F59E0B]/35 hover:border-[#FDE68A]'
                      }`}
                    >
                      <KfcBucketSvg open={isRevealed} active={!isRevealed && !isPlaying} />
                      {isRevealed ? (
                        <div className="text-center">
                          <span
                            className={`font-mono text-[21px] font-black block tabular-nums ${
                              wonSlot ? 'text-[#FDE68A]' : 'text-white/80'
                            }`}
                          >
                            {mult}x
                          </span>
                          <span className="text-[13px] font-bold text-white/80">
                            {isPicked ? (isRw ? 'Wahisemo' : 'Your Pick') : `#${idx + 1}`}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[14px] font-black text-[#FDE68A]">
                          {isRw ? `Indobo ${idx + 1}` : `Bucket ${idx + 1}`}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* AKADEGE (KFC CRASH JET) ARENA */}
          {gameTab === 'plane' && (() => {
            const progress = Math.min(1, Math.max(0, (planeLiveMult - 1) / 2.2));
            const planeX = 14 + progress * 68;
            const planeY = 78 - Math.pow(progress, 0.85) * 58;
            const liveCashoutValue = Math.round((planeStake || stake) * planeLiveMult);

            return (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <h2 className="font-display text-[23px] font-black text-white flex items-center gap-2">
                      <Plane className="w-5 h-5 text-[#E4002B]" />
                      <span>{isRw ? 'Akadege (KFC Jet)' : 'Akadege Crash Jet'}</span>
                    </h2>
                    <p className="text-[14px] font-semibold text-white/75">
                      {isRw
                        ? 'Fata amafaranga mbere y’uko akadege gahanuka'
                        : 'Cash out before the jet flies away'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-[13px] font-black tabular-nums">
                    {planeHistory.slice(0, 4).map((h, i) => (
                      <span
                        key={i}
                        className={`px-2 py-0.5 rounded-lg border ${
                          h >= 1.5
                            ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
                            : 'bg-white/10 border-white/15 text-white/80'
                        }`}
                      >
                        {h.toFixed(2)}x
                      </span>
                    ))}
                  </div>
                </div>

                {/* Aviation Radar Sky Viewport with Jet Backdrop */}
                <div className="relative h-56 rounded-2xl bg-[#0f172a] border border-white/20 overflow-hidden">
                  <img
                    src={kfcPlayAkadegeJet}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-30"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141414]/90 via-[#141414]/45 to-[#0f172a]/70" />

                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full z-10"
                    aria-hidden="true"
                  >
                    <line x1="0" y1="25" x2="100" y2="25" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5" strokeDasharray="2 2" />
                    <line x1="0" y1="50" x2="100" y2="50" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5" strokeDasharray="2 2" />
                    <line x1="0" y1="75" x2="100" y2="75" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5" strokeDasharray="2 2" />
                    {(planeState === 'flying' || planeState === 'cashed_out') && (
                      <>
                        <path
                          d={`M 8 84 Q ${(8 + planeX) / 2} 84 ${planeX} ${planeY} L ${planeX} 92 L 8 92 Z`}
                          fill="rgba(228, 0, 43, 0.28)"
                        />
                        <path
                          d={`M 8 84 Q ${(8 + planeX) / 2} 84 ${planeX} ${planeY}`}
                          fill="none"
                          stroke="#FDE68A"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                      </>
                    )}
                  </svg>

                  {/* Center Live Multiplier */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center z-20 pointer-events-none">
                    <span
                      className={`font-mono text-4xl sm:text-5xl font-black tabular-nums tracking-tight drop-shadow-md ${
                        planeState === 'crashed'
                          ? 'text-rose-400'
                          : planeState === 'cashed_out'
                            ? 'text-emerald-400'
                            : 'text-white'
                      }`}
                    >
                      {planeLiveMult.toFixed(2)}x
                    </span>
                    <span className="text-[14px] font-black uppercase tracking-wider mt-1 text-white/95 drop-shadow-xs">
                      {planeState === 'idle' && (isRw ? 'Witeguye kuguruka' : 'Ready for takeoff')}
                      {planeState === 'flying' && (isRw ? 'Akadege kari mu kirere...' : 'In flight...')}
                      {planeState === 'crashed' &&
                        (isRw
                          ? `Kahanutse kuri ${(planeCrashPoint ?? planeLiveMult).toFixed(2)}x`
                          : `Flew away at ${(planeCrashPoint ?? planeLiveMult).toFixed(2)}x`)}
                      {planeState === 'cashed_out' &&
                        (isRw
                          ? `Wafashe +RWF ${planePayout.toLocaleString()}`
                          : `Cashed out +RWF ${planePayout.toLocaleString()}`)}
                    </span>
                  </div>

                  {/* Animated Plane Icon */}
                  <div
                    className={`absolute z-30 transition-all duration-150 ${
                      planeState === 'crashed' ? 'opacity-40 scale-125' : ''
                    }`}
                    style={{
                      left: `${planeState === 'idle' ? 12 : planeX}%`,
                      top: `${planeState === 'idle' ? 76 : planeY}%`,
                      transform: `translate(-50%, -50%) rotate(${
                        planeState === 'crashed' ? '28deg' : planeState === 'flying' ? '-16deg' : '-6deg'
                      })`,
                    }}
                  >
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center shadow-xl ${
                        planeState === 'crashed'
                          ? 'bg-rose-600/85 text-white'
                          : 'bg-[#E4002B] text-white border-2 border-[#FDE68A]'
                      }`}
                    >
                      <Plane className="w-6 h-6" />
                    </div>
                  </div>
                </div>

                {/* Auto Cash-Out Quick Bar */}
                <div className="flex items-center justify-between gap-2 text-[14px]">
                  <span className="font-bold text-white/80">
                    {isRw ? 'Gufata ubwayo (Auto):' : 'Auto Cash-Out:'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[0, 1.3, 1.5, 2.0].map((target) => (
                      <button
                        key={target}
                        type="button"
                        disabled={planeState === 'flying'}
                        onClick={() => setPlaneAutoCashout(target)}
                        className={`px-3 py-1.5 rounded-lg font-mono font-black text-[13.5px] border cursor-pointer transition-colors ${
                          planeAutoCashout === target
                            ? 'bg-[#E4002B] border-[#E4002B] text-white'
                            : 'bg-white/5 border-white/15 text-white/85 hover:border-white/40'
                        }`}
                      >
                        {target === 0 ? 'Off' : `${target}x`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Primary Takeoff / Cashout CTA */}
                {planeState === 'flying' ? (
                  <button
                    type="button"
                    onClick={() => void handlePlaneCashout()}
                    className="w-full min-h-[56px] py-3 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-black text-[17px] uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-lg transition-colors whitespace-nowrap"
                  >
                    <span>
                      {isRw
                        ? `FATA AMAFARANGA (+RWF ${liveCashoutValue.toLocaleString()})`
                        : `CASH OUT (+RWF ${liveCashoutValue.toLocaleString()})`}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isPlaying}
                    onClick={() => void handlePlaneStart()}
                    className="w-full min-h-[56px] py-3 rounded-full bg-[#E4002B] hover:bg-[#B91C1C] disabled:opacity-60 text-white font-black text-[17px] uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-lg transition-colors whitespace-nowrap"
                  >
                    <Plane className="w-5 h-5" />
                    <span>
                      {planeState === 'crashed' || planeState === 'cashed_out'
                        ? isRw
                          ? `Ongera Uguruke (RWF ${stake.toLocaleString()})`
                          : `Fly Again (RWF ${stake.toLocaleString()})`
                        : isRw
                          ? `Gurukana (RWF ${stake.toLocaleString()})`
                          : `Take Off (RWF ${stake.toLocaleString()})`}
                    </span>
                  </button>
                )}
              </div>
            );
          })()}

          {/* DICE ARENA */}
          {gameTab === 'dice' && (
            <>
              <div className="text-center space-y-1">
                <h2 className="font-display text-[23px] font-black text-white flex items-center justify-center gap-2">
                  <Dices className="w-5 h-5 text-[#FDE68A]" />
                  <span>{isRw ? 'Amadayi y’Inzahabu' : 'KFC Gold Dice'}</span>
                </h2>
                <p className="text-[14px] font-semibold text-white/80">
                  {isRw
                    ? 'Hitamo ikiciro umubare wa dayi uri bugwemo utsinde ako kanya'
                    : 'Predict the dice range to win instant multipliers'}
                </p>
              </div>

              <div className="relative rounded-2xl overflow-hidden py-5 bg-[#1b1416] border border-[#F59E0B]/30 flex flex-col items-center justify-center gap-2">
                <DiceFaceSvg
                  value={isRevealed ? lastOutcome?.diceValue ?? 6 : 6}
                  rolling={isPlaying}
                />
                {isRevealed && (
                  <span className="font-mono text-[16px] font-black text-[#FDE68A]">
                    {isRw
                      ? `Dayi iguye kuri ${lastOutcome?.diceValue ?? 1}`
                      : `Rolled ${lastOutcome?.diceValue ?? 1}`}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {(
                  [
                    { idx: 0, title: '1 – 2', sub: isRw ? 'Gito' : 'Low' },
                    { idx: 1, title: '3 – 4', sub: isRw ? 'Hagati' : 'Mid' },
                    { idx: 2, title: '5 – 6', sub: isRw ? 'Kinini' : 'High' },
                  ] as const
                ).map((opt) => {
                  const picked = isRevealed && lastOutcome?.pick === opt.idx;
                  const won = picked && (lastOutcome?.multiplier ?? 0) >= 1;
                  return (
                    <button
                      key={opt.idx}
                      type="button"
                      disabled={isPlaying || isRevealed}
                      onClick={() => void handlePlayRound('dice', opt.idx)}
                      className={`min-h-[68px] rounded-2xl p-2.5 border-2 text-center transition-all cursor-pointer active:scale-95 ${
                        picked
                          ? won
                            ? 'bg-[#E4002B] border-[#F59E0B] ring-2 ring-[#F59E0B]/60'
                            : 'bg-white/15 border-white/40'
                          : 'bg-white/5 border-[#F59E0B]/30 hover:border-[#FDE68A] hover:bg-white/10'
                      }`}
                    >
                      <span className="font-mono text-[20px] font-black text-white block">
                        {opt.title}
                      </span>
                      <span className="text-[13.5px] font-bold text-[#FDE68A]/90 block">{opt.sub}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* COIN FLIP ARENA */}
          {gameTab === 'coin' && (
            <>
              <div className="text-center space-y-1">
                <h2 className="font-display text-[23px] font-black text-white flex items-center justify-center gap-2">
                  <Coins className="w-5 h-5 text-[#FDE68A]" />
                  <span>{isRw ? 'Igiceri cya KFC Gold' : 'KFC Gold Coin Flip'}</span>
                </h2>
                <p className="text-[14px] font-semibold text-white/80">
                  {isRw
                    ? 'Hitamo Umutwe cyangwa Umurizo mbere yo guterera hejuru'
                    : 'Choose Heads or Tails before flipping'}
                </p>
              </div>

              <div className="py-4 flex flex-col items-center justify-center">
                <div
                  className={`w-30 h-30 rounded-full p-1.5 bg-gradient-to-br from-[#FEF08A] via-[#F59E0B] to-[#92400E] shadow-2xl transition-transform duration-300 ${
                    isPlaying ? 'animate-spin' : ''
                  }`}
                >
                  <div
                    className={`w-full h-full rounded-full border-2 border-[#FEF08A]/70 flex flex-col items-center justify-center gap-1 ${
                      isRevealed && lastOutcome?.coinSide === 1
                        ? 'bg-gradient-to-br from-[#E4002B] to-[#991B1B] text-white'
                        : 'bg-gradient-to-br from-[#1f1215] to-[#141414] text-[#FDE68A]'
                    }`}
                  >
                    <Crown className="w-6 h-6 text-[#FDE68A]" />
                    <span className="font-display text-[17px] font-black uppercase tracking-wider">
                      {isRevealed
                        ? lastOutcome?.coinSide === 0
                          ? isRw
                            ? 'UMUTWE'
                            : 'HEADS'
                          : isRw
                            ? 'UMURIZO'
                            : 'TAILS'
                        : 'KFC GOLD'}
                    </span>
                    <span className="font-mono text-[13px] font-black opacity-90">
                      {isRevealed ? `${lastOutcome?.multiplier ?? 0}x` : '2.0x MAX'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {(
                  [
                    { idx: 0, label: isRw ? 'Umutwe (Heads)' : 'Heads (Crown)' },
                    { idx: 1, label: isRw ? 'Umurizo (Tails)' : 'Tails (Bucket)' },
                  ] as const
                ).map((side) => {
                  const picked = isRevealed && lastOutcome?.pick === side.idx;
                  const won = picked && (lastOutcome?.multiplier ?? 0) >= 1;
                  return (
                    <button
                      key={side.idx}
                      type="button"
                      disabled={isPlaying || isRevealed}
                      onClick={() => void handlePlayRound('coin', side.idx)}
                      className={`min-h-[56px] rounded-2xl px-3 py-3 border-2 font-black text-[15.5px] transition-all cursor-pointer active:scale-95 ${
                        picked
                          ? won
                            ? 'bg-[#E4002B] border-[#F59E0B] text-white'
                            : 'bg-white/15 border-white/40 text-white'
                          : 'bg-white/5 border-[#F59E0B]/35 hover:border-[#FDE68A] text-white'
                      }`}
                    >
                      {side.label}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* MINES 3x3 ARENA */}
          {gameTab === 'mines' && (
            <>
              <div className="text-center space-y-1">
                <h2 className="font-display text-[23px] font-black text-white flex items-center justify-center gap-2">
                  <Flame className="w-5 h-5 text-[#F59E0B]" />
                  <span>{isRw ? 'Amabuye & Amabombe (3×3)' : 'KFC Crystal Vaults'}</span>
                </h2>
                <p className="text-[14px] font-semibold text-white/80">
                  {isRw
                    ? 'Fungura agasanduku karimo diyama wirinde ibombe'
                    : 'Tap a safe crystal box to dodge bombs and win'}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {Array.from({ length: 9 }, (_, idx) => {
                  const mult = isRevealed ? lastOutcome?.slots[idx] ?? 0 : null;
                  const isPicked = isRevealed && lastOutcome?.pick === idx;
                  const isWinBox = (mult ?? 0) > 0;
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isPlaying || isRevealed}
                      onClick={() => void handlePlayRound('mines', idx)}
                      className={`h-21 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer active:scale-95 ${
                        isRevealed
                          ? isPicked
                            ? isWinBox
                              ? 'bg-gradient-to-b from-[#E4002B] to-[#991B1B] border-[#F59E0B] ring-2 ring-[#F59E0B]'
                              : 'bg-rose-950/95 border-rose-500 ring-2 ring-rose-500'
                            : isWinBox
                              ? 'bg-white/10 border-white/20 opacity-80'
                              : 'bg-white/5 border-white/10 opacity-55'
                          : 'bg-gradient-to-b from-[#271b1d] to-[#18181b] border-[#F59E0B]/35 hover:border-[#FDE68A]'
                      }`}
                    >
                      {isRevealed ? (
                        <>
                          {isWinBox ? (
                            <Gem className="w-5 h-5 text-[#FDE68A]" />
                          ) : (
                            <Bomb className="w-5 h-5 text-rose-400" />
                          )}
                          <span
                            className={`font-mono text-[15.5px] font-black ${
                              isWinBox ? 'text-[#FDE68A]' : 'text-rose-400'
                            }`}
                          >
                            {isWinBox ? `${mult}x` : 'BOMB'}
                          </span>
                        </>
                      ) : (
                        <Gem className="w-6 h-6 text-[#FDE68A]/85" />
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* PLINKO ARENA */}
          {gameTab === 'plinko' && (() => {
            const landedIdx = isRevealed ? lastOutcome?.plinkoSlotIndex ?? 3 : -1;
            return (
              <>
                <div className="text-center space-y-1">
                  <h2 className="font-display text-[23px] font-black text-white flex items-center justify-center gap-2">
                    <CircleDot className="w-5 h-5 text-[#E4002B]" />
                    <span>{isRw ? 'Agapira (Plinko Gold)' : 'KFC Plinko Drop'}</span>
                  </h2>
                  <p className="text-[14px] font-semibold text-white/80">
                    {isRw
                      ? 'Rekura agapira kamanuke mu mibare kugeza ku gihembo'
                      : 'Drop the ball through gold pegs to hit a multiplier'}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#18181b] border border-[#F59E0B]/35 p-3 space-y-3">
                  <svg viewBox="0 0 180 96" className="w-full h-34" aria-hidden="true">
                    <circle
                      cx={landedIdx >= 0 ? 15 + landedIdx * 30 : 90}
                      cy={landedIdx >= 0 ? 84 : isPlaying ? 52 : 12}
                      r="6.5"
                      fill="#E4002B"
                      stroke="#FDE68A"
                      strokeWidth="2.5"
                    />
                    {[0, 1, 2, 3].map((row) =>
                      Array.from({ length: row + 3 }, (_, col) => {
                        const spacing = 24;
                        const rowWidth = (row + 2) * spacing;
                        const x = 90 - rowWidth / 2 + col * spacing;
                        const y = 26 + row * 17;
                        return (
                          <circle
                            key={`${row}-${col}`}
                            cx={x}
                            cy={y}
                            r="2.4"
                            fill="#FDE68A"
                            opacity="0.85"
                          />
                        );
                      })
                    )}
                  </svg>

                  <div className="grid grid-cols-6 gap-1">
                    {PLINKO_SLOTS.map((m, i) => {
                      const active = landedIdx === i;
                      return (
                        <div
                          key={i}
                          className={`py-2 rounded-xl text-center font-mono text-[14px] font-black border transition-all ${
                            active
                              ? 'bg-[#E4002B] border-[#FDE68A] text-white scale-105'
                              : m >= 2
                                ? 'bg-amber-500/20 border-amber-400/40 text-[#FDE68A]'
                                : 'bg-white/10 border-white/15 text-white/85'
                          }`}
                        >
                          {m}x
                        </div>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isPlaying}
                  onClick={() => void handlePlayRound('plinko', 0)}
                  className="w-full min-h-[54px] py-3 rounded-full bg-[#E4002B] hover:bg-[#B91C1C] disabled:opacity-60 text-white font-black text-[17px] flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-lg whitespace-nowrap"
                >
                  <CircleDot className="w-5 h-5" />
                  <span>
                    {isPlaying
                      ? isRw
                        ? 'Kirimo kumanuka...'
                        : 'Dropping...'
                      : isRw
                        ? `Rekura Agapira (RWF ${stake.toLocaleString()})`
                        : `Drop Ball (RWF ${stake.toLocaleString()})`}
                  </span>
                </button>
              </>
            );
          })()}

          {/* Round Result & Play Again */}
          {isRevealed && lastOutcome && (
            <div
              className={`rounded-2xl p-4 border flex items-center justify-between gap-3 ${
                lastOutcome.payout > lastOutcome.stake
                  ? 'bg-[#E4002B] border-[#F59E0B] text-white'
                  : 'bg-white/10 border-white/20 text-white'
              }`}
            >
              <div>
                <span className="text-[14px] font-black uppercase tracking-wider text-white/90 block">
                  {lastOutcome.payout > lastOutcome.stake
                    ? isRw
                      ? `Watsinze (${lastOutcome.multiplier}x)`
                      : `You Won (${lastOutcome.multiplier}x)`
                    : lastOutcome.payout > 0
                      ? isRw
                        ? `Wasubijwe (${lastOutcome.multiplier}x)`
                        : `Partial Return (${lastOutcome.multiplier}x)`
                      : isRw
                        ? 'Ongera Ugerageze'
                        : 'Try Again'}
                </span>
                <span className="font-mono text-[23px] font-black tabular-nums">
                  {lastOutcome.payout > 0
                    ? `+RWF ${lastOutcome.payout.toLocaleString()}`
                    : 'RWF 0'}
                </span>
              </div>

              {gameTab !== 'wheel' && gameTab !== 'plinko' && gameTab !== 'plane' && (
                <button
                  type="button"
                  onClick={() => setLastOutcome(null)}
                  className="min-h-[44px] px-4 py-2 rounded-full bg-white text-[#141414] hover:bg-[#fef2f2] text-[14px] font-black flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>{isRw ? 'Kina Nanone' : 'Play Again'}</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Free Promo Wheel Link if user has free spins */}
        {freeSpins > 0 && onOpenLuckyWheel && (
          <button
            type="button"
            onClick={onOpenLuckyWheel}
            className="w-full min-h-[52px] px-4 py-3 rounded-2xl bg-white border border-[#f3dcdc] hover:border-[#E4002B] flex items-center justify-between text-left cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <Gift className="w-5 h-5 text-[#E4002B] shrink-0" />
              <span className="text-[16px] font-black text-[#141414]">
                {isRw
                  ? `Ufite amahirwe ${freeSpins} y’ubuntu kuri Lucky Wheel`
                  : `You have ${freeSpins} free Lucky Wheel spin(s)`}
              </span>
            </div>
            <span className="text-[14px] font-black text-[#E4002B] shrink-0 whitespace-nowrap">
              {isRw ? 'Fungura' : 'Open'}
            </span>
          </button>
        )}

        {/* Compact Recent Plays */}
        <div className="bg-white rounded-3xl border border-[#f3dcdc] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-[20px] font-black text-[#141414] flex items-center gap-2">
              <Trophy className="w-5 h-5 text-[#E4002B]" />
              <span>{isRw ? 'Imikino iheruka' : 'Recent Plays'}</span>
            </h3>
          </div>

          {recentPlays.length === 0 ? (
            <p className="text-[15.5px] font-semibold text-[#64748b] py-2">
              {isRw
                ? 'Nta mukino urakina. Hitamo amafaranga maze ukine!'
                : 'No rounds played yet. Pick a stake above to start playing.'}
            </p>
          ) : (
            <div className="divide-y divide-[#f3dcdc]">
              {recentPlays.map((tx) => {
                const isWin = tx.type === 'game_win';
                return (
                  <div
                    key={tx.id}
                    className="py-3 flex items-center justify-between gap-2 text-[15.5px]"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-[#141414] truncate">{tx.description}</p>
                      <span className="text-[13.5px] font-semibold text-[#64748b]">{tx.timestamp}</span>
                    </div>
                    <span
                      className={`font-mono font-black tabular-nums shrink-0 ${
                        isWin ? 'text-[#16a34a]' : 'text-[#141414]'
                      }`}
                    >
                      {isWin
                        ? `+${Math.abs(tx.amount).toLocaleString()}`
                        : `-${Math.abs(tx.amount).toLocaleString()}`}{' '}
                      RWF
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Play Room Rules & Payouts Modal */}
      {showRules && (
        <div
          className="fixed inset-0 z-50 bg-[#141414]/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in"
          onClick={() => setShowRules(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl border-t-4 sm:border border-[#E4002B]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#141414] text-white flex items-center justify-between">
              <h3 className="font-display text-[20px] font-black">
                {isRw ? 'Amategeko y’Icyumba cy’Imikino' : 'Play Room Rules & Payouts'}
              </h3>
              <button
                type="button"
                onClick={() => setShowRules(false)}
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-[15.5px] font-semibold text-[#334155] leading-relaxed">
              <p>
                <strong className="text-[#141414]">1. {isRw ? 'Igicuruzwa cya VIP:' : 'VIP Requirement:'}</strong>{' '}
                {isRw
                  ? 'Abamembere bafite nibura igicuruzwa 1 cyangwa byinshi cya VIP nibo bemerewe gukina.'
                  : 'Members must own at least 1 active KFC VIP product to access all 8 Play Room games.'}
              </p>
              <p>
                <strong className="text-[#141414]">2. {isRw ? 'Igiciro cyo gukina:' : 'Stake Range:'}</strong>{' '}
                {isRw
                  ? `Ushobora gukina guhera kuri RWF ${minStake.toLocaleString()} kugeza kuri RWF ${maxStake.toLocaleString()} ku mukino.`
                  : `Minimum stake starts at RWF ${minStake.toLocaleString()} up to RWF ${maxStake.toLocaleString()} per round.`}
              </p>
              <p>
                <strong className="text-[#141414]">3. {isRw ? 'Akadege & Imikino 8:' : '8 Instant Games & Akadege:'}</strong>{' '}
                {isRw
                  ? 'Akadege (fata amafaranga mbere yo guhanuka), Ikarita, Gukaraga, Indobo, Amadayi, Igiceri, Amabombe na Agapira.'
                  : 'Akadege live cash-out jet plus Cards, Wheel, Buckets, Dice, Coin Flip, Mines 3×3, and Plinko (0.5x up to 5x payouts).'}
              </p>
              <p>
                <strong className="text-[#141414]">4. {isRw ? 'Kwishyurwa ako kanya:' : 'Instant Settlement:'}</strong>{' '}
                {isRw
                  ? 'Amafaranga utsinze ahita ajya kuri konti yawe ako kanya kandi ushobora kuyabikuza igihe icyo ari cyo cyose.'
                  : 'All winnings credit directly to your main KFC wallet balance and appear in Billing History.'}
              </p>
              <button
                type="button"
                onClick={() => setShowRules(false)}
                className="w-full min-h-[50px] mt-2 rounded-full bg-[#E4002B] hover:bg-[#B91C1C] text-white font-black text-[16px] cursor-pointer"
              >
                {isRw ? 'Ndabyumvise' : 'Got It'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
