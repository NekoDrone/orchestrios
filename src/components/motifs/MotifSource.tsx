import { Crystal } from "#/components/misc/Crystal";
import { SectionHead } from "#/components/misc/SectionHead";
import { SubmitChangeCallout } from "#/components/misc/SubmitChangeCallout";
import { MotifPositionBar } from "#/components/motifs/MotifPositionBar";
import type { MotifAppearance } from "#/lib/data/get-motif-summaries";
import { trackCode } from "#/lib/search/songbook";
import { numToDuration } from "#/lib/utils";
import { groupCredits, joinAmpersand } from "#/lib/utils/credits";
import { releasePatchLabel } from "#/lib/utils/release";
import { Route } from "#/routes/_layout/motifs/$motifSlug";
import { ArrowRightIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";

/** The track the motif originates in, set apart from every later reflection of it. */
export const MotifSource = () => {
    const { origin } = Route.useLoaderData();

    return (
        <section className="pt-16" aria-label="Source">
            <SectionHead label="Source" num={1} />
            {origin ? (
                <SourcePlate track={origin.track} entry={origin.entry} />
            ) : (
                <SubmitChangeCallout>
                    No track has been tagged as this motif&apos;s source yet.
                </SubmitChangeCallout>
            )}
        </section>
    );
};

const SourcePlate = ({ track, entry }: MotifAppearance) => {
    const credits = groupCredits(track);
    const passages = entry.at
        .map(
            ({ start, end }) =>
                numToDuration(start) + (end ? ` – ${numToDuration(end)}` : "")
        )
        .join(", ");

    return (
        <div className="relative isolate grid gap-x-12 gap-y-8 md:grid-cols-[180px_minmax(0,1fr)] bg-surface/40 px-8 py-9">
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 -z-10 bg-radial-[ellipse_26%_55%_at_12%_50%] from-accent/4 to-transparent"
            />

            <div className="flex flex-col items-center justify-center gap-5">
                <Crystal height={84} />
                <span className="font-mono text-[10px] uppercase tracking-[0.36em] text-accent">
                    Source
                </span>
            </div>

            <div className="flex flex-col gap-3 min-w-0">
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-subtext-0">
                    {trackCode(track.release, track.order)} ·{" "}
                    {releasePatchLabel(track.release)} {track.release.name}
                </span>
                <Link
                    to="/tracks/$trackSlug"
                    params={{ trackSlug: track.slug }}
                    className="self-start font-serif text-[36px] leading-tight hover:text-accent transition-colors"
                >
                    {track.title}
                </Link>
                {credits.length > 0 && (
                    <p className="m-0 text-[15px] font-light tracking-wide">
                        {credits.map(({ label, people }, i) => (
                            <span key={label}>
                                {i > 0 && (
                                    <span className="text-subtext-0 px-2">
                                        ·
                                    </span>
                                )}
                                <span className="text-subtext-0">{label}</span>{" "}
                                <span className="italic text-subtext-1">
                                    {joinAmpersand(people)}
                                </span>
                            </span>
                        ))}
                    </p>
                )}
                {entry.note && (
                    <p className="m-0 italic text-[17px] text-subtext-1">
                        {entry.note}
                    </p>
                )}

                <div className="mt-4">
                    <p className="m-0 mb-2 font-mono text-[10px] uppercase tracking-[0.28em] text-subtext-0">
                        Stated at{" "}
                        <span className="text-subtext-1 tracking-[0.12em]">
                            {passages}
                        </span>
                    </p>
                    <MotifPositionBar
                        duration={track.duration}
                        at={entry.at}
                        detailed
                    />
                </div>

                <Link
                    to="/tracks/$trackSlug"
                    params={{ trackSlug: track.slug }}
                    className="self-start mt-2 uppercase font-sans tracking-[0.2em] text-[9px] text-subtext-0 hover:text-accent transition-colors flex gap-1 items-center"
                >
                    <span>Open the track</span>
                    <ArrowRightIcon size={12} />
                </Link>
            </div>
        </div>
    );
};
