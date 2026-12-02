import { SectionHead } from "#/components/misc/SectionHead";
import { SubmitChangeCallout } from "#/components/misc/SubmitChangeCallout";
import type { ActivityTrack } from "#/lib/data/get-activity-sections";
import { trackCode } from "#/lib/search/songbook";
import { releasePatchLabel } from "#/lib/utils/release";
import { Route } from "#/routes/_layout/activities/$activitySlug";
import { Link } from "@tanstack/react-router";

/** Every track heard in the activity, in catalogue order, with where in it each plays. */
export const ActivityTracks = () => {
    const { activity, tracks } = Route.useLoaderData();

    return (
        <section className="pt-16 pb-8" aria-label="Music">
            <SectionHead label="Music" num={1} />
            {tracks.length === 0 ? (
                <SubmitChangeCallout>
                    No track has been tagged as playing in {activity.name} yet.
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
                        <span className="hidden md:block">Version</span>
                        <span className="text-right">Length</span>
                    </div>
                    <ol className="list-none m-0 p-0 divide-y divide-overlay-0">
                        {tracks.map((t) => (
                            <Row key={t.track.slug} entry={t} />
                        ))}
                    </ol>
                </>
            )}
        </section>
    );
};

/** Shared by the rows and their column header, so the two line up. */
const ROW_GRID =
    "grid grid-cols-[72px_minmax(0,1fr)_auto] md:grid-cols-[72px_minmax(0,1fr)_64px_56px] gap-x-5 pl-2 -ml-2";

const Row = ({ entry: { track, notes } }: { entry: ActivityTrack }) => (
    <li className={ROW_GRID + " gap-y-1 items-baseline py-3.5"}>
        <span className="font-mono text-xs tracking-wide text-subtext-0">
            {trackCode(track.release, track.order)}
        </span>
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 min-w-0">
            <Link
                to="/tracks/$trackSlug"
                params={{ trackSlug: track.slug }}
                className="font-serif text-[20px] leading-tight hover:text-accent transition-colors"
            >
                {track.title}
            </Link>
            {notes.length > 0 && (
                <span className="italic text-[15px] text-subtext-1">
                    {notes.join(" · ")}
                </span>
            )}
        </div>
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
