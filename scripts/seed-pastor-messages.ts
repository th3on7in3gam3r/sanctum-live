/**
 * Publish Pastor GraceLove Hiire's YouTube messages on the PLCC website (/sermons).
 *
 * The same list is seeded into PLCC Canaan's `videos` table (Supabase) for the Video Hub.
 * This script writes the website's own `Sermon` table.
 *
 *   npm run seed:pastor-messages             # write
 *   npm run seed:pastor-messages -- --dry-run
 *
 * Safe to re-run. For each video:
 *   - not on the site yet          → created as PUBLISHED
 *   - pulled in by the YouTube cron as DRAFT → published (title/speaker edits kept)
 *   - already PUBLISHED            → left alone
 *   - dismissed in the CMS (IgnoredVideo) → skipped and reported
 */
import 'dotenv/config';
import { hqThumbnail, kampalaDay, parseSermonTitle, youtubeId } from '../shared/youtube.ts';
import { getPrisma } from '../server/prisma.ts';

const prisma = getPrisma();
if (!prisma) throw new Error('DATABASE_URL is not configured');

const ORG_SLUG = process.env.ORG_SLUG || 'promised-land-christian-center';
const FALLBACK_SPEAKER = 'Pastor GraceLove Hiire';
const DRY_RUN = process.argv.includes('--dry-run');

const PASTOR_MESSAGES: Array<{ title: string; url: string; seriesName: string }> = [
  { title: 'Fire To Every Witch | Midnight Watch Prayers | Ps. Grace Love Hiire', url: 'https://www.youtube.com/watch?v=oLfVZbQ1qho', seriesName: 'Midnight Watch Prayers' },
  { title: 'Blotting Out Every Evil Ordinance | Colossians 2:14 | Midnight Watch Prayers | Ps. Grace Love Hiire', url: 'https://www.youtube.com/watch?v=5PRJ6ETOF-c', seriesName: 'Midnight Watch Prayers' },
  { title: 'Suffer Not A Witch To Live | Midnight Watch Prayer | Exodus 22:18 | Ps. Grace Love Hiire', url: 'https://www.youtube.com/watch?v=Tx3kWFwmxjU', seriesName: 'Midnight Watch Prayers' },
  { title: 'Arise And Contend Oh, Lord! | Midnight Warfare | Monday 9th November 2026', url: 'https://www.youtube.com/watch?v=Sv0UklIhKXg', seriesName: 'Midnight Warfare' },
  { title: 'Midnight Watch Warfare Prayers | 7th November 2026 | Pastor Grace Love Hiire | PLCC', url: 'https://www.youtube.com/watch?v=be_HPcY8DYM', seriesName: 'Midnight Watch Warfare' },
  { title: 'Deep repentance | Upper Room Prayers | Pastor Grace Love Hiire', url: 'https://www.youtube.com/watch?v=FfcJsvnAA7k', seriesName: 'Upper Room Prayers' },
  { title: 'Power of The Blood of Jesus | Revelation 12:11 | Pr. Grace Love', url: 'https://www.youtube.com/watch?v=IQ6FFhpx9q8', seriesName: 'Upper Room' },
  { title: 'Your Enemy Shall Fall by the Sword | Leviticus 26:7 | Upper Room Service | Pr. Grace Love Hiire', url: 'https://www.youtube.com/watch?v=TTf_E4-eM6g', seriesName: 'Upper Room Service' },
  { title: "Victory Over Infertility | Pr. Grace Love's Testimony", url: 'https://www.youtube.com/watch?v=xMMmVSjuw9U', seriesName: 'Testimony' },
  { title: 'Forget the Former Things — God Is Doing a New Thing | Isaiah 43:18–19 | Upper Room | Ps. Grace Love', url: 'https://www.youtube.com/watch?v=WkwirFy18H0', seriesName: 'Upper Room' },
  { title: 'Prayer for Favour | Midnight Watch Prayers | Pastor Grace Love Hiire', url: 'https://www.youtube.com/watch?v=o6ATKGIxf84', seriesName: 'Midnight Watch Prayers' },
  { title: 'Uprooting Every Plant Not Planted by God | Matthew 15:13 | Pastor Grace Love Hiire', url: 'https://www.youtube.com/watch?v=OSrmtgFPYKo', seriesName: 'Upper Room' },
  { title: 'Warfare Prayers Against Dreams of the Dead | Job 7:9 | Upper Room Prayers | Ps. Grace Love Hiire', url: 'https://www.youtube.com/watch?v=D9YENUvaIPE', seriesName: 'Upper Room Prayers' },
  { title: 'I Will Put an End to This Proverb | Ezekiel 12:23 | Upper Room Prayers | Pastor Grace Love Hiire', url: 'https://www.youtube.com/watch?v=P7p6MxwsLKk', seriesName: 'Upper Room Prayers' },
  { title: 'The Power of the Blood of Jesus (Part 2) | Upper Room Prayers | Ps. Grace Love', url: 'https://www.youtube.com/watch?v=1HU3dQ7Z3lg', seriesName: 'Upper Room Prayers' },
];

