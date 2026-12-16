const CHANNEL_ID = 'UC5HTrSKU4InNX1jjELNdAjA';
const RSS_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;

const LOCAL_COVERS = [
  '/src/assets/images/yt_YU0lEsI7x5I.jpg',
  '/src/assets/images/yt_JmL1b32Oevo.jpg',
  '/src/assets/images/yt_VXGC1q_kxRM.jpg',
];

function decodeXmlEntities(text) {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function formatShortDate(isoDate) {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return 'Recent';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function cleanDescription(raw) {
  const noUrls = raw.replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim();
  if (!noUrls) {
    return 'Watch the latest coaching breakdown on the Coached By Jack Rivers YouTube channel.';
  }
  return noUrls.length > 130 ? `${noUrls.slice(0, 127).trimEnd()}...` : noUrls;
}

async function resolveBestThumbnail(videoId) {
  const maxRes = `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`;
  try {
    const res = await fetch(maxRes, { method: 'HEAD' });
    if (res.ok) return maxRes;
  } catch {
    // Fall through to mqdefault
  }
  return `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`;
}

export async function handler() {
  try {
    const response = await fetch(RSS_URL, {
      headers: { 'User-Agent': 'CoachedByJackRiversLinks/1.0' },
    });

    if (!response.ok) {
      return {
        statusCode: 502,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
        body: JSON.stringify({ error: 'Upstream YouTube feed error' }),
      };
    }

    const xml = await response.text();
    const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) || [];
    const slice = entries.slice(0, 3);

    const episodes = (
      await Promise.all(
        slice.map(async (entry, i) => {
          const idMatch = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
          const titleMatch = entry.match(/<title>([\s\S]*?)<\/title>/);
          const publishedMatch = entry.match(/<published>([^<]+)<\/published>/);
          const descMatch = entry.match(/<media:description>([\s\S]*?)<\/media:description>/);

          const videoId = idMatch ? idMatch[1].trim() : '';
          const title = titleMatch ? decodeXmlEntities(titleMatch[1].trim()) : '';
          if (!videoId || !title) return null;

          const thumbnailUrl = await resolveBestThumbnail(videoId);

          return {
            videoId,
            title,
            publishedLabel: publishedMatch ? formatShortDate(publishedMatch[1].trim()) : 'Recent',
            url: `https://www.youtube.com/watch?v=${videoId}`,
            thumbnailUrl,
            fallbackImage: LOCAL_COVERS[i % LOCAL_COVERS.length],
            summary: cleanDescription(descMatch ? decodeXmlEntities(descMatch[1]) : ''),
          };
        }),
      )
    ).filter(Boolean);

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=300',
      },
      body: JSON.stringify({ episodes, source: 'netlify-live' }),
    };
  } catch {
    return {
      statusCode: 502,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
      body: JSON.stringify({ error: 'Failed to reach YouTube feed' }),
    };
  }
}
