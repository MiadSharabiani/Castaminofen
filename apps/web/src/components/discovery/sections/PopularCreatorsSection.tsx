import { CreatorCard } from "../section-cards";
import {
  HorizontalScroller,
  SectionFrame,
  SectionSkeleton,
} from "../primitives";
import type { SectionComponentProps } from "../types";

export function PopularCreatorsSection(props: SectionComponentProps) {
  const creators = props.creators ?? [];
  return (
    <SectionFrame
      props={props}
      skeleton={<SectionSkeleton variant="creator" count={6} />}
      emptyMessage={
        props.locale === "fa"
          ? "سازنده‌ای برای نمایش وجود ندارد."
          : "No creators are available."
      }
    >
      {creators.length ? (
        <HorizontalScroller
          label={props.title ?? "Popular creators"}
          locale={props.locale}
        >
          {creators.map((creator) => (
            <CreatorCard
              key={creator.id}
              locale={props.locale}
              creator={creator}
            />
          ))}
        </HorizontalScroller>
      ) : null}
    </SectionFrame>
  );
}
