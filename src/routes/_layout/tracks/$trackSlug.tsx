import { trackCode } from "#/lib/utils/track-code";
import { Diamond } from "#/components/misc/Diamond";
import { RuleMark } from "#/components/misc/RuleMark";
import { PageWrapper } from "#/components/page/PageWrapper";
import { TrackCredits } from "#/components/tracks/TrackCredits";
import { TrackMotifActivitiesWrapper } from "#/components/tracks/TrackMotifsActivitiesWrapper";
import { TrackTimeline } from "#/components/tracks/TrackTimeline";
import { getTrackBySlug } from "#/lib/data/get-track-by-slug";
import { useAtmosphereColor } from "#/lib/hooks/useAtmosphere";
import { tracksMap } from "#/lib/load";
import { toRomanNumeral } from "#/lib/utils";
import { releasePatchLabel } from "#/lib/utils/release";
import {
    DEFAULT_ATMOSPHERE_COLOR,
    RELEASE_ATMOSPHERE_COLOR
} from "#/lib/utils/color";
import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { Fragment } from "react/jsx-runtime";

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
    head: ({ loaderData }) => ({
        meta: [
            {
                title: loaderData
                    ? `Orchestrios - ${loaderData.title}`
                    : "Orchestrios - Track not found"
            }
        ]
    }),
    component: RouteComponent
});

function RouteComponent() {
    const track = Route.useLoaderData();
    const { release } = track;
    const atmosphereColor =
        RELEASE_ATMOSPHERE_COLOR[release.slug] ?? DEFAULT_ATMOSPHERE_COLOR;
    useAtmosphereColor(atmosphereColor);
    // A blank line in the YAML starts a new paragraph.
    const notesParagraphs = (track.notes ?? "")
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter((p) => p !== "");

    return (
        <PageWrapper variant="half">
            <section className="pt-20 max-w-[1080px] flex flex-col items-center">
                <div className="font-sans font-light text-[11px] text-subtext-0 uppercase tracking-[0.24em] flex gap-4 items-center">
                    <span>
                        {releasePatchLabel(release)} - {track.release.name}
                    </span>
                    <Diamond filled size={5} />
                    <span>{trackCode(track)}</span>
                </div>
                <h2 className="tracking-wide text-7xl font-normal uppercase mt-4 text-center text-balance">
                    {track.title}
                </h2>
                <TrackCredits />
            </section>
            <RuleMark width={600} className="mx-auto" />
            <section className="pt-8 max-w-[1080px] flex flex-col items-center gap-6">
                <div className="font-sans font-light text-[11px] text-subtext-1 uppercase tracking-[0.24em] flex gap-3 items-center">
                    <span>
                        {track.release.name},{" "}
                        {track.order === undefined
                            ? "Jingle"
                            : `Tr. ${track.order}`}
                    </span>
                    <Diamond filled={false} size={3} />
                    <span>{toRomanNumeral(track.release.year)}</span>
                    <>
                        <Diamond filled={false} size={3} />
                        <span>{track.duration}</span>
                    </>
                    {track.motifs.some((m) => m.origin) && (
                        <Fragment>
                            <Diamond filled={false} size={3} />
                            <span>
                                Source of:{" "}
                                <Link
                                    to="/motifs/$motifSlug"
                                    params={{
                                        motifSlug:
                                            track.motifs.find((m) => m.origin)
                                                ?.motifSlug ?? ""
                                    }}
                                    className="hover:text-accent text-text transition-colors"
                                >
                                    {
                                        track.motifs.find((m) => m.origin)
                                            ?.motif.name
                                    }
                                </Link>
                            </span>
                        </Fragment>
                    )}
                </div>
                {track.description && (
                    <p className="text-lg text-wrap max-w-120 text-center">
                        {track.description}
                    </p>
                )}
                {notesParagraphs.length > 0 && (
                    <div className="flex flex-col gap-4 max-w-[60ch]">
                        {notesParagraphs.map((paragraph, i) => (
                            <p
                                key={i}
                                className="m-0 text-[17px] leading-relaxed text-subtext-1/85"
                            >
                                {paragraph}
                            </p>
                        ))}
                    </div>
                )}
            </section>
            <TrackTimeline />
            <TrackMotifActivitiesWrapper />
        </PageWrapper>
    );
}
