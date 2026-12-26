import Link from "next/link";
import { SectionFrame, SectionSkeleton } from "../primitives";
import type { SectionComponentProps } from "../types";

export function CategoryExplorerSection(props: SectionComponentProps) {
  const categories = props.categories ?? [];
  return (
    <SectionFrame
      props={props}
      skeleton={<SectionSkeleton variant="category" count={8} />}
      emptyMessage={
        props.locale === "fa"
          ? "دسته‌بندی‌ای در دسترس نیست."
          : "No categories are available."
      }
    >
      {categories.length ? (
        <div className="discovery-section-grid discovery-section-grid--categories">
          {categories.map((category) => (
            <Link
              key={category.id}
              className="discovery-category-card"
              href={`/${props.locale}/explore?category=${encodeURIComponent(category.slug)}`}
            >
              <strong>{category.name}</strong>
              <small>
                {props.locale === "fa" ? "کاوش دسته" : "Explore category"}
              </small>
            </Link>
          ))}
        </div>
      ) : null}
    </SectionFrame>
  );
}
