import Link from "next/link";
import { Search } from "lucide-react";
import { getTranslations } from "next-intl/server";
import {
  EpisodeListSection,
  PodcastGridSection,
  PopularCreatorsSection,
  type CreatorItem,
} from "@/components/discovery";
const API = (
  process.env.API_BASE_URL ??
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  "http://localhost:4000/api/v1"
).replace(/\/$/, "");
type Results = {
  podcasts: {
    id: string;
    title: string;
    slug: string;
    author: string | null;
    coverImageUrl: string | null;
    totalEpisodes: number;
  }[];
  episodes: {
    id: string;
    title: string;
    podcast: { title: string; slug: string };
  }[];
  users: {
    id: string;
    displayName: string;
    handle: string | null;
    avatarKey: string | null;
  }[];
  groups: {
    id: string;
    name: string;
    slug: string;
    _count: { members: number };
  }[];
};
async function search(q: string): Promise<Results> {
  if (q.trim().length < 2)
    return { podcasts: [], episodes: [], users: [], groups: [] };
  try {
    const r = await fetch(`${API}/catalog/search?q=${encodeURIComponent(q)}`, {
      cache: "no-store",
    });
    return r.ok
      ? (await r.json()).data
      : { podcasts: [], episodes: [], users: [], groups: [] };
  } catch {
    return { podcasts: [], episodes: [], users: [], groups: [] };
  }
}
export default async function SearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const t = await getTranslations("pageSearch");
  const { locale } = await params;
  const q = (await searchParams).q?.trim() ?? "";
  const data = await search(q);
  const total =
    data.podcasts.length +
    data.episodes.length +
    data.users.length +
    data.groups.length;
  const creators: CreatorItem[] = data.users
    .filter((user) => user.handle)
    .map((user) => ({
      id: user.id,
      name: user.displayName,
      href: `/${locale}/profiles/${user.handle}`,
      description: `@${user.handle ?? ""}`,
    }));
  return (
    <main className="listener-page unified-search-page">
      <header className="listener-header">
        <div>
          <span className="listener-eyebrow">{t("unifiedDiscovery")}</span>
          <h1>{t("searchResults")}</h1>
          <p>
            {q ? `${t("resultsFor")} «${q}»` : t("searchEpisodesPeopleAnd")}
          </p>
        </div>
      </header>
      <form className="explore-search" action={`/${locale}/search`}>
        <label htmlFor="unified-search">{t("searchEverything")}</label>
        <div>
          <input
            id="unified-search"
            name="q"
            defaultValue={q}
            minLength={2}
            maxLength={80}
            placeholder={t("namePhraseOrKeyword")}
          />
          <button type="submit">
            <Search size={16} />
            {t("search")}
          </button>
        </div>
      </form>
      {q.length >= 2 && (
        <p className="listener-muted">
          {total.toLocaleString(locale)} {t("results")}
        </p>
      )}
      {q.length >= 2 && !total && (
        <div className="listener-empty">
          <h3>{t("noResultsFound")}</h3>
          <p>{t("tryADifferentSearch")}</p>
        </div>
      )}
      {data.podcasts.length > 0 && (
        <PodcastGridSection
          locale={locale as "en" | "fa"}
          title={t("podcasts")}
          podcasts={data.podcasts}
        />
      )}
      {data.episodes.length > 0 && (
        <EpisodeListSection
          locale={locale as "en" | "fa"}
          title={t("episodes2")}
          episodes={data.episodes}
        />
      )}
      {creators.length > 0 && (
        <PopularCreatorsSection
          locale={locale as "en" | "fa"}
          title={t("people")}
          creators={creators}
        />
      )}
      {data.groups.length > 0 && (
        <section className="listener-section">
          <h2>{t("groups")}</h2>
          <div className="simple-list">
            {data.groups.map((x) => (
              <Link key={x.id} href={`/${locale}/groups/${x.id}`}>
                <strong>{x.name}</strong>
                <span>
                  {x._count.members} {t("members")}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
