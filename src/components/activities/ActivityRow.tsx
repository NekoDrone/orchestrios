import { SubmitChangeCallout } from "#/components/misc/SubmitChangeCallout";
import {
    getChildSummaries,
    type ActivitySummary
} from "#/lib/data/get-activity-sections";
import { trackCode } from "#/lib/utils/track-code";
import { releasePatchLabel } from "#/lib/utils/release";
import {
    ArrowElbowDownRightIcon,
    ArrowRightIcon,
    PlusIcon
} from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";
import { Fragment, useState } from "react";
import type { CSSProperties } from "react";

export const ACTIVITY_ROW_GRID =
    "grid grid-cols-[minmax(0,1fr)_auto_12px] md:grid-cols-[minmax(0,1.5fr)_minmax(0,1.2fr)_64px_44px_12px] gap-x-3 gap-y-1 md:gap-5 items-center pl-3 pr-[10px]";

const TRACKS_SHOWN = 6;

const INDENT = 22;
/** The elbow icon's width */
const ELBOW = 12 - 4 + 12;

export const ActivityRow = ({
    summary,
    nested = false,
    depth = 0
}: {
    summary: ActivitySummary;
    nested?: boolean;
    depth?: number;
}) => {
    const [open, setOpen] = useState(false);
    const { activity, parent, children, tracks, allTracks } = summary;
    const panelId = `activity-${activity.slug}-details`;
    const toggle = () => setOpen((o) => !o);

    const shown = tracks.slice(0, TRACKS_SHOWN);
    const hidden = tracks.length - shown.length;
    const blurb = activity.description ?? activity.flavorText;
    const showParent = parent && depth === 0;
    const childRows = nested ? getChildSummaries(summary) : [];

    return (
        <li className={"group/row" + (open ? " bg-text/3" : "")}>
            <div
                className={
                    ACTIVITY_ROW_GRID +
                    " py-[13px] cursor-pointer transition-colors duration-180 ease-[ease] hover:bg-text/3"
                }
                onClick={toggle}
            >
                <div
                    className="flex items-center gap-3 min-w-0"
                    style={
                        depth > 0
                            ? { paddingLeft: (depth - 1) * INDENT }
                            : undefined
                    }
                >
                    {depth > 0 && (
                        <ArrowElbowDownRightIcon
                            size={12}
                            className="shrink-0 -mr-1 text-subtext"
                            aria-hidden="true"
                        />
                    )}
                    <Link
                        to="/activities/$activitySlug"
                        params={{ activitySlug: activity.slug }}
                        className="font-serif text-[20px] leading-tight md:whitespace-nowrap hover:text-info transition-colors"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {activity.name}
                    </Link>
                    {showParent && (
                        <span className="hidden md:inline font-serif italic text-[15px] text-subtext overflow-hidden text-ellipsis whitespace-nowrap">
                            {parent.name}
                        </span>
                    )}
                </div>
                <span
                    className="max-md:row-start-2 max-md:col-start-1 max-md:pl-(--music-indent) text-[11.5px] tracking-[0.08em] overflow-hidden text-ellipsis whitespace-nowrap font-mono text-subtext"
                    style={
                        {
                            "--music-indent": `${depth > 0 ? (depth - 1) * INDENT + ELBOW : 0}px`
                        } as CSSProperties
                    }
                >
                    {allTracks.length > 0
                        ? allTracks.map((track) => track.title).join(" · ")
                        : "—"}
                </span>
                <span
                    className="hidden md:block font-mono text-[12px] tabular-nums text-subtext"
                    title={activity.release.name}
                >
                    {releasePatchLabel(activity.release)}
                </span>
                <span className="max-md:row-start-1 max-md:col-start-2 font-mono text-[12px] tabular-nums text-subtext text-right">
                    {allTracks.length}
                </span>
                <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    aria-label={`${open ? "Hide" : "Show"} details for ${activity.name}`}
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
                aria-label={`Details for ${activity.name}`}
                inert={!open}
            >
                <div className="overflow-hidden">
                    <div
                        className="pt-0.5 pl-3 pb-6 pr-3 md:pr-12 flex flex-col gap-4"
                        style={
                            depth > 0
                                ? { paddingLeft: 12 + depth * INDENT }
                                : undefined
                        }
                    >
                        {blurb && (
                            <p className="text-[16px] text-subtext m-0 max-w-[60ch] font-medium">
                                {blurb}
                            </p>
                        )}

                        {showParent && (
                            <p className="text-[11px] tracking-widest m-0 font-mono">
                                <span className="text-subtext">Part of — </span>
                                <Link
                                    to="/activities/$activitySlug"
                                    params={{ activitySlug: parent.slug }}
                                    className="hover:text-info transition-colors"
                                >
                                    {parent.name}
                                </Link>
                            </p>
                        )}
                        {!nested && children.length > 0 && (
                            <p className="text-[11px] tracking-widest m-0 font-mono">
                                <span className="text-subtext">
                                    Includes —{" "}
                                </span>
                                {children.map(({ activity: child }, i) => (
                                    <Fragment key={child.slug}>
                                        {i > 0 && (
                                            <span className="text-subtext">
                                                {" · "}
                                            </span>
                                        )}
                                        <Link
                                            to="/activities/$activitySlug"
                                            params={{
                                                activitySlug: child.slug
                                            }}
                                            className="hover:text-info transition-colors"
                                        >
                                            {child.name}
                                        </Link>
                                    </Fragment>
                                ))}
                            </p>
                        )}
                        {tracks.length > 0 ? (
                            <div>
                                <ol className="list-none m-0 p-0 divide-y divide-overlay">
                                    {shown.map(({ track, notes }) => (
                                        <li
                                            key={track.slug}
                                            className="grid grid-cols-[auto_minmax(0,1fr)] md:grid-cols-[86px_minmax(0,1fr)_auto] gap-x-4 gap-y-0.5 items-center py-2.5"
                                        >
                                            <span className="font-mono text-xs tracking-wide text-subtext">
                                                {trackCode(track)}
                                            </span>
                                            <Link
                                                to="/tracks/$trackSlug"
                                                params={{
                                                    trackSlug: track.slug
                                                }}
                                                className="font-serif text-[18px] leading-tight hover:text-info transition-colors overflow-hidden text-ellipsis whitespace-nowrap"
                                            >
                                                {track.title}
                                            </Link>
                                            <span className="max-md:col-start-2 italic text-[14.5px] text-subtext">
                                                {notes.join(" · ")}
                                            </span>
                                        </li>
                                    ))}
                                </ol>
                            </div>
                        ) : (
                            children.length === 0 && (
                                <SubmitChangeCallout className="italic text-[15px] text-text/50 m-0">
                                    No track has been tagged as playing here
                                    yet.
                                </SubmitChangeCallout>
                            )
                        )}

                        <Link
                            to="/activities/$activitySlug"
                            params={{ activitySlug: activity.slug }}
                            className="self-start uppercase font-sans tracking-[0.2em] text-[9px] text-subtext hover:text-info transition-colors flex gap-1 items-center"
                        >
                            <span>
                                {hidden > 0
                                    ? `${hidden} more on the ${activity.name} page`
                                    : "More details"}
                            </span>
                            <ArrowRightIcon size={12} />
                        </Link>
                    </div>

                    {childRows.length > 0 && (
                        <ul className="list-none m-0 p-0 border-t border-overlay divide-y divide-overlay">
                            {childRows.map((child) => (
                                <ActivityRow
                                    key={child.activity.slug}
                                    summary={child}
                                    nested
                                    depth={depth + 1}
                                />
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </li>
    );
};
