import { SubmitChangeCallout } from "#/components/misc/SubmitChangeCallout";
import type { ActivitySummary } from "#/lib/data/get-activity-sections";
import { trackCode } from "#/lib/search/songbook";
import { releasePatchLabel } from "#/lib/utils/release";
import { ArrowRightIcon, PlusIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";
import { useState } from "react";

/** Shared by the rows and the column header above them, so the two line up. */
export const ACTIVITY_ROW_GRID =
    "grid grid-cols-[minmax(0,1.5fr)_minmax(0,1.2fr)_64px_44px_12px] gap-5 items-center pl-3 pr-[10px]";

/** How many tracks the expanded row lists before handing off to the activity page. */
const TRACKS_SHOWN = 6;

export const ActivityRow = ({ summary }: { summary: ActivitySummary }) => {
    const [open, setOpen] = useState(false);
    const { activity, parent, tracks } = summary;
    const panelId = `activity-${activity.slug}-details`;
    const toggle = () => setOpen((o) => !o);

    const shown = tracks.slice(0, TRACKS_SHOWN);
    const hidden = tracks.length - shown.length;
    const blurb = activity.description ?? activity.flavorText;

    return (
        <li className={"group/row" + (open ? " bg-text/3" : "")}>
            {/* The whole row toggles on click; the button is the keyboard and screen
                reader route to the same thing, since a link can't sit inside a button. */}
            <div
                className={
                    ACTIVITY_ROW_GRID +
                    " py-[13px] cursor-pointer transition-colors duration-180 ease-[ease] hover:bg-text/3"
                }
                onClick={toggle}
            >
                <div className="flex items-center gap-3 min-w-0">
                    <Link
                        to="/activities/$activitySlug"
                        params={{ activitySlug: activity.slug }}
                        className="font-serif text-[20px] leading-tight whitespace-nowrap hover:text-accent transition-colors"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {activity.name}
                    </Link>
                    {parent && (
                        <span className="font-serif italic text-[15px] text-subtext-0 overflow-hidden text-ellipsis whitespace-nowrap">
                            {parent.name}
                        </span>
                    )}
                </div>
                <span className="text-[11.5px] tracking-[0.08em] overflow-hidden text-ellipsis whitespace-nowrap font-mono text-subtext-0">
                    {tracks.length > 0
                        ? tracks.map(({ track }) => track.title).join(" · ")
                        : "—"}
                </span>
                <span
                    className="font-mono text-[12px] tabular-nums text-subtext-1"
                    title={activity.release.name}
                >
                    {releasePatchLabel(activity.release)}
                </span>
                <span className="font-mono text-[12px] tabular-nums text-subtext-1 text-right">
                    {tracks.length}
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
                aria-label={`Details for ${activity.name}`}
                inert={!open}
            >
                <div className="overflow-hidden">
                    <div className="pt-0.5 pl-3 pb-6 pr-12 flex flex-col gap-4">
                        {blurb && (
                            <p className="text-[16px] text-subtext-1 m-0 max-w-[60ch] font-medium">
                                {blurb}
                            </p>
                        )}

                        {parent && (
                            <p className="text-[11px] tracking-widest m-0 font-mono">
                                <span className="text-subtext-1">
                                    Part of —{" "}
                                </span>
                                <Link
                                    to="/activities/$activitySlug"
                                    params={{ activitySlug: parent.slug }}
                                    className="hover:text-accent transition-colors"
                                >
                                    {parent.name}
                                </Link>
                            </p>
                        )}

                        {tracks.length > 0 ? (
                            <div>
                                <ol className="list-none m-0 p-0 divide-y divide-overlay-0">
                                    {shown.map(({ track, notes }) => (
                                        <li
                                            key={track.slug}
                                            className="grid grid-cols-[86px_minmax(0,1fr)_auto] gap-x-4 items-center py-2.5"
                                        >
                                            <span className="font-mono text-xs tracking-wide text-subtext-0">
                                                {trackCode(
                                                    track.release,
                                                    track.order
                                                )}
                                            </span>
                                            <Link
                                                to="/tracks/$trackSlug"
                                                params={{
                                                    trackSlug: track.slug
                                                }}
                                                className="font-serif text-[18px] leading-tight hover:text-accent transition-colors overflow-hidden text-ellipsis whitespace-nowrap"
                                            >
                                                {track.title}
                                            </Link>
                                            <span className="italic text-[14.5px] text-subtext-1">
                                                {notes.join(" · ")}
                                            </span>
                                        </li>
                                    ))}
                                </ol>
                            </div>
                        ) : (
                            <SubmitChangeCallout className="italic text-[15px] text-text/50 m-0">
                                No track has been tagged as playing here yet.
                            </SubmitChangeCallout>
                        )}

                        <Link
                            to="/activities/$activitySlug"
                            params={{ activitySlug: activity.slug }}
                            className="self-start uppercase font-sans tracking-[0.2em] text-[9px] text-subtext-0 hover:text-accent transition-colors flex gap-1 items-center"
                        >
                            <span>
                                {hidden > 0
                                    ? `${hidden} more on the ${activity.name} page`
                                    : "More details"}
                            </span>
                            <ArrowRightIcon size={12} />
                        </Link>
                    </div>
                </div>
            </div>
        </li>
    );
};
