import { PodcastCard } from "@/components/podcast-card";
import { SectionFrame, SectionSkeleton } from "../primitives";
import type { SectionComponentProps } from "../types";

export function PodcastGridSection(props: SectionComponentProps) {
  const podcasts = props.podcasts ?? [];
  return (
    <SectionFrame
      props={props}
      skeleton={<SectionSkeleton variant="podcast-grid" count={8} />}
      emptyMessage={
        props.locale === "fa"
          ? "نتیجه‌ای برای پادکست پیدا نشد."
          : "No podcasts were found."
      }
    >
      {podcasts.length ? (
        <div className="discovery-section-grid">
          {podcasts.map((podcast) => (
            <PodcastCard
              key={podcast.id}
              podcast={podcast}
              locale={props.locale}
            />
          ))}
        </div>
      ) : null}
    </SectionFrame>
  );
}
