import type { SectionConfig, SectionType } from "./types";

const sectionTypes = new Set<SectionType>([
  "quick-access",
  "featured-hero",
  "podcast-carousel",
  "podcast-grid",
  "category-explorer",
  "episode-feed",
  "episode-list",
  "featured-episode",
  "continue-listening",
  "trending-episodes",
  "made-for-you",
  "similar-content",
  "new-releases",
  "community-picks",
  "popular-creators",
]);

const layouts = new Set(["carousel", "grid", "feed", "list", "hero"]);

export function validateSectionConfig(input: unknown): SectionConfig | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const value = input as Record<string, unknown>;
  if (typeof value.id !== "string" || !value.id.trim()) return null;
  if (
    typeof value.type !== "string" ||
    !sectionTypes.has(value.type as SectionType)
  )
    return null;
  if (typeof value.enabled !== "boolean") return null;
  if (typeof value.order !== "number" || !Number.isFinite(value.order))
    return null;
  if (value.title !== undefined && typeof value.title !== "string") return null;
  if (value.subtitle !== undefined && typeof value.subtitle !== "string")
    return null;
  if (value.href !== undefined && typeof value.href !== "string") return null;
  if (
    value.layout !== undefined &&
    (typeof value.layout !== "string" || !layouts.has(value.layout))
  )
    return null;
  const layout =
    typeof value.layout === "string" && layouts.has(value.layout)
      ? (value.layout as SectionConfig["layout"])
      : undefined;
  return {
    id: value.id,
    type: value.type as SectionType,
    enabled: value.enabled,
    order: value.order,
    ...(value.title !== undefined ? { title: value.title } : {}),
    ...(value.subtitle !== undefined ? { subtitle: value.subtitle } : {}),
    ...(value.href !== undefined ? { href: value.href } : {}),
    ...(layout !== undefined ? { layout } : {}),
  };
}
