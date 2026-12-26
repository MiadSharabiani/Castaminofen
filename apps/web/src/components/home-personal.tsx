"use client";

import { useEffect, useState } from "react";
import { authenticatedRequest } from "@/lib/auth-api";
import { useAuthStore } from "@/lib/auth-store";
import type { CatalogPodcast } from "@/lib/catalog";
import { useTranslations } from "next-intl";
import {
  SectionBuilder,
  type ContinueListeningItem,
  type QuickAccessItem,
} from "@/components/discovery";

type DashboardData = {
  continueListening: ContinueListeningItem[];
  favorites: {
    episode: {
      id: string;
      title: string;
      podcast: { title: string; slug: string; coverImageUrl?: string | null };
    };
  }[];
  subscriptions: {
    podcast: {
      id: string;
      title: string;
      slug: string;
      coverImageUrl?: string | null;
      author?: string | null;
    };
  }[];
  playlists: {
    id: string;
    title: string;
    slug: string;
    _count: { items: number };
  }[];
};

export function HomePersonal({ locale }: { locale: "en" | "fa" }) {
  const t = useTranslations("homePersonal");

  const ready = useAuthStore((state) => state.initialized);
  const user = useAuthStore((state) => state.user);
  const [continueItems, setContinueItems] = useState<ContinueListeningItem[]>(
    [],
  );
  const [recommended, setRecommended] = useState<CatalogPodcast[]>([]);
  const [quickAccess, setQuickAccess] = useState<QuickAccessItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const load = async (isActive: () => boolean = () => true) => {
    setLoadError(false);
    setLoaded(false);
    try {
      const [dashboard, recs] = await Promise.all([
        authenticatedRequest<DashboardData>("/listener/dashboard"),
        authenticatedRequest<{ items: CatalogPodcast[] }>(
          "/listener/recommendations",
        ),
      ]);
      if (!isActive()) return;
      setContinueItems(dashboard.continueListening ?? []);
      setRecommended(recs.items ?? []);
      setQuickAccess([
        ...(dashboard.subscriptions ?? []).slice(0, 2).map((item) => ({
          id: `podcast-${item.podcast.id}`,
          title: item.podcast.title,
          subtitle: item.podcast.author ?? t("podcast"),
          href: `/${locale}/podcasts/${item.podcast.slug}`,
          artworkUrl: item.podcast.coverImageUrl ?? null,
          kind: "podcast" as const,
        })),
        ...(dashboard.favorites ?? []).slice(0, 2).map((item) => ({
          id: `episode-${item.episode.id}`,
          title: item.episode.title,
          subtitle: item.episode.podcast.title,
          href: `/${locale}/episodes/${item.episode.id}`,
          artworkUrl: item.episode.podcast.coverImageUrl ?? null,
          kind: "episode" as const,
        })),
        ...(dashboard.playlists ?? []).slice(0, 2).map((item) => ({
          id: `playlist-${item.id}`,
          title: item.title,
          subtitle: `${item._count.items} ${t("episodes")}`,
          href: `/${locale}/library/playlists/${item.id}`,
          kind: "playlist" as const,
        })),
      ]);
    } catch {
      if (isActive()) setLoadError(true);
    } finally {
      if (isActive()) setLoaded(true);
    }
  };

  useEffect(() => {
    if (!ready || !user) {
      setLoaded(true);
      return;
    }
    let active = true;
    void load(() => active);
    return () => {
      active = false;
    };
  }, [ready, user?.id]);

  if (!ready || !user) return null;

  const configs = [
    {
      id: "home-quick-access",
      type: "quick-access",
      enabled: true,
      order: 1,
      title: t("quickAccess"),
      href: `/${locale}/library`,
      actionLabel: t("library"),
    },
    {
      id: "home-continue-listening",
      type: "continue-listening",
      enabled: true,
      order: 2,
      title: t("continueListening"),
      subtitle: t("pickUpWhereYou"),
      href: `/${locale}/library`,
      actionLabel: t("library"),
    },
    {
      id: "home-made-for-you",
      type: "made-for-you",
      enabled: true,
      order: 3,
      title: t("recommended"),
      subtitle: t("basedOnYourListening"),
    },
  ];

  return (
    <SectionBuilder
      configs={configs}
      locale={locale}
      quickAccess={quickAccess}
      continueListening={continueItems}
      podcasts={recommended}
      loading={!loaded}
      error={loadError}
      onRetry={() => void load()}
    />
  );
}
