import Image from 'next/image';
import type { Metadata } from 'next';
import { label, type Locale } from '@/lib/i18n';
import { getDictionary } from '@/lib/locale';
import { pastoralBiographies } from '@/lib/pastoralBiographies';

export const metadata: Metadata = {
  title: 'Pastor & Apostle',
  description: 'Meet Pastor Grace Love Hiire and Apostle Kennedy Hiire, the founders of Promised Land Christian Center.',
};

const copy = {
  en: {
    introduction: 'Meet the founders of Promised Land Christian Center and learn how prayer, discipleship, worship, and missions shape their ministry.',
    read: 'Read biography',
    close: 'Close biography',
    summaries: [
      'Pastor Grace serves through prayer, discipleship, and mentorship, with a heart for supporting women and families.',
      'Apostle Kennedy serves through biblical teaching, worship, evangelism, and strengthening churches.',
    ],
  },
  lg: {
    introduction: 'Manya abatandisi ba Promised Land Christian Center n’engeri gye baweereza okuyita mu kusaba, okuyigiriza abayigirizwa, okusinza n’okubuulira Enjiri.',
    read: 'Soma ebifa ku bulamu bwe',
    close: 'Ggalawo',
    summaries: [
      'Pastor Grace aweereza okuyita mu kusaba, okuyigiriza n’okulungamya, ng’ayamba abakyala n’amaka.',
      'Apostle Kennedy aweereza okuyita mu kuyigiriza Bayibuli, okusinza, okubuulira Enjiri n’okunyweza amakanisa.',
    ],
  },
  sw: {
    introduction: 'Kutana na waanzilishi wa Promised Land Christian Center na ujifunze jinsi sala, uanafunzi, ibada na umisheni vinavyoongoza huduma yao.',
    read: 'Soma wasifu',
    close: 'Funga wasifu',
    summaries: [
      'Pastor Grace anahudumu kupitia sala, uanafunzi na ushauri, akiwasaidia wanawake na familia.',
      'Apostle Kennedy anahudumu kupitia mafundisho ya Biblia, ibada, uinjilisti na kuimarisha makanisa.',
    ],
  },
} satisfies Record<Locale, { introduction: string; read: string; close: string; summaries: [string, string] }>;

const portraits = ['/leader-grace-poster.jpg', '/leader-kennedy-apostle-poster-2.jpg'];

export default async function LeadershipPage() {
  const { locale, t } = await getDictionary();
  const content = copy[locale];
  const { shepherdsA, shepherdsB } = t.pages.about;

  return (
    <div className="bg-[#f7f1e6] text-ink">
      <header className="relative isolate text-center">
        <div className="relative aspect-[3/1] overflow-hidden bg-forest-900 md:absolute md:inset-0 md:aspect-auto" aria-hidden="true">
          <Image src="/leadership-sunrise.webp" alt="" fill priority sizes="100vw" className="object-cover object-right" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent from-60% to-[#f7f1e6] md:from-35%" />
        </div>
        <div className="relative mx-auto max-w-6xl px-5 pb-9 pt-1 sm:px-8 md:py-[4.5rem]">
          <p className="flex items-center justify-center gap-4 text-xs font-extrabold uppercase tracking-[0.24em] text-gold-ink">
            <span className="h-px w-8 bg-gold-ink/60 sm:w-12" aria-hidden="true" />
            {label(t, 'Leadership')}
            <span className="h-px w-8 bg-gold-ink/60 sm:w-12" aria-hidden="true" />
          </p>
          <h1 className="font-display mx-auto mt-4 max-w-5xl text-[clamp(2.5rem,4.85vw,4.25rem)] font-semibold leading-[1.04] tracking-[-0.035em]">
            {shepherdsA} {shepherdsB}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-ink/85 sm:text-lg">{content.introduction}</p>
        </div>
      </header>

      <section className="mx-auto max-w-[1380px] px-4 pb-16 sm:px-8 sm:pb-24" aria-label={label(t, 'Leadership')}>
        <div className="grid items-start gap-5 lg:grid-cols-2 lg:gap-7">
          {pastoralBiographies.map(({ name, role, sections }, index) => (
            <article key={name} className="rounded-[28px] border border-white bg-[#fffaf1] p-4 shadow-[0_16px_40px_-26px_rgba(57,36,12,.38)] sm:p-6">
              <div className="grid gap-5 min-[500px]:grid-cols-[minmax(0,0.82fr)_minmax(0,1fr)] min-[500px]:items-center sm:gap-6">
                <div className="relative mx-auto aspect-[4/5] w-full max-w-[275px] overflow-hidden rounded-[20px] border-b-4 border-gold bg-forest-900">
                  <Image src={portraits[index]} alt="" fill sizes="(min-width: 500px) 275px, 90vw" className="translate-y-[7%] scale-[1.48] object-cover" />
                </div>
                <div>
                  <h2 className="font-display text-[clamp(1.9rem,3.25vw,3.1rem)] font-semibold leading-[1.06] tracking-[-0.035em]">{name}</h2>
                  <p className="mt-3 inline-block rounded-lg bg-[#f1d9a7] px-3 py-1.5 text-sm font-bold text-ink">{role.split(' – ', 1)[0]}</p>
                  <p className="mt-4 text-base leading-relaxed text-ink/85">{content.summaries[index]}</p>
                </div>
              </div>
              <details className="group mt-5">
                <summary className="site-button inline-flex min-h-11 cursor-pointer list-none gap-2 bg-forest-900 px-5 text-cream hover:bg-forest-900/90 [&::-webkit-details-marker]:hidden">
                  <span className="sr-only">{name}: </span>
                  <span className="group-open:hidden">{content.read}</span>
                  <span className="hidden group-open:inline">{content.close}</span>
                  <span aria-hidden="true" className="group-open:hidden">→</span>
                </summary>
                <div lang="en" className="mt-6 space-y-6 border-t border-ink/10 pt-5 text-[15.5px] leading-relaxed text-ink/85">
                  {sections.map(({ heading, blocks }) => (
                    <section key={heading} className="space-y-2.5">
                      <h3 className="font-display text-2xl font-semibold text-ink">{heading}</h3>
                      {blocks.map((block) => Array.isArray(block) ? (
                        <ul key={block[0]} className="list-disc space-y-1 pl-5">
                          {block.map((item) => <li key={item}>{item}</li>)}
                        </ul>
                      ) : <p key={block}>{block}</p>)}
                    </section>
                  ))}
                </div>
              </details>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
