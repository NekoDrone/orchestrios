import { Diamond } from "#/components/misc/Diamond";
import { SubmitChangeCallout } from "#/components/misc/SubmitChangeCallout";
import { getActivityBySlug } from "#/lib/data/get-activity-by-slug";
import { getMotifBySlug } from "#/lib/data/get-motif-by-slug";
import type { tracksParsed } from "#/lib/load";
import { secondsToMinSecondsString } from "#/lib/utils/datetime";
import { trackCode } from "#/lib/utils/track-code";
import {
    ArrowRightIcon,
    ArrowUpRightIcon,
    PlusIcon
} from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";
import { Fragment, useState } from "react";

const MAX_PREVIEW_TIMESTAMPS = 3;

export const TrackRow = ({
    track
}: {
    track: (typeof tracksParsed)[number];
}) => {
    const [open, setOpen] = useState(false);

    const hasOrigin = track.motifs.some((m) => m.origin);
    const trackMainActivityResult =
        track.playsIn.length > 0 &&
        getActivityBySlug(track.playsIn[0].activitySlug);

    return (
        <li
            className={
                "group" +
                (hasOrigin
                    ? " bg-linear-to-r from-info/5.5 to-transparent to-55%"
                    : "") +
                (open ? " bg-text/3" : "")
            }
        >
            <button
                className="flex w-full justify-between items-center gap-3 appearance-none bg-transparent border-0 text-left text-text pl-3 pr-[10px] py-[13px] transition-colors duration-180 ease-[ease] hover:bg-text/3 "
                onClick={() => {
                    setOpen(!open);
                }}
            >
                <div className="grid grid-cols-[auto_minmax(0,max-content)_minmax(0,1fr)] gap-x-2 gap-y-1 min-w-0 md:flex md:gap-2 md:items-center">
                    <span className="row-start-2 font-mono text-xs tracking-wide text-subtext md:w-22">
                        {trackCode(track)}
                    </span>
                    <span className="col-span-3 row-start-1 font-serif text-[20px] leading-tight transition-colors md:w-64">
                        <Link
                            to="/tracks/$trackSlug"
                            params={{ trackSlug: track.slug }}
                            className=" hover:text-info transition-colors"
                        >
                            {track.title}
                        </Link>
                    </span>
                    <span className="row-start-2 text-[11.5px] tracking-[0.08em] overflow-hidden text-ellipsis whitespace-nowrap font-mono text-subtext md:w-52">
                        {track.composers
                            .map((c) => c.split(" ")[c.split(" ").length - 1])
                            .join(" · ")}
                    </span>
                    <span className="row-start-2 text-[11.5px] tracking-[0.08em] overflow-hidden text-ellipsis whitespace-nowrap font-mono text-subtext md:max-w-60">
                        -{" "}
                        {trackMainActivityResult && trackMainActivityResult.ok
                            ? `${trackMainActivityResult.value.name}`
                            : ""}
                    </span>
                </div>
                <div className="flex gap-3 md:gap-6 items-center shrink-0">
                    <span
                        className="flex flex-wrap max-md:max-w-[50px] gap-1.5 justify-end items-center"
                        title={
                            track.motifs.length
                                ? `${track.motifs.length} motif${track.motifs.length > 1 ? "s" : ""} tagged`
                                : "not yet transcribed"
                        }
                    >
                        {track.motifs.length ? (
                            track.motifs.map((m, i) => (
                                <Diamond key={i} filled={m.origin} size={8} />
                            ))
                        ) : (
                            <span className="font-mono text-subtext">—</span>
                        )}
                    </span>
                    <span
                        className="text-[15px] text-subtext text-center transition-colors inline-block font-mono"
                        aria-hidden="true"
                    >
                        <PlusIcon
                            className="text-subtext group-hover:text-info group-hover:transform-[rotate(-45deg)] transition-all"
                            size={12}
                        />
                    </span>
                </div>
            </button>

            <div
                className={
                    "grid transition-all " +
                    (open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")
                }
                role="region"
                aria-label={`Details for ${track.title}`}
            >
                <div className="overflow-hidden">
                    <div className="pt-0.5 pl-3 pr-3 pb-6 md:pl-24 md:pr-12">
                        {track.description && (
                            <p className="text-[16px] text-subtext my-1 max-w-[60ch] font-medium">
                                {track.description}
                            </p>
                        )}

                        {track.motifs.length > 0 ? (
                            <ul className="list-none m-0 p-0 divide-y divide-overlay">
                                {track.motifs.map((m, i) => {
                                    const motifResolved = getMotifBySlug(
                                        m.motifSlug
                                    );

                                    return (
                                        <li
                                            key={i}
                                            className="flex flex-col gap-2 py-3"
                                        >
                                            <div className="flex flex-wrap justify-between items-center gap-x-3 gap-y-1">
                                                <div className="flex items-end gap-2">
                                                    <div className="flex items-center gap-2">
                                                        <span className="justify-self-center">
                                                            <Diamond
                                                                filled={
                                                                    m.origin
                                                                }
                                                                size={8}
                                                            />
                                                        </span>
                                                        {motifResolved.ok && (
                                                            <Link
                                                                to="/motifs/$motifSlug"
                                                                params={{
                                                                    motifSlug:
                                                                        m.motifSlug
                                                                }}
                                                                className="font-serif text-[18px] hover:text-info transition-colors"
                                                            >
                                                                {
                                                                    motifResolved
                                                                        .value
                                                                        .name
                                                                }
                                                            </Link>
                                                        )}
                                                    </div>
                                                    <span className="text-[9.5px] tracking-[0.26em] uppercase font-mono text-subtext pb-1">
                                                        {m.origin
                                                            ? "source"
                                                            : "reflection"}
                                                    </span>
                                                </div>
                                                <span className="flex items-center">
                                                    {m.at
                                                        .slice(
                                                            0,
                                                            MAX_PREVIEW_TIMESTAMPS
                                                        )
                                                        .map((ts) => (
                                                            <Fragment
                                                                key={ts.start}
                                                            >
                                                                <span className="text-[10.5px] border border-solid border-text/13 py-0.5 px-1 font-mono text-subtext">
                                                                    {secondsToMinSecondsString(
                                                                        ts.start
                                                                    )}
                                                                </span>
                                                                {ts.end && (
                                                                    <>
                                                                        <span className="flex-1 h-0.5 bg-overlay w-2" />
                                                                        <span className="text-[10.5px] border border-solid border-text/13 py-0.5 px-1 font-mono text-subtext">
                                                                            {secondsToMinSecondsString(
                                                                                ts.end
                                                                            )}
                                                                        </span>
                                                                    </>
                                                                )}
                                                            </Fragment>
                                                        ))}
                                                    {m.at.length >
                                                        MAX_PREVIEW_TIMESTAMPS && (
                                                        <span className="text-[10.5px] py-0.5 pl-1.5 font-mono text-subtext">
                                                            +
                                                            {m.at.length -
                                                                MAX_PREVIEW_TIMESTAMPS}
                                                        </span>
                                                    )}
                                                </span>
                                            </div>
                                            {m.note && (
                                                <span className="col-[2/-1] italic text-[14.5px] text-subtext font-normal">
                                                    {m.note}
                                                </span>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>
                        ) : (
                            <SubmitChangeCallout className="italic text-[15px] text-text/50 my-[6px]">
                                This track does not feature any motifs.
                            </SubmitChangeCallout>
                        )}

                        {track.links && (
                            <p className="text-[11px] tracking-widest mt-4 font-mono flex flex-wrap gap-2">
                                <span className="text-subtext">Listen —</span>
                                {track.links.map((l, i) => (
                                    <Fragment key={i}>
                                        <a
                                            key={l.source}
                                            href={l.url}
                                            className="hover:text-info transition-colors flex"
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            {l.source}{" "}
                                            <span>
                                                <ArrowUpRightIcon size={8} />
                                            </span>
                                        </a>
                                        {track.links &&
                                        i < track.links.length - 1 ? (
                                            <span
                                                className="text-subtext"
                                                key={l.source + "link"}
                                            >
                                                {" "}
                                                ·{" "}
                                            </span>
                                        ) : null}
                                    </Fragment>
                                ))}
                            </p>
                        )}

                        <Link
                            to="/tracks/$trackSlug"
                            params={{ trackSlug: track.slug }}
                            className="mt-4 w-fit uppercase font-sans tracking-[0.2em] text-[9px] text-subtext hover:text-info transition-colors flex gap-1 items-center"
                        >
                            <span>See details</span>
                            <ArrowRightIcon size={12} />
                        </Link>
                    </div>
                </div>
            </div>
        </li>
    );
};
