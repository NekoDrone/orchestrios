import { trackCode } from "#/lib/utils/track-code";
import { Diamond } from "#/components/misc/Diamond";
import { SubmitChangeCallout } from "#/components/misc/SubmitChangeCallout";
import { ArcRule } from "#/components/misc/ArcRule";
import { HeroStat, HeroStatUnit } from "#/components/page/HeroStat";
import { PageWrapper } from "#/components/page/PageWrapper";
import { TrackCredits } from "#/components/tracks/TrackCredits";
import { TrackMotifActivitiesWrapper } from "#/components/tracks/TrackMotifsActivitiesWrapper";
import { TrackTimeline } from "#/components/tracks/TrackTimeline";
import { getTrackBySlug } from "#/lib/data/get-track-by-slug";
import { useAtmosphereColor } from "#/lib/hooks/useAtmosphere";
import { tracksMap } from "#/lib/load";
import { toRomanNumeral } from "#/lib/utils";
import { releaseLogo, releasePatchLabel } from "#/lib/utils/release";
import {
    DEFAULT_ATMOSPHERE_COLOR,
    RELEASE_ATMOSPHERE_COLOR,
    RELEASE_COLOR
} from "#/lib/utils/color";
import { albumCover } from "#/lib/utils/album";
import { listJoin, notFoundSeo, seo } from "#/lib/seo";
import { Link, createFileRoute, notFound } from "@tanstack/react-router";

export const Route = createFileRoute("/_layout/tracks/$trackSlug")({
    loader: ({ params }) => {
        const track = getTrackBySlug(params.trackSlug);
        if (!track.ok)
            throw notFound({
                data: {
                    err: track.error,
                    slug: params.trackSlug,
                    map: tracksMap
                }
            });
        return track.value;
    },
    notFoundComponent: (e) => {
        if (
            e.data === undefined ||
            e.data === null ||
            !(typeof e.data === "object" && "err" in e.data) ||
            !(typeof e.data === "object" && "slug" in e.data) ||
            !(typeof e.data === "object" && "map" in e.data)
        )
            throw new Error(
                "Track not found but no data to support it. Something went very wrong."
            );

        const { data } = e;
        const { err, slug, map } = data;

        if (typeof err !== "string")
            throw new Error("mismatched error data from track slug lookup.");

        if (typeof slug !== "string")
            throw new Error("mismatched slug data from track slug lookup.");

        if (!(map instanceof Map))
            throw new Error("mismatched map data from track slug lookup.");

        return (
            <div>
                <p>No track with that name in the songbook.</p>
                <p>Error details:</p>
                <p>err: {err}</p>
                <p>slug: {slug}</p>
                <p>map: {JSON.stringify(Array.from(map.entries()))}</p>
            </div>
        );
    },
    head: ({ loaderData: track, params }) => {
        if (!track) return notFoundSeo("Track", `/tracks/${params.trackSlug}`);
        const kind = track.kind === "jingle" ? "jingle" : "track";
        // The first album with art; resolved albums carry no slug, so go by the entry's.
        const album = track.albums.find((a) =>
            albumCover({ slug: a.albumSlug })
        );
        const cover = album && albumCover({ slug: album.albumSlug });
        return seo({
            title: track.title,
            kind: `FFXIV ${kind}`,
            description: [
                `${track.title} is a Final Fantasy XIV ${kind} from ${track.release.name}, composed by ${listJoin(track.composers)}.`,
                track.description
            ]
                .filter(Boolean)
                .join(" "),
            path: `/tracks/${track.slug}`,
            image:
                album && cover
                    ? { src: cover, alt: `Cover art for ${album.album.title}` }
                    : undefined,
            themeColor: RELEASE_COLOR[track.release.slug],
            type: "music.song"
        });
    },
    component: RouteComponent
});

function RouteComponent() {
    const track = Route.useLoaderData();
    const { release } = track;
    const atmosphereColor =
        RELEASE_ATMOSPHERE_COLOR[release.slug] ?? DEFAULT_ATMOSPHERE_COLOR;
    useAtmosphereColor(atmosphereColor);

    const logo = releaseLogo(release);
    const sourceOf = track.motifs.find((m) => m.origin);
    // A blank line in the YAML starts a new paragraph.
    const notesParagraphs = (track.notes ?? "")
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter((p) => p !== "");

    return (
        <PageWrapper variant="half">
            <section className="pt-16">
                <div className={EYEBROW}>
                    <Link
                        to="/tracks"
                        className="text-accent hover:text-accent-alt focus-visible:text-accent-alt transition-colors"
                    >
                        Track
                    </Link>
                    <Diamond filled size={5} />
                    <span className="text-subtext-0 tracking-[0.24em]">
                        {trackCode(track)} · {toRomanNumeral(release.year)}
                    </span>
                    {sourceOf && (
                        <>
                            <Diamond filled size={5} />
                            <Link
                                to="/motifs/$motifSlug"
                                params={{ motifSlug: sourceOf.motifSlug }}
                                className="text-subtext-0 tracking-[0.24em] hover:text-accent-alt focus-visible:text-accent-alt transition-colors"
                            >
                                Source of {sourceOf.motif.name}
                            </Link>
                        </>
                    )}
                </div>
                <h1 className="mt-5 mb-0 font-serif font-normal text-[64px] leading-[1.02] tracking-wide text-balance">
                    {track.title}
                </h1>
                <TrackCredits />

                <div className="mt-10 grid gap-x-16 gap-y-10 md:grid-cols-[minmax(0,1fr)_240px]">
                    <div className="flex flex-col gap-4 max-w-[60ch]">
                        {track.description && (
                            <p className="m-0 text-[20px] leading-relaxed text-subtext-1">
                                {track.description}
                            </p>
                        )}
                        {notesParagraphs.map((paragraph, i) => (
                            <p
                                key={i}
                                className="m-0 text-[17px] leading-relaxed text-subtext-1/85"
                            >
                                {paragraph}
                            </p>
                        ))}
                        {!track.description && notesParagraphs.length === 0 && (
                            <SubmitChangeCallout
                                prompt="Know it well?"
                                className="m-0 italic text-[17px] text-subtext-0"
                            >
                                Nothing has been written about {track.title}{" "}
                                yet.
                            </SubmitChangeCallout>
                        )}
                    </div>
                    <div className="h-full flex flex-col gap-10">
                        <dl className="m-0 border-l border-text/13 pl-6 flex flex-col gap-6">
                            <HeroStat label="Length">
                                <span>{track.duration}</span>
                            </HeroStat>
                            <HeroStat label="Released">
                                <span>{releasePatchLabel(release)}</span>
                                <HeroStatUnit>
                                    {release.name},{" "}
                                    {track.order === undefined
                                        ? "jingle"
                                        : `tr. ${track.order}`}
                                </HeroStatUnit>
                            </HeroStat>
                        </dl>
                        {/* The logo takes whatever height the notes leave, centred in it. */}
                        {logo && (
                            <div className="flex-1 flex items-center justify-center">
                                <img
                                    src={logo.src}
                                    alt={`${logo.name} logo`}
                                    width={740}
                                    height={490}
                                    className="block w-full h-auto opacity-90"
                                />
                            </div>
                        )}
                    </div>
                </div>
            </section>

            <ArcRule className="mt-16" />

            <TrackTimeline />
            <TrackMotifActivitiesWrapper />
        </PageWrapper>
    );
}

/** The small line above the title: "Track ◆ ARR-015 · MMXIII". */
const EYEBROW =
    "self-start inline-flex flex-wrap gap-x-4 gap-y-1 items-center font-sans font-light text-[11px] uppercase tracking-[0.42em]";
