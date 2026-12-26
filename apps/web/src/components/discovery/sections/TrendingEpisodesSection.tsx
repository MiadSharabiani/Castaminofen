import { EpisodeCard } from "@/components/episode-card";
import {
  HorizontalScroller,
  SectionFrame,
  SectionSkeleton,
} from "../primitives";
import type { SectionComponentProps } from "../types";

export function TrendingEpisodesSection(props: SectionComponentProps) {
  const episodes = props.episodes ?? [];
  return (
    <SectionFrame
      props={props}
      skeleton={<SectionSkeleton variant="episode-feed" count={4} />}
      emptyMessage={
        props.locale === "fa"
          ? "دادهٔ کافی برای رتبه‌بندی وجود ندارد."
          : "There is not enough verified listening data to rank episodes yet."
      }
    >
      {episodes.length ? (
        <HorizontalScroller
          label={props.title ?? "Trending episodes"}
          locale={props.locale}
        >
          {episodes.map((episode, index) => (
            <div key={episode.id} className="discovery-ranked-item">
              <b
                aria-label={`${props.locale === "fa" ? "رتبه" : "Rank"} ${index + 1}`}
              >
                {String(index + 1).padStart(2, "0")}
              </b>
              <EpisodeCard
                episode={episode}
                locale={props.locale}
                variant="vertical"
              />
            </div>
          ))}
        </HorizontalScroller>
      ) : null}
    </SectionFrame>
  );
}
