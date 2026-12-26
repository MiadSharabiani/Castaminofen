import Link from "next/link";
import { SectionFrame, SectionSkeleton, ImageFallback } from "../primitives";
import type { SectionComponentProps } from "../types";

export function QuickAccessSection(props: SectionComponentProps) {
  const items = props.quickAccess ?? [];
  return (
    <SectionFrame
      props={props}
      skeleton={<SectionSkeleton variant="quick-access" count={6} />}
      emptyMessage={
        props.locale === "fa"
          ? "دسترسی سریع هنوز در دسترس نیست."
          : "No quick-access items are available yet."
      }
    >
      {items.length ? (
        <div className="discovery-quick-access">
          {items.map((item) => (
            <Link key={item.id} href={item.href}>
              <span>
                <ImageFallback
                  src={item.artworkUrl}
                  source="podcast"
                  loading="lazy"
                />
              </span>
              <b>{item.title}</b>
              {item.subtitle ? <small>{item.subtitle}</small> : null}
            </Link>
          ))}
        </div>
      ) : null}
    </SectionFrame>
  );
}
