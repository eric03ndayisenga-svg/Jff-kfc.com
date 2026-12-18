import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

let globalDeferredPrompt: BeforeInstallPromptEvent | null = null;
let globalInstalled = false;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((fn) => fn());
}

if (typeof window !== 'undefined') {
  globalInstalled =
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true;

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    globalDeferredPrompt = e as BeforeInstallPromptEvent;
    notifyListeners();
  });

  window.addEventListener('appinstalled', () => {
    globalInstalled = true;
    globalDeferredPrompt = null;
    notifyListeners();
  });
}

export function usePWAInstall() {
  const [, setTick] = useState(0);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const refresh = () => setTick((t) => t + 1);
    listeners.add(refresh);
    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));
    return () => {
      listeners.delete(refresh);
    };
  }, []);

  const install = async (): Promise<boolean> => {
    if (!globalDeferredPrompt) return false;
    try {
      await globalDeferredPrompt.prompt();
      const { outcome } = await globalDeferredPrompt.userChoice;
      if (outcome === 'accepted') {
        globalInstalled = true;
        globalDeferredPrompt = null;
        notifyListeners();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const downloadAppLauncher = () => {
    const appOrigin = typeof window !== 'undefined' ? window.location.origin : '';
    const htmlContent = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>KFC Official App</title>
  <meta http-equiv="refresh" content="0;url=${appOrigin}" />
  <style>
    body { margin:0; font-family: system-ui, sans-serif; background:#141414; color:#fff; display:flex; align-items:center; justify-content:center; min-height:100vh; padding:24px; text-align:center; }
    .card { background:#fff; color:#141414; border:3px solid #E4002B; border-radius:20px; padding:32px 24px; max-width:360px; width:100%; }
    h1 { color:#E4002B; letter-spacing:0.12em; margin-bottom:8px; }
    a { display:inline-block; margin-top:16px; padding:14px 28px; background:#E4002B; color:#fff; text-decoration:none; border-radius:999px; font-weight:800; }
  </style>
</head>
<body>
  <div class="card">
    <h1>KFC APP</h1>
    <p>Opening KFC Kitchen &amp; Express Delivery...</p>
    <a href="${appOrigin}">Open KFC Now</a>
  </div>
  <script>window.location.replace(${JSON.stringify(appOrigin)});</script>
</body>
</html>`;
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'KFC-App.html';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return {
    isInstallable: Boolean(globalDeferredPrompt),
    isInstalled: globalInstalled,
    isIOS,
    install,
    downloadAppLauncher,
  };
}
