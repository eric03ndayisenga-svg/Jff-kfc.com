export function getPublicAppOrigin(): string {
  if (typeof window === 'undefined') return '';
  return window.location.origin.replace(/\/+$/, '');
}

export function buildInviteUrl(referralCode?: string): string {
  const origin = getPublicAppOrigin();
  const cleanCode = (referralCode || 'KFC').trim().toUpperCase();
  if (!origin) return `/r/${cleanCode}`;
  return `${origin}/r/${cleanCode}`;
}

export function extractInviteFromLocation(): { code: string; hasExplicitInvite: boolean } {
  if (typeof window === 'undefined') {
    return { code: 'KFC', hasExplicitInvite: false };
  }

  try {
    const url = new URL(window.location.href);
    const paramInvite = url.searchParams.get('code') || url.searchParams.get('invite') || url.searchParams.get('ref');
    if (paramInvite && paramInvite.trim()) {
      return { code: paramInvite.trim().toUpperCase(), hasExplicitInvite: true };
    }

    const cleanPath = url.pathname.replace(/^\/+|\/+$/g, '');
    const pathMatch = cleanPath.match(/^(?:kfc|invite|r)\/([A-Za-z0-9_-]{3,24})$/i);
    if (pathMatch?.[1]) {
      return { code: pathMatch[1].toUpperCase(), hasExplicitInvite: true };
    }
  } catch {
    // ignore malformed URL
  }

  return { code: 'KFC', hasExplicitInvite: false };
}
