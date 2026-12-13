-- Dec 12 2026: YouTube playlists drive the website's sermon series chips.
-- Each entry: { "id": "PL…", "title": "Upper Room Service", "videoIds": ["…"] }
ALTER TABLE "Organization" ADD COLUMN IF NOT EXISTS "youtubePlaylists" JSONB NOT NULL DEFAULT '[]';
