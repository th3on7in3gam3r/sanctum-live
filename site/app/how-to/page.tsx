import type { Metadata } from 'next';
import { PageHero } from '@/components/page/PageHero';
import { YoutubeFacade } from '@/components/YoutubeFacade';
import { listHowToVideos, type HowToVideo } from '@/lib/api';
import { church } from '@/lib/church';
import { plccOneUrl } from '@/lib/env';
import { formatKampala } from '@/lib/format';
import { getDictionary } from '@/lib/locale';
import { fill } from '@/lib/i18n';

export const metadata: Metadata = {
  title: 'How To',
  description: 'Step-by-step videos: how to create your PLCC ONE account and sign in. No account needed to watch.',
};

/** Picks up new videos and go-live times within two minutes. */
export const revalidate = 120;

function isLive(video: HowToVideo, now: number) {
  return Boolean(video.videoUrl) && (!video.availableAt || Date.parse(video.availableAt) <= now);
}

export default async function HowToPage() {
  const [{ t }, videos] = await Promise.all([getDictionary(), listHowToVideos()]);
  const h = t.howToPage;
  const now = Date.now();
  const oneUrl = plccOneUrl();

  return (
    <>
      <PageHero variant="centered" eyebrow={h.eyebrow} title={h.title} lede={h.lede} />
      <section className="bg-cream px-4 py-12 text-ink sm:px-6">
        <div className="mx-auto max-w-6xl space-y-12">
          {videos.length ? (
            <ul className="grid gap-10 min-[900px]:grid-cols-2">
              {videos.map((video) => {
                const live = isLive(video, now);
                return (
                  <li key={video.id} className="flex flex-col gap-4">
                    {live ? (
                      <YoutubeFacade url={video.videoUrl} title={video.title} />
                    ) : (
                      <div className="relative flex aspect-video flex-col justify-end overflow-hidden rounded-2xl bg-forest-950 p-6 text-cream">
                        <span className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-gold px-3.5 py-1.5 text-sm font-extrabold text-ink">
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <circle cx="12" cy="12" r="10" />
                            <path d="M12 6v6l4 2" />
                          </svg>
                          {h.comingSoon}
                        </span>
                        <p className="text-[13px] font-extrabold tracking-[0.2em] text-gold">PLCC ONE</p>
                        <p className="font-display mt-2 text-2xl leading-tight sm:text-3xl">{video.title}</p>
                        {video.availableAt ? (
                          <p className="mt-3 font-semibold text-gold-light">
                            {fill(h.goesLive, {
                              when: formatKampala(video.availableAt, { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }),
                            })}
                          </p>
                        ) : null}
                      </div>
                    )}
                    <div>
                      {video.episode ? (
                        <p className="text-[13px] font-extrabold uppercase tracking-[0.18em] text-forest-800">
                          {fill(h.episode, { n: String(video.episode).padStart(2, '0') })}
                          {video.duration ? ` · ${video.duration}` : ''}
                        </p>
                      ) : null}
                      <h2 className="font-display mt-1 text-2xl leading-snug">{video.title}</h2>
                      {video.description ? <p className="mt-2 leading-relaxed text-ink/75">{video.description}</p> : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="rounded-3xl border border-dashed border-ink/25 px-6 py-14 text-center">
              <p className="font-display text-3xl">{h.emptyTitle}</p>
              <p className="mt-2 text-ink/70">{h.emptyBody}</p>
            </div>
          )}

          <div className="flex flex-col gap-6 rounded-3xl bg-forest-950 p-8 text-cream min-[900px]:flex-row min-[900px]:items-center min-[900px]:justify-between">
            <div className="max-w-xl">
              <p className="font-display text-3xl">{h.stuckTitle}</p>
              <p className="mt-2 leading-relaxed text-muted-dark">{h.stuckBody}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href={oneUrl} className="site-button min-h-[52px] bg-gold px-6 font-extrabold text-ink">
                {h.create}
              </a>
              <a href={church.whatsapp} className="site-button min-h-[52px] border border-sand/40 px-6 text-on-dark">
                {h.whatsapp}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
