import { EpisodeCard } from "@/components/episode-card";
import { SectionFrame, SectionSkeleton } from "../primitives";
import type { SectionComponentProps } from "../types";

export function EpisodeFeedSection(props: SectionComponentProps) {
  const episodes = props.episodes ?? [];
  return (
    <SectionFrame
      props={props}
      skeleton={<SectionSkeleton variant="episode-feed" count={4} />}
      emptyMessage={
        props.locale === "fa"
          ? "قسمتی برای نمایش وجود ندارد."
          : "No episodes are available."
      }
    >
      {episodes.length ? (
        <div className="discovery-feed">
          {episodes.map((episode) => (
            <EpisodeCard
              key={episode.id}
              episode={episode}
              locale={props.locale}
              variant="vertical"
            />
          ))}
        </div>
      ) : null}
    </SectionFrame>
  );
}
