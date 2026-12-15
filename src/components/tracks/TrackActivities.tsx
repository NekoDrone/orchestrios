import { Diamond } from "#/components/misc/Diamond";
import { SectionHead } from "#/components/misc/SectionHead";
import { SubmitChangeCallout } from "#/components/misc/SubmitChangeCallout";
import { CollapsibleBody } from "#/components/page/CollapsibleBody";
import { getReleaseBySlug } from "#/lib/data/get-release-by-slug";
import { unwrap } from "#/lib/result";
import type { TrackActivityResolved } from "#/lib/types/data/track";
import { albumCover, albumTitleParts, albumYear } from "#/lib/utils/album";
import { humaniseSourceType } from "#/lib/utils/data";
import { Route } from "#/routes/_layout/tracks/$trackSlug";
import {
    ArrowRightIcon,
    ArrowUpRightIcon,
    CaretDownIcon,
    CaretRightIcon
} from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";
import { Fragment, useId, useState } from "react";

/** How many "Plays in" cards show before the rest fold away behind a toggle. */
const PLAYS_IN_VISIBLE = 3;

export const TrackActivities = () => {
    return (
        <div>
            <SectionHead label="Plays in" num={3} className="w-full mb-2" />
            <PlaysIn />
            <SectionHead label="Albums" num={4} className="w-full mb-2" />
            <Albums />
            <SectionHead label="Sources" num={5} className="w-full mb-2" />
            <Sources />
        </div>
    );
};

const PlaysIn = () => {
    const track = Route.useLoaderData();
    const [expanded, setExpanded] = useState(false);
    const hiddenId = useId();

    if (track.playsIn.length === 0) {
        return (
            <div className="pb-12 flex flex-col gap-2">
                <SubmitChangeCallout>
                    ...nowhere! This track does not play in an activity.
                </SubmitChangeCallout>
            </div>
        );
    }

    const visible = track.playsIn.slice(0, PLAYS_IN_VISIBLE);
    const hidden = track.playsIn.slice(PLAYS_IN_VISIBLE);

    return (
        <div className="pb-12 flex flex-col gap-2">
            {visible.map((entry) => (
                <PlaysInCard key={entry.activitySlug} entry={entry} />
            ))}
            {hidden.length > 0 && (
                <>
                    <CollapsibleBody id={hiddenId} expanded={expanded}>
                        <div className="flex flex-col gap-2">
                            {hidden.map((entry) => (
                                <PlaysInCard
                                    key={entry.activitySlug}
                                    entry={entry}
                                />
                            ))}
                        </div>
                    </CollapsibleBody>
                    <button
                        type="button"
                        className="self-start flex items-center gap-2 appearance-none bg-transparent border-0 py-1 cursor-pointer font-mono text-[10.5px] uppercase tracking-[0.24em] text-subtext hover:text-info transition-colors"
                        aria-expanded={expanded}
                        aria-controls={hiddenId}
                        onClick={() => setExpanded((e) => !e)}
                    >
                        {expanded ? "Show fewer" : `and ${hidden.length} more`}
                        <CaretDownIcon
                            size={10}
                            className={
                                "transition-transform" +
                                (expanded ? " rotate-180" : "")
                            }
                        />
                    </button>
                </>
            )}
        </div>
    );
};