/** Upload day from the watch page, as a Kampala calendar date. Null if YouTube can't be reached. */
async function uploadDay(url: string): Promise<Date | null> {
  try {
    const page = await fetch(url, { signal: AbortSignal.timeout(8000), headers: { 'user-agent': 'Mozilla/5.0' } });
    const html = await page.text();
    const uploaded = html.match(/itemprop="(?:datePublished|uploadDate)" content="(\d{4}-\d{2}-\d{2})/)?.[1]
      || html.match(/"(?:uploadDate|publishDate|datePublished)":"(\d{4}-\d{2}-\d{2})/)?.[1];
    return uploaded ? new Date(`${kampalaDay(`${uploaded}T12:00:00.000Z`)}T00:00:00.000Z`) : null;
  } catch {
    return null;
  }
}

async function main() {
  const organization = await prisma!.organization.findUnique({
    where: { slug: ORG_SLUG },
    select: { id: true, defaultSermonSpeaker: true, speakerAliases: true },
  });
  if (!organization) throw new Error(`No organization with slug ${ORG_SLUG}.`);

  const knownSpeakers = { defaultSpeaker: organization.defaultSermonSpeaker, aliases: organization.speakerAliases };
  const fallbackSpeaker = organization.defaultSermonSpeaker?.trim() || FALLBACK_SPEAKER;
  const ids = PASTOR_MESSAGES.map((m) => youtubeId(m.url)).filter((id): id is string => Boolean(id));

  const [existing, ignored] = await Promise.all([
    prisma!.sermon.findMany({
      where: { organizationId: organization.id, youtubeVideoId: { in: ids } },
      select: { id: true, youtubeVideoId: true, status: true },
    }),
    prisma!.ignoredVideo.findMany({
      where: { organizationId: organization.id, youtubeVideoId: { in: ids } },
      select: { youtubeVideoId: true },
    }),
  ]);
  const byVideo = new Map(existing.map((row) => [row.youtubeVideoId, row]));
  const ignoredIds = new Set(ignored.map((row) => row.youtubeVideoId));

  const counts = { created: 0, published: 0, alreadyLive: 0, ignored: 0 };
  for (const message of PASTOR_MESSAGES) {
    const videoId = youtubeId(message.url);
    if (!videoId) {
      console.warn(`  bad link, skipped: ${message.url}`);
      continue;
    }
    const label = message.title.slice(0, 70);

    if (ignoredIds.has(videoId)) {
      counts.ignored += 1;
      console.log(`  dismissed in the CMS, skipped: ${label}`);
      continue;
    }

    const row = byVideo.get(videoId);
    if (row?.status === 'PUBLISHED') {
      counts.alreadyLive += 1;
      console.log(`  already live: ${label}`);
      continue;
    }
    if (row) {
      counts.published += 1;
      console.log(`  publish draft: ${label}`);
      if (!DRY_RUN) {
        await prisma!.sermon.update({
          where: { id: row.id },
          data: { status: 'PUBLISHED', isPublished: true, isPlaceholder: false },
        });
      }
      continue;
    }

    const parsed = parseSermonTitle(message.title, knownSpeakers, [message.seriesName]);
    const preachedOn = (await uploadDay(message.url))
      ?? new Date(`${kampalaDay(new Date().toISOString())}T00:00:00.000Z`);
    counts.created += 1;
    console.log(`  add: ${label}`);
    if (DRY_RUN) continue;
    try {
      await prisma!.sermon.create({
        data: {
          organizationId: organization.id,
          title: parsed.title,
          sourceTitle: message.title,
          speaker: parsed.speaker || fallbackSpeaker,
          seriesName: parsed.seriesName || message.seriesName,
          scripture: parsed.scripture,
          preachedOn,
          youtubeUrl: `https://www.youtube.com/watch?v=${videoId}`,
          youtubeVideoId: videoId,
          thumbnailUrl: hqThumbnail(videoId),
          isPublished: true,
          status: 'PUBLISHED',
          isPlaceholder: false,
        },
      });
    } catch (error) {
      // The YouTube cron may have inserted it a moment ago; publish that row instead.
      if (error && typeof error === 'object' && 'code' in error && (error as { code: string }).code === 'P2002') {
        await prisma!.sermon.updateMany({
          where: { organizationId: organization.id, youtubeVideoId: videoId },
          data: { status: 'PUBLISHED', isPublished: true, isPlaceholder: false },
        });
      } else {
        throw error;
      }
    }
  }

  console.log(
    `\n${DRY_RUN ? '[dry run] ' : ''}added ${counts.created}, published ${counts.published} draft(s), `
    + `${counts.alreadyLive} already live, ${counts.ignored} dismissed.`,
  );
  if (counts.ignored) {
    console.log('Dismissed videos stay hidden on purpose. Un-dismiss them in the CMS if they should show.');
  }
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma!.$disconnect();
  });
