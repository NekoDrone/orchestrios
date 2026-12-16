import { Diamond } from "#/components/misc/Diamond";
import { SubmitChangeCallout } from "#/components/misc/SubmitChangeCallout";
import type { MotifSummary } from "#/lib/data/get-motif-summaries";
import { motifsMap } from "#/lib/load";
import { trackCode } from "#/lib/utils/track-code";
import type { TrackTimestamp } from "#/lib/types/data/track";
import { secondsToMinSecondsString } from "#/lib/utils/datetime";
import { releasePatchLabel } from "#/lib/utils/release";
import { ArrowRightIcon, PlusIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";
import { Fragment, useState } from "react";

/** Shared by the rows and the column header above them, so the two line up. */
export const MOTIF_ROW_GRID =
    "grid grid-cols-[minmax(0,1fr)_auto_12px] md:grid-cols-[minmax(0,1.5fr)_minmax(0,1.2fr)_64px_44px_12px] gap-x-3 gap-y-1 md:gap-5 items-center pl-3 pr-[10px]";

/**
 * How many reflections the expanded row lists, after the source, before handing off to
 * the motif page.
 */
const REFLECTIONS_SHOWN = 4;

export const MotifRow = ({ summary }: { summary: MotifSummary }) => {
    const [open, setOpen] = useState(false);
    const { motif, appearances, origin } = summary;
    const panelId = `motif-${motif.slug}-details`;
    const toggle = () => setOpen((o) => !o);

    // The source leads, then the first few reflections in catalogue order.
    const shown = [
        ...(origin ? [origin] : []),
        ...appearances.filter((a) => a !== origin).slice(0, REFLECTIONS_SHOWN)
    ];
    const hidden = appearances.length - shown.length;

    return (
        <li className={"group/row" + (open ? " bg-text/3" : "")}>
            {/* The whole row toggles on click; the button is the keyboard and screen
                reader route to the same thing, since a link can't sit inside a button. */}
            <div
                className={
                    MOTIF_ROW_GRID +
                    " py-[13px] cursor-pointer transition-colors duration-180 ease-[ease] hover:bg-text/3"
                }
                onClick={toggle}
            >
                <div className="flex items-center gap-3 min-w-0">
                    <Diamond filled={origin !== undefined} size={8} />
                    <Link
                        to="/motifs/$motifSlug"
                        params={{ motifSlug: motif.slug }}
                        className="font-serif text-[20px] leading-tight md:whitespace-nowrap hover:text-info transition-colors"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {motif.name}
                    </Link>
                    {motif.aka.length > 0 && (
                        <span className="hidden md:inline font-serif italic text-[15px] text-subtext overflow-hidden text-ellipsis whitespace-nowrap">
                            {motif.aka.join(", ")}
                        </span>
                    )}
                </div>
                <span className="max-md:row-start-2 max-md:col-start-1 max-md:pl-5 text-[11.5px] tracking-[0.08em] overflow-hidden text-ellipsis whitespace-nowrap font-mono text-subtext">
                    {origin
                        ? `${trackCode(origin.track)} · ${origin.track.title}`
                        : "—"}
                </span>
                <span className="hidden md:block font-mono text-[12px] tabular-nums text-subtext">
                    {origin ? releasePatchLabel(origin.track.release) : "—"}
                </span>
                <span className="max-md:row-start-1 max-md:col-start-2 font-mono text-[12px] tabular-nums text-subtext text-right">
                    {appearances.length}
                </span>
                <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    aria-label={`${open ? "Hide" : "Show"} details for ${motif.name}`}
                    onClick={(e) => {
                        e.stopPropagation();
                        toggle();
                    }}
                    className="max-md:row-start-1 max-md:col-start-3 appearance-none bg-transparent border-0 p-0 flex justify-center cursor-pointer"
                >
                    <PlusIcon
                        size={12}
                        className={
                            "transition-all group-hover/row:text-info group-hover/row:-rotate-45 " +
                            (open ? "text-info -rotate-45" : "text-subtext")
                        }
                    />
                </button>
            </div>

            <div
                id={panelId}
                className={
                    "grid transition-all " +
                    (open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")
                }
                role="region"
                aria-label={`Details for ${motif.name}`}
                inert={!open}
            >
                <div className="overflow-hidden">
                    <div className="pt-0.5 pl-3 pr-3 md:pl-[42px] md:pr-12 pb-6 flex flex-col gap-4">
                        <p className="text-[16px] text-subtext m-0 max-w-[60ch] font-medium">
                            {motif.description}
                        </p>

                        {motif.related.length > 0 && (
                            <p className="text-[11px] tracking-widest m-0 font-mono flex flex-wrap gap-x-2 gap-y-1">
                                <span className="text-subtext">Related —</span>
                                {motif.related.map((r, i) => (
                                    <Fragment key={r.motifSlug}>
                                        <span>
                                            <span className="text-subtext">
                                                {r.relation}{" "}
                                            </span>
                                            <Link
                                                to="/motifs/$motifSlug"
                                                params={{
                                                    motifSlug: r.motifSlug
                                                }}
                                                className="hover:text-info transition-colors"
                                            >
                                                {motifsMap.get(r.motifSlug)
                                                    ?.name ?? r.motifSlug}
                                            </Link>
                                        </span>
                                        {i < motif.related.length - 1 && (
                                            <span className="text-subtext">
                                                ·
                                            </span>
                                        )}
                                    </Fragment>
                                ))}
                            </p>
                        )}

                        {appearances.length > 0 ? (
                            <div>
                                <p className="text-[10px] tracking-[0.28em] uppercase font-mono text-subtext m-0 pb-2 border-b border-overlay">
                                    Heard in
                                </p>
                                <ol className="list-none m-0 p-0 divide-y divide-overlay">
                                    {shown.map(({ track, entry }) => (
                                        <Appearance
                                            key={track.slug}
                                            code={trackCode(track)}
                                            slug={track.slug}
                                            title={track.title}
                                            origin={entry.origin}
                                            at={entry.at}
                                            note={entry.note}
                                        />
                                    ))}
                                </ol>
                            </div>
                        ) : (
                            <SubmitChangeCallout className="italic text-[15px] text-text/50 m-0">
                                No track has been tagged with this motif yet.
                            </SubmitChangeCallout>
                        )}

                        <Link
                            to="/motifs/$motifSlug"
                            params={{ motifSlug: motif.slug }}
                            className="self-start uppercase font-sans tracking-[0.2em] text-[9px] text-subtext hover:text-info transition-colors flex gap-1 items-center"
                        >
                            <span>
                                {hidden > 0
                                    ? `${hidden} more on the ${motif.name} page`
                                    : `Open ${motif.name}`}
                            </span>
                            <ArrowRightIcon size={12} />
                        </Link>
                    </div>
                </div>
            </div>
        </li>
    );
};

const Appearance = ({
    code,
    slug,
    title,
    origin,
    at,
    note
}: {
    code: string;
    slug: string;
    title: string;
    origin: boolean;
    at: Array<TrackTimestamp>;
    note?: string;
}) => {
    return (
        <li
            className={
                "grid grid-cols-[auto_minmax(0,1fr)] md:grid-cols-[86px_minmax(0,1fr)_auto] gap-x-4 gap-y-1 items-center py-2.5 pl-2 -ml-2" +
                (origin
                    ? " bg-linear-to-r from-info/5.5 to-transparent to-55%"
                    : "")
            }
        >
            <span className="font-mono text-xs tracking-wide text-subtext">
                {code}
            </span>
            <div className="flex items-end gap-2 min-w-0">
                <Link
                    to="/tracks/$trackSlug"
                    params={{ trackSlug: slug }}
                    className="font-serif text-[18px] leading-tight hover:text-info transition-colors overflow-hidden text-ellipsis whitespace-nowrap"
                >
                    {title}
                </Link>
                {origin && (
                    <span className="text-[9.5px] tracking-[0.26em] uppercase font-mono pb-0.5 text-info">
                        source
                    </span>
                )}
            </div>
            <span className="max-md:col-start-2 flex flex-wrap items-center gap-1.5">
                {at.map(({ start, end }) => (
                    <span key={start} className="flex items-center">
                        <Stamp seconds={start} />
                        {end !== undefined && (
                            <>
                                <span className="h-px w-2 bg-overlay" />
                                <Stamp seconds={end} />
                            </>
                        )}
                    </span>
                ))}
            </span>
            {note && (
                <span className="col-start-2 md:col-span-2 italic text-[14.5px] text-subtext">
                    {note}
                </span>
            )}
        </li>
    );
};

const Stamp = ({ seconds }: { seconds: number }) => (
    <span className="text-[10.5px] border border-solid border-text/13 py-0.5 px-1 font-mono text-subtext">
        {secondsToMinSecondsString(seconds)}
    </span>
);
