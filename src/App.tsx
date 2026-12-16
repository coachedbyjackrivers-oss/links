import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Flame,
  Play,
  User,
  Youtube,
  Zap,
} from 'lucide-react';
import { EpisodeModal } from './components/EpisodeModal';
import {
  FALLBACK_EPISODES,
  PRIMARY_LINKS,
  PROFILE,
  type BioLinkItem,
  type EpisodeItem,
} from './data/linksData';

function LinkIcon({ icon }: { icon: BioLinkItem['icon'] }) {
  switch (icon) {
    case 'play':
      return <Play className="h-5 w-5 fill-current" aria-hidden="true" />;
    case 'flame':
      return <Flame className="h-5 w-5" aria-hidden="true" />;
    case 'user':
      return <User className="h-5 w-5" aria-hidden="true" />;
    case 'zap':
      return <Zap className="h-5 w-5 fill-current" aria-hidden="true" />;
  }
}

export default function App() {
  const [episodes, setEpisodes] = useState<EpisodeItem[]>(FALLBACK_EPISODES);
  const [activeEpisode, setActiveEpisode] = useState<EpisodeItem | null>(null);
  const [thumbnailStage, setThumbnailStage] = useState<
    Record<string, 'primary' | 'mq' | 'fallback' | 'empty'>
  >({});

  useEffect(() => {
    let cancelled = false;

    async function loadLatestEpisodes() {
      try {
        const res = await fetch('/api/youtube-episodes');
        if (!res.ok) return;
        const payload = (await res.json()) as { episodes?: EpisodeItem[] };
        if (!cancelled && Array.isArray(payload.episodes) && payload.episodes.length > 0) {
          setEpisodes(payload.episodes.slice(0, 3));
        }
      } catch {
        // Keep curated fallback episodes silently if live feed is unavailable
      }
    }

    loadLatestEpisodes();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      <header className="sticky top-0 z-40 bg-[#0A0A0A]/90 backdrop-blur-md">
        <div className="hazard-stripes h-2 w-full" aria-hidden="true" />
      </header>

      <main id="top">
        {/* Primary Links Stack (Black Canvas + Orange & White Buttons) */}
        <section id="links" className="mx-auto max-w-2xl px-4 pt-16 pb-10 sm:px-6 sm:pt-20 sm:pb-12">
          <div className="flex flex-col gap-4">
            {PRIMARY_LINKS.map((item) => {
              const isOrange = item.variant === 'orange';

              return (
                <a
                  key={item.id}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={
                    isOrange
                      ? 'group flex min-h-[72px] items-center justify-between gap-4 rounded-xl bg-[#FF5800] px-4 py-3.5 text-white shadow-[0_14px_34px_rgba(255,88,0,0.28)] transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:bg-[#FF7400] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-5'
                      : 'group flex min-h-[72px] items-center justify-between gap-4 rounded-xl border-2 border-[#FF5800] bg-[#F6F4EF] px-4 py-3.5 text-[#16181C] shadow-[0_10px_28px_rgba(0,0,0,0.45)] transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5800] sm:px-5'
                  }
                >
                  <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
                    <span
                      className={
                        isOrange
                          ? 'flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-black/20 text-white'
                          : 'flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#FF5800] text-white'
                      }
                    >
                      <LinkIcon icon={item.icon} />
                    </span>

                    <div className="min-w-0">
                      <div
                        className={
                          isOrange
                            ? 'font-heading text-xl leading-tight text-white uppercase sm:text-2xl'
                            : 'font-heading text-xl leading-tight text-[#16181C] uppercase sm:text-2xl'
                        }
                      >
                        {item.title}
                      </div>
                      {item.subtitle && (
                        <p
                          className={
                            isOrange
                              ? 'mt-0.5 text-xs font-medium leading-snug text-white/90 sm:text-sm'
                              : 'mt-0.5 text-xs font-medium leading-snug text-[#4B4D52] sm:text-sm'
                          }
                        >
                          {item.subtitle}
                        </p>
                      )}
                    </div>
                  </div>

                  <span
                    className={
                      isOrange
                        ? 'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15 text-white transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
                        : 'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#16181C]/8 text-[#16181C] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF5800]'
                    }
                  >
                    <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
                  </span>
                </a>
              );
            })}
          </div>
        </section>

        {/* Track Divider */}
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="hazard-stripes-subtle h-2 w-full rounded-full" aria-hidden="true" />
        </div>

        {/* YouTube Preview of Latest Episodes */}
        <section id="episodes" className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-14">
          <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium text-[#FF7400]">
                YouTube · {PROFILE.handle}
              </p>
              <h2 className="font-heading mt-1 text-3xl text-white uppercase sm:text-4xl">
                Latest Episodes
              </h2>
            </div>

            <a
              href={PROFILE.youtubeChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:text-[#FF7400] sm:self-auto"
            >
              <span>Watch all on YouTube</span>
              <ArrowUpRight className="h-4 w-4 text-[#FF5800]" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {episodes.map((ep, index) => {
              const stage = thumbnailStage[ep.videoId] ?? 'primary';
              const activeSrc =
                stage === 'primary'
                  ? ep.thumbnailUrl
                  : stage === 'mq'
                    ? `https://i.ytimg.com/vi/${ep.videoId}/mqdefault.jpg`
                    : ep.fallbackImage;

              return (
                <article
                  key={ep.videoId}
                  className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#16181C] transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-[#FF5800]/70"
                >
                  <button
                    type="button"
                    onClick={() => setActiveEpisode(ep)}
                    className="relative aspect-video w-full overflow-hidden bg-[#1E2126] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5800]"
                    aria-label={`Preview episode: ${ep.title}`}
                  >
                    {stage !== 'empty' ? (
                      <img
                        src={activeSrc}
                        alt={ep.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setThumbnailStage((prev) => ({
                            ...prev,
                            [ep.videoId]:
                              stage === 'primary'
                                ? 'mq'
                                : stage === 'mq'
                                  ? 'fallback'
                                  : 'empty',
                          }))
                        }
                        className="h-full w-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#1E2126] to-[#0A0A0A] p-4 text-center">
                        <Youtube className="h-8 w-8 text-[#FF5800]" aria-hidden="true" />
                        <span className="font-heading mt-2 text-lg text-white">
                          Episode 0{index + 1}
                        </span>
                      </div>
                    )}

                    <div
                      className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent"
                      aria-hidden="true"
                    />

                    <span
                      className="absolute inset-0 flex items-center justify-center opacity-95 transition-opacity duration-150 group-hover:opacity-100"
                      aria-hidden="true"
                    >
                      <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/70 text-white shadow-[0_10px_24px_rgba(0,0,0,0.55)] backdrop-blur-xs transition-all duration-150 group-hover:scale-110 group-hover:border-[#FF5800] group-hover:bg-[#FF5800]">
                        <Play className="ml-0.5 h-5 w-5 fill-current" />
                      </span>
                    </span>

                    <div className="absolute right-3 bottom-2 left-3 flex items-center justify-between text-xs font-medium text-white/95 tabular-nums">
                      <span>Episode 0{index + 1}</span>
                      <span>{ep.publishedLabel}</span>
                    </div>
                  </button>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h3 className="font-heading text-xl leading-snug text-white transition-colors duration-150 group-hover:text-[#FF7400]">
                        <button
                          type="button"
                          onClick={() => setActiveEpisode(ep)}
                          className="text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5800]"
                        >
                          {ep.title}
                        </button>
                      </h3>
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-neutral-400">
                        {ep.summary}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3.5 text-xs font-semibold">
                      <button
                        type="button"
                        onClick={() => setActiveEpisode(ep)}
                        className="inline-flex items-center gap-1.5 text-[#FF7400] transition-colors duration-150 hover:text-white"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        <span>Watch Preview</span>
                      </button>

                      <a
                        href={ep.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-neutral-300 transition-colors duration-150 hover:text-white"
                      >
                        <span>YouTube</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-white/10 bg-[#0A0A0A]">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-neutral-400 sm:flex-row sm:px-6">
          <span className="font-heading text-base tracking-wide text-white uppercase">
            Coached By Jack Rivers
          </span>

          <div className="flex flex-wrap items-center justify-center gap-5">
            <a
              href={PROFILE.youtubeChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-white"
            >
              YouTube
            </a>
            <a
              href={PROFILE.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-white"
            >
              Instagram
            </a>
            <a
              href="https://www.coachedbyjackrivers.com/coaching"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-white"
            >
              1-1 Coaching
            </a>
            <a
              href="https://cbjr10weekplan.netlify.app"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-white"
            >
              10-Week Plan
            </a>
          </div>

          <span className="tabular-nums">© 2026 Coached By Jack Rivers</span>
        </div>
      </footer>

      <EpisodeModal
        episode={activeEpisode}
        onClose={() => setActiveEpisode(null)}
      />
    </div>
  );
}
