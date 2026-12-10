import { SectionHead } from "#/components/misc/SectionHead";
import { SubmitChangeCallout } from "#/components/misc/SubmitChangeCallout";
import type { AlbumSummary } from "#/lib/data/get-album-summaries";
import { releasePatchLabel } from "#/lib/utils/release";
import { trackCode } from "#/lib/utils/track-code";
import { Route } from "#/routes/_layout/albums/$albumSlug";
import { Link } from "@tanstack/react-router";

export const AlbumTracklist = () => {
    const { album, tracks } = Route.useLoaderData();

    return (
        <section className="pt-16 pb-8" aria-label="Tracklist">
            <SectionHead label="Tracklist" num={1} />
            {tracks.length === 0 ? (
                <SubmitChangeCallout prompt="Know the tracklist?">
                    No track has been linked to {album.title} yet.
                </SubmitChangeCallout>
            ) : (
                <>
                    <div
                        className={
                            ROW_GRID +
                            " pb-3 border-b border-text/13 font-mono text-[10px] uppercase tracking-[0.28em] text-subtext-0 items-baseline"
                        }
                        aria-hidden="true"
                    >
                        <span>No.</span>
                        <span>Track</span>
                        <span className="hidden md:block">Code</span>
                        <span className="hidden md:block">Version</span>
                        <span className="text-right">Length</span>
                    </div>
                    <ol className="list-none m-0 p-0 divide-y divide-overlay-0">
                        {tracks.map((t) => (
                            <Row
                                key={`${t.track.slug}-${t.number}`}
                                entry={t}
                            />
                        ))}
                    </ol>
                </>
            )}
        </section>
    );
};

const ROW_GRID =
    "grid grid-cols-[40px_minmax(0,1fr)_auto] md:grid-cols-[40px_minmax(0,1fr)_88px_64px_56px] gap-x-5 pl-2 -ml-2";

const Row = ({
    entry: { track, number }
}: {
    entry: AlbumSummary["tracks"][number];
}) => (
    <li className={ROW_GRID + " items-baseline py-3.5"}>
        <span className="font-mono text-xs tabular-nums text-subtext-0">
            {String(number).padStart(2, "0")}
        </span>
        <Link
            to="/tracks/$trackSlug"
            params={{ trackSlug: track.slug }}
            className="font-serif text-[20px] leading-tight hover:text-accent transition-colors min-w-0"
        >
            {track.title}
        </Link>
        <span className="hidden md:block font-mono text-xs tracking-wide text-subtext-0">
            {trackCode(track)}
        </span>
        <span
            className="hidden md:block font-mono text-[12px] tabular-nums text-subtext-1"
            title={track.release.name}
        >
            {releasePatchLabel(track.release)}
        </span>
        <span className="font-mono text-[12px] tabular-nums text-subtext-1 text-right">
            {track.duration}
        </span>
    </li>
);
