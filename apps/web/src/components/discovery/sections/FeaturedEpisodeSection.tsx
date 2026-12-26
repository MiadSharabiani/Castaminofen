import { FeaturedCard } from "../section-cards";
import { SectionFrame, SectionSkeleton } from "../primitives";
import type { SectionComponentProps } from "../types";

export function FeaturedEpisodeSection(props: SectionComponentProps) {
  const episode = props.episodes?.[0];
  return (
    <SectionFrame
      props={props}
      skeleton={<SectionSkeleton variant="hero" count={1} />}
      emptyMessage={
        props.locale === "fa"
          ? "قسمت ویژه‌ای در دسترس نیست."
          : "No featured episode is available."
      }
    >
      {episode ? (
        <FeaturedCard
          locale={props.locale}
          title={episode.title}
          artworkUrl={episode.imageUrl || episode.podcast.coverImageUrl || null}
          href={`/${props.locale}/episodes/${episode.id}`}
          label={props.locale === "fa" ? "قسمت ویژه" : "FEATURED EPISODE"}
          ctaLabel={props.locale === "fa" ? "پخش" : "Play"}
          episodeId={episode.id}
          podcastTitle={episode.podcast.title}
          podcastSlug={episode.podcast.slug}
          author={episode.podcast.author ?? null}
          durationSeconds={episode.durationSeconds ?? null}
        />
      ) : null}
    </SectionFrame>
  );
}
