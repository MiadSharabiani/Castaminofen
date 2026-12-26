import type { ComponentType } from "react";
import {
  QuickAccessSection,
  FeaturedHeroSection,
  PodcastCarouselSection,
  PodcastGridSection,
  CategoryExplorerSection,
  EpisodeFeedSection,
  EpisodeListSection,
  FeaturedEpisodeSection,
  ContinueListeningSection,
  TrendingEpisodesSection,
  MadeForYouSection,
  SimilarContentSection,
  NewReleasesSection,
  CommunityPicksSection,
  PopularCreatorsSection,
} from "./sections";
import type {
  SectionComponentProps,
  SectionConfig,
  SectionType,
} from "./types";
import { validateSectionConfig } from "./section-config";

export const sectionRegistry: Record<
  SectionType,
  ComponentType<SectionComponentProps>
> = {
  "quick-access": QuickAccessSection,
  "featured-hero": FeaturedHeroSection,
  "podcast-carousel": PodcastCarouselSection,
  "podcast-grid": PodcastGridSection,
  "category-explorer": CategoryExplorerSection,
  "episode-feed": EpisodeFeedSection,
  "episode-list": EpisodeListSection,
  "featured-episode": FeaturedEpisodeSection,
  "continue-listening": ContinueListeningSection,
  "trending-episodes": TrendingEpisodesSection,
  "made-for-you": MadeForYouSection,
  "similar-content": SimilarContentSection,
  "new-releases": NewReleasesSection,
  "community-picks": CommunityPicksSection,
  "popular-creators": PopularCreatorsSection,
};

export { validateSectionConfig } from "./section-config";

export function SectionRenderer({
  config,
  ...props
}: SectionComponentProps & { config: unknown }) {
  const parsed = validateSectionConfig(config);
  if (!parsed || !parsed.enabled) return null;
  const Component = sectionRegistry[parsed.type];
  const title = parsed.title ?? props.title;
  const subtitle = parsed.subtitle ?? props.subtitle;
  const href = parsed.href ?? props.href;
  return (
    <Component
      {...props}
      {...(title !== undefined ? { title } : {})}
      {...(subtitle !== undefined ? { subtitle } : {})}
      {...(href !== undefined ? { href } : {})}
    />
  );
}

export function SectionBuilder({
  configs,
  ...props
}: SectionComponentProps & { configs: unknown[] }) {
  const sections = configs
    .map(validateSectionConfig)
    .filter(
      (config): config is SectionConfig => config !== null && config.enabled,
    )
    .sort((a, b) => a.order - b.order);
  return (
    <>
      {sections.map((config) => (
        <SectionRenderer key={config.id} config={config} {...props} />
      ))}
    </>
  );
}
