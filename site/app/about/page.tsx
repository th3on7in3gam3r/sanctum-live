import Image from 'next/image';
import Link from 'next/link';
import { ChurchPrograms } from '@/components/home/ChurchPrograms';
import { GlowPhoto } from '@/components/GlowPhoto';
import { cmsMetadata, loadCmsPage } from '@/components/CmsArticle';
import {
  ArrowIcon,
  BookIcon,
  BroadcastIcon,
  CalendarIcon,
  EyeIcon,
  SeedlingArt,
  TargetIcon,
  beliefIcon,
} from '@/components/page/AboutArt';
import { getPage, listLeaders, type PublicLeader } from '@/lib/api';
import { prayerJoinUrl } from '@/lib/env';
import { hasPoster, posterAspect, isPastor, leaderBio, leaderPhotoUrl, leaderSocials, withBuiltInLeaders, type LeaderSocial } from '@/lib/leaders';
import { pastoralBiographies } from '@/lib/pastoralBiographies';
import { firstParagraph, headingPairs } from '@/lib/pages';
import { getDictionary } from '@/lib/locale';
import { label } from '@/lib/i18n';

export async function generateMetadata() {
  return cmsMetadata('about', 'About Promised Land Christian Center.');
}

/** Centered "— WHO WE ARE —" eyebrow with gold rules either side. */
function RuledEyebrow({ children, color }: { children: React.ReactNode; color?: string }) {
  return (
    <p className="eyebrow flex items-center justify-center gap-4" style={color ? { color } : undefined}>
      <span aria-hidden="true" className="h-px w-10 bg-gold/70 sm:w-20" />
      {children}
      <span aria-hidden="true" className="h-px w-10 bg-gold/70 sm:w-20" />
    </p>
  );
}

const socialPaths: Record<LeaderSocial['kind'], React.ReactNode> = {
  youtube: <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.2 3.6-6.2 3.6z" />,
  tiktok: <path d="M16.6 2h-3.4v13.4a2.9 2.9 0 1 1-2-2.8V9.1a6.3 6.3 0 1 0 5.4 6.3V8.6a8 8 0 0 0 4.4 1.4V6.6a4.6 4.6 0 0 1-4.4-4.6z" />,
  whatsapp: <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3a.5.5 0 0 0 0-.5c0-.1-.6-1.4-.8-1.9s-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.6 11.6 0 0 0 4.4 3.9c1.6.7 2.3.8 3.1.6a2.7 2.7 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .2-1.2c-.1-.1-.3-.2-.6-.3z" />,
};

