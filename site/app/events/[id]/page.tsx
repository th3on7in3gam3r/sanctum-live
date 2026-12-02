import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CmsImage } from '@/components/CmsImage';
import { JsonLd } from '@/components/JsonLd';
import { PageHero } from '@/components/page/PageHero';
import { PublicForm } from '@/components/PublicForm';
import Link from 'next/link';
import { getEvent, listPublicAlbums } from '@/lib/api';
import { submitRsvp } from '@/lib/actions';
import { getDictionary } from '@/lib/locale';
import { siteEnv } from '@/lib/env';
import { eventJsonLd, eventWhen } from '@/lib/jsonld';

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const event = await getEvent(id);
  if (!event) return { title: 'Event' };
  return {
    title: event.title,
    description: event.description || `${event.title} at ${event.location}.`,
    openGraph: event.imageUrl ? { images: [{ url: event.imageUrl }] } : undefined,
  };
}

export default async function EventDetailPage({ params }: Params) {
  const { id } = await params;
  const [event, { t }] = await Promise.all([getEvent(id), getDictionary()]);
  if (!event) notFound();
  // Canaan events (id "canaan-…") have no CMS row, so no linked albums.
  const albums = event.id.startsWith('canaan-')
    ? { albums: [] as Awaited<ReturnType<typeof listPublicAlbums>>['albums'] }
    : await listPublicAlbums(`?eventId=${event.id}`).catch(() => ({ albums: [] as Awaited<ReturnType<typeof listPublicAlbums>>['albums'] }));

  return (
    <article>
      <JsonLd data={eventJsonLd(event, `${siteEnv().siteUrl}/events/${event.id}`)} />
      <PageHero fitTitle variant="split" eyebrow={t.pages.events.event} title={event.title} lede={eventWhen(event)} photo={event.imageUrl} photoFit="contain" />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 min-[900px]:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4 text-lg leading-relaxed">
          <p className="font-semibold">{event.location}</p>
          {event.prayerRoom ? <p className="text-gold-ink">{t.pages.events.alsoLive}</p> : null}
          {event.imageUrl ? <CmsImage natural src={event.imageUrl} alt={event.title} sizes="(min-width: 900px) 640px, 100vw" className="rounded-2xl" /> : null}
          {event.description ? <p className="whitespace-pre-wrap">{event.description}</p> : null}
          {albums.albums.length ? (
            <div>
              <h2 className="font-display text-3xl">{t.pages.events.photos}</h2>
              <div className="mt-3 flex flex-wrap gap-3">
                {albums.albums.map((album) => <Link key={album.id} href={`/gallery/${album.slug}`} className="underline">{album.title}</Link>)}
              </div>
            </div>
          ) : null}
          <a href={`/events/${event.id}/calendar`} className="site-button border border-ink text-ink">{t.rsvp.calendar}</a>
        </div>
        {event.rsvpEnabled ? (
          <section id="rsvp" className="space-y-3">
            <h2 className="font-display text-4xl font-normal">{t.rsvp.heading}</h2>
            <PublicForm
              action={submitRsvp}
              formId="rsvp"
              t={t}
              submitLabel={t.rsvp.save}
              hidden={{ eventId: event.id }}
              fields={[
                { name: 'name', label: t.form.name, required: true },
                { name: 'phone', label: t.form.phone, type: 'tel', required: true },
                { name: 'count', label: t.rsvp.howMany, type: 'number', min: 1, max: 20, required: true, defaultValue: '1' },
              ]}
            />
          </section>
        ) : null}
      </div>
    </article>
  );
}
