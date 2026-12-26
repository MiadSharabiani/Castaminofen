import { getTranslations } from "next-intl/server";
import {
  catalogGet,
  DEFAULT_HOME_HERO,
  type CatalogCategory,
  type CatalogEpisode,
  type CatalogPlaylist,
  type CatalogPodcast,
  type HomeHeroResponse,
} from "@/lib/catalog";
import { HomePersonal } from "@/components/home-personal";
import { HomeFeaturedHero } from "@/components/home-featured-hero";
import { HomePodcastBillboard } from "@/components/home-podcast-billboard";
import { PageSectionSlot } from "@/components/page-section-slot";
import {
  CategoryExplorerSection,
  CommunityPicksSection,
  FeaturedHeroSection,
  NewReleasesSection,
  PodcastCarouselSection,
  PopularCreatorsSection,
  TrendingEpisodesSection,
  type CreatorItem,
} from "@/components/discovery";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const tx = await getTranslations("pageHome");
  const { locale } = await params;
  const t = await getTranslations();

  const loc = locale === "fa" ? "fa" : "en";
  const [
    featured,
    allPodcasts,
    latest,
    trending,
    categories,
    publicPlaylists,
    homeHero,
  ] = await Promise.all([
    catalogGet<CatalogPodcast[]>("/catalog/podcasts/featured?limit=8", []),
    catalogGet<{ items: CatalogPodcast[] }>("/catalog/podcasts?limit=12", {
      items: [],
    }),
    catalogGet<{ items: CatalogEpisode[] }>(
      "/catalog/episodes/latest?limit=8",
      { items: [] },
    ),
    catalogGet<{ items: CatalogEpisode[] }>(
      "/catalog/episodes/trending?limit=8",
      { items: [] },
    ),
    catalogGet<CatalogCategory[]>("/catalog/categories", []),
    catalogGet<CatalogPlaylist[]>("/catalog/playlists", []),
    catalogGet<HomeHeroResponse>("/catalog/home-hero", DEFAULT_HOME_HERO, 0),
  ]);
  const popularPodcasts = homeHero.popularPodcasts ?? [];
  const homePodcasts = featured.length
    ? featured
    : popularPodcasts.length
      ? popularPodcasts
      : (allPodcasts.items ?? []);
  const classicHeroPodcasts = homeHero.classicSelectedPodcast
    ? [
        homeHero.classicSelectedPodcast,
        ...homePodcasts.filter(
          (podcast) => podcast.id !== homeHero.classicSelectedPodcast?.id,
        ),
      ]
    : homePodcasts;
  const featuredLead = homePodcasts[0];
  const featuredRest = homePodcasts.slice(1, 5);
  const creators: CreatorItem[] = Array.from(
    new Map(
      (allPodcasts.items ?? [])
        .filter((p) => p.author)
        .map((p) => [p.author!, p]),
    ).values(),
  )
    .slice(0, 8)
    .map((podcast) => ({
      id: podcast.id,
      name: podcast.author ?? "",
      href: `/${locale}/explore?q=${encodeURIComponent(podcast.author ?? "")}`,
      description: podcast.title,
    }));

  return (
    <>
      {homeHero.settings.mode === "billboard" ? (
        <HomePodcastBillboard
          popularPodcasts={popularPodcasts}
          sponsoredPodcasts={homeHero.sponsoredPodcasts ?? []}
          locale={loc}
          intervalMs={homeHero.settings.billboardIntervalMs}
          autoRotate={homeHero.settings.autoRotate}
          title={
            loc === "fa"
              ? "پادکست‌هایی که نباید از دست بدهید"
              : "The podcasts worth your time"
          }
          description={
            loc === "fa"
              ? "بر اساس زمان شنیدن واقعی مخاطبان، به‌روز شده و منتخب تیم کستامینوفن."
              : "Ranked by real listening time and curated by the Castaminofen team."
          }
          exploreLabel={t("home.explore")}
          detailLabel={tx("viewAll")}
          sponsoredLabel={loc === "fa" ? "پیشنهاد ویژه" : "SPONSORED"}
          popularLabel={
            loc === "fa" ? "۱۰ پادکست پرشنونده" : "TOP 10 MOST LISTENED"
          }
          emptyLabel={
            loc === "fa"
              ? "با شروع شنیدن پادکست‌ها، این بیلبورد کامل می‌شود."
              : "This billboard will fill up as listening activity grows."
          }
        />
      ) : (
        <HomeFeaturedHero
          podcasts={classicHeroPodcasts}
          locale={loc}
          eyebrow={t("home.eyebrow")}
          title={t("home.title").replace("\n", " ")}
          description={t("home.description")}
          exploreLabel={t("home.explore")}
          detailLabel={tx("viewAll")}
          intervalMs={homeHero.settings.classicIntervalMs}
          slideCount={homeHero.settings.classicSlideCount}
          selectedPodcastSlug={homeHero.settings.classicSelectedPodcastSlug}
          autoRotate={homeHero.settings.autoRotate}
        />
      )}

      <PageSectionSlot locale={loc} pageKey="home" slot="top" />
      <PageSectionSlot locale={loc} pageKey="home" slot="after-hero" />

      <HomePersonal locale={loc} />

      <FeaturedHeroSection
        locale={loc}
        title={t("home.featured")}
        subtitle={t("home.featuredDescription")}
        href={`/${locale}/explore`}
        actionLabel={tx("viewAll")}
        podcasts={featuredLead ? [featuredLead] : []}
      />
      <PodcastCarouselSection
        locale={loc}
        title={tx("curatedForYou")}
        subtitle={t("home.featuredDescription")}
        href={`/${locale}/explore`}
        actionLabel={tx("viewAll")}
        podcasts={featuredRest}
      />
      <TrendingEpisodesSection
        locale={loc}
        title={tx("trendingEpisodes")}
        subtitle={tx("basedOnRealListening")}
        href={`/${locale}/explore`}
        actionLabel={tx("explore")}
        episodes={trending.items ?? []}
        emptyMessage={tx("trendingAppearsOnceVerified")}
      />
      <NewReleasesSection
        locale={loc}
        title={t("home.recent")}
        subtitle={tx("freshFromTheFeed")}
        href={`/${locale}/explore`}
        actionLabel={tx("explore")}
        episodes={latest.items ?? []}
        emptyMessage={t("home.empty")}
      />
      <CategoryExplorerSection
        locale={loc}
        title={tx("categories")}
        subtitle={tx("topics")}
        categories={categories}
      />
      <CommunityPicksSection
        locale={loc}
        title={tx("curatedPlaylists")}
        subtitle={tx("madeByListeners")}
        href={`/${locale}/explore`}
        actionLabel={tx("viewAll")}
        playlists={publicPlaylists}
        emptyMessage={tx("noPublicPlaylistsHave")}
      />
      <PopularCreatorsSection
        locale={loc}
        title={tx("popularCreators")}
        subtitle={tx("voicesToFollow")}
        href={`/${locale}/explore`}
        actionLabel={tx("viewAll")}
        creators={creators}
      />
      <PageSectionSlot locale={loc} pageKey="home" slot="bottom" />
    </>
  );
}
