import type { Metadata } from 'next';
import { Fraunces, Manrope } from 'next/font/google';
import { BRAND } from '@plcc/brand/brand';
import { SiteChrome } from '@/components/SiteChrome';
import { getJordanLive, getLive } from '@/lib/api';
import { listServiceTimes } from '@/lib/api';
import { plccOneUrl, prayerJoinUrl, siteEnv } from '@/lib/env';
import { homeStrip } from '@/lib/schedule';
import { staffSignInLink } from '@/lib/nav';
import { getDictionary, languageOffer } from '@/lib/locale';
import { LOCALE_TAGS } from '@/lib/i18n';
import './globals.css';
import PopupAnnouncements from '@/components/PopupAnnouncements';

const fraunces = Fraunces({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-fraunces',
  weight: ['300', '400', '500'],
  style: ['normal', 'italic'],
});

const manrope = Manrope({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-manrope',
  weight: ['400', '600'],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteEnv().siteUrl),
  title: {
    default: BRAND.fullName,
    template: `%s · ${BRAND.fullName}`,
  },
  description: `${BRAND.fullName} in Kampala. Worship, prayer, and community.`,
  // The site has its own English / Luganda / Kiswahili switcher, so browsers should not offer to translate it.
  other: { google: 'notranslate' },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [live, jordanLive, serviceTimes, { locale, t }] = await Promise.all([getLive(), getJordanLive(), listServiceTimes(), getDictionary()]);
  const liveRoom = live?.rooms?.find((room) => room.status === 'LIVE');
  const offer = await languageOffer(locale);
  const prayerUrl = prayerJoinUrl();
  return (
    <html lang={LOCALE_TAGS[locale]} translate="no" className={`${fraunces.variable} ${manrope.variable}`}>
      <body>
        <SiteChrome locale={locale} t={t} offer={offer} prayerUrl={prayerUrl} oneUrl={plccOneUrl()} liveNow={jordanLive || Boolean(liveRoom)} staffLoginUrl={staffSignInLink(siteEnv().sanctumAppUrl).href} serviceStrip={homeStrip(serviceTimes)}>{children}</SiteChrome>
        {/* Pop-up announcements leaders publish in PLCC Canaan (Dec 11 2026). */}
        <PopupAnnouncements endpoint="/api/popups" platform="website" />
      </body>
    </html>
  );
}
