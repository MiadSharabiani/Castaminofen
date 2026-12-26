"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import { PodcastArtwork } from "@/components/podcast-artwork";
import { usePlayerStore } from "@/lib/player-store";
import { formatDuration } from "@/lib/format";
import type { Locale } from "./types";

export function FeaturedCard({
  locale,
  title,
  description,
  artworkUrl,
  href,
  label,
  ctaLabel,
  episodeId,
  podcastTitle,
  podcastSlug,
  author,
  durationSeconds,
}: {
  locale: Locale;
  title: string;
  description?: string | null;
  artworkUrl?: string | null;
  href: string;
  label?: string;
  ctaLabel: string;
  episodeId?: string;
  podcastTitle?: string;
  podcastSlug?: string;
  author?: string | null;
  durationSeconds?: number | null;
}) {
  const play = () => {
    if (!episodeId || !podcastTitle || !podcastSlug) return;
    void usePlayerStore.getState().playById(episodeId, {
      title,
      podcastTitle,
      podcastSlug,
      artworkUrl,
      author,
      durationSeconds,
    });
  };

  return (
    <article className="discovery-featured-card">
      <Link
        href={href}
        className="discovery-featured-card__art"
        aria-label={title}
      >
        <PodcastArtwork src={artworkUrl} source="podcast" loading="eager" />
      </Link>
      <div className="discovery-featured-card__copy">
        {label ? <span>{label}</span> : null}
        <h3>{title}</h3>
        {description ? <p>{description}</p> : null}
        <div>
          {episodeId ? (
            <button type="button" onClick={play}>
              <Play size={17} fill="currentColor" />
              {ctaLabel}
            </button>
          ) : null}
          <Link href={href}>{locale === "fa" ? "مشاهده" : "View"}</Link>
        </div>
      </div>
    </article>
  );
}

export function ContinueListeningCard({
  locale,
  episode,
  positionSeconds,
}: {
  locale: Locale;
  episode: {
    id: string;
    title: string;
    durationSeconds?: number | null;
    imageUrl?: string | null;
    podcast: {
      title: string;
      slug: string;
      coverImageUrl?: string | null;
      author?: string | null;
    };
  };
  positionSeconds: number;
}) {
  const duration = episode.durationSeconds ?? 0;
  const progress =
    duration > 0 ? Math.min(1, Math.max(0, positionSeconds / duration)) : 0;
  const remaining =
    duration > 0 ? Math.max(0, duration - positionSeconds) : null;
  const href = `/${locale}/episodes/${episode.id}`;

  return (
    <article className="discovery-continue-card">
      <Link href={href} className="discovery-continue-card__art">
        <PodcastArtwork
          src={episode.imageUrl || episode.podcast.coverImageUrl}
          source="episode"
          loading="lazy"
        />
      </Link>
      <div>
        <Link href={href}>
          <h3>{episode.title}</h3>
        </Link>
        <p>{episode.podcast.title}</p>
        {remaining !== null ? (
          <small>
            {formatDuration(remaining, locale)}{" "}
            {locale === "fa" ? "باقی‌مانده" : "remaining"}
          </small>
        ) : null}
        <span
          className="discovery-continue-card__progress"
          aria-label={`${Math.round(progress * 100)}%`}
        >
          <i style={{ width: `${progress * 100}%` }} />
        </span>
      </div>
      <button
        type="button"
        aria-label={
          locale === "fa" ? `ادامه ${episode.title}` : `Resume ${episode.title}`
        }
        onClick={() =>
          void usePlayerStore.getState().playById(episode.id, {
            title: episode.title,
            podcastTitle: episode.podcast.title,
            podcastSlug: episode.podcast.slug,
            artworkUrl: episode.imageUrl || episode.podcast.coverImageUrl,
            author: episode.podcast.author,
            durationSeconds: episode.durationSeconds,
          })
        }
      >
        <Play size={16} fill="currentColor" />
      </button>
    </article>
  );
}

export function CreatorCard({
  locale,
  creator,
}: {
  locale: Locale;
  creator: {
    id: string;
    name: string;
    href: string;
    description?: string | null;
    avatarUrl?: string | null;
    followerCount?: number | null;
  };
}) {
  return (
    <Link href={creator.href} className="discovery-creator-card">
      <span className="discovery-creator-card__avatar">
        <PodcastArtwork
          src={creator.avatarUrl}
          source="podcast"
          loading="lazy"
        />
      </span>
      <strong>{creator.name}</strong>
      {creator.description ? <small>{creator.description}</small> : null}
      {creator.followerCount != null ? (
        <small>
          {creator.followerCount.toLocaleString(locale)}{" "}
          {locale === "fa" ? "دنبال‌کننده" : "followers"}
        </small>
      ) : null}
    </Link>
  );
}
