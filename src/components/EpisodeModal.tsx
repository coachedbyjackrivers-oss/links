import { useEffect } from 'react';
import { ExternalLink, X } from 'lucide-react';
import type { EpisodeItem } from '../data/linksData';

interface EpisodeModalProps {
  episode: EpisodeItem | null;
  onClose: () => void;
}

export function EpisodeModal({ episode, onClose }: EpisodeModalProps) {
  useEffect(() => {
    if (!episode) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [episode, onClose]);

  if (!episode) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="episode-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl overflow-hidden rounded-2xl border border-white/15 bg-[#16181C] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#FF7400] tabular-nums">
              YouTube Episode · {episode.publishedLabel}
            </p>
            <h3
              id="episode-modal-title"
              className="font-heading mt-0.5 truncate text-xl text-white sm:text-2xl"
            >
              {episode.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-[#1E2126] text-white transition-colors duration-150 hover:border-[#FF5800] hover:text-[#FF7400] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5800]"
            aria-label="Close video preview"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="aspect-video w-full bg-black">
          <iframe
            className="h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(episode.videoId)}?autoplay=1&rel=0`}
            title={episode.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-neutral-300 sm:max-w-lg">
            {episode.summary}
          </p>
          <a
            href={episode.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#FF5800] px-4 py-2.5 text-xs font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#FF7400] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5800]"
          >
            <span>Open on YouTube</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
