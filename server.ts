import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CHANNEL_ID = 'UC5HTrSKU4InNX1jjELNdAjA';
const RSS_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
const CACHE_TTL_MS = 5 * 60 * 1000;

interface EpisodeDto {
  videoId: string;
  title: string;
  publishedLabel: string;
  url: string;
  thumbnailUrl: string;
  fallbackImage: string;
  summary: string;
}

const LOCAL_COVERS = [
  '/src/assets/images/yt_YU0lEsI7x5I.jpg',
  '/src/assets/images/yt_JmL1b32Oevo.jpg',
  '/src/assets/images/yt_VXGC1q_kxRM.jpg',
];

const FALLBACK_EPISODES: EpisodeDto[] = [
  {
    videoId: 'YU0lEsI7x5I',
    title: 'How to ACTUALLY Do Body Recomposition',
    publishedLabel: 'Dec 9, 2026',
    url: 'https://www.youtube.com/watch?v=YU0lEsI7x5I',
    thumbnailUrl: '/api/youtube-thumbnail/YU0lEsI7x5I',
    fallbackImage: LOCAL_COVERS[0],
    summary: 'How to structure calories, protein, and lifting progression to drop fat while building muscle.',
  },
  {
    videoId: 'JmL1b32Oevo',
    title: "Hybrid Training Won't Get You In Shape (the truth)",
    publishedLabel: 'Dec 2, 2026',
    url: 'https://www.youtube.com/watch?v=JmL1b32Oevo',
    thumbnailUrl: '/api/youtube-thumbnail/JmL1b32Oevo',
    fallbackImage: LOCAL_COVERS[1],
    summary: 'Why random 5Ks plus unstructured gym sessions stall results—and how to periodise 2 lifts + 2 runs.',
  },
  {
    videoId: 'VXGC1q_kxRM',
    title: 'Getting Lean Is Hard (until you do this)',
    publishedLabel: 'Nov 25, 2026',
    url: 'https://www.youtube.com/watch?v=VXGC1q_kxRM',
    thumbnailUrl: '/api/youtube-thumbnail/VXGC1q_kxRM',
    fallbackImage: LOCAL_COVERS[2],
    summary: 'Practical daily adherence habits and target-setting that take the guesswork out of getting lean.',
  },
];

let cachedEpisodes: EpisodeDto[] = FALLBACK_EPISODES;
let lastFetchedAt = 0;

interface CachedThumb {
  buffer: Buffer;
  contentType: string;
  fetchedAt: number;
}

const thumbnailCache = new Map<string, CachedThumb>();

function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function formatShortDate(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return 'Recent';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function cleanDescription(raw: string): string {
  const noUrls = raw.replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim();
  if (!noUrls) {
    return 'Watch the latest coaching breakdown on the Coached By Jack Rivers YouTube channel.';
  }
  return noUrls.length > 130 ? `${noUrls.slice(0, 127).trimEnd()}...` : noUrls;
}

function parseYouTubeFeed(xml: string): EpisodeDto[] {
  const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) || [];
  const parsed: EpisodeDto[] = [];

  for (let i = 0; i < Math.min(3, entries.length); i++) {
    const entry = entries[i];
    const idMatch = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
    const titleMatch = entry.match(/<title>([\s\S]*?)<\/title>/);
    const publishedMatch = entry.match(/<published>([^<]+)<\/published>/);
    const descMatch = entry.match(/<media:description>([\s\S]*?)<\/media:description>/);

    const videoId = idMatch ? idMatch[1].trim() : '';
    const title = titleMatch ? decodeXmlEntities(titleMatch[1].trim()) : '';
    if (!videoId || !title) continue;

    const matchingFallback = FALLBACK_EPISODES.find((f) => f.videoId === videoId);
    parsed.push({
      videoId,
      title,
      publishedLabel: publishedMatch ? formatShortDate(publishedMatch[1].trim()) : 'Recent',
      url: `https://www.youtube.com/watch?v=${videoId}`,
      thumbnailUrl: `/api/youtube-thumbnail/${encodeURIComponent(videoId)}`,
      fallbackImage: matchingFallback ? matchingFallback.fallbackImage : LOCAL_COVERS[i % LOCAL_COVERS.length],
      summary: matchingFallback
        ? matchingFallback.summary
        : cleanDescription(descMatch ? decodeXmlEntities(descMatch[1]) : ''),
    });
  }

  return parsed.length > 0 ? parsed : FALLBACK_EPISODES;
}

async function fetchYoutubeThumbnail(videoId: string): Promise<CachedThumb | null> {
  const candidates = [
    `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
    `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
  ];

  for (const url of candidates) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4500);
      const response = await fetch(url, {
        headers: { 'User-Agent': 'CoachedByJackRiversLinks/1.0' },
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (response.ok) {
        const arrayBuf = await response.arrayBuffer();
        const buffer = Buffer.from(arrayBuf);
        if (buffer.length > 2000) {
          return {
            buffer,
            contentType: response.headers.get('content-type') || 'image/jpeg',
            fetchedAt: Date.now(),
          };
        }
      }
    } catch {
      // Try next candidate
    }
  }

  return null;
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.get('/api/youtube-episodes', async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const now = Date.now();
    if (now - lastFetchedAt < CACHE_TTL_MS && cachedEpisodes.length > 0) {
      res.json({ episodes: cachedEpisodes, source: 'cache' });
      return;
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4500);
      const response = await fetch(RSS_URL, {
        headers: { 'User-Agent': 'CoachedByJackRiversLinks/1.0' },
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (response.ok) {
        const xml = await response.text();
        cachedEpisodes = parseYouTubeFeed(xml);
        lastFetchedAt = now;
        res.json({ episodes: cachedEpisodes, source: 'live' });
        return;
      }
    } catch {
      // Fall back gracefully to curated episodes
    }

    res.json({ episodes: cachedEpisodes, source: 'fallback' });
  });

  app.get('/api/youtube-thumbnail/:videoId', async (req, res) => {
    const rawId = req.params.videoId || '';
    if (!/^[a-zA-Z0-9_-]{6,20}$/.test(rawId)) {
      res.status(400).send('Invalid video ID');
      return;
    }

    const now = Date.now();
    const cached = thumbnailCache.get(rawId);
    if (cached && now - cached.fetchedAt < CACHE_TTL_MS) {
      res.setHeader('Content-Type', cached.contentType);
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.send(cached.buffer);
      return;
    }

    const fetched = await fetchYoutubeThumbnail(rawId);
    if (fetched) {
      thumbnailCache.set(rawId, fetched);
      res.setHeader('Content-Type', fetched.contentType);
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.send(fetched.buffer);
      return;
    }

    // Offline fallback to local saved YouTube thumbnail if available
    const localPath = path.resolve(__dirname, 'src', 'assets', 'images', `yt_${rawId}.jpg`);
    if (fs.existsSync(localPath)) {
      res.setHeader('Content-Type', 'image/jpeg');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.sendFile(localPath);
      return;
    }

    res.status(404).send('Thumbnail unavailable');
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${port}`);
  });
}

startServer();