function LeaderSocials({ leader, center = false }: { leader: PublicLeader; center?: boolean }) {
  const links = leaderSocials(leader);
  if (!links.length) return null;
  return (
    <ul className={`mt-4 flex gap-2 ${center ? 'justify-center' : ''}`}>
      {links.map((link) => (
        <li key={link.kind}>
          <a
            href={link.href}
            aria-label={link.label}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 text-gold-ink transition hover:border-gold-ink hover:bg-gold-ink hover:text-white"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-[18px] w-[18px]" aria-hidden="true">
              {socialPaths[link.kind]}
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}

function LeaderCard({ leader, compact = false }: { leader: PublicLeader; compact?: boolean }) {
  const bio = leaderBio(leader);

  // Church posters already show the name and title, so the whole poster is shown and the text below it
  // keeps only the bio and links (name and role stay for screen readers and search).
  if (hasPoster(leader)) {
    return (
      <article className="group flex h-full flex-col text-center">
        <div
          className={`relative w-full ${posterAspect(leader)} overflow-hidden rounded-2xl bg-forest-900 shadow-[0_20px_45px_-22px_rgba(13,26,20,0.45)] ring-1 ring-ink/10 transition duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_28px_55px_-22px_rgba(13,26,20,0.5)]`}
        >
          <Image
            src={leaderPhotoUrl(leader) as string}
            alt={`${leader.name}, ${leader.role}`}
            fill
            sizes={compact ? '(min-width: 1024px) 270px, (min-width: 480px) 45vw, 320px' : '(min-width: 640px) 380px, 90vw'}
            className="object-cover"
          />
        </div>
        <h3 className="sr-only">{leader.name}</h3>
        <p className="sr-only">{leader.role}</p>
        {bio ? (
          <p className={`mx-auto mt-5 max-w-xs leading-relaxed text-ink/70 ${compact ? 'text-[14px]' : 'text-[15.5px]'}`}>{bio}</p>
        ) : null}
        <LeaderSocials leader={leader} center />
      </article>
    );
  }

  return (
    <article className="group flex h-full flex-col text-center">
      <GlowPhoto
        src={leaderPhotoUrl(leader)}
        alt={leader.name}
        sizes={compact ? '270px' : '380px'}
        className="aspect-[2/3] w-full rounded-2xl shadow-[0_20px_45px_-22px_rgba(13,26,20,0.45)] ring-1 ring-ink/10"
      />
      <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-gold-ink">{leader.role}</p>
      <h3 className={`font-display mt-1.5 leading-tight tracking-[-0.01em] text-ink ${compact ? 'text-[22px]' : 'text-[28px]'}`}>
        {leader.name}
      </h3>
      {bio ? <p className="mx-auto mt-3 max-w-xs text-[14px] leading-relaxed text-ink/70">{bio}</p> : null}
      <LeaderSocials leader={leader} center />
    </article>
  );
}

export default async function AboutPage() {
  const [about, beliefs, cmsLeaders, { locale, t }] = await Promise.all([
    loadCmsPage('about'),
    getPage('beliefs'),
    listLeaders(),
    getDictionary(),
  ]);
  const a = t.pages.about;
  // Text written in Canaan is English; other languages use the translated versions we have.
  const translated = locale !== 'en';
  const story = headingPairs(about, ['Mission', 'Vision', 'Story']);
  const mission = story.find((item) => item.title === 'Mission');
  const vision = story.find((item) => item.title === 'Vision');
  const origin = story.find((item) => item.title === 'Story');
  const beliefCells = headingPairs(beliefs).slice(0, 4);

  const leaders = withBuiltInLeaders(cmsLeaders);
  const pastors = leaders.filter(isPastor);
  const team = leaders.filter((leader) => !isPastor(leader));

  const missionText = translated ? t.story.missionText : mission?.text || t.story.missionText;
  const visionText = translated ? t.story.visionText : vision?.text || t.story.visionText;
  const storyText = translated ? t.story.body : origin?.text || t.story.body;
  // The designed banner has its words painted in English (buttons are real links on top), so it shows for English on tablets and computers.
  // Phones (where painted words get too small) and Luganda/Kiswahili get the built hero underneath.
  const showBanner = !translated;

  return (
    <>
      {/* ── Hero banner (designed artwork) ───────────────────── */}
      {showBanner ? (
        <section className="hidden bg-forest-900 md:block">
          <div className="relative mx-auto aspect-[2/1] w-full max-w-[1774px]">
            <Image
              src="/about-hero-v2.webp"
              alt="A church member warmly greets a visitor at the doors of Promised Land Christian Center"
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
            <h1 className="sr-only">{a.titleA} {a.titleB}</h1>
            <p className="sr-only">{firstParagraph(about)}</p>
            {/* Real buttons, placed under the words in the artwork and scaled with it. */}
            <div className="absolute left-[7.2%] top-[62.5%] flex gap-[1.4vw] min-[1774px]:gap-6">
              <Link
                href="/visit"
                className="inline-flex items-center gap-[0.6em] rounded-full bg-[#f0c043] px-[1.6em] py-[0.8em] text-[clamp(14px,1.3vw,22px)] font-semibold text-forest-900 shadow-[0_6px_20px_rgba(0,0,0,0.25)] transition hover:bg-gold-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-light"
              >
                {a.visitCta} <ArrowIcon className="h-[1.1em] w-[1.1em]" />
              </Link>
              <Link
                href="/ministries"
                className="inline-flex items-center rounded-full border-2 border-white/90 px-[1.6em] py-[0.8em] text-[clamp(14px,1.3vw,22px)] font-semibold text-white transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-light"
              >
                {label(t, 'Join a Ministry')}
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      {/* ── Hero (built: phones and other languages) ─────────── */}
      <section className={`relative overflow-hidden bg-forest-900 text-on-dark ${showBanner ? 'md:hidden' : ''}`}>
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(circle at 12% 0%, rgba(201,163,90,0.18), transparent 40%), linear-gradient(180deg, #1d372c 0%, #12231c 60%, #0d1a14 100%)' }}
        />
        {/* Photo bleeds off the right edge; a soft curve and gold sweep separate it from the words. */}
        <div
          className="about-hero-photo relative h-72 min-[900px]:absolute min-[900px]:inset-y-0 min-[900px]:right-0 min-[900px]:h-full min-[900px]:w-[56%]"
        >
          <GlowPhoto src={about.heroImageUrl || '/warm-welcome.jpg'} alt="" priority sizes="(min-width: 900px) 56vw, 100vw" className="h-full w-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-900/70 to-transparent min-[900px]:bg-gradient-to-r min-[900px]:from-forest-900/50 min-[900px]:via-transparent" />
        </div>
        <svg
          viewBox="0 0 1200 520"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 hidden h-full w-full min-[900px]:block"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="about-sweep" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor="#e4c98f" stopOpacity="0" />
              <stop offset="0.35" stopColor="#e4c98f" stopOpacity="0.9" />
              <stop offset="1" stopColor="#c9a35a" stopOpacity="0.2" />
            </linearGradient>
          </defs>
          <path d="M-20 470C220 520 470 470 560 300S640 40 760 -20" stroke="url(#about-sweep)" strokeWidth="4" fill="none" />
          <path d="M-20 490C240 540 500 490 590 315S670 55 790 -10" stroke="url(#about-sweep)" strokeWidth="1.5" fill="none" opacity=".5" />
        </svg>

        <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 min-[900px]:py-24">
          <div className="max-w-xl min-[900px]:max-w-[47%]">
            <p className="eyebrow flex items-center gap-3">
              {a.eyebrow}
              <span aria-hidden="true" className="h-px w-12 bg-gold/70" />
            </p>
            <h1 className="font-display mt-4 text-[clamp(44px,5.2vw,72px)] font-light leading-[0.98] tracking-[-0.03em]">
              {a.titleA}
              <br />
              <em className="italic text-gold-light">{a.titleB}</em>
            </h1>
            <p className="mt-6 max-w-md text-[18px] leading-relaxed text-[#CFC6B2]">
              {translated ? t.story.missionText : firstParagraph(about)}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/visit" className="site-button bg-gold px-6 text-forest-900 transition hover:bg-gold-light">
                {a.visitCta} <ArrowIcon className="h-4 w-4" />
              </Link>
              <Link href="/ministries" className="site-button border border-on-dark/80 px-6 text-on-dark transition hover:bg-white/10">
                {label(t, 'Join a Ministry')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Mission & Vision + Our story ─────────────────────── */}
      <section className="bg-cream px-4 py-20 text-ink sm:px-6" style={{ background: 'linear-gradient(180deg, #f5f1e8 0%, #f5eedd 100%)' }}>
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <RuledEyebrow>{a.whoWeAre}</RuledEyebrow>
            <h2 className="font-display mt-3 text-[clamp(38px,4.6vw,54px)] font-light leading-none tracking-[-0.02em]">
              {a.missionVision}
            </h2>
          </div>

          <div className="mt-12 grid gap-5 min-[900px]:grid-cols-2">
            {[
              { title: a.mission, text: missionText, Icon: TargetIcon },
              { title: a.vision, text: visionText, Icon: EyeIcon },
            ].map(({ title, text, Icon }) => (
              <article key={title} className="flex gap-5 rounded-[22px] border border-ink/[0.06] bg-white/80 p-7 shadow-[0_18px_40px_rgba(22,37,31,0.07)]">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-forest-900 text-gold-light shadow-[0_8px_20px_rgba(13,26,20,0.25)]">
                  <Icon className="h-7 w-7" />
                </span>
                <div>
                  <h3 className="font-display text-[26px] font-light tracking-[-0.01em]">{title}</h3>
                  <p className="mt-2 text-[16px] leading-relaxed text-ink/75">{text}</p>
                </div>
              </article>
            ))}
          </div>

          <article className="mt-14 grid items-center gap-8 min-[900px]:grid-cols-[minmax(0,300px)_1fr] min-[900px]:gap-12">
            <div className="overflow-hidden rounded-[22px] shadow-[0_18px_40px_rgba(22,37,31,0.15)]">
              <SeedlingArt className="block h-auto w-full" />
            </div>
            <div className="border-gold/70 min-[900px]:border-l min-[900px]:pl-10">
              <h3 className="font-display text-[clamp(34px,3.6vw,44px)] font-light leading-none tracking-[-0.02em]">{a.ourStory}</h3>
              <p className="font-display mt-3 text-xl italic text-gold-ink">{a.storyLede}</p>
              <p className="mt-4 text-[17px] leading-[1.75] text-ink/80">{storyText}</p>
            </div>
          </article>
        </div>
      </section>

      <ChurchPrograms locale={locale} />

      {/* ── Leadership ───────────────────────────────────────── */}
      <section className="border-y border-ink/10 bg-white px-4 py-20 text-ink sm:px-6 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <RuledEyebrow color="var(--color-gold-ink)">{label(t, 'Leadership')}</RuledEyebrow>
            <h2 className="font-display mt-3 text-[clamp(36px,4.4vw,52px)] font-light leading-tight tracking-[-0.02em]">
              {a.shepherdsA} <em className="italic text-gold-ink">{a.shepherdsB}</em>
            </h2>
          </div>

          {pastors.length ? (
            <ul className={`mx-auto mt-14 grid gap-10 sm:gap-12 ${pastors.length > 1 ? 'max-w-3xl sm:grid-cols-2' : 'max-w-sm'}`}>
              {pastors.map((leader) => (
                <li key={leader.id} className="mx-auto w-full max-w-[380px]">
                  <LeaderCard leader={leader} />
                </li>
              ))}
            </ul>
          ) : null}

          <div className="mt-10 flex justify-center">
            <Link href="/leadership" className="site-button gap-2 bg-forest-900 px-6 text-on-dark hover:bg-forest-900/90">
              {a.meetPastorApostle} <ArrowIcon className="h-4 w-4" />
            </Link>
          </div>

          <div className="mx-auto mt-12 max-w-3xl space-y-4">
            {pastoralBiographies.map(({ name, role, sections }) => (
              <details key={name} className="rounded-2xl border border-ink/10 bg-white text-left">
                <summary className="cursor-pointer rounded-2xl px-5 py-4 font-semibold text-gold-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-7">
                  Read the biography of {name}
                </summary>
                <div className="space-y-7 px-5 pb-6 text-[15.5px] leading-relaxed text-ink/80 sm:px-7">
                  <p className="font-semibold text-ink">{role}</p>
                  {sections.map(({ heading, blocks }) => (
                    <section key={heading} className="space-y-3">
                      <h3 className="font-display text-2xl text-ink">{heading}</h3>
                      {blocks.map((block) => Array.isArray(block) ? (
                        <ul key={block[0]} className="list-disc space-y-1 pl-6">
                          {block.map((item) => <li key={item}>{item}</li>)}
                        </ul>
                      ) : <p key={block}>{block}</p>)}
                    </section>
                  ))}
                </div>
              </details>
            ))}
          </div>

          {team.length ? (
            <div className="mt-20">
              <p className="flex items-center gap-4 text-[12px] font-semibold uppercase tracking-[0.22em] text-ink/55">
                <span aria-hidden="true" className="h-px flex-1 bg-ink/10" />
                {a.servingAlongside}
                <span aria-hidden="true" className="h-px flex-1 bg-ink/10" />
              </p>
              <ul className={`mx-auto mt-12 grid max-w-xs gap-x-6 gap-y-12 min-[480px]:max-w-2xl min-[480px]:grid-cols-2 ${team.length % 3 === 0 && team.length % 4 !== 0 ? 'lg:mx-auto lg:max-w-5xl lg:grid-cols-3 lg:gap-x-10' : 'lg:max-w-none lg:grid-cols-4'}`}>
                {team.map((leader) => (
                  <li key={leader.id}>
                    <LeaderCard leader={leader} compact />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </section>

      {/* ── Rooted in the Word ───────────────────────────────── */}
      {beliefCells.length ? (
        <section className="bg-cream-50 px-4 py-16 text-ink sm:px-6">
          <div className="mx-auto grid max-w-6xl gap-10 min-[1000px]:grid-cols-[260px_1fr] min-[1000px]:items-center">
            <div>
              <BookIcon className="h-14 w-14 text-gold-ink" />
              <h2 className="font-display mt-4 text-[clamp(32px,3.4vw,42px)] font-light leading-tight tracking-[-0.02em]">{a.rooted}</h2>
              <Link href="/beliefs" className="mt-3 inline-block font-semibold text-gold-ink hover:underline">
                {a.fullStatement}
              </Link>
            </div>
            <ul className="grid grid-cols-2 gap-y-10 min-[760px]:grid-cols-4">
              {beliefCells.map((cell, index) => {
                const Icon = beliefIcon(cell.title, index);
                return (
                  <li
                    key={cell.title}
                    className={`px-4 text-center ${index > 0 ? 'min-[760px]:border-l min-[760px]:border-ink/10' : ''} ${index % 2 === 1 ? 'border-l border-ink/10 min-[760px]:border-l' : ''}`}
                  >
                    <Icon className="mx-auto h-10 w-10 text-forest-900" />
                    <p className="mt-3 text-[17px] font-semibold">{cell.title}</p>
                    <p className="mt-2 line-clamp-4 text-[14px] leading-relaxed text-ink/70">{cell.text}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      ) : null}

      {/* ── Come and see ─────────────────────────────────────── */}
      <section className="relative overflow-hidden px-4 py-14 text-on-dark sm:px-6" style={{ background: 'linear-gradient(180deg, #d9a54a 0%, #9c7a35 38%, #2c4a33 70%, #12231c 100%)' }}>
        <svg viewBox="0 0 1200 200" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-3/4 w-full" aria-hidden="true">
          <path d="M0 120c120-40 240-60 380-30s250 40 400 0 300-50 420-20v130H0z" fill="#2a4630" opacity=".7" />
          <path d="M0 150c160-30 300-20 450 5s300 20 450-10 220-20 300-5v60H0z" fill="#17301f" />
        </svg>
        <div className="relative mx-auto flex max-w-6xl flex-col items-start gap-6 min-[900px]:flex-row min-[900px]:items-center min-[900px]:justify-between">
          <h2 className="font-display text-[clamp(34px,4vw,48px)] font-light leading-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)]">{a.comeSee}</h2>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/visit" className="site-button bg-gold px-6 text-forest-900 shadow-lg transition hover:bg-gold-light">
              <CalendarIcon className="h-5 w-5" /> {t.hero.planVisit}
            </Link>
            <a href={prayerJoinUrl()} className="site-button border border-on-dark/80 bg-forest-900/30 px-6 text-on-dark backdrop-blur transition hover:bg-white/10">
              <BroadcastIcon className="h-5 w-5" /> {a.joinLive}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
