import { PodcastCard } from "@/components/podcast-card";
import { FeaturedCard } from "../section-cards";
import { SectionFrame, SectionSkeleton } from "../primitives";
import type { SectionComponentProps } from "../types";

export function FeaturedHeroSection(props: SectionComponentProps) {
  const podcast = props.podcasts?.[0];
  const episode = props.episodes?.[0];
  const playlist = props.playlists?.[0];
  const content = podcast || episode || playlist;
  return (
    <SectionFrame
      props={props}
      skeleton={<SectionSkeleton variant="hero" count={1} />}
      emptyMessage={
        props.locale === "fa"
          ? "محتوای ویژه‌ای برای نمایش وجود ندارد."
          : "No featured content is available."
      }
    >
      {content ? (
        podcast ? (
          <PodcastCard
            podcast={podcast}
            locale={props.locale}
            variant="featured"
          />
        ) : episode ? (
          <FeaturedCard
            locale={props.locale}
            title={episode.title}
            artworkUrl={
              episode.imageUrl || episode.podcast.coverImageUrl || null
            }
            href={`/${props.locale}/episodes/${episode.id}`}
            label={props.locale === "fa" ? "قسمت ویژه" : "FEATURED EPISODE"}
            ctaLabel={props.locale === "fa" ? "پخش" : "Play"}
            episodeId={episode.id}
            podcastTitle={episode.podcast.title}
            podcastSlug={episode.podcast.slug}
            author={episode.podcast.author ?? null}
            durationSeconds={episode.durationSeconds ?? null}
          />
        ) : playlist ? (
          <FeaturedCard
            locale={props.locale}
            title={playlist.title}
            artworkUrl={null}
            href={`/${props.locale}/playlists/${playlist.slug}`}
            label={
              props.locale === "fa" ? "مجموعه منتخب" : "EDITORIAL COLLECTION"
            }
            ctaLabel={props.locale === "fa" ? "مشاهده" : "View"}
          />
        ) : null
      ) : null}
    </SectionFrame>
  );
}
