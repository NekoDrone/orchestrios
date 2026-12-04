import { SectionHead } from "#/components/misc/SectionHead";
import { SubmitChangeCallout } from "#/components/misc/SubmitChangeCallout";
import { MotifPositionBar } from "#/components/motifs/MotifPositionBar";
import type { MotifAppearance } from "#/lib/data/get-motif-summaries";
import { trackCode } from "#/lib/utils/track-code";
import { secondsToMinSecondsString } from "#/lib/utils/datetime";
import { releasePatchLabel } from "#/lib/utils/release";
import { Route } from "#/routes/_layout/motifs/$motifSlug";
import { Link } from "@tanstack/react-router";

/** Every track the motif is heard in, grouped by patch, in catalogue order. */
export const MotifAppearances = () => {
    const { appearances } = Route.useLoaderData();
    // Appearances are already in catalogue order, so groups come out in release order.
    const groups = [
        ...Map.groupBy(appearances, ({ track }) => track.release.slug).values()
    ];

    return (
        <section className="pt-20" aria-label="Heard in">
            <SectionHead label="Heard in" num={2} />
            {groups.length === 0 ? (
                <SubmitChangeCallout>
                    No track has been tagged with this motif yet.
                </SubmitChangeCallout>
            ) : (
                <div className="flex flex-col gap-12">
                    {groups.map((group) => {
                        const { release } = group[0].track;
                        return (
                            <div key={release.slug}>
                                <header className="flex items-baseline gap-4 pb-3 border-b border-text/13">
                                    <span className="font-mono text-[13px] text-accent w-12 shrink-0">
                                        {releasePatchLabel(release)}
                                    </span>
                                    <h3 className="m-0 font-serif font-medium text-[22px]">
                                        {release.name}
                                    </h3>
                                    <span className="flex-1" />
                                    <span className="font-serif italic text-[15px] text-subtext-0">
                                        {group.length}{" "}
                                        {group.length === 1
                                            ? "track"
                                            : "tracks"}
                                    </span>
                                </header>
                                <ol className="list-none m-0 p-0 divide-y divide-overlay-0">
                                    {group.map((a) => (
                                        <Row
                                            key={a.track.slug}
                                            appearance={a}
                                        />
                                    ))}
                                </ol>
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
    );
};

const Row = ({
    appearance: { track, entry }
}: {
    appearance: MotifAppearance;
}) => (
    <li
        className={
            "grid grid-cols-[72px_minmax(0,1fr)_auto] md:grid-cols-[72px_minmax(0,1fr)_180px_auto] gap-x-5 gap-y-1 items-center py-3 pl-2 -ml-2" +
            (entry.origin
                ? " bg-linear-to-r from-accent/6 to-transparent to-60%"
                : "")
        }
    >
        <span className="font-mono text-xs tracking-wide text-subtext-0">
            {trackCode(track)}
        </span>
        <div className="flex items-baseline gap-3 min-w-0">
            <Link
                to="/tracks/$trackSlug"
                params={{ trackSlug: track.slug }}
                className="font-serif text-[19px] leading-tight hover:text-accent transition-colors overflow-hidden text-ellipsis whitespace-nowrap"
            >
                {track.title}
            </Link>
            {entry.origin && (
                <span className="text-[9.5px] tracking-[0.26em] uppercase font-mono text-accent">
                    source
                </span>
            )}
        </div>
        <MotifPositionBar
            duration={track.duration}
            at={entry.at}
            className="hidden md:block"
        />
        {/* Only the first passage is stamped; the position bar shows the rest. */}
        <span className="flex items-center gap-1.5 justify-end">
            {entry.at.slice(0, 1).map(({ start, end }) => (
                <span key={start} className="flex items-center">
                    <Stamp seconds={start} />
                    {end !== undefined && (
                        <>
                            <span className="h-px w-2 bg-overlay-0" />
                            <Stamp seconds={end} />
                        </>
                    )}
                </span>
            ))}
            {entry.at.length > 1 && (
                <span
                    className="font-mono text-[10.5px] text-subtext-0"
                    title={`Heard ${entry.at.length} times in this track`}
                >
                    +{entry.at.length - 1}
                </span>
            )}
        </span>
        {entry.note && (
            <span className="col-start-2 col-span-full italic text-[15px] text-subtext-1">
                {entry.note}
            </span>
        )}
    </li>
);

const Stamp = ({ seconds }: { seconds: number }) => (
    <span className="text-[10.5px] border border-solid border-text/13 py-0.5 px-1 font-mono text-subtext-1">
        {secondsToMinSecondsString(seconds)}
    </span>
);
