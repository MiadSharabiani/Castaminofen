import type { ReactNode } from "react";
import type {
  CatalogCategory,
  CatalogEpisode,
  CatalogPlaylist,
  CatalogPodcast,
} from "@/lib/catalog";

export type Locale = "en" | "fa";

export type SectionBaseProps = {
  locale: Locale;
  title?: string;
  subtitle?: string;
  href?: string;
  actionLabel?: string;
  loading?: boolean;
  error?: boolean;
  emptyMessage?: string;
  onRetry?: () => void;
  icon?: ReactNode;
};

export type QuickAccessItem = {
  id: string;
  title: string;
  subtitle?: string;
  href: string;
  artworkUrl?: string | null;
  kind: "podcast" | "episode" | "playlist" | "history";
};

export type ContinueListeningItem = {
  id: string;
  positionSeconds: number;
  episode: {
    id: string;
    title: string;
    durationSeconds?: number | null;
    imageUrl?: string | null;
    podcast: {
      title: string;
      slug: string;
      coverImageUrl?: string | null;
      author?: string | null;
    };
  };
};

export type CreatorItem = {
  id: string;
  name: string;
  href: string;
  description?: string | null;
  avatarUrl?: string | null;
  followerCount?: number | null;
};

export type SectionComponentProps = SectionBaseProps & {
  podcasts?: CatalogPodcast[];
  episodes?: CatalogEpisode[];
  categories?: CatalogCategory[];
  playlists?: CatalogPlaylist[];
  quickAccess?: QuickAccessItem[];
  continueListening?: ContinueListeningItem[];
  creators?: CreatorItem[];
  sourceTitle?: string;
  sourceHref?: string;
};

export type SectionType =
  | "quick-access"
  | "featured-hero"
  | "podcast-carousel"
  | "podcast-grid"
  | "category-explorer"
  | "episode-feed"
  | "episode-list"
  | "featured-episode"
  | "continue-listening"
  | "trending-episodes"
  | "made-for-you"
  | "similar-content"
  | "new-releases"
  | "community-picks"
  | "popular-creators";

export type SectionConfig = {
  id: string;
  type: SectionType;
  enabled: boolean;
  order: number;
  title?: string;
  subtitle?: string;
  href?: string;
  layout?: "carousel" | "grid" | "feed" | "list" | "hero";
};

export type SectionRegistryProps = SectionComponentProps & {
  config: SectionConfig;
};
