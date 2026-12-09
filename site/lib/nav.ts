import { church } from '@/lib/church';

export type NavLink = {
  label: string;
  href: string;
};

export const MAIN_NAV = [
  { label: 'About', href: '/about' },
  { label: 'Join a Ministry', href: '/ministries' },
  { label: 'Messages', href: '/sermons' },
  { label: 'Bible', href: '/bible' },
  { label: 'Events', href: '/events' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Visit', href: '/visit' },
] as const;

export function staffSignInLink(sanctumAppUrl: string): NavLink {
  const base = sanctumAppUrl.replace(/\/$/, '');
  return { label: 'Staff sign in', href: `${base}/login` };
}

/** PLCC ONE How To videos — open without signing in (sign-up and sign-in help). */
export const HOW_TO_URL = 'https://one.plccone.org/#/how-to';

export function howToLink(_oneUrl?: string): NavLink {
  return { label: 'How To', href: HOW_TO_URL };
}

export function footerNav(prayerUrl: string, oneUrl?: string) {
  return {
    gather: [
      { label: 'Visit', href: '/visit' },
      { label: 'Live prayer', href: prayerUrl },
      ...(oneUrl ? [{ label: 'PLCC ONE', href: oneUrl }, howToLink(oneUrl)] : []),
      { label: 'Ka Links', href: '/huddles' },
      { label: 'Give', href: 'https://give.plccone.org/' },
      { label: 'Events', href: '/events' },
    ],
    explore: [
      { label: 'About', href: '/about' },
      { label: 'Join a Ministry', href: '/ministries' },
      { label: 'Messages', href: '/sermons' },
      { label: 'Bible', href: '/bible' },
      { label: 'Gallery', href: '/gallery' },
      { label: 'Beliefs', href: '/beliefs' },
      { label: 'Leadership', href: '/leadership' },
      { label: 'Contact', href: '/contact' },
    ],
    follow: [
      { label: church.youtubeLabel, href: church.youtube },
      { label: church.tiktokLabel, href: church.tiktok },
      { label: 'WhatsApp', href: church.whatsapp },
    ],
  } satisfies Record<string, NavLink[]>;
}
