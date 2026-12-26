"use client";

import { useRef, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { PodcastArtwork } from "@/components/podcast-artwork";
import type { Locale, SectionBaseProps } from "./types";

export function SectionHeader({
  title,
  subtitle,
  href,
  actionLabel,
  icon,
}: {
  title: string;
  subtitle?: string;
  href?: string;
  actionLabel?: string;
  icon?: ReactNode;
}) {
  return (
    <header className="discovery-section-header">
      <div className="discovery-section-header__copy">
        {icon ? (
          <span className="discovery-section-header__icon" aria-hidden="true">
            {icon}
          </span>
        ) : null}
        <div>
          <h2>{title}</h2>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
      </div>
      {href && actionLabel ? (
        <a className="discovery-section-header__action" href={href}>
          {actionLabel}
        </a>
      ) : null}
    </header>
  );
}

export function HorizontalScroller({
  children,
  label,
  locale,
  previousLabel,
  nextLabel,
  className = "",
}: {
  children: ReactNode;
  label: string;
  locale: Locale;
  previousLabel?: string;
  nextLabel?: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const rtl = locale === "fa";
  const scroll = (direction: -1 | 1) => {
    const element = ref.current;
    if (!element) return;
    const distance = Math.max(220, Math.round(element.clientWidth * 0.72));
    element.scrollBy({
      left: distance * direction * (rtl ? -1 : 1),
      behavior: "smooth",
    });
  };

  return (
    <div
      className={`discovery-scroller ${className}`}
      dir={rtl ? "rtl" : "ltr"}
    >
      <button
        type="button"
        className="discovery-scroller__button discovery-scroller__button--previous"
        onClick={() => scroll(-1)}
        aria-label={previousLabel ?? (rtl ? "قبلی" : "Previous")}
      >
        {rtl ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
      </button>
      <div
        ref={ref}
        className="discovery-scroller__track"
        role="region"
        aria-label={label}
        tabIndex={0}
      >
        {children}
      </div>
      <button
        type="button"
        className="discovery-scroller__button discovery-scroller__button--next"
        onClick={() => scroll(1)}
        aria-label={nextLabel ?? (rtl ? "بعدی" : "Next")}
      >
        {rtl ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
      </button>
    </div>
  );
}

export function SectionSkeleton({
  variant = "podcast-grid",
  count = 4,
}: {
  variant?:
    | "podcast-grid"
    | "episode-feed"
    | "episode-list"
    | "hero"
    | "quick-access"
    | "creator"
    | "category";
  count?: number;
}) {
  const items = Array.from({ length: count });
  return (
    <div
      className={`discovery-section-skeleton discovery-section-skeleton--${variant}`}
      aria-label="Loading"
      role="status"
    >
      {items.map((_, index) => (
        <span key={index} className="ui-skeleton" />
      ))}
    </div>
  );
}

export function SectionEmptyState({
  message,
  action,
  actionLabel,
}: {
  message: string;
  action?: () => void;
  actionLabel?: string;
}) {
  return (
    <div className="discovery-state discovery-state--empty" role="status">
      <strong>{message}</strong>
      {action && actionLabel ? (
        <button type="button" onClick={action}>
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

export function SectionErrorState({
  message,
  onRetry,
  retryLabel,
}: {
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}) {
  return (
    <div className="discovery-state discovery-state--error" role="alert">
      <strong>{message}</strong>
      {onRetry ? (
        <button type="button" onClick={onRetry}>
          <RotateCcw size={15} />
          {retryLabel ?? "Retry"}
        </button>
      ) : null}
    </div>
  );
}

export function ImageFallback({
  src,
  alt = "",
  source = "podcast",
  loading = "lazy",
  className,
  fallback,
}: {
  src: string | null | undefined;
  alt?: string;
  source?: "podcast" | "episode" | "offline";
  loading?: "eager" | "lazy";
  className?: string;
  fallback?: ReactNode;
}) {
  return (
    <PodcastArtwork
      src={src}
      alt={alt}
      source={source}
      loading={loading}
      {...(className !== undefined ? { className } : {})}
      {...(fallback !== undefined ? { fallback } : {})}
    />
  );
}

export function SectionFrame({
  props,
  skeleton,
  children,
  emptyMessage,
}: {
  props: SectionBaseProps;
  skeleton: ReactNode;
  children: ReactNode;
  emptyMessage?: string;
}) {
  const title =
    props.title ?? (props.locale === "fa" ? "بخش محتوا" : "Content section");
  const defaultEmpty =
    props.locale === "fa"
      ? "محتوا در این بخش در دسترس نیست."
      : "No content is available in this section.";
  return (
    <section className="discovery-section">
      <SectionHeader
        title={title}
        {...(props.subtitle !== undefined ? { subtitle: props.subtitle } : {})}
        {...(props.href !== undefined ? { href: props.href } : {})}
        {...(props.actionLabel !== undefined
          ? { actionLabel: props.actionLabel }
          : {})}
        {...(props.icon !== undefined ? { icon: props.icon } : {})}
      />
      {props.loading ? (
        skeleton
      ) : props.error ? (
        <SectionErrorState
          message={
            props.locale === "fa"
              ? "بارگذاری این بخش با خطا روبه‌رو شد."
              : "This section could not be loaded."
          }
          {...(props.onRetry !== undefined ? { onRetry: props.onRetry } : {})}
          retryLabel={props.locale === "fa" ? "تلاش دوباره" : "Retry"}
        />
      ) : (
        (children ?? (
          <SectionEmptyState
            message={emptyMessage ?? props.emptyMessage ?? defaultEmpty}
          />
        ))
      )}
    </section>
  );
}
