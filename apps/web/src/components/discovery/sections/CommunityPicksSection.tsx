import Link from "next/link";
import {
  HorizontalScroller,
  SectionFrame,
  SectionSkeleton,
} from "../primitives";
import type { SectionComponentProps } from "../types";

export function CommunityPicksSection(props: SectionComponentProps) {
  const playlists = props.playlists ?? [];
  return (
    <SectionFrame
      props={props}
      skeleton={<SectionSkeleton variant="creator" count={4} />}
      emptyMessage={
        props.locale === "fa"
          ? "فهرست پخش عمومی در دسترس نیست."
          : "No public community playlists are available."
      }
    >
      {playlists.length ? (
        <HorizontalScroller
          label={props.title ?? "Community picks"}
          locale={props.locale}
        >
          {playlists.map((playlist) => (
            <Link
              key={playlist.id}
              className="discovery-community-pick"
              href={`/${props.locale}/playlists/${playlist.slug}`}
            >
              <strong>{playlist.title}</strong>
              <small>
                {playlist.user.profile?.displayName ??
                  (props.locale === "fa" ? "کاربر" : "Listener")}{" "}
                · {playlist._count.items}{" "}
                {props.locale === "fa" ? "قسمت" : "episodes"}
              </small>
            </Link>
          ))}
        </HorizontalScroller>
      ) : null}
    </SectionFrame>
  );
}
