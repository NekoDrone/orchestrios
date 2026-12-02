import { Diamond } from "#/components/misc/Diamond";
import { SubmitChangeCallout } from "#/components/misc/SubmitChangeCallout";
import type { MotifSummary } from "#/lib/data/get-motif-summaries";
import { motifsMap } from "#/lib/load";
import { trackCode } from "#/lib/search/songbook";
import type { TrackTimestamp } from "#/lib/types/data/track";
import { secondsToMinSecondsString } from "#/lib/utils/datetime";
import { releasePatchLabel } from "#/lib/utils/release";
import { ArrowRightIcon, PlusIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";
import { Fragment, useState } from "react";

/** Shared by the rows and the column header above them, so the two line up. */
export const MOTIF_ROW_GRID =
    "grid grid-cols-[minmax(0,1.5fr)_minmax(0,1.2fr)_64px_44px_12px] gap-5 items-center pl-3 pr-[10px]";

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
                        className="font-serif text-[20px] leading-tight whitespace-nowrap hover:text-accent transition-colors"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {motif.name}
                    </Link>
                    {motif.aka.length > 0 && (
                        <span className="font-serif italic text-[15px] text-subtext-0 overflow-hidden text-ellipsis whitespace-nowrap">
                            {motif.aka.join(", ")}
                        </span>
                    )}
                </div>
                <span className="text-[11.5px] tracking-[0.08em] overflow-hidden text-ellipsis whitespace-nowrap font-mono text-subtext-0">
                    {origin
                        ? `${trackCode(origin.track.release, origin.track.order)} · ${origin.track.title}`
                        : "—"}
                </span>
                <span className="font-mono text-[12px] tabular-nums text-subtext-1">
                    {origin ? releasePatchLabel(origin.track.release) : "—"}
                </span>
                <span className="font-mono text-[12px] tabular-nums text-subtext-1 text-right">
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
                    className="appearance-none bg-transparent border-0 p-0 flex justify-center cursor-pointer"
                >
                    <PlusIcon
                        size={12}
                        className={
                            "transition-all group-hover/row:text-accent group-hover/row:-rotate-45 " +
                            (open ? "text-accent -rotate-45" : "text-subtext-1")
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
                    <div className="pt-0.5 pl-[42px] pb-6 pr-12 flex flex-col gap-4">
                        <p className="text-[16px] text-subtext-1 m-0 max-w-[60ch] font-medium">
                            {motif.description}
                        </p>

                        {motif.related.length > 0 && (
                            <p className="text-[11px] tracking-widest m-0 font-mono flex flex-wrap gap-x-2 gap-y-1">
                                <span className="text-subtext-1">
                                    Related —
                                </span>
                                {motif.related.map((r, i) => (
                                    <Fragment key={r.motifSlug}>
                                        <span>
                                            <span className="text-subtext-0">
                                                {r.relation}{" "}
                                            </span>
                                            <Link
                                                to="/motifs/$motifSlug"
                                                params={{
                                                    motifSlug: r.motifSlug
                                                }}
                                                className="hover:text-accent transition-colors"
                                            >
                                                {motifsMap.get(r.motifSlug)
                                                    ?.name ?? r.motifSlug}
                                            </Link>
                                        </span>
                                        {i < motif.related.length - 1 && (
                                            <span className="text-subtext-0">
                                                ·
                                            </span>
                                        )}
                                    </Fragment>
                                ))}
                            </p>
                        )}

                        {appearances.length > 0 ? (
                            <div>
                                <p className="text-[10px] tracking-[0.28em] uppercase font-mono text-subtext-0 m-0 pb-2 border-b border-overlay-0">
                                    Heard in
                                </p>
                                <ol className="list-none m-0 p-0 divide-y divide-overlay-0">
                                    {shown.map(({ track, entry }) => (
                                        <Appearance
                                            key={track.slug}
                                            code={trackCode(
                                                track.release,
                                                track.order
                                            )}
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
                            className="self-start uppercase font-sans tracking-[0.2em] text-[9px] text-subtext-0 hover:text-accent transition-colors flex gap-1 items-center"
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
                "grid grid-cols-[86px_minmax(0,1fr)_auto] gap-x-4 gap-y-1 items-center py-2.5 pl-2 -ml-2" +
                (origin
                    ? " bg-linear-to-r from-accent/5.5 to-transparent to-55%"
                    : "")
            }
        >
            <span className="font-mono text-xs tracking-wide text-subtext-0">
                {code}
            </span>
            <div className="flex items-end gap-2 min-w-0">
                <Link
                    to="/tracks/$trackSlug"
                    params={{ trackSlug: slug }}
                    className="font-serif text-[18px] leading-tight hover:text-accent transition-colors overflow-hidden text-ellipsis whitespace-nowrap"
                >
                    {title}
                </Link>
                {origin && (
                    <span className="text-[9.5px] tracking-[0.26em] uppercase font-mono pb-0.5 text-accent">
                        source
                    </span>
                )}
            </div>
            <span className="flex items-center gap-1.5">
                {at.map(({ start, end }) => (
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
            </span>
            {note && (
                <span className="col-start-2 col-span-2 italic text-[14.5px] text-subtext-1">
                    {note}
                </span>
            )}
        </li>
    );
};

const Stamp = ({ seconds }: { seconds: number }) => (
    <span className="text-[10.5px] border border-solid border-text/13 py-0.5 px-1 font-mono text-subtext-1">
        {secondsToMinSecondsString(seconds)}
    </span>
);
