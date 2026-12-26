import { PodcastCard } from "@/components/podcast-card";
import { EpisodeCard } from "@/components/episode-card";
import {
  HorizontalScroller,
  SectionFrame,
  SectionSkeleton,
} from "../primitives";
import type { SectionComponentProps } from "../types";

export function SimilarContentSection(props: SectionComponentProps) {
  const podcasts = props.podcasts ?? [];
  const episodes = props.episodes ?? [];
  const hasContent = podcasts.length > 0 || episodes.length > 0;
  return (
    <SectionFrame
      props={props}
      skeleton={<SectionSkeleton variant="podcast-grid" count={4} />}
      emptyMessage={
        props.locale === "fa"
          ? "سرویس محتوای مشابه هنوز به دادهٔ واقعی متصل نشده است."
          : "A real similarity service has not been connected yet."
      }
    >
      {hasContent ? (
        <HorizontalScroller
          label={props.title ?? "Similar content"}
          locale={props.locale}
        >
          {podcasts.map((podcast) => (
            <PodcastCard
              key={`podcast-${podcast.id}`}
              podcast={podcast}
              locale={props.locale}
            />
          ))}
          {episodes.map((episode) => (
            <EpisodeCard
              key={`episode-${episode.id}`}
              episode={episode}
              locale={props.locale}
              variant="vertical"
            />
          ))}
        </HorizontalScroller>
      ) : null}
    </SectionFrame>
  );
}
