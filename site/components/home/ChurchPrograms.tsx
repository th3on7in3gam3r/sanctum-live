import Link from 'next/link';
import { churchPrograms } from '@/lib/churchPrograms';
import { plccOneProgramUrl } from '@/lib/env';
import type { Locale } from '@/lib/i18n';

export function ChurchPrograms({ locale }: { locale: Locale }) {
  const copy = churchPrograms[locale];
  const programs = [
    { ...copy.sponsorship, href: plccOneProgramUrl('child-sponsorship') },
    { ...copy.building, href: plccOneProgramUrl('building-project') },
    { ...copy.activities, href: plccOneProgramUrl('community-activities') },
  ];

  return (
    <section id="church-programs" className="scroll-mt-24 bg-forest-900 px-4 py-16 text-cream sm:px-6 sm:py-20" aria-labelledby="church-programs-title">
      <div className="mx-auto max-w-6xl">
        <h2 id="church-programs-title" className="font-display text-4xl font-normal sm:text-5xl">{copy.heading}</h2>
        <ul className="mt-8 grid gap-4 md:grid-cols-3">
          {programs.map(({ title, description, action, href }) => (
            <li key={href} className="flex flex-col rounded-[22px] bg-[#fffaf0] p-6 text-ink sm:p-8">
              <h3 className="font-display text-[26px] leading-tight">{title}</h3>
              <p className="mt-3 flex-1 leading-relaxed text-ink/80">{description}</p>
              <Link href={href} className="mt-5 inline-flex min-h-11 items-center gap-2 self-start font-semibold text-gold-ink underline underline-offset-4">
                {action} <span aria-hidden>→</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
