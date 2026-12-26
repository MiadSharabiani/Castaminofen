import { EpisodeCard } from "@/components/episode-card";
import {
  HorizontalScroller,
  SectionFrame,
  SectionSkeleton,
} from "../primitives";
import type { SectionComponentProps } from "../types";

export function NewReleasesSection(props: SectionComponentProps) {
  const episodes = props.episodes ?? [];
  return (
    <SectionFrame
      props={props}
      skeleton={<SectionSkeleton variant="episode-feed" count={4} />}
      emptyMessage={
        props.locale === "fa"
          ? "قسمت تازه‌ای منتشر نشده است."
          : "No newly published episodes are available."
      }
    >
      {episodes.length ? (
        <HorizontalScroller
          label={props.title ?? "New releases"}
          locale={props.locale}
        >
          {episodes.map((episode) => (
            <EpisodeCard
              key={episode.id}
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
