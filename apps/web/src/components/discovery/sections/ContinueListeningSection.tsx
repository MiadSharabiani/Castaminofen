import { ContinueListeningCard } from "../section-cards";
import {
  HorizontalScroller,
  SectionFrame,
  SectionSkeleton,
} from "../primitives";
import type { SectionComponentProps } from "../types";

export function ContinueListeningSection(props: SectionComponentProps) {
  const items = props.continueListening ?? [];
  return (
    <SectionFrame
      props={props}
      skeleton={<SectionSkeleton variant="episode-list" count={4} />}
      emptyMessage={
        props.locale === "fa"
          ? "هنوز گوش دادن برای ادامه ندارید."
          : "No listening progress is available yet."
      }
    >
      {items.length ? (
        <HorizontalScroller
          label={props.title ?? "Continue listening"}
          locale={props.locale}
        >
          {items.map((item) => (
            <ContinueListeningCard
              key={item.id}
              locale={props.locale}
              episode={item.episode}
              positionSeconds={item.positionSeconds}
            />
          ))}
        </HorizontalScroller>
      ) : null}
    </SectionFrame>
  );
}