const PlaysInCard = ({
    entry: { activity, activitySlug, ancestors, note }
}: {
    entry: TrackActivityResolved;
}) => {
    const activityRelease = unwrap(getReleaseBySlug(activity.releaseSlug));

    const details = (
        <>
            <Link
                to="/activities/$activitySlug"
                params={{ activitySlug }}
                className="hover:text-info transition-colors text-lg"
            >
                {activity.name}
            </Link>
            <span className="font-mono uppercase tracking-widest text-xs text-subtext">
                {activity.type} · {activityRelease.name} —{" "}
                {activityRelease.year}
            </span>
            {note && (
                <span className="text-subtext italic text-sm tracking-wide">
                    {note}
                </span>
            )}
        </>
    );

    return (
        <div className="border border-overlay bg-surface-alt px-4 py-4 flex flex-col gap-1">
            {ancestors.length > 0 ? (
                <>
                    <nav
                        aria-label={`${activity.name} is part of`}
                        className="flex flex-wrap items-center gap-x-1.5 font-serif text-subtext"
                    >
                        {ancestors.map((parent, i) => (
                            <Fragment key={parent.slug}>
                                {i > 0 && (
                                    <CaretRightIcon size={10} aria-hidden />
                                )}
                                <Link
                                    to="/activities/$activitySlug"
                                    params={{ activitySlug: parent.slug }}
                                    className="hover:text-info transition-colors"
                                >
                                    {parent.name}
                                </Link>
                            </Fragment>
                        ))}
                    </nav>
                    <div className="ml-1 mt-1 pl-3 border-l border-overlay flex flex-col gap-1">
                        {details}
                    </div>
                </>
            ) : (
                details
            )}
            <Link
                className="uppercase font-sans tracking-[0.2em] text-[9px] text-subtext pb-1 pt-3 hover:text-info flex gap-1 items-center"
                to="/activities/$activitySlug"
                params={{ activitySlug }}
            >
                <span>See more</span>
                <ArrowRightIcon size={12} />
            </Link>
        </div>
    );
};

const Albums = () => {
    const track = Route.useLoaderData();
    return (
        <div className="pb-12 flex flex-col gap-2">
            {track.albums.length > 0 ? (
                track.albums.map((a) => {
                    const cover = albumCover({ slug: a.albumSlug });
                    const { name } = albumTitleParts(a.album);
                    return (
                        <div
                            key={`${a.albumSlug}-${a.track}`}
                            className="border border-overlay bg-surface-alt p-3 flex gap-4 items-center"
                        >
                            <Link
                                to="/albums/$albumSlug"
                                params={{ albumSlug: a.albumSlug }}
                                tabIndex={-1}
                                aria-hidden="true"
                                className={
                                    "shrink-0 size-16 border overflow-hidden flex items-center justify-center transition-colors " +
                                    (cover
                                        ? "border-text/13 bg-canvas hover:border-info/40"
                                        : "border-dashed border-overlay bg-surface-alt/30")
                                }
                            >
                                {cover ? (
                                    <img
                                        src={cover}
                                        alt=""
                                        width={64}
                                        height={64}
                                        loading="lazy"
                                        decoding="async"
                                        className="size-full object-cover"
                                    />
                                ) : (
                                    <Diamond filled={false} size={6} />
                                )}
                            </Link>
                            <div className="flex flex-col gap-1 min-w-0">
                                <Link
                                    to="/albums/$albumSlug"
                                    params={{ albumSlug: a.albumSlug }}
                                    className="hover:text-info transition-colors text-lg leading-tight"
                                >
                                    {name}
                                </Link>
                                <span className="font-mono uppercase tracking-widest text-xs text-subtext">
                                    Track {String(a.track).padStart(2, "0")} ·{" "}
                                    {albumYear(a.album)}
                                </span>
                                {a.note && (
                                    <span className="text-subtext italic text-sm tracking-wide">
                                        {a.note}
                                    </span>
                                )}
                            </div>
                        </div>
                    );
                })
            ) : (
                <SubmitChangeCallout prompt="Know where it's from?">
                    This track hasn't been linked to an album yet.
                </SubmitChangeCallout>
            )}
        </div>
    );
};

const Sources = () => {
    const track = Route.useLoaderData();
    return (
        <div className="pb-4 flex flex-col gap-2">
            {track.links && track.links.length > 0 ? (
                track.links.map((l) => {
                    return (
                        <div key={l.url} className="flex gap-3 items-center">
                            <Diamond filled={true} size={4} />
                            <a
                                href={l.url}
                                className="hover:text-info transition-colors text-lg flex gap-1 items-center"
                                target="_blank"
                            >
                                {humaniseSourceType(l.source)}
                                <ArrowUpRightIcon size={10} />
                            </a>
                        </div>
                    );
                })
            ) : (
                <SubmitChangeCallout>
                    No sources have been listed for this track.
                </SubmitChangeCallout>
            )}
        </div>
    );
};
