import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import {
  catalogGet,
  type CatalogCategory,
  type CatalogEpisode,
  type CatalogPlaylist,
  type CatalogPodcast,
} from "@/lib/catalog";
import { SocialDiscovery } from "@/components/social-discovery";
import { DiscoveryHero } from "@/components/discovery-hero";
import { PageSectionSlot } from "@/components/page-section-slot";
import {
  CategoryExplorerSection,
  CommunityPicksSection,
  EpisodeFeedSection,
  PodcastGridSection,
  PopularCreatorsSection,
  TrendingEpisodesSection,
  type CreatorItem,
} from "@/components/discovery";
import { getTranslations, setRequestLocale } from "next-intl/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale === "fa" ? "fa" : "en",
    namespace: "pageExplore",
  });
  return { title: t("metaTitle"), description: t("metaDescription") };
}

export default async function ExplorePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const t = await getTranslations("pageExplore");
  const { locale } = await params;
  setRequestLocale(locale === "fa" ? "fa" : "en");
  const { q, category } = await searchParams;

  const loc = locale === "fa" ? "fa" : "en";
  const [
    podcasts,
    episodes,
    featured,
    categories,
    trending,
    publicPlaylists,
    popular,
  ] = await Promise.all([
    catalogGet<{ items: CatalogPodcast[] }>(
      `/catalog/podcasts?limit=24${q ? `&q=${encodeURIComponent(q)}` : ""}${category ? `&category=${encodeURIComponent(category)}` : ""}`,
      { items: [] },
    ),
    catalogGet<{ items: CatalogEpisode[] }>(
      "/catalog/episodes/latest?limit=12",
      { items: [] },
    ),
    catalogGet<CatalogPodcast[]>("/catalog/podcasts/featured?limit=8", []),
    catalogGet<CatalogCategory[]>("/catalog/categories", []),
    catalogGet<{ items: CatalogEpisode[] }>(
      "/catalog/episodes/trending?limit=8",
      { items: [] },
    ),
    catalogGet<CatalogPlaylist[]>("/catalog/playlists", []),
    catalogGet<CatalogPodcast[]>("/catalog/podcasts/popular?limit=8", []),
  ]);
  const list = podcasts.items ?? [];
  const latest = episodes.items ?? [];
  const trendingItems = trending.items ?? [];
  const featuredSet =
    q || category
      ? list
      : featured.length
        ? featured
        : list.filter((p) => p.totalEpisodes > 0).slice(0, 8);
  const creators: CreatorItem[] = popular
    .filter((podcast) => podcast.author)
    .map((podcast) => ({
      id: podcast.id,
      name: podcast.author ?? "",
      href: `/${locale}/explore?q=${encodeURIComponent(podcast.author ?? "")}`,
      description: podcast.title,
    }))
    .slice(0, 8);

  return (
    <main className="listener-page">
      <PageSectionSlot locale={loc} pageKey="explore" slot="top" />
      <header className="listener-header">
        <div>
          <span className="listener-eyebrow">{t("discoverSomethingNew")}</span>
          <h1>{q ? t("searchResults") : t("explorePodcasts")}</h1>
          <p>{t("storiesIdeasAndConversations")}</p>
        </div>
        <Link className="listener-action" href={`/${locale}/library`}>
          {t("myLibrary")}
        </Link>
      </header>
      <form className="explore-search" action={`/${locale}/explore`}>
        <label htmlFor="q">{t("searchPodcasts")}</label>
        <div>
          <input
            id="q"
            name="q"
            className="ui-input"
            defaultValue={q ?? ""}
            placeholder={t("podcastCreatorOrTopic")}
          />
          <button
            type="submit"
            className="explore-search-icon-button"
            aria-label={t("search")}
            title={t("search")}
          >
            <Search size={19} aria-hidden="true" />
          </button>
        </div>
      </form>
      <CategoryExplorerSection
        locale={loc}
        title={t("categories")}
        categories={categories}
      />
      {!q && !category ? (
        <DiscoveryHero
          podcasts={
            q || category ? featuredSet : popular.length ? popular : featuredSet
          }
          locale={loc}
        />
      ) : null}
      <PodcastGridSection
        locale={loc}
        title={t("featuredPodcasts")}
        subtitle={t("editorialPicks")}
        podcasts={featuredSet}
        emptyMessage={t("podcastsWillAppearHere")}
      />
      <TrendingEpisodesSection
        locale={loc}
        title={t("trendingEpisodes")}
        subtitle={t("basedOnRealListening")}
        episodes={trendingItems}
        emptyMessage={t("trendingAppearsOnceVerified")}
      />
      <CommunityPicksSection
        locale={loc}
        title={t("publicPlaylists")}
        subtitle={t("madeByListeners")}
        playlists={publicPlaylists}
        emptyMessage={t("noPublicPlaylistsHave")}
      />
      <SocialDiscovery locale={locale} />
      <EpisodeFeedSection
        locale={loc}
        title={t("latestEpisodes")}
        subtitle={t("justPublished")}
        episodes={latest}
        emptyMessage={t("noRecentEpisodesYet")}
      />
      <PopularCreatorsSection
        locale={loc}
        title={t("popularCreators")}
        subtitle={t("voicesToFollow")}
        creators={creators}
      />
      <PageSectionSlot locale={loc} pageKey="explore" slot="bottom" />
    </main>
  );
}
