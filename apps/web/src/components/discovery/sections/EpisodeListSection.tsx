import { EpisodeCard } from "@/components/episode-card";
import { SectionFrame, SectionSkeleton } from "../primitives";
import type { SectionComponentProps } from "../types";

export function EpisodeListSection(props: SectionComponentProps) {
  const episodes = props.episodes ?? [];
  return (
    <SectionFrame
      props={props}
      skeleton={<SectionSkeleton variant="episode-list" count={6} />}
      emptyMessage={
        props.locale === "fa"
          ? "قسمتی برای نمایش وجود ندارد."
          : "No episodes are available."
      }
    >
      {episodes.length ? (
        <div className="discovery-list">
          {episodes.map((episode) => (
            <EpisodeCard
              key={episode.id}
              episode={episode}
              locale={props.locale}
              variant="row"
            />
          ))}
        </div>
      ) : null}
    </SectionFrame>
  );
}
