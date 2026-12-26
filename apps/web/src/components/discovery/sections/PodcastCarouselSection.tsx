import { PodcastCard } from "@/components/podcast-card";
import {
  HorizontalScroller,
  SectionFrame,
  SectionSkeleton,
} from "../primitives";
import type { SectionComponentProps } from "../types";

export function PodcastCarouselSection(props: SectionComponentProps) {
  const podcasts = props.podcasts ?? [];
  return (
    <SectionFrame
      props={props}
      skeleton={<SectionSkeleton variant="podcast-grid" count={4} />}
      emptyMessage={
        props.locale === "fa"
          ? "پادکستی برای نمایش وجود ندارد."
          : "No podcasts are available."
      }
    >
      {podcasts.length ? (
        <HorizontalScroller
          label={props.title ?? "Podcasts"}
          locale={props.locale}
        >
          {podcasts.map((podcast) => (
            <PodcastCard
              key={podcast.id}
              podcast={podcast}
              locale={props.locale}
            />
          ))}
        </HorizontalScroller>
      ) : null}
    </SectionFrame>
  );
}
