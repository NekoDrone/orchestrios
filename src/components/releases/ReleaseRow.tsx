import type { ReleaseSummary } from "#/lib/data/get-release-summaries";
import { releasePatchLabel, releaseSectionId } from "#/lib/utils/release";
import { ArrowRightIcon, PlusIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";
import { useState } from "react";

/** Shared by the rows and the column header above them, so the two line up. */
export const RELEASE_ROW_GRID =
    "grid grid-cols-[48px_minmax(0,1fr)_auto_12px] md:grid-cols-[48px_minmax(0,1fr)_48px_52px_52px_64px_12px] gap-3 md:gap-5 items-center pl-3 pr-[10px]";

export const ReleaseRow = ({ summary }: { summary: ReleaseSummary }) => {
    const [open, setOpen] = useState(false);
    const { release, tracks, jingles, sources, activities } = summary;
    const panelId = `release-${release.slug}-details`;
    const toggle = () => setOpen((o) => !o);
    const empty = tracks.length === 0 && jingles.length === 0;

    return (
        <li className={"group/row" + (open ? " bg-text/3" : "")}>
            {/* The whole row toggles on click; the button is the keyboard and screen
                reader route to the same thing. */}
            <div
                className={
                    RELEASE_ROW_GRID +
                    " py-[13px] cursor-pointer transition-colors duration-180 ease-[ease] hover:bg-text/3"
                }
                onClick={toggle}
            >
                <span className="font-mono text-[13px] tabular-nums text-info">
                    {releasePatchLabel(release)}
                </span>
                <div className="flex items-center gap-3 min-w-0">
                    <Link
                        to="/releases/$releaseSlug"
                        params={{ releaseSlug: release.slug }}
                        className="font-serif text-[20px] leading-tight whitespace-nowrap overflow-hidden text-ellipsis hover:text-info transition-colors"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {release.name}
                    </Link>
                    <span className="font-mono text-[11px] tracking-[0.18em] text-subtext">
                        {release.shorthand}
                    </span>
                </div>
                <span className="hidden md:block font-mono text-[12px] tabular-nums text-subtext">
                    {release.year}
                </span>
                <span className="font-mono text-[12px] tabular-nums text-subtext text-right">
                    {tracks.length}
                </span>
                <span className="hidden md:block font-mono text-[12px] tabular-nums text-subtext text-right">
                    {sources.length}
                </span>
                <span className="hidden md:block font-mono text-[12px] tabular-nums text-subtext text-right">
                    {activities.length}
                </span>
                <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    aria-label={`${open ? "Hide" : "Show"} details for ${release.name}`}
                    onClick={(e) => {
                        e.stopPropagation();
                        toggle();
                    }}
                    className="appearance-none bg-transparent border-0 p-0 flex justify-center cursor-pointer"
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
                aria-label={`Details for ${release.name}`}
                inert={!open}
            >
                <div className="overflow-hidden">
                    <div className="pt-0.5 pl-3 pr-3 md:pl-[80px] md:pr-12 pb-6 flex flex-col gap-4">
                        {empty ? (
                            <p className="italic text-[15px] text-text/50 m-0">
                                No track from this release has been catalogued
                                yet.
                            </p>
                        ) : (
                            <p className="text-[16px] text-subtext m-0 font-medium">
                                {tracks.length}{" "}
                                {tracks.length === 1 ? "track" : "tracks"}
                                {jingles.length > 0 &&
                                    ` and ${jingles.length} ${jingles.length === 1 ? "jingle" : "jingles"}`}
                                , released {release.year}.
                            </p>
                        )}

                        <p className="text-[11px] tracking-widest m-0 font-mono text-subtext">
                            {sources.length}{" "}
                            {sources.length === 1
                                ? "motif origin"
                                : "motif origins"}{" "}
                            · {activities.length}{" "}
                            {activities.length === 1
                                ? "activity"
                                : "activities"}
                        </p>

                        {!empty && (
                            <Link
                                to="/tracks"
                                hash={releaseSectionId(release.slug)}
                                className="self-start uppercase font-sans tracking-[0.2em] text-[9px] text-subtext hover:text-info transition-colors flex gap-1 items-center"
                            >
                                <span>See tracks</span>
                                <ArrowRightIcon size={12} />
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </li>
    );
};
